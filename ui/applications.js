/* Applications quick dataset page: pick-based controls, generate, prompt, export. */
(() => {
  const v = document.createElement("div");
  v.className = "view"; v.id = "view-applications"; v.hidden = true;
  const inds = Object.entries(UNITS_GEN.INDUSTRIES);
  v.innerHTML = `<div class="eyebrow">Data type</div><h1>Applications</h1>
<p class="sub">A fictional application inventory: categories, hosting, internet exposure, owners, data types, criticality and recovery targets. IDs match the company builder. Owning units match Business Units, and SaaS vendors match Vendors, from the same seed, industry and countries.</p>
<section><div class="sh"><div class="eyebrow">01 — Scope</div><h2>What kind of applications?</h2></div><div class="panel">
<div class="callout profile-only" style="margin-bottom:20px">Using the shared company profile: <b class="psum" style="font-weight:500"></b>. <a href="#home" style="color:var(--gray-700)">Edit on Home</a></div>
<div class="grid g3">
<div><label class="lbl" for="apInd">Industry preset</label><select class="input" id="apInd">${inds.map(([k, x]) => `<option value="${k}">${esc(x.label)}</option>`).join("")}</select></div>
<div><label class="lbl" for="apN">Number of applications</label><input class="input" id="apN" type="number" min="1" max="500" step="1" value="40"><div class="hint">Whole number from 1 to 500.</div></div>
<div><label class="lbl" for="apInet">Internet-facing share</label><input class="input" id="apInet" type="number" min="0" max="100" step="1" value="${APPLICATIONS_GEN.INTERNET_DEFAULT}"><div class="hint">Whole number from 0 to 100.</div></div>
<div class="no-profile"><label class="lbl" for="apCo">Fictional company name</label><input class="input" id="apCo" value="Meridian Works"></div>
<div class="no-profile"><label class="lbl" for="apDom">Company email domain</label><input class="input" id="apDom" value="meridianworks.example"></div>
<div class="no-profile"><label class="lbl" for="apAsof">“Today” for the data</label><input class="input" id="apAsof" type="date"></div>
<div><label class="lbl" for="apFmt">Output format (for the prompt)</label><select class="input" id="apFmt"><option value="csv">CSV (opens in Excel / Sheets)</option><option value="xlsx">Excel workbook (.xlsx)</option><option value="sql">SQL (PostgreSQL / Supabase)</option><option value="json">JSON</option><option value="md">Markdown table</option></select></div>
<div><label class="lbl" for="apSeed">Random seed</label><div class="row" style="gap:6px;flex-wrap:nowrap"><input class="input" id="apSeed" type="number" min="1" value="2026"><button class="icon-btn" id="apDice" type="button" title="New random seed" aria-label="New random seed"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.2" fill="currentColor"/></svg></button></div><div class="hint">Same settings + seed = same data.</div></div>
</div>
<label class="opt" style="margin-top:16px;padding-left:0"><input type="checkbox" id="apReal"><span><b style="font-weight:500">Use well-known real product names</b><small>Off by default. Names such as Workday or Salesforce may appear on SaaS apps. Nothing recorded about them is true. Any domain or URL still uses .example.</small></span></label>
<div class="warn" id="apFlags" hidden></div>
</div></section>
<section><div class="sh"><div class="eyebrow">02 — Categories and data</div><h2>Which applications and data?</h2></div>
<div class="grid g2">
<div class="panel"><div class="spread"><h3>Application categories</h3><span class="badge badge-neutral" id="apCatN"></span></div><div id="apCats" style="margin-top:8px"></div></div>
<div class="panel"><div class="spread"><h3>Data types applications can handle</h3><span class="badge badge-neutral" id="apDatN"></span></div><div id="apData" style="margin-top:8px"></div></div>
</div>
<div class="grid g2" style="margin-top:16px">
<div class="panel"><div class="spread"><h3>In-house versus SaaS</h3><span class="badge" id="apHostTot"></span></div>
<div class="mix">${APPLICATIONS_GEN.HOSTS.map(t => `<span>${t === "In-house" ? "Built in-house" : "SaaS"}</span><span class="row" style="gap:6px"><input class="input num" type="number" min="0" max="100" data-host="${t}" value="${APPLICATIONS_GEN.HOST_DEFAULT[t]}">%</span>`).join("")}</div>
<div class="hint">Shares must add up to 100%.</div></div>
<div class="panel"><div class="spread"><h3>Criticality mix</h3><span class="badge" id="apMixTot"></span></div>
<div class="mix">${APPLICATIONS_GEN.TIERS.map(t => `<span>${t}</span><span class="row" style="gap:6px"><input class="input num" type="number" min="0" max="100" data-tier="${t}" value="${APPLICATIONS_GEN.MIX_DEFAULT[t]}">%</span>`).join("")}</div>
<div class="hint">Shares must add up to 100%.</div></div>
</div>
</section>
<section><div class="sh"><div class="eyebrow">03 — Geography</div><h2>Where does the company operate?</h2></div><div class="panel">
<div class="profile-only"><p class="hint" style="margin:0 0 12px;font-size:14px">Countries, shares and offices come from the company profile. <a href="#home" style="color:var(--gray-700)">Edit on Home</a></p><div style="overflow-x:auto"><table><thead><tr><th>Country</th><th>Share</th><th>Sites</th></tr></thead><tbody class="pgeo"></tbody></table></div></div>
<div class="no-profile geo"></div>
</div></section>
<section><div class="sh"><div class="eyebrow">04 — Generate</div><h2>Get your data</h2></div>
<div class="panel"><div class="gen-bar"><button class="btn btn-primary gen" type="button">Generate data</button><button class="btn btn-secondary showprompt" type="button">Generate prompt</button><span class="hint gstat" style="margin:0"></span></div>
<div class="gerr err" hidden></div>
<div class="gout" hidden><div class="spread" style="margin-top:20px"><div class="stats"></div><div class="row" style="gap:8px"><span class="lbl" style="margin:0">Download</span>${[["csv", "CSV"], ["xlsx", "Excel"], ["sql", "SQL"], ["json", "JSON"], ["md", "Markdown"]].map(([f, l]) => `<button class="btn btn-secondary dl" type="button" data-dl="${f}"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12m0 0l-5-5m5 5l5-5M4 21h16"/></svg>${l}</button>`).join("")}</div></div>
<div class="preview"><table><thead></thead><tbody></tbody></table></div><div class="hint pvn"></div></div></div></section>`;
  $("#main").appendChild(v);

  const nav = document.createElement("a");
  nav.className = "nav"; nav.href = "#applications"; nav.dataset.nav = "applications"; nav.textContent = "Applications";
  $("#side").appendChild(nav);
  $("#typeCards").insertAdjacentHTML("beforeend", `<div class="panel card"><h3>Applications</h3><p>An application inventory with categories, hosting, internet exposure, owners, data types, criticality, recovery targets and vendor links.</p><a class="btn btn-secondary" href="#applications">Open Applications →</a></div>`);

  $("#apAsof").value = new Date().toISOString().slice(0, 10);
  const geo = createGeo($(".geo", v), { counts: false });
  const G = () => P.on ? P.geo : geo;
  const readNum = id => {
    const raw = $(id).value.trim();
    if (raw === "") return "";
    if (!/^\d+$/.test(raw)) return raw;
    return +raw;
  };
  const fillChecks = () => {
    const ind = $("#apInd").value;
    const cats = APPLICATIONS_GEN.catsFor(ind), data = APPLICATIONS_GEN.dataFor(ind);
    $("#apCats").innerHTML = cats.map(k => `<label class="opt" style="padding:5px 8px"><input type="checkbox" data-cat="${k}" checked><span>${esc(APPLICATIONS_GEN.CATS[k])}</span></label>`).join("");
    $("#apData").innerHTML = data.map(k => `<label class="opt" style="padding:5px 8px"><input type="checkbox" data-dtype="${k}" checked><span>${esc(VENDORS_GEN.DTYPES[k])}</span></label>`).join("");
  };
  fillChecks();
  const b = { cfg: { id: "applications", title: "Applications" }, v, geo, n: () => { const n = readNum("#apN"); return Number.isInteger(n) ? n : 0; }, result: null, tab: "applications" };

  const settings = () => {
    const g = G();
    const company = P.on ? P.company : ($("#apCo").value.trim() || "Meridian Works");
    const mix = {}, hostMix = {};
    APPLICATIONS_GEN.TIERS.forEach(t => { mix[t] = +$(`[data-tier="${t}"]`, v).value; });
    APPLICATIONS_GEN.HOSTS.forEach(t => { hostMix[t] = +$(`[data-host="${t}"]`, v).value; });
    return {
      n: readNum("#apN"),
      seed: +$("#apSeed").value || 1,
      asof: P.on ? P.asof : $("#apAsof").value,
      company,
      domain: P.on ? P.domain : ($("#apDom").value.trim() || "meridianworks.example"),
      industry: $("#apInd").value,
      internet: readNum("#apInet"),
      realNames: $("#apReal").checked,
      categories: $$("[data-cat]:checked", v).map(x => x.dataset.cat),
      dataTypes: $$("[data-dtype]:checked", v).map(x => x.dataset.dtype),
      mix, hostMix,
      primary: g.primary(),
      countries: g.sel.map(cc => ({ cc, sites: g.sites().filter(s => s.cc === cc) })),
    };
  };
  b.settings = settings;
  b.sig = () => JSON.stringify(settings());

  const showFlags = (flags, warns) => {
    const el = $("#apFlags");
    const all = [...flags, ...warns];
    el.hidden = !all.length;
    if (!all.length) { el.innerHTML = ""; return; }
    el.innerHTML = flags.length
      ? `<b>These settings contradict each other.</b> ${flags.map(esc).join(" ")}${warns.length ? " " + warns.map(esc).join(" ") : ""}`
      : warns.map(esc).join(" ");
  };

  b.update = () => {
    const S = settings(), g = G();
    $(".psum", v).textContent = `${P.company} · ${P.domain} · ${g.sel.length} countries`;
    if (P.on) $(".pgeo", v).innerHTML = g.sel.map(c => `<tr><td>${esc(COUNTRIES[c][0])}</td><td class="m">${g.alloc[c] ?? 0}%</td><td class="m">${g.sites().filter(s => s.cc === c).map(s => s.id).join(", ") || "—"}</td></tr>`).join("");
    const flags = APPLICATIONS_GEN.validate(S), warns = APPLICATIONS_GEN.warnings(S);
    showFlags(flags, warns);
    badge($("#apHostTot"), APPLICATIONS_GEN.HOSTS.reduce((s, t) => s + (+S.hostMix[t] || 0), 0));
    badge($("#apMixTot"), APPLICATIONS_GEN.TIERS.reduce((s, t) => s + (+S.mix[t] || 0), 0));
    $("#apCatN").textContent = `${S.categories.length}/${APPLICATIONS_GEN.catsFor(S.industry).length}`;
    $("#apDatN").textContent = `${S.dataTypes.length}/${APPLICATIONS_GEN.dataFor(S.industry).length}`;
    const fmt = $("#apFmt").value;
    b.prompt = APPLICATIONS_GEN.prompt(S, fmt);
    b.promptStats = `${b.prompt.split(/\s+/).length.toLocaleString()} words · ${S.countries.length} countries`;
    b.fields = APPLICATIONS_GEN.COLS;
    b.layout = [{ name: "applications", pk: "id", fks: [], cols: APPLICATIONS_GEN.COLS }];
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
    const rows = r.rows, cols = APPLICATIONS_GEN.COLS;
    $(".gout", v).hidden = false;
    const cnt = k => { const o = {}; rows.forEach(x => o[x[k]] = (o[x[k]] || 0) + 1); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
    $(".stats", v).innerHTML = `<span class="badge badge-success">${rows.length.toLocaleString()} rows</span>` +
      ["criticality", "hosting", "category"].map(k => cnt(k).slice(0, 8).map(([a, n]) => `<span class="badge badge-neutral">${esc(a || "—")} ${n}</span>`).join("")).join("");
    $(".preview thead", v).innerHTML = `<tr>${cols.map(c => `<th>${c}</th>`).join("")}</tr>`;
    $(".preview tbody", v).innerHTML = rows.slice(0, 50).map(x => `<tr>${cols.map(c => `<td>${esc(x[c])}</td>`).join("")}</tr>`).join("");
    $(".pvn", v).textContent = `Showing the first ${Math.min(50, rows.length)} of ${rows.length.toLocaleString()} rows. Downloads include every row.`;
  };

  b.generate = async () => {
    const btn = $(".gen", v), er = $(".gerr", v), S = settings();
    er.hidden = true;
    const flags = APPLICATIONS_GEN.validate(S), warns = APPLICATIONS_GEN.warnings(S);
    showFlags(flags, warns);
    if (flags.length) { er.hidden = false; er.textContent = flags[0]; return; }
    btn.disabled = true; btn.textContent = "Generating…"; $(".gstat", v).textContent = "";
    try {
      const t0 = performance.now(), res = await APPLICATIONS_GEN.generate(S);
      res.sig = JSON.stringify(S);
      res.note = `${res.rows.length.toLocaleString()} applications in ${((performance.now() - t0) / 1000).toFixed(1)}s · seed ${S.seed}`;
      b.result = res; render(); changed();
    } catch (err) {
      er.hidden = false; er.textContent = err.flags ? err.flags.join(" ") : ("Something went wrong: " + err.message);
    } finally { btn.disabled = false; btn.textContent = "Generate data"; }
  };

  b.download = fmt => {
    const r = b.result; if (!r) return;
    GEN.save(fmt, `applications_${r.rows.length}_seed${JSON.parse(r.sig).seed}`, "applications", APPLICATIONS_GEN.COLS, r.rows, "id")
      .catch(err => { const er = $(".gerr", v); er.hidden = false; er.textContent = "Download failed: " + err.message; });
  };
  b.tablesOut = () => [{ name: "applications", pk: "id", fks: [], cols: APPLICATIONS_GEN.COLS, rows: b.result.rows }];

  v.addEventListener("click", e => {
    if (e.target.closest("#apDice")) { $("#apSeed").value = 1 + Math.floor(Math.random() * 99999); changed(); }
    if (e.target.closest(".showprompt")) openPrompt(b);
    if (e.target.closest(".gen")) b.generate();
    const dl = e.target.closest("[data-dl]"); if (dl) b.download(dl.dataset.dl);
  });
  $("#apInd").addEventListener("change", () => { fillChecks(); changed(); });

  B.applications = b;
})();
