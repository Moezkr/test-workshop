"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useApp } from "../components/AppProvider";
import { Reveal, CountUp } from "../components/Reveal";

const I = {
  folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />,
  check: <><circle cx="12" cy="12" r="9" /><path d="M8 12.5l3 3 5-6" /></>,
  chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" /><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.3c2.2.6 3.5 2.4 3.5 5.7" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
};
const Icon = ({ name }) => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{I[name]}</svg>
);

const FEATURES = [
  ["folder", "Projects in one place", "One dashboard for every goal, each with its own color, owner and progress."],
  ["check", "Task lists that stay simple", "Add a task in seconds, set a priority and a due date, tick it off when done."],
  ["chart", "Progress at a glance", "Live progress bars on every project, so nobody has to ask for a status update."],
  ["bolt", "Starter backlogs", "Kick off a new project with a ready-made list of tasks in a single click."],
  ["clock", "Never miss a deadline", "Due dates turn amber, then red, so what needs attention is always obvious."],
  ["users", "Built for teams", "Everyone sees the same board, updated in real time, on any screen."],
];
const STEPS = [["Create a project", "Name it, pick a color, and you are ready to go."], ["Add your tasks", "Type them in with a due date and a priority."], ["Ship it", "Tick tasks off and watch the progress bar fill up."]];
const QUOTES = [
  ["Amira K.", "Product manager", "We dropped three spreadsheets the week we moved to FlowBoard."],
  ["Youssef B.", "Developer", "Fast, simple, and the progress bars keep the whole team honest."],
  ["Lina T.", "Designer", "I finally know what is due this week without opening a chat."],
];
const TEAMS = ["Northwind", "Lumora", "Brightpath", "Kestrel Labs", "Oakline", "Meridian", "Parallax", "Tidewater"];
const WORDS = ["tasks", "goals", "sprints", "launches"];
const DEMO_TASKS = ["Audit the current website", "Design the homepage", "Build the pricing page", "Write the new copy", "Launch day checklist"];

function RotatingWord() {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % WORDS.length), 2200); return () => clearInterval(t); }, []);
  return <span key={i} className="rotor grad">{WORDS[i]}</span>;
}

function LiveBoard() {
  const [done, setDone] = useState(1);
  useEffect(() => {
    const t = setInterval(() => setDone((d) => (d >= DEMO_TASKS.length ? 1 : d + 1)), 1500);
    return () => clearInterval(t);
  }, []);
  const pct = Math.round((done / DEMO_TASKS.length) * 100);
  return (
    <div className="board">
      <div className="board-head"><span className="board-dot" /><b>Website redesign</b><em>{pct}%</em></div>
      <div className="bar big"><span style={{ width: `${pct}%`, background: "var(--accent)" }} /></div>
      {DEMO_TASKS.map((t, i) => (
        <div key={t} className={`board-task ${i < done ? "is-done" : ""}`}>
          <span className="box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
          <span className="grow">{t}</span>
          <em className={`tag ${i % 3 === 0 ? "high" : i % 3 === 1 ? "medium" : "low"}`}>{i % 3 === 0 ? "high" : i % 3 === 1 ? "medium" : "low"}</em>
        </div>
      ))}
      <div className="float-chip chip-a"><i className="live" /> {done} of {DEMO_TASKS.length} done</div>
      <div className="float-chip chip-b"><span className="faces"><i /><i /><i /></span> 3 teammates online</div>
    </div>
  );
}

export default function Home() {
  const { api, user } = useApp();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let alive = true;
    const load = async () => { const r = await api("/api/stats"); if (alive) setStats(r.ok ? r.data : null); };
    load();
    const t = setInterval(load, 5000);
    return () => { alive = false; clearInterval(t); };
  }, [api]);

  return (
    <div className="landing">
      <div className="blobs" aria-hidden="true"><i className="blob b1" /><i className="blob b2" /><i className="blob b3" /></div>

      <section className="hero">
        <div>
          <span className="pill"><i className="live" /> Free for small teams</span>
          <h1>Plan projects.<br />Finish <RotatingWord />.</h1>
          <p className="lead">FlowBoard keeps your projects and their task lists in one clean place, so your team always knows what to do next.</p>
          <div className="cta">
            <Link className="btn big" href={user ? "/projects" : "/register"}>{user ? "Open my projects" : "Create a free account"}</Link>
            {!user && <Link className="btn big ghost" href="/login">Try the demo</Link>}
          </div>
          <div className="hero-note">No credit card. The demo account is ready to use.</div>
        </div>
        <LiveBoard />
      </section>

      <Reveal>
        <div className="marquee-label">Teams that plan with FlowBoard</div>
        <div className="marquee"><div className="marquee-track">{[...TEAMS, ...TEAMS].map((t, i) => <span key={i}>{t}</span>)}</div></div>
      </Reveal>

      <Reveal>
        <section className="strip">
          <div><b><CountUp to={stats ? stats.projects : undefined} /></b><span>projects</span></div>
          <div><b><CountUp to={stats ? stats.tasks : undefined} /></b><span>tasks tracked</span></div>
          <div><b><CountUp to={stats ? stats.users : undefined} /></b><span>people</span></div>
          <div><b><CountUp to={99.9} decimals={1} suffix="%" /></b><span>uptime goal</span></div>
        </section>
      </Reveal>

      <Reveal><h2 className="section-title">Everything you need to get things done</h2></Reveal>
      <div className="features">
        {FEATURES.map(([ic, t, d], i) => (
          <Reveal key={t} delay={i * 70}><div className="card feature"><div className="ico"><Icon name={ic} /></div><h3>{t}</h3><p>{d}</p></div></Reveal>
        ))}
      </div>

      <Reveal><h2 className="section-title">How it works</h2></Reveal>
      <div className="steps">
        {STEPS.map(([t, d], i) => (
          <Reveal key={t} delay={i * 120}><div className="card"><div className="step">{i + 1}</div><h3>{t}</h3><p className="muted">{d}</p></div></Reveal>
        ))}
      </div>

      <Reveal><h2 className="section-title">What teams say</h2></Reveal>
      <div className="features three">
        {QUOTES.map(([n, r, q], i) => (
          <Reveal key={n} delay={i * 100}>
            <div className="card quote"><div className="stars">{"★".repeat(5)}</div><p>"{q}"</p>
              <div className="who2"><div className="avatar">{n[0]}</div><div><b>{n}</b><div className="muted small">{r}</div></div></div></div>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <section className="banner-cta">
          <h2>Ready to get organized?</h2>
          <p>Create your first project in under a minute.</p>
          <Link className="btn big" href={user ? "/projects" : "/register"}>Get started</Link>
        </section>
      </Reveal>
    </div>
  );
}
