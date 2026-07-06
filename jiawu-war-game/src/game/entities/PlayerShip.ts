// ============================================================
// PlayerShip · 玩家舰船
// 由输入驱动：WASD/方向键航行、鼠标瞄准、左键/空格开炮、F 发射鱼雷
// ============================================================
import { Ship } from "./Ship";
import { Vector2 } from "@/game/core/Vector2";
import type { GameCore } from "@/game/core/GameCore";
import type { ShipConfig } from "@/types/game";

export class PlayerShip extends Ship {
  private core: GameCore;
  /** 当前航速（沿朝向） */
  private currentSpeed = 0;
  /** 鱼雷按键边缘检测 */
  private torpedoHeld = false;

  constructor(config: ShipConfig, core: GameCore) {
    super(config);
    this.core = core;
  }

  update(dt: number): void {
    super.update(dt);
    const input = this.core.input;

    // ---- 航行控制 ----
    const turn = (input.isDown("d") || input.isDown("arrowright") ? 1 : 0)
      - (input.isDown("a") || input.isDown("arrowleft") ? 1 : 0);
    this.rotation += turn * this.turnSpeed * dt;

    const thrust = (input.isDown("w") || input.isDown("arrowup") ? 1 : 0)
      - (input.isDown("s") || input.isDown("arrowdown") ? 1 : 0);
    const target = thrust * this.speed;
    // 平滑接近目标航速
    this.currentSpeed += (target - this.currentSpeed) * Math.min(1, dt * 3);

    const forward = Vector2.fromAngle(this.rotation);
    this.pos.x += forward.x * this.currentSpeed * dt;
    this.pos.y += forward.y * this.currentSpeed * dt;

    // 世界边界
    const s = this.scene!;
    this.pos.x = Math.max(40, Math.min(s.worldW - 40, this.pos.x));
    this.pos.y = Math.max(40, Math.min(s.worldH - 40, this.pos.y));

    // ---- 瞄准（鼠标世界坐标） ----
    const cam = this.core.camera;
    const worldMx = input.mouseX + cam.x;
    const worldMy = input.mouseY + cam.y;
    const aimAngle = Math.atan2(worldMy - this.pos.y, worldMx - this.pos.x);

    // ---- 开火 ----
    if (input.isFiring()) {
      this.fireType("main", aimAngle);
      this.fireType("secondary", aimAngle);
    }

    // 鱼雷：F 键 或 Shift（持续按住由冷却门控）
    const torpedoKey = input.isDown("f") || input.isDown("shift");
    if (torpedoKey) {
      this.fireType("torpedo", aimAngle);
      this.torpedoHeld = true;
    } else {
      this.torpedoHeld = false;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    super.render(ctx);
    // 玩家舰上方加一个金色标记环，便于辨识
    ctx.save();
    ctx.strokeStyle = "rgba(201, 168, 103, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(this.pos.x, this.pos.y, this.radius + 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
