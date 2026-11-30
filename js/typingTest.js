// ---------- Typing test overlay (Alt + J) ----------
// Shares the backdrop style of the "Ask anything" overlay (css/ask.css).
const TYPE_WORDS = (
  "the be to of and a in that have it for not on with he as you do at this but his by from they we say her she or " +
  "will my one all would there their what so up out if about who get which go me when make can like time no just him " +
  "know take people into year your good some could them see other than then now look only come its over think also " +
  "back after use two how our work first well way even new want because any these give day most us system great small " +
  "such set early public problem end keep old hold lead build code test fast clean simple data server page"
).split(" ");
const TYPE_COUNT = 25;

(() => {
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "ask-trigger type-trigger";
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.innerHTML = 'Typing test <span class="ask-keys"><kbd>Alt</kbd> + <kbd>J</kbd></span>';
  document.querySelector(".sidebar .side-bottom")?.before(trigger);

  const KEYBOARD_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
  const overlay = document.createElement("div");
  overlay.className = "ask-overlay type-overlay";
  overlay.hidden = true;
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", "Typing test");
  overlay.innerHTML = `
    <div class="type-box">
      <div class="type-stats">
        <div><b data-wpm>0</b><span>wpm</span></div>
        <div><b><span data-acc>100</span><small>%</small></b><span>acc</span></div>
        <div><b><span data-time>0</span><small>s</small></b><span>time</span></div>
      </div>
      <p class="type-text" data-text></p>
      <div class="type-kb" aria-hidden="true">
        ${KEYBOARD_ROWS.map((row) => `<div>${[...row].map((key) => `<kbd data-key="${key}">${key}</kbd>`).join("")}</div>`).join("")}
        <div><kbd data-key=" " class="space">space</kbd></div>
      </div>
      <p class="type-hint"><kbd>tab</kbd> restart <kbd>esc</kbd> close</p>
    </div>`;
  document.body.append(overlay);

  const textEl = overlay.querySelector("[data-text]");
  const wpmEl = overlay.querySelector("[data-wpm]");
  const accEl = overlay.querySelector("[data-acc]");
  const timeEl = overlay.querySelector("[data-time]");
  // On-screen keys by character, e.g. keys["a"] is the <kbd> for "a".
  const keys = Object.fromEntries(
    [...overlay.querySelectorAll("[data-key]")].map((keyEl) => [keyEl.dataset.key, keyEl]),
  );

  let text = "";
  let chars = []; // one <span> per character of `text`
  let pos = 0; // index of the next character to type
  let typed = 0;
  let errors = 0;
  let start = 0; // time of the first keystroke
  let timer = null;
  let done = false;
  let lastFocus = null;

  const elapsed = () => (start ? (Date.now() - start) / 1000 : 0);

  function updateStats() {
    const secs = elapsed();
    const correct = chars.slice(0, pos).filter((char) => char.classList.contains("ok")).length;
    // WPM counts every 5 correct characters as one word.
    wpmEl.textContent = secs > 0 ? Math.round(correct / 5 / (secs / 60)) : 0;
    accEl.textContent = typed ? Math.round(((typed - errors) / typed) * 100) : 100;
    timeEl.textContent = Math.floor(secs);
  }

  function markNext() {
    chars.forEach((char) => char.classList.remove("cur"));
    Object.values(keys).forEach((keyEl) => keyEl.classList.remove("next"));
    if (pos < chars.length) {
      chars[pos].classList.add("cur");
      keys[text[pos]]?.classList.add("next");
    }
  }

  function reset() {
    clearInterval(timer);
    timer = null;
    start = 0;
    pos = typed = errors = 0;
    done = false;
    const randomWord = () => TYPE_WORDS[Math.floor(Math.random() * TYPE_WORDS.length)];
    const words = Array.from({ length: TYPE_COUNT }, randomWord);
    text = words.join(" ");
    // Words wrap as whole units; each character is its own span for coloring.
    textEl.innerHTML = words
      .map((word) => `<span class="w">${[...word].map((char) => `<span>${char}</span>`).join("")}</span>`)
      .join("<span> </span>");
    // querySelectorAll returns matches in document order: letters and spaces interleaved.
    chars = [...textEl.querySelectorAll(".w > span, .type-text > span:not(.w)")];
    updateStats();
    markNext();
  }

  function finish() {
    done = true;
    clearInterval(timer);
    updateStats();
    markNext();
  }

  const isOpen = () => !overlay.hidden;
  const open = () => {
    if (document.body.classList.contains("ask-open")) return; // another overlay is open
    lastFocus = document.activeElement;
    overlay.hidden = false;
    document.body.classList.add("ask-open");
    requestAnimationFrame(() => overlay.classList.add("show"));
    reset();
    overlay.focus();
  };
  const close = () => {
    clearInterval(timer);
    overlay.classList.remove("show");
    document.body.classList.remove("ask-open");
    overlay.hidden = true;
    lastFocus?.focus();
  };

  overlay.tabIndex = -1;
  trigger.addEventListener("click", open);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) close(); // click on the backdrop
  });

  document.addEventListener("keydown", (event) => {
    if (event.altKey && event.key.toLowerCase() === "j") {
      event.preventDefault();
      isOpen() ? close() : open();
      return;
    }
    if (!isOpen()) return;
    if (event.key === "Escape") return close();
    if (event.key === "Tab") {
      event.preventDefault();
      return reset();
    }
    if (event.ctrlKey || event.metaKey || event.altKey || done) return;

    // Flash the matching on-screen key.
    const keyEl = keys[event.key.toLowerCase()];
    if (keyEl) {
      keyEl.classList.add("hit");
      setTimeout(() => keyEl.classList.remove("hit"), 120);
    }

    if (event.key === "Backspace") {
      event.preventDefault();
      if (pos > 0) chars[--pos].classList.remove("ok", "bad");
    } else if (event.key.length === 1) {
      event.preventDefault();
      if (!start) {
        start = Date.now();
        timer = setInterval(updateStats, 200);
      }
      const isCorrect = event.key === text[pos];
      chars[pos].classList.add(isCorrect ? "ok" : "bad");
      typed++;
      if (!isCorrect) errors++;
      pos++;
      if (pos === chars.length) return finish();
    } else {
      return;
    }
    updateStats();
    markNext();
  });
})();
