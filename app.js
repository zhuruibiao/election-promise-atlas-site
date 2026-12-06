"use strict";
(() => {
  const rows = [
    ...window.ATLAS_NATIONAL,
    ...window.ATLAS_AU_REGIONAL,
    ...window.ATLAS_AU_CITY_TRACKERS,
    ...window.ATLAS_REGIONAL,
  ];
  const measures = {
    any: "Fully or partly delivered",
    full: "Fully delivered",
    law: "Legislative completion",
  };
  const levels = ["National", "State / regional", "Local"];
  const geographies = ["Australia", "International", "All"];
  const groupNames = [
    "Election term",
    "Country comparison",
    "Study sample",
    "Cross-country benchmark",
  ];
  const $ = (id) => document.getElementById(id);
  const format = (n) => n.toLocaleString("en-AU");
  const safe = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const fold = (s) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const defaults = {
    geo: "Australia",
    level: "National",
    metric: "any",
    view: "Chart",
    q: "",
    jurisdiction: "",
    id: "au-2010",
  };
  const params = new URLSearchParams(location.search);
  const state = Object.fromEntries(
    Object.entries(defaults).map(([k, v]) => [k, params.get(k) ?? v]),
  );
  if (!geographies.includes(state.geo)) state.geo = defaults.geo;
  if (![...levels, "All levels"].includes(state.level))
    state.level = defaults.level;
  if (!["Chart", "Table"].includes(state.view)) state.view = defaults.view;
  let visible = [];
  function isAustralianSubnational() {
    return (
      state.geo === "Australia" &&
      ["State / regional", "Local"].includes(state.level)
    );
  }
  function changeScope(geo, level) {
    Object.assign(state, { geo, level, jurisdiction: "" });
    if (isAustralianSubnational()) state.metric = "full";
  }
  function updateJurisdictions(records) {
    const active = isAustralianSubnational();
    $("au-picker").hidden = !active;
    const places = active
      ? [...new Set(records.map((r) => r.jurisdiction))].sort()
      : [];
    if (!places.includes(state.jurisdiction)) state.jurisdiction = "";
    if (!active) return records;
    const city = state.level === "Local";
    $("au-picker-label").textContent = city
      ? "City or council"
      : "State or territory";
    $("au-scope-note").textContent = city
      ? "Each result covers selected promises made by a mayor or their ticket. A zero means the source marked none of that sample fully delivered by the assessment date."
      : "Records cover different elections and reporting dates. Some assess an entire platform and others only a portfolio or an initial action plan.";
    const select = $("jurisdiction");
    select.replaceChildren(
      new Option(
        city
          ? "All covered cities and councils"
          : "All covered states and territories",
        "",
      ),
    );
    for (const place of places) select.add(new Option(place, place));
    select.value = state.jurisdiction;
    return state.jurisdiction
      ? records.filter((r) => r.jurisdiction === state.jurisdiction)
      : records;
  }
  function inScope(row, geo, level) {
    const matchesGeo =
      geo === "All" ||
      (geo === "Australia"
        ? row.country === "Australia"
        : row.country !== "Australia" && row.id !== "cpp-13");
    return matchesGeo && (level === "All levels" || row.level === level);
  }
  function recordName(r) {
    if (
      r.group === "Country comparison" ||
      r.group === "Cross-country benchmark"
    )
      return r.jurisdiction;
    if (r.level !== "National") return r.jurisdiction + " · " + r.government;
    return r.government;
  }
  function rowSubtitle(r) {
    return [
      r.country === "Multiple countries" ? "" : r.country,
      r.period,
      r.estimated ? "Estimate" : "",
      r.country === "Australia" && r.level !== "National" ? r.kind : "",
    ]
      .filter(Boolean)
      .join(" · ");
  }
  function press(container, value) {
    for (const button of $(container).querySelectorAll("button"))
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.value === value),
      );
  }
  function writeState() {
    const url = new URL(location.href);
    for (const [k, v] of Object.entries(state)) {
      if (v && v !== defaults[k]) url.searchParams.set(k, v);
      else url.searchParams.delete(k);
    }
    try {
      history.replaceState(null, "", url);
    } catch {
      /* Local file viewers can disallow URL changes. */
    }
  }
  function renderEvidence(record) {
    const aside = $("evidence");
    if (!record) {
      aside.innerHTML =
        '<p class="kicker">Record detail</p><h3>No record selected</h3><p class="muted">A matching result will show its source and pledge count here.</p>';
      return;
    }
    const info = [
      ["Government", record.government],
      ["Period", record.period],
      ["Level", record.level],
      [
        "Sample",
        record.n === null
          ? "Not published"
          : format(record.n) + " " + (record.unit || "pledges"),
      ],
      [
        "Count",
        record.k === null
          ? "Numerator unpublished here"
          : format(record.k) + " of " + format(record.n),
      ],
      ["Evidence", record.kind],
    ];
    aside.innerHTML =
      '<p class="kicker">Record detail</p><h3>' +
      safe(record.jurisdiction) +
      '</h3><p class="stat">' +
      record.rate +
      '%</p><p class="measure-name">' +
      measures[record.metric] +
      (record.estimated ? " · estimate" : "") +
      "</p><dl>" +
      info
        .map(
          ([label, value]) =>
            "<div><dt>" + label + "</dt><dd>" + safe(value) + "</dd></div>",
        )
        .join("") +
      '</dl><p class="note">' +
      safe(record.note) +
      '</p><a class="source-link" target="_blank" rel="noopener" href="' +
      safe(record.url) +
      '">' +
      safe(record.source) +
      "</a>" +
      (record.scopeUrl
        ? '<br><a class="source-link" target="_blank" rel="noopener" href="' +
          safe(record.scopeUrl) +
          '">' +
          safe(record.scopeLabel || "Original plan and sample size") +
          "</a>"
        : "");
  }
  function rowButton(r) {
    return (
      '<button type="button" class="record-row" data-record="' +
      safe(r.id) +
      '" aria-pressed="' +
      (r.id === state.id) +
      '" aria-controls="evidence"><span class="row-name"><strong>' +
      safe(recordName(r)) +
      "</strong><small>" +
      safe(rowSubtitle(r)) +
      '</small></span><span class="track" aria-hidden="true"><i class="fill" style="width:' +
      r.rate +
      '%"></i></span><b class="rate">' +
      r.rate +
      "%</b></button>"
    );
  }
  function renderChart() {
    const axis =
      '<div class="axis" aria-hidden="true"><span><i>0%</i><i>50%</i><i>100%</i></span></div>';
    return (
      '<div class="plot">' +
      axis +
      groupNames
        .map((group) => {
          const records = visible.filter((r) => r.group === group);
          return records.length
            ? '<h4 class="group">' +
                safe(group) +
                "</h4>" +
                records.map(rowButton).join("")
            : "";
        })
        .join("") +
      "</div>"
    );
  }
  function renderTable() {
    return (
      '<div class="table-wrap"><table class="data-table"><thead><tr><th scope="col">Record &amp; period</th><th scope="col">Sample size</th><th scope="col">Rate</th></tr></thead><tbody>' +
      visible
        .map(
          (r) =>
            '<tr class="' +
            (r.id === state.id ? "chosen" : "") +
            '"><td><button type="button" class="inline" data-record="' +
            safe(r.id) +
            '" aria-controls="evidence" aria-pressed="' +
            (r.id === state.id) +
            '">' +
            safe(recordName(r)) +
            "</button><br><small>" +
            safe(rowSubtitle(r)) +
            "</small></td><td>" +
            (r.n === null ? "Not published" : format(r.n)) +
            "</td><td>" +
            r.rate +
            "%</td></tr>",
        )
        .join("") +
      "</tbody></table></div>"
    );
  }
  function render() {
    const scoped = updateJurisdictions(
      rows.filter((r) => inScope(r, state.geo, state.level)),
    );
    const available = Object.keys(measures).filter((key) =>
      scoped.some((r) => r.metric === key),
    );
    if (available.length && !available.includes(state.metric))
      state.metric = available[0];
    $("metric").innerHTML = available.length
      ? available
          .map(
            (key) =>
              '<option value="' + key + '">' + measures[key] + "</option>",
          )
          .join("")
      : "<option>No measure available</option>";
    $("metric").disabled = !available.length;
    if (available.length) $("metric").value = state.metric;
    $("level").value = state.level;
    $("chart-title").textContent = isAustralianSubnational()
      ? state.level === "Local"
        ? "Australian city and council results"
        : "Australian state and territory results"
      : "Delivery rates";
    $("query").value = state.q;
    press("geos", state.geo);
    press("views", state.view);
    const query = fold(state.q.trim());
    visible = scoped.filter(
      (r) =>
        r.metric === state.metric &&
        fold(
          [
            r.country,
            r.jurisdiction,
            r.government,
            r.period,
            r.source,
            r.group,
            r.kind,
          ].join(" "),
        ).includes(query),
    );
    const active = visible.find((r) => r.id === state.id) ?? visible[0];
    state.id = active?.id ?? "";
    $("summary").textContent =
      visible.length +
      " " +
      (visible.length === 1 ? "record" : "records") +
      (available.length ? " · " + measures[state.metric] : "");
    $("download").disabled = !visible.length;
    if (visible.length)
      $("chart").innerHTML =
        state.view === "Chart" ? renderChart() : renderTable();
    else {
      const message = scoped.length
        ? "No records match these filters."
        : "No verified result for this geography and government level is included in this edition.";
      $("chart").innerHTML =
        '<div class="empty"><p>' +
        message +
        '</p><button type="button" class="outline" id="reset">Reset filters</button></div>';
      $("reset").onclick = () => {
        Object.assign(state, defaults);
        render();
      };
    }
    renderEvidence(active);
    writeState();
  }
  function renderCoverage() {
    $("coverage").innerHTML =
      '<table class="matrix"><caption>Records by geography and government level</caption><thead><tr><th scope="col">Geography</th>' +
      levels.map((l) => '<th scope="col">' + safe(l) + "</th>").join("") +
      "</tr></thead><tbody>" +
      geographies
        .slice(0, 2)
        .map(
          (geo) =>
            '<tr><th scope="row">' +
            geo +
            "</th>" +
            levels
              .map((level) => {
                const count = rows.filter((r) => inScope(r, geo, level)).length;
                return (
                  '<td><button class="inline" type="button" data-geo="' +
                  geo +
                  '" data-level="' +
                  level +
                  '" aria-label="' +
                  geo +
                  ", " +
                  level +
                  ", " +
                  count +
                  ' records">' +
                  (count
                    ? count + " " + (count === 1 ? "record" : "records")
                    : "No data") +
                  "</button></td>"
                );
              })
              .join("") +
            "</tr>",
        )
        .join("") +
      "</tbody></table>";
  }
  $("chart").addEventListener("click", (e) => {
    const button = e.target.closest("[data-record]");
    if (!button) return;
    state.id = button.dataset.record;
    for (const other of $("chart").querySelectorAll("[data-record]")) {
      other.setAttribute("aria-pressed", String(other === button));
      other.closest("tr")?.classList.toggle("chosen", other === button);
    }
    renderEvidence(visible.find((r) => r.id === state.id));
    writeState();
    if (matchMedia("(max-width:750px)").matches)
      $("evidence").scrollIntoView({ block: "start" });
  });
  for (const [id, key] of [
    ["geos", "geo"],
    ["views", "view"],
  ]) {
    $(id).addEventListener("click", (e) => {
      const button = e.target.closest("button");
      if (button) {
        if (key === "geo") changeScope(button.dataset.value, state.level);
        else state[key] = button.dataset.value;
        render();
      }
    });
  }
  $("level").onchange = (e) => {
    changeScope(state.geo, e.target.value);
    render();
  };
  $("jurisdiction").onchange = (e) => {
    state.jurisdiction = e.target.value;
    render();
  };
  $("metric").onchange = (e) => {
    state.metric = e.target.value;
    render();
  };
  $("query").oninput = (e) => {
    state.q = e.target.value;
    render();
  };
  $("coverage").onclick = (e) => {
    const b = e.target.closest("[data-geo]");
    if (!b) return;
    changeScope(b.dataset.geo, b.dataset.level);
    state.q = "";
    render();
    $("level").focus();
    $("explorer").scrollIntoView({ block: "start" });
  };
  $("open-method").onclick = () => $("methods").showModal();
  $("close-method").onclick = () => $("methods").close();
  $("download").onclick = () => {
    const keys = [
      "id",
      "country",
      "jurisdiction",
      "level",
      "government",
      "period",
      "metric",
      "rate",
      "n",
      "k",
      "unit",
      "group",
      "kind",
      "source",
      "url",
      "scopeUrl",
      "estimated",
      "note",
    ];
    const quote = (value) =>
      '"' + String(value ?? "").replaceAll('"', '""') + '"';
    const lines = [
      keys.join(","),
      ...visible.map((r) =>
        keys
          .map((k) =>
            quote(
              k === "metric"
                ? measures[r.metric]
                : k === "unit"
                  ? r.unit || "pledges"
                  : r[k],
            ),
          )
          .join(","),
      ),
    ];
    const url = URL.createObjectURL(
      new Blob(["\uFEFF" + lines.join("\r\n")], {
        type: "text/csv;charset=utf-8;",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "election-promise-atlas.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  renderCoverage();
  render();
})();
