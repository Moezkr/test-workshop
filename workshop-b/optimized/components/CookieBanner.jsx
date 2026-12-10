"use client";
// position: fixed overlay → it can appear at any time without shifting the page (CLS = 0).
import { useEffect, useState } from "react";

export default function CookieBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let dismissed = false;
    try { dismissed = localStorage.getItem("cookie-choice") !== null; } catch {}
    if (dismissed) return;
    const t = setTimeout(() => setShow(true), 2500);
    return () => clearTimeout(t);
  }, []);
  const choose = (v) => { try { localStorage.setItem("cookie-choice", v); } catch {} setShow(false); };
  if (!show) return null;
  return (
    <div className="cookie" role="dialog" aria-label="Cookie consent">
      <div className="container cookie-inner">
        <p>🍪 We use cookies to personalise content, analyse traffic and power our AI recommendations.
          By continuing you agree to our cookie policy.</p>
        <div style={{ display: "flex", gap: 10 }}>
          <button type="button" className="btn btn-ghost" onClick={() => choose("declined")}>Decline</button>
          <button type="button" className="btn btn-primary" onClick={() => choose("accepted")}>Accept all</button>
        </div>
      </div>
    </div>
  );
}
