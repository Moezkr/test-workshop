"use client";
// Same typewriter effect, but it writes the placeholder attribute directly:
// no React state → no re-renders. Starts after the page is idle.
import { useEffect, useRef } from "react";

const prompts = ["Why did churn spike in March?", "Which experiment moved revenue?", "Who is about to cancel?"];

export default function PromptInput() {
  const ref = useRef(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let p = 0, i = 0, dir = 1, timer;
    const tick = () => {
      const full = prompts[p];
      i += dir;
      if (i > full.length + 15) dir = -1;
      if (i < 0) { dir = 1; i = 0; p = (p + 1) % prompts.length; }
      if (ref.current) ref.current.placeholder = full.slice(0, Math.max(0, Math.min(i, full.length))) + "▍";
      timer = setTimeout(tick, 60);
    };
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1500));
    const id = idle(tick, { timeout: 3000 });
    return () => { clearTimeout(timer); (window.cancelIdleCallback || clearTimeout)(id); };
  }, []);

  return (
    <input
      ref={ref}
      id="ask"
      name="q"
      type="search"
      autoComplete="off"
      placeholder="Why did churn spike in March?▍"
    />
  );
}
