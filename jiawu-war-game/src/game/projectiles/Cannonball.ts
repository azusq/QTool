// ============================================================
// Cannonball · 炮弹
// 主炮/副炮发射的实体弹丸，飞行轨迹为直线
// 落水产生水花，命中产生爆炸
// ============================================================
import { Projectile } from "./Projectile";

export class Cannonball extends Projectile {
  /** 是否为主炮弹（更大、更亮） */
  private big: boolean;

  constructor(
    x: number,
    y: number,
    angle: number,
    speed: number,
    damage: number,
    ownerFaction: "beiyang" | "japanese",
    ownerId: number,
    range: number,
    big = false
  ) {
    super(x, y, angle, speed, damage, ownerFaction, ownerId, range);
    this.big = big;
    this.radius = big ? 5 : 3;
  }

  protected onExpire(): void {
    // 落水溅起水花
    const s = this.scene as any;
    if (s && s.spawnSplash) s.spawnSplash(this.pos.x, this.pos.y, this.big ? 1 : 0.6);
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    // 拖尾
    const tx = this.pos.x - this.velocity.x * 0.02;
    const ty = this.pos.y - this.velocity.y * 0.02;
    const grad = ctx.createLinearGradient(tx, ty, this.pos.x, this.pos.y);
    grad.addColorStop(0, "rgba(255, 200, 120, 0)");
    grad.addColorStop(1, this.big ? "rgba(255, 180, 80, 0.8)" : "rgba(255, 220, 160, 0.7)");
    ctx.strokeStyle = grad;
    ctx.lineWidth = this.big ? 3 : 2;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(this.pos.x, this.pos.y);
    ctx.stroke();

    // 弹体
    ctx.fillStyle = this.big ? "#3a2a1a" : "#2a2a2a";
    ctx.beginPath();
    ctx.arc(this.pos.x, this.pos.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    // 高光
    ctx.fillStyle = "rgba(255, 220, 180, 0.5)";
    ctx.beginPath();
    ctx.arc(this.pos.x - 1, this.pos.y - 1, this.radius * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
