"use client";
import { useEffect, useState } from "react";

// Cookie banner rendered IN THE PAGE FLOW (not fixed) after a delay → pushes everything down
export default function CookieBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShow(true), 2500);
    return () => clearTimeout(t);
  }, []);
  if (!show) return null;
  return (
    <div className="cookie">
      <div className="container cookie-inner">
        <p>🍪 We use cookies to personalise content, analyse traffic and power our AI recommendations.
          By continuing you agree to our cookie policy.</p>
        <div style={{ display: "flex", gap: 10 }}>
          <div className="btn btn-ghost" onClick={() => setShow(false)}>Decline</div>
          <div className="btn btn-primary" onClick={() => setShow(false)}>Accept all</div>
        </div>
      </div>
    </div>
  );
}
