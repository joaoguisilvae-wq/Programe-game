import { useState, useCallback, type ReactNode } from "react";
import { StatsContext } from "./StatsContext";
import { Upgrade } from "../lib/Upgrade";

const ALL_UPGRADES = [
  new Upgrade(
    "Mais Linhas",
    "Aumenta a quantidade de linhas por clique.",
    0,
    25,
    1.5,
    100,
    { type: "linePerClick", value: 1 },
  ),
  new Upgrade(
    "Teclado Mecânico",
    "Aumenta o dinheiro ganho por clique.",
    0,
    50,
    1.5,
    10,
    { type: "moneyPerClick", value: 1 },
  ),
];

export const StatsProvider = ({ children }: { children: ReactNode }) => {
  const [money, setMoney] = useState<number>(0);
  const [line, setLine] = useState<number>(0);
  const [isCode, setIsCode] = useState<boolean>(false);
  const [sacrificeLevel, setSacrificeLevel] = useState<number>(0);
  const [sacrificeCost, setSacrificeCost] = useState<number>(100);
  const [upgrades, setUpgrades] = useState<Upgrade[]>(
    ALL_UPGRADES.map((u) => new Upgrade(
      u.name,
      u.description,
      u.level,
      u.cost,
      u.costIncreaseFactor,
      u.maxLevel,
      u.effect,
    )),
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
    setMoney((prev) => prev + (1 + moneyBonus) * clickMultiplier * (sacrificeLevel + 1));

    setLine((prev) => {
      if (prev >= 10) {
        setIsCode(true);
        return prev;
      }
      return prev;
    });

    if (line >= 10) {
      handleCodeAuto();
    }
  };

  const handleCodeAuto = (): void => {
    setMoney((prev) => prev + 10);
    setIsCode(false);
    setLine(0);
  };

  const buyUpgrade = useCallback((upgradeIndex: number) => {
    return () => {
      setUpgrades((prev) => {
        const newUpgrades = [...prev];
        const up = newUpgrades[upgradeIndex];
        if (!up) return prev;

        const result = up.buy(money);
        if (result.newMoney === money) return prev;

        setMoney(result.newMoney);

        const newUp = new Upgrade(
          up.name,
          up.description,
          result.newLevel,
          result.newCost,
          up.costIncreaseFactor,
          up.maxLevel,
          up.effect,
        );
        newUpgrades[upgradeIndex] = newUp;
        return newUpgrades;
      });
    };
  }, [money]);

  const handleSacrifice = (): void => {
    if (money >= sacrificeCost) {
      setMoney(0);
      setLine(0);
      setSacrificeLevel((prev) => prev + 1);
      setSacrificeCost((prev) => prev * 2);
      setIsCode(false);
      setUpgrades(ALL_UPGRADES.map((u) => new Upgrade(
        u.name,
        u.description,
        0,
        u.cost,
        u.costIncreaseFactor,
        u.maxLevel,
        u.effect,
      )));
    }
  };

  const upgradesForContext = upgrades.map((u, i) => ({
    name: u.name,
    description: u.description,
    level: u.level,
    cost: u.cost,
    buy: buyUpgrade(i),
  }));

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