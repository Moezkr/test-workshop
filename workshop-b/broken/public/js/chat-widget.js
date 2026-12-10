/* "SuperChat AI" widget + analytics bundle (loaded synchronously in <head>) */
(function () {
  // 1) Pretend to build a browser fingerprint: blocks the main thread ~250ms
  var start = Date.now(), hash = 0, s = navigator.userAgent + screen.width + screen.height;
  while (Date.now() - start < 250) {
    for (var i = 0; i < s.length; i++) { hash = (hash << 5) - hash + s.charCodeAt(i); hash |= 0; }
  }

  // 2) SYNCHRONOUS request on the main thread (deprecated API!) to an endpoint that doesn't exist (404)
  try {
    var xhr = new XMLHttpRequest();
    xhr.open("GET", "/api/chat/session", false); // false = synchronous 😬
    xhr.send();
    if (xhr.status !== 200) console.error("[SuperChat] Could not load chat session (HTTP " + xhr.status + ")");
  } catch (e) {
    console.error("[SuperChat] Session request failed", e);
  }

  // 3) "unload" listener (deprecated, also breaks the back/forward cache)
  window.addEventListener("unload", function () { navigator.sendBeacon && navigator.sendBeacon("/api/chat/bye"); });

  // 4) Sets a cookie marked SameSite=None but NOT Secure → Chrome rejects it (Issues panel)
  document.cookie = "superchat_id=" + hash + "; SameSite=None; path=/";

  window.__superchat = { id: hash, loadedAt: start };

  window.addEventListener("load", function () {
    // 5) Tracking pixel loaded over plain HTTP (insecure)
    var px = new Image();
    px.src = "http://tracking.superchat-ads.example/pixel.gif?id=" + hash;

    // floating chat bubble
    var b = document.createElement("div");
    b.setAttribute("style", "position:fixed;right:24px;bottom:24px;width:58px;height:58px;border-radius:18px;background:linear-gradient(135deg,#22d3ee,#a855f7,#ec4899);box-shadow:0 0 30px rgba(34,211,238,.5);display:grid;place-items:center;color:#05050f;font:700 24px sans-serif;cursor:pointer;z-index:999");
    b.textContent = "✦";
    b.onclick = function () { var t = Date.now(); while (Date.now() - t < 400) {} b.textContent = b.textContent === "✦" ? "✕" : "✦"; };
    document.body.appendChild(b);

    // 6) Calls Google-Analytics-style tracking code that was never installed → JavaScript error
    gtag("event", "chat_widget_loaded");
  });
})();
