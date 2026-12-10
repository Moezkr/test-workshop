"use client";
// Scroll reveal for BELOW-THE-FOLD content only (never wrap the LCP element in this).
// Animates only transform + opacity (GPU-composited, no layout shift) and runs once.
import { m } from "framer-motion";

export default function Reveal({ as = "div", children, className, delay = 0, x = 0, scale = false, hover = false }) {
  const Tag = m[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, x, y: x ? 0 : 32, scale: scale ? 0.94 : 1 }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      whileHover={hover ? { scale: 1.02 } : undefined}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.6, delay, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </Tag>
  );
}
