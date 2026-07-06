// ============================================================
// SecondaryGun · 副炮
// 速射炮，单发伤害低、冷却短，形成弹幕压制
// ============================================================
import { Weapon } from "./Weapon";
import { Cannonball } from "@/game/projectiles/Cannonball";

export class SecondaryGun extends Weapon {
  protected spawnProjectile(x: number, y: number, angle: number): void {
    const s = this.slot;
    const shell = new Cannonball(
      x,
      y,
      angle,
      s.projectileSpeed,
      s.damage,
      this.ship.faction,
      this.ship.id,
      s.range,
      false // small
    );
    this.ship.scene?.spawn(shell);
  }
}
