import type {
  LinkCardDefinition,
  Upgrade,
  UpgradeRequirement,
} from "./Upgrade";

export class LinkCard {
  public readonly id: string;
  public readonly name: string;
  public readonly description: string;
  public readonly requirements: UpgradeRequirement[];
  public readonly position: { x: number; y: number };
  public readonly linkTo: string;
  public unlocked: boolean;

  constructor(def: LinkCardDefinition) {
    this.id = def.id;
    this.name = def.name;
    this.description = def.description;
    this.requirements = def.requirements;
    this.position = def.LinkPosition;
    this.linkTo = def.LinkTo;
    this.unlocked = false;
  }

  /** O link é revelado se os requisitos de upgrades forem atendidos ou se já foi destravado */
  isRevealed(upgrades: Upgrade[]): boolean {
    // Se já foi destravado, sempre aparece (igual upgrade com level > 0)
    if (this.unlocked) return true;

    // Verifica requisitos de pré-requisitos (upgrade e upgradeCount)
    for (const req of this.requirements) {
      if (req.type === "upgrade") {
        const prereq = upgrades.find((u) => u.id === req.upgradeId);
        if (!prereq || prereq.level < req.minLevel) return false;
      }
      if (req.type === "upgradeCount") {
        const count = upgrades.filter((u) => u.level >= req.minLevel).length;
        if (count < req.amount) return false;
      }
    }
    return true;
  }

  /** O link pode ser destravado se todos os requisitos forem atendidos */
  isUnlockable(upgrades: Upgrade[], money: number, line: number): boolean {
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
    return !this.unlocked;
  }

  unlock(): void {
    this.unlocked = true;
  }
}
