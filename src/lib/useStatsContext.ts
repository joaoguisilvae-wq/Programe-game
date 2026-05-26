import { useContext } from "react";
import { StatsContext, type StatsContextType } from "../context/StatsContext";

export function useStatsContext(): StatsContextType {
  const ctx = useContext(StatsContext);
  if (!ctx) {
    throw new Error("useStatsContext must be used within a StatsProvider");
  }
  return ctx;
}
