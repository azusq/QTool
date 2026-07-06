// ============================================================
// Weapon · 武器基类
// 所有舰载武器（主炮/副炮/鱼雷）的根基，可挂载到任意舰船
// 负责冷却、射击角度计算、弹药散布，子类只实现具体弹药生成
// ============================================================
import type { Ship } from "@/game/entities/Ship";
import type { WeaponSlot, WeaponType } from "@/types/game";

export abstract class Weapon {
  protected slot: WeaponSlot;
  protected ship: Ship;
  protected timer = 0;

  constructor(slot: WeaponSlot, ship: Ship) {
    this.slot = slot;
    this.ship = ship;
  }

  get type(): WeaponType {
    return this.slot.type;
  }

  /** 每帧推进冷却 */
  update(dt: number): void {
    if (this.timer > 0) this.timer -= dt;
  }

  canFire(): boolean {
    return this.timer <= 0;
  }

  /** 冷却进度 0~1，1 表示就绪（供 HUD 显示） */
  cooldownProgress(): number {
    if (this.slot.cooldown <= 0) return 1;
    return 1 - Math.max(0, this.timer) / this.slot.cooldown;
  }

  /**
   * 朝指定角度（世界弧度）开火
   * 自动处理挂载点位置旋转与弹药散布
   */
  fire(angle: number): void {
    if (!this.canFire()) return;
    this.timer = this.slot.cooldown;

    // 挂载点在世界坐标
    const cos = Math.cos(this.ship.rotation);
    const sin = Math.sin(this.ship.rotation);
    const lx = this.slot.position.x;
    const ly = this.slot.position.y;
    const wx = this.ship.pos.x + lx * cos - ly * sin;
    const wy = this.ship.pos.y + lx * sin + ly * cos;

    // 散布
    const a = angle + (Math.random() - 0.5) * this.slot.spread * 2;
    this.spawnProjectile(wx, wy, a);
  }

  /** 子类实现：生成具体弹药并加入场景 */
  protected abstract spawnProjectile(x: number, y: number, angle: number): void;
}
