// ============================================================
// Briefing · 战前简报
// 战役背景、敌我舰艇介绍、操作说明、出击入口
// ============================================================
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Swords, Anchor, Ship as ShipIcon, Flag, Play } from "lucide-react";
import InkBackground from "@/components/InkBackground";
import Seal from "@/components/Seal";
import { getCampaign, getShip } from "@/data";
import type { ShipConfig, VictoryCondition } from "@/types/game";

function objectiveText(v: VictoryCondition): string {
  if (v.type === "destroy_all") return "全歼敌方舰队";
  if (v.type === "destroy_target" && v.target) {
    const t = getShip(v.target);
    return `击沉敌舰「${t?.name ?? "旗舰"}」`;
  }
  if (v.type === "survive_time" && v.time) return `坚守阵地 ${v.time} 秒`;
  return "达成目标";
}

function ShipPanel({ ship, side }: { ship: ShipConfig; side: "我" | "敌" }) {
  const isAlly = side === "我";
  return (
    <div
      className={`rounded-sm border p-4 ${
        isAlly
          ? "border-sea-foam/40 bg-sea-deep/40"
          : "border-vermilion/40 bg-[#1f1010]/50"
      }`}
    >
      <div className="flex items-center justify-between">
        <h4 className="font-kai text-xl font-bold text-paper">{ship.name}</h4>
        <span
          className={`vermilion-seal ${isAlly ? "opacity-0" : ""}`}
          style={{ width: 28, height: 28, fontSize: 13 }}
        >
          {side}
        </span>
      </div>
      <p className="mt-1 font-hei text-xs text-paper/55">{ship.class}</p>
      <div className="mt-3 grid grid-cols-3 gap-2 font-hei text-[11px] text-paper/70">
        <Stat label="舰体" value={String(ship.maxHp)} />
        <Stat label="航速" value={String(ship.speed)} />
        <Stat label="排水" value={`${ship.displacement ?? "-"}t`} />
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        {ship.weapons.map((w, i) => (
          <span
            key={i}
            className="rounded-sm border border-bronze/30 bg-black/40 px-1.5 py-0.5 font-hei text-[10px] text-paper/60"
          >
            {w.type === "main" ? "主炮" : w.type === "secondary" ? "副炮" : "鱼雷"}×{w.damage}
          </span>
        ))}
      </div>
      {ship.historicalNote && (
        <p className="mt-2 line-clamp-2 font-hei text-[11px] leading-relaxed text-paper/45">
          {ship.historicalNote}
        </p>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-sm bg-black/30 px-2 py-1 text-center">
      <div className="text-[9px] text-paper/40">{label}</div>
      <div className="text-paper/85">{value}</div>
    </div>
  );
}

export default function Briefing() {
  const { campaignId } = useParams();
  const navigate = useNavigate();
  const campaign = campaignId ? getCampaign(campaignId) : undefined;

  if (!campaign) {
    return (
      <div className="relative min-h-screen w-full text-paper">
        <InkBackground />
        <div className="flex min-h-screen flex-col items-center justify-center gap-4">
          <p className="font-kai text-2xl text-paper/70">战役不存在</p>
          <button onClick={() => navigate("/")} className="seal-btn px-6 py-2">
            返回首页
          </button>
        </div>
      </div>
    );
  }

  const playerShip = getShip(campaign.playerShipId)!;
  const enemyShips = campaign.enemyShipIds.map((id) => getShip(id)!).filter(Boolean);
  const allyShips = (campaign.allyShipIds ?? []).map((id) => getShip(id)!).filter(Boolean);

  return (
    <div className="relative min-h-screen w-full text-paper">
      <InkBackground />

      <div className="mx-auto max-w-5xl px-6 py-12">
        {/* 顶栏 */}
        <button
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 font-kai text-sm text-paper/60 transition hover:text-bronze"
        >
          <ArrowLeft className="h-4 w-4" /> 返回战役选择
        </button>

        {/* 标题 */}
        <div className="mt-8 text-center">
          <Seal text="战" size={56} className="mx-auto" />
          <p className="mt-4 font-kai text-sm tracking-[0.4em] text-bronze/80">
            {campaign.date} · {campaign.sea}
          </p>
          <h1 className="mt-3 font-kai text-6xl font-black tracking-widest ink-title">
            {campaign.name}
          </h1>
          <div className="ink-divider mx-auto mt-5 w-40" />
        </div>

        {/* 背景叙述 */}
        <div className="aged-paper scroll-border mt-10 rounded-sm px-8 py-8 md:px-14">
          <p className="font-kai text-lg leading-loose text-paper/85">{campaign.background}</p>
        </div>

        {/* 目标 */}
        <div className="mt-8 flex items-center justify-center gap-3 rounded-sm border border-vermilion/40 bg-black/40 px-6 py-3">
          <TargetIcon />
          <span className="font-kai text-lg text-vermilion-light">{objectiveText(campaign.victory)}</span>
          <span className="font-hei text-xs text-paper/45">· 方为胜</span>
        </div>

        {/* 敌我舰艇 */}
        <div className="mt-12 grid gap-8 md:grid-cols-2">
          <div>
            <div className="mb-4 flex items-center gap-2">
              <Anchor className="h-5 w-5 text-sea-foam" />
              <h3 className="font-kai text-2xl text-paper">我方舰队 · 北洋水师</h3>
            </div>
            <div className="space-y-3">
              <ShipPanel ship={playerShip} side="我" />
              {allyShips.map((s) => (
                <ShipPanel key={s.id} ship={s} side="我" />
              ))}
            </div>
            <p className="mt-3 font-hei text-xs text-paper/45">
              你将指挥 <span className="text-sea-foam">{playerShip.name}</span> 舰出战
            </p>
          </div>

          <div>
            <div className="mb-4 flex items-center gap-2">
              <Flag className="h-5 w-5 text-vermilion" />
              <h3 className="font-kai text-2xl text-paper">敌方舰队 · 日本联合舰队</h3>
            </div>
            <div className="space-y-3">
              {enemyShips.map((s) => (
                <ShipPanel key={s.id} ship={s} side="敌" />
              ))}
            </div>
          </div>
        </div>

        {/* 操作说明 */}
        <div className="mt-12 rounded-sm border border-bronze/30 bg-black/40 p-6">
          <div className="mb-3 flex items-center gap-2">
            <ShipIcon className="h-5 w-5 text-bronze" />
            <h3 className="font-kai text-xl text-paper">操舰要领</h3>
          </div>
          <div className="grid gap-3 font-hei text-sm text-paper/70 md:grid-cols-2">
            <p><Keycap>W</Keycap><Keycap>A</Keycap><Keycap>S</Keycap><Keycap>D</Keycap> 或 方向键　控制航向航速</p>
            <p>鼠标移动　瞄准敌舰</p>
            <p><Keycap>左键</Keycap> 或 <Keycap>空格</Keycap>　主炮/副炮齐射</p>
            <p><Keycap>F</Keycap> 或 <Keycap>Shift</Keycap>　发射鱼雷（高伤害）</p>
          </div>
        </div>

        {/* 出击 */}
        <div className="mt-12 flex flex-col items-center gap-4">
          <button
            onClick={() => navigate(`/battle/${campaign.id}`)}
            className="seal-btn group px-12 py-4 text-xl"
          >
            <span className="inline-flex items-center gap-3">
              <Swords className="h-5 w-5" />
              披甲出战
              <Play className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </button>
          <p className="font-kai text-xs text-paper/40">历史不可改写，唯愿你比先烈多一分胜机</p>
        </div>
      </div>
    </div>
  );
}

function Keycap({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="mx-0.5 inline-block min-w-[1.6em] rounded border border-bronze/50 bg-black/50 px-1.5 py-0.5 text-center font-hei text-xs text-paper/85">
      {children}
    </kbd>
  );
}

function TargetIcon() {
  return <span className="text-vermilion">◎</span>;
}
