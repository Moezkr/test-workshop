"use client";
import { motion } from "framer-motion";

const logos = [1, 2, 3, 4, 5, 6];

export default function Logos() {
  return (
    <div className="logos">
      <div className="logos-title">Trusted by 4,000+ product teams</div>
      <div className="marquee">
        <motion.div className="marquee-track" style={{ animation: "none" }} animate={{ x: ["0%", "-50%"] }} transition={{ duration: 32, repeat: Infinity, ease: "linear" }}>
          {[...logos, ...logos].map((i, k) => (
            <img key={k} src={`/logos/logo-${i}.svg`} />
          ))}
        </motion.div>
      </div>
    </div>
  );
}
