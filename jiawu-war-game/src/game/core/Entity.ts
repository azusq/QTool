// ============================================================
// Entity · 游戏实体基类
// 所有可渲染/可更新对象（舰船/弹药/粒子）的根基，可被任意战斗场景复用
// ============================================================
import { Vector2 } from "./Vector2";

/** 场景接口：实体通过它向场景请求生成子对象、查询其它实体等 */
export interface IScene {
  spawn(entity: Entity): void;
  remove(entity: Entity): void;
  readonly player: Entity | null;
  readonly enemies: ReadonlyArray<Entity>;
  readonly allies: ReadonlyArray<Entity>;
  readonly worldW: number;
  readonly worldH: number;
  readonly time: number;
}

export abstract class Entity {
  /** 唯一 id，用于目标锁定等 */
  readonly id: number;
  /** 世界坐标 */
  pos: Vector2;
  /** 朝向角（弧度），0 = 朝右 */
  rotation = 0;
  /** 碰撞半径 */
  radius = 16;
  /** 是否存活，false 时场景会回收 */
  alive = true;
  /** 渲染层级，数值小的先画（在底层） */
  layer = 0;
  /** 所属场景引用（加入场景时注入） */
  scene: IScene | null = null;

  private static _nextId = 1;

  constructor(x = 0, y = 0) {
    this.id = Entity._nextId++;
    this.pos = new Vector2(x, y);
  }

  /** 每帧逻辑更新，dt 单位秒 */
  abstract update(dt: number): void;

  /** 每帧渲染，ctx 已平移到相机坐标 */
  abstract render(ctx: CanvasRenderingContext2D): void;

  /** 标记销毁（实际回收由场景统一处理） */
  destroy(): void {
    this.alive = false;
  }

  /** 与另一实体的圆碰撞检测 */
  collidesWith(other: Entity): boolean {
    const r = this.radius + other.radius;
    return Vector2.distSq(this.pos, other.pos) <= r * r;
  }
}
