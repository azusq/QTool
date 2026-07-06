// ============================================================
// Ending · 卷尾反思
// 全屏黑底白字逐行打字，末尾朱砂落款；铭记历史，自强不息
// ============================================================
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { RotateCcw, Home } from "lucide-react";
import Seal from "@/components/Seal";
import { useGameStore } from "@/store";

const LINES = [
  "甲午一役，北洋水师全军覆没。",
  "致远沉没，邓世昌与全舰同殉；",
  "定远自沉，刘步蟾践诺自尽；",
  "威海卫破，丁汝昌仰药殉国。",
  "",
  "三十载洋务，毁于一旦；",
  "二亿两白银，勒索赔偿；",
  "台湾澎湖，割让异邦；",
  "列强环伺，瓜分豆剖。",
  "",
  "然此败亦为觉醒之始——",
  "公车上书，维新思潮起；",
  "兴中举义，革命火种燃。",
  "",
  "国之兴衰，系于自强。",
  "铭记甲午，勿忘国耻。",
  "知耻而后勇，自强以兴邦。",
];

export default function Ending() {
  const navigate = useNavigate();
  const reset = useGameStore((s) => s.reset);
  const [shown, setShown] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (shown >= LINES.length) return;
    const delay = LINES[shown] === "" ? 400 : 700;
    const t = setTimeout(() => setShown((n) => n + 1), delay);
    return () => clearTimeout(t);
  }, [shown]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [shown]);

  const done = shown >= LINES.length;

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-black px-6 py-16">
      {/* 远景墨晕 */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(ellipse at 50% 30%, rgba(28,46,74,0.4) 0%, transparent 60%), radial-gradient(ellipse at 50% 90%, rgba(192,57,43,0.15) 0%, transparent 60%)",
        }}
      />

      <div ref={scrollRef} className="relative max-h-[70vh] w-full max-w-2xl overflow-y-auto text-center">
        <div className="mb-8 flex justify-center">
          <Seal text="终" size={56} />
        </div>
        <div className="space-y-3">
          {LINES.slice(0, shown).map((l, i) => (
            <p
              key={i}
              className={`font-kai text-xl leading-relaxed md:text-2xl ${
                l === "" ? "h-2" : "text-paper/85"
              } ${i === LINES.length - 1 ? "text-vermilion-light" : ""}`}
            >
              {l}
              {i === shown - 1 && !done && <span className="ml-0.5 animate-flicker">▍</span>}
            </p>
          ))}
        </div>
      </div>

      {done && (
        <div className="relative mt-10 animate-fade-in text-center">
          <div className="mb-6 flex justify-center">
            <div
              className="vermilion-seal animate-seal-stamp"
              style={{ width: 96, height: 96, fontSize: 22, flexDirection: "column", lineHeight: 1.1 }}
            >
              <span>铭记</span>
              <span>甲午</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => {
                reset();
                navigate("/");
              }}
              className="seal-btn px-8 py-3"
            >
              <span className="inline-flex items-center gap-2">
                <RotateCcw className="h-4 w-4" /> 从头再战
              </span>
            </button>
            <button
              onClick={() => navigate("/archive")}
              className="inline-flex items-center gap-2 rounded-sm border border-bronze/40 px-8 py-3 font-kai text-paper/75 transition hover:border-bronze hover:text-paper"
            >
              <Home className="h-4 w-4" /> 重阅史档
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
