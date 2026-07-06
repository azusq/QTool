// ============================================================
// Ship · 舰船基类
// 所有舰船（玩家/友军/敌舰）的根基，挂载武器、管理血量与航迹
// 通过 WeaponSlot 配置动态装配武器，可被任意战役复用
// ============================================================
import { Entity } from "@/game/core/Entity";
import { Vector2 } from "@/game/core/Vector2";
import type { ShipConfig, Faction, WeaponType } from "@/types/game";
import { Weapon } from "@/game/weapons/Weapon";
import { MainGun } from "@/game/weapons/MainGun";
import { SecondaryGun } from "@/game/weapons/SecondaryGun";
import { Torpedo } from "@/game/weapons/Torpedo";

/** 武器工厂：根据 slot 创建对应武器实例 */
function createWeapon(slot: ShipConfig["weapons"][number], ship: Ship): Weapon {
  switch (slot.type) {
    case "main":
      return new MainGun(slot, ship);
    case "secondary":
      return new SecondaryGun(slot, ship);
    case "torpedo":
      return new Torpedo(slot, ship);
  }
}

export class Ship extends Entity {
  layer = 10;
  config: ShipConfig;
  faction: Faction;
  hp: number;
  maxHp: number;
  speed: number;
  turnSpeed: number;

  /** 挂载的武器列表 */
  weapons: Weapon[] = [];

  /** 当前速度向量（供 AI 预判瞄准使用） */
  velocity = new Vector2(0, 0);

  /** 航迹点（用于绘制尾迹） */
  protected wake: { x: number; y: number; age: number }[] = [];
  private wakeTimer = 0;

  /** 受损冒烟计时 */
  private smokeTimer = 0;
  private lastX = 0;
  private lastY = 0;

  constructor(config: ShipConfig, x = 0, y = 0) {
    super(x, y);
    this.config = config;
    this.faction = config.faction;
    this.hp = config.maxHp;
    this.maxHp = config.maxHp;
    this.speed = config.speed;
    this.turnSpeed = config.turnSpeed;
    this.radius = Math.max(config.size.w, config.size.h) * 0.42;
    this.lastX = x;
    this.lastY = y;
    // 装配武器
    this.weapons = config.weapons.map((slot) => createWeapon(slot, this));
  }

  // ---------- 武器相关（玩家与 AI 共用） ----------

  getWeaponsByType(type: WeaponType): Weapon[] {
    return this.weapons.filter((w) => w.type === type);
  }

  isWeaponReady(type: WeaponType): boolean {
    return this.getWeaponsByType(type).some((w) => w.canFire());
  }

  weaponCooldownProgress(type: WeaponType): number {
    const list = this.getWeaponsByType(type);
    if (list.length === 0) return 0;
    // 取最高就绪进度
    return Math.max(...list.map((w) => w.cooldownProgress()));
  }

  /** 朝指定角度发射所有指定类型武器 */
  fireType(type: WeaponType, angle: number): void {
    for (const w of this.getWeaponsByType(type)) {
      w.fire(angle);
    }
  }

  // ---------- 伤害 ----------

  takeDamage(amount: number): void {
    if (!this.alive) return;
    this.hp -= amount;
    if (this.hp <= 0) {
      this.hp = 0;
      this.sink();
    }
  }

  /** 沉没：大爆炸 + 销毁 */
  protected sink(): void {
    const s = this.scene as any;
    if (s) {
      s.spawnExplosion(this.pos.x, this.pos.y, 2.2);
      s.spawnExplosion(this.pos.x + 10, this.pos.y - 8, 1.4);
      s.spawnExplosion(this.pos.x - 12, this.pos.y + 6, 1.4);
      s.spawnSmoke(this.pos.x, this.pos.y, 2);
      // 通知场景统计
      if (this.faction === "japanese" && s.notifyEnemyDestroyed) {
        s.notifyEnemyDestroyed();
      }
    }
    this.destroy();
  }

  // ---------- 更新 ----------

  update(dt: number): void {
    // 计算速度向量（供 AI 预判）
    if (dt > 0) {
      this.velocity.set((this.pos.x - this.lastX) / dt, (this.pos.y - this.lastY) / dt);
    }
    this.lastX = this.pos.x;
    this.lastY = this.pos.y;

    // 武器冷却
    for (const w of this.weapons) w.update(dt);

    // 航迹
    this.wakeTimer -= dt;
    if (this.wakeTimer <= 0) {
      this.wakeTimer = 0.05;
      this.wake.push({ x: this.pos.x, y: this.pos.y, age: 0 });
      if (this.wake.length > 24) this.wake.shift();
    }
    for (const p of this.wake) p.age += dt;

    // 受损冒烟
    if (this.hp / this.maxHp < 0.5 && this.alive) {
      this.smokeTimer -= dt;
      if (this.smokeTimer <= 0) {
        this.smokeTimer = 0.25 + Math.random() * 0.2;
        const s = this.scene as any;
        if (s && s.spawnSmoke) {
          const off = (Math.random() - 0.5) * this.config.size.w * 0.4;
          s.spawnSmoke(this.pos.x + off, this.pos.y, 0.7);
        }
      }
    }
  }

  // ---------- 渲染 ----------

  render(ctx: CanvasRenderingContext2D): void {
    this.renderWake(ctx);
    this.renderHull(ctx);
    this.renderHpBar(ctx);
  }

  protected renderWake(ctx: CanvasRenderingContext2D): void {
    if (this.wake.length < 2) return;
    ctx.save();
    ctx.lineCap = "round";
    for (let i = 1; i < this.wake.length; i++) {
      const a = this.wake[i - 1];
      const b = this.wake[i];
      const t = i / this.wake.length;
      const alpha = (1 - a.age / 1.5) * 0.3 * t;
      if (alpha <= 0) continue;
      ctx.strokeStyle = `rgba(200, 220, 235, ${alpha})`;
      ctx.lineWidth = (this.config.size.h * 0.3) * t;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  protected renderHull(ctx: CanvasRenderingContext2D): void {
    const { w, h } = this.config.size;
    ctx.save();
    ctx.translate(this.pos.x, this.pos.y);
    ctx.rotate(this.rotation);

    // 阴影
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(2, 3, w * 0.5, h * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();

    // 船体（指向 +x）
    const hw = w * 0.5;
    const hh = h * 0.5;
    ctx.fillStyle = this.config.color;
    ctx.beginPath();
    ctx.moveTo(hw, 0);                 // 船首尖
    ctx.lineTo(hw * 0.4, -hh);         // 右舷前
    ctx.lineTo(-hw, -hh * 0.9);        // 左舷后
    ctx.quadraticCurveTo(-hw - h * 0.3, 0, -hw, hh * 0.9); // 船尾圆弧
    ctx.lineTo(hw * 0.4, hh);          // 右舷前
    ctx.closePath();
    ctx.fill();
    // 描边
    ctx.strokeStyle = "rgba(0,0,0,0.5)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // 甲板（浅色内层）
    ctx.fillStyle = "rgba(232, 220, 192, 0.18)";
    ctx.beginPath();
    ctx.moveTo(hw * 0.7, 0);
    ctx.lineTo(hw * 0.3, -hh * 0.6);
    ctx.lineTo(-hw * 0.8, -hh * 0.55);
    ctx.quadraticCurveTo(-hw - h * 0.15, 0, -hw * 0.8, hh * 0.55);
    ctx.lineTo(hw * 0.3, hh * 0.6);
    ctx.closePath();
    ctx.fill();

    // 烟囱
    ctx.fillStyle = "rgba(20,20,20,0.85)";
    const funnelCount = w > 60 ? 2 : 1;
    for (let i = 0; i < funnelCount; i++) {
      const fx = -w * 0.1 + (funnelCount === 2 ? (i - 0.5) * w * 0.25 : 0);
      ctx.beginPath();
      ctx.arc(fx, 0, Math.max(3, h * 0.22), 0, Math.PI * 2);
      ctx.fill();
    }

    // 主炮塔
    ctx.fillStyle = "rgba(40,40,40,0.9)";
    for (const slot of this.config.weapons) {
      if (slot.type === "main") {
        ctx.fillRect(slot.position.x - 3, slot.position.y - 3, 6, 6);
      }
    }

    // 旗帜（船尾，按阵营色）
    ctx.fillStyle = this.faction === "beiyang" ? "#c9a867" : "#c0392b";
    ctx.beginPath();
    ctx.moveTo(-hw - 2, 0);
    ctx.lineTo(-hw - 10, -4);
    ctx.lineTo(-hw - 10, 4);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  protected renderHpBar(ctx: CanvasRenderingContext2D): void {
    if (this.hp >= this.maxHp) return;
    const w = this.config.size.w * 0.8;
    const x = this.pos.x - w / 2;
    const y = this.pos.y - this.config.size.h * 0.5 - 10;
    ctx.save();
    // 底
    ctx.fillStyle = "rgba(0,0,0,0.6)";
    ctx.fillRect(x - 1, y - 1, w + 2, 5);
    // 血量
    const ratio = this.hp / this.maxHp;
    ctx.fillStyle =
      ratio > 0.5 ? "#4a9d5a" : ratio > 0.25 ? "#d4a843" : "#c0392b";
    ctx.fillRect(x, y, w * ratio, 3);
    ctx.restore();
  }
}
