// ---------- GitHub contributions dot graph (last year) ----------
// Data: github-contributions-api.jogruber.de (public, CORS-enabled mirror of the
// GitHub contribution calendar). One dot per day, one column per week.
(() => {
  const container = document.querySelector("[data-gh-user]");
  if (!container) return;

  const user = container.dataset.ghUser;
  const grid = container.querySelector("[data-gh-grid]");
  const totalLabel = container.querySelector("[data-gh-total]");
  const apiUrl = `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(user)}?y=last`;

  function createDot(className) {
    const dot = document.createElement("span");
    if (className) dot.className = className;
    return dot;
  }

  function renderGraph({ total, contributions }) {
    const dots = document.createDocumentFragment();

    // Pad the first column so each row is one weekday (Sunday on top).
    const firstWeekday = new Date(`${contributions[0].date}T00:00:00`).getDay();
    for (let i = 0; i < firstWeekday; i++) {
      dots.append(createDot("pad"));
    }

    for (const day of contributions) {
      const dot = createDot();
      dot.dataset.l = day.level; // 0-4, sets the dot color in CSS
      dot.title = `${day.count} contribution${day.count === 1 ? "" : "s"} on ${day.date}`;
      dots.append(dot);
    }

    grid.append(dots);
    totalLabel.textContent = `${total.lastYear.toLocaleString("en-US")} contributions in the last year`;
  }

  function showError() {
    totalLabel.innerHTML =
      `Couldn't load contributions. ` +
      `<a href="https://github.com/${user}" target="_blank" rel="noopener">See them on GitHub</a>`;
  }

  fetch(apiUrl)
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then(renderGraph)
    .catch(showError);
})();
