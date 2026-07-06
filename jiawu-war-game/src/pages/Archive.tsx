// ============================================================
// Archive · 历史档案
// 人物志 / 舰船志 / 战役年表 / 马关条约 四卷
// ============================================================
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, User, Anchor, Clock, Scroll } from "lucide-react";
import InkBackground from "@/components/InkBackground";
import Seal from "@/components/Seal";
import { getFigures, getAllShips, getHistory } from "@/data";
import type { Figure, ShipConfig } from "@/types/game";

type Tab = "figures" | "ships" | "timeline" | "treaty";

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "figures", label: "人物志", icon: <User className="h-4 w-4" /> },
  { id: "ships", label: "舰船志", icon: <Anchor className="h-4 w-4" /> },
  { id: "timeline", label: "战役年表", icon: <Clock className="h-4 w-4" /> },
  { id: "treaty", label: "马关条约", icon: <Scroll className="h-4 w-4" /> },
];

export default function Archive() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("figures");

  return (
    <div className="relative min-h-screen w-full text-paper">
      <InkBackground />
      <div className="mx-auto max-w-5xl px-6 py-12">
        <button
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 font-kai text-sm text-paper/60 transition hover:text-bronze"
        >
          <ArrowLeft className="h-4 w-4" /> 返回首页
        </button>

        <div className="mt-8 text-center">
          <Seal text="史" size={56} className="mx-auto" />
          <h1 className="mt-4 font-kai text-5xl font-black tracking-widest ink-title">历史档案</h1>
          <p className="mt-2 font-hei text-sm text-paper/50">人物 · 舰船 · 年表 · 条约</p>
        </div>

        {/* 标签栏 */}
        <div className="mt-10 flex flex-wrap justify-center gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-sm border px-5 py-2 font-kai text-sm transition ${
                tab === t.id
                  ? "border-vermilion bg-vermilion/15 text-paper"
                  : "border-bronze/30 bg-black/30 text-paper/60 hover:border-bronze/60"
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        <div className="mt-10">
          {tab === "figures" && <FiguresTab />}
          {tab === "ships" && <ShipsTab />}
          {tab === "timeline" && <TimelineTab />}
          {tab === "treaty" && <TreatyTab />}
        </div>
      </div>
    </div>
  );
}

// ---------- 人物志 ----------

function FiguresTab() {
  const figures = getFigures();
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {figures.map((f) => (
        <FigureCard key={f.id} figure={f} />
      ))}
    </div>
  );
}

function FigureCard({ figure }: { figure: Figure }) {
  const isBei = figure.faction === "beiyang";
  return (
    <div
      className={`rounded-sm border p-5 ${
        isBei ? "border-sea-foam/40 bg-sea-deep/30" : "border-vermilion/40 bg-[#1f1010]/40"
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-kai text-2xl font-bold text-paper">{figure.name}</h3>
          <p className="font-hei text-xs text-paper/55">{figure.title}</p>
        </div>
        <div className="text-right">
          <span
            className={`inline-block rounded-sm px-2 py-0.5 font-hei text-[10px] ${
              isBei ? "bg-sea-foam/20 text-sea-foam" : "bg-vermilion/20 text-vermilion-light"
            }`}
          >
            {isBei ? "北洋" : "联合舰队"}
          </span>
          <p className="mt-1 font-hei text-[11px] text-paper/45">{figure.years}</p>
        </div>
      </div>
      <p className="mt-3 font-hei text-sm leading-relaxed text-paper/70">{figure.bio}</p>
    </div>
  );
}

// ---------- 舰船志 ----------

function ShipsTab() {
  const ships = getAllShips();
  const beiyang = ships.filter((s) => s.faction === "beiyang");
  const japanese = ships.filter((s) => s.faction === "japanese");
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <ShipColumn title="北洋水师" ships={beiyang} accent="sea" />
      <ShipColumn title="日本联合舰队" ships={japanese} accent="vermilion" />
    </div>
  );
}

function ShipColumn({
  title,
  ships,
  accent,
}: {
  title: string;
  ships: ShipConfig[];
  accent: "sea" | "vermilion";
}) {
  const color = accent === "sea" ? "text-sea-foam" : "text-vermilion-light";
  const border = accent === "sea" ? "border-sea-foam/40" : "border-vermilion/40";
  return (
    <div>
      <h3 className={`mb-4 flex items-center gap-2 font-kai text-xl ${color}`}>
        <Anchor className="h-5 w-5" /> {title}
      </h3>
      <div className="space-y-3">
        {ships.map((s) => (
          <div key={s.id} className={`rounded-sm border ${border} bg-black/30 p-4`}>
            <div className="flex items-baseline justify-between">
              <h4 className="font-kai text-lg font-bold text-paper">{s.name}</h4>
              <span className="font-hei text-[11px] text-paper/45">
                {s.commissioned} · {s.displacement}t
              </span>
            </div>
            <p className="font-hei text-xs text-paper/55">{s.class}</p>
            <div className="mt-2 flex gap-3 font-hei text-[11px] text-paper/65">
              <span>舰体 {s.maxHp}</span>
              <span>航速 {s.speed}</span>
              <span>炮位 {s.weapons.length}</span>
            </div>
            {s.historicalNote && (
              <p className="mt-2 line-clamp-2 font-hei text-[11px] leading-relaxed text-paper/45">
                {s.historicalNote}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- 年表 ----------

function TimelineTab() {
  const events = getHistory().timeline;
  return (
    <div className="relative mx-auto max-w-2xl">
      {/* 中轴线 */}
      <div className="absolute left-4 top-0 h-full w-px bg-gradient-to-b from-bronze/60 via-bronze/30 to-transparent" />
      <div className="space-y-8">
        {events.map((e, i) => (
          <div key={i} className="relative pl-12">
            <Seal text="•" size={20} className="absolute left-[-6px] top-1" />
            <p className="font-kai text-sm tracking-widest text-vermilion-light">{e.date}</p>
            <h4 className="mt-1 font-kai text-xl text-paper">{e.title}</h4>
            <p className="mt-1 font-hei text-sm leading-relaxed text-paper/65">{e.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- 马关条约 ----------

function TreatyTab() {
  const { treaty } = getHistory();
  return (
    <div className="mx-auto max-w-3xl">
      <div className="aged-paper scroll-border rounded-sm px-8 py-10 md:px-14">
        <div className="text-center">
          <Seal text="约" size={48} className="mx-auto" />
          <h3 className="mt-4 font-kai text-3xl font-bold text-paper">{treaty.title}</h3>
          <p className="mt-3 font-hei text-sm leading-relaxed text-paper/70">{treaty.summary}</p>
        </div>

        <div className="mt-8">
          <p className="mb-3 font-kai text-sm tracking-widest text-bronze/80">主要条款</p>
          <ul className="space-y-2">
            {treaty.points.map((p, i) => (
              <li key={i} className="flex gap-3 font-hei text-sm leading-relaxed text-paper/75">
                <span className="mt-1 text-vermilion">▸</span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 border-t border-bronze/20 pt-6">
          <p className="mb-2 font-kai text-sm tracking-widest text-bronze/80">深远影响</p>
          <p className="font-hei text-sm leading-loose text-paper/75">{treaty.impact}</p>
        </div>
      </div>
    </div>
  );
}
