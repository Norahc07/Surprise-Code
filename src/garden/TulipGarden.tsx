import { useEffect, useRef } from "react";
import { createGarden, type GardenHandle } from "./createGarden";

type TulipGardenProps = {
  paused: boolean;
  reducedMotion: boolean;
  startBloomed: boolean;
  forceBloom: boolean;
  onReady: () => void;
  onFirstPointer: () => void;
};

export function TulipGarden({
  paused,
  reducedMotion,
  startBloomed,
  forceBloom,
  onReady,
  onFirstPointer,
}: TulipGardenProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<GardenHandle | null>(null);
  const onReadyRef = useRef(onReady);
  const onFirstPointerRef = useRef(onFirstPointer);
  const pausedRef = useRef(paused);
  const forceBloomRef = useRef(forceBloom);
  const bloomedOnMount = useRef(startBloomed);

  onReadyRef.current = onReady;
  onFirstPointerRef.current = onFirstPointer;
  pausedRef.current = paused;
  forceBloomRef.current = forceBloom;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let dead = false;
    let handle: GardenHandle | null = null;

    createGarden(host, {
      reducedMotion,
      startBloomed: bloomedOnMount.current,
      onReady: () => onReadyRef.current(),
      onFirstPointer: () => onFirstPointerRef.current(),
    })
      .then((next) => {
        if (dead) {
          next.destroy();
          return;
        }
        handle = next;
        handleRef.current = next;
        next.setPaused(pausedRef.current);
        if (forceBloomRef.current) next.bloomAll();
      })
      .catch((error: unknown) => {
        console.error(error);
      });

    return () => {
      dead = true;
      handle?.destroy();
      handleRef.current = null;
    };
  }, [reducedMotion]);

  useEffect(() => {
    handleRef.current?.setPaused(paused);
  }, [paused]);

  useEffect(() => {
    if (forceBloom) handleRef.current?.bloomAll();
  }, [forceBloom]);

  return <div ref={hostRef} className="absolute inset-0" />;
}
