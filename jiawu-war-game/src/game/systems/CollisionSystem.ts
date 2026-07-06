// ============================================================
// CollisionSystem · 碰撞系统
// 可复用的弹药-舰船碰撞解算：遍历弹药与异阵营舰船，命中则造成伤害与特效
// ============================================================
import type { GameCore } from "@/game/core/GameCore";
import { Projectile } from "@/game/projectiles/Projectile";

export function resolveCollisions(scene: GameCore): void {
  const ships = scene.getShips();
  const projectiles = scene.getProjectiles();

  for (const p of projectiles) {
    if (!p.alive) continue;
    for (const ship of ships) {
      if (!ship.alive) continue;
      // 同阵营不误伤、不命中发射者自身
      if (ship.faction === p.ownerFaction) continue;
      if (ship.id === p.ownerId) continue;

      if (p.collidesWith(ship)) {
        ship.takeDamage(p.damage);
        // 命中特效：鱼雷/大威力弹药爆炸更大
        const big = p.damage > 80;
        scene.spawnExplosion(p.pos.x, p.pos.y, big ? 1.8 : 0.9);
        if (big) scene.spawnSmoke(p.pos.x, p.pos.y, 1.2);
        p.onHit();
        break;
      }
    }
  }
}
