"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useApp } from "../../../components/AppProvider";
import { dueLabel, pct } from "../../../lib/ui";

export default function ProjectPage() {
  const { id } = useParams();
  const { user, ready, api } = useApp();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [stale, setStale] = useState(false);
  const [filter, setFilter] = useState("all");
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("medium");
  const [due, setDue] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const r = await api(`/api/projects/${id}`);
    if (r.ok) { setData(r.data); setError(null); setStale(r.stale); }
    else setError(r.data?.error || "request failed");
  }, [api, id]);

  useEffect(() => {
    if (!user) return;
    load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [user, load]);

  async function add(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true); setMsg("");
    const r = await api(`/api/projects/${id}/tasks`, { method: "POST", body: { title, priority, due: due || undefined } });
    setBusy(false);
    if (r.ok) { setTitle(""); setDue(""); load(); } else setMsg(r.data?.error || "could not add the task");
  }
  async function toggle(t) { await api(`/api/tasks/${t._id}`, { method: "PATCH", body: { done: !t.done } }); load(); }
  async function remove(t) { await api(`/api/tasks/${t._id}`, { method: "DELETE" }); load(); }
  async function archive() {
    await api(`/api/projects/${id}`, { method: "PATCH", body: { status: data.project.status === "active" ? "archived" : "active" } });
    load();
  }
  async function deleteProject() {
    if (!confirm("Delete this project and all its tasks?")) return;
    const r = await api(`/api/projects/${id}`, { method: "DELETE" });
    if (r.ok) window.location.href = "/projects";
  }

  if (!ready) return <p className="sub">Loading…</p>;
  if (!user) return (<><h1>Project</h1><Link className="btn" href="/login">Log in</Link></>);
  if (error && !data) return <div className="banner">{error}. <Link href="/projects">Back to my projects</Link></div>;
  if (!data) return <p className="sub">Loading…</p>;

  const { project: p, tasks } = data;
  const shown = tasks.filter((t) => (filter === "open" ? !t.done : filter === "done" ? t.done : true));
  const real = { total: tasks.length, done: tasks.filter((t) => t.done).length };

  return (
    <div style={{ "--c": p.color }}>
      <p className="sub"><Link href="/projects">← Projects</Link></p>
      <div className="page-head">
        <div>
          <h1><span className="dot2" /> {p.name}</h1>
          <p className="sub">{p.description || "No description"}</p>
        </div>
        <div className="row-btns">
          <button className="ghost" onClick={archive}>{p.status === "active" ? "Archive" : "Unarchive"}</button>
          <button className="ghost" onClick={deleteProject}>Delete</button>
        </div>
      </div>

      {error && <div className="banner">{error}. Retrying…</div>}
      {stale && <div className="banner soft">Showing the last known version of this project while we reconnect.</div>}

      <div className="card progress">
        <div className="project-foot"><span>Progress</span><b>{pct(p)}%</b></div>
        <div className="bar big"><span style={{ width: `${pct(p)}%` }} /></div>
        <div className="muted small">The project says {p.doneCount} of {p.taskCount} tasks are done. The list below has {real.done} of {real.total}.</div>
      </div>

      <form className="card addtask" onSubmit={add}>
        <input placeholder="Add a task…" value={title} onChange={(e) => setTitle(e.target.value)} />
        <select value={priority} onChange={(e) => setPriority(e.target.value)}><option value="low">low</option><option value="medium">medium</option><option value="high">high</option></select>
        <input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
        <button disabled={busy}>{busy ? "Adding…" : "Add task"}</button>
      </form>

      <div className="toolbar">
        <div className="chips">{["all", "open", "done"].map((f) => <button key={f} className={`chip ${f === filter ? "on" : ""}`} onClick={() => setFilter(f)}>{f}</button>)}</div>
      </div>
      {msg && <div className="banner">{msg}</div>}

      <div className="tasks">
        {shown.map((t) => {
          const d = dueLabel(t.due);
          return (
            <div className={`task ${t.done ? "done" : ""}`} key={t._id}>
              <input type="checkbox" checked={t.done} onChange={() => toggle(t)} />
              <span className="grow">{t.title}</span>
              {d && !t.done && <small className={`due ${d.cls}`}>{d.text}</small>}
              <em className={`tag ${t.priority}`}>{t.priority}</em>
              <button className="ghost x" onClick={() => remove(t)}>✕</button>
            </div>
          );
        })}
        {!shown.length && <p className="sub">No tasks here yet.</p>}
      </div>
    </div>
  );
}
