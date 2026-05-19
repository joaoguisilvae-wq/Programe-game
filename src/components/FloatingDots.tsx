import { useState } from "react";
import { motion } from "framer-motion";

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

export default function FloatingDots({ count = 20 }: { count?: number }) {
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
