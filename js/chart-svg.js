(function () {
  "use strict";

  const SVG_NS = "http:" + "//www.w3.org/2000/svg";
  const COLORS = {
    Streaming: "#0284c7",
    Nuvem: "#0f766e",
    Musica: "#7c3aed",
    Academia: "#ea580c",
    Apps: "#475569"
  };

  function el(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach(function (k) {
      node.setAttribute(k, String(attrs[k]));
    });
    return node;
  }

  function renderCategoryChart(container, byCategory) {
    const entries = Object.keys(byCategory).map(function (k) {
      return { cat: k, val: byCategory[k] };
    }).sort(function (a, b) { return b.val - a.val; });

    if (entries.length === 0) {
      const p = document.createElement("p");
      p.className = "muted";
      p.textContent = "Cadastre assinaturas para exibir o grafico.";
      container.replaceChildren(p);
      return;
    }

    const maxVal = Math.max.apply(null, entries.map(function (e) { return e.val; })) || 1;
    const width = 460;
    const rowH = 34;
    const height = entries.length * rowH + 16;

    const svg = el("svg", {
      viewBox: "0 0 " + width + " " + height,
      width: "100%",
      height: height,
      role: "img",
      "aria-label": "Grafico de gastos mensais por categoria"
    });

    entries.forEach(function (entry, idx) {
      const y = 10 + idx * rowH;
      const barW = Math.max(4, Math.round((entry.val / maxVal) * 230));

      const lbl = el("text", {
        x: 4,
        y: y + 17,
        fill: "#182230",
        "font-size": 12,
        "font-weight": 600
      });
      lbl.textContent = entry.cat;
      svg.appendChild(lbl);

      svg.appendChild(el("rect", {
        x: 96,
        y: y + 4,
        width: barW,
        height: 18,
        rx: 4,
        fill: COLORS[entry.cat] || "#0369a1"
      }));

      const valTxt = el("text", {
        x: 104 + barW,
        y: y + 17,
        fill: "#5b6777",
        "font-size": 11
      });
      valTxt.textContent = entry.val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
      svg.appendChild(valTxt);
    });

    container.replaceChildren(svg);
  }

  window.RadarChart = {
    renderCategoryChart: renderCategoryChart
  };
})();
