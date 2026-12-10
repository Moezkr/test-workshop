"use client";
// ⚠️ WORKSHOP STARTER — "use client" on the whole page + a mounted guard
// means the server sends an EMPTY page. Google (and Lighthouse) see nothing
// until all the JavaScript has downloaded and run.

import { useEffect, useState } from "react";
import Particles from "../components/Particles";
import PromoBanner from "../components/PromoBanner";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Logos from "../components/Logos";
import Stats from "../components/Stats";
import Features from "../components/Features";
import Testimonials from "../components/Testimonials";
import Pricing from "../components/Pricing";
import CTA from "../components/CTA";
import Footer from "../components/Footer";

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  // "Fix hydration mismatch errors" (AI's favourite fix)
  useEffect(() => setMounted(true), []);

  // Ask for permissions the second the page opens, before the user did anything
  useEffect(() => {
    // "Show the user their nearest data region"
    navigator.geolocation?.getCurrentPosition(
      (pos) => console.log("region", pos.coords.latitude),
      () => {}
    );
    // "Enable launch notifications"
    if ("Notification" in window) Notification.requestPermission();
  }, []);

  // Cursor glow: re-renders the ENTIRE page on every mouse move
  useEffect(() => {
    const onMove = (e) => setMouse({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  if (!mounted) return null;

  return (
    <div style={{ position: "relative", overflow: "hidden" }}>
      <Particles />
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />
      <div className="noise" />
      <div className="cursor-glow" style={{ "--glow-x": `${mouse.x}px`, "--glow-y": `${mouse.y}px` }} />

      <PromoBanner />
      <Navbar />
      <div>
        <Hero mouse={mouse} />
        <Logos />
        <Stats />
        <Features mouse={mouse} />
        <Testimonials />
        <Pricing />
        <CTA />
      </div>
      <Footer />
    </div>
  );
}
