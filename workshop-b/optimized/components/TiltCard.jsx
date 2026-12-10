"use client";
// 3D tilt that follows the mouse via CSS variables (transform only, no re-renders).
import { useEffect, useRef } from "react";

export default function TiltCard({ className, children }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let raf = 0;
    const onMove = (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const tx = (e.clientY / window.innerHeight - 0.5) * 6;
        const ty = (e.clientX / window.innerWidth - 0.5) * -6;
        ref.current?.style.setProperty("--tilt-x", tx.toFixed(2) + "deg");
        ref.current?.style.setProperty("--tilt-y", ty.toFixed(2) + "deg");
        raf = 0;
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => { window.removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}
