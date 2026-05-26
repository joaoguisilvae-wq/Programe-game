export interface SaveData {
  id: string;
  name: string;
  timestamp: number;
  data: {
    money: number;
    line: number;
    sacrificeLevel: number;
    sacrificeCost: number;
    upgrades: { id: string; level: number; cost: number }[];
    linkCards: { id: string; unlocked: boolean }[];
  };
}

const STORAGE_KEYS = ["save_1", "save_2", "save_3"] as const;
export type SlotId = 1 | 2 | 3;

export function getSlotKey(slot: SlotId): string {
  return STORAGE_KEYS[slot - 1];
}

export function saveToSlot(slot: SlotId, data: SaveData): void {
  localStorage.setItem(getSlotKey(slot), JSON.stringify(data));
}

export function loadFromSlot(slot: SlotId): SaveData | null {
  const raw = localStorage.getItem(getSlotKey(slot));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SaveData;
  } catch {
    return null;
  }
}

export function deleteFromSlot(slot: SlotId): void {
  localStorage.removeItem(getSlotKey(slot));
}

export function getAllSlots(): (SaveData | null)[] {
  return [1, 2, 3].map((s) => loadFromSlot(s as SlotId));
}

export function generateSaveId(): string {
  return crypto.randomUUID();
}
