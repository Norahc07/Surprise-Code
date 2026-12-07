import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { chapters, closing, films, type Photo } from "../content/album";
import { sfx } from "../audio/sfx";
import { confettiBurst, fireworksShow, floatingHearts } from "../effects/celebrate";
import { useReducedMotion } from "../hooks/useReducedMotion";

type AlbumProps = {
  onBack: () => void;
};

export function Album({ onBack }: AlbumProps) {
  const reduced = useReducedMotion();
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [index, setIndex] = useState(0);
  const [soundOn, setSoundOn] = useState(() => sfx.isEnabled());
  useEffect(() => {
    window.scrollTo(0, 0);
    const welcome = window.setTimeout(() => fireworksShow(4), 500);
    return () => window.clearTimeout(welcome);
  }, []);

  const openPhotos = (set: Photo[], start: number) => {
    setPhotos(set);
    setIndex(start);
  };

  const mallDatesIndex = chapters.findIndex((chapter) => chapter.id === "ordinary");
  const chaptersBeforeFilms = mallDatesIndex === -1 ? chapters : chapters.slice(0, mallDatesIndex + 1);
  const chaptersAfterFilms = mallDatesIndex === -1 ? [] : chapters.slice(mallDatesIndex + 1);

  const renderChapter = (chapter: (typeof chapters)[number]) => (
    <motion.section
      key={chapter.id}
      className="mx-auto max-w-3xl"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      {chapter.kicker ? (
        <p className="text-center font-sans text-xs tracking-[0.28em] text-gold uppercase">{chapter.kicker}</p>
      ) : null}
      <h2 className={`${chapter.kicker ? "mt-2" : ""} text-center font-serif text-3xl text-cream italic sm:text-4xl`}>
        {chapter.title}
      </h2>
      {chapter.flow?.variant === "close" && chapter.photos.length === 6 ? (
        <CloseFlow
          photos={chapter.photos}
          messages={chapter.flow.messages}
          closing={chapter.flow.closing ?? ""}
          onOpen={(photoIndex) => openPhotos(chapter.photos, photoIndex)}
          reduced={reduced}
        />
      ) : chapter.flow?.variant === "scrapbook" && chapter.photos.length === 12 ? (
        <ScrapbookFlow
          photos={chapter.photos}
          messages={chapter.flow.messages}
          closing={chapter.flow.closing ?? ""}
          onOpen={(photoIndex) => openPhotos(chapter.photos, photoIndex)}
          reduced={reduced}
        />
      ) : chapter.flow?.variant === "summer" && chapter.photos.length === 4 ? (
        <SummerFlow
          photos={chapter.photos}
          message={chapter.flow.messages[0]}
          closing={chapter.flow.closing ?? ""}
          onOpen={(photoIndex) => openPhotos(chapter.photos, photoIndex)}
          reduced={reduced}
        />
      ) : chapter.flow?.variant === "workshop" && chapter.photos.length === 2 ? (
        <WorkshopFlow
          photos={chapter.photos}
          message={chapter.flow.messages[0]}
          closing={chapter.flow.closing ?? ""}
          onOpen={(photoIndex) => openPhotos(chapter.photos, photoIndex)}
          reduced={reduced}
        />
      ) : chapter.flow?.variant === "bright" && chapter.photos.length === 4 ? (
        <BrightFlow
          photos={chapter.photos}
          message={chapter.flow.messages[0]}
          closing={chapter.flow.closing ?? ""}
          onOpen={(photoIndex) => openPhotos(chapter.photos, photoIndex)}
          reduced={reduced}
        />
      ) : chapter.story && chapter.story.length >= 3 && chapter.photos.length === 3 ? (
        <StoryPhotos
          photos={chapter.photos}
          story={chapter.story}
          onOpen={(photoIndex) => openPhotos(chapter.photos, photoIndex)}
          reduced={reduced}
        />
      ) : (
        <>
          <p className="mx-auto mt-2 max-w-md text-center font-sans text-base text-cream/75">{chapter.line}</p>
          <ChapterPhotos
            photos={chapter.photos}
            onOpen={(photoIndex) => openPhotos(chapter.photos, photoIndex)}
            reduced={reduced}
          />
        </>
      )}
    </motion.section>
  );

  return (
    <main className="mx-auto w-full max-w-5xl px-5 pt-24 pb-28 sm:px-8">
      <header className="mx-auto max-w-xl text-center">
        <p className="font-sans text-xs tracking-[0.32em] text-blush/80 uppercase">our days</p>
        <h1 className="mt-3 font-serif text-4xl leading-tight text-cream italic sm:text-6xl">
          The days I keep
        </h1>
        <div className="mt-6 flex items-center justify-center gap-5">
          <button
            type="button"
            onClick={onBack}
            className="font-sans text-sm text-cream/70 underline decoration-gold/70 underline-offset-4"
          >
            Back to the letter
          </button>
          <button
            type="button"
            aria-pressed={soundOn}
            onClick={() => {
              const next = !soundOn;
              sfx.setEnabled(next);
              setSoundOn(next);
            }}
            className="rounded-full border border-cream/15 bg-ink/50 px-3 py-1.5 font-sans text-xs tracking-wide text-cream/80"
          >
            Sound effects: {soundOn ? "on" : "off"}
          </button>
        </div>
      </header>

      <div className="mt-16 space-y-20">
        {chaptersBeforeFilms.map(renderChapter)}

        <motion.section
          className="mx-auto max-w-3xl"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <h2 className="text-center font-serif text-3xl text-cream italic sm:text-4xl">Little films</h2>
          <p className="mx-auto mt-2 max-w-md text-center font-sans text-base text-cream/75">
            Panoorin mo lang, love. Every little clip holds a memory I wish we could relive. No need for many words
            this time. Let the moments play, and let the memories remind you of us.
          </p>
          {reduced ? (
            <div className="mt-6 grid grid-cols-1 justify-items-center gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {films.map((src, filmIndex) => (
                <FilmCard key={src} src={src} label={`Little film ${filmIndex + 1}`} />
              ))}
            </div>
          ) : (
            <div className="mt-6 overflow-hidden">
              <motion.div
                className="flex w-max gap-3 pb-3"
                animate={{ x: ["0px", "calc(-50% - 0.375rem)"] }}
                transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
              >
                {[0, 1].map((copyIndex) => (
                  <div key={copyIndex} className="flex gap-3">
                    {films.map((src, filmIndex) => (
                      <FilmCard
                        key={`${copyIndex}-${src}-${filmIndex}`}
                        src={src}
                        label={`Little film ${filmIndex + 1}`}
                      />
                    ))}
                  </div>
                ))}
              </motion.div>
            </div>
          )}
        </motion.section>

        {chaptersAfterFilms.map(renderChapter)}
      </div>

      <motion.footer
        className="mx-auto mt-24 max-w-xl cursor-pointer text-center"
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.8, y: 40 }}
        whileInView={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={reduced ? { duration: 0.5 } : { type: "spring", stiffness: 120, damping: 14 }}
        onViewportEnter={() => fireworksShow(6)}
        onClick={() => fireworksShow(4)}
      >
        <p className="font-serif text-3xl text-cream italic sm:text-5xl">{closing.title}</p>
        <p className={`mx-auto mt-4 max-w-md ${storyTones.closing}`}>{closing.line}</p>
      </motion.footer>

      {photos && (
        <PhotoViewer
          photos={photos}
          index={index}
          onIndex={setIndex}
          onClose={() => setPhotos(null)}
        />
      )}
    </main>
  );
}

/**
 * Two text styles only: one sans font for every message, and a serif italic
 * for the last message of each section (and the final message of the album).
 */
const storyTones = {
  body: "font-sans text-sm leading-relaxed text-cream/80 sm:text-base sm:leading-8",
  closing: "font-serif text-lg leading-relaxed text-blush italic sm:text-xl",
};

function StoryText({
  text,
  from,
  reduced,
  tone = "body",
  className = "",
}: {
  text: string;
  from: "left" | "right" | "up";
  reduced: boolean;
  tone?: keyof typeof storyTones;
  className?: string;
}) {
  const offsetX = from === "left" ? -28 : from === "right" ? 28 : 0;
  const offsetY = from === "up" ? 20 : 0;

  return (
    <motion.p
      className={`${storyTones[tone]} ${className}`}
      initial={reduced ? { opacity: 0 } : { opacity: 0, x: offsetX, y: offsetY }}
      whileInView={reduced ? { opacity: 1 } : { opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: reduced ? 0.4 : 0.85, ease: [0.22, 1, 0.36, 1] }}
    >
      {text}
    </motion.p>
  );
}

/**
 * Heading -> solo photo (centered) -> short message,
 * then two alternating rows: [photo | message] and [message | photo].
 */
function StoryPhotos({
  photos,
  story,
  onOpen,
  reduced,
}: {
  photos: Photo[];
  story: string[];
  onOpen: (index: number) => void;
  reduced: boolean;
}) {
  const [solo, second, third] = photos;
  const [intro, middle, ending, afterword] = story;

  return (
    <div className="mx-auto mt-6 max-w-2xl">
      <PhotoFrame
        photo={solo}
        reduced={reduced}
        seed={0}
        className="mx-auto block w-full max-w-[15rem] sm:max-w-[16.5rem]"
        onOpen={() => onOpen(0)}
        hero
        celebrateOnEnter
      />
      <StoryText text={intro} from="up" reduced={reduced} className="mx-auto mt-7 max-w-md text-center" />

      <div className="mt-12 grid grid-cols-2 items-center gap-4 sm:gap-10">
        <PhotoFrame
          photo={second}
          reduced={reduced}
          seed={1}
          className="w-full max-w-[12.5rem] justify-self-center"
          onOpen={() => onOpen(1)}
        />
        <StoryText text={middle} from="right" reduced={reduced} />
      </div>

      <div className="mt-12 grid grid-cols-2 items-center gap-4 sm:gap-10">
        <StoryText text={ending} from="left" reduced={reduced} />
        <PhotoFrame
          photo={third}
          reduced={reduced}
          seed={2}
          className="w-full max-w-[12.5rem] justify-self-center"
          onOpen={() => onOpen(2)}
        />
      </div>

      {afterword ? (
        <StoryText
          text={afterword}
          from="up"
          tone="closing"
          reduced={reduced}
          className="mx-auto mt-12 max-w-md text-center"
        />
      ) : null}
    </div>
  );
}

/**
 * Six-photo story: hero + message, [photo | message], [message | photo], [photo | message],
 * then a combined message centered above a side-by-side pair (plus an optional closing line).
 */
function CloseFlow({
  photos,
  messages,
  closing,
  onOpen,
  reduced,
}: {
  photos: Photo[];
  messages: string[];
  closing: string;
  onOpen: (index: number) => void;
  reduced: boolean;
}) {
  const rowClass = "mt-12 grid grid-cols-2 items-center gap-4 sm:gap-10";
  const sideClass = "w-full max-w-[12.5rem] justify-self-center";
  const photoAt = (i: number, className: string, extra: { hero?: boolean; celebrateOnEnter?: boolean } = {}) => (
    <PhotoFrame
      photo={photos[i]}
      reduced={reduced}
      seed={i}
      className={className}
      onOpen={() => onOpen(i)}
      {...extra}
    />
  );

  return (
    <div className="mx-auto mt-6 max-w-2xl">
      {photoAt(0, "mx-auto block w-full max-w-[15rem] sm:max-w-[16.5rem]", { hero: true, celebrateOnEnter: true })}
      <StoryText text={messages[0]} from="up" reduced={reduced} className="mx-auto mt-7 max-w-md text-center" />

      <div className={rowClass}>
        {photoAt(1, sideClass)}
        <StoryText text={messages[1]} from="right" reduced={reduced} />
      </div>

      <div className={rowClass}>
        <StoryText text={messages[2]} from="left" reduced={reduced} />
        {photoAt(2, sideClass)}
      </div>

      <div className={rowClass}>
        {photoAt(3, sideClass)}
        <StoryText text={messages[3]} from="right" reduced={reduced} />
      </div>

      <StoryText
        text={messages[4]}
        from="up"
        tone={closing ? "body" : "closing"}
        reduced={reduced}
        className="mx-auto mt-12 max-w-md text-center"
      />
      <div className="mt-8 grid grid-cols-2 items-center gap-4 sm:gap-8">
        {photoAt(4, sideClass)}
        {photoAt(5, sideClass)}
      </div>

      {closing ? (
        <StoryText
          text={closing}
          from="up"
          reduced={reduced}
          tone="closing"
          className="mx-auto mt-7 max-w-md text-center"
        />
      ) : null}
    </div>
  );
}

/**
 * Cozy workshop: a large centered photo, a journal-style message, a slightly
 * smaller centered photo, then a closing line.
 */
function WorkshopFlow({
  photos,
  message,
  closing,
  onOpen,
  reduced,
}: {
  photos: Photo[];
  message: string;
  closing: string;
  onOpen: (index: number) => void;
  reduced: boolean;
}) {
  return (
    <div className="mx-auto mt-6 max-w-2xl">
      <PhotoFrame
        photo={photos[0]}
        reduced={reduced}
        seed={0}
        className="mx-auto block w-full max-w-[16rem] sm:max-w-[19rem]"
        onOpen={() => onOpen(0)}
        hero
        celebrateOnEnter
      />
      <StoryText text={message} from="up" reduced={reduced} className="mx-auto mt-8 max-w-md text-center" />

      <div className="mt-12 flex justify-center">
        <PhotoFrame
          photo={photos[1]}
          reduced={reduced}
          seed={1}
          className="w-full max-w-[13.5rem] sm:max-w-[15rem]"
          onOpen={() => onOpen(1)}
        />
      </div>

      {closing ? (
        <StoryText text={closing} from="up" tone="closing" reduced={reduced} className="mx-auto mt-12 max-w-md text-center" />
      ) : null}
    </div>
  );
}

/**
 * Soft summer diary: large opening photo, a handwritten-style note, a pair of
 * different sizes side by side, a larger photo, then a closing line.
 */
function SummerFlow({
  photos,
  message,
  closing,
  onOpen,
  reduced,
}: {
  photos: Photo[];
  message: string;
  closing: string;
  onOpen: (index: number) => void;
  reduced: boolean;
}) {
  const bigClass = "mx-auto block w-full max-w-[16rem] sm:max-w-[19rem]";
  const photo = (i: number, className: string, extra: { hero?: boolean; celebrateOnEnter?: boolean } = {}) => (
    <PhotoFrame
      photo={photos[i]}
      reduced={reduced}
      seed={i}
      className={className}
      onOpen={() => onOpen(i)}
      {...extra}
    />
  );

  return (
    <div className="mx-auto mt-6 max-w-2xl">
      {photo(0, bigClass, { hero: true, celebrateOnEnter: true })}
      <StoryText text={message} from="up" reduced={reduced} className="mx-auto mt-8 max-w-md text-center" />

      <div className="mt-12 grid grid-cols-[1fr_1.2fr] items-start gap-4 sm:gap-8">
        <div className="w-full max-w-[11rem] -rotate-1 justify-self-center sm:max-w-[12.5rem]">{photo(1, "w-full")}</div>
        <div className="mt-12 w-full max-w-[13.5rem] rotate-2 justify-self-center sm:max-w-[15rem]">
          {photo(2, "w-full")}
        </div>
      </div>

      <div className="mt-14">{photo(3, bigClass)}</div>

      {closing ? (
        <StoryText text={closing} from="up" tone="closing" reduced={reduced} className="mx-auto mt-12 max-w-md text-center" />
      ) : null}
    </div>
  );
}

/**
 * Four-photo flow: a larger centered photo, two side-by-side photos,
 * a short message centered below them, then a final centered photo with a closing line.
 */
function BrightFlow({
  photos,
  message,
  closing,
  onOpen,
  reduced,
}: {
  photos: Photo[];
  message: string;
  closing: string;
  onOpen: (index: number) => void;
  reduced: boolean;
}) {
  const sideClass = "w-full max-w-[12.5rem] justify-self-center";
  const heroClass = "mx-auto block w-full max-w-[15rem] sm:max-w-[16.5rem]";

  return (
    <div className="mx-auto mt-6 max-w-2xl">
      <PhotoFrame
        photo={photos[0]}
        reduced={reduced}
        seed={0}
        className={heroClass}
        onOpen={() => onOpen(0)}
        hero
        celebrateOnEnter
      />

      <div className="mt-12 grid grid-cols-2 items-center gap-4 sm:gap-10">
        <PhotoFrame photo={photos[1]} reduced={reduced} seed={1} className={sideClass} onOpen={() => onOpen(1)} />
        <PhotoFrame photo={photos[2]} reduced={reduced} seed={2} className={sideClass} onOpen={() => onOpen(2)} />
      </div>
      <StoryText
        text={message}
        from="up"
        tone={closing ? "body" : "closing"}
        reduced={reduced}
        className="mx-auto mt-8 max-w-md text-center"
      />

      <div className="mt-12">
        <PhotoFrame
          photo={photos[3]}
          reduced={reduced}
          seed={3}
          className={heroClass}
          onOpen={() => onOpen(3)}
          hero
          celebrateOnEnter
        />
      </div>
      {closing ? (
        <StoryText
          text={closing}
          from="up"
          reduced={reduced}
          tone="closing"
          className="mx-auto mt-7 max-w-md text-center"
        />
      ) : null}
    </div>
  );
}

/**
 * Twelve-photo "couple's diary" scrapbook: big hero + opening note, a tilted pair,
 * a big candid with a caption, a three-photo collage, a handwritten-style note,
 * another pair, a big rounded photo, a closing pair, and a closing line.
 */
function ScrapbookFlow({
  photos,
  messages,
  closing,
  onOpen,
  reduced,
}: {
  photos: Photo[];
  messages: string[];
  closing: string;
  onOpen: (index: number) => void;
  reduced: boolean;
}) {
  const [opening, caption, note] = messages;
  const bigClass = "mx-auto block w-full max-w-[16rem] sm:max-w-[19rem]";
  const pairClass = "mt-14 grid grid-cols-2 items-start gap-4 sm:gap-8";
  const tile = "w-full max-w-[12.5rem] justify-self-center";
  const photo = (i: number, className: string, extra: { hero?: boolean; celebrateOnEnter?: boolean } = {}) => (
    <PhotoFrame
      photo={photos[i]}
      reduced={reduced}
      seed={i}
      className={className}
      onOpen={() => onOpen(i)}
      {...extra}
    />
  );

  return (
    <div className="mx-auto mt-6 max-w-2xl">
      {photo(0, bigClass, { hero: true, celebrateOnEnter: true })}
      <StoryText text={opening} from="up" reduced={reduced} className="mx-auto mt-7 max-w-md text-center" />

      <div className={pairClass}>
        <div className={`${tile} -rotate-2`}>{photo(1, "w-full")}</div>
        <div className={`${tile} mt-8 rotate-2`}>{photo(2, "w-full")}</div>
      </div>

      <div className="mt-14">{photo(3, bigClass)}</div>
      <StoryText text={caption} from="up" reduced={reduced} className="mx-auto mt-6 max-w-md text-center" />

      <div className="mt-14 grid grid-cols-[1.35fr_1fr] items-center gap-4 sm:gap-8">
        <div className="w-full max-w-[16rem] -rotate-1 justify-self-center">{photo(4, "w-full")}</div>
        <div className="flex flex-col items-center gap-6">
          <div className="w-full max-w-[8.5rem] rotate-3 sm:max-w-[10rem]">{photo(5, "w-full")}</div>
          <div className="w-full max-w-[7.25rem] -rotate-2 sm:max-w-[8.5rem]">{photo(6, "w-full")}</div>
        </div>
      </div>

      <StoryText text={note} from="up" reduced={reduced} className="mx-auto mt-14 max-w-md text-center" />

      <div className="mt-12 grid grid-cols-2 items-start gap-4 sm:gap-8">
        <div className={`${tile} rotate-2`}>{photo(7, "w-full")}</div>
        <div className={`${tile} mt-8 -rotate-2`}>{photo(8, "w-full")}</div>
      </div>

      <div className="mt-14">{photo(9, `${bigClass} [&>button]:rounded-lg`)}</div>

      <div className={pairClass}>
        <div className={`${tile} -rotate-1`}>{photo(10, "w-full")}</div>
        <div className={`${tile} mt-10 rotate-2`}>{photo(11, "w-full")}</div>
      </div>

      {closing ? (
        <StoryText
          text={closing}
          from="up"
          tone="closing"
          reduced={reduced}
          className="mx-auto mt-12 max-w-md text-center"
        />
      ) : null}
    </div>
  );
}

function ChapterPhotos({
  photos,
  onOpen,
  reduced,
}: {
  photos: Photo[];
  onOpen: (index: number) => void;
  reduced: boolean;
}) {
  if (photos.length === 2) {
    return (
      <div className="mt-6 mx-auto grid max-w-[28rem] grid-cols-2 justify-items-center gap-4">
        {photos.map((photo, photoIndex) => (
          <PhotoFrame
            key={photo.src}
            photo={photo}
            reduced={reduced}
            seed={photoIndex}
            className="w-full max-w-[12.5rem]"
            onOpen={() => onOpen(photoIndex)}
            celebrateOnEnter={photoIndex === 0}
          />
        ))}
      </div>
    );
  }

  const [hero, ...rest] = photos;
  return (
    <div className="mt-6">
      <PhotoFrame
        photo={hero}
        reduced={reduced}
        seed={0}
        className="mx-auto block w-full max-w-[15rem] sm:max-w-[16.5rem]"
        onOpen={() => onOpen(0)}
        hero
        celebrateOnEnter
      />
      {rest.length > 0 && (
        <div className="mt-4 mx-auto grid max-w-[34rem] grid-cols-2 justify-items-center gap-4">
          {rest.map((photo, restIndex) => {
            const isLastOdd = rest.length % 2 === 1 && restIndex === rest.length - 1;
            return (
              <PhotoFrame
                key={photo.src}
                photo={photo}
                reduced={reduced}
                seed={restIndex + 1}
                className={`w-full max-w-[11.25rem] sm:max-w-[12.5rem] ${
                  isLastOdd ? "col-span-2 justify-self-center" : ""
                }`}
                onOpen={() => onOpen(restIndex + 1)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

function PhotoFrame({
  photo,
  onOpen,
  reduced,
  seed,
  className,
  hero = false,
  celebrateOnEnter = false,
}: {
  photo: Photo;
  onOpen: () => void;
  reduced: boolean;
  seed: number;
  className: string;
  hero?: boolean;
  celebrateOnEnter?: boolean;
}) {
  const fromLeft = seed % 2 === 0;
  const delay = hero ? 0 : Math.max(seed - 1, 0) * 0.1;

  return (
    <motion.div
      className={className}
      initial={
        reduced
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.55, y: 70, rotate: fromLeft ? -14 : 14, filter: "blur(6px)" }
      }
      whileInView={
        reduced
          ? { opacity: 1 }
          : { opacity: 1, scale: 1, y: 0, rotate: 0, filter: "blur(0px)" }
      }
      viewport={{ once: true, amount: 0.35 }}
      transition={
        reduced
          ? { duration: 0.5 }
          : {
              type: "spring",
              stiffness: 150,
              damping: 13,
              mass: 0.9,
              delay,
              filter: { duration: 0.5, delay },
            }
      }
      onViewportEnter={(entry) => {
        if (reduced) return;
        window.setTimeout(() => sfx.sparkle(seed), delay * 1000 + 120);
        if (!celebrateOnEnter || !entry) return;
        const rect = entry.boundingClientRect;
        confettiBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, { count: 46 });
      }}
    >
      <motion.button
        type="button"
        onClick={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const x = event.clientX || rect.left + rect.width / 2;
          const y = event.clientY || rect.top + rect.height / 2;
          sfx.pop();
          confettiBurst(x, y, { count: 34, spread: Math.PI * 1.4 });
          floatingHearts(x, y);
          onOpen();
        }}
        className={`${photoFrameClassName} block w-full`}
        animate={reduced ? undefined : floatingAnimation(seed)}
        transition={
          reduced
            ? undefined
            : {
                y: {
                  duration: 4.2 + (seed % 4) * 0.45,
                  repeat: Infinity,
                  repeatType: "mirror",
                  ease: "easeInOut",
                },
                rotate: {
                  duration: 5 + (seed % 5) * 0.4,
                  repeat: Infinity,
                  repeatType: "mirror",
                  ease: "easeInOut",
                },
              }
        }
        whileHover={{
          y: -6,
          rotate: seed % 2 === 0 ? -0.8 : 0.8,
          transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
        }}
        whileTap={{ scale: 0.97 }}
      >
        <img
          src={photo.src}
          alt={photo.alt}
          loading={hero ? undefined : "lazy"}
          decoding="async"
          className="aspect-[3/4] w-full object-cover"
        />
      </motion.button>
    </motion.div>
  );
}

/** Card is 3:4. Videos wider than that (e.g. a square clip) are cropped to fill the full card height. */
const FILM_CARD_RATIO = 3 / 4;

function FilmCard({ src, label }: { src: string; label: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [fillHeight, setFillHeight] = useState(false);

  const measureVideo = (video: HTMLVideoElement) => {
    const { videoWidth, videoHeight } = video;
    if (videoWidth && videoHeight) setFillHeight(videoWidth / videoHeight > FILM_CARD_RATIO + 0.02);
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.readyState >= 1) measureVideo(video);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) void video.play().catch(() => undefined);
        else video.pause();
      },
      { threshold: 0.45 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <div aria-label={label} className="w-[15rem] shrink-0 overflow-hidden rounded-2xl bg-black sm:w-[16rem]">
      <video
        ref={videoRef}
        src={src}
        muted
        playsInline
        loop
        preload="metadata"
        onLoadedMetadata={(event) => measureVideo(event.currentTarget)}
        className={`aspect-[3/4] w-full bg-black ${fillHeight ? "object-cover" : "object-contain"}`}
      />
    </div>
  );
}

const photoFrameClassName =
  "overflow-hidden border border-[#f7f0e8] bg-[#fffaf5] p-2 pb-9 shadow-[0_16px_34px_rgba(0,0,0,0.2),0_1px_0_rgba(255,255,255,0.96)_inset]";

const floatingAnimation = (seed: number) => ({
  y: [0, -6 - (seed % 3), 0],
  rotate: seed % 2 === 0 ? [-0.6, 0.4, -0.6] : [0.6, -0.4, 0.6],
});

function PhotoViewer({
  photos,
  index,
  onIndex,
  onClose,
}: {
  photos: Photo[];
  index: number;
  onIndex: (index: number) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") onIndex((index + 1) % photos.length);
      if (event.key === "ArrowLeft") onIndex((index - 1 + photos.length) % photos.length);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [index, onClose, onIndex, photos.length]);

  const photo = photos[index];

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/90 px-4"
      role="dialog"
      aria-modal="true"
      aria-label={photo.alt}
    >
      <button type="button" className="absolute inset-0" aria-label="Close photo" onClick={onClose} />
      <img src={photo.src} alt={photo.alt} className="relative z-10 max-h-[82dvh] max-w-full rounded-lg object-contain" />
      <button
        type="button"
        onClick={onClose}
        className="absolute top-[max(1rem,env(safe-area-inset-top))] right-4 z-20 rounded-full bg-cream/10 px-4 py-2 font-sans text-sm text-cream"
      >
        Close
      </button>
      {photos.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous photo"
            onClick={() => onIndex((index - 1 + photos.length) % photos.length)}
            className="absolute top-1/2 left-3 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-cream/10 text-cream"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next photo"
            onClick={() => onIndex((index + 1) % photos.length)}
            className="absolute top-1/2 right-3 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-cream/10 text-cream"
          >
            ›
          </button>
        </>
      )}
    </div>
  );
}

