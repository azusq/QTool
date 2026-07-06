# 甲午风云 · 技术架构文档

## 1. 架构设计

```mermaid
flowchart TD
    subgraph FE["前端层 (Vite + React 18)"]
        UI["React UI 层<br/>首页/战役选择/档案/结算"]
        HUD["HUD 组件层<br/>血条/弹药/暂停"]
        CANVAS["Canvas 渲染层<br/>海面/舰船/弹道/粒子"]
    end

    subgraph ENG["游戏引擎层 (纯 TS 模块)"]
        CORE["GameCore 主循环"]
        ENT["Entity 实体基类"]
        SHIP["Ship 舰船系统"]
        WEAPON["Weapon 武器系统"]
        PROJ["Projectile 弹药系统"]
        PART["Particle 粒子系统"]
        COL["Collision 碰撞检测"]
        AI["AI 行为树"]
    end

    subgraph DATA["数据层 (静态 JSON)"]
        CAMPAIGN["campaigns 战役配置"]
        SHIPDATA["ships 舰船数据"]
        HISTORY["history 历史档案"]
    end

    UI --> CANVAS
    HUD --> CANVAS
    CANVAS --> CORE
    CORE --> ENG
    ENG --> DATA
```

## 2. 技术说明

- **前端框架**: React 18 + TypeScript + TailwindCSS 3（UI 外壳与文档页面）
- **渲染**: HTML5 Canvas 2D（游戏战斗画面），React 负责 HUD 与页面
- **构建工具**: Vite 5（快速冷启动 + HMR）
- **动画**: CSS 动画处理卷轴/淡入；Canvas 内部用 requestAnimationFrame 主循环
- **状态管理**: React useState/useReducer（页面状态）+ 游戏内 GameCore 单例（战斗状态）
- **后端**: 无（纯前端单页应用，历史数据内置 JSON）
- **数据**: 静态 JSON 文件，按战役/舰船/档案分文件

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 首页：历史卷首 + 战役选择 |
| `/briefing/:campaignId` | 战前简报页 |
| `/battle/:campaignId` | 战斗关卡（Canvas） |
| `/archive` | 历史档案总览 |
| `/archive/ships` | 舰船志 |
| `/archive/figures` | 人物志 |
| `/archive/timeline` | 年表 |
| `/ending` | 通关结局反思页 |

## 4. 可复用对象设计（核心）

本项目的"枪战可复用对象"采用面向对象 + 组件式设计，所有战斗元素均继承自统一基类，可被任意战役复用。

### 4.1 类继承结构

```mermaid
classDiagram
    class Entity {
        +id
        +x
        +y
        +rotation
        +alive
        +update(dt)
        +render(ctx)
        +destroy()
    }
    class Ship {
        +hp
        +maxHp
        +speed
        +weapons
        +faction
        +ai
        +takeDamage()
    }
    class PlayerShip
    class EnemyShip
    class Weapon {
        +cooldown
        +range
        +projectileType
        +fire(target)
        +canFire()
    }
    class MainGun
    class Torpedo
    class SecondaryGun
    class Projectile {
        +damage
        +velocity
        +lifetime
        +owner
        +onHit()
    }
    class Cannonball
    class TorpedoShell
    class Particle {
        +life
        +size
        +color
    }
    class Explosion
    class Splash
    class Smoke

    Entity <|-- Ship
    Ship <|-- PlayerShip
    Ship <|-- EnemyShip
    Entity <|-- Projectile
    Projectile <|-- Cannonball
    Projectile <|-- TorpedoShell
    Entity <|-- Particle
    Particle <|-- Explosion
    Particle <|-- Splash
    Particle <|-- Smoke
    Ship o-- Weapon
    Weapon o-- Projectile
```

### 4.2 数据模型定义

```typescript
// 舰船配置
interface ShipConfig {
  id: string;
  name: string;           // 舰名，如「致远」
  faction: 'beiyang' | 'japanese';
  maxHp: number;
  speed: number;
  size: { w: number; h: number };
  weapons: WeaponSlot[];  // 武器挂载点
  color: string;
  historicalNote?: string;
}

// 武器配置
interface WeaponSlot {
  type: 'main' | 'secondary' | 'torpedo';
  position: { x: number; y: number };  // 相对舰船
  cooldown: number;     // 秒
  damage: number;
  projectileSpeed: number;
  range: number;
}

// 战役配置
interface CampaignConfig {
  id: string;
  name: string;          // 「黄海海战」
  date: string;          // 1894-09-17
  difficulty: 1 | 2 | 3;
  background: string;    // 历史背景
  playerShipId: string;
  enemyShipIds: string[];
  victoryCondition: {
    type: 'destroy_all' | 'survive_time' | 'destroy_target';
    target?: string;
    time?: number;
  };
  historicalResult: string;
}
```

## 5. 战斗主循环

```mermaid
flowchart LR
    A["输入处理"] --> B["AI 决策"]
    B --> C["物理更新"]
    C --> D["武器冷却"]
    D --> E["弹药更新"]
    E --> F["碰撞检测"]
    F --> G["粒子更新"]
    G --> H["渲染"]
    H --> I["胜负判定"]
    I --> A
```

## 6. 文件结构

```
jiawu-war-game/
├── src/
│   ├── main.tsx                  # React 入口
│   ├── App.tsx                   # 路由 + 页面切换
│   ├── pages/
│   │   ├── Home.tsx              # 首页（历史卷首 + 战役选择）
│   │   ├── Briefing.tsx          # 战前简报
│   │   ├── Battle.tsx            # 战斗页（挂载 Canvas）
│   │   ├── Archive.tsx           # 历史档案
│   │   └── Ending.tsx            # 结局反思
│   ├── components/
│   │   ├── HUD.tsx               # 战斗 HUD
│   │   ├── CampaignCard.tsx      # 战役卡片
│   │   └── InkBackground.tsx     # 水墨背景
│   ├── game/                     # ★可复用游戏对象★
│   │   ├── core/
│   │   │   ├── GameCore.ts       # 主循环 + 场景管理
│   │   │   ├── Entity.ts         # 实体基类
│   │   │   ├── Vector2.ts        # 向量数学
│   │   │   └── Input.ts          # 输入管理
│   │   ├── entities/
│   │   │   ├── Ship.ts           # 舰船基类
│   │   │   ├── PlayerShip.ts     # 玩家舰
│   │   │   └── EnemyShip.ts      # 敌舰（含 AI）
│   │   ├── weapons/
│   │   │   ├── Weapon.ts         # 武器基类
│   │   │   ├── MainGun.ts        # 主炮
│   │   │   ├── SecondaryGun.ts   # 副炮
│   │   │   └── Torpedo.ts        # 鱼雷
│   │   ├── projectiles/
│   │   │   ├── Projectile.ts     # 弹药基类
│   │   │   ├── Cannonball.ts     # 炮弹
│   │   │   └── TorpedoShell.ts   # 鱼雷弹
│   │   ├── effects/
│   │   │   ├── Particle.ts       # 粒子基类
│   │   │   ├── Explosion.ts      # 爆炸
│   │   │   ├── Splash.ts         # 水花
│   │   │   └── Smoke.ts          # 烟雾
│   │   └── systems/
│   │       ├── CollisionSystem.ts
│   │       ├── ParticleSystem.ts
│   │       └── AISystem.ts
│   ├── data/
│   │   ├── campaigns.json        # 战役配置
│   │   ├── ships.json            # 舰船数据
│   │   └── history.json          # 历史档案
│   ├── styles/
│   │   └── global.css            # 水墨主题全局样式
│   └── types/game.ts             # 类型定义
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── tsconfig.json
```
