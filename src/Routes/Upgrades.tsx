import { useContext, useRef, useState } from "react";
import { motion } from "framer-motion";
import { StatsContext } from "../context/StatsContext";
import { Button } from "../components/ui/button";
import FloatingDots from "../components/FloatingDots";
import { Link } from "react-router-dom";

const CARD_WIDTH = 192; // w-48
const CARD_HEIGHT = 120; // altura aproximada do card

type Edge = "top" | "right" | "bottom" | "left";

/** Calcula de qual borda do card pai a linha deve sair e em qual borda do filho entrar */
function getEdgeConnections(
  parentX: number,
  parentY: number,
  childX: number,
  childY: number,
): { parentEdge: Edge; childEdge: Edge } {
  const pCenterX = parentX + CARD_WIDTH / 2;
  const pCenterY = parentY + CARD_HEIGHT / 2;
  const cCenterX = childX + CARD_WIDTH / 2;
  const cCenterY = childY + CARD_HEIGHT / 2;

  const dx = cCenterX - pCenterX;
  const dy = cCenterY - pCenterY;

  // Ângulo em graus (0 = direita, 90 = baixo, etc)
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);

  // Normaliza para 0-360
  const normalized = ((angle % 360) + 360) % 360;

  // Determina borda de saída do pai baseada no ângulo
  let parentEdge: Edge;
  if (normalized >= 45 && normalized < 135) {
    parentEdge = "bottom"; // filho está abaixo
  } else if (normalized >= 135 && normalized < 225) {
    parentEdge = "left"; // filho está à esquerda
  } else if (normalized >= 225 && normalized < 315) {
    parentEdge = "top"; // filho está acima
  } else {
    parentEdge = "right"; // filho está à direita
  }

  // Borda de entrada do filho é a oposta
  const childEdge: Edge =
    parentEdge === "top"
      ? "bottom"
      : parentEdge === "bottom"
        ? "top"
        : parentEdge === "left"
          ? "right"
          : "left";

  return { parentEdge, childEdge };
}

/** Retorna o ponto (x,y) da borda de um card */
function getEdgePoint(
  cardX: number,
  cardY: number,
  edge: Edge,
): { x: number; y: number } {
  switch (edge) {
    case "top":
      return { x: cardX + CARD_WIDTH / 2, y: cardY };
    case "bottom":
      return { x: cardX + CARD_WIDTH / 2, y: cardY + CARD_HEIGHT };
    case "left":
      return { x: cardX, y: cardY + CARD_HEIGHT / 2 };
    case "right":
      return { x: cardX + CARD_WIDTH, y: cardY + CARD_HEIGHT / 2 };
  }
}

const Upgrades = () => {
  const context = useContext(StatsContext);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  if (!context) {
    return null;
  }

  const { money, line, upgrades, linkCards, unlockLinkCard } = context;

  // Só mostrar upgrades reveladas (requisitos de outras upgrades atendidos, ignorando dinheiro)
  // e sempre mostrar "mais-linhas" que é a inicial
  const visibleUpgrades = upgrades.filter(
    (up) => up.revealed || up.id === "mais-linhas",
  );

  // LinkCards visíveis se revelados
  const visibleLinkCards = linkCards.filter((lc) => lc.revealed);

  const allPositions = [
    ...upgrades.map((u) => u.position),
    ...linkCards.map((lc) => lc.position),
  ];
  const maxX = Math.max(...allPositions.map((p) => p.x)) + 220;
  const maxY = Math.max(...allPositions.map((p) => p.y)) + 140;

  return (
    <div className="bg-background text-foreground min-h-screen relative">
      <FloatingDots count={60} />

      {/* Indicadores no topo */}
      <motion.div
        className="relative z-10 m-4 flex gap-4"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
      >
        <span className="bg-muted px-4 py-2 rounded">💰 Dinheiro: {money}</span>
        <span className="bg-muted px-4 py-2 rounded">📝 Linhas: {line}</span>
      </motion.div>

      {/* Viewport com overflow hidden e flex pra centralizar */}
      <div
        ref={viewportRef}
        className="absolute inset-0 top-14 overflow-hidden flex items-center justify-center"
      >
        <motion.div
          drag
          dragElastic={0.05}
          dragMomentum={true}
          dragTransition={{ bounceStiffness: 300, bounceDamping: 20 }}
          style={{ x: offset.x, y: offset.y }}
          onDragEnd={(_, info) => {
            setOffset((prev) => ({
              x: prev.x + info.offset.x,
              y: prev.y + info.offset.y,
            }));
          }}
          className="cursor-grab active:cursor-grabbing"
        >
          <div className="relative" style={{ width: maxX, height: maxY }}>
            {/* Animated SVG Lines */}
            <svg
              className="absolute inset-0 pointer-events-none"
              width={maxX}
              height={maxY}
            >
              {visibleUpgrades.map((up) =>
                up.children.map((childId) => {
                  const child = upgrades.find((u) => u.id === childId);
                  if (!child) return null;
                  if (!child.unlocked && child.id !== "mais-linhas")
                    return null;

                  const { parentEdge, childEdge } = getEdgeConnections(
                    up.position.x,
                    up.position.y,
                    child.position.x,
                    child.position.y,
                  );
                  const from = getEdgePoint(
                    up.position.x,
                    up.position.y,
                    parentEdge,
                  );
                  const to = getEdgePoint(
                    child.position.x,
                    child.position.y,
                    childEdge,
                  );

                  return (
                    <motion.line
                      key={`${up.id}-${childId}`}
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke={
                        child.unlocked
                          ? "hsl(142, 76%, 36%)"
                          : "hsl(215, 16%, 47%)"
                      }
                      strokeWidth={2}
                      strokeDasharray={child.unlocked ? "none" : "6 3"}
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{
                        duration: 0.8,
                        delay: 0.2,
                        ease: "easeInOut",
                      }}
                    />
                  );
                }),
              )}
            </svg>

            {/* LinkCards (gateways/destraváveis) */}
            {visibleLinkCards.map((lc, index) => {
              const statusColor = lc.unlocked
                ? "border-purple-500 bg-purple-950/20"
                : lc.canUnlock
                  ? "border-amber-500 bg-amber-950/20"
                  : "border-gray-600 bg-gray-900/30 opacity-60";

              return (
                <motion.div
                  key={lc.id}
                  className={`absolute border-2 rounded-lg p-3 w-48 text-center transition-all ${statusColor}`}
                  style={{
                    left: lc.position.x,
                    top: lc.position.y,
                  }}
                  initial={{ scale: 0, opacity: 0, y: 20 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: (visibleUpgrades.length + index) * 0.1,
                    ease: "easeOut",
                  }}
                  whileHover={{ scale: 1.05, zIndex: 50 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <p className="text-sm font-bold truncate">{lc.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {lc.description}
                  </p>

                  {lc.unlocked ? (
                    <Link to={`/${lc.linkTo}`}>
                      <Button
                        variant="default"
                        size="sm"
                        className="mt-2 w-full text-xs"
                      >
                        Entrar →
                      </Button>
                    </Link>
                  ) : lc.canUnlock ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="mt-2 w-full text-xs"
                      onClick={() => unlockLinkCard(lc.id)}
                    >
                      Desbloquear
                    </Button>
                  ) : (
                    <p className="text-xs text-gray-500 mt-2">🔒 Bloqueado</p>
                  )}
                </motion.div>
              );
            })}

            {/* Upgrade cards */}
            {visibleUpgrades.map((up, index) => {
              const atMaxLevel = up.level >= up.maxLevel;
              const statusColor = atMaxLevel
                ? "border-green-500 bg-green-950/20"
                : up.unlocked && up.canAfford
                  ? "border-yellow-500 bg-yellow-950/20"
                  : up.unlocked
                    ? "border-blue-500 bg-blue-950/20"
                    : "border-gray-600 bg-gray-900/30 opacity-60";

              return (
                <motion.div
                  key={up.id}
                  className={`absolute border-2 rounded-lg p-3 w-48 text-center transition-all ${statusColor}`}
                  style={{
                    left: up.position.x,
                    top: up.position.y,
                  }}
                  initial={{ scale: 0, opacity: 0, y: 20 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: index * 0.1,
                    ease: "easeOut",
                  }}
                  whileHover={{ scale: 1.05, zIndex: 50 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <p className="text-sm font-bold truncate">{up.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {up.description}
                  </p>
                  <p className="text-xs mt-1">
                    Nv. {up.level}/{up.maxLevel}
                  </p>

                  {!atMaxLevel && (
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Button
                        variant="secondary"
                        size="sm"
                        className="mt-2 w-full text-xs"
                        onClick={up.buy}
                        disabled={!up.unlocked || !up.canAfford}
                      >
                        {up.unlocked ? `${up.cost} dinheiros` : "🔒 Bloqueado"}
                      </Button>
                    </motion.div>
                  )}

                  {atMaxLevel && (
                    <motion.p
                      className="text-xs text-green-400 mt-2"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      MAX LEVEL
                    </motion.p>
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Botão Voltar fixo no canto inferior direito */}
      <motion.div className="fixed bottom-4 right-4 z-20">
        <Link to="/home">
          <Button variant="outline" className="shadow-lg">
            ← Voltar
          </Button>
        </Link>
      </motion.div>

      {/* Botão Recenter fixo no canto inferior esquerdo */}
      <motion.div className="fixed bottom-4 left-4 z-20">
        <Button
          variant="secondary"
          className="shadow-lg"
          onClick={() => setOffset({ x: 0, y: 0 })}
        >
          ⊙ Recentralizar
        </Button>
      </motion.div>
    </div>
  );
};

export default Upgrades;
