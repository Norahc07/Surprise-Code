import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { sfx } from "../audio/sfx";
import { letter } from "../content/letter";
import { confettiBurst, floatingHearts } from "../effects/celebrate";

export type IntroStart = "intro" | "envelope" | "letter";
type Phase = "countdown" | "bouquet" | "envelope" | "opening" | "reading";

type IntroSceneProps = {
  start: IntroStart;
  reduced: boolean;
  onFirstTap: () => void;
  onOpenLetter: () => void;
  onContinue: () => void;
};

const MESSAGE_HOLD_MS = 1600;
const COUNTDOWN_SECONDS = 8;
const BOUQUET_MS = 8000;
const SPREAD_DELAY_MS = 900;
const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const PALETTES = [
  { light: "#ffd6e0", mid: "#f59ab0", dark: "#d9587a" },
  { light: "#fff3f6", mid: "#ffc9d5", dark: "#ee97ab" },
  { light: "#ffc4d1", mid: "#ea7f99", dark: "#bd4566" },
  { light: "#ffe4cc", mid: "#f7ae92", dark: "#e57c62" },
];

/** Array order is paint order inside the bouquet (back to front). */
const TULIPS = [
  { angle: -34, scale: 0.84, palette: 0, slot: 0, pop: 6 },
  { angle: 34, scale: 0.86, palette: 1, slot: 7, pop: 7 },
  { angle: -21, scale: 0.96, palette: 2, slot: 1, pop: 4 },
  { angle: 21, scale: 0.95, palette: 3, slot: 6, pop: 5 },
  { angle: -10, scale: 1.04, palette: 1, slot: 2, pop: 2 },
  { angle: 10, scale: 1.03, palette: 0, slot: 5, pop: 3 },
  { angle: 2, scale: 1.12, palette: 3, slot: 4, pop: 0 },
  { angle: -4, scale: 0.9, palette: 2, slot: 3, pop: 1 },
];

/** Where each tulip lands along the bottom of the screen, indexed by slot (left to right). */
const SPREAD = [
  { scale: 0.7, tilt: -8, drop: 0.06 },
  { scale: 0.6, tilt: 4, drop: 0.12 },
  { scale: 0.76, tilt: -3, drop: 0.04 },
  { scale: 0.64, tilt: 6, drop: 0.1 },
  { scale: 0.74, tilt: -5, drop: 0.05 },
  { scale: 0.6, tilt: 3, drop: 0.12 },
  { scale: 0.72, tilt: -2, drop: 0.07 },
  { scale: 0.66, tilt: 8, drop: 0.09 },
];

const popDelay = (order: number) => 0.35 + order * 0.38;

type Sizes = ReturnType<typeof measure>;

function measure(width: number, height: number) {
  const flower = Math.min(height * 0.46, 380, width * 0.62);
  const envW = Math.min(width * 0.9, 440);
  const envH = Math.min(height * 0.4, 320, envW * 0.78);
  const letterW = Math.min(width * 0.92, 560);
  const letterH = Math.min(height - 150, 720);
  const letterShift = 28;
  return { width, height, flower, envW, envH, letterW, letterH, letterShift };
}

function useViewport() {
  const [size, setSize] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }));
  useEffect(() => {
    const onResize = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return size;
}

export function IntroScene({ start, reduced, onFirstTap, onOpenLetter, onContinue }: IntroSceneProps) {
  const viewport = useViewport();
  const sizes = measure(viewport.width, viewport.height);
  const sizesRef = useRef(sizes);
  sizesRef.current = sizes;
  const instant = start !== "intro";

  const [phase, setPhase] = useState<Phase>(
    start === "letter" ? "reading" : start === "envelope" ? "envelope" : "countdown",
  );
  const [counting, setCounting] = useState(false);
  const [count, setCount] = useState(COUNTDOWN_SECONDS);
  const [spread, setSpread] = useState(instant);
  const [tapped, setTapped] = useState(false);
  const leaving = useRef(false);

  const envY = useMotionValue(window.innerHeight);
  const envOpacity = useMotionValue(start === "letter" ? 0 : 1);
  const focusOpacity = useTransform(envOpacity, (value) => 1 - value);
  const flapRotate = useMotionValue(0);
  const flapZ = useTransform(flapRotate, (value) => (value < -90 ? 2 : 40));
  const letterY = useMotionValue(0);
  const letterScale = useMotionValue(1);
  const letterOpacity = useMotionValue(start === "letter" ? 1 : 0);
  const reveal = useMotionValue(start === "letter" ? 1 : 0);
  const letterClip = useTransform([letterY, letterScale, reveal], (values: number[]) => {
    const [y, scale, shown] = values;
    const { envH, letterH, letterShift } = sizesRef.current;
    const hidden = Math.max(0, y + letterShift + (letterH * scale) / 2 - envH / 2);
    return `inset(0px 0px ${((hidden / scale) * (1 - shown)).toFixed(1)}px 0px round 4px)`;
  });

  useEffect(() => {
    if (phase !== "countdown") return;
    const id = window.setTimeout(() => setCounting(true), MESSAGE_HOLD_MS);
    return () => window.clearTimeout(id);
  }, [phase]);

  useEffect(() => {
    if (!counting) return;
    let remaining = COUNTDOWN_SECONDS;
    sfx.tick();
    const id = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        window.clearInterval(id);
        sfx.tada();
        setCounting(false);
        setPhase("bouquet");
        return;
      }
      setCount(remaining);
      sfx.tick(remaining === 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [counting]);

  useEffect(() => {
    if (phase !== "bouquet") return;
    const timers = TULIPS.map((tulip) =>
      window.setTimeout(() => sfx.bloom(tulip.pop), (popDelay(tulip.pop) + 0.12) * 1000),
    );
    timers.push(
      window.setTimeout(() => {
        const x = window.innerWidth / 2;
        const y = window.innerHeight * 0.36;
        confettiBurst(x, y, { count: 46 });
        floatingHearts(x, y + 30, 9);
      }, (popDelay(TULIPS.length - 1) + 0.7) * 1000),
    );
    timers.push(window.setTimeout(() => setPhase("envelope"), BOUQUET_MS));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [phase]);

  useEffect(() => {
    if (phase !== "envelope") return;
    envY.set(window.innerHeight * 0.75);
    envOpacity.set(1);
    flapRotate.set(0);
    letterOpacity.set(0);
    sfx.whoosh();
    const rise = animate(
      envY,
      0,
      reduced ? { duration: 0.3 } : { type: "spring", stiffness: 70, damping: 15, mass: 1.1 },
    );
    const timer = window.setTimeout(
      () => {
        setSpread(true);
        if (!instant) sfx.whoosh(true);
      },
      reduced || instant ? 0 : SPREAD_DELAY_MS,
    );
    return () => {
      rise.stop();
      window.clearTimeout(timer);
    };
  }, [phase, reduced, instant, envY, envOpacity, flapRotate, letterOpacity]);

  const handleFirstTap = () => {
    if (tapped) return;
    setTapped(true);
    sfx.unlock();
    onFirstTap();
  };

  const openEnvelope = async () => {
    if (phase !== "envelope") return;
    setPhase("opening");
    onOpenLetter();
    sfx.pop();

    const { envW, envH, letterW, letterH, letterShift } = sizesRef.current;
    const startScale = (envW * 0.86) / letterW;
    const startY = (letterH * startScale) / 2 - envH / 2 + envH * 0.1 - letterShift;
    letterScale.set(startScale);
    letterY.set(startY);
    reveal.set(0);

    if (reduced) {
      flapRotate.set(-180);
      envOpacity.set(0);
      letterScale.set(1);
      letterY.set(0);
      reveal.set(1);
      await animate(letterOpacity, 1, { duration: 0.3 });
      setPhase("reading");
      return;
    }

    sfx.rustle();
    animate(letterOpacity, 1, { duration: 0.3, delay: 0.55 });
    await animate(flapRotate, -180, { duration: 0.9, ease: [0.45, 0.05, 0.2, 1] });
    sfx.whoosh(true);
    await animate(letterY, startY - letterH * startScale * 0.5, { duration: 1.2, ease: EASE_OUT });
    animate(envOpacity, 0, { duration: 0.8, ease: "easeOut" });
    animate(envY, envH * 0.4, { duration: 0.9, ease: "easeIn" });
    animate(reveal, 1, { duration: 0.9, ease: "easeOut" });
    animate(letterScale, 1, { duration: 1.1, ease: EASE_OUT });
    await animate(letterY, 0, { duration: 1.1, ease: EASE_OUT });
    setPhase("reading");
  };

  const touchBear = (event: MouseEvent<HTMLButtonElement>) => {
    if (leaving.current) return;
    leaving.current = true;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height * 0.4;
    sfx.pop();
    floatingHearts(x, y, 9);
    confettiBurst(x, y, { count: 36 });
    window.setTimeout(onContinue, reduced ? 0 : 700);
  };

  const { envW, envH, letterW, letterH, letterShift } = sizes;
  const showFlowers = phase !== "countdown";
  const blurred = showFlowers && phase !== "bouquet";
  const showEnvelope = phase === "envelope" || phase === "opening";
  const envBox = {
    left: "50%",
    top: "50%",
    width: envW,
    height: envH,
    marginLeft: -envW / 2,
    marginTop: -envH / 2,
  };

  return (
    <div className="absolute inset-0 overflow-hidden" onPointerDown={handleFirstTap}>
      {showFlowers && (
        <motion.div
          className="pointer-events-none absolute inset-0"
          initial={{ filter: instant ? "blur(0.8px)" : "blur(0px)" }}
          animate={{ filter: blurred ? (spread ? "blur(0.8px)" : "blur(9px)") : "blur(0px)" }}
          transition={{ duration: spread ? 1.6 : 0.7, ease: "easeInOut" }}
        >
          <Flowers sizes={sizes} spread={spread} instant={instant} reduced={reduced} />
        </motion.div>
      )}

      <motion.div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(255,232,240,0.09),rgba(26,18,20,0.3)_72%)] backdrop-blur-[2px] backdrop-saturate-150"
        initial={false}
        animate={{ opacity: blurred ? 1 : 0 }}
        transition={{ duration: 0.9 }}
      />

      <AnimatePresence>
        {phase === "countdown" && (
          <motion.div
            key="hello"
            className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24, filter: "blur(6px)" }}
            transition={reduced ? { duration: 0.01 } : { duration: 1.1, ease: EASE_OUT }}
          >
            <p className="font-sans text-xs tracking-[0.34em] text-blush/80 uppercase">for lovelove</p>
            <h1 className="mt-4 max-w-3xl font-serif text-[2.4rem] leading-[1.12] font-medium text-cream italic sm:text-6xl">
              First of all,
              <br />
              happy 29th monthsary,
              <br />
              lovelove.
            </h1>

            <motion.div
              className="mt-10 flex flex-col items-center"
              initial={{ opacity: 0, y: 12 }}
              animate={counting ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.6, ease: EASE_OUT }}
            >
              <p className="font-sans text-xs tracking-[0.28em] text-blush/80 uppercase">
                May surprise ako sa’yo in
              </p>
              <div className="relative mt-4 grid h-20 w-20 place-items-center">
                <svg viewBox="0 0 80 80" className="absolute inset-0 -rotate-90" aria-hidden="true">
                  <circle cx="40" cy="40" r="36" fill="rgba(255,255,255,0.04)" stroke="rgba(244,182,194,0.18)" strokeWidth="2" />
                  <motion.circle
                    cx="40"
                    cy="40"
                    r="36"
                    fill="none"
                    stroke="#f4b6c2"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    initial={{ pathLength: 1 }}
                    animate={{ pathLength: counting ? 0 : 1 }}
                    transition={{ duration: counting ? COUNTDOWN_SECONDS : 0, ease: "linear" }}
                  />
                </svg>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={count}
                    className="font-serif text-4xl text-cream italic"
                    initial={{ scale: 1.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18 }}
                  >
                    {count}
                  </motion.span>
                </AnimatePresence>
              </div>
            </motion.div>

            <motion.p
              className="mt-7 font-sans text-xs text-cream/50"
              initial={false}
              animate={{ opacity: tapped ? 0 : 1 }}
            >
              Tap kahit saan para may sound ♪
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        className="pointer-events-none absolute inset-0 z-[15] bg-ink/45"
        style={{ opacity: focusOpacity }}
      />

      {showEnvelope && (
        <>
          <motion.div
            className="pointer-events-none absolute inset-x-0 z-[35] text-center"
            style={{ top: "50%", marginTop: -envH / 2 - 22, y: envY }}
          >
            <div className="-translate-y-full px-6">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={phase === "envelope" ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: 0.6, delay: phase === "envelope" && !reduced ? 1 : 0 }}
              >
                <p className="font-serif text-[2.1rem] leading-tight text-cream italic sm:text-5xl">Para Sa ’yo</p>
                <p className="mt-2 font-sans text-xs tracking-[0.28em] text-blush uppercase">Buksan mo</p>
              </motion.div>
            </div>
          </motion.div>

          <motion.div className="env-back absolute z-10" style={{ ...envBox, y: envY, opacity: envOpacity }} />
        </>
      )}

      {(phase === "opening" || phase === "reading") && (
        <motion.article
          className={`paper absolute z-20 rounded-[4px] px-6 pt-8 pb-4 text-inktext sm:px-12 sm:pt-11 ${
            phase === "reading" ? "overflow-y-auto overscroll-contain" : "overflow-hidden"
          }`}
          style={{
            left: "50%",
            top: "50%",
            width: letterW,
            height: letterH,
            marginLeft: -letterW / 2,
            marginTop: -letterH / 2 + letterShift,
            y: letterY,
            scale: letterScale,
            opacity: letterOpacity,
            clipPath: letterClip,
            pointerEvents: phase === "reading" ? "auto" : "none",
          }}
          aria-hidden={phase !== "reading"}
        >
          <TulipMark className="mx-auto mb-5 h-8 w-8 text-petal" />
          <p className="text-center font-serif text-[1.85rem] leading-none italic">{letter.greeting}</p>
          <div className="mt-5 space-y-4 font-serif text-[1.05rem] leading-8 sm:text-lg sm:leading-9">
            {letter.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <p className="mt-6 font-serif text-xl italic">{letter.signoff}</p>

          <motion.button
            type="button"
            onClick={touchBear}
            className="mx-auto mt-8 mb-2 flex flex-col items-center"
            aria-label={`${letter.continueLabel} – open our photos`}
            whileHover={reduced ? undefined : { scale: 1.06 }}
            whileTap={reduced ? undefined : { scale: 0.9 }}
          >
            <motion.img
              src="/media/bear.png"
              alt=""
              className="h-28 w-28 object-contain mix-blend-multiply sm:h-32 sm:w-32"
              draggable={false}
              animate={reduced ? undefined : { rotate: [0, -8, 8, -5, 0], y: [0, -8, 0, -3, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 1.3, ease: "easeInOut" }}
            />
            <span className="mt-1 font-serif text-lg text-petal italic">{letter.continueLabel}</span>
          </motion.button>
        </motion.article>
      )}

      {showEnvelope && (
        <>
          <motion.div
            className="absolute z-30 overflow-hidden rounded-b-[18px]"
            style={{ ...envBox, y: envY, opacity: envOpacity }}
          >
            <div className="env-front absolute inset-0">
              <p className="absolute inset-x-0 bottom-[11%] text-center font-serif text-base text-[#8a6a5c] italic">
                to: lovelove
              </p>
            </div>
          </motion.div>

          <motion.div
            className="env-flap absolute"
            style={{
              ...envBox,
              height: envH * 0.6,
              y: envY,
              opacity: envOpacity,
              rotateX: flapRotate,
              zIndex: flapZ,
              originY: 0,
              transformPerspective: 1200,
            }}
          />

          <motion.button
            type="button"
            className="absolute z-[45] grid h-16 w-16 place-items-center rounded-full"
            style={{
              left: "50%",
              top: "50%",
              marginLeft: -32,
              marginTop: -envH / 2 + envH * 0.6 - 34,
              y: envY,
              pointerEvents: phase === "envelope" ? "auto" : "none",
            }}
            aria-label="Open the letter"
            onClick={openEnvelope}
            disabled={phase !== "envelope"}
          >
            {phase === "envelope" && !reduced && (
              <motion.span
                className="absolute inset-0 rounded-full border-2 border-blush/70"
                animate={{ scale: [1, 1.7], opacity: [0.7, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut", delay: 1.2 }}
              />
            )}
            <motion.span
              className="grid h-16 w-16 place-items-center rounded-full bg-[#8e3a4a] shadow-[0_10px_18px_rgba(70,16,28,0.35)] ring-2 ring-[#e7c7a2]/80"
              initial={false}
              animate={phase === "envelope" ? { scale: 1, opacity: 1 } : { scale: 1.2, opacity: 0 }}
              whileHover={reduced || phase !== "envelope" ? undefined : { scale: 1.08 }}
              whileTap={reduced || phase !== "envelope" ? undefined : { scale: 0.94 }}
            >
              <TulipMark className="h-7 w-7 text-cream" />
            </motion.span>
          </motion.button>
        </>
      )}
    </div>
  );
}

function Flowers({
  sizes,
  spread,
  instant,
  reduced,
}: {
  sizes: Sizes;
  spread: boolean;
  instant: boolean;
  reduced: boolean;
}) {
  const { width, height, flower } = sizes;
  const flowerW = flower * 0.31;
  const pivotX = width / 2;
  const pivotBottom = (height - flower * 1.08) / 2 + flower * 0.08;
  const wrapW = flower * 0.66;
  const wrapH = flower * 0.5;
  const wrapBox = {
    left: pivotX - wrapW / 2,
    bottom: pivotBottom - flower * 0.08,
    width: wrapW,
    height: wrapH,
  };
  const wrapAnimate = spread ? { opacity: 0, y: 90, scale: 0.85 } : { opacity: 1, y: 0, scale: 1 };
  const wrapTransition = spread
    ? { duration: 0.7, ease: "easeIn" as const }
    : reduced
      ? { duration: 0.3 }
      : { type: "spring" as const, stiffness: 140, damping: 14, delay: 0.1 };

  return (
    <>
      {!instant && (
        <motion.div
          className="absolute"
          style={{ ...wrapBox, zIndex: 1 }}
          initial={{ opacity: 0, y: 40, scale: 0.7 }}
          animate={wrapAnimate}
          transition={wrapTransition}
        >
          <WrapBack />
        </motion.div>
      )}

      {TULIPS.map((tulip, index) => {
        const place = SPREAD[tulip.slot];
        const delay = popDelay(tulip.pop);
        const bouquet = {
          left: pivotX - flowerW / 2,
          bottom: pivotBottom,
          rotate: tulip.angle,
          scale: tulip.scale,
          opacity: 1,
        };
        const scattered = {
          left: width * (0.07 + (0.86 * tulip.slot) / 7) - flowerW / 2,
          bottom: -flower * place.drop,
          rotate: place.tilt,
          scale: place.scale,
          opacity: 1,
        };
        const transition = reduced
          ? { duration: 0.3, delay: spread ? 0 : delay }
          : spread
            ? { type: "spring" as const, stiffness: 55, damping: 13, delay: 0.06 * Math.abs(tulip.slot - 3.5) }
            : {
                type: "spring" as const,
                stiffness: 170,
                damping: 12,
                delay,
                opacity: { duration: 0.2, delay },
              };

        return (
          <motion.div
            key={index}
            className="absolute"
            style={{
              width: flowerW,
              height: flower,
              originX: 0.5,
              originY: 1,
              zIndex: spread ? Math.round(place.scale * 100) : 2 + index,
            }}
            initial={instant ? false : { ...bouquet, rotate: tulip.angle * 0.3, scale: 0, opacity: 0 }}
            animate={spread ? scattered : bouquet}
            transition={transition}
          >
            <motion.div
              className="h-full w-full"
              style={{ originX: 0.5, originY: 1 }}
              animate={reduced ? undefined : { rotate: [-1.8, 1.8] }}
              transition={{
                duration: 2.8 + index * 0.23,
                repeat: Infinity,
                repeatType: "mirror",
                ease: "easeInOut",
              }}
            >
              <TulipArt palette={tulip.palette} bloomDelay={instant || reduced ? null : delay + 0.12} />
            </motion.div>
          </motion.div>
        );
      })}

      {!instant && (
        <motion.div
          className="absolute"
          style={{ ...wrapBox, zIndex: 20 }}
          initial={{ opacity: 0, y: 40, scale: 0.7 }}
          animate={wrapAnimate}
          transition={wrapTransition}
        >
          <WrapFront />
        </motion.div>
      )}
    </>
  );
}

function TulipArt({ palette, bloomDelay }: { palette: number; bloomDelay: number | null }) {
  const id = useId().replace(/:/g, "");
  const colors = PALETTES[palette];

  return (
    <svg viewBox="0 0 80 260" className="block h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={`petal-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={colors.light} />
          <stop offset="100%" stopColor={colors.dark} />
        </linearGradient>
        <linearGradient id={`front-${id}`} x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0%" stopColor={colors.light} />
          <stop offset="60%" stopColor={colors.mid} />
          <stop offset="100%" stopColor={colors.dark} />
        </linearGradient>
      </defs>
      <path d="M40 258 C41 210 37 150 40 84" stroke="#6e9468" strokeWidth="3.6" fill="none" strokeLinecap="round" />
      <path d="M39 214 C24 196 15 168 19 136 C31 158 38 182 39 214 Z" fill="#7d9a78" />
      <path d="M40 178 C55 160 62 136 59 110 C49 130 42 150 40 178 Z" fill="#8eae86" />
      <motion.g
        style={{ originX: 0.5, originY: 1 }}
        initial={bloomDelay === null ? false : { scale: 0.15, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 190, damping: 11, delay: bloomDelay ?? 0 }}
      >
        <circle cx="40" cy="58" r="26" fill={colors.light} opacity="0.08" />
        <path d="M40 88 C24 86 15 66 18 34 C27 44 34 50 40 54 Z" fill={`url(#petal-${id})`} />
        <path d="M40 88 C56 86 65 66 62 34 C53 44 46 50 40 54 Z" fill={`url(#petal-${id})`} />
        <path d="M40 90 C27 84 25 56 40 22 C55 56 53 84 40 90 Z" fill={`url(#front-${id})`} />
        <path
          d="M40 84 C35 72 35 52 40 32"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
        />
      </motion.g>
    </svg>
  );
}

function WrapBack() {
  return (
    <svg viewBox="0 0 132 100" className="block h-full w-full overflow-visible" aria-hidden="true">
      <path d="M2 4 Q33 -6 66 6 Q99 -6 130 4 L76 100 L56 100 Z" fill="#f2d9dc" stroke="#e5c1c7" strokeWidth="0.8" />
      <path d="M66 6 L76 100 L56 100 Z" fill="rgba(160,90,100,0.08)" />
    </svg>
  );
}

function WrapFront() {
  return (
    <svg viewBox="0 0 132 100" className="block h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="wrap-front" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fdf3ec" />
          <stop offset="100%" stopColor="#ebcfc4" />
        </linearGradient>
      </defs>
      <path d="M10 34 Q66 54 122 34 L75 100 L57 100 Z" fill="url(#wrap-front)" />
      <path d="M10 34 L57 100 L46 100 Z" fill="rgba(120,70,70,0.08)" />
      <path d="M122 34 L75 100 L86 100 Z" fill="rgba(120,70,70,0.12)" />
      <path d="M64 80 L55 99 L60 97 L66 83 Z" fill="#d9587a" />
      <path d="M68 80 L77 99 L72 97 L66 83 Z" fill="#c94f6e" />
      <path d="M66 78 C52 64 40 70 46 80 C50 88 60 84 66 78 Z" fill="#e46a88" />
      <path d="M66 78 C80 64 92 70 86 80 C82 88 72 84 66 78 Z" fill="#d9587a" />
      <circle cx="66" cy="78" r="4.2" fill="#bd4566" />
    </svg>
  );
}

export function TulipMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path
        d="M32 54c.2-8 7-12.5 7-20.5C39 26 35.2 22 32 22s-7 4-7 11.5C25 41.5 31.8 46 32 54Z"
        fill="currentColor"
      />
      <path
        d="M32 52c-6-7-11-9-11-16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M32 54c0-9-1.5-18 8-24"
        fill="none"
        stroke="#7d9a78"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
