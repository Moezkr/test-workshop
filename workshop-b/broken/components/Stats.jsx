"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import _ from "lodash";

const stats = [
  { value: 2400000000, label: "events / day", fmt: (n) => (n / 1e9).toFixed(1) + "B" },
  { value: 4000, label: "product teams", fmt: (n) => Math.round(n).toLocaleString() + "+" },
  { value: 38, label: "faster insights", fmt: (n) => Math.round(n) + "%" },
  { value: 99.99, label: "uptime SLA", fmt: (n) => n.toFixed(2) + "%" },
];

// Counter that updates React state every 16ms for 3 seconds
function Counter({ to, fmt }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => {
      const p = Math.min(1, (Date.now() - start) / 3000);
      setN(_.round(to * p, 2));
      if (p === 1) clearInterval(id);
    }, 16);
    return () => clearInterval(id);
  }, [to]);
  return <>{fmt(n)}</>;
}

export default function Stats() {
  return (
    <div className="stats">
      <div className="container stats-grid">
        {stats.map((s, i) => (
          // animating height = layout shift on everything below
          <motion.div
            key={s.label}
            className="stat"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            transition={{ delay: 1.2 + i * 0.15, duration: 0.7 }}
          >
            <div className="num display"><Counter to={s.value} fmt={s.fmt} /></div>
            <div className="label">{s.label}</div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
