import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { useSaveContext } from "../context/SaveContext";
import { useStatsContext } from "../lib/useStatsContext";
import { type SlotId, saveToSlot, generateSaveId } from "../lib/SaveManager";

interface SlotCardProps {
  slot: SlotId;
}

function Modal({
  open,
  title,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="bg-card border border-border rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl">
        <h2 className="text-xl font-bold mb-3">{title}</h2>
        <div className="text-muted-foreground mb-6">{children}</div>
        <div className="flex justify-end gap-2">{footer}</div>
      </div>
    </div>
  );
}

function SlotCard({ slot }: SlotCardProps) {
  const navigate = useNavigate();
  const { loadGame, deleteSave, getSlotInfo } = useSaveContext();
  const stats = useStatsContext();
  const [showWarning, setShowWarning] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const info = getSlotInfo(slot);

  const handleCreateOrLoad = () => {
    if (info) {
      loadGame(slot);
      navigate("/home");
    } else {
      setShowWarning(true);
    }
  };

  const handleConfirmCreate = () => {
    const rawData = stats.getSaveData();
    const saveData = {
      id: generateSaveId(),
      name: `Save ${slot}`,
      timestamp: Date.now(),
      data: rawData,
    };
    saveToSlot(slot, saveData);
    loadGame(slot);
    setShowWarning(false);
    navigate("/home");
  };

  const handleDelete = () => {
    deleteSave(slot);
    setShowDeleteConfirm(false);
  };

  const formatDate = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <>
      <div className="bg-card border border-border rounded-xl p-6 flex flex-col items-center gap-3 w-full max-w-xs">
        <h3 className="text-xl font-bold">
          {info ? info.name : `Slot ${slot} - Vazio`}
        </h3>

        {info ? (
          <>
            <div className="text-sm text-muted-foreground space-y-1 text-center">
              <p>
                <span className="font-medium text-foreground">Money:</span>{" "}
                {info.data.money.toLocaleString()}
              </p>
              <p>
                <span className="font-medium text-foreground">Linhas:</span>{" "}
                {info.data.line.toLocaleString()}
              </p>
              <p>
                <span className="font-medium text-foreground">Sacrifício:</span>{" "}
                Nv.{info.data.sacrificeLevel}
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                {formatDate(info.timestamp)}
              </p>
            </div>

            <div className="flex gap-2 mt-2">
              <Button size="sm" onClick={handleCreateOrLoad}>
                Carregar
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => setShowDeleteConfirm(true)}
              >
                Deletar
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-muted-foreground text-center">
              Nenhum save encontrado. Crie um novo save para começar!
            </p>
            <Button size="sm" onClick={handleCreateOrLoad}>
              Criar Novo Save
            </Button>
          </>
        )}
      </div>

      {/* Modal de aviso ao criar save */}
      <Modal
        open={showWarning}
        title="Aviso importante!"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowWarning(false)}>
              Cancelar
            </Button>
            <Button onClick={handleConfirmCreate}>Entendi, criar save</Button>
          </>
        }
      >
        <div className="space-y-3">
          <p>
            Os dados salvos ficam armazenados no{" "}
            <strong>localStorage do seu navegador</strong>.
          </p>
          <p>
            Se você <strong>limpar o cache</strong>, usar{" "}
            <strong>modo anônimo</strong>, <strong>reiniciar o PC</strong> ou
            trocar de <strong>dispositivo</strong>, o{" "}
            <strong>progresso será perdido</strong>.
          </p>
          <p>
            Recomendamos exportar manualmente seu save periodicamente para
            segurança.
          </p>
        </div>
      </Modal>

      {/* Modal de confirmação de deleção */}
      <Modal
        open={showDeleteConfirm}
        title="Deletar save?"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setShowDeleteConfirm(false)}
            >
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Deletar
            </Button>
          </>
        }
      >
        <p>
          Esta ação não pode ser desfeita. Todo o progresso deste save será
          perdido.
        </p>
      </Modal>
    </>
  );
}

const Saves = () => {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6">
      <h1 className="text-4xl font-bold mb-2">Salvar / Carregar</h1>
      <p className="text-muted-foreground mb-8">Gerencie seus saves do jogo</p>

      <div className="flex flex-wrap justify-center gap-6">
        {([1, 2, 3] as SlotId[]).map((slot) => (
          <SlotCard key={slot} slot={slot} />
        ))}
      </div>
    </div>
  );
};

export default Saves;
