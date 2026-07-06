// ============================================================
// Battle · 战斗关卡
// 挂载 Canvas、驱动 GameCore、显示 HUD、暂停/结算面板
// ============================================================
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Home, RotateCcw, ChevronRight, Pause, Play } from "lucide-react";
import HUD from "@/components/HUD";
import { getCampaign, getShip, getAllCampaigns } from "@/data";
import { GameCore } from "@/game/core/GameCore";
import { useGameStore } from "@/store";
import type { BattleResult, HudSnapshot } from "@/types/game";

export default function Battle() {
  const { campaignId } = useParams();
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<GameCore | null>(null);

  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [paused, setPaused] = useState(false);
  const [result, setResult] = useState<BattleResult | null>(null);

  const campaign = campaignId ? getCampaign(campaignId) : undefined;

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || !campaign) return;

    // 画布尺寸跟随容器（CSS 像素 1:1，保证相机与世界比例稳定）
    const resize = () => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // 装配战役
    const core = new GameCore(canvas, campaign);
    coreRef.current = core;
    const playerShip = getShip(campaign.playerShipId)!;
    const enemies = campaign.enemyShipIds.map((id) => getShip(id)!).filter(Boolean);
    const allies = (campaign.allyShipIds ?? []).map((id) => getShip(id)!).filter(Boolean);
    core.load(playerShip, enemies, allies);

    core.onHud = (snap) => setHud(snap);
    core.onEnd = (r) => {
      setResult(r);
      if (r.victory) useGameStore.getState().clearCampaign(campaign.id);
    };
    core.start();

    return () => {
      ro.disconnect();
      core.stop();
      coreRef.current = null;
    };
  }, [campaign]);

  const togglePause = () => {
    const core = coreRef.current;
    if (!core || result) return;
    if (core.isPaused) {
      core.resume();
      setPaused(false);
    } else {
      core.pause();
      setPaused(true);
    }
  };

  if (!campaign) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-deep text-paper">
        <button onClick={() => navigate("/")} className="seal-btn px-6 py-2">
          返回首页
        </button>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative h-screen w-screen overflow-hidden bg-sea-deep">
      <canvas ref={canvasRef} className="block h-full w-full touch-none" />

      {hud && !result && <HUD hud={hud} onPause={togglePause} />}

      {/* 战役名水印 */}
      <div className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 font-kai text-sm tracking-[0.4em] text-paper/30">
        {campaign.name} · {campaign.date}
      </div>

      {/* 暂停面板 */}
      {paused && !result && (
        <Overlay>
          <Pause className="mx-auto h-10 w-10 text-bronze" />
          <h2 className="mt-4 font-kai text-4xl text-paper">暂歇</h2>
          <p className="mt-2 font-hei text-sm text-paper/50">战事暂停，整军再战</p>
          <div className="mt-8 flex flex-col gap-3">
            <button onClick={togglePause} className="seal-btn px-10 py-3">
              <span className="inline-flex items-center gap-2">
                <Play className="h-4 w-4" /> 继续战斗
              </span>
            </button>
            <button
              onClick={() => navigate("/")}
              className="inline-flex items-center justify-center gap-2 rounded-sm border border-bronze/40 px-10 py-2 font-kai text-paper/70 transition hover:border-bronze hover:text-paper"
            >
              <Home className="h-4 w-4" /> 弃战回营
            </button>
          </div>
        </Overlay>
      )}

      {/* 结算面板 */}
      {result && (
        <ResultOverlay
          result={result}
          campaignId={campaign.id}
          historicalResult={campaign.historicalResult}
        />
      )}
    </div>
  );
}

// ---------- 结算面板 ----------

function ResultOverlay({
  result,
  campaignId,
  historicalResult,
}: {
  result: BattleResult;
  campaignId: string;
  historicalResult: string;
}) {
  const navigate = useNavigate();
  const allCampaigns = getAllCampaigns();
  const idx = allCampaigns.findIndex((c) => c.id === campaignId);
  const next = allCampaigns[idx + 1];
  const isLast = idx === allCampaigns.length - 1;
  const cleared = useGameStore((s) => s.clearedCount);

  return (
    <Overlay>
      <div
        className={`vermilion-seal mx-auto animate-seal-stamp`}
        style={{ width: 72, height: 72, fontSize: 30 }}
      >
        {result.victory ? "捷" : "殇"}
      </div>
      <h2
        className={`mt-5 font-kai text-5xl font-black tracking-widest ${
          result.victory ? "text-paper ink-title" : "text-vermilion-light"
        }`}
      >
        {result.victory ? "凯旋" : "折戟沉沙"}
      </h2>
      <p className="mt-2 font-kai text-sm text-paper/55">
        {result.victory
          ? `若历史可重来，你为北洋争得一线生机`
          : `历史的重演，先烈之败，非战之罪`}
      </p>

      {/* 战绩 */}
      <div className="mt-6 flex gap-6 font-hei text-sm text-paper/70">
        <span>击沉敌舰 <b className="text-vermilion-light">{result.destroyedEnemies}</b></span>
        <span>鏖战 <b className="text-vermilion-light">{Math.floor(result.elapsed)}</b> 秒</span>
      </div>

      {/* 历史对照 */}
      <div className="mt-6 max-w-xl rounded-sm border border-bronze/30 bg-black/50 p-5">
        <p className="mb-2 font-kai text-xs tracking-widest text-bronze/80">—— 史实 ——</p>
        <p className="font-hei text-xs leading-relaxed text-paper/65">{historicalResult}</p>
      </div>

      {/* 操作 */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={() => navigate(`/battle/${campaignId}`)}
          className="inline-flex items-center gap-2 rounded-sm border border-bronze/40 px-6 py-2 font-kai text-paper/80 transition hover:border-bronze hover:text-paper"
        >
          <RotateCcw className="h-4 w-4" /> 再战
        </button>
        {result.victory && next && cleared > idx && (
          <button
            onClick={() => navigate(`/briefing/${next.id}`)}
            className="seal-btn px-8 py-2"
          >
            <span className="inline-flex items-center gap-2">
              下一战役 <ChevronRight className="h-4 w-4" />
            </span>
          </button>
        )}
        {result.victory && isLast && (
          <button onClick={() => navigate("/ending")} className="seal-btn px-8 py-2">
            <span className="inline-flex items-center gap-2">
              卷尾反思 <ChevronRight className="h-4 w-4" />
            </span>
          </button>
        )}
        <button
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 rounded-sm border border-bronze/40 px-6 py-2 font-kai text-paper/70 transition hover:border-bronze hover:text-paper"
        >
          <Home className="h-4 w-4" /> 回首卷
        </button>
      </div>
    </Overlay>
  );
}

// ---------- 通用遮罩 ----------

function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/80 px-6 text-center backdrop-blur-sm">
      {children}
    </div>
  );
}
