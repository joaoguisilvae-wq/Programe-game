import { useState, useCallback, type ReactNode } from "react";
import { StatsContext } from "./StatsContext";
import {
  type UpgradeDefinition,
  Upgrade,
  type LinkCardDefinition,
} from "../lib/Upgrade";
import { LinkCard } from "../lib/LinkCard";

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
    position: { x: 350, y: 300 },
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
    position: { x: 600, y: 80 },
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
    position: { x: 600, y: 280 },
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
    position: { x: 350, y: 520 },
  },
];

const LINK_CARD_DEFINITIONS: LinkCardDefinition[] = [
  {
    id: "linguagens-programacao",
    name: "Linguagens de programação",
    description: "Desbloqueia o caminho das linguagens de programação",
    requirements: [
      { type: "line", amount: 100 },
      { type: "upgradeCount", amount: 1, minLevel: 10 },
      { type: "upgradeCount", amount: 2, minLevel: 1 },
    ],
    LinkPosition: { x: 900, y: 550 },
    LinkTo: "newLanguages",
  },
];

export const StatsProvider = ({ children }: { children: ReactNode }) => {
  const [money, setMoney] = useState<number>(0);
  const [line, setLine] = useState<number>(0);
  const [sacrificeLevel, setSacrificeLevel] = useState<number>(0);
  const [sacrificeCost, setSacrificeCost] = useState<number>(100);
  const [upgrades, setUpgrades] = useState<Upgrade[]>(
    UPGRADE_DEFINITIONS.map((def) => new Upgrade(def)),
  );
  const [linkCards, setLinkCards] = useState<LinkCard[]>(
    LINK_CARD_DEFINITIONS.map((def) => new LinkCard(def)),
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
        prev +
        (1 + moneyBonus) * clickMultiplier * (sacrificeLevel + 1) +
        parseFloat((lineBonus * 0.1).toFixed(0)),
    );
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

  const handleDevBoost = useCallback((): void => {
    setMoney((prev) => prev + 9_000_000);
    setLine((prev) => prev + 9_000_000);
  }, []);

  const unlockLinkCard = useCallback((linkCardId: string): void => {
    setLinkCards((prev) =>
      prev.map((lc) => {
        if (lc.id === linkCardId) {
          const newLc = new LinkCard(
            LINK_CARD_DEFINITIONS.find((d) => d.id === linkCardId)!,
          );
          newLc.unlocked = true;
          return newLc;
        }
        return lc;
      }),
    );
  }, []);

  const handleSacrifice = (): void => {
    if (money >= sacrificeCost) {
      setMoney(0);
      setLine(0);
      setSacrificeLevel((prev) => prev + 1);
      setSacrificeCost((prev) => prev * 2);
      setUpgrades(UPGRADE_DEFINITIONS.map((def) => new Upgrade(def)));
    }
  };

  const getSaveData = useCallback(() => {
    return {
      money,
      line,
      sacrificeLevel,
      sacrificeCost,
      upgrades: upgrades.map((u) => ({
        id: u.id,
        level: u.level,
        cost: u.cost,
      })),
      linkCards: linkCards.map((lc) => ({ id: lc.id, unlocked: lc.unlocked })),
    };
  }, [money, line, sacrificeLevel, sacrificeCost, upgrades, linkCards]);

  const loadSaveData = useCallback(
    (data: {
      money: number;
      line: number;
      sacrificeLevel: number;
      sacrificeCost: number;
      upgrades: { id: string; level: number; cost: number }[];
      linkCards: { id: string; unlocked: boolean }[];
    }) => {
      setMoney(data.money);
      setLine(data.line);
      setSacrificeLevel(data.sacrificeLevel);
      setSacrificeCost(data.sacrificeCost);
      setUpgrades((prev) => {
        return prev.map((up) => {
          const saved = data.upgrades.find((su) => su.id === up.id);
          if (saved) {
            const restored = new Upgrade(
              UPGRADE_DEFINITIONS.find((d) => d.id === up.id)!,
              saved.level,
            );
            restored.cost = saved.cost;
            return restored;
          }
          return up;
        });
      });
      setLinkCards((prev) => {
        return prev.map((lc) => {
          const saved = data.linkCards.find((slc) => slc.id === lc.id);
          if (saved) {
            const restored = new LinkCard(
              LINK_CARD_DEFINITIONS.find((d) => d.id === lc.id)!,
            );
            restored.unlocked = saved.unlocked;
            return restored;
          }
          return lc;
        });
      });
    },
    [],
  );

  const upgradesForContext = upgrades.map((u) => {
    const unlocked = u.isUnlocked(upgrades, money, line);
    const revealed = u.isRevealed(upgrades);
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
      revealed,
      canAfford: u.canAfford(money),
      buy: buyUpgrade(u.id),
    };
  });

  const linkCardsForContext = linkCards.map((lc) => {
    const canUnlock = lc.isUnlockable(upgrades, money, line);
    const revealed = lc.isRevealed(upgrades);
    return {
      id: lc.id,
      name: lc.name,
      description: lc.description,
      position: lc.position,
      linkTo: lc.linkTo,
      unlocked: lc.unlocked,
      revealed,
      canUnlock,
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
        handleDevBoost,
        unlockLinkCard,
        getSaveData,
        loadSaveData,
        upgrades: upgradesForContext,
        linkCards: linkCardsForContext,
      }}
    >
      {children}
    </StatsContext.Provider>
  );
};
