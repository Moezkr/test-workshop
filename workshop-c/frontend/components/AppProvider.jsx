"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

function decode(token) {
  try {
    const p = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (p.exp * 1000 < Date.now()) return null;
    return { id: p.id, name: p.name, email: p.email, role: p.role };
  } catch { return null; }
}

export default function AppProvider({ children }) {
  const [token, setToken] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const t = localStorage.getItem("token");
      if (t && decode(t)) setToken(t);
    } catch {}
    setReady(true);
  }, []);

  const user = useMemo(() => (token ? decode(token) : null), [token]);

  const api = useCallback(async (path, { method = "GET", body } = {}) => {
    try {
      const r = await fetch(path, {
        method,
        headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
        body: body ? JSON.stringify(body) : undefined,
        cache: "no-store",
      });
      let data = null;
      try { data = await r.json(); } catch {}
      return { ok: r.ok, status: r.status, data, stale: r.headers.get("x-served-from") === "stale-cache" };
    } catch {
      return { ok: false, status: 0, data: { error: "network error" }, stale: false };
    }
  }, [token]);

  const saveToken = (t) => { localStorage.setItem("token", t); setToken(t); };
  const login = async (email, password) => {
    const r = await api("/api/auth/login", { method: "POST", body: { email, password } });
    if (r.ok) saveToken(r.data.token);
    return r;
  };
  const register = async (name, email, password) => {
    const r = await api("/api/auth/register", { method: "POST", body: { name, email, password } });
    if (r.ok) saveToken(r.data.token);
    return r;
  };
  const logout = () => { localStorage.removeItem("token"); setToken(null); window.location.href = "/"; };

  return <Ctx.Provider value={{ user, token, ready, api, login, register, logout }}>{children}</Ctx.Provider>;
}
