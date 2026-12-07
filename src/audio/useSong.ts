import { useCallback, useEffect, useRef, useState } from "react";

const SONG_SRC = "/media/paninindigan.mp3";
const TARGET_VOLUME = 0.82;

export function useSong() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);

  const ensure = useCallback(() => {
    if (!audioRef.current) {
      const audio = new Audio(SONG_SRC);
      audio.loop = true;
      audio.preload = "auto";
      audio.volume = 0;
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  const fadeTo = useCallback((target: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (fadeRef.current !== null) cancelAnimationFrame(fadeRef.current);

    const step = () => {
      const diff = target - audio.volume;
      if (Math.abs(diff) < 0.02) {
        audio.volume = target;
        fadeRef.current = null;
        return;
      }
      audio.volume = Math.min(1, Math.max(0, audio.volume + diff * 0.08));
      fadeRef.current = requestAnimationFrame(step);
    };

    fadeRef.current = requestAnimationFrame(step);
  }, []);

  const preload = useCallback(() => {
    ensure().load();
  }, [ensure]);

  const start = useCallback(() => {
    const audio = ensure();
    setStarted(true);

    if (!audio.paused && audio.currentTime > 0) {
      setPlaying(true);
      fadeTo(TARGET_VOLUME);
      return;
    }

    audio.volume = 0;
    void audio
      .play()
      .then(() => {
        setPlaying(true);
        fadeTo(TARGET_VOLUME);
      })
      .catch(() => {
        setPlaying(false);
      });
  }, [ensure, fadeTo]);

  const toggle = useCallback(() => {
    const audio = ensure();
    if (audio.paused) {
      void audio.play().then(() => {
        setPlaying(true);
        setStarted(true);
        fadeTo(TARGET_VOLUME);
      });
      return;
    }
    if (fadeRef.current !== null) cancelAnimationFrame(fadeRef.current);
    audio.pause();
    setPlaying(false);
  }, [ensure, fadeTo]);

  useEffect(() => {
    return () => {
      if (fadeRef.current !== null) cancelAnimationFrame(fadeRef.current);
      audioRef.current?.pause();
    };
  }, []);

  return { preload, start, toggle, playing, started };
}
