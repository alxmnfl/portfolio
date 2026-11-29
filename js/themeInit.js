// ---------- Theme: apply before first paint ----------
// Loaded in <head> (not deferred) so the page never flashes the wrong theme.
// Stored choice: "system" (default), "light" or "dark".
(() => {
  const pref = localStorage.getItem("theme") || "system";
  const dark = pref === "dark" || (pref === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
})();
