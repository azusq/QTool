// ============================================================
// 甲午风云 · 游戏类型定义
// 涵盖数据配置类型与运行时实体类型，供数据层与游戏引擎共用
// ============================================================

// ---------- 阵营 ----------
export type Faction = "beiyang" | "japanese";

// ---------- 武器类型 ----------
export type WeaponType = "main" | "secondary" | "torpedo";

// ---------- 数据配置类型（来自 JSON） ----------

/** 武器挂载点配置 */
export interface WeaponSlot {
  /** 武器类型：主炮 / 副炮 / 鱼雷 */
  type: WeaponType;
  /** 相对舰船中心的挂载坐标 */
  position: { x: number; y: number };
  /** 冷却时间（秒） */
  cooldown: number;
  /** 单发伤害 */
  damage: number;
  /** 弹药飞行速度（像素/秒） */
  projectileSpeed: number;
  /** 射程（像素） */
  range: number;
  /** 弹药散布角度（弧度），0 为精确 */
  spread: number;
}

/** 舰船配置 */
export interface ShipConfig {
  id: string;
  /** 舰名，如「致远」 */
  name: string;
  faction: Faction;
  /** 舰级/舰种，如「装甲舰」「穹甲巡洋舰」 */
  class: string;
  maxHp: number;
  /** 最大航速（像素/秒） */
  speed: number;
  /** 转向速度（弧度/秒） */
  turnSpeed: number;
  /** 舰船尺寸（像素） */
  size: { w: number; h: number };
  /** 武器挂载点 */
  weapons: WeaponSlot[];
  /** 主色调 */
  color: string;
  /** 排水量（吨）—— 仅展示 */
  displacement?: number;
  /** 服役年份 */
  commissioned?: number;
  /** 历史注记 */
  historicalNote?: string;
}

/** 胜利条件 */
export interface VictoryCondition {
  /** 全歼敌舰 / 坚持时长 / 击沉指定目标 */
  type: "destroy_all" | "survive_time" | "destroy_target";
  /** destroy_target 时的目标舰 id */
  target?: string;
  /** survive_time 时的时长（秒） */
  time?: number;
}

/** 战役配置 */
export interface CampaignConfig {
  id: string;
  /** 战役名，如「黄海海战」 */
  name: string;
  /** 历史日期 */
  date: string;
  difficulty: 1 | 2 | 3;
  /** 历史背景 */
  background: string;
  /** 玩家所乘舰船 id */
  playerShipId: string;
  /** 敌方舰船 id 列表 */
  enemyShipIds: string[];
  /** 友军舰船 id 列表（AI 控制，与玩家并肩作战） */
  allyShipIds?: string[];
  victory: VictoryCondition;
  /** 历史真实结果 */
  historicalResult: string;
  /** 海域描述（用于氛围） */
  sea: string;
}

// ---------- 历史档案 ----------

export interface Figure {
  id: string;
  name: string;
  faction: Faction;
  title: string;
  years: string;
  bio: string;
}

export interface TimelineEvent {
  date: string;
  title: string;
  detail: string;
}

export interface HistoryData {
  figures: Figure[];
  timeline: TimelineEvent[];
  treaty: {
    title: string;
    summary: string;
    points: string[];
    impact: string;
  };
}

// ---------- 运行时实体类型 ----------

/** 游戏状态 */
export type GameStatus = "ready" | "playing" | "paused" | "won" | "lost";

/** HUD 快照（每帧由 GameCore 推送给 React） */
export interface HudSnapshot {
  playerHp: number;
  playerMaxHp: number;
  enemyCount: number;
  enemyTotal: number;
  torpedoReady: boolean;
  torpedoCooldown: number;     // 0~1，1 表示就绪
  mainGunReady: boolean;
  mainGunCooldown: number;
  objective: string;
  elapsed: number;             // 已用时（秒）
  remainTime?: number;         // survive_time 模式剩余
  destroyedEnemies: number;
}

/** 战斗结果 */
export interface BattleResult {
  victory: boolean;
  destroyedEnemies: number;
  elapsed: number;
  campaignId: string;
}
