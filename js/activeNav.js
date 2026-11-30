// ---------- Active nav link while scrolling ----------
// Highlights the sidebar link of the section that is in the middle of the screen.
(() => {
  const nav = document.getElementById("navLinks");
  const sections = document.querySelectorAll("section[id]");

  function setActiveLink(sectionId) {
    nav.querySelectorAll("a").forEach((link) => link.classList.remove("active"));
    nav.querySelector(`a[href="#${sectionId}"]`)?.classList.add("active");
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveLink(entry.target.id);
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }, // only a thin band in the middle of the viewport counts
  );

  sections.forEach((section) => observer.observe(section));
})();
