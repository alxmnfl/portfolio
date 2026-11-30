// ---------- Projects: fanned card stack ----------
// The active card sits in front; its neighbours are tilted behind it.
// Each card gets data-pos = "active" | "next" | "prev" | "hidden", styled in css/sections.css.
(() => {
  const fan = document.querySelector("[data-fan]");
  if (!fan) return;

  const cards = [...fan.querySelectorAll(".fan-card")];
  const counter = document.querySelector("[data-fan-count]");
  let activeIndex = 0;

  function positionOf(cardIndex) {
    const offset = (cardIndex - activeIndex + cards.length) % cards.length;
    if (offset === 0) return "active";
    if (offset === 1) return "next";
    if (offset === cards.length - 1) return "prev";
    return "hidden";
  }

  function layout() {
    cards.forEach((card, index) => {
      const position = positionOf(index);
      const isActive = position === "active";
      card.dataset.pos = position;
      // Only the front card can be read by screen readers and reached with Tab.
      card.setAttribute("aria-hidden", String(!isActive));
      card.querySelectorAll("a, button").forEach((element) => {
        element.tabIndex = isActive ? 0 : -1;
      });
    });
    counter.textContent = `${activeIndex + 1} / ${cards.length}`;
  }

  function goTo(index) {
    activeIndex = (index + cards.length) % cards.length;
    layout();
  }

  // A click on a background card brings it forward instead of following its links.
  // Capture phase (true) so this runs before the link inside the card.
  cards.forEach((card, index) => {
    card.addEventListener(
      "click",
      (event) => {
        if (card.dataset.pos === "active") return;
        event.preventDefault();
        event.stopPropagation();
        goTo(index);
      },
      true,
    );
  });

  document.querySelector("[data-fan-prev]").addEventListener("click", () => goTo(activeIndex - 1));
  document.querySelector("[data-fan-next]").addEventListener("click", () => goTo(activeIndex + 1));
  layout();
})();
