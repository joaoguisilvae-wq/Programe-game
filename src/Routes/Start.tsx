import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";
import { motion } from "framer-motion";

const Start = () => {
  return (
    <div className="relative h-screen w-screen overflow-hidden">
      {/* Video Background */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source
          src="https://media.istockphoto.com/id/1814891623/pt/v%C3%ADdeo/developer-improve-code-sequence-workflow-on-computer-for-better-performance-at-night.mp4?s=mp4-640x640-is&k=20&c=-RIoYjwIFgZ23aQ8Qc8QRMAN58ztlELIEaCiL9gZmcQ="
          type="video/mp4"
        />
      </video>

      {/* Overlay escuro para legibilidade */}
      <div className="absolute inset-0 bg-black/60" />

      {/* Conteúdo */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full text-white">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          <h1 className="text-5xl font-bold mb-4 drop-shadow-lg">
            Programe Game
          </h1>
          <p className="text-lg text-gray-300 mb-8 drop-shadow-md">
            Aprenda programação enquanto joga
          </p>

          <Link to="/home">
            <Button
              size="lg"
              className="text-lg px-10 py-6 shadow-xl hover:scale-105 transition-transform"
            >
              Iniciar
            </Button>
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

export default Start;
