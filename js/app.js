(function () {
  "use strict";

  const STORAGE_KEY = "radar_assinaturas_v1";
  const MAX_IMPORT_BYTES = 1024 * 1024;
  const VALID_CYCLES = new Set(["mensal", "trimestral", "anual"]);
  const VALID_CATS = new Set(["Streaming", "Nuvem", "Música", "Academia", "Apps"]);

  function defaultSubs() {
    return [
      { id: "sub-1", name: "Streaming Vídeo", price: 39.90, cycle: "mensal", category: "Streaming", billingDay: 12 },
      { id: "sub-2", name: "Plano Música", price: 21.90, cycle: "mensal", category: "Música", billingDay: 5 },
      { id: "sub-3", name: "Armazenamento Nuvem", price: 119.90, cycle: "anual", category: "Nuvem", billingDay: 20 },
      { id: "sub-4", name: "Academia", price: 109.00, cycle: "mensal", category: "Academia", billingDay: 10 }
    ];
  }

  function normalizeCategory(cat) {
    if (cat === "Musica") return "Música";
    return VALID_CATS.has(cat) ? cat : "Apps";
  }

  function validateSubs(raw) {
    if (!Array.isArray(raw)) throw new Error("JSON inválido.");
    return raw.map(function (s) {
      if (!s || typeof s !== "object") return null;
      const name = typeof s.name === "string" ? s.name.trim().slice(0, 60) : "";
      if (!name) return null;
      return {
        id: typeof s.id === "string" && s.id ? s.id.slice(0, 50) : "sub-" + Math.random().toString(36).slice(2, 8),
        name: name,
        price: Math.max(0.01, Number(s.price) || 0.01),
        cycle: VALID_CYCLES.has(s.cycle) ? s.cycle : "mensal",
        category: normalizeCategory(s.category),
        billingDay: Math.max(1, Math.min(31, Math.floor(Number(s.billingDay) || 10)))
      };
    }).filter(Boolean);
  }

  function loadSubs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultSubs();
      const parsed = validateSubs(JSON.parse(raw));
      return parsed.length > 0 ? parsed : defaultSubs();
    } catch (_err) {
      return defaultSubs();
    }
  }

  let subs = loadSubs();
  let simMode = false;
  const cutIds = new Set();

  function formatBRL(v) {
    return (Number(v) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      el.classList.remove("show");
    }, 2200);
  }

  function persistAndRender() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(subs));
    render();
  }

  function render() {
    const summary = window.RadarCalc.summarize(subs, cutIds);
    document.getElementById("stat-monthly").textContent = formatBRL(summary.monthlyTotal);
    document.getElementById("stat-yearly").textContent = formatBRL(summary.yearlyTotal);
    document.getElementById("stat-savings").textContent = formatBRL(summary.savingsYearly);

    const simBtn = document.getElementById("btn-toggle-sim");
    simBtn.textContent = "Simular Cortes: " + (simMode ? "Ativo" : "Desativado");
    simBtn.classList.toggle("active", simMode);

    window.RadarChart.renderCategoryChart(document.getElementById("chart-wrap"), summary.byCategory);

    const tbody = document.getElementById("sub-tbody");
    const rows = subs.map(function (sub) {
      const tr = document.createElement("tr");
      if (cutIds.has(sub.id)) tr.classList.add("cut-row");

      const tdCut = document.createElement("td");
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = cutIds.has(sub.id);
      cb.disabled = !simMode;
      cb.setAttribute("aria-label", "Simular corte de " + sub.name);
      cb.addEventListener("change", function () {
        if (cb.checked) cutIds.add(sub.id);
        else cutIds.delete(sub.id);
        render();
      });
      tdCut.appendChild(cb);

      const tdName = document.createElement("td");
      tdName.textContent = sub.name;
      if (window.RadarCalc.isDueSoon(sub.billingDay, 5)) {
        const badge = document.createElement("span");
        badge.className = "badge-soon";
        badge.textContent = "Vence logo";
        tdName.appendChild(badge);
      }

      const tdCat = document.createElement("td");
      tdCat.className = "cat-cell";
      tdCat.textContent = sub.category;

      const tdCycle = document.createElement("td");
      tdCycle.textContent = sub.cycle;

      const tdPrice = document.createElement("td");
      tdPrice.className = "num-cell";
      tdPrice.textContent = formatBRL(sub.price);

      const tdMonth = document.createElement("td");
      tdMonth.className = "num-cell";
      tdMonth.textContent = formatBRL(window.RadarCalc.monthlyCost(sub));

      const tdDay = document.createElement("td");
      tdDay.textContent = "Dia " + sub.billingDay;

      const tdAct = document.createElement("td");
      tdAct.className = "act-cell";
      const rm = document.createElement("button");
      rm.type = "button";
      rm.className = "btn btn-danger btn-small";
      rm.textContent = "Remover";
      rm.addEventListener("click", function () {
        subs = subs.filter(function (item) { return item.id !== sub.id; });
        cutIds.delete(sub.id);
        persistAndRender();
      });
      tdAct.appendChild(rm);

      tr.appendChild(tdCut);
      tr.appendChild(tdName);
      tr.appendChild(tdCat);
      tr.appendChild(tdCycle);
      tr.appendChild(tdPrice);
      tr.appendChild(tdMonth);
      tr.appendChild(tdDay);
      tr.appendChild(tdAct);
      return tr;
    });
    tbody.replaceChildren.apply(tbody, rows);
  }

  function bindEvents() {
    document.getElementById("btn-toggle-sim").addEventListener("click", function () {
      simMode = !simMode;
      if (!simMode) cutIds.clear();
      render();
    });

    document.getElementById("form-sub").addEventListener("submit", function (e) {
      e.preventDefault();
      const name = document.getElementById("sub-name").value.trim();
      const price = parseFloat(document.getElementById("sub-price").value);
      const cycle = document.getElementById("sub-cycle").value;
      const category = document.getElementById("sub-category").value;
      const billingDay = Math.max(1, Math.min(31, parseInt(document.getElementById("sub-day").value, 10) || 10));
      if (!name || !(price > 0)) return;
      subs.push({
        id: "sub-" + Date.now().toString(36),
        name: name,
        price: price,
        cycle: cycle,
        category: category,
        billingDay: billingDay
      });
      e.target.reset();
      document.getElementById("sub-day").value = "10";
      persistAndRender();
      showToast("Assinatura adicionada.");
    });

    document.getElementById("btn-export-ics").addEventListener("click", function () {
      const ics = window.IcsAlert.buildIcs(subs);
      const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "lembretes-assinaturas.ics";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast("Arquivo .ics gerado.");
    });

    document.getElementById("btn-export-json").addEventListener("click", function () {
      const blob = new Blob([JSON.stringify(subs, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "radar-assinaturas.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });

    document.getElementById("input-import").addEventListener("change", function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > MAX_IMPORT_BYTES) {
        showToast("Arquivo maior que 1 MB.");
        e.target.value = "";
        return;
      }
      const reader = new FileReader();
      reader.onload = function () {
        try {
          subs = validateSubs(JSON.parse(String(reader.result || "")));
          cutIds.clear();
          persistAndRender();
          showToast("Backup importado.");
        } catch (err) {
          showToast(err.message || "JSON inválido.");
        }
        e.target.value = "";
      };
      reader.readAsText(file);
    });
  }

  bindEvents();
  render();
})();
