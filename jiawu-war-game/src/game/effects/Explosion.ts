// ============================================================
// Explosion · 爆炸特效
// 命中/舰船沉没时产生：先闪光、再扩散火球、最后烟尘
// ============================================================
import { Particle } from "./Particle";

export class Explosion extends Particle {
  private scale: number;

  constructor(x: number, y: number, scale = 1) {
    super(x, y, 0.7);
    this.scale = scale;
    this.radius = 8 * scale;
  }

  render(ctx: CanvasRenderingContext2D): void {
    const p = this.progress();
    const r = this.scale * (8 + p * 46);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    // 外层火球
    const grad = ctx.createRadialGradient(this.pos.x, this.pos.y, 0, this.pos.x, this.pos.y, r);
    const alpha = (1 - p) * 0.9;
    grad.addColorStop(0, `rgba(255, 240, 200, ${alpha})`);
    grad.addColorStop(0.3, `rgba(255, 160, 60, ${alpha * 0.9})`);
    grad.addColorStop(0.7, `rgba(180, 50, 20, ${alpha * 0.5})`);
    grad.addColorStop(1, "rgba(40, 20, 10, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(this.pos.x, this.pos.y, r, 0, Math.PI * 2);
    ctx.fill();

    // 中心强光（仅前期）
    if (p < 0.4) {
      const flash = (0.4 - p) / 0.4;
      ctx.fillStyle = `rgba(255, 255, 230, ${flash * 0.8})`;
      ctx.beginPath();
      ctx.arc(this.pos.x, this.pos.y, r * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
