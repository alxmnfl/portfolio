// ---------- Mobile sidebar drawer ----------
(() => {
  const sidebar = document.getElementById("sidebar");
  const burger = document.getElementById("burger");

  function setMenuOpen(isOpen) {
    sidebar.classList.toggle("open", isOpen);
    burger.classList.toggle("open", isOpen);
    burger.setAttribute("aria-expanded", String(isOpen));
  }

  burger.addEventListener("click", () => {
    setMenuOpen(!sidebar.classList.contains("open"));
  });

  // Close the drawer after picking a link or pressing Escape.
  sidebar.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenuOpen(false);
  });
})();
