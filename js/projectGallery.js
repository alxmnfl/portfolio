// ---------- Project gallery: slow auto-sliding screenshots ----------
(() => {
  const SLIDE_INTERVAL_MS = 5000;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll("[data-gallery]").forEach((gallery) => {
    const slides = [...gallery.querySelectorAll(".gallery-slide")];
    const dots = [...gallery.querySelectorAll(".gallery-dot")];
    let current = 0;
    let timer = null;

    function showSlide(index) {
      slides[current].classList.remove("active");
      dots[current].classList.remove("active");
      current = (index + slides.length) % slides.length; // wrap around at both ends
      slides[current].classList.add("active");
      dots[current].classList.add("active");
    }

    function startAutoplay() {
      if (reduceMotion) return;
      timer = setInterval(() => showSlide(current + 1), SLIDE_INTERVAL_MS);
    }

    function stopAutoplay() {
      clearInterval(timer);
    }

    dots.forEach((dot, index) => {
      dot.addEventListener("click", () => {
        stopAutoplay();
        showSlide(index);
        startAutoplay();
      });
    });

    // Pause while the visitor is looking at the screenshots.
    gallery.addEventListener("mouseenter", stopAutoplay);
    gallery.addEventListener("mouseleave", startAutoplay);
    startAutoplay();
  });
})();
