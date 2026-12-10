"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useApp } from "./AppProvider";
import Header from "./Header";

function Sidebar() {
  const { user, api, logout } = useApp();
  const path = usePathname();
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const r = await api("/api/projects?status=active");
      if (alive && r.ok && Array.isArray(r.data)) setProjects(r.data);
    };
    load();
    const t = setInterval(load, 6000);
    return () => { alive = false; clearInterval(t); };
  }, [api, path]);

  const item = (href, label) => (
    <Link href={href} className={`side-link ${path === href ? "on" : ""}`}>{label}</Link>
  );
  return (
    <aside className="sidebar">
      <Link className="brand" href="/">◆ Flow<span>Board</span></Link>
      <nav className="side-nav">
        {item("/projects", "All projects")}
        {user?.role === "admin" && item("/admin", "Admin overview")}
        {item("/", "Home page")}
      </nav>
      <div className="side-title">Your projects</div>
      <div className="side-projects">
        {projects.map((p) => (
          <Link key={p._id} href={`/projects/${p._id}`} className={`side-link ${path === `/projects/${p._id}` ? "on" : ""}`} style={{ "--c": p.color }}>
            <i className="dot2" />{p.name}
          </Link>
        ))}
        {!projects.length && <div className="muted small side-empty">No projects yet</div>}
      </div>
      <div className="side-user">
        <div className="avatar">{user.name.slice(0, 1).toUpperCase()}</div>
        <div className="grow"><b>{user.name}</b><div className="muted small">{user.role}</div></div>
        <a href="#" className="logout" onClick={(e) => { e.preventDefault(); logout(); }}>Log out</a>
      </div>
    </aside>
  );
}

export default function Shell({ children }) {
  const { user, ready } = useApp();
  const path = usePathname();
  const inApp = path.startsWith("/projects") || path.startsWith("/admin");
  if (ready && user && inApp) {
    return (
      <div className="shell">
        <Sidebar />
        <main className="app-main">{children}</main>
      </div>
    );
  }
  return (
    <>
      <Header />
      <main>{children}</main>
      <footer className="footer">FlowBoard · a demo app for the hands-on workshop · demo login: demo@flowboard.test / demo123 · admin: admin@flowboard.test / admin123</footer>
    </>
  );
}
