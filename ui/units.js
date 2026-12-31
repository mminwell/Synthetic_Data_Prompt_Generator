/* Business Units quick dataset page: pick-based controls, generate, prompt, export. */
(() => {
  const v = document.createElement("div");
  v.className = "view"; v.id = "view-units"; v.hidden = true;
  const inds = Object.entries(UNITS_GEN.INDUSTRIES);
  v.innerHTML = `<div class="eyebrow">Data type</div><h1>Business Units</h1>
<p class="sub">A fictional company hierarchy: divisions, business units and departments, with leaders, cost centers, headcount and locations. IDs match the company builder so later vendor and application files can link here.</p>
<section><div class="sh"><div class="eyebrow">01 — Scope</div><h2>What kind of company?</h2></div><div class="panel">
<div class="callout profile-only" style="margin-bottom:20px">Using the shared company profile: <b class="psum" style="font-weight:500"></b>. <a href="#home" style="color:var(--gray-700)">Edit on Home</a></div>
<div class="grid g3">
<div><label class="lbl" for="buInd">Industry preset</label><select class="input" id="buInd">${inds.map(([k, x]) => `<option value="${k}">${esc(x.label)}</option>`).join("")}</select></div>
<div><label class="lbl" for="buDepth">Hierarchy depth</label><select class="input" id="buDepth"><option value="1">Divisions only</option><option value="2" selected>Divisions and business units</option><option value="3">Divisions, business units and departments</option></select></div>
<div><label class="lbl" for="buN">Number of units</label><input class="input" id="buN" type="number" min="1" max="200" step="1" value="40"><div class="hint">Whole number from 1 to 200.</div></div>
<div><label class="lbl" for="buSpread">Spread across locations</label><select class="input" id="buSpread">${UNITS_GEN.SPREADS.map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join("")}</select></div>
<div class="no-profile"><label class="lbl" for="buCo">Fictional company name</label><input class="input" id="buCo" value="Meridian Works"></div>
<div class="no-profile"><label class="lbl" for="buDom">Company email domain</label><input class="input" id="buDom" value="meridianworks.example"></div>
<div class="no-profile"><label class="lbl" for="buAsof">“Today” for the data</label><input class="input" id="buAsof" type="date"></div>
<div><label class="lbl" for="buFmt">Output format (for the prompt)</label><select class="input" id="buFmt"><option value="csv">CSV (opens in Excel / Sheets)</option><option value="xlsx">Excel workbook (.xlsx)</option><option value="sql">SQL (PostgreSQL / Supabase)</option><option value="json">JSON</option><option value="md">Markdown table</option></select></div>
<div><label class="lbl" for="buSeed">Random seed</label><div class="row" style="gap:6px;flex-wrap:nowrap"><input class="input" id="buSeed" type="number" min="1" value="2026"><button class="icon-btn" id="buDice" type="button" title="New random seed" aria-label="New random seed"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.2" fill="currentColor"/></svg></button></div><div class="hint">Same settings + seed = same data.</div></div>
</div>
<div class="warn" id="buFlags" hidden></div>
</div></section>
<section><div class="sh"><div class="eyebrow">02 — Geography</div><h2>Where do the units sit?</h2></div><div class="panel">
<div class="profile-only"><p class="hint" style="margin:0 0 12px;font-size:14px">Countries, shares and offices come from the company profile. <a href="#home" style="color:var(--gray-700)">Edit on Home</a></p><div style="overflow-x:auto"><table><thead><tr><th>Country</th><th>Share</th><th>Sites</th></tr></thead><tbody class="pgeo"></tbody></table></div></div>
<div class="no-profile geo"></div>
</div></section>
<section><div class="sh"><div class="eyebrow">03 — Generate</div><h2>Get your data</h2></div>
<div class="panel"><div class="gen-bar"><button class="btn btn-primary gen" type="button">Generate data</button><button class="btn btn-secondary showprompt" type="button">Generate prompt</button><span class="hint gstat" style="margin:0"></span></div>
<div class="gerr err" hidden></div>
<div class="gout" hidden><div class="spread" style="margin-top:20px"><div class="stats"></div><div class="row" style="gap:8px"><span class="lbl" style="margin:0">Download</span>${[["csv", "CSV"], ["xlsx", "Excel"], ["sql", "SQL"], ["json", "JSON"], ["md", "Markdown"]].map(([f, l]) => `<button class="btn btn-secondary dl" type="button" data-dl="${f}"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12m0 0l-5-5m5 5l5-5M4 21h16"/></svg>${l}</button>`).join("")}</div></div>
<div class="preview"><table><thead></thead><tbody></tbody></table></div><div class="hint pvn"></div></div></div></section>`;
  $("#main").appendChild(v);

  const nav = document.createElement("a");
  nav.className = "nav"; nav.href = "#units"; nav.dataset.nav = "units"; nav.textContent = "Business Units";
  $("#side").appendChild(nav);
  $("#typeCards").insertAdjacentHTML("afterbegin", `<div class="panel card"><h3>Business Units</h3><p>A company hierarchy with divisions, business units and departments, leaders, cost centers, headcount and locations.</p><a class="btn btn-secondary" href="#units">Open Business Units →</a></div>`);

  $("#buAsof").value = new Date().toISOString().slice(0, 10);
  const geo = createGeo($(".geo", v), { counts: false });
  const G = () => P.on ? P.geo : geo;
  const readCount = () => {
    const raw = $("#buN").value.trim();
    if (raw === "") return "";
    if (!/^\d+$/.test(raw)) return raw;
    return +raw;
  };
  const b = { cfg: { id: "units", title: "Business Units" }, v, geo, n: () => { const n = readCount(); return Number.isInteger(n) ? n : 0; }, result: null, tab: "business_units" };

  const settings = () => {
    const g = G();
    const company = P.on ? P.company : ($("#buCo").value.trim() || "Meridian Works");
    return {
      n: readCount(),
      seed: +$("#buSeed").value || 1,
      asof: P.on ? P.asof : $("#buAsof").value,
      company,
      domain: P.on ? P.domain : ($("#buDom").value.trim() || "meridianworks.example"),
      industry: $("#buInd").value,
      depth: +$("#buDepth").value,
      spread: $("#buSpread").value,
      primary: g.primary(),
      countries: g.sel.map(cc => ({ cc, sites: g.sites().filter(s => s.cc === cc) })),
    };
  };
  b.settings = settings;
  b.sig = () => JSON.stringify(settings());

  const showFlags = flags => {
    const el = $("#buFlags");
    el.hidden = !flags.length;
    el.innerHTML = flags.length ? `<b>These settings contradict each other.</b> ${flags.map(esc).join(" ")}` : "";
  };

  b.update = () => {
    const S = settings(), g = G();
    $(".psum", v).textContent = `${P.company} · ${P.domain} · ${g.sel.length} countries`;
    if (P.on) $(".pgeo", v).innerHTML = g.sel.map(c => `<tr><td>${esc(COUNTRIES[c][0])}</td><td class="m">${g.alloc[c] ?? 0}%</td><td class="m">${g.sites().filter(s => s.cc === c).map(s => s.id).join(", ") || "—"}</td></tr>`).join("");
    const flags = UNITS_GEN.validate(S);
    showFlags(flags);
    const fmt = $("#buFmt").value;
    b.prompt = UNITS_GEN.prompt(S, fmt);
    b.promptStats = `${b.prompt.split(/\s+/).length.toLocaleString()} words · ${S.countries.length} countries`;
    b.fields = UNITS_GEN.COLS;
    b.layout = [{ name: "business_units", pk: "id", fks: [], cols: UNITS_GEN.COLS }];
    b.ctx = { n: S.n, fmt, company: S.company, domain: S.domain, asof: S.asof, g };
    if (MODAL.b === b) renderModal();
    if (b.result) {
      const stale = b.sig() !== b.result.sig;
      $(".gstat", v).textContent = stale ? "Settings changed. Generate again to update the data." : b.result.note;
      $(".gstat", v).style.color = stale ? "var(--warning-ink)" : "";
    }
  };

  const render = () => {
    const r = b.result; if (!r) return;
    const rows = r.rows, cols = UNITS_GEN.COLS;
    $(".gout", v).hidden = false;
    const cnt = k => { const o = {}; rows.forEach(x => o[x[k]] = (o[x[k]] || 0) + 1); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
    $(".stats", v).innerHTML = `<span class="badge badge-success">${rows.length.toLocaleString()} rows</span>` +
      ["level", "location"].map(k => cnt(k).slice(0, 8).map(([a, n]) => `<span class="badge badge-neutral">${esc(a || "—")} ${n}</span>`).join("")).join("");
    $(".preview thead", v).innerHTML = `<tr>${cols.map(c => `<th>${c}</th>`).join("")}</tr>`;
    $(".preview tbody", v).innerHTML = rows.slice(0, 50).map(x => `<tr>${cols.map(c => `<td>${esc(x[c])}</td>`).join("")}</tr>`).join("");
    $(".pvn", v).textContent = `Showing the first ${Math.min(50, rows.length)} of ${rows.length.toLocaleString()} rows. Downloads include every row.`;
  };

  b.generate = async () => {
    const btn = $(".gen", v), er = $(".gerr", v), S = settings();
    er.hidden = true;
    const flags = UNITS_GEN.validate(S);
    showFlags(flags);
    if (flags.length) { er.hidden = false; er.textContent = flags[0]; return; }
    btn.disabled = true; btn.textContent = "Generating…"; $(".gstat", v).textContent = "";
    try {
      const t0 = performance.now(), res = await UNITS_GEN.generate(S);
      res.sig = JSON.stringify(S);
      res.note = `${res.rows.length.toLocaleString()} business units in ${((performance.now() - t0) / 1000).toFixed(1)}s · seed ${S.seed}`;
      b.result = res; render(); changed();
    } catch (err) {
      er.hidden = false; er.textContent = err.flags ? err.flags.join(" ") : ("Something went wrong: " + err.message);
    } finally { btn.disabled = false; btn.textContent = "Generate data"; }
  };

  b.download = fmt => {
    const r = b.result; if (!r) return;
    GEN.save(fmt, `business_units_${r.rows.length}_seed${JSON.parse(r.sig).seed}`, "business_units", UNITS_GEN.COLS, r.rows, "id")
      .catch(err => { const er = $(".gerr", v); er.hidden = false; er.textContent = "Download failed: " + err.message; });
  };
  b.tablesOut = () => [{ name: "business_units", pk: "id", fks: [], cols: UNITS_GEN.COLS, rows: b.result.rows }];

  v.addEventListener("click", e => {
    if (e.target.closest("#buDice")) { $("#buSeed").value = 1 + Math.floor(Math.random() * 99999); changed(); }
    if (e.target.closest(".showprompt")) openPrompt(b);
    if (e.target.closest(".gen")) b.generate();
    const dl = e.target.closest("[data-dl]"); if (dl) b.download(dl.dataset.dl);
  });

  B.units = b;
})();
