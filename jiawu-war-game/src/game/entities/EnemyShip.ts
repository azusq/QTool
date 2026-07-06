// ============================================================
// EnemyShip · AI 舰船
// 由简易 AI 驱动，可作敌舰（japanese）或友军（beiyang）
// 行为：索敌 -> 接近至理想射程 -> 转向瞄准 -> 开火/雷击
// ============================================================
import { Ship } from "./Ship";
import { Vector2 } from "@/game/core/Vector2";
import type { ShipConfig, Faction, WeaponType } from "@/types/game";

export class EnemyShip extends Ship {
  /** 是否为敌方（true=敌舰，false=友军 AI） */
  hostile: boolean;
  /** 当前锁定目标 */
  private target: Ship | null = null;
  /** 重新索敌计时 */
  private retargetTimer = 0;
  /** 当前航速 */
  private currentSpeed = 0;
  /** 机动随机相位（让不同舰艇动作有差异） */
  private wanderPhase = Math.random() * Math.PI * 2;

  constructor(config: ShipConfig, scene: any, faction: Faction, hostile: boolean) {
    super(config);
    this.scene = scene;
    this.hostile = hostile;
    this.faction = faction;
  }

  update(dt: number): void {
    super.update(dt);

    this.retargetTimer -= dt;
    if (this.retargetTimer <= 0 || !this.target || !this.target.alive) {
      this.retargetTimer = 1.0;
      this.acquireTarget();
    }

    if (this.target) {
      this.actTowards(this.target, dt);
    } else {
      // 无目标：缓慢巡弋
      this.wanderPhase += dt * 0.3;
      this.rotation += Math.sin(this.wanderPhase) * 0.2 * dt;
      this.currentSpeed += (this.speed * 0.4 - this.currentSpeed) * Math.min(1, dt * 2);
      this.pos.x += Math.cos(this.rotation) * this.currentSpeed * dt;
      this.pos.y += Math.sin(this.rotation) * this.currentSpeed * dt;
    }

    // 世界边界
    const s = this.scene!;
    this.pos.x = Math.max(40, Math.min(s.worldW - 40, this.pos.x));
    this.pos.y = Math.max(40, Math.min(s.worldH - 40, this.pos.y));
  }

  /** 寻找最近的敌对舰船 */
  private acquireTarget(): void {
    const s = this.scene as any;
    if (!s) return;
    const candidates: Ship[] = [];
    if (s.player && s.player.alive) candidates.push(s.player);
    if (s.allies) candidates.push(...s.allies.filter((a: Ship) => a.alive));
    if (s.enemies) candidates.push(...s.enemies.filter((e: Ship) => e.alive));

    let best: Ship | null = null;
    let bestDist = Infinity;
    for (const c of candidates) {
      if (c === this) continue;
      // 敌对判定：hostile 且不同阵营 / 友军且不同阵营
      const isEnemy = c.faction !== this.faction;
      if (!isEnemy) continue;
      const d = Vector2.distSq(this.pos, c.pos);
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    }
    this.target = best;
  }

  /** 朝目标机动并开火 */
  private actTowards(target: Ship, dt: number): void {
    const toTarget = new Vector2(target.pos.x - this.pos.x, target.pos.y - this.pos.y);
    const dist = toTarget.length();

    // 理想射程：主炮射程的 65%
    const mainW = this.getWeaponsByType("main")[0];
    const idealRange = mainW ? (mainW as any).slot.range * 0.65 : 320;
    const tol = 80;

    // 航行：太近则后撤，太远则逼近，否则保持横向机动
    let thrust = 0;
    if (dist > idealRange + tol) thrust = 1;
    else if (dist < idealRange - tol) thrust = -0.5;
    else thrust = 0.3;

    // 横向漂移（让阵形不死板）
    this.wanderPhase += dt * 0.8;
    const wander = Math.sin(this.wanderPhase) * 0.5;

    // 朝向：瞄准目标（带预判）
    const aimAngle = this.leadAim(target);
    // 让舰体朝向接近瞄准方向，便于开火；同时叠加横向偏转
    const desiredRot = aimAngle + wander * 0.15;
    const diff = Vector2.angleDiff(this.rotation, desiredRot);
    this.rotation += Math.sign(diff) * Math.min(Math.abs(diff), this.turnSpeed * dt);

    // 推进
    this.currentSpeed += (thrust * this.speed - this.currentSpeed) * Math.min(1, dt * 2);
    const forward = Vector2.fromAngle(this.rotation);
    this.pos.x += forward.x * this.currentSpeed * dt;
    this.pos.y += forward.y * this.currentSpeed * dt;

    // 开火：朝向与瞄准方向夹角足够小时
    const aimDiff = Math.abs(Vector2.angleDiff(this.rotation, aimAngle));
    if (aimDiff < 0.35 && dist < (mainW ? (mainW as any).slot.range : 500)) {
      this.fireType("main", aimAngle);
      this.fireType("secondary", aimAngle);
    }
    // 鱼雷：近距且大致对正
    if (this.getWeaponsByType("torpedo").length > 0 && aimDiff < 0.2 && dist < 360) {
      this.fireType("torpedo", aimAngle);
    }
  }

  /** 预判瞄准：考虑目标速度与弹药飞行时间 */
  private leadAim(target: Ship): number {
    const mainW = this.getWeaponsByType("main")[0];
    const projSpeed = mainW ? (mainW as any).slot.projectileSpeed : 540;
    const dx = target.pos.x - this.pos.x;
    const dy = target.pos.y - this.pos.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const t = dist / projSpeed;
    // 预测点
    const px = target.pos.x + target.velocity.x * t;
    const py = target.pos.y + target.velocity.y * t;
    return Math.atan2(py - this.pos.y, px - this.pos.x);
  }
}
