import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";
import FloatingDots from "../components/FloatingDots";
import { motion } from "framer-motion";

const NewLanguages = () => {
  return (
    <div className="bg-background text-foreground min-h-screen relative flex flex-col items-center justify-center">
      <FloatingDots count={60} />

      <motion.div
        className="relative z-10 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-4xl font-bold mb-4">Linguagens de Programação</h1>
        <p className="text-lg text-muted-foreground mb-8">
          Em breve... Novas linguagens estarão disponíveis!
        </p>

        <Link to="/upgrades">
          <Button variant="outline" className="shadow-lg">
            ← Voltar para Upgrades
          </Button>
        </Link>
      </motion.div>
    </div>
  );
};

export default NewLanguages;
