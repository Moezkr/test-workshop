/* "SuperChat AI" widget — only loaded when the user actually clicks the chat bubble (facade pattern) */
(function () {
  window.__superchat = { loadedAt: Date.now() };
  window.dispatchEvent(new Event("superchat:ready"));
})();
