import {
  BookCopy,
  BugPlay,
  GitGraph,
  Search,
  PanelRightClose,
} from "lucide-react";
import { CodeLine } from "../lib/CodeLines";
import { syntaxHighlight } from "../lib/syntaxHighlight";

interface Props {
  lines: CodeLine[];
  totalLines: number;
  maxLines: number;
}

export const MAX_BG_LINES = 30;

export function CodeBackground({ lines, totalLines, maxLines }: Props) {
  // Calcula o fontSize baseado em maxLines
  // Referência: maxLines=30 -> fontSize 11px, maxLines=50 -> fontSize ~8px
  const fontSize = Math.max(7, Math.round(14 - maxLines * 0.12));

  return (
    <div className="relative w-full h-full overflow-hidden rounded bg-background/80 border border-border/60 flex flex-col">
      {/* Top Bar (barra superior estilo VS Code) */}
      <div className="flex items-center h-9 bg-background border-b border-border/60 select-none shrink-0">
        {/* Botões de janela (macOS style) */}
        <div className="flex items-center gap-1.5 pl-3 pr-2">
          <span
            className="w-3 h-3 rounded-full bg-red-500/80 hover:bg-red-500 transition-colors cursor-pointer"
            title="Close"
          />
          <span
            className="w-3 h-3 rounded-full bg-yellow-500/80 hover:bg-yellow-500 transition-colors cursor-pointer"
            title="Minimize"
          />
          <span
            className="w-3 h-3 rounded-full bg-green-500/80 hover:bg-green-500 transition-colors cursor-pointer"
            title="Maximize"
          />
        </div>

        {/* Navegação (breadcrumbs / tabs) */}
        <div className="flex items-center h-full ml-4">
          <div className="flex items-center h-full px-3 bg-background/60 border-r border-border/40 text-xs text-foreground/70 gap-2">
            <BookCopy className="w-3.5 h-3.5 text-blue-400" />
            <span>main.tsx</span>
          </div>
        </div>

        {/* Espaço flexível à direita */}
        <div className="flex-1" />

        {/* Ações à direita */}
        <div className="flex items-center gap-2 pr-3 text-foreground/30">
          <span
            className="hover:text-foreground/60 transition-colors cursor-pointer"
            title="Toggle Panel"
          >
            <PanelRightClose className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>

      {/* Área principal: activity bar + editor */}
      <div className="flex flex-1 relative min-h-0">
        {/* Overlay gradient nas bordas */}
        <div className="absolute inset-0 pointer-events-none z-10 bg-gradient-radial from-transparent via-background/5 to-background/50" />

        {/* Activity Bar (barra lateral esquerda estilo VS Code) */}
        <div className="w-10 shrink-0 z-10 flex flex-col items-center pt-3 gap-4 bg-background border-r border-border/60">
          <span
            className="text-foreground/20 text-xs select-none"
            title="Archives"
          >
            <BookCopy />
          </span>
          <span
            className="text-foreground/20 text-xs select-none"
            title="Search"
          >
            <Search />
          </span>
          <span
            className="text-foreground/20 text-xs select-none"
            title="Git Control"
          >
            <GitGraph />
          </span>
          <span
            className="text-foreground/15 text-xs select-none"
            title="Debug"
          >
            <BugPlay />
          </span>
        </div>

        {/* Container de linhas */}
        <div
          className="flex-1 overflow-hidden font-mono pl-4 pr-4 pt-3 pb-6"
          style={{
            fontSize: `${fontSize}px`,
            lineHeight: `${fontSize * 1.5}px`,
          }}
        >
          {lines.map((line, index) => (
            <div
              key={line.id}
              className="flex items-start gap-3 transition-all duration-300 relative"
              style={{
                paddingLeft: `${line.indent * 8}px`,
                animation: "fadeInLine 0.3s ease-out",
                height: `calc(100% / ${maxLines})`,
              }}
            >
              {/* Número da linha - estilo VS Code */}
              <span
                className={`select-none text-right w-6 shrink-0 tabular-nums ${
                  line.dim
                    ? "text-muted-foreground/30"
                    : "text-muted-foreground/50"
                }`}
              >
                {index + 1}
              </span>

              {/* Conteúdo da linha com syntax highlighting */}
              <span className={`truncate ${line.dim ? "opacity-50" : ""}`}>
                {syntaxHighlight(line.html)}
              </span>
            </div>
          ))}

          {/* Linhas vazias para preencher o espaço restante */}
          {Array.from({ length: Math.max(0, maxLines - lines.length) }).map(
            (_, i) => (
              <div
                key={`empty-${i}`}
                className="flex items-start gap-3"
                style={{
                  height: `calc(100% / ${maxLines})`,
                }}
              >
                <span className="select-none text-right w-6 shrink-0 tabular-nums text-muted-foreground/20">
                  {lines.length + i + 1}
                </span>
              </div>
            ),
          )}
        </div>
      </div>

      {/* Status Bar (canto inferior direito estilo VS Code) */}
      <div className="flex items-center gap-3 px-3 py-1 text-[10px] text-muted-foreground/30 bg-background/40 border-t border-border/10 select-none shrink-0 justify-end">
        <span>Ln {totalLines}, Col 1</span>
        <span>⎔</span>
        <span>UTF-8</span>
        <span>TypeScript JSX</span>
        <span>Spaces: 2</span>
      </div>
    </div>
  );
}
