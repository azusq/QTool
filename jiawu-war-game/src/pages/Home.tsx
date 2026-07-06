// ============================================================
// Home · 首页（历史卷首 + 战役选择）
// 水墨开场 → 战争背景 → 三大战役选择 → 铭记寄语
// ============================================================
import { useNavigate } from "react-router-dom";
import { ChevronDown, BookOpen, Anchor, Scroll } from "lucide-react";
import InkBackground from "@/components/InkBackground";
import CampaignCard from "@/components/CampaignCard";
import Seal from "@/components/Seal";
import { getAllCampaigns } from "@/data";
import { useGameStore } from "@/store";

export default function Home() {
  const navigate = useNavigate();
  const campaigns = getAllCampaigns();
  const isUnlocked = useGameStore((s) => s.isUnlocked);

  return (
    <div className="relative min-h-screen w-full text-paper">
      <InkBackground />

      {/* 卷首 · 标题 */}
      <header className="relative flex min-h-screen flex-col items-center justify-center px-6">
        <div className="animate-fade-in text-center">
          <p className="font-kai text-sm tracking-[0.6em] text-bronze/80">
            光绪二十年 · 甲午
          </p>
          <div className="mt-6 flex items-center justify-center gap-6">
            <Seal text="甲" size={72} />
            <h1 className="font-kai text-7xl font-black tracking-[0.15em] ink-title md:text-9xl">
              午风云
            </h1>
            <Seal text="午" size={72} />
          </div>
          <p className="mt-8 font-kai text-xl tracking-[0.4em] text-paper/70 md:text-2xl">
            一八九四 — 一八九五
          </p>
          <p className="mt-3 font-hei text-sm tracking-widest text-paper/45">
            中日甲午战争 · 海战纪实
          </p>
        </div>

        <a
          href="#prologue"
          className="absolute bottom-10 flex flex-col items-center gap-2 font-kai text-xs tracking-widest text-paper/50 transition hover:text-bronze"
        >
          展卷阅读
          <ChevronDown className="h-5 w-5 animate-bounce" />
        </a>
      </header>

      {/* 卷一 · 历史背景 */}
      <section
        id="prologue"
        className="relative mx-auto max-w-4xl px-6 py-24 scroll-mt-0"
      >
        <div className="mb-12 text-center">
          <Seal text="序" size={48} className="mx-auto" />
          <h2 className="mt-4 font-kai text-4xl font-bold tracking-widest text-paper">
            山雨欲来
          </h2>
          <div className="ink-divider mx-auto mt-4 w-32" />
        </div>

        <div className="scroll-border aged-paper space-y-6 rounded-sm px-8 py-12 md:px-16">
          <p className="font-kai text-lg leading-loose text-paper/85 first-letter:ml-0">
            十九世纪末，日本明治维新后国力渐盛，觊觎朝鲜与中国之心日亟；清廷虽办洋务、建北洋水师，然朝政腐败、军备松弛，亚洲第一的铁甲舰队已多年未添一舰一炮。
          </p>
          <p className="font-kai text-lg leading-loose text-paper/85">
            光绪二十年（一八九四），朝鲜东学党起义，中日相继出兵。日军蓄谋挑起战端，于七月二十五日丰岛海域不宣而战。自此，一场决定东亚百年格局的战争，在黄海的波涛间轰然打响。
          </p>
          <p className="font-kai text-lg leading-loose text-vermilion-light">
            北洋将士虽浴血苦战，终因朝廷昏聩、敌强我弱而败。致远沉、经远沉、定远沉……提督丁汝昌仰药殉国，三十载洋务心血付诸东流，遂有《马关条约》之奇耻大辱。
          </p>
          <p className="text-right font-kai text-base text-bronze">—— 谨以此卷，铭记先烈</p>
        </div>
      </section>

      {/* 卷二 · 战役选择 */}
      <section className="relative mx-auto max-w-6xl px-6 py-24">
        <div className="mb-12 flex items-end justify-between">
          <div>
            <p className="font-kai text-sm tracking-[0.4em] text-bronze/80">卷之二</p>
            <h2 className="mt-2 font-kai text-4xl font-bold tracking-widest text-paper">
              血染海疆
            </h2>
            <p className="mt-2 font-hei text-sm text-paper/55">三大战役，亲历北洋水师之役</p>
          </div>
          <button
            onClick={() => navigate("/archive")}
            className="inline-flex items-center gap-2 rounded-sm border border-bronze/40 bg-black/40 px-4 py-2 font-kai text-sm text-paper/80 transition hover:border-bronze hover:text-paper"
          >
            <BookOpen className="h-4 w-4" /> 历史档案
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {campaigns.map((c, i) => (
            <div key={c.id} className="animate-fade-in" style={{ animationDelay: `${i * 120}ms` }}>
              <CampaignCard campaign={c} index={i} locked={!isUnlocked(c.id)} />
            </div>
          ))}
        </div>
      </section>

      {/* 卷三 · 铭记 */}
      <section className="relative mx-auto max-w-4xl px-6 py-24 text-center">
        <Anchor className="mx-auto h-8 w-8 text-bronze/60" />
        <blockquote className="mt-8 font-kai text-2xl leading-relaxed text-paper/80 md:text-3xl">
          「此日漫挥天下泪，<br />有公足壮海军威。」
        </blockquote>
        <p className="mt-4 font-hei text-sm text-paper/45">—— 光绪帝挽致远管带邓世昌</p>
        <div className="ink-divider mx-auto mt-10 w-48" />
        <p className="mt-10 font-hei text-sm leading-loose text-paper/55">
          甲午一败，国殇民痛。然先烈以命相搏之志、提督以死殉国之节，<br className="hidden md:block" />
          当为后世所铭。愿览此卷者，知耻而后勇，自强以兴邦。
        </p>
      </section>

      <footer className="relative border-t border-bronze/20 py-8 text-center">
        <p className="inline-flex items-center gap-2 font-kai text-xs tracking-widest text-paper/40">
          <Scroll className="h-3.5 w-3.5" /> 甲午风云 · 铭记历史　自强不息
        </p>
      </footer>
    </div>
  );
}
