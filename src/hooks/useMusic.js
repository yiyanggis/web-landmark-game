import { useEffect, useState } from "react";
import { onReading } from "web-map-ui";
import loopUrl from "../assets/music/skyline-stroll.mp3";

const KEY = "landmark-map-music";
const VOLUME = 0.22, UNDER_VOICE = 0.07;
// The file has half a second to spare on each side of the loop.
const LOOP_START = 0.5, LOOP_LENGTH = 40;
const gestures = ["pointerup", "click", "keydown"];

function saved() {
  try { return localStorage.getItem(KEY) !== "off"; } catch { return true; }
}

/** Background music. It starts on the first tap or key press, because browsers block sound before that,
    gets quieter while a recording is read, and pauses while the page is hidden. */
export function useMusic() {
  const [enabled, setEnabled] = useState(saved);

  useEffect(() => {
    if (!enabled || !window.AudioContext) return;
    let ctx, volume, reading = false, closed = false;

    function start() {
      try { ctx = new AudioContext(); } catch { return; }
      volume = ctx.createGain();
      volume.gain.value = 0;
      volume.connect(ctx.destination);
      fetch(loopUrl)
        .then(response => response.arrayBuffer())
        .then(bytes => ctx.decodeAudioData(bytes))
        .then(buffer => {
          if (closed) return;
          const source = ctx.createBufferSource();
          Object.assign(source, { buffer, loop: true, loopStart: LOOP_START, loopEnd: LOOP_START + LOOP_LENGTH });
          source.connect(volume);
          source.start(0, LOOP_START);
          fade(1);
        })
        .catch(() => {});   // the game works without music
    }
    function fade(seconds) {
      volume?.gain.setTargetAtTime(reading ? UNDER_VOICE : VOLUME, ctx.currentTime, seconds / 3);
    }
    function wake() {
      if (!ctx) start();
      if (ctx?.state === "suspended" && !document.hidden) ctx.resume().catch(() => {});
    }
    function onVisibility() {
      if (!ctx) return;
      (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {});
    }

    if (navigator.userActivation?.hasBeenActive && !document.hidden) wake();
    gestures.forEach(name => window.addEventListener(name, wake, true));
    document.addEventListener("visibilitychange", onVisibility);
    const unsubscribe = onReading(value => {
      reading = value;
      fade(value ? 0.2 : 1);
    });
    return () => {
      closed = true;
      gestures.forEach(name => window.removeEventListener(name, wake, true));
      document.removeEventListener("visibilitychange", onVisibility);
      unsubscribe();
      ctx?.close().catch(() => {});
    };
  }, [enabled]);

  function toggle() {
    try { localStorage.setItem(KEY, enabled ? "off" : "on"); } catch { /* private browsing */ }
    setEnabled(!enabled);
  }
  return { enabled, toggle };
}
