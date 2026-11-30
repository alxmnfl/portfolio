// ---------- "Ask anything" overlay (Alt + K) ----------
// Answers come from a local knowledge base below: no API key, no backend.
// To add an answer, push a new entry with keywords (lowercase) and the reply text.
const ASK_KB = [
  {
    keys: ["who", "yourself", "introduce", "name", "alexander", "alex"],
    answer:
      "I'm Alexander Monfiel, a front-end developer from the Philippines. I build responsive, interactive interfaces with HTML, CSS and JavaScript.",
  },
  {
    keys: ["stack", "tech", "skills", "language", "languages", "framework", "html", "css", "javascript", "tailwind", "php", "laravel", "mysql", "python", "flask"],
    answer:
      "On the front end I use HTML, CSS, JavaScript and Tailwind CSS. I've also built back ends with PHP, Laravel, MySQL, Python and Flask.",
  },
  {
    keys: ["tools", "ai", "claude", "gemini", "codex", "vscode", "git", "editor"],
    answer:
      "I work in VS Code with Git and GitHub. I pair with AI tools like Claude, Gemini and Codex to move faster without cutting corners on quality.",
  },
  {
    keys: ["project", "projects", "built", "work", "portfolio", "made"],
    answer:
      "Five projects so far: a multi-branch Sales and Inventory system, Abeth Hardware (online store + POS), CoolConnect (real-time service admin), DeskMate (3D study workspace) and the Southside Extraction café site.",
  },
  {
    keys: ["deskmate", "3d", "multiplayer", "current", "currently", "building", "now"],
    answer:
      "Right now I'm building DeskMate: a shared 3D study cafe with avatars, nearby chat, an idea board and a Pomodoro timer. It runs on Laravel Reverb, Three.js and GitHub sign-in.",
  },
  {
    keys: ["inventory", "sales", "pos", "hydraulics", "forecasting", "2fa"],
    answer:
      "The Sales and Inventory system is a multi-branch POS and admin console for a hydraulics retailer: sales, inventory, branch transfers, reports, forecasting and 2FA.",
  },
  {
    keys: ["abeth", "hardware", "ecommerce", "e-commerce", "store", "shop", "phpmailer"],
    answer:
      "Abeth Hardware is an e-commerce storefront with cart and checkout, plus a staff POS, order tracking, inventory and stock logs. Receipts go out by email with PHPMailer.",
  },
  {
    keys: ["coolconnect", "firebase", "firestore", "fcm", "realtime", "real-time", "push"],
    answer:
      "CoolConnect is a real-time admin console for a cooling-services business: live orders, technician dispatch and customer chat, with FCM push alerts.",
  },
  {
    keys: ["southside", "cafe", "café", "coffee", "landing", "vercel"],
    answer:
      "Southside Extraction is a landing page for a specialty coffee shop in Las Piñas, with a filterable menu, gallery and scroll-spy navigation.",
  },
  {
    keys: ["learning", "learn", "path", "roadmap", "plan", "goal", "goals", "next", "future", "react", "typescript", "full-stack", "fullstack", "backend", "back-end"],
    answer:
      "I'm mastering the front end now: React, TypeScript, Tailwind CSS, accessibility and performance. After that I'll go deep on the back end and become a full-stack developer.",
  },
  {
    keys: ["experience", "years", "long", "senior", "junior"],
    answer: "I have 3+ years of experience, 5+ projects done and 3+ happy clients.",
  },
  {
    keys: ["hire", "freelance", "available", "availability", "open", "job", "rate", "price", "cost", "collab", "collaborate"],
    answer:
      "Yes, I'm open for freelance work and collabs. Send details through the Collabs page or email alexmonfiel@gmail.com.",
  },
  {
    keys: ["contact", "email", "reach", "message", "linkedin", "instagram", "github", "social"],
    answer:
      "Email me at alexmonfiel@gmail.com. I'm also on GitHub (@alxmnfl), LinkedIn and Instagram (@xndr.mf).",
  },
  {
    keys: ["where", "location", "based", "country", "philippines", "timezone"],
    answer: "I'm based in the Philippines.",
  },
  {
    keys: ["certificate", "certification", "certifications", "certified", "simplilearn", "course"],
    answer: "I hold an Introduction to PHP certificate from Simplilearn SkillUp (Oct 2026).",
  },
];

const ASK_FALLBACK =
  "I don't have an answer for that one yet. Try asking about my stack, projects, experience or how to reach me, or email alexmonfiel@gmail.com.";

function askAnswer(question) {
  const words = question.toLowerCase().match(/[\p{L}\p{N}-]+/gu) || [];
  let best = null;
  let bestScore = 0;
  for (const entry of ASK_KB) {
    const score = words.filter((w) => entry.keys.includes(w)).length;
    if (score > bestScore) {
      best = entry;
      bestScore = score;
    }
  }
  return best ? best.answer : ASK_FALLBACK;
}

(() => {
  // Sidebar trigger button, placed between the nav and the bottom block.
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "ask-trigger";
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.innerHTML = 'Ask anything <span class="ask-keys"><kbd>Alt</kbd> + <kbd>K</kbd></span>';
  document.querySelector(".sidebar .side-bottom")?.before(trigger);

  // Overlay
  const overlay = document.createElement("div");
  overlay.className = "ask-overlay";
  overlay.hidden = true;
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-labelledby", "askTitle");
  overlay.innerHTML = `
    <form class="ask-box" autocomplete="off">
      <label id="askTitle" class="ask-title" for="askInput">what do you want to ask?</label>
      <input id="askInput" class="ask-input" type="text" maxlength="200" spellcheck="false">
      <p class="ask-answer" aria-live="polite"></p>
      <p class="ask-hint">enter to ask &middot; esc to close</p>
    </form>`;
  document.body.append(overlay);

  const form = overlay.querySelector(".ask-box");
  const input = overlay.querySelector(".ask-input");
  const out = overlay.querySelector(".ask-answer");
  let typing = null;
  let lastFocus = null;

  const open = () => {
    if (document.body.classList.contains("ask-open")) return; // another overlay is open
    lastFocus = document.activeElement;
    overlay.hidden = false;
    document.body.classList.add("ask-open");
    requestAnimationFrame(() => overlay.classList.add("show"));
    input.focus();
  };
  const close = () => {
    clearInterval(typing);
    overlay.classList.remove("show");
    document.body.classList.remove("ask-open");
    overlay.hidden = true;
    input.value = "";
    out.textContent = "";
    lastFocus?.focus();
  };
  const isOpen = () => !overlay.hidden;

  trigger.addEventListener("click", open);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) close();
  });

  document.addEventListener("keydown", (e) => {
    if (e.altKey && e.key.toLowerCase() === "k") {
      e.preventDefault();
      isOpen() ? close() : open();
    } else if (e.key === "Escape" && isOpen()) {
      close();
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    const text = askAnswer(q);
    clearInterval(typing);
    out.textContent = "";
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      out.textContent = text;
      return;
    }
    let i = 0;
    typing = setInterval(() => {
      out.textContent = text.slice(0, ++i);
      if (i >= text.length) clearInterval(typing);
    }, 18);
  });
})();
