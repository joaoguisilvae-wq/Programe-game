export type UpgradeEffect =
  | { type: "linePerClick"; value: number }
  | { type: "moneyPerClick"; value: number }
  | { type: "clickMultiplier"; value: number }
  | { type: "autoLinePerSecond"; value: number };

export type UpgradeRequirement =
  | { type: "money"; amount: number }
  | { type: "line"; amount: number }
  | { type: "upgrade"; upgradeId: string; minLevel: number }
  | { type: "upgradeCount"; amount: number; minLevel: number };

export interface UpgradeDefinition {
  id: string;
  name: string;
  description: string;
  requirements: UpgradeRequirement[];
  costIncreaseFactor: number;
  maxLevel: number;
  effect: UpgradeEffect;
  children: string[];
  position: { x: number; y: number };
}

export interface LinkCardDefinition {
  id: string;
  name: string;
  description: string;
  requirements: UpgradeRequirement[];
  LinkPosition: { x: number; y: number };
  LinkTo: string;
}

export class Upgrade {
  public readonly id: string;
  public readonly name: string;
  public readonly description: string;
  public readonly requirements: UpgradeRequirement[];
  public readonly costIncreaseFactor: number;
  public readonly maxLevel: number;
  public readonly effect: UpgradeEffect;
  public readonly children: string[];
  public readonly position: { x: number; y: number };
  public level: number;
  public cost: number;

  constructor(def: UpgradeDefinition, initialLevel?: number) {
    this.id = def.id;
    this.name = def.name;
    this.description = def.description;
    this.requirements = def.requirements;
    this.costIncreaseFactor = def.costIncreaseFactor;
    this.maxLevel = def.maxLevel;
    this.effect = def.effect;
    this.children = def.children;
    this.position = def.position;
    this.level = initialLevel ?? 0;
    this.cost = this.getBaseCost();
  }

  private getBaseCost(): number {
    const moneyReq = this.requirements.find((r) => r.type === "money");
    return moneyReq ? moneyReq.amount : 0;
  }

  isRevealed(upgrades: Upgrade[]): boolean {
    // Só verifica requisitos de outras upgrades (ignora dinheiro/linhas)
    for (const req of this.requirements) {
      if (req.type === "upgrade") {
        const prereq = upgrades.find((u) => u.id === req.upgradeId);
        if (!prereq || prereq.level < req.minLevel) return false;
      }
    }
    return this.level < this.maxLevel;
  }

  isUnlocked(upgrades: Upgrade[], money: number, line: number): boolean {
    for (const req of this.requirements) {
      switch (req.type) {
        case "money":
          if (money < req.amount) return false;
          break;
        case "line":
          if (line < req.amount) return false;
          break;
        case "upgrade": {
          const prereq = upgrades.find((u) => u.id === req.upgradeId);
          if (!prereq || prereq.level < req.minLevel) return false;
          break;
        }
        case "upgradeCount": {
          const count = upgrades.filter((u) => u.level >= req.minLevel).length;
          if (count < req.amount) return false;
          break;
        }
      }
    }
    return this.level < this.maxLevel;
  }

  canAfford(money: number): boolean {
    const moneyReq = this.requirements.find((r) => r.type === "money");
    return moneyReq ? money >= this.cost : true;
  }

  buy(money: number): { newMoney: number; newCost: number; newLevel: number } {
    if (this.level >= this.maxLevel) {
      return { newMoney: money, newCost: this.cost, newLevel: this.level };
    }

    const moneyReq = this.requirements.find((r) => r.type === "money");
    if (moneyReq && money < this.cost) {
      return { newMoney: money, newCost: this.cost, newLevel: this.level };
    }

    return {
      newMoney: moneyReq ? money - this.cost : money,
      newLevel: this.level + 1,
      newCost: Math.floor(this.cost * this.costIncreaseFactor),
    };
  }
}
