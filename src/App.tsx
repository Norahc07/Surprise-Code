import { useState } from "react";
import { MusicToggle, Progress } from "./components/Chrome";
import { useSong } from "./audio/useSong";
import { useReducedMotion } from "./hooks/useReducedMotion";
import { Album } from "./scenes/Album";
import { IntroScene, type IntroStart } from "./scenes/IntroScene";

type Scene = "garden" | "letter" | "album";

export default function App() {
  const reduced = useReducedMotion();
  const song = useSong();
  const [scene, setScene] = useState<Scene>("garden");
  const [letterUnlocked, setLetterUnlocked] = useState(false);
  const [albumUnlocked, setAlbumUnlocked] = useState(false);
  const [introStart, setIntroStart] = useState<IntroStart>("intro");
  const [introKey, setIntroKey] = useState(0);

  const openLetter = () => {
    setScene("letter");
    setLetterUnlocked(true);
    song.start();
  };

  const goAlbum = () => {
    setAlbumUnlocked(true);
    setLetterUnlocked(true);
    setScene("album");
  };

  const replayIntro = (start: IntroStart, next: Scene) => {
    setIntroStart(start);
    setIntroKey((key) => key + 1);
    setScene(next);
  };

  const goGarden = () => {
    if (scene === "garden") return;
    replayIntro("envelope", "garden");
  };

  const goLetter = () => {
    if (!letterUnlocked || scene === "letter") return;
    replayIntro("letter", "letter");
  };

  return (
    <div className="min-h-dvh bg-ink text-cream">
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50">
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-ink via-ink/80 to-transparent" />
        <div className="relative grid grid-cols-[1fr_auto_1fr] items-start px-4 pt-[max(0.8rem,env(safe-area-inset-top))]">
        <div />
        <div className="pointer-events-auto">
        <Progress
          scene={scene}
          letterUnlocked={letterUnlocked}
          albumUnlocked={albumUnlocked}
          onGarden={goGarden}
          onLetter={goLetter}
          onAlbum={() => {
            if (albumUnlocked) setScene("album");
          }}
        />
        </div>
        <div className="pointer-events-auto flex justify-end">
          {song.started && <MusicToggle playing={song.playing} onToggle={song.toggle} />}
        </div>
        </div>
      </div>

      {scene !== "album" && (
        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_#3a2430_0%,_#1a1214_58%,_#120c0e_100%)]" />
          <div className="pointer-events-none absolute bottom-[8%] left-1/2 h-56 w-[80%] -translate-x-1/2 rounded-full bg-petal/10 blur-3xl" />
          <IntroScene
            key={introKey}
            start={introStart}
            reduced={reduced}
            onFirstTap={song.preload}
            onOpenLetter={openLetter}
            onContinue={goAlbum}
          />
        </div>
      )}

      {scene === "album" && <Album onBack={goLetter} />}
    </div>
  );
}
