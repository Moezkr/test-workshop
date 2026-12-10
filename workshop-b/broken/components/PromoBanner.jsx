"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

// Appears 1.5s after load and pushes the whole page down (layout shift!)
export default function PromoBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShow(true), 1500);
    return () => clearTimeout(t);
  }, []);
  if (!show) return null;
  return (
    <motion.div
      className="promo"
      initial={{ height: 0, paddingTop: 0, paddingBottom: 0 }}
      animate={{ height: "auto", paddingTop: 10, paddingBottom: 10 }}
      transition={{ duration: 0.6 }}
    >
      <span className="tag">v3.0</span> Autonomous AI analysts are live.
      <span className="link" onClick={() => (window.location.href = "/blog/lumora-3")}>Read more →</span>
    </motion.div>
  );
}
