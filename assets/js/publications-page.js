/* =========================================================
   Dr. Qamar’s Lab — publications page
   Renders and filters window.ABBAS_PUBLICATIONS
   ========================================================= */
(function () {
  "use strict";

  const list = document.getElementById("pub-list");
  const search = document.getElementById("pub-search");
  const yearSelect = document.getElementById("pub-year");
  const sortSelect = document.getElementById("pub-sort");
  const count = document.getElementById("pub-count");

  if (!list || !search || !yearSelect || !sortSelect || !count) return;
  if (!Array.isArray(window.ABBAS_PUBLICATIONS)) return;

  const all = window.ABBAS_PUBLICATIONS.slice();
  const state = { query: "", year: "all", sort: "newest" };

  const escapeHtml = (value) =>
    String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");

  const highlightAuthor = (authors) =>
    escapeHtml(authors).replace(
      /Qamar Abbas/g,
      '<strong>Qamar Abbas</strong>'
    );

  const doiUrl = (doi) => {
    if (!doi) return "";
    return doi.startsWith("http") ? doi : `https://doi.org/${doi}`;
  };

  const renderItem = (pub) => {
    const href = doiUrl(pub.doi);
    const title = href
      ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener">${escapeHtml(pub.title)}</a>`
      : escapeHtml(pub.title);
    const kind = pub.kind && pub.kind !== "Article" ? `<em>${escapeHtml(pub.kind)}</em> · ` : "";
    const cites = pub.cites == null ? "—" : Number(pub.cites).toLocaleString("en-US");

    return `
      <article class="pub-item">
        <span class="pub-item__year">${escapeHtml(pub.year || "")}</span>
        <div>
          <h3>${title}</h3>
          <p class="pub-item__meta">${highlightAuthor(pub.authors)}<br>${kind}${escapeHtml(pub.journal)}</p>
        </div>
        <div class="pub-item__cites">
          <strong>${cites}</strong>
          <span>citations</span>
        </div>
      </article>`;
  };

  const sortPublications = (items) => {
    const sorted = items.slice();
    if (state.sort === "oldest") {
      sorted.sort((a, b) => (a.year - b.year) || ((b.cites || 0) - (a.cites || 0)));
    } else if (state.sort === "cited") {
      sorted.sort((a, b) => ((b.cites || 0) - (a.cites || 0)) || (b.year - a.year));
    } else {
      sorted.sort((a, b) => (b.year - a.year) || ((b.cites || 0) - (a.cites || 0)));
    }
    return sorted;
  };

  const render = () => {
    const query = state.query.trim().toLowerCase();
    const filtered = all.filter((pub) => {
      const matchesYear = state.year === "all" || String(pub.year) === state.year;
      if (!matchesYear) return false;
      if (!query) return true;
      const haystack = `${pub.title} ${pub.authors} ${pub.journal} ${pub.year} ${pub.kind}`.toLowerCase();
      return haystack.includes(query);
    });

    const sorted = sortPublications(filtered);
    list.innerHTML = sorted.length
      ? sorted.map(renderItem).join("")
      : `<div class="pub-empty"><strong>No matching publications.</strong><p>Try a different keyword or year.</p></div>`;

    count.innerHTML = `Showing <strong>${sorted.length}</strong> of <strong>${all.length}</strong> journal articles`;
  };

  // Populate the year filter
  const years = [...new Set(all.map((pub) => pub.year).filter(Boolean))].sort((a, b) => b - a);
  years.forEach((year) => {
    const option = document.createElement("option");
    option.value = String(year);
    option.textContent = String(year);
    yearSelect.appendChild(option);
  });

  let debounce;
  search.addEventListener("input", () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      state.query = search.value;
      render();
    }, 90);
  });

  yearSelect.addEventListener("change", () => {
    state.year = yearSelect.value;
    render();
  });

  sortSelect.addEventListener("change", () => {
    state.sort = sortSelect.value;
    render();
  });

  render();
})();
