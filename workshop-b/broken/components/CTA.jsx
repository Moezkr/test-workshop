"use client";
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

export default function CTA() {
  const email = useRef(null);
  // "Make people type their email to avoid typos" → blocks paste
  // (people using password managers or copy-paste can't sign up)
  useEffect(() => {
    const el = email.current;
    const block = (e) => e.preventDefault();
    el?.addEventListener("paste", block);
    return () => el?.removeEventListener("paste", block);
  }, []);

  return (
    <div className="section">
      <div className="container">
        <motion.div className="cta-box" initial={{ opacity: 0, scale: 0.7, rotate: 3 }} whileInView={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 1, type: "spring" }}>
          <div className="orb" />
          <div className="kicker">[ 04 ] Launch</div>
          <div className="h2 display" style={{ marginTop: 16 }}>Stop guessing.<br /><span className="accent">Start knowing.</span></div>
          <p>Get the launch briefing and 14 days of Lumora free. Join 4,000+ teams turning data into decisions.</p>
          <div className="newsletter">
            <input ref={email} placeholder="you@company.com" />
            <div className="btn btn-primary">Get access →</div>
          </div>
          <div className="cta-note">NO CREDIT CARD · CANCEL ANYTIME</div>
        </motion.div>
      </div>
    </div>
  );
}
