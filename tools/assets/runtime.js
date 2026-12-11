/* Generic tool runtime: renders any calculator from window.TOOL_SPEC,
   runs compute(), fills outputs, and draws Chart.js visualizations.
   Framework-agnostic — works on every generated static tool page. */
(function () {
  "use strict";
  var spec = window.TOOL_SPEC;
  if (!spec) return;

  function fmt(v, format, decimals) {
    if (v === null || v === undefined) return "—";
    if (format === "currency") {
      if (isNaN(v)) return "—";
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: decimals == null ? 0 : decimals,
      }).format(v);
    }
    if (format === "percent") {
      if (isNaN(v)) return "—";
      return (v).toFixed(decimals == null ? 2 : decimals) + "%";
    }
    if (format === "number") {
      if (isNaN(v)) return "—";
      return new Intl.NumberFormat("en-US", {
        maximumFractionDigits: decimals == null ? 2 : decimals,
      }).format(v);
    }
    return String(v);
  }

  function readInputs() {
    var o = {};
    spec.inputs.forEach(function (inp) {
      var el = document.getElementById("in-" + inp.id);
      var val = el ? el.value : inp.default;
      if (inp.type === "select") o[inp.id] = val;
      else o[inp.id] = parseFloat(val);
      if (isNaN(o[inp.id]) && inp.type !== "select") o[inp.id] = inp.default ? parseFloat(inp.default) : 0;
    });
    return o;
  }

  var charts = {};
  function renderChart(chart) {
    var canvas = document.getElementById("tool-chart");
    var wrap = document.getElementById("chart-wrap");
    if (!canvas || !chart || !window.Chart) {
      if (wrap) wrap.style.display = "none";
      return;
    }
    if (wrap) wrap.style.display = "block";
    var titleEl = document.getElementById("chart-title");
    if (titleEl && chart.title) titleEl.textContent = chart.title;
    var ctx = canvas.getContext("2d");
    var ds = (chart.datasets || []).map(function (d) {
      return {
        label: d.label,
        data: d.data,
        borderColor: d.color || "#2563eb",
        backgroundColor: d.fill ? hexA(d.color || "#2563eb", 0.15) : "transparent",
        fill: !!d.fill,
        tension: 0.25,
        pointRadius: 0,
        borderWidth: 2,
      };
    });
    if (charts.main) charts.main.destroy();
    charts.main = new Chart(ctx, {
      type: chart.type || "line",
      data: { labels: chart.labels || [], datasets: ds },
      options: {
        responsive: true,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { position: "bottom", labels: { boxWidth: 12, font: { size: 12 } } },
          tooltip: {
            callbacks: {
              label: function (c) {
                var raw = c.parsed.y;
                var isMoney = (spec.outputs || []).some(function (o) {
                  return o.format === "currency";
                });
                return c.dataset.label + ": " + (isMoney && typeof raw === "number"
                  ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(raw)
                  : raw);
              },
            },
          },
        },
        scales: {
          x: { title: { display: !!chart.xLabel, text: chart.xLabel || "" } },
          y: { title: { display: !!chart.yLabel, text: chart.yLabel || "" }, ticks: { callback: function (v) {
            var money = (spec.outputs || []).some(function (o) { return o.format === "currency"; });
            if (money && Math.abs(v) >= 1000) return "$" + (v / 1000).toFixed(v % 1000 ? 1 : 0) + "k";
            return v;
          } } },
        },
      },
    });
  }
  function hexA(hex, a) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h.split("").map(function (x) { return x + x; }).join("");
    var r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
    return "rgba(" + r + "," + g + "," + b + "," + a + ")";
  }

  function compute() {
    var inputs = readInputs();
    var fn = new Function("inputs", "return (" + spec.compute + ")(inputs);");
    var res;
    try { res = fn(inputs); } catch (e) { console.error(e); return; }
    var out = res.out || {};
    (spec.outputs || []).forEach(function (o) {
      var el = document.getElementById("out-" + o.id);
      if (el) el.textContent = fmt(out[o.id], o.format, o.decimals);
    });
    if (res.chart) renderChart(res.chart);
  }

  function build() {
    var inputsEl = document.getElementById("calc-inputs");
    var outputsEl = document.getElementById("calc-outputs");
    var groups = {};
    spec.inputs.forEach(function (inp) {
      var g = inp.group || "Inputs";
      (groups[g] = groups[g] || []).push(inp);
    });
    Object.keys(groups).forEach(function (g) {
      var gt = document.createElement("div");
      gt.className = "calc-group-title";
      gt.textContent = g;
      inputsEl.appendChild(gt);
      groups[g].forEach(function (inp) { inputsEl.appendChild(inputRow(inp)); });
    });
    var grid = document.createElement("div");
    grid.className = "result-grid";
    (spec.outputs || []).forEach(function (o) {
      var card = document.createElement("div");
      card.className = "result-card" + (o.highlight ? " hl" : "");
      card.innerHTML = '<div class="rl">' + esc(o.label) + '</div><div class="rv" id="out-' + o.id + '">—</div>';
      grid.appendChild(card);
    });
    outputsEl.appendChild(grid);

    // wire events
    spec.inputs.forEach(function (inp) {
      var el = document.getElementById("in-" + inp.id);
      if (el) el.addEventListener("input", function () {
        if (inp.type === "range") {
          var v = document.getElementById("rv-" + inp.id);
          if (v) v.textContent = (inp.unit === "%" ? el.value + "%" : el.value);
        }
        compute();
      });
    });
    compute();
  }

  function inputRow(inp) {
    var row = document.createElement("div");
    row.className = "input-row";
    var unit = inp.unit ? '<span class="unit">' + esc(inp.unit) + "</span>" : "";
    var field;
    if (inp.type === "select") {
      var opts = (inp.options || []).map(function (o) {
        return '<option value="' + esc(o.value) + '"' + (o.value == inp.default ? " selected" : "") + ">" + esc(o.label) + "</option>";
      }).join("");
      field = '<select id="in-' + inp.id + '">' + opts + "</select>";
    } else if (inp.type === "range") {
      field =
        '<div class="field"><input type="range" id="in-' + inp.id + '" min="' + (inp.min != null ? inp.min : 0) +
        '" max="' + (inp.max != null ? inp.max : 100) + '" step="' + (inp.step != null ? inp.step : 1) + '" value="' + inp.default + '">' +
        ' <span class="range-val" id="rv-' + inp.id + '">' + (inp.unit === "%" ? inp.default + "%" : inp.default) + "</span></div>";
    } else {
      field = '<div class="field"><input type="number" id="in-' + inp.id + '" value="' + inp.default +
        '" step="' + (inp.step != null ? inp.step : "any") + '" min="' + (inp.min != null ? inp.min : "") + '">' + unit + "</div>";
    }
    row.innerHTML = "<label>" + esc(inp.label) + (inp.optional ? " (optional)" : "") + "</label>" + field;
    return row;
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
