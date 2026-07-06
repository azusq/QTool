// ============================================================
// Smoke · 烟雾特效
// 舰船受损/沉没时持续产生：灰色烟团上升并扩散消散
// ============================================================
import { Particle } from "./Particle";

export class Smoke extends Particle {
  private scale: number;
  private vx: number;
  private vy: number;

  constructor(x: number, y: number, scale = 1) {
    super(x, y, 1.4);
    this.scale = scale;
    // 略微向上飘并随机横向
    this.vx = (Math.random() - 0.5) * 14;
    this.vy = -12 - Math.random() * 16;
  }

  update(dt: number): void {
    super.update(dt);
    this.pos.x += this.vx * dt;
    this.pos.y += this.vy * dt;
    this.vy *= 0.98; // 逐渐减速
  }

  render(ctx: CanvasRenderingContext2D): void {
    const p = this.progress();
    const r = this.scale * (6 + p * 22);
    const alpha = (1 - p) * 0.5;
    const grad = ctx.createRadialGradient(this.pos.x, this.pos.y, 0, this.pos.x, this.pos.y, r);
    grad.addColorStop(0, `rgba(90, 90, 90, ${alpha})`);
    grad.addColorStop(1, "rgba(60, 60, 60, 0)");
    ctx.save();
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(this.pos.x, this.pos.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
