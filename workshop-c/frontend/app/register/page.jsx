"use client";
import Link from "next/link";
import { useState } from "react";
import { useApp } from "../../components/AppProvider";

export default function Register() {
  const { register } = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault(); setBusy(true); setError("");
    const r = await register(name, email, password);
    setBusy(false);
    if (r.ok) window.location.href = "/projects"; else setError(r.data?.error || "registration failed");
  }
  return (
    <form className="card form" onSubmit={submit}>
      <h1>Create your account</h1>
      {error && <div className="banner">{error}</div>}
      <label>Name<input value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label>Email<input value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label>Password (6+ characters)<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      <button disabled={busy}>{busy ? "…" : "Sign up"}</button>
      <p className="muted">Already registered? <Link href="/login">Log in</Link></p>
    </form>
  );
}
