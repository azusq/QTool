// ============================================================
// TorpedoShell · 鱼雷
// 水下直线慢速飞行，带气泡尾迹，命中伤害极高
// ============================================================
import { Projectile } from "./Projectile";

export class TorpedoShell extends Projectile {
  private bubbleTimer = 0;

  constructor(
    x: number,
    y: number,
    angle: number,
    speed: number,
    damage: number,
    ownerFaction: "beiyang" | "japanese",
    ownerId: number,
    range: number
  ) {
    super(x, y, angle, speed, damage, ownerFaction, ownerId, range);
    this.radius = 5;
  }

  update(dt: number): void {
    super.update(dt);
    // 留下气泡尾迹（用 smoke 简化）
    this.bubbleTimer -= dt;
    if (this.bubbleTimer <= 0) {
      this.bubbleTimer = 0.06;
      const s = this.scene as any;
      if (s && s.spawnSmoke) {
        s.spawnSmoke(this.pos.x, this.pos.y, 0.4);
      }
    }
  }

  protected onExpire(): void {
    const s = this.scene as any;
    if (s && s.spawnSplash) s.spawnSplash(this.pos.x, this.pos.y, 0.7);
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.translate(this.pos.x, this.pos.y);
    ctx.rotate(this.rotation);

    // 鱼雷体
    ctx.fillStyle = "#1a2a3a";
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    // 弹头
    ctx.fillStyle = "#4a5a6a";
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(4, 3);
    ctx.lineTo(4, -3);
    ctx.closePath();
    ctx.fill();
    // 螺旋桨尾光
    ctx.fillStyle = "rgba(150, 200, 230, 0.6)";
    ctx.beginPath();
    ctx.arc(-7, 0, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
