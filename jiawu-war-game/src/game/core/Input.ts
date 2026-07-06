// ============================================================
// Input · 输入管理器
// 统一处理键盘 / 鼠标 / 触控，向 GameCore 提供查询接口
// 可被任意需要输入的场景复用
// ============================================================

export class Input {
  private keys = new Set<string>();
  /** 鼠标在画布坐标系（CSS 像素）中的位置 */
  mouseX = 0;
  mouseY = 0;
  /** 鼠标按键按下状态 */
  mouseDown = false;
  /** 本帧是否触发点击（用于点按型操作） */
  private _clickQueued = false;

  private canvas: HTMLCanvasElement | null = null;
  private boundKeyDown: (e: KeyboardEvent) => void;
  private boundKeyUp: (e: KeyboardEvent) => void;
  private boundMouseMove: (e: MouseEvent) => void;
  private boundMouseDown: (e: MouseEvent) => void;
  private boundMouseUp: (e: MouseEvent) => void;
  private boundTouchStart: (e: TouchEvent) => void;
  private boundTouchMove: (e: TouchEvent) => void;
  private boundTouchEnd: (e: TouchEvent) => void;

  constructor() {
    this.boundKeyDown = (e) => {
      this.keys.add(e.key.toLowerCase());
      // 阻止方向键滚动页面
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
    };
    this.boundKeyUp = (e) => this.keys.delete(e.key.toLowerCase());
    this.boundMouseMove = (e) => this.updateMouse(e.clientX, e.clientY);
    this.boundMouseDown = (e) => {
      this.mouseDown = true;
      this._clickQueued = true;
      this.updateMouse(e.clientX, e.clientY);
    };
    this.boundMouseUp = () => {
      this.mouseDown = false;
    };
    this.boundTouchStart = (e) => {
      if (e.touches.length > 0) {
        this.mouseDown = true;
        this._clickQueued = true;
        this.updateMouse(e.touches[0].clientX, e.touches[0].clientY);
      }
      e.preventDefault();
    };
    this.boundTouchMove = (e) => {
      if (e.touches.length > 0) {
        this.updateMouse(e.touches[0].clientX, e.touches[0].clientY);
      }
      e.preventDefault();
    };
    this.boundTouchEnd = (e) => {
      this.mouseDown = false;
      e.preventDefault();
    };
  }

  /** 绑定到指定画布与 window */
  attach(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    window.addEventListener("keydown", this.boundKeyDown);
    window.addEventListener("keyup", this.boundKeyUp);
    canvas.addEventListener("mousemove", this.boundMouseMove);
    canvas.addEventListener("mousedown", this.boundMouseDown);
    window.addEventListener("mouseup", this.boundMouseUp);
    canvas.addEventListener("touchstart", this.boundTouchStart, { passive: false });
    canvas.addEventListener("touchmove", this.boundTouchMove, { passive: false });
    canvas.addEventListener("touchend", this.boundTouchEnd, { passive: false });
  }

  detach() {
    window.removeEventListener("keydown", this.boundKeyDown);
    window.removeEventListener("keyup", this.boundKeyUp);
    if (this.canvas) {
      this.canvas.removeEventListener("mousemove", this.boundMouseMove);
      this.canvas.removeEventListener("mousedown", this.boundMouseDown);
      this.canvas.removeEventListener("touchstart", this.boundTouchStart);
      this.canvas.removeEventListener("touchmove", this.boundTouchMove);
      this.canvas.removeEventListener("touchend", this.boundTouchEnd);
    }
    window.removeEventListener("mouseup", this.boundMouseUp);
    this.keys.clear();
  }

  private updateMouse(clientX: number, clientY: number) {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    // 转换为画布逻辑坐标（与 width/height 属性一致）
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    this.mouseX = (clientX - rect.left) * scaleX;
    this.mouseY = (clientY - rect.top) * scaleY;
  }

  /** 某键是否按下 */
  isDown(key: string): boolean {
    return this.keys.has(key.toLowerCase());
  }

  /** 任意一键按下 */
  anyDown(...keys: string[]): boolean {
    return keys.some((k) => this.keys.has(k.toLowerCase()));
  }

  /** 消费一次点击事件 */
  consumeClick(): boolean {
    const c = this._clickQueued;
    this._clickQueued = false;
    return c;
  }

  /** 持续开火状态：鼠标按下 或 空格 */
  isFiring(): boolean {
    return this.mouseDown || this.isDown(" ");
  }
}
