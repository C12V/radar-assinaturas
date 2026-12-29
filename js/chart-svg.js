(function () {
  "use strict";

  const SVG_NS = "http:" + "//www.w3.org/2000/svg";
  const COLORS = {
    Streaming: "#1c1917",
    Nuvem: "#44403c",
    "Música": "#57534e",
    Academia: "#78716c",
    Apps: "#a8a29e"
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
      p.textContent = "Cadastre assinaturas para exibir o gráfico.";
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
      "aria-label": "Gráfico de gastos mensais por categoria"
    });

    entries.forEach(function (entry, idx) {
      const y = 10 + idx * rowH;
      const barW = Math.max(4, Math.round((entry.val / maxVal) * 235));

      const lbl = el("text", {
        x: 2,
        y: y + 17,
        fill: "#1c1917",
        "font-size": 12,
        "font-weight": 600,
        "font-family": "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
      });
      lbl.textContent = entry.cat;
      svg.appendChild(lbl);

      svg.appendChild(el("rect", {
        x: 98,
        y: y + 8,
        width: 235,
        height: 10,
        rx: 0,
        fill: "#efece6"
      }));

      svg.appendChild(el("rect", {
        x: 98,
        y: y + 8,
        width: barW,
        height: 10,
        rx: 0,
        fill: COLORS[entry.cat] || "#1c1917"
      }));

      const valTxt = el("text", {
        x: 344,
        y: y + 17,
        fill: "#1c1917",
        "font-size": 11,
        "font-family": "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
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
