import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { useStatsContext } from "../lib/useStatsContext";
import {
  type SaveData,
  type SlotId,
  saveToSlot,
  loadFromSlot,
  deleteFromSlot,
  getAllSlots,
  generateSaveId,
} from "../lib/SaveManager";

interface SaveContextType {
  activeSlot: SlotId | null;
  setActiveSlot: (slot: SlotId | null) => void;
  saveGame: () => void;
  loadGame: (slot: SlotId) => boolean;
  deleteSave: (slot: SlotId) => void;
  getSlotInfo: (slot: SlotId) => SaveData | null;
  getAllSlotsInfo: () => (SaveData | null)[];
}

const SaveContext = createContext<SaveContextType | null>(null);

export function SaveProvider({ children }: { children: ReactNode }) {
  const [activeSlot, setActiveSlot] = useState<SlotId | null>(null);
  const stats = useStatsContext();

  const saveGame = useCallback(() => {
    if (!activeSlot) return;
    const rawData = stats.getSaveData();
    const existing = loadFromSlot(activeSlot);
    const saveData: SaveData = {
      id: existing?.id ?? generateSaveId(),
      name: existing?.name ?? `Save ${activeSlot}`,
      timestamp: Date.now(),
      data: rawData,
    };
    saveToSlot(activeSlot, saveData);
  }, [activeSlot, stats]);

  const loadGame = useCallback(
    (slot: SlotId): boolean => {
      const data = loadFromSlot(slot);
      if (!data) return false;
      stats.loadSaveData(data.data);
      setActiveSlot(slot);
      return true;
    },
    [stats],
  );

  const deleteSave = useCallback((slot: SlotId) => {
    deleteFromSlot(slot);
    setActiveSlot((prev) => (prev === slot ? null : prev));
  }, []);

  const getSlotInfo = useCallback((slot: SlotId): SaveData | null => {
    return loadFromSlot(slot);
  }, []);

  const getAllSlotsInfo = useCallback((): (SaveData | null)[] => {
    return getAllSlots();
  }, []);

  return (
    <SaveContext.Provider
      value={{
        activeSlot,
        setActiveSlot,
        saveGame,
        loadGame,
        deleteSave,
        getSlotInfo,
        getAllSlotsInfo,
      }}
    >
      {children}
    </SaveContext.Provider>
  );
}

export function useSaveContext(): SaveContextType {
  const ctx = useContext(SaveContext);
  if (!ctx) {
    throw new Error("useSaveContext must be used within a SaveProvider");
  }
  return ctx;
}
