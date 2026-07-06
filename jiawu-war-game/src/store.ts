// ============================================================
// 游戏进度状态（zustand）
// 记录已解锁战役数与最近战绩，跨页面共享
// ============================================================
import { create } from "zustand";
import type { BattleResult } from "@/types/game";
import { getAllCampaigns } from "@/data";

interface GameState {
  /** 已通关战役数（决定解锁进度） */
  clearedCount: number;
  /** 最近一次战绩 */
  lastResult: BattleResult | null;
  /** 关卡通关 */
  clearCampaign: (campaignId: string) => void;
  /** 是否已解锁 */
  isUnlocked: (campaignId: string) => boolean;
  /** 通关全部战役 */
  isAllCleared: () => boolean;
  /** 重置进度 */
  reset: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  clearedCount: 0,
  lastResult: null,
  clearCampaign: (campaignId) => {
    const all = getAllCampaigns();
    const idx = all.findIndex((c) => c.id === campaignId);
    set((s) => ({
      // 取较大值，避免回退
      clearedCount: Math.max(s.clearedCount, idx + 1),
      lastResult: { victory: true, destroyedEnemies: 0, elapsed: 0, campaignId },
    }));
  },
  isUnlocked: (campaignId) => {
    const all = getAllCampaigns();
    const idx = all.findIndex((c) => c.id === campaignId);
    return idx >= 0 && idx <= get().clearedCount;
  },
  isAllCleared: () => get().clearedCount >= getAllCampaigns().length,
  reset: () => set({ clearedCount: 0, lastResult: null }),
}));
