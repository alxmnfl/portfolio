// ---------- Guided tour: a named cursor that walks visitors through the portfolio ----------
// Advances on its own (hover the bubble to pause); auto-starts once on the first visit (localStorage "tourDone").
// "Take a tour again" at the bottom of the page replays it.
// Steps whose target is hidden (e.g. sidebar on mobile, typing test on touch) are skipped.
const TOUR_NAME = "Alexander";
const TOUR_STEPS = [
  { el: ".hero-name", text: "Hi, I'm Alexander! Let me show you around my portfolio." },
  { el: ".stats", text: "Quick numbers: years of experience, projects shipped and happy clients." },
  { el: "#about", text: "A bit about me and how I work." },
  { el: ".fan", text: "My projects. Click the side cards or the arrows to flip through them." },
  { el: "#stack", text: "The stack and tools I build with every day." },
  { el: ".certs", text: "Certifications. Click View to see the certificate." },
  { el: ".gh", text: "My GitHub activity over the last year." },
  { el: ".ask-trigger:not(.type-trigger)", text: "Got a question? Ask me anything here, or press Alt + K." },
  { el: ".type-trigger", text: "Need a break? Try the typing test with Alt + J." },
  { el: ".prefs", text: "Switch between light and dark, or turn on UI sounds." },
  { el: '.side-nav a[href="contact.html"]', text: "Want to work together? Send me an inquiry here." },
];

(() => {
  if (!document.querySelector(TOUR_STEPS[0].el)) return; // tour only runs on the home page

  const cursor = document.createElement("div");
  cursor.className = "tour-cursor";
  cursor.hidden = true;
  cursor.innerHTML = `
    <svg class="tour-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l16 9-7 1.6L9.6 20z"/></svg>
    <div class="tour-bubble" role="dialog" aria-live="polite" aria-label="Portfolio tour">
      <span class="tour-name">${TOUR_NAME}</span>
      <p class="tour-text"></p>
      <div class="tour-progress"><i></i></div>
      <div class="tour-actions">
        <span class="tour-count"></span>
        <button type="button" class="tour-skip">Skip</button>
        <button type="button" class="tour-next">Next</button>
      </div>
    </div>`;
  document.body.append(cursor);

  // Replay button at the bottom of the page
  const again = document.createElement("div");
  again.className = "tour-again";
  again.innerHTML = '<button type="button">Take a tour again <span aria-hidden="true">&#8634;</span></button>';
  document.querySelector("main.page")?.append(again);

  const textEl = cursor.querySelector(".tour-text");
  const countEl = cursor.querySelector(".tour-count");
  const nextBtn = cursor.querySelector(".tour-next");
  const bubble = cursor.querySelector(".tour-bubble");
  const bar = cursor.querySelector(".tour-progress i");

  let steps = [];
  let stepIndex = -1;
  let target = null;
  let frameRequest = 0;
  let timer = 0;       // auto-advance timeout
  let remaining = 0;   // ms left on the current step
  let startedAt = 0;
  let paused = false;

  // Reading time: a base pause plus a little per character.
  const stepDuration = (text) => 3500 + text.length * 30;

  function runTimer() {
    clearTimeout(timer);
    startedAt = Date.now();
    timer = setTimeout(() => show(stepIndex + 1), remaining);
  }
  function pause() {
    if (paused || cursor.hidden) return;
    paused = true;
    clearTimeout(timer);
    remaining -= Date.now() - startedAt;
    cursor.classList.add("paused");
  }
  function resume() {
    if (!paused || cursor.hidden) return;
    paused = false;
    cursor.classList.remove("paused");
    runTimer();
  }

  const isVisible = (element) =>
    element &&
    element.getClientRects().length > 0 &&
    (element.checkVisibility?.({ visibilityProperty: true }) ?? true);

  // Point the cursor at the bottom-center of the target; flip the bubble above when near the bottom.
  // The bubble is shifted horizontally so it always stays inside the screen (matters on phones).
  function place() {
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth; // visible width (innerWidth grows if anything overflows)
    const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
    const x = clamp(rect.left + Math.min(rect.width / 2, 160), 12, viewportWidth - 40);
    const y = clamp(rect.bottom - Math.min(rect.height * 0.25, 40), 12, innerHeight - 40);
    cursor.style.transform = `translate(${x}px, ${y}px)`;
    cursor.classList.toggle("flip-y", y > innerHeight - 190);
    const left = clamp(x + 18, 8, viewportWidth - bubble.offsetWidth - 8);
    bubble.style.left = `${left - x}px`;
  }
  const follow = () => {
    cancelAnimationFrame(frameRequest);
    frameRequest = requestAnimationFrame(place);
  };

  function show(index) {
    target?.classList.remove("tour-focus");
    stepIndex = index;
    if (stepIndex >= steps.length) return end();
    const step = steps[stepIndex];
    target = document.querySelector(step.el);
    target.classList.add("tour-focus");
    target.classList.add("in"); // force reveal-on-scroll content to show
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    textEl.textContent = step.text;
    countEl.textContent = `${stepIndex + 1} / ${steps.length}`;
    nextBtn.textContent = stepIndex === steps.length - 1 ? "Done" : "Next";
    place();

    // restart the progress bar and the auto-advance timer for this step
    remaining = stepDuration(step.text);
    bar.style.animation = "none";
    void bar.offsetWidth; // force a reflow so the animation restarts
    bar.style.animation = "";
    bar.style.animationDuration = `${remaining}ms`;
    if (!paused) runTimer();
  }

  function start() {
    steps = TOUR_STEPS.filter((step) => isVisible(document.querySelector(step.el)));
    if (!steps.length) return;
    cursor.hidden = false;
    requestAnimationFrame(() => cursor.classList.add("on"));
    addEventListener("scroll", follow, true);
    addEventListener("resize", follow);
    show(0);
  }

  function end() {
    clearTimeout(timer);
    paused = false;
    cursor.classList.remove("paused");
    target?.classList.remove("tour-focus");
    target = null;
    cursor.classList.remove("on");
    cursor.hidden = true;
    removeEventListener("scroll", follow, true);
    removeEventListener("resize", follow);
    localStorage.setItem("tourDone", "1");
  }

  nextBtn.addEventListener("click", () => show(stepIndex + 1));
  again.querySelector("button").addEventListener("click", () => {
    if (!cursor.hidden) end();
    start();
  });
  cursor.querySelector(".tour-skip").addEventListener("click", end);
  document.addEventListener("keydown", (event) => {
    if (cursor.hidden || document.body.classList.contains("ask-open")) return;
    if (event.key === "Escape") end();
    else if (event.key === "ArrowRight") show(stepIndex + 1);
    else if (event.key === "ArrowLeft" && stepIndex > 0) show(stepIndex - 1);
  });
  // Hover-to-pause is mouse only: on touch screens a tap would pause without ever resuming.
  bubble.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") pause();
  });
  bubble.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse") resume();
  });

  if (!localStorage.getItem("tourDone")) setTimeout(start, 1200);
})();
