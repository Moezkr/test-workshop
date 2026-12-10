"use client";
// The final number is in the server HTML (good for SEO + no layout shift).
// When the card scrolls into view we animate the text node directly — zero React re-renders.
import { useEffect, useRef } from "react";

const format = (n, decimals, suffix) =>
  n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;

export default function CountUp({ to, decimals = 0, suffix = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / 1200);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = format(to * eased, decimals, suffix);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    // only animate if it starts off-screen (otherwise keep the final value: no flicker)
    const r = el.getBoundingClientRect();
    if (r.top > window.innerHeight) io.observe(el);
    return () => io.disconnect();
  }, [to, decimals, suffix]);

  return <span ref={ref} style={{ fontVariantNumeric: "tabular-nums" }}>{format(to, decimals, suffix)}</span>;
}
