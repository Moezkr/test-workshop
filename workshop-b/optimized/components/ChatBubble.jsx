"use client";
// Facade pattern: show a lightweight button; load the real third-party widget only on click.
import { useState } from "react";

export default function ChatBubble() {
  const [open, setOpen] = useState(false);
  const onClick = () => {
    if (!document.getElementById("superchat")) {
      const s = document.createElement("script");
      s.id = "superchat"; s.src = "/js/chat-widget.js"; s.async = true;
      document.body.appendChild(s);
    }
    setOpen((o) => !o);
  };
  return (
    <button type="button" className="chat-bubble" aria-label={open ? "Close chat" : "Open chat"} onClick={onClick}>
      <span aria-hidden="true">{open ? "✕" : "✦"}</span>
    </button>
  );
}
