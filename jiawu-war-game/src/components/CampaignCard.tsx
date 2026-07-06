// ============================================================
// CampaignCard · 战役选择卡片（可复用）
// 做旧地图质感，悬浮放大，含日期/难度/海域/简介，朱砂角标
// ============================================================
import { useNavigate } from "react-router-dom";
import { Lock, MapPin, Calendar, Swords } from "lucide-react";
import type { CampaignConfig } from "@/types/game";
import Seal from "./Seal";
import { cn } from "@/lib/utils";

interface Props {
  campaign: CampaignConfig;
  index: number;
  locked: boolean;
}

const DIFF_LABEL = ["", "易", "中", "难"];

export default function CampaignCard({ campaign, index, locked }: Props) {
  const navigate = useNavigate();

  const handleClick = () => {
    if (locked) return;
    navigate(`/briefing/${campaign.id}`);
  };

  return (
    <button
      onClick={handleClick}
      disabled={locked}
      className={cn(
        "group relative w-full overflow-hidden rounded-sm border-2 border-bronze/40 p-6 text-left transition-all duration-500",
        "bg-gradient-to-br from-[#1a1410] via-[#241a12] to-[#1a1410]",
        locked
          ? "cursor-not-allowed opacity-50"
          : "hover:-translate-y-1.5 hover:border-bronze hover:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.8)]"
      )}
      style={{ animationDelay: `${index * 120}ms` }}
    >
      {/* 做旧纹理 */}
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          background:
            "repeating-linear-gradient(0deg, rgba(176,141,87,0.04) 0px, rgba(176,141,87,0.04) 1px, transparent 1px, transparent 4px), radial-gradient(circle at 80% 10%, rgba(192,57,43,0.12), transparent 50%)",
        }}
      />

      {/* 朱砂角标：序号 */}
      <div className="absolute right-4 top-4">
        <Seal text={String(index + 1)} size={40} />
      </div>

      <div className="relative">
        <p className="font-kai text-xs tracking-[0.4em] text-bronze/80">壹捌玖肆 · 战役</p>
        <h3 className="mt-2 font-kai text-4xl font-black text-paper ink-title">
          {campaign.name}
        </h3>

        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 font-hei text-xs text-paper/70">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" /> {campaign.date}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" /> {campaign.sea}
          </span>
          <span className="inline-flex items-center gap-1">
            <Swords className="h-3.5 w-3.5" /> 难度 · {DIFF_LABEL[campaign.difficulty]}
          </span>
        </div>

        <p className="mt-4 line-clamp-4 font-hei text-sm leading-relaxed text-paper/65">
          {campaign.background}
        </p>

        <div className="mt-5 flex items-center justify-between">
          <span
            className={cn(
              "font-kai text-sm tracking-widest",
              locked ? "text-paper/40" : "text-vermilion-light group-hover:text-vermilion"
            )}
          >
            {locked ? "未解锁" : "披甲出战 →"}
          </span>
          {locked && <Lock className="h-4 w-4 text-paper/40" />}
        </div>
      </div>

      {/* 悬浮底部金线 */}
      <div className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-vermilion via-bronze to-transparent transition-transform duration-500 group-hover:scale-x-100" />
    </button>
  );
}
