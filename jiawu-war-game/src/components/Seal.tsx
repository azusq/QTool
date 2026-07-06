// ============================================================
// Seal · 朱砂印章（可复用装饰组件）
// 用于标题落款、章节标记、角标等，渲染为方形篆印
// ============================================================
import { cn } from "@/lib/utils";

interface SealProps {
  /** 印文（1~4 字） */
  text: string;
  /** 尺寸 px */
  size?: number;
  /** 额外类名 */
  className?: string;
  /** 竖排（默认横排单行） */
  vertical?: boolean;
}

export default function Seal({ text, size = 56, className, vertical = false }: SealProps) {
  const chars = text.split("");
  return (
    <span
      className={cn(
        "vermilion-seal select-none",
        vertical ? "flex-col" : "flex-row",
        className
      )}
      style={{
        width: size,
        height: size,
        fontSize: size * (chars.length > 1 ? 0.32 : 0.5),
        borderRadius: 4,
        flexDirection: vertical ? "column" : "row",
        lineHeight: 1.1,
      }}
    >
      {chars.map((c, i) => (
        <span key={i}>{c}</span>
      ))}
    </span>
  );
}
