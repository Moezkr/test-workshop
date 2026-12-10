"use client";
// Prices are computed once at module load; the toggle just swaps text — instant INP.
import { useState } from "react";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const plans = [
  { tier: "Starter", monthly: 0, desc: "For side projects and early-stage startups.", features: ["1M events / month", "3 dashboards", "7-day history", "Community support"] },
  { tier: "Growth", monthly: 79, desc: "For teams that live in their metrics.", features: ["50M events / month", "Unlimited dashboards", "AI copilot", "Churn radar", "Priority support"], featured: true },
  { tier: "Enterprise", monthly: 399, desc: "For orgs with scale, security and compliance needs.", features: ["Unlimited events", "SSO & SCIM", "EU data residency", "Dedicated CSM"] },
].map((p) => ({ ...p, prices: { monthly: usd.format(p.monthly), yearly: usd.format(p.monthly * 0.8) } }));

function PlanBody({ p, period }) {
  return (
    <>
      <h3 className="tier">{p.tier}{p.featured && <span className="popular">Most popular</span>}</h3>
      <div className="price display">{p.prices[period]}<small> /mo</small></div>
      <p className="desc">{p.desc}</p>
      <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
      <a className={"btn " + (p.featured ? "btn-primary" : "btn-ghost")} href={`/signup?plan=${p.tier.toLowerCase()}`}>
        {p.monthly === 0 ? "Start free" : "Choose " + p.tier}
      </a>
    </>
  );
}

export default function Pricing() {
  const [yearly, setYearly] = useState(false);
  const period = yearly ? "yearly" : "monthly";

  return (
    <section className="section" id="pricing" aria-labelledby="pricing-title">
      <div className="container" style={{ textAlign: "center" }}>
        <div className="section-head">
          <div className="kicker">[ 03 ] Pricing</div>
          <h2 id="pricing-title">Pricing that <span className="accent">scales with you</span></h2>
        </div>
        <div className="billing-toggle" role="group" aria-label="Billing period">
          <button type="button" className={!yearly ? "active" : ""} aria-pressed={!yearly} onClick={() => setYearly(false)}>MONTHLY</button>
          <button type="button" className={yearly ? "active" : ""} aria-pressed={yearly} onClick={() => setYearly(true)}>
            YEARLY <span className="save">-20%</span>
          </button>
        </div>
        <div className="pricing-grid">
          {plans.map((p) =>
            p.featured ? (
              <article key={p.tier} className="plan featured holo"><div className="holo-inner"><PlanBody p={p} period={period} /></div></article>
            ) : (
              <article key={p.tier} className="plan basic"><PlanBody p={p} period={period} /></article>
            )
          )}
        </div>
      </div>
    </section>
  );
}
