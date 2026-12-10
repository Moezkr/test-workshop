"use client";
import { motion } from "framer-motion";

export default function LogoCloud() {
  return (
    <div className="logos">
      <div className="container">
        <h4>Trusted by 4,000+ product teams</h4>
        <div className="logo-row">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <motion.img
              key={i}
              src={`/logos/logo-${i}.svg`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
