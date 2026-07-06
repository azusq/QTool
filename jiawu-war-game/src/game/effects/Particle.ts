// ============================================================
// Particle · 粒子效果基类
// 所有视觉特效（爆炸/水花/烟雾）的根基，可被任意战斗场景复用
// ============================================================
import { Entity } from "@/game/core/Entity";

export abstract class Particle extends Entity {
  layer = 30;
  /** 剩余生命（秒） */
  life: number;
  /** 初始生命，用于计算进度 0~1 */
  readonly maxLife: number;

  constructor(x: number, y: number, life: number) {
    super(x, y);
    this.life = life;
    this.maxLife = life;
  }

  /** 生命进度 0(刚生成)~1(已消亡) */
  protected progress(): number {
    return 1 - this.life / this.maxLife;
  }

  update(dt: number): void {
    this.life -= dt;
    if (this.life <= 0) {
      this.destroy();
    }
  }
}
