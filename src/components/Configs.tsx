import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "./ui/button";
import { Checkbox } from "./ui/checkbox";

interface ConfigsProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabId = "geral" | "sons" | "tela" | "jogo";

const tabs: { id: TabId; label: string; icon: string }[] = [
  { id: "geral", label: "Geral", icon: "⚙️" },
  { id: "sons", label: "Sons", icon: "🔊" },
  { id: "tela", label: "Tela", icon: "🖥️" },
  { id: "jogo", label: "Jogo", icon: "🎮" },
];

const tabContent: Record<TabId, React.ReactNode> = {
  geral: (
    <div className="space-y-4">
      <h4 className="text-sm font-semibold text-foreground">
        Preferências Gerais
      </h4>
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>🌙 Tema escuro</span>
        <Checkbox defaultChecked />
      </div>
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>🌐 Idioma</span>
        <select className="bg-background border border-border/60 rounded px-2 py-1 text-xs text-foreground">
          <option>Português (BR)</option>
          <option>English (US)</option>
        </select>
      </div>
    </div>
  ),
  sons: (
    <div className="space-y-4">
      <h4 className="text-sm font-semibold text-foreground">
        Configurações de Som
      </h4>
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>🎵 Música</span>
        <Checkbox defaultChecked />
      </div>
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>🔊 Efeitos sonoros</span>
        <Checkbox defaultChecked />
      </div>
    </div>
  ),
  tela: (
    <div className="space-y-4">
      <h4 className="text-sm font-semibold text-foreground">
        Configurações de Tela
      </h4>
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>✨ Animações suaves</span>
        <Checkbox defaultChecked />
      </div>
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>📺 Qualidade</span>
        <select className="bg-background border border-border/60 rounded px-2 py-1 text-xs text-foreground">
          <option>Alta</option>
          <option>Média</option>
          <option>Baixa</option>
        </select>
      </div>
    </div>
  ),
  jogo: (
    <div className="space-y-4">
      <h4 className="text-sm font-semibold text-foreground">
        Configurações do Jogo
      </h4>
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>💾 Auto-save</span>
        <Checkbox defaultChecked />
      </div>
      <div className="flex flex-col gap-2 pt-2">
        <Button variant="outline" size="sm" className="text-xs">
          📤 Exportar save
        </Button>
        <Button variant="outline" size="sm" className="text-xs">
          📥 Importar save
        </Button>
        <Button variant="destructive" size="sm" className="text-xs">
          🗑️ Resetar progresso
        </Button>
      </div>
    </div>
  ),
};

const sidebarVariants = {
  hidden: { x: -20, opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.1 },
  },
};

const tabItemVariants = {
  hidden: { x: -10, opacity: 0 },
  visible: { x: 0, opacity: 1 },
};

const Configs = ({ isOpen, onClose }: ConfigsProps) => {
  const [activeTab, setActiveTab] = useState<TabId>("geral");

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 20, stiffness: 250 }}
            className="bg-card border border-border/90 p-0 shadow-xl rounded-xl w-full max-w-xl mx-4 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-border/40">
              <h3 className="text-lg font-semibold text-foreground">
                Configurações
              </h3>
              <button
                onClick={onClose}
                className="text-foreground/50 hover:text-foreground/90 transition-colors text-sm"
              >
                ✕
              </button>
            </div>

            {/* Body: sidebar + content */}
            <div className="flex flex-row min-h-[280px]">
              {/* Sidebar com abas */}
              <motion.div
                variants={sidebarVariants}
                initial="hidden"
                animate="visible"
                className="w-36 shrink-0 border-r border-border/40 p-3 flex flex-col gap-1"
              >
                {tabs.map((tab) => (
                  <motion.button
                    key={tab.id}
                    variants={tabItemVariants}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                      activeTab === tab.id
                        ? "text-foreground bg-accent/60"
                        : "text-muted-foreground hover:text-foreground hover:bg-accent/30"
                    }`}
                  >
                    {activeTab === tab.id && (
                      <motion.div
                        layoutId="tab-indicator"
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-primary rounded-full"
                        transition={{
                          type: "spring",
                          damping: 20,
                          stiffness: 250,
                        }}
                      />
                    )}
                    <span className="text-base">{tab.icon}</span>
                    <span>{tab.label}</span>
                  </motion.button>
                ))}
              </motion.div>

              {/* Conteúdo animado */}
              <div className="flex-1 p-5 overflow-y-auto">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ x: 20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -20, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    {tabContent[activeTab]}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 pb-5 pt-3 border-t border-border/40">
              <Button onClick={onClose} className="w-full">
                Voltar
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Configs;
