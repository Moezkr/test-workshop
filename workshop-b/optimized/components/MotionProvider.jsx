"use client";
// LazyMotion + `m` components ship ~15 KB of Framer Motion instead of the full ~35 KB+ `motion` bundle.
// reducedMotion="user" respects the OS "reduce motion" setting automatically.
import { LazyMotion, domAnimation, MotionConfig } from "framer-motion";

export default function MotionProvider({ children }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
