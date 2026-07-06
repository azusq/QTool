// ============================================================
// HUD · 战斗界面信息层（可复用）
// 左上血量、右上敌情/目标/计时、底部武器冷却、暂停按钮
// ============================================================
import { Pause, Heart, Crosshair, Fish, Timer, Target } from "lucide-react";
import type { HudSnapshot } from "@/types/game";

interface Props {
  hud: HudSnapshot;
  onPause: () => void;
}

export default function HUD({ hud, onPause }: Props) {
  const hpRatio = hud.playerMaxHp > 0 ? hud.playerHp / hud.playerMaxHp : 0;
  const hpColor =
    hpRatio > 0.5 ? "bg-[#4a9d5a]" : hpRatio > 0.25 ? "bg-[#d4a843]" : "bg-vermilion";

  return (
    <div className="pointer-events-none absolute inset-0 z-20 select-none">
      {/* 左上：血量 */}
      <div className="absolute left-4 top-4 w-72 rounded-sm border border-bronze/40 bg-black/55 p-3 backdrop-blur-sm">
        <div className="flex items-center justify-between font-kai text-sm text-paper">
          <span className="inline-flex items-center gap-1.5">
            <Heart className="h-4 w-4 text-vermilion" /> 舰体
          </span>
          <span className="font-hei text-xs text-paper/70">
            {hud.playerHp} / {hud.playerMaxHp}
          </span>
        </div>
        <div className="mt-1.5 h-3 w-full overflow-hidden rounded-sm border border-black/60 bg-black/60">
          <div
            className={`h-full ${hpColor} transition-[width] duration-150`}
            style={{ width: `${hpRatio * 100}%` }}
          />
        </div>
      </div>

      {/* 右上：敌情 + 目标 + 计时 + 暂停 */}
      <div className="absolute right-4 top-4 flex flex-col items-end gap-2">
        <button
          onClick={onPause}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-sm border border-bronze/50 bg-black/55 px-3 py-1.5 font-kai text-sm text-paper backdrop-blur-sm transition hover:border-bronze hover:bg-black/70"
        >
          <Pause className="h-4 w-4" /> 暂停
        </button>
        <div className="rounded-sm border border-bronze/40 bg-black/55 px-3 py-2 text-right backdrop-blur-sm">
          <div className="inline-flex items-center gap-1.5 font-kai text-sm text-paper">
            <Target className="h-4 w-4 text-vermilion-light" /> {hud.objective}
          </div>
          <div className="mt-1 font-hei text-xs text-paper/70">
            残敌 <span className="text-vermilion-light">{hud.enemyCount}</span> / {hud.enemyTotal}
            ｜已击沉 {hud.destroyedEnemies}
          </div>
          <div className="mt-1 inline-flex items-center gap-1.5 font-hei text-xs text-paper/70">
            <Timer className="h-3.5 w-3.5" />
            {hud.remainTime !== undefined
              ? `坚守 ${Math.ceil(hud.remainTime)}s`
              : `${Math.floor(hud.elapsed)}s`}
          </div>
        </div>
      </div>

      {/* 底部：武器冷却 */}
      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-end gap-4">
        <WeaponSlot
          icon={<Crosshair className="h-5 w-5" />}
          label="主炮"
          ready={hud.mainGunReady}
          progress={hud.mainGunCooldown}
          hint="左键 / 空格"
        />
        <WeaponSlot
          icon={<Fish className="h-5 w-5" />}
          label="鱼雷"
          ready={hud.torpedoReady}
          progress={hud.torpedoCooldown}
          hint="F"
          wide
        />
      </div>

      {/* 操作提示（左下） */}
      <div className="absolute bottom-4 left-4 hidden rounded-sm border border-bronze/30 bg-black/40 px-3 py-2 font-hei text-[11px] leading-relaxed text-paper/55 backdrop-blur-sm md:block">
        <p>WASD / 方向键 航行　·　鼠标 瞄准</p>
        <p>左键 / 空格 开炮　·　F 鱼雷</p>
      </div>
    </div>
  );
}

function WeaponSlot({
  icon,
  label,
  ready,
  progress,
  hint,
  wide = false,
}: {
  icon: React.ReactNode;
  label: string;
  ready: boolean;
  progress: number;
  hint: string;
  wide?: boolean;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-sm border bg-black/55 px-4 py-2 backdrop-blur-sm transition ${
        ready ? "border-vermilion/70 shadow-[0_0_14px_rgba(192,57,43,0.35)]" : "border-bronze/40"
      } ${wide ? "w-40" : "w-32"}`}
    >
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 font-kai text-sm text-paper">
          <span className={ready ? "text-vermilion-light" : "text-bronze"}>{icon}</span>
          {label}
        </span>
        <span className="font-hei text-[10px] text-paper/50">{hint}</span>
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-black/60">
        <div
          className={`h-full transition-[width] duration-100 ${ready ? "bg-vermilion" : "bg-bronze"}`}
          style={{ width: `${Math.min(100, progress * 100)}%` }}
        />
      </div>
      <div className="mt-0.5 text-right font-hei text-[10px] text-paper/50">
        {ready ? "就绪" : "装填中"}
      </div>
    </div>
  );
}
