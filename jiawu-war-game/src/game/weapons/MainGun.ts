// ============================================================
// MainGun · 主炮
// 大口径舰炮，单发伤害高、冷却长，发射重型炮弹
// ============================================================
import { Weapon } from "./Weapon";
import { Cannonball } from "@/game/projectiles/Cannonball";

export class MainGun extends Weapon {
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
      true // big
    );
    this.ship.scene?.spawn(shell);
  }
}
