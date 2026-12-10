"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import _ from "lodash";

const plans = [
  { tier: "Starter", monthly: 0, desc: "For side projects and early-stage startups.", features: ["1M events / month", "3 dashboards", "7-day history", "Community support"] },
  { tier: "Growth", monthly: 79, desc: "For teams that live in their metrics.", features: ["50M events / month", "Unlimited dashboards", "AI copilot", "Churn radar", "Priority support"], featured: true },
  { tier: "Enterprise", monthly: 399, desc: "For orgs with scale, security and compliance needs.", features: ["Unlimited events", "SSO & SCIM", "EU data residency", "Dedicated CSM"] },
];

// "Recalculate localized prices with taxes for every country" on each click (~350ms of blocking work)
function computePrices(yearly) {
  const t = performance.now();
  let result = [];
  while (performance.now() - t < 350) {
    result = plans.map((p) => {
      const base = yearly ? p.monthly * 0.8 : p.monthly;
      const variants = _.range(0, 200).map((c) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(base * (1 + c / 1000)));
      return { ...p, price: variants[0] };
    });
  }
  return result;
}

function PlanBody({ p }) {
  return (
    <>
      <div className="tier">{p.tier}{p.featured && <span className="popular">Most popular</span>}</div>
      <div className="price display">{p.price}<small> /mo</small></div>
      <div className="desc">{p.desc}</div>
      <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
      <div className={"btn " + (p.featured ? "btn-primary" : "btn-ghost")}>{p.monthly === 0 ? "Start free" : "Choose " + p.tier}</div>
    </>
  );
}

export default function Pricing() {
  const [yearly, setYearly] = useState(false);
  const [priced, setPriced] = useState(() => computePrices(false));
  const toggle = (y) => { setYearly(y); setPriced(computePrices(y)); };

  return (
    <div className="section" id="pricing">
      <div className="container" style={{ textAlign: "center" }}>
        <div className="section-head">
          <div className="kicker">[ 03 ] Pricing</div>
          <h4 className="h2">Pricing that <span className="accent">scales with you</span></h4>
        </div>
        <div className="billing-toggle">
          <div className={!yearly ? "active" : ""} onClick={() => toggle(false)}>MONTHLY</div>
          <div className={yearly ? "active" : ""} onClick={() => toggle(true)}>YEARLY <span className="save">-20%</span></div>
        </div>
        <div className="pricing-grid">
          <AnimatePresence mode="popLayout">
            {priced.map((p, i) => (
              <motion.div
                layout
                key={p.tier + yearly}
                className={"plan " + (p.featured ? "featured holo" : "basic")}
                initial={{ opacity: 0, y: 60, rotateY: 90 }}
                animate={{ opacity: 1, y: 0, rotateY: 0 }}
                exit={{ opacity: 0, rotateY: -90 }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
              >
                {p.featured ? <div className="holo-inner"><PlanBody p={p} /></div> : <PlanBody p={p} />}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
