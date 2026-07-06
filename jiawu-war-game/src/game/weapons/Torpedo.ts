// ============================================================
// Torpedo · 鱼雷发射管
// 水下慢速直航，命中伤害极高，冷却最长，是扭转战局的关键武器
// ============================================================
import { Weapon } from "./Weapon";
import { TorpedoShell } from "@/game/projectiles/TorpedoShell";

export class Torpedo extends Weapon {
  protected spawnProjectile(x: number, y: number, angle: number): void {
    const s = this.slot;
    const shell = new TorpedoShell(
      x,
      y,
      angle,
      s.projectileSpeed,
      s.damage,
      this.ship.faction,
      this.ship.id,
      s.range
    );
    this.ship.scene?.spawn(shell);
  }
}
