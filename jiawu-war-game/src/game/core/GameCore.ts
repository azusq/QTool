// ============================================================
// GameCore · 战斗主循环与场景管理
// 负责：实体生命周期、输入分发、相机跟随、碰撞调度、胜负判定、HUD 推送
// 一个 GameCore 实例对应一场战役，可被任意战役配置复用
// ============================================================
import { Entity, IScene } from "./Entity";
import { Vector2 } from "./Vector2";
import { Input } from "./Input";
import type { CampaignConfig, ShipConfig, HudSnapshot, BattleResult } from "@/types/game";
import { Ship } from "@/game/entities/Ship";
import { PlayerShip } from "@/game/entities/PlayerShip";
import { EnemyShip } from "@/game/entities/EnemyShip";
import { Projectile } from "@/game/projectiles/Projectile";
import { resolveCollisions } from "@/game/systems/CollisionSystem";
import { Explosion } from "@/game/effects/Explosion";
import { Splash } from "@/game/effects/Splash";
import { Smoke } from "@/game/effects/Smoke";

const WORLD_W = 2400;
const WORLD_H = 1600;
const HUD_INTERVAL = 1 / 12; // HUD 推送频率 ~12fps

export class GameCore implements IScene {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  input: Input;

  private entities: Entity[] = [];
  private pendingAdd: Entity[] = [];
  private pendingRemove: Set<Entity> = new Set();

  player: PlayerShip | null = null;
  enemies: EnemyShip[] = [];
  allies: Ship[] = [];

  time = 0;
  private running = false;
  private paused = false;
  private rafId = 0;
  private lastTs = 0;
  private hudAccum = 0;

  /** 相机世界坐标（玩家瞄准时需读取） */
  camera = new Vector2(0, 0);
  private shake = 0;

  private campaign: CampaignConfig;
  private destroyedEnemies = 0;
  private enemyTotal: number;

  // 海面波纹相位
  private wavePhase = 0;

  // 回调
  onHud: (snap: HudSnapshot) => void = () => {};
  onEnd: (result: BattleResult) => void = () => {};

  readonly worldW = WORLD_W;
  readonly worldH = WORLD_H;

  constructor(canvas: HTMLCanvasElement, campaign: CampaignConfig) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
    this.input = new Input();
    this.campaign = campaign;
    this.enemyTotal = campaign.enemyShipIds.length;
  }

  // ---------- 生命周期 ----------

  /** 装配战役：创建玩家/友军/敌舰 */
  load(playerShipCfg: ShipConfig, enemyCfgs: ShipConfig[], allyCfgs: ShipConfig[] = []) {
    // 玩家位于世界左下区域
    this.player = new PlayerShip(playerShipCfg, this);
    this.player.pos.set(WORLD_W * 0.25, WORLD_H * 0.7);
    this.player.rotation = 0;
    this.add(this.player);

    // 友军
    allyCfgs.forEach((cfg, i) => {
      const ally = new EnemyShip(cfg, this, "beiyang", false); // 友军也用 EnemyShip（AI），阵营标记不同
      ally.pos.set(WORLD_W * 0.25, WORLD_H * 0.7 + (i + 1) * 80);
      ally.rotation = 0;
      this.allies.push(ally);
      this.add(ally);
    });

    // 敌舰位于右上区域
    enemyCfgs.forEach((cfg, i) => {
      const enemy = new EnemyShip(cfg, this, "japanese", true);
      const row = Math.floor(i / 3);
      const col = i % 3;
      enemy.pos.set(WORLD_W * 0.75 + col * 70, WORLD_H * 0.3 + row * 90);
      enemy.rotation = Math.PI; // 朝左
      this.enemies.push(enemy);
      this.add(enemy);
    });
  }

  start() {
    this.input.attach(this.canvas);
    this.running = true;
    this.lastTs = performance.now();
    this.loop(this.lastTs);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.rafId);
    this.input.detach();
  }

  pause() {
    this.paused = true;
  }

  resume() {
    this.paused = false;
    this.lastTs = performance.now();
  }

  get isPaused() {
    return this.paused;
  }

  // ---------- 实体管理 ----------

  spawn(e: Entity): void {
    e.scene = this;
    this.pendingAdd.push(e);
  }

  remove(e: Entity): void {
    this.pendingRemove.add(e);
  }

  private add(e: Entity) {
    e.scene = this;
    this.entities.push(e);
  }

  // ---------- 粒子工厂（可复用） ----------

  spawnExplosion(x: number, y: number, scale = 1) {
    this.spawn(new Explosion(x, y, scale));
    this.shake = Math.min(this.shake + 6 * scale, 18);
  }

  spawnSplash(x: number, y: number, scale = 1) {
    this.spawn(new Splash(x, y, scale));
  }

  spawnSmoke(x: number, y: number, scale = 1) {
    this.spawn(new Smoke(x, y, scale));
  }

  /** 屏幕震动偏移（render 时使用） */
  consumeShake(): Vector2 {
    if (this.shake <= 0.01) return Vector2.zero();
    const v = new Vector2(
      (Math.random() - 0.5) * this.shake,
      (Math.random() - 0.5) * this.shake
    );
    return v;
  }

  // ---------- 主循环 ----------

  private loop = (ts: number) => {
    if (!this.running) return;
    this.rafId = requestAnimationFrame(this.loop);
    let dt = (ts - this.lastTs) / 1000;
    this.lastTs = ts;
    // 限制单帧最大步长，避免切后台后大跳
    if (dt > 0.05) dt = 0.05;
    if (!this.paused) {
      this.update(dt);
    }
    this.render();
  };

  private update(dt: number) {
    this.time += dt;
    this.wavePhase += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 30);

    // 实体更新
    for (const e of this.entities) {
      if (e.alive) e.update(dt);
    }

    // 碰撞
    resolveCollisions(this);

    // 处理待增删
    if (this.pendingAdd.length) {
      for (const e of this.pendingAdd) {
        e.scene = this;
        this.entities.push(e);
      }
      this.pendingAdd.length = 0;
    }
    if (this.pendingRemove.size) {
      this.entities = this.entities.filter((e) => !this.pendingRemove.has(e));
      // 同步清理 enemies/allies 引用
      this.enemies = this.enemies.filter((e) => e.alive);
      this.allies = this.allies.filter((e) => e.alive);
      this.pendingRemove.clear();
    }

    // 相机跟随玩家
    this.updateCamera(dt);

    // 胜负判定
    this.checkEnd();

    // HUD 推送
    this.hudAccum += dt;
    if (this.hudAccum >= HUD_INTERVAL) {
      this.hudAccum = 0;
      this.emitHud();
    }
  }

  private updateCamera(dt: number) {
    const target = this.player;
    if (!target) return;
    const vw = this.canvas.width;
    const vh = this.canvas.height;
    const tx = target.pos.x - vw / 2;
    const ty = target.pos.y - vh / 2;
    // 平滑插值
    const k = 1 - Math.pow(0.001, dt);
    this.camera.x += (tx - this.camera.x) * k;
    this.camera.y += (ty - this.camera.y) * k;
    // 钳制到世界边界
    this.camera.x = Math.max(0, Math.min(WORLD_W - vw, this.camera.x));
    this.camera.y = Math.max(0, Math.min(WORLD_H - vh, this.camera.y));
  }

  private checkEnd() {
    if (!this.player) return;
    const v = this.campaign.victory;

    // 失败：玩家沉没
    if (!this.player.alive) {
      this.finish(false);
      return;
    }

    let won = false;
    if (v.type === "destroy_all") {
      won = this.enemies.filter((e) => e.alive).length === 0;
    } else if (v.type === "destroy_target" && v.target) {
      const t = this.enemies.find((e) => e.config.id === v.target);
      won = !!t && !t.alive;
    } else if (v.type === "survive_time" && v.time) {
      won = this.time >= v.time;
    }
    if (won) this.finish(true);
  }

  private finish(victory: boolean) {
    this.running = false;
    const result: BattleResult = {
      victory,
      destroyedEnemies: this.destroyedEnemies,
      elapsed: this.time,
      campaignId: this.campaign.id,
    };
    // 再推一次最终 HUD
    this.emitHud();
    this.onEnd(result);
  }

  /** 统计敌舰被击沉（由 CollisionSystem 调用） */
  notifyEnemyDestroyed() {
    this.destroyedEnemies++;
  }

  private emitHud() {
    if (!this.player) return;
    const v = this.campaign.victory;
    let objective = "全歼敌舰";
    if (v.type === "destroy_target" && v.target) {
      const t = this.enemies.find((e) => e.config.id === v.target);
      objective = `击沉 ${t?.config.name ?? "敌旗舰"}`;
    } else if (v.type === "survive_time" && v.time) {
      objective = `坚守 ${v.time} 秒`;
    }
    const remain = v.type === "survive_time" && v.time ? Math.max(0, v.time - this.time) : undefined;
    const snap: HudSnapshot = {
      playerHp: Math.max(0, Math.round(this.player.hp)),
      playerMaxHp: this.player.maxHp,
      enemyCount: this.enemies.filter((e) => e.alive).length,
      enemyTotal: this.enemyTotal,
      torpedoReady: this.player.isWeaponReady("torpedo"),
      torpedoCooldown: this.player.weaponCooldownProgress("torpedo"),
      mainGunReady: this.player.isWeaponReady("main"),
      mainGunCooldown: this.player.weaponCooldownProgress("main"),
      objective,
      elapsed: this.time,
      remainTime: remain,
      destroyedEnemies: this.destroyedEnemies,
    };
    this.onHud(snap);
  }

  // ---------- 渲染 ----------

  private render() {
    const ctx = this.ctx;
    const vw = this.canvas.width;
    const vh = this.canvas.height;

    this.drawSea(ctx, vw, vh);

    ctx.save();
    const shake = this.consumeShake();
    ctx.translate(-this.camera.x + shake.x, -this.camera.y + shake.y);

    // 按 layer 排序渲染
    const sorted = this.entities.slice().sort((a, b) => a.layer - b.layer);
    for (const e of sorted) {
      if (e.alive) e.render(ctx);
    }

    ctx.restore();

    this.drawFog(ctx, vw, vh);
  }

  /** 绘制海面：分层渐变 + 动态波纹 */
  private drawSea(ctx: CanvasRenderingContext2D, vw: number, vh: number) {
    const grad = ctx.createLinearGradient(0, 0, 0, vh);
    grad.addColorStop(0, "#0a1424");
    grad.addColorStop(0.5, "#0f1a2e");
    grad.addColorStop(1, "#142a44");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, vw, vh);

    // 波纹（屏幕空间，随相机偏移）
    ctx.save();
    ctx.strokeStyle = "rgba(58, 90, 122, 0.18)";
    ctx.lineWidth = 1;
    const offX = this.camera.x;
    const offY = this.camera.y;
    const step = 48;
    for (let y = -step; y < vh + step; y += step) {
      ctx.beginPath();
      for (let x = -step; x < vw + step; x += 6) {
        const wy = y + Math.sin((x + offX) * 0.02 + this.wavePhase * 1.5 + y * 0.03) * 3;
        if (x === -step) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  /** 边缘雾气与暗角 */
  private drawFog(ctx: CanvasRenderingContext2D, vw: number, vh: number) {
    const grad = ctx.createRadialGradient(
      vw / 2, vh / 2, Math.min(vw, vh) * 0.35,
      vw / 2, vh / 2, Math.max(vw, vh) * 0.75
    );
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(1, "rgba(0,0,0,0.55)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, vw, vh);

    // 低血量红边
    if (this.player && this.player.alive && this.player.hp / this.player.maxHp < 0.3) {
      const pulse = 0.25 + Math.sin(this.time * 6) * 0.1;
      ctx.fillStyle = `rgba(192, 57, 43, ${pulse})`;
      ctx.fillRect(0, 0, vw, vh);
    }
  }

  /** 供 Projectile 读取：所有可能被命中的舰船 */
  getShips(): Ship[] {
    const list: Ship[] = [];
    if (this.player) list.push(this.player);
    for (const a of this.allies) if (a.alive) list.push(a);
    for (const e of this.enemies) if (e.alive) list.push(e);
    return list;
  }

  /** 供 CollisionSystem 读取：当前所有弹药实体 */
  getProjectiles(): Projectile[] {
    return this.entities.filter((e) => e instanceof Projectile) as Projectile[];
  }
}
