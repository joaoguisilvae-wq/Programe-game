import { Undo2 } from "lucide-react";
import { Button } from "./ui/button";
import { useSaveContext } from "../context/SaveContext";
import { AnimatePresence, motion } from "framer-motion";

interface MenuProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenConfig: () => void;
}

const Menu = ({ isOpen, onClose, onOpenConfig }: MenuProps) => {
  const { saveGame, activeSlot } = useSaveContext();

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
            className="bg-card border border-border/90 p-6 shadow-xl rounded-xl w-full max-w-sm mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-foreground text-center mb-6">
              Menu
            </h3>

            <div className="space-y-3">
              <Button
                onClick={onClose}
                className="text-foreground/70 hover:text-foreground transition-colors w-full cursor-pointer"
              >
                Continuar <Undo2 />
              </Button>

              <Button
                onClick={() => {
                  onOpenConfig();
                  onClose();
                }}
                className="text-foreground/70 hover:text-foreground transition-colors w-full cursor-pointer"
              >
                Configurações de jogo
              </Button>

              {activeSlot && (
                <Button
                  onClick={() => {
                    saveGame();
                    onClose();
                  }}
                  className="text-foreground/70 hover:text-foreground transition-colors w-full cursor-pointer"
                >
                  Salvar jogo
                </Button>
              )}

              {!activeSlot && (
                <p className="text-xs text-muted-foreground text-center">
                  Nenhum save ativo. Vá em "Iniciar" para criar um save.
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Menu;
