// ✅ OPTIMIZED — Server Component. The full HTML (all text, links, images) is in the
// first response, so Google and Lighthouse see the content immediately.
// Only small interactive "islands" are client components.
import Image from "next/image";
import MotionProvider from "../components/MotionProvider";
import Reveal from "../components/Reveal";
import Particles from "../components/Particles";
import CursorGlow from "../components/CursorGlow";
import TiltCard from "../components/TiltCard";
import CountUp from "../components/CountUp";
import PromptInput from "../components/PromptInput";
import Pricing from "../components/Pricing";
import ChatBubble from "../components/ChatBubble";
import heroImg from "../public/img/hero-dashboard.webp";
import glowImg from "../public/img/feature-glow.webp";

const navLinks = [
  ["Product", "/product"],
  ["Copilot", "#features"],
  ["Pricing", "#pricing"],
  ["Customers", "/customers"],
  ["Docs", "/docs"],
];

const stats = [
  { value: 2.4, decimals: 1, suffix: "B", label: "events / day" },
  { value: 4000, decimals: 0, suffix: "+", label: "product teams" },
  { value: 38, decimals: 0, suffix: "%", label: "faster insights" },
  { value: 99.99, decimals: 2, suffix: "%", label: "uptime SLA" },
];

const quotes = [
  { text: "We replaced three tools with Lumora. Our PMs answer their own questions now, and our data team finally gets to do real work.", name: "Amira M.", role: "VP PRODUCT · KESTREL", img: "/img/avatar-1.webp" },
  { text: "Churn radar caught a cohort slipping away two weeks before renewal. That single insight paid for Lumora for the next five years.", name: "Kenji R.", role: "HEAD OF GROWTH · ORBIX", img: "/img/avatar-2.webp" },
  { text: "I asked 'why did signups drop on Tuesday' and it found a broken sign-in redirect in 20 seconds. Scary good.", name: "Sofia L.", role: "CTO · BRIGHTFOLD", img: "/img/avatar-3.webp" },
];

const logos = ["Kestrel", "Quillon", "Brightfold", "Orbix", "Pinecrest", "Vantara"];

const footerCols = {
  Product: [["Copilot", "#features"], ["Pricing", "#pricing"], ["Changelog", "/changelog"], ["Integrations", "/integrations"]],
  Company: [["About", "/about"], ["Careers", "/careers"], ["Blog", "/blog"], ["Press", "/press"]],
  Resources: [["Docs", "/docs"], ["API", "/api-docs"], ["Status", "/status"], ["Security", "/security"]],
};

// Structured data so Google understands what the product is
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Lumora",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  description: "The AI analyst for product teams: ask your product data anything in plain English.",
  offers: { "@type": "AggregateOffer", lowPrice: "0", highPrice: "399", priceCurrency: "USD" },
};

function LearnMore({ href, topic }) {
  // Visible text stays "Learn more", screen readers and Google get the full sentence
  return (
    <a className="more" href={href}>
      Learn more<span className="sr-only"> about {topic}</span>
    </a>
  );
}

export default function Home() {
  return (
    <MotionProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div style={{ position: "relative", overflow: "hidden" }}>
        <Particles />
        <div className="blob blob-1" aria-hidden="true" />
        <div className="blob blob-2" aria-hidden="true" />
        <div className="blob blob-3" aria-hidden="true" />
        <div className="noise" aria-hidden="true" />
        <CursorGlow />

        {/* Promo bar is in the server HTML from the start → its space is reserved, no shift */}
        <div className="promo">
          <span className="tag">v3.0</span> Autonomous AI analysts are live.
          <a href="/blog/lumora-3">Read the v3.0 launch post</a>
        </div>

        <header className="nav">
          <nav className="container nav-inner" aria-label="Main">
            <a href="/" className="brand">
              <span className="brand-mark" aria-hidden="true" /> LUMORA
            </a>
            <div className="nav-links">
              {navLinks.map(([label, href]) => <a key={label} href={href}>{label}</a>)}
            </div>
            <div className="nav-cta">
              <a className="btn btn-ghost" href="/login">Sign in</a>
              <a className="btn btn-primary" href="/signup">Launch app</a>
            </div>
          </nav>
        </header>

        <main>
          {/* ---------- HERO: LCP text + image are visible immediately ---------- */}
          <section className="hero" aria-labelledby="hero-title">
            <div className="orbits" aria-hidden="true"><div className="orbit orbit-1" /><div className="orbit orbit-2" /><div className="orbit orbit-3" /></div>
            <div className="horizon" aria-hidden="true" />
            <div className="grid-floor" aria-hidden="true"><div className="grid-plane" /></div>

            <div className="container hero-content">
              <div className="hero-top anim-fade">
                <div className="hud-pill"><span className="dot" aria-hidden="true" /> System online · <b>v3.0</b> · p95 112ms</div>
                <div className="trust">
                  {/* SVG badge: razor sharp on every screen, 516 bytes */}
                  <img src="/img/award-badge.svg" alt="Winner: #1 AI analytics tool 2026" width={64} height={64} />
                  <div>
                    <div className="stars" aria-label="5 out of 5 stars">★★★★★</div>
                    <p><b>#1 AI analytics tool 2026</b> · loved by 4,000+ product teams</p>
                  </div>
                </div>
              </div>

              <h1 id="hero-title" className="display anim-rise">
                Analytics that think
                <br />
                <span className="accent">faster than you do.</span>
              </h1>

              <p className="lead anim-rise d1">
                Lumora is an AI analyst that lives inside your product data. Ask anything in plain English,
                spot churn before it happens, and ship experiments that actually move revenue.
              </p>

              <form className="prompt anim-rise d2" action="/ask" role="search">
                <span className="spark" aria-hidden="true">✦</span>
                <label htmlFor="ask" className="sr-only">Ask Lumora a question about your data</label>
                <PromptInput />
                <button type="submit" className="btn btn-primary">Ask Lumora <span aria-hidden="true">⏎</span></button>
              </form>

              <div className="hero-ctas anim-rise d2">
                <a className="btn btn-ghost btn-lg" href="/signup">Start free trial →</a>
                <a className="btn btn-ghost btn-lg" href="/demo">▶ Watch the 2-min demo</a>
              </div>

              <div className="hero-visual anim-rise d3">
                <TiltCard className="tilt">
                  <div className="holo hero-shot">
                    <div className="holo-inner">
                      {/* next/image: AVIF/WebP, responsive srcset, width/height, preloaded (it's the LCP) */}
                      <Image
                        src={heroImg}
                        alt="Lumora dashboard: revenue, active users, conversion, churn radar and the AI copilot"
                        preload
                        sizes="(max-width: 1200px) 92vw, 1100px"
                        quality={80}
                      />
                    </div>
                  </div>
                  <div className="chip chip-1" aria-hidden="true"><div className="ico">↗</div><div><div className="k">Revenue</div><div className="v">+18.2%</div></div></div>
                  <div className="chip chip-2" aria-hidden="true"><div className="ico">◉</div><div><div className="k">Churn risk</div><div className="v">3 accounts</div></div></div>
                </TiltCard>
              </div>
            </div>
          </section>

          {/* ---------- LOGOS: CSS-only marquee (transform animation, no JS) ---------- */}
          <section className="logos" aria-labelledby="logos-title">
            <h2 id="logos-title" className="logos-title">Trusted by 4,000+ product teams</h2>
            <div className="marquee">
              <div className="marquee-track">
                {[...logos, ...logos].map((name, k) => (
                  <img key={k} src={`/logos/logo-${(k % 6) + 1}.svg`} alt={k < 6 ? name : ""} aria-hidden={k >= 6 ? "true" : undefined} width={120} height={30} loading="lazy" decoding="async" />
                ))}
              </div>
            </div>
          </section>

          <section className="stats" aria-label="Lumora in numbers">
            <div className="container stats-grid">
              {stats.map((s) => (
                <div key={s.label} className="stat">
                  <div className="num display"><CountUp to={s.value} decimals={s.decimals} suffix={s.suffix} /></div>
                  <div className="label">{s.label}</div>
                </div>
              ))}
            </div>
          </section>

          {/* ---------- FEATURES (bento) ---------- */}
          <section className="section" id="features" aria-labelledby="features-title">
            <div className="container">
              <Reveal className="section-head">
                <div className="kicker">[ 01 ] Features</div>
                <h2 id="features-title">An AI analyst that <span className="accent">never sleeps</span></h2>
                <p>One workspace for product, growth and data teams. No SQL required (but it&apos;s there if you want it).</p>
              </Reveal>

              <Reveal className="bento">
                <div className="card span-2">
                  <div className="icon" aria-hidden="true">✦</div>
                  <h3>Ask in plain English</h3>
                  <p>Type a question, get an answer with the chart, the query and the reason why.</p>
                  <LearnMore href="/features/copilot" topic="the AI copilot" />
                  <div className="viz copilot-viz">
                    <Image className="art" src={glowImg} alt="" sizes="(max-width: 900px) 92vw, 760px" />
                    <div className="chat">
                      <div className="bubble user">&gt; why did signups drop on tuesday?</div>
                      <div className="bubble ai">Signups fell <b>23%</b>: the Google sign-in redirect returned errors from 14:02 to 16:40.<span className="typing" aria-hidden="true"><i /><i /><i /></span></div>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div className="icon" aria-hidden="true">⚡</div>
                  <h3>Real-time funnels</h3>
                  <p>Watch every step update live as users move through it.</p>
                  <LearnMore href="/features/funnels" topic="real-time funnels" />
                  <div className="viz funnel" aria-hidden="true">
                    {[100, 72, 48, 31].map((w, k) => (
                      <div className="row" key={w}><div className="bar" style={{ width: w + "%", opacity: 1 - k * 0.15 }} />{w}%</div>
                    ))}
                  </div>
                </div>

                <div className="card">
                  <div className="icon" aria-hidden="true">◉</div>
                  <h3>Churn radar</h3>
                  <p>Predictive scores flag at-risk accounts weeks before they cancel.</p>
                  <LearnMore href="/features/churn" topic="churn radar" />
                  <div className="viz" aria-hidden="true">
                    <div className="radar">
                      <span className="blip" style={{ top: "30%", left: "62%" }} />
                      <span className="blip" style={{ top: "64%", left: "28%" }} />
                      <span className="blip" style={{ top: "48%", left: "78%" }} />
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div className="icon" aria-hidden="true">⌘</div>
                  <h3>Experiments built-in</h3>
                  <p>Launch A/B tests from any chart and get trustworthy results.</p>
                  <LearnMore href="/features/experiments" topic="built-in experiments" />
                  <div className="viz ab" aria-hidden="true">
                    <div>A · control <span style={{ float: "right" }}>4.1%</span><div className="track"><div className="fill" style={{ width: "41%", background: "#a855f7" }} /></div></div>
                    <div className="win">B · neon CTA <span style={{ float: "right" }}>6.8% ▲</span><div className="track"><div className="fill" style={{ width: "68%", background: "#34d399" }} /></div></div>
                  </div>
                </div>

                <div className="card">
                  <div className="icon" aria-hidden="true">⛨</div>
                  <h3>Privacy by design</h3>
                  <p>EU data residency, SOC 2 Type II and GDPR tooling out of the box.</p>
                  <LearnMore href="/features/privacy" topic="privacy and compliance" />
                  <div className="viz tags"><span className="on">SOC 2</span><span className="on">GDPR</span><span className="on">EU region</span><span>SSO</span></div>
                </div>

                <div className="card">
                  <div className="icon" aria-hidden="true">∞</div>
                  <h3>200+ integrations</h3>
                  <p>Connect your whole stack in minutes, no engineers needed.</p>
                  <LearnMore href="/integrations" topic="integrations" />
                  <div className="viz tags"><span>stripe</span><span>segment</span><span>hubspot</span><span>snowflake</span><span>slack</span><span>+195</span></div>
                </div>
              </Reveal>
            </div>
          </section>

          {/* ---------- TESTIMONIALS ---------- */}
          <section className="section" id="testimonials" aria-labelledby="quotes-title">
            <div className="container">
              <div className="section-head">
                <div className="kicker">[ 02 ] Field reports</div>
                <h2 id="quotes-title">Teams ship faster with <span className="accent">Lumora</span></h2>
              </div>
              <Reveal className="quotes">
                {quotes.map((q) => (
                  <figure key={q.name} className="quote">
                    <blockquote><div className="mark" aria-hidden="true">“</div><p>{q.text}</p></blockquote>
                    <figcaption className="who">
                      <Image src={q.img} alt={`Photo of ${q.name}`} width={46} height={46} />
                      <div><div className="name">{q.name}</div><div className="role">{q.role}</div></div>
                    </figcaption>
                  </figure>
                ))}
              </Reveal>
            </div>
          </section>

          <Pricing />

          {/* ---------- CTA ---------- */}
          <section className="section" aria-labelledby="cta-title">
            <div className="container">
              <Reveal className="cta-box" scale>
                <div className="orb" aria-hidden="true" />
                <div className="kicker">[ 04 ] Launch</div>
                <h2 id="cta-title" className="display" style={{ marginTop: 16 }}>Stop guessing.<br /><span className="accent">Start knowing.</span></h2>
                <p>Get the launch briefing and 14 days of Lumora free. Join 4,000+ teams turning data into decisions.</p>
                <form className="newsletter" action="/signup">
                  <label htmlFor="email" className="sr-only">Work email</label>
                  {/* type=email + autocomplete: autofill and paste just work */}
                  <input id="email" name="email" type="email" autoComplete="email" required placeholder="you@company.com" />
                  <button type="submit" className="btn btn-primary">Get access →</button>
                </form>
                <div className="cta-note">NO CREDIT CARD · CANCEL ANYTIME</div>
              </Reveal>
            </div>
          </section>
        </main>

        <footer className="footer">
          <div className="container">
            <div className="footer-grid">
              <div>
                <a href="/" className="brand"><span className="brand-mark" aria-hidden="true" /> LUMORA</a>
                <p className="about">The AI analyst for product teams. Built in Tunis &amp; Berlin.</p>
              </div>
              {Object.entries(footerCols).map(([title, links]) => (
                <nav key={title} aria-label={title}>
                  <div className="col-title">{title}</div>
                  <div className="links">{links.map(([label, href]) => <a key={label} href={href}>{label}</a>)}</div>
                </nav>
              ))}
            </div>
            <div className="wordmark" aria-hidden="true">LUMORA</div>
            <div className="footer-bottom">
              <span>© {new Date().getFullYear()} LUMORA INC.</span>
              <span className="ok">● ALL SYSTEMS OPERATIONAL</span>
            </div>
          </div>
        </footer>

        <ChatBubble />
      </div>
    </MotionProvider>
  );
}
