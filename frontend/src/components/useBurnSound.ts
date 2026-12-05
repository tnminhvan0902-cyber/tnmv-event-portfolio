import { useCallback, useEffect, useRef, useState } from "react";

/** A short paper crackle, synthesized locally. No network/audio asset or loop. */
export function useBurnSound() {
  const context = useRef<AudioContext | null>(null);
  const source = useRef<AudioBufferSourceNode | null>(null);
  const buffer = useRef<AudioBuffer | null>(null);
  const [enabled, setEnabled] = useState(true);
  const [ready, setReady] = useState(false);
  const disposed = useRef(false);

  const stop = useCallback(() => {
    source.current?.stop();
    source.current = null;
  }, []);

  const unlock = useCallback(async () => {
    try {
      if (!window.AudioContext || disposed.current) return;
      context.current ??= new AudioContext();
      await context.current.resume();
      if (!disposed.current) setReady(context.current.state === "running");
    } catch {
      // Browser policy may require the explicit sound button.
    }
  }, []);

  useEffect(() => {
    disposed.current = false;
    return () => {
      disposed.current = true;
      stop();
      void context.current?.close().catch(() => undefined);
      context.current = null;
      buffer.current = null;
    };
  }, [stop]);

  useEffect(() => {
    if (!enabled || ready) return;
    // Unlock on a real click/key; never create autoplay audio on page load.
    const activate = (event: Event) => {
      if ((event.target as Element).closest?.(".event-sound-toggle")) return;
      void unlock();
    };
    window.addEventListener("pointerdown", activate, { once: true });
    window.addEventListener("keydown", activate, { once: true });
    return () => {
      window.removeEventListener("pointerdown", activate);
      window.removeEventListener("keydown", activate);
    };
  }, [enabled, ready, unlock]);

  const play = useCallback(() => {
    const audio = context.current;
    if (!enabled || !audio || audio.state !== "running") return;
    stop();
    if (!buffer.current) {
      const noise = audio.createBuffer(1, Math.ceil(audio.sampleRate * 0.95), audio.sampleRate);
      const samples = noise.getChannelData(0);
      let brown = 0;
      for (let i = 0; i < samples.length; i++) {
        const white = Math.random() * 2 - 1;
        brown = (brown + white * 0.035) / 1.035;
        const grain = Math.random() > 0.998 ? white * 0.6 : 0;
        samples[i] = brown * 2.7 + white * 0.08 + grain;
      }
      buffer.current = noise;
    }
    const noise = audio.createBufferSource();
    noise.buffer = buffer.current;
    const filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(4600, audio.currentTime);
    filter.frequency.exponentialRampToValueAtTime(900, audio.currentTime + 0.9);
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0, audio.currentTime);
    gain.gain.linearRampToValueAtTime(0.24, audio.currentTime + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.94);
    noise.connect(filter).connect(gain).connect(audio.destination);
    source.current = noise;
    noise.onended = () => {
      noise.disconnect();
      filter.disconnect();
      gain.disconnect();
      if (source.current === noise) source.current = null;
    };
    noise.start();
  }, [enabled, stop]);

  const toggle = () => {
    if (enabled && ready) {
      setEnabled(false);
      stop();
    } else {
      setEnabled(true);
      void unlock();
    }
  };

  return { play, stop, toggle, audible: enabled && ready };
}
