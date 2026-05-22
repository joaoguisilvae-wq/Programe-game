import { createContext } from "react";

export interface UpgradeContextItem {
  id: string;
  name: string;
  description: string;
  level: number;
  cost: number;
  maxLevel: number;
  children: string[];
  position: { x: number; y: number };
  unlocked: boolean;
  revealed: boolean;
  canAfford: boolean;
  buy: () => void;
}

export interface StatsContextType {
  money: number;
  line: number;
  sacrificeLevel: number;
  sacrificeCost: number;
  handleClick: () => void;
  handleSacrifice: () => void;
  upgrades: UpgradeContextItem[];
}

export const StatsContext = createContext<StatsContextType | null>(null);
