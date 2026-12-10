"use client";
import { motion } from "framer-motion";

const H = ({ children }) => <h5 className="h3">{children}</h5>; // h1 → h5: skips heading levels

export default function Features({ mouse }) {
  const card = (i, extra = {}) => ({
    initial: { opacity: 0, y: 100, rotate: -4, scale: 0.9 },
    whileInView: { opacity: 1, y: 0, rotate: 0, scale: 1 },
    whileHover: { scale: 1.03, boxShadow: "0 0 60px -10px rgba(34,211,238,.6)" },
    transition: { delay: i * 0.12, type: "spring", stiffness: 80 },
    style: { transform: `translateX(${(mouse.x - 700) / 200}px)` },
    ...extra,
  });

  return (
    <div className="section" id="features">
      <div className="container">
        <motion.div className="section-head" initial={{ opacity: 0, y: 80 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.9 }}>
          <div className="kicker">[ 01 ] Features</div>
          <h4 className="h2">An AI analyst that <span className="accent">never sleeps</span></h4>
          <p>One workspace for product, growth and data teams. No SQL required (but it's there if you want it).</p>
        </motion.div>

        <div className="bento">
          <motion.div className="card span-2" {...card(0)}>
            <div className="icon">✦</div>
            <H>Ask in plain English</H>
            <p>Type a question, get an answer with the chart, the query and the reason why.</p>
            <a className="more" href="/features/1">Learn more</a>
            <div className="viz copilot-viz">
              {/* 1800×1200 image squashed into 240px height = stretched */}
              <img className="art" src="/img/feature-glow.png" style={{ height: 240 }} />
              <div className="chat">
                <div className="bubble user">&gt; why did signups drop on tuesday?</div>
                <div className="bubble ai">Signups fell <b>23%</b>: the Google sign-in redirect returned errors from 14:02 to 16:40.<span className="typing"><i /><i /><i /></span></div>
              </div>
            </div>
          </motion.div>

          <motion.div className="card" {...card(1)}>
            <div className="icon">⚡</div>
            <H>Real-time funnels</H>
            <p>Watch every step update live as users move through it.</p>
            <a className="more" href="/features/2">Learn more</a>
            <div className="viz funnel">
              {[100, 72, 48, 31].map((w, k) => (
                <div className="row" key={w}><div className="bar" style={{ width: w + "%", opacity: 1 - k * 0.15 }} />{w}%</div>
              ))}
            </div>
          </motion.div>

          <motion.div className="card" {...card(2)}>
            <div className="icon">◉</div>
            <H>Churn radar</H>
            <p>Predictive scores flag at-risk accounts weeks before they cancel.</p>
            <a className="more" href="/features/3">Learn more</a>
            <div className="viz">
              <div className="radar">
                <span className="blip" style={{ top: "30%", left: "62%" }} />
                <span className="blip" style={{ top: "64%", left: "28%" }} />
                <span className="blip" style={{ top: "48%", left: "78%" }} />
              </div>
            </div>
          </motion.div>

          <motion.div className="card" {...card(3)}>
            <div className="icon">⌘</div>
            <H>Experiments built-in</H>
            <p>Launch A/B tests from any chart and get trustworthy results.</p>
            <a className="more" href="/features/4">Learn more</a>
            <div className="viz ab">
              <div>A · control <span style={{ float: "right" }}>4.1%</span><div className="track"><div className="fill" style={{ width: "41%", background: "#a855f7" }} /></div></div>
              <div className="win">B · neon CTA <span style={{ float: "right" }}>6.8% ▲</span><div className="track"><div className="fill" style={{ width: "68%", background: "#34d399" }} /></div></div>
            </div>
          </motion.div>

          <motion.div className="card" {...card(4)}>
            <div className="icon">⛨</div>
            <H>Privacy by design</H>
            <p>EU data residency, SOC 2 Type II and GDPR tooling out of the box.</p>
            <a className="more" href="/features/5">Learn more</a>
            <div className="viz tags"><span className="on">SOC 2</span><span className="on">GDPR</span><span className="on">EU region</span><span>SSO</span></div>
          </motion.div>

          <motion.div className="card" {...card(5)}>
            <div className="icon">∞</div>
            <H>200+ integrations</H>
            <p>Connect your whole stack in minutes, no engineers needed.</p>
            <a className="more" href="/features/6">Learn more</a>
            <div className="viz tags"><span>stripe</span><span>segment</span><span>hubspot</span><span>snowflake</span><span>slack</span><span>+195</span></div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
