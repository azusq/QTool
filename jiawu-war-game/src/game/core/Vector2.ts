// ============================================================
// Vector2 · 二维向量数学工具
// 所有实体位置/速度/方向均基于此，可被任意游戏对象复用
// ============================================================

export class Vector2 {
  x: number;
  y: number;

  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
  }

  /** 创建零向量 */
  static zero(): Vector2 {
    return new Vector2(0, 0);
  }

  /** 从角度（弧度）创建单位向量 */
  static fromAngle(angle: number, length = 1): Vector2 {
    return new Vector2(Math.cos(angle) * length, Math.sin(angle) * length);
  }

  /** 两点间距离 */
  static dist(a: Vector2, b: Vector2): number {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /** 两点间距离平方（避免开方，用于性能） */
  static distSq(a: Vector2, b: Vector2): number {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return dx * dx + dy * dy;
  }

  set(x: number, y: number): this {
    this.x = x;
    this.y = y;
    return this;
  }

  copy(v: Vector2): this {
    this.x = v.x;
    this.y = v.y;
    return this;
  }

  clone(): Vector2 {
    return new Vector2(this.x, this.y);
  }

  add(v: Vector2): this {
    this.x += v.x;
    this.y += v.y;
    return this;
  }

  addScaled(v: Vector2, s: number): this {
    this.x += v.x * s;
    this.y += v.y * s;
    return this;
  }

  sub(v: Vector2): this {
    this.x -= v.x;
    this.y -= v.y;
    return this;
  }

  mul(s: number): this {
    this.x *= s;
    this.y *= s;
    return this;
  }

  length(): number {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }

  lengthSq(): number {
    return this.x * this.x + this.y * this.y;
  }

  /** 归一化为单位向量，零向量保持不变 */
  normalize(): this {
    const len = this.length();
    if (len > 1e-6) {
      this.x /= len;
      this.y /= len;
    }
    return this;
  }

  /** 当前向量对应的朝向角（弧度） */
  angle(): number {
    return Math.atan2(this.y, this.x);
  }

  /** 将角度限制到 [-PI, PI] */
  static normalizeAngle(a: number): number {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  /** 计算从 from 到 to 的最短角度差（带符号） */
  static angleDiff(from: number, to: number): number {
    return Vector2.normalizeAngle(to - from);
  }

  /** 线性插值 */
  static lerp(a: Vector2, b: Vector2, t: number): Vector2 {
    return new Vector2(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
  }
}
