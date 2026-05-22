import { useContext, useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { StatsContext } from "../context/StatsContext";
import { Button } from "../components/ui/button";
import FloatingDots from "../components/FloatingDots";
import { Link } from "react-router-dom";

const CARD_WIDTH = 192; // w-48
const CARD_HEIGHT = 120; // altura aproximada do card

const Upgrades = () => {
  const context = useContext(StatsContext);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!viewportRef.current) return;

    const viewport = viewportRef.current;
    const centerX = viewport.clientWidth / 2;
    const centerY = viewport.clientHeight / 2;

    // Centraliza "mais-linhas" no centro da viewport
    const mainUpgrade = context?.upgrades.find((u) => u.id === "mais-linhas");
    if (mainUpgrade) {
      setOffset({
        x: centerX - mainUpgrade.position.x - CARD_WIDTH / 2,
        y: centerY - mainUpgrade.position.y - CARD_HEIGHT / 2,
      });
    }
  }, [context]);

  if (!context) {
    return null;
  }

  const { money, upgrades } = context;

  // Só mostrar upgrades desbloqueadas (e sempre mostrar "mais-linhas" que é a inicial)
  const visibleUpgrades = upgrades.filter(
    (up) => up.unlocked || up.id === "mais-linhas",
  );

  const maxX = Math.max(...upgrades.map((u) => u.position.x)) + 220;
  const maxY = Math.max(...upgrades.map((u) => u.position.y)) + 140;

  return (
    <div className="bg-background text-foreground min-h-screen relative">
      <FloatingDots count={60} />

      {/* Indicador de dinheiro no topo */}
      <motion.p
        className="bg-muted px-4 py-2 rounded inline-block mb-4 relative z-10 m-4"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
      >
        Dinheiro: {money}
      </motion.p>

      {/* Viewport com overflow hidden */}
      <div
        ref={viewportRef}
        className="absolute inset-0 top-16 overflow-hidden"
      >
        {/* motion.drag ocupa a viewport inteira pra área arrastável ser a tela toda */}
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
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
        >
          {/* Container centralizado dos upgrades */}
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
                  return (
                    <motion.line
                      key={`${up.id}-${childId}`}
                      x1={up.position.x + CARD_WIDTH / 2}
                      y1={up.position.y + CARD_HEIGHT / 2}
                      x2={child.position.x + CARD_WIDTH / 2}
                      y2={child.position.y + CARD_HEIGHT / 2}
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
        <Link to="/">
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
          onClick={() => {
            const mainUpgrade = upgrades.find((u) => u.id === "mais-linhas");
            if (mainUpgrade && viewportRef.current) {
              const centerX = viewportRef.current.clientWidth / 2;
              const centerY = viewportRef.current.clientHeight / 2;
              setOffset({
                x: centerX - mainUpgrade.position.x - CARD_WIDTH / 2,
                y: centerY - mainUpgrade.position.y - CARD_HEIGHT / 2,
              });
            }
          }}
        >
          ⊙ Recentralizar
        </Button>
      </motion.div>
    </div>
  );
};

export default Upgrades;
