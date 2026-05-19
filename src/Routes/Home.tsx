import { useContext } from "react";
import { StatsContext } from "../context/StatsContext";
import { Button } from "../components/ui/button";
import { Link } from "react-router-dom";

const Home = () => {
  const context = useContext(StatsContext);

  if (!context) {
    return null;
  }

  const {
    line,
    money,
    sacrificeCost,
    sacrificeLevel,
    upgrades,
    handleClick,
    handleSacrifice,
  } = context;

  return (
    <div className="bg-background text-foreground min-h-screen flex  items-center justify-center gap-4">
      <div className="">
        <p className="bg-muted px-4 py-2 rounded">Linhas escritas: {line}</p>
        <p className="bg-muted px-4 py-2 rounded">Dinheiro: {money}</p>
        <Button onClick={handleClick}>Escrever linha de código</Button>
      </div>

      <div className="flex flex-wrap gap-4 justify-center">
        <Link to="/upgrades">
          <Button>Ver Melhorias</Button>
        </Link>
      </div>

      {money >= sacrificeCost && (
        <Button variant="destructive" onClick={handleSacrifice}>
          Sacrifício {sacrificeCost} dinheiros (Nv. {sacrificeLevel})
        </Button>
      )}
    </div>
  );
};

export default Home;
