"use client";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import _ from "lodash";

const headline = "Analytics that think";
const headline2 = "faster than you do.";
const prompts = ["Why did churn spike in March?", "Which experiment moved revenue?", "Who is about to cancel?"];

// "Live" metrics: generates and sorts 400k points on the main thread during render
function useLiveMetrics() {
  return useMemo(() => {
    const points = _.times(400000, (i) => ({ t: i, v: Math.sin(i / 50) * 100 + Math.random() * 40 }));
    const sorted = _.sortBy(points, "v");
    const p95 = sorted[Math.floor(sorted.length * 0.95)].v;
    return { p95: p95.toFixed(0) };
  }, []);
}

// Typewriter placeholder: a React state update every 60ms, forever
function useTypewriter() {
  const [text, setText] = useState("");
  useEffect(() => {
    let p = 0, i = 0, dir = 1;
    const id = setInterval(() => {
      const full = prompts[p];
      i += dir;
      if (i > full.length + 15) dir = -1;
      if (i < 0) { dir = 1; i = 0; p = (p + 1) % prompts.length; }
      setText(full.slice(0, Math.max(0, Math.min(i, full.length))));
    }, 60);
    return () => clearInterval(id);
  }, []);
  return text;
}

export default function Hero({ mouse }) {
  const metrics = useLiveMetrics();
  const typed = useTypewriter();
  const tiltX = (mouse.y / 900 - 0.5) * 6;
  const tiltY = (mouse.x / 1400 - 0.5) * -6;

  return (
    <div className="hero">
      <div className="orbits"><div className="orbit orbit-1" /><div className="orbit orbit-2" /><div className="orbit orbit-3" /></div>
      <div className="horizon" />
      <div className="grid-floor"><div className="grid-plane" /></div>

      <div className="container hero-content">
        <div className="hero-top">
          <motion.div className="hud-pill" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6, duration: 0.6 }}>
            <span className="dot" /> System online · <b>v3.0</b> · p95 {metrics.p95}ms
          </motion.div>
          <div className="trust">
            {/* tiny 40×40 PNG shown at 64px (128px of pixels on a retina screen) = blurry */}
            <img src="/img/award-badge.png" />
            <div>
              <div className="stars">★★★★★</div>
              <p><b>#1 AI analytics tool 2026</b> · loved by 4,000+ product teams</p>
            </div>
          </div>
        </div>

        {/* LCP text is invisible (opacity 0) until a 1-2s letter-by-letter animation finishes */}
        <h1 className="display">
          {headline.split("").map((c, i) => (
            <motion.span
              key={i}
              style={{ display: "inline-block", whiteSpace: "pre" }}
              initial={{ opacity: 0, y: 60, filter: "blur(12px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 0.9 + i * 0.045, duration: 0.6 }}
            >
              {c}
            </motion.span>
          ))}
          <br />
          <motion.span className="accent" style={{ display: "inline-block" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2, duration: 0.8 }}>
            {headline2}
          </motion.span>
        </h1>

        <motion.p className="lead" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.3, duration: 0.8 }}>
          Lumora is an AI analyst that lives inside your product data. Ask anything in plain English,
          spot churn before it happens, and ship experiments that actually move revenue.
        </motion.p>

        {/* input with NO label (screen readers just say "edit text") */}
        <motion.div className="prompt" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.5, duration: 0.8 }}>
          <span className="spark">✦</span>
          <input placeholder={typed + "▍"} />
          <div className="btn btn-primary">Ask Lumora <span>⏎</span></div>
        </motion.div>

        <motion.div className="hero-ctas" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.7, duration: 0.8 }}>
          <div className="btn btn-ghost btn-lg">Start free trial →</div>
          <div className="btn btn-ghost btn-lg">▶ Watch the 2-min demo</div>
        </motion.div>

        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, scale: 0.85, rotateX: 25 }}
          animate={{ opacity: 1, scale: 1, rotateX: tiltX, rotateY: tiltY }}
          transition={{ delay: 2.8, duration: 1.2 }}
          style={{ perspective: 1200 }}
        >
          <div className="holo hero-shot">
            <div className="holo-inner">
              {/* 4.8 MB PNG, lazy-loaded, no width/height, no alt */}
              <img src="/img/hero-dashboard.png" loading="lazy" />
            </div>
          </div>
          <div className="chip chip-1"><div className="ico">↗</div><div><div className="k">Revenue</div><div className="v">+18.2%</div></div></div>
          <div className="chip chip-2"><div className="ico">◉</div><div><div className="k">Churn risk</div><div className="v">3 accounts</div></div></div>
        </motion.div>
      </div>
    </div>
  );
}
