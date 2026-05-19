import { useContext, useState } from "react";
import { motion } from "framer-motion";
import { StatsContext } from "../context/StatsContext";
import { Button } from "../components/ui/button";

function generateDots(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 6 + 2,
    duration: Math.random() * 8 + 6,
    delay: Math.random() * 5,
  }));
}

function FloatingDots({ count = 20 }: { count?: number }) {
  const [dots] = useState(() => generateDots(count));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {dots.map(
        (dot: {
          id: number;
          x: number;
          y: number;
          size: number;
          duration: number;
          delay: number;
        }) => (
          <motion.div
            key={dot.id}
            className="absolute rounded-full bg-blue-500/20"
            style={{
              left: `${dot.x}%`,
              top: `${dot.y}%`,
              width: dot.size,
              height: dot.size,
            }}
            animate={{
              y: [0, -30, 0, 20, 0],
              x: [0, 15, -10, 5, 0],
              opacity: [0.3, 0.7, 0.4, 0.8, 0.3],
            }}
            transition={{
              duration: dot.duration,
              repeat: Infinity,
              delay: dot.delay,
              ease: "easeInOut",
            }}
          />
        ),
      )}
    </div>
  );
}

const Upgrades = () => {
  const context = useContext(StatsContext);

  if (!context) {
    return null;
  }

  const { money, upgrades, handleClick } = context;

  const maxX = Math.max(...upgrades.map((u) => u.position.x)) + 220;
  const maxY = Math.max(...upgrades.map((u) => u.position.y)) + 140;

  return (
    <div className="bg-background text-foreground min-h-screen p-4 relative">
      <FloatingDots count={25} />

      <motion.p
        className="bg-muted px-4 py-2 rounded inline-block mb-4 relative z-10"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
      >
        Dinheiro: {money}
      </motion.p>

      <div className="relative z-10" style={{ width: maxX, height: maxY }}>
        {/* Animated SVG Lines */}
        <svg
          className="absolute inset-0 pointer-events-none"
          width={maxX}
          height={maxY}
        >
          {upgrades.map((up) =>
            up.children.map((childId) => {
              const child = upgrades.find((u) => u.id === childId);
              if (!child) return null;
              return (
                <motion.line
                  key={`${up.id}-${childId}`}
                  x1={up.position.x + 100}
                  y1={up.position.y + 60}
                  x2={child.position.x + 100}
                  y2={child.position.y}
                  stroke={
                    child.unlocked ? "hsl(142, 76%, 36%)" : "hsl(215, 16%, 47%)"
                  }
                  strokeWidth={2}
                  strokeDasharray={child.unlocked ? "none" : "6 3"}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.2, ease: "easeInOut" }}
                />
              );
            }),
          )}
        </svg>

        {/* Upgrade cards */}
        {upgrades.map((up, index) => {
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

      <motion.div
        className="relative z-10 mt-4"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Button onClick={handleClick}>Voltar</Button>
      </motion.div>
    </div>
  );
};

export default Upgrades;
