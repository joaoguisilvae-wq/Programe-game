import { useState, useCallback, type ReactNode } from "react";
import { StatsContext } from "./StatsContext";
import { type UpgradeDefinition, Upgrade } from "../lib/Upgrade";

const UPGRADE_DEFINITIONS: UpgradeDefinition[] = [
  {
    id: "mais-linhas",
    name: "Mais Linhas",
    description: "Aumenta a quantidade de linhas por clique.",
    requirements: [{ type: "money", amount: 25 }],
    costIncreaseFactor: 1.5,
    maxLevel: 100,
    effect: { type: "linePerClick", value: 1 },
    children: ["mais-linhas-2", "mais-linhas-3"],
    position: { x: 250, y: 50 },
  },
  {
    id: "mais-linhas-2",
    name: "Mais Linhas II",
    description: "Aumenta ainda mais linhas por clique.",
    requirements: [
      { type: "money", amount: 100 },
      { type: "upgrade", upgradeId: "mais-linhas", minLevel: 3 },
    ],
    costIncreaseFactor: 1.6,
    maxLevel: 50,
    effect: { type: "linePerClick", value: 2 },
    children: ["mais-linhas-3"],
    position: { x: 100, y: 200 },
  },
  {
    id: "mais-linhas-3",
    name: "Mais Linhas III",
    description: "Dobra a produção de linhas.",
    requirements: [
      { type: "money", amount: 500 },
      { type: "upgrade", upgradeId: "mais-linhas", minLevel: 5 },
      { type: "upgrade", upgradeId: "mais-linhas-2", minLevel: 3 },
    ],
    costIncreaseFactor: 2,
    maxLevel: 20,
    effect: { type: "clickMultiplier", value: 2 },
    children: [],
    position: { x: 400, y: 200 },
  },
  {
    id: "teclado-mecanico",
    name: "Teclado Mecânico",
    description: "Aumenta o dinheiro ganho por clique.",
    requirements: [{ type: "money", amount: 50 }],
    costIncreaseFactor: 1.5,
    maxLevel: 10,
    effect: { type: "moneyPerClick", value: 1 },
    children: [],
    position: { x: 250, y: 350 },
  },
];

export const StatsProvider = ({ children }: { children: ReactNode }) => {
  const [money, setMoney] = useState<number>(0);
  const [line, setLine] = useState<number>(0);
  const [isCode, setIsCode] = useState<boolean>(false);
  const [sacrificeLevel, setSacrificeLevel] = useState<number>(0);
  const [sacrificeCost, setSacrificeCost] = useState<number>(100);
  const [upgrades, setUpgrades] = useState<Upgrade[]>(
    UPGRADE_DEFINITIONS.map((def) => new Upgrade(def)),
  );

  const applyUpgradeEffects = useCallback(() => {
    let lineBonus = 0;
    let moneyBonus = 0;
    let clickMultiplier = 1;

    for (const up of upgrades) {
      if (up.level === 0) continue;

      switch (up.effect.type) {
        case "linePerClick":
          lineBonus += up.effect.value * up.level;
          break;
        case "moneyPerClick":
          moneyBonus += up.effect.value * up.level;
          break;
        case "clickMultiplier":
          clickMultiplier *= up.effect.value * up.level;
          break;
      }
    }

    return { lineBonus, moneyBonus, clickMultiplier };
  }, [upgrades]);

  const handleClick = (): void => {
    const { lineBonus, moneyBonus, clickMultiplier } = applyUpgradeEffects();

    setLine((prev) => prev + 1 + lineBonus);
    setMoney(
      (prev) =>
        prev + (1 + moneyBonus) * clickMultiplier * (sacrificeLevel + 1),
    );

    if (line >= 10) {
      setMoney((prev) => prev + 10);
      setLine(0);
    }
  };

  const buyUpgrade = useCallback(
    (upgradeId: string) => {
      return () => {
        setUpgrades((prev) => {
          const newUpgrades = [...prev];
          const index = newUpgrades.findIndex((u) => u.id === upgradeId);
          if (index === -1) return prev;

          const up = newUpgrades[index];
          if (!up.isUnlocked(newUpgrades, money, line)) return prev;

          const result = up.buy(money);
          if (result.newMoney === money) return prev;

          setMoney(result.newMoney);

          newUpgrades[index] = new Upgrade(
            {
              id: up.id,
              name: up.name,
              description: up.description,
              requirements: up.requirements,
              costIncreaseFactor: up.costIncreaseFactor,
              maxLevel: up.maxLevel,
              effect: up.effect,
              children: up.children,
              position: up.position,
            },
            result.newLevel,
          );
          newUpgrades[index].cost = result.newCost;
          return newUpgrades;
        });
      };
    },
    [money, line],
  );

  const handleSacrifice = (): void => {
    if (money >= sacrificeCost) {
      setMoney(0);
      setLine(0);
      setSacrificeLevel((prev) => prev + 1);
      setSacrificeCost((prev) => prev * 2);
      setIsCode(false);
      setUpgrades(UPGRADE_DEFINITIONS.map((def) => new Upgrade(def)));
    }
  };

  const upgradesForContext = upgrades.map((u) => {
    const unlocked = u.isUnlocked(upgrades, money, line);
    return {
      id: u.id,
      name: u.name,
      description: u.description,
      level: u.level,
      cost: u.cost,
      maxLevel: u.maxLevel,
      children: u.children,
      position: u.position,
      unlocked,
      canAfford: u.canAfford(money),
      buy: buyUpgrade(u.id),
    };
  });

  return (
    <StatsContext.Provider
      value={{
        money,
        line,
        sacrificeLevel,
        sacrificeCost,
        handleClick,
        handleSacrifice,
        upgrades: upgradesForContext,
      }}
    >
      {children}
    </StatsContext.Provider>
  );
};
