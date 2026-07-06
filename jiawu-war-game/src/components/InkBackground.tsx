// ============================================================
// InkBackground · 水墨氛围背景（可复用）
// 深色基底 + 漂移墨晕 + 浮动墨点，营造沉重历史氛围
// ============================================================
import { useMemo } from "react";

export default function InkBackground() {
  // 预生成漂浮墨点，避免每帧重算
  const drops = useMemo(
    () =>
      Array.from({ length: 14 }, () => ({
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: 80 + Math.random() * 220,
        delay: Math.random() * 8,
        dur: 14 + Math.random() * 12,
        op: 0.04 + Math.random() * 0.06,
      })),
    []
  );

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink-deep">
      {/* 主墨晕（深海墨蓝） */}
      <div
        className="absolute -inset-[10%]"
        style={{
          background:
            "radial-gradient(ellipse at 30% 20%, rgba(28,46,74,0.55) 0%, transparent 55%), radial-gradient(ellipse at 75% 80%, rgba(192,57,43,0.10) 0%, transparent 50%), radial-gradient(ellipse at 50% 50%, rgba(176,141,87,0.06) 0%, transparent 70%)",
        }}
      />
      {/* 漂浮墨点 */}
      {drops.map((d, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${d.left}%`,
            top: `${d.top}%`,
            width: d.size,
            height: d.size,
            opacity: d.op,
            background:
              "radial-gradient(circle, rgba(232,220,192,0.6) 0%, transparent 65%)",
            animation: `inkFloat ${d.dur}s ease-in-out ${d.delay}s infinite alternate`,
            filter: "blur(8px)",
          }}
        />
      ))}
      <style>{`
        @keyframes inkFloat {
          0%   { transform: translate(0,0) scale(1); }
          100% { transform: translate(40px,-30px) scale(1.15); }
        }
      `}</style>
      {/* 底部暗压 */}
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent" />
    </div>
  );
}
