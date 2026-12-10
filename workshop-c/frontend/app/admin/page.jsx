"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useApp } from "../../components/AppProvider";

export default function Admin() {
  const { user, ready, api } = useApp();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user?.role !== "admin") return;
    let alive = true;
    const load = async () => {
      const r = await api("/api/admin/stats");
      if (!alive) return;
      if (r.ok) { setData(r.data); setError(null); } else setError(r.data?.error || "request failed");
    };
    load();
    const t = setInterval(load, 4000);
    return () => { alive = false; clearInterval(t); };
  }, [user, api]);

  if (!ready) return <p className="sub">Loading…</p>;
  if (user?.role !== "admin") return (<><h1>Admin</h1><p className="sub">This page is for administrators. <Link href="/login">Log in as admin</Link> (admin@flowboard.test / admin123)</p></>);
  return (
    <>
      <h1>Admin overview</h1>
      <p className="sub">Numbers for the whole workspace.</p>
      {error && <div className="banner">{error}. Retrying…</div>}
      {data && (<>
        <div className="row">
          <div className="card kpi"><div className="label">Users</div><div className="value">{data.users}</div></div>
          <div className="card kpi"><div className="label">Projects</div><div className="value">{data.projects}</div></div>
          <div className="card kpi"><div className="label">Tasks</div><div className="value">{data.tasks}</div></div>
          <div className="card kpi"><div className="label">Tasks done</div><div className="value">{data.tasks ? Math.round((data.done / data.tasks) * 100) : 0}%</div></div>
        </div>
        <div className="card">
          <h3>Newest projects</h3>
          <table><thead><tr><th>Project</th><th>Tasks</th><th>Status</th><th>Created</th></tr></thead><tbody>
            {data.recent.map((p) => <tr key={p._id}><td>{p.name}</td><td>{p.doneCount}/{p.taskCount}</td><td>{p.status}</td><td>{new Date(p.createdAt).toLocaleDateString()}</td></tr>)}
          </tbody></table>
        </div>
      </>)}
    </>
  );
}
