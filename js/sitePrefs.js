// ---------- Sidebar preferences: theme switch + UI sound toggle ----------
// Theme is applied early by js/themeInit.js; this file builds the controls.
(() => {
  const root = document.documentElement;
  const darkMq = matchMedia("(prefers-color-scheme: dark)");
  const icons = {
    system:
      '<svg viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
    light:
      '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    dark: '<svg viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    soundOn:
      '<svg viewBox="0 0 24 24"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    soundOff:
      '<svg viewBox="0 0 24 24"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/></svg>',
  };

  const wrap = document.createElement("div");
  wrap.className = "prefs";
  wrap.innerHTML = `
    <div class="theme-switch" role="radiogroup" aria-label="Theme">
      ${["system", "light", "dark"]
        .map((t) => `<button type="button" role="radio" data-theme-opt="${t}" aria-label="${t} theme" title="${t}">${icons[t]}</button>`)
        .join("")}
    </div>
    <button type="button" class="sound-toggle" aria-pressed="false"></button>`;
  document.querySelector(".sidebar .side-reach")?.before(wrap);

  // --- theme ---
  const opts = wrap.querySelectorAll("[data-theme-opt]");
  const applyTheme = (pref) => {
    const dark = pref === "dark" || (pref === "system" && darkMq.matches);
    root.dataset.theme = dark ? "dark" : "light";
    opts.forEach((b) => b.setAttribute("aria-checked", String(b.dataset.themeOpt === pref)));
  };
  let pref = localStorage.getItem("theme") || "system";
  applyTheme(pref);
  opts.forEach((b) =>
    b.addEventListener("click", () => {
      pref = b.dataset.themeOpt;
      localStorage.setItem("theme", pref);
      applyTheme(pref);
    })
  );
  darkMq.addEventListener("change", () => pref === "system" && applyTheme(pref));

  // --- sound (off by default) ---
  const soundBtn = wrap.querySelector(".sound-toggle");
  let soundOn = localStorage.getItem("sound") === "on";
  let ctx = null;
  const renderSound = () => {
    soundBtn.innerHTML = soundOn ? icons.soundOn : icons.soundOff;
    soundBtn.setAttribute("aria-pressed", String(soundOn));
    soundBtn.setAttribute("aria-label", soundOn ? "Mute sounds" : "Turn on sounds");
    soundBtn.title = soundOn ? "Sound on" : "Sound off";
  };
  // Short, quiet synthesized tick: no audio files needed.
  const tick = (freq = 1800) => {
    if (!soundOn) return;
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = ctx.currentTime;
    osc.type = "square";
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.04, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.05);
  };
  renderSound();
  soundBtn.addEventListener("click", () => {
    soundOn = !soundOn;
    localStorage.setItem("sound", soundOn ? "on" : "off");
    renderSound();
    tick();
  });

  // Click sound on links and buttons; key sound while an overlay (ask / typing test) is open.
  document.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a, button, summary, select")) tick();
  });
  document.addEventListener("keydown", (e) => {
    if (document.body.classList.contains("ask-open") && (e.key.length === 1 || e.key === "Backspace")) tick(1200 + Math.random() * 400);
  });
})();
