"use client";
import Link from "next/link";
import { useApp } from "./AppProvider";

export default function Header() {
  const { user, logout } = useApp();
  return (
    <header className="nav">
      <Link className="brand" href="/">◆ Flow<span>Board</span></Link>
      <nav>
        {user && <Link href="/projects">Projects</Link>}
        {user?.role === "admin" && <Link href="/admin">Admin</Link>}
        {user ? (
          <>
            <span className="who">{user.name}</span>
            <a href="#" onClick={(e) => { e.preventDefault(); logout(); }}>Log out</a>
          </>
        ) : (
          <>
            <Link href="/login">Log in</Link>
            <Link className="btn small" href="/register">Start free</Link>
          </>
        )}
      </nav>
    </header>
  );
}
