"use client";
import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
const songs = {
  nocturne: [57, 64, 72, 71, 64, 60, 55, 62, 69, 67, 62, 59],
  dawn: [60, 67, 76, 74, 67, 72, 65, 69, 76, 79, 76, 69],
};
export default function Sound({ music }: { music: string }) {
  const [playing, set] = useState(false);
  const stop = useRef<() => void>();
  useEffect(() => {
    set(false);
    return () => stop.current?.();
  }, [music]);
  if (music !== "nocturne" && music !== "dawn") return null;
  function toggle() {
    if (playing) {
      stop.current?.();
      set(false);
      return;
    }
    const ctx = new AudioContext();
    const notes = songs[music as keyof typeof songs];
    let i = 0;
    function play() {
      const osc = ctx.createOscillator(),
        gain = ctx.createGain(),
        t = ctx.currentTime;
      osc.frequency.value =
        440 * Math.pow(2, (notes[i++ % notes.length] - 69) / 12);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.075, t + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 3);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(t + 3);
    }
    play();
    const timer = window.setInterval(play, music === "dawn" ? 510 : 720);
    stop.current = () => {
      clearInterval(timer);
      void ctx.close();
      stop.current = undefined;
    };
    set(true);
  }
  return (
    <button
      type="button"
      className="icon"
      aria-label={playing ? "Mute music" : "Play music"}
      aria-pressed={playing}
      onClick={toggle}
    >
      {playing ? <Volume2 size={19} /> : <VolumeX size={19} />}
    </button>
  );
}
