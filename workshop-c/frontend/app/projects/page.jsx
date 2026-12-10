"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useApp } from "../../components/AppProvider";
import { COLORS, pct } from "../../lib/ui";

export default function Projects() {
  const { user, ready, api } = useApp();
  const [items, setItems] = useState(null);
  const [error, setError] = useState(null);
  const [stale, setStale] = useState(false);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("active");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", color: COLORS[0] });
  const [formError, setFormError] = useState("");

  const load = useCallback(async () => {
    const params = new URLSearchParams({ status });
    if (q) params.set("q", q);
    const r = await api(`/api/projects?${params}`);
    if (r.ok && Array.isArray(r.data)) { setItems(r.data); setError(null); setStale(r.stale); }
    else setError(r.data?.error || "request failed");
  }, [api, q, status]);

  useEffect(() => {
    if (!user) return;
    const t = setTimeout(load, 250);
    const poll = setInterval(load, 4000);
    return () => { clearTimeout(t); clearInterval(poll); };
  }, [user, load]);

  async function create(e) {
    e.preventDefault(); setFormError("");
    const r = await api("/api/projects", { method: "POST", body: form });
    if (!r.ok) return setFormError(r.data?.error || "could not create the project");
    setOpen(false); setForm({ name: "", description: "", color: COLORS[0] });
    window.location.href = `/projects/${r.data._id}`;
  }

  if (!ready) return <p className="sub">Loading…</p>;
  if (!user) return (<><h1>Projects</h1><p className="sub">Please log in to see your projects.</p><Link className="btn" href="/login">Log in</Link></>);

  const totals = (items || []).reduce((a, p) => ({ t: a.t + p.taskCount, d: a.d + p.doneCount }), { t: 0, d: 0 });

  return (
    <>
      <div className="page-head">
        <div><h1>My projects</h1><p className="sub">{items ? `${items.length} project(s) · ${totals.d} of ${totals.t} tasks done` : "Loading…"}</p></div>
        <button onClick={() => setOpen(true)}>+ New project</button>
      </div>

      {items && (
        <div className="row">
          <div className="card kpi"><div className="label">Projects</div><div className="value">{items.length}</div></div>
          <div className="card kpi"><div className="label">Tasks</div><div className="value">{totals.t}</div></div>
          <div className="card kpi"><div className="label">Done</div><div className="value">{totals.d}</div></div>
          <div className="card kpi"><div className="label">Open</div><div className="value">{totals.t - totals.d}</div></div>
        </div>
      )}

      <div className="toolbar">
        <input placeholder="Search projects…" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="chips">
          {["active", "archived"].map((s) => <button key={s} className={`chip ${s === status ? "on" : ""}`} onClick={() => setStatus(s)}>{s}</button>)}
        </div>
      </div>

      {error && <div className="banner">Something is wrong on our side: {error}. Retrying automatically…</div>}
      {stale && <div className="banner soft">Showing your last known data while we reconnect. It may be slightly out of date.</div>}
      {items && !items.length && <p className="sub">No project here yet. Click “New project” to create one.</p>}

      <div className="grid">
        {(items || []).map((p) => (
          <Link href={`/projects/${p._id}`} className="project" key={p._id} style={{ "--c": p.color }}>
            <div className="project-top"><span className="dot2" /> <b>{p.name}</b></div>
            <p className="muted desc">{p.description || "No description"}</p>
            <div className="bar"><span style={{ width: `${pct(p)}%` }} /></div>
            <div className="project-foot"><span>{p.doneCount} / {p.taskCount} tasks</span><b>{pct(p)}%</b></div>
          </Link>
        ))}
      </div>

      {open && (
        <div className="modal-bg" onClick={() => setOpen(false)}>
          <form className="card modal" onClick={(e) => e.stopPropagation()} onSubmit={create}>
            <h2>New project</h2>
            {formError && <div className="banner">{formError}</div>}
            <label>Name<input autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <label>Description<input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
            <div className="swatches">{COLORS.map((c) => <i key={c} className={c === form.color ? "on" : ""} style={{ background: c }} onClick={() => setForm({ ...form, color: c })} />)}</div>
            <div className="row-btns"><button type="button" className="ghost" onClick={() => setOpen(false)}>Cancel</button><button>Create project</button></div>
          </form>
        </div>
      )}
    </>
  );
}
