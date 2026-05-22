import {
  createContext,
  useState,
  useCallback,
  useRef,
  useEffect,
  type ReactNode,
} from "react";

export interface Track {
  src: string;
  name: string;
  local: boolean;
}

export interface MusicContextType {
  currentTrack: Track | null;
  isPlaying: boolean;
  volume: number;
  shuffle: boolean;
  playlist: Track[];
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  setVolume: (vol: number) => void;
  toggleShuffle: () => void;
  addTrack: (track: Track) => void;
  removeTrack: (src: string) => void;
  currentTrackIndex: number;
}

export const MusicContext = createContext<MusicContextType | null>(null);

const DEFAULT_PLAYLIST: Track[] = [
  {
    src: "/music/tatamusic-game-gaming-minecraft-background-music-377647.mp3",
    name: "Minecraft BG",
    local: false,
  },
  {
    src: "/music/backgroundmusicforvideos-game-gaming-minecraft-background-music-379533.mp3",
    name: "Game BG 1",
    local: false,
  },
  {
    src: "/music/backgroundmusicforvideos-game-minecraft-gaming-background-music-402451.mp3",
    name: "Minecraft Gaming",
    local: false,
  },
  {
    src: "/music/backgroundmusicforvideos-gaming-game-minecraft-background-music-372242.mp3",
    name: "Game BG 2",
    local: false,
  },
  {
    src: "/music/brunodesouza1986-the-monastery-511522.mp3",
    name: "The Monastery",
    local: false,
  },
  {
    src: "/music/hitslab-game-gaming-music-295075.mp3",
    name: "Gaming Music",
    local: false,
  },
  {
    src: "/music/hitslab-gaming-game-minecraft-background-music-278382.mp3",
    name: "Minecraft BG 2",
    local: false,
  },
  {
    src: "/music/viacheslavstarostin-game-gaming-video-game-music-471936.mp3",
    name: "Video Game Music",
    local: false,
  },
];

const STORAGE_KEY = "music-volume";

export const MusicProvider = ({ children }: { children: ReactNode }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playlist, setPlaylist] = useState<Track[]>(DEFAULT_PLAYLIST);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(6); // index 6 = tatamusic (favorite)
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolumeState] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? parseFloat(saved) : 0.5;
  });
  const [shuffle, setShuffle] = useState(false);

  // Initialize audio element
  useEffect(() => {
    audioRef.current = new Audio();
    audioRef.current.volume = volume;
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
    };
  }, []);

  // Update volume on audio element
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const currentTrack = playlist[currentTrackIndex] ?? null;

  const playTrack = useCallback(
    (index: number) => {
      if (!audioRef.current || index < 0 || index >= playlist.length) return;
      const track = playlist[index];
      if (!track) return;

      audioRef.current.src = track.src;
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          setIsPlaying(false);
        });
      setCurrentTrackIndex(index);
    },
    [playlist],
  );

  // Handle track end
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleEnded = () => {
      next();
    };

    audio.addEventListener("ended", handleEnded);
    return () => audio.removeEventListener("ended", handleEnded);
  }, [currentTrackIndex, shuffle, playlist]);

  const play = useCallback(() => {
    if (!audioRef.current) return;
    if (!audioRef.current.src) {
      playTrack(currentTrackIndex);
      return;
    }
    audioRef.current
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => {});
  }, [playTrack, currentTrackIndex]);

  const pause = useCallback(() => {
    if (!audioRef.current) return;
    audioRef.current.pause();
    setIsPlaying(false);
  }, []);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, play, pause]);

  const getNextIndex = useCallback(
    (currentIdx: number, isShuffle: boolean): number => {
      if (isShuffle) {
        // Weighted shuffle: last 2 tracks (indices 6 and 7) get 2x weight
        const weights = playlist.map((_, i) => {
          if (i === 6 || i === 7) return 3; // favorite tracks
          return 1;
        });
        // Remove current index from consideration
        let totalWeight = 0;
        for (let i = 0; i < weights.length; i++) {
          if (i !== currentIdx) totalWeight += weights[i];
        }
        const random = Math.random() * totalWeight;
        let cumulative = 0;
        for (let i = 0; i < playlist.length; i++) {
          if (i === currentIdx) continue;
          cumulative += weights[i];
          if (random < cumulative) return i;
        }
        // Fallback: pick next sequential
        return (currentIdx + 1) % playlist.length;
      }
      return (currentIdx + 1) % playlist.length;
    },
    [playlist],
  );

  const getPrevIndex = useCallback(
    (currentIdx: number): number => {
      return (currentIdx - 1 + playlist.length) % playlist.length;
    },
    [playlist],
  );

  const next = useCallback(() => {
    const nextIdx = getNextIndex(currentTrackIndex, shuffle);
    playTrack(nextIdx);
  }, [currentTrackIndex, shuffle, getNextIndex, playTrack]);

  const prev = useCallback(() => {
    const prevIdx = getPrevIndex(currentTrackIndex);
    playTrack(prevIdx);
  }, [currentTrackIndex, getPrevIndex, playTrack]);

  const setVolume = useCallback((vol: number) => {
    setVolumeState(vol);
    localStorage.setItem(STORAGE_KEY, String(vol));
  }, []);

  const toggleShuffle = useCallback(() => {
    setShuffle((prev) => !prev);
  }, []);

  const addTrack = useCallback((track: Track) => {
    setPlaylist((prev) => [...prev, track]);
  }, []);

  const removeTrack = useCallback(
    (src: string) => {
      setPlaylist((prev) => {
        const newPlaylist = prev.filter((t) => t.src !== src);
        // Adjust current index if needed
        if (currentTrack?.src === src) {
          if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.src = "";
          }
          setIsPlaying(false);
          if (newPlaylist.length > 0) {
            setCurrentTrackIndex(0);
          }
        }
        return newPlaylist;
      });
    },
    [currentTrack],
  );

  return (
    <MusicContext.Provider
      value={{
        currentTrack,
        isPlaying,
        volume,
        shuffle,
        playlist,
        play,
        pause,
        togglePlay,
        next,
        prev,
        setVolume,
        toggleShuffle,
        addTrack,
        removeTrack,
        currentTrackIndex,
      }}
    >
      {children}
    </MusicContext.Provider>
  );
};
