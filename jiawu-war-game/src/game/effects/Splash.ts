// ============================================================
// Splash · 水花特效
// 炮弹落水时产生：白色水柱向上溅起后回落
// ============================================================
import { Particle } from "./Particle";

interface Droplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export class Splash extends Particle {
  private scale: number;
  private droplets: Droplet[] = [];

  constructor(x: number, y: number, scale = 1) {
    super(x, y, 0.6);
    this.scale = scale;
    const count = Math.round(6 + scale * 6);
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
      const sp = (40 + Math.random() * 80) * scale;
      this.droplets.push({
        x: 0,
        y: 0,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
      });
    }
  }

  update(dt: number): void {
    super.update(dt);
    for (const d of this.droplets) {
      d.vy += 260 * dt; // 重力
      d.x += d.vx * dt;
      d.y += d.vy * dt;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    const alpha = 1 - this.progress();
    ctx.save();
    ctx.fillStyle = `rgba(200, 220, 235, ${alpha * 0.85})`;
    for (const d of this.droplets) {
      ctx.beginPath();
      ctx.arc(this.pos.x + d.x, this.pos.y + d.y, 2 * this.scale, 0, Math.PI * 2);
      ctx.fill();
    }
    // 底部水环
    ctx.strokeStyle = `rgba(200, 220, 235, ${alpha * 0.4})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(this.pos.x, this.pos.y, 6 * this.scale * (1 + this.progress()), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
