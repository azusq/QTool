// ============================================================
// 数据加载器：将静态 JSON 包装为带类型的访问函数
// ============================================================
import shipsData from "./ships.json";
import campaignsData from "./campaigns.json";
import historyData from "./history.json";
import type {
  ShipConfig,
  CampaignConfig,
  HistoryData,
  Figure,
} from "@/types/game";

const ships = shipsData.ships as ShipConfig[];
const campaigns = campaignsData.campaigns as CampaignConfig[];
const history = historyData as HistoryData;

export function getAllShips(): ShipConfig[] {
  return ships;
}

export function getShip(id: string): ShipConfig | undefined {
  return ships.find((s) => s.id === id);
}

export function getShipsByFaction(faction: "beiyang" | "japanese"): ShipConfig[] {
  return ships.filter((s) => s.faction === faction);
}

export function getAllCampaigns(): CampaignConfig[] {
  return campaigns;
}

export function getCampaign(id: string): CampaignConfig | undefined {
  return campaigns.find((c) => c.id === id);
}

export function getHistory(): HistoryData {
  return history;
}

export function getFigures(): Figure[] {
  return history.figures;
}
