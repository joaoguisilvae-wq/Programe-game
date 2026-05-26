import { useContext, useState, useCallback, useRef } from "react";
import { StatsContext } from "../context/StatsContext";
import { Button } from "../components/ui/button";
import { Link } from "react-router-dom";
import Footer from "@/components/Footer";
import MusicPlayer from "../components/MusicPlayer";
import { CodeBackground, MAX_BG_LINES } from "../components/CodeBackground";
import { codeTemplates, type CodeLine } from "../lib/CodeLines";

import { CircleFadingArrowUp } from "lucide-react";

let nextLineId = 0;

const Home = () => {
  const context = useContext(StatsContext);

  const [bgLines, setBgLines] = useState<CodeLine[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const onCodeClick = useCallback(() => {
    if (!context) return;

    const { handleClick: contextHandleClick } = context;
    contextHandleClick();

    const template =
      codeTemplates[Math.floor(Math.random() * codeTemplates.length)];
    const newLine: CodeLine = {
      id: nextLineId++,
      html: template(),
      indent: Math.floor(Math.random() * 4),
      dim: Math.random() < 0.3,
    };

    setBgLines((prev) => {
      const updated = [newLine, ...prev];
      return updated.length > MAX_BG_LINES
        ? updated.slice(0, MAX_BG_LINES)
        : updated;
    });
  }, [context]);

  if (!context) {
    return null;
  }

  const {
    line,
    money,
    sacrificeCost,
    sacrificeLevel,
    handleSacrifice,
    handleDevBoost,
  } = context;

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 flex flex-col">
        <div className="flex-1 flex">
          {/* Área esquerda (75-80% width): CodeBackground + Botão sobreposto */}
          <div className="w-[78%] h-[95dvh] relative flex items-center justify-center">
            {/* CodeBackground como fundo */}
            <div ref={containerRef} className="absolute inset-0">
              <CodeBackground
                lines={bgLines}
                totalLines={line}
                maxLines={MAX_BG_LINES}
              />
            </div>

            {/* Botão e contadores sobrepostos no centro */}
            <div className="relative z-20 flex flex-col items-center gap-4">
              <div className="flex gap-4 mb-2">
                <p className="bg-background/60 backdrop-blur-sm px-4 py-2 rounded-lg border border-border/30 text-sm">
                  Dinheiro:{" "}
                  <span className="font-bold text-yellow-400">{money}</span>
                </p>
              </div>

              <Button
                size="lg"
                onClick={onCodeClick}
                className="text-lg px-8 py-6 shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all duration-200"
              >
                Escrever linha de código
              </Button>

              {money >= sacrificeCost && (
                <Button variant="destructive" onClick={handleSacrifice}>
                  Sacrifício {sacrificeCost} dinheiros (Nv. {sacrificeLevel})
                </Button>
              )}
            </div>
          </div>

          {/* Área direita (20-25% width): Music Player + Links/botões de navegação */}
          <div className="w-[22%] h-[95dvh] flex flex-col items-center gap-4 p-4 border-l border-b border-border/60">
            <MusicPlayer />
            <Link to="/upgrades" className="w-full mx-auto">
              <Button
                variant="secondary"
                className="w-[62%] h-[100px] text-sm ml-[21%]"
              >
                <CircleFadingArrowUp /> Melhorias
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              className="w-[62%] ml-[21%] text-xs text-muted-foreground/50 hover:text-muted-foreground/80"
              onClick={handleDevBoost}
            >
              ⚡ Dev Boost
            </Button>
          </div>
        </div>
        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
};

export default Home;
