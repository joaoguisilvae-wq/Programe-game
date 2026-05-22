import { useContext } from "react";
import { MusicContext } from "../context/MusicContext";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button } from "./ui/button";

const MusicPlayer = () => {
  const context = useContext(MusicContext);

  if (!context) return null;

  const {
    currentTrack,
    isPlaying,
    volume,
    shuffle,
    togglePlay,
    next,
    prev,
    setVolume,
    toggleShuffle,

    playlist,
  } = context;

  const volumeIcon =
    volume === 0 ? <VolumeX size={14} /> : <Volume2 size={14} />;

  const getTrackDisplayName = (name: string) => {
    return name.length > 15 ? name.slice(0, 15) + "..." : name;
  };

  return (
    <div className="w-full flex flex-col gap-2 p-2 border-b border-border/60">
      {/* Now Playing */}
      <div className="text-xs text-muted-foreground text-center truncate">
        {currentTrack
          ? getTrackDisplayName(currentTrack.name)
          : "Nenhuma música"}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={prev}
          title="Anterior"
        >
          <SkipBack size={14} />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={togglePlay}
          title={isPlaying ? "Pausar" : "Tocar"}
        >
          {isPlaying ? <Pause size={14} /> : <Play size={14} />}
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={next}
          title="Próxima"
        >
          <SkipForward size={14} />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className={`h-7 w-7 ${shuffle ? "text-primary" : ""}`}
          onClick={toggleShuffle}
          title={shuffle ? "Shuffle ativado" : "Shuffle desativado"}
        >
          <Shuffle size={14} />
        </Button>
      </div>

      {/* Volume */}
      <div className="flex items-center gap-2 px-1">
        <button
          onClick={() => setVolume(volume === 0 ? 0.5 : 0)}
          className="text-muted-foreground hover:text-foreground transition-colors"
          title={volume === 0 ? "Ativar som" : "Mutar"}
        >
          {volumeIcon}
        </button>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className="flex-1 h-1 accent-primary cursor-pointer"
        />
      </div>

      {/* Show local tracks count if any */}
      {playlist.filter((t) => t.local).length > 0 && (
        <span className="text-[10px] text-muted-foreground">
          +{playlist.filter((t) => t.local).length} local
        </span>
      )}
    </div>
  );
};

export default MusicPlayer;
