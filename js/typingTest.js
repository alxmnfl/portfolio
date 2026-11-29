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

  const rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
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
        ${rows.map((r) => `<div>${[...r].map((k) => `<kbd data-key="${k}">${k}</kbd>`).join("")}</div>`).join("")}
        <div><kbd data-key=" " class="space">space</kbd></div>
      </div>
      <p class="type-hint"><kbd>tab</kbd> restart <kbd>esc</kbd> close</p>
    </div>`;
  document.body.append(overlay);

  const $ = (s) => overlay.querySelector(s);
  const textEl = $("[data-text]");
  const wpmEl = $("[data-wpm]");
  const accEl = $("[data-acc]");
  const timeEl = $("[data-time]");
  const keys = Object.fromEntries([...overlay.querySelectorAll("[data-key]")].map((k) => [k.dataset.key, k]));

  let text = "";
  let chars = [];
  let pos = 0;
  let typed = 0;
  let errors = 0;
  let start = 0;
  let timer = null;
  let done = false;
  let lastFocus = null;

  const elapsed = () => (start ? (Date.now() - start) / 1000 : 0);

  function updateStats() {
    const secs = elapsed();
    const correct = chars.slice(0, pos).filter((c) => c.classList.contains("ok")).length;
    wpmEl.textContent = secs > 0 ? Math.round(correct / 5 / (secs / 60)) : 0;
    accEl.textContent = typed ? Math.round(((typed - errors) / typed) * 100) : 100;
    timeEl.textContent = Math.floor(secs);
  }

  function markNext() {
    chars.forEach((c) => c.classList.remove("cur"));
    Object.values(keys).forEach((k) => k.classList.remove("next"));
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
    const words = Array.from({ length: TYPE_COUNT }, () => TYPE_WORDS[Math.floor(Math.random() * TYPE_WORDS.length)]);
    text = words.join(" ");
    // Words wrap as whole units; each character is its own span for coloring.
    textEl.innerHTML = words
      .map((w) => `<span class="w">${[...w].map((c) => `<span>${c}</span>`).join("")}</span>`)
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
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) close();
  });

  document.addEventListener("keydown", (e) => {
    if (e.altKey && e.key.toLowerCase() === "j") {
      e.preventDefault();
      isOpen() ? close() : open();
      return;
    }
    if (!isOpen()) return;
    if (e.key === "Escape") return close();
    if (e.key === "Tab") {
      e.preventDefault();
      return reset();
    }
    if (e.ctrlKey || e.metaKey || e.altKey || done) return;

    const k = e.key.toLowerCase();
    if (keys[k]) {
      keys[k].classList.add("hit");
      setTimeout(() => keys[k].classList.remove("hit"), 120);
    }

    if (e.key === "Backspace") {
      e.preventDefault();
      if (pos > 0) chars[--pos].classList.remove("ok", "bad");
    } else if (e.key.length === 1) {
      e.preventDefault();
      if (!start) {
        start = Date.now();
        timer = setInterval(updateStats, 200);
      }
      const ok = e.key === text[pos];
      chars[pos].classList.add(ok ? "ok" : "bad");
      typed++;
      if (!ok) errors++;
      pos++;
      if (pos === chars.length) return finish();
    } else {
      return;
    }
    updateStats();
    markNext();
  });
})();
