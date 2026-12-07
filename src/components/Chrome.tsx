type Scene = "garden" | "letter" | "album";

type ProgressProps = {
  scene: Scene;
  letterUnlocked: boolean;
  albumUnlocked: boolean;
  onGarden: () => void;
  onLetter: () => void;
  onAlbum: () => void;
};

const steps = [
  { id: "garden", label: "Flowers" },
  { id: "letter", label: "Letter" },
  { id: "album", label: "Days" },
] as const;

export function Progress({
  scene,
  letterUnlocked,
  albumUnlocked,
  onGarden,
  onLetter,
  onAlbum,
}: ProgressProps) {
  const actions = {
    garden: onGarden,
    letter: onLetter,
    album: onAlbum,
  };
  const unlocked = {
    garden: true,
    letter: letterUnlocked,
    album: albumUnlocked,
  };
  const current = steps.find((step) => step.id === scene) ?? steps[0];

  return (
    <nav aria-label="Progress" className="flex flex-col items-center gap-1.5">
      <div className="flex items-center gap-2">
        {steps.map((step) => {
          const active = scene === step.id;
          const enabled = unlocked[step.id];
          return (
            <button
              key={step.id}
              type="button"
              aria-label={step.label}
              aria-current={active ? "step" : undefined}
              disabled={!enabled}
              onClick={actions[step.id]}
              className="grid h-6 place-items-center disabled:cursor-not-allowed"
            >
              <span
                className={`block h-1.5 rounded-full transition-all ${
                  active ? "w-7 bg-blush" : enabled ? "w-1.5 bg-cream/70" : "w-1.5 bg-cream/25"
                }`}
              />
            </button>
          );
        })}
      </div>
      <span className="font-sans text-[10px] tracking-[0.28em] text-cream/70 uppercase">{current.label}</span>
    </nav>
  );
}

type MusicToggleProps = {
  playing: boolean;
  onToggle: () => void;
};

export function MusicToggle({ playing, onToggle }: MusicToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={playing ? "Pause Paninindigan Kita" : "Play Paninindigan Kita"}
      className="flex items-center gap-2 rounded-full border border-cream/15 bg-ink/50 px-3 py-2 font-sans text-xs tracking-wide whitespace-nowrap text-cream backdrop-blur-md"
    >
      <span aria-hidden="true">{playing ? "Pause" : "Play"}</span>
      <span className="hidden text-cream/70 sm:inline">Paninindigan Kita</span>
    </button>
  );
}
