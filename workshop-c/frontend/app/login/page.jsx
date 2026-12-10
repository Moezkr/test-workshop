"use client";
import Link from "next/link";
import { useState } from "react";
import { useApp } from "../../components/AppProvider";

export default function Login() {
  const { login } = useApp();
  const [email, setEmail] = useState("demo@flowboard.test");
  const [password, setPassword] = useState("demo123");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault(); setBusy(true); setError("");
    const r = await login(email, password);
    setBusy(false);
    if (r.ok) window.location.href = "/projects"; else setError(r.data?.error || "login failed");
  }
  return (
    <form className="card form" onSubmit={submit}>
      <h1>Welcome back</h1>
      <p className="muted">The demo account is pre-filled. Admin: admin@flowboard.test / admin123</p>
      {error && <div className="banner">{error}</div>}
      <label>Email<input value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      <button disabled={busy}>{busy ? "…" : "Log in"}</button>
      <p className="muted">New here? <Link href="/register">Create an account</Link></p>
    </form>
  );
}
