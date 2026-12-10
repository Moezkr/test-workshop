"use client";
import { motion } from "framer-motion";

const links = ["Product", "Copilot", "Pricing", "Customers", "Docs"];

export default function Navbar() {
  return (
    <motion.div
      className="nav"
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.3 }}
    >
      <div className="container nav-inner">
        <div className="brand" onClick={() => (window.location.href = "/")}>
          <div className="brand-mark" /> LUMORA
        </div>
        {/* divs with onClick: not crawlable, not keyboard accessible */}
        <div className="nav-links">
          {links.map((l) => (
            <div key={l} onClick={() => (window.location.href = "/" + l.toLowerCase())}>{l}</div>
          ))}
        </div>
        <div className="nav-cta">
          <div className="btn btn-ghost" onClick={() => (window.location.href = "/login")}>Sign in</div>
          <div className="btn btn-primary" onClick={() => (window.location.href = "/signup")}>Launch app</div>
        </div>
      </div>
    </motion.div>
  );
}
