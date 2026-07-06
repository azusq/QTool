// ============================================================
// Projectile · 弹药基类
// 所有飞行物（炮弹/鱼雷）的根基，可被任意武器复用
// 由武器创建，由碰撞系统检测命中，命中后对舰船造成伤害
// ============================================================
import { Entity } from "@/game/core/Entity";
import { Vector2 } from "@/game/core/Vector2";
import type { Faction } from "@/types/game";

export abstract class Projectile extends Entity {
  layer = 20;
  /** 飞行速度向量 */
  velocity: Vector2;
  /** 伤害值 */
  damage: number;
  /** 发射方阵营（避免误伤己方） */
  ownerFaction: Faction;
  /** 发射者 id（避免命中自身） */
  ownerId: number;
  /** 存活时长（秒） */
  lifetime: number;
  /** 飞行累计距离，用于超射程销毁 */
  private traveled = 0;
  /** 最大射程 */
  range: number;

  constructor(
    x: number,
    y: number,
    angle: number,
    speed: number,
    damage: number,
    ownerFaction: Faction,
    ownerId: number,
    range: number
  ) {
    super(x, y);
    this.velocity = Vector2.fromAngle(angle, speed);
    this.rotation = angle;
    this.damage = damage;
    this.ownerFaction = ownerFaction;
    this.ownerId = ownerId;
    this.range = range;
    this.lifetime = range / speed + 0.2;
    this.radius = 4;
  }

  update(dt: number): void {
    this.pos.x += this.velocity.x * dt;
    this.pos.y += this.velocity.y * dt;
    this.traveled += this.velocity.length() * dt;
    this.lifetime -= dt;

    // 超射程 / 超时 / 出界 -> 销毁
    const s = this.scene;
    if (
      this.lifetime <= 0 ||
      this.traveled > this.range ||
      (s && (this.pos.x < -50 || this.pos.x > s.worldW + 50 || this.pos.y < -50 || this.pos.y > s.worldH + 50))
    ) {
      this.onExpire();
      this.destroy();
    }
  }

  /** 子类可在销毁前触发落水等效果 */
  protected onExpire(): void {
    // 默认无操作
  }

  /** 命中舰船时由碰撞系统调用 */
  onHit(): void {
    this.destroy();
  }
}
