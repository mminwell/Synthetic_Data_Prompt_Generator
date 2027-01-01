/* Guided Start blank form for Build a company. */
(() => {
  const ui = window.COMPANY_UI;
  if (!ui) return;
  const v = ui.view, host = $("#coBlank", v), store = ui.store;
  const KEY = "company.blank";
  let F = null, built = null;

  const save = () => { try { store.set(KEY, JSON.stringify(F)); } catch (e) {} };
  const cities = cc => String((COUNTRIES[cc] || [])[7] || "").split(",").map(s => s.trim()).filter(Boolean);
  const countries = () => COMPANY.countriesOf(F);
  const fieldErr = (field, items) => items.filter(x => x.field === field).map(x => `<div class="${x.level === "error" ? "guard-err" : "guard-warn"}">${esc(x.message)}</div>`).join("");

  const read = () => {
    if (!F) return;
    F.name = $("#bkName", host).value;
    F.industry = $("#bkInd", host).value;
    F.size = $("#bkSize", host).value;
    F.hq = $("#bkHq", host).value;
    F.other = [...new Set($$("[data-other]:checked", host).map(x => x.dataset.other))].filter(c => c !== F.hq);
    F.founded = +$("#bkYear", host).value;
    COMPANY.INCLUDE.forEach(k => { F.include[k] = $(`[data-inc="${k}"]`, host).checked; });
    if ($("#bkSeed", host)) F.seed = +$("#bkSeed", host).value || 1;
    if (!F.detail) F.detail = {};
    $$("[data-detail]", host).forEach(x => { F.detail[x.dataset.detail] = x.getAttribute("aria-pressed") === "true"; });
    if ($("[data-vcat]", host)) F.vendorCats = $$("[data-vcat]:checked", host).map(x => x.dataset.vcat);
    if ($("[data-vdata]", host)) F.vendorData = $$("[data-vdata]:checked", host).map(x => x.dataset.vdata);
    if ($("[data-vmix]", host)) { F.vendorMix = {}; $$("[data-vmix]", host).forEach(x => { F.vendorMix[x.dataset.vmix] = +x.value; }); }
    if ($("#bkVendSpread", host)) F.vendorSpread = $("#bkVendSpread").value;
    if ($("#bkVendReal", host)) F.realVendorNames = $("#bkVendReal").checked;
    if ($("[data-acat]", host)) F.appCats = $$("[data-acat]:checked", host).map(x => x.dataset.acat);
    if ($("[data-adata]", host)) F.appData = $$("[data-adata]:checked", host).map(x => x.dataset.adata);
    if ($("[data-amix]", host)) { F.appMix = {}; $$("[data-amix]", host).forEach(x => { F.appMix[x.dataset.amix] = +x.value; }); }
    if ($("[data-host]", host)) { F.hostMix = {}; $$("[data-host]", host).forEach(x => { F.hostMix[x.dataset.host] = +x.value; }); }
    if ($("#bkAppReal", host)) F.realAppNames = $("#bkAppReal").checked;
    if ($("[data-stype]", host)) F.siteTypes = $$("[data-stype]:checked", host).map(x => x.dataset.stype);
    if ($("[data-htype]", host)) { F.hrTypes = {}; $$("[data-htype]", host).forEach(x => { F.hrTypes[x.dataset.htype] = +x.value; }); }
    if ($("[data-hstat]", host)) { F.hrStatus = {}; $$("[data-hstat]", host).forEach(x => { F.hrStatus[x.dataset.hstat] = +x.value; }); }
    if ($("[data-cloud]", host)) F.cmdbClouds = $$("[data-cloud]:checked", host).map(x => x.dataset.cloud);
    if ($("#bkDepth", host)) F.depth = +$("#bkDepth").value;
    if ($("#bkUnits", host)) F.unitCount = +$("#bkUnits").value;
    if ($("#bkSpread", host)) F.spread = $("#bkSpread").value;
    if ($("#bkHead", host)) F.headcount = +$("#bkHead").value;
    if ($("#bkVendN", host)) F.vendorN = +$("#bkVendN").value;
    if ($("#bkAppN", host)) F.appN = +$("#bkAppN").value;
    if ($("#bkInet", host)) F.internet = +$("#bkInet").value;
    const picked = $$("[data-city]:checked", host).map(x => ({ cc: x.dataset.cc, city: x.dataset.city }));
    if ($("[data-city]", host)) {
      const need = countries().filter(cc => !picked.some(p => p.cc === cc));
      need.forEach(cc => { const city = cities(cc)[0]; if (city) picked.push({ cc, city }); });
      const used = new Set();
      F.sites = picked.map((p, i) => {
        const place = GEN.place(p.cc, p.city);
        let id = `LOC-${p.cc}-${cityCode(p.city)}`, n = 2;
        while (used.has(id)) id = `LOC-${p.cc}-${cityCode(p.city)}${n++}`;
        used.add(id);
        return { id, name: GEN.siteName(place.city || p.city, i === 0), type: i === 0 ? "Headquarters" : "Office",
          city: place.city || p.city, state: place.state || "", country: p.cc, staff: 1,
          currency: GEN.meta(p.cc).currency, time_zone: place.tz, legal_entity: GEN.entity(F.name || "Company", p.cc) };
      });
    }
    F.roles = COMPANY.rolesFor(F);
    if (!F.vendorCats) F.vendorCats = VENDORS_GEN.catsFor(F.industry);
    if (!F.vendorData) F.vendorData = VENDORS_GEN.dataFor(F.industry);
    if (!F.appCats) F.appCats = APPLICATIONS_GEN.catsFor(F.industry);
    if (!F.appData) F.appData = APPLICATIONS_GEN.dataFor(F.industry);
  };

  const complete = {
    company: () => String(F.name || "").trim() && F.industry && F.size && F.hq,
    facilities: () => F.include.facilities === false || (F.sites || []).length,
    units: () => F.include.units === false || (+F.unitCount > 0 && +F.depth > 0),
    hr: () => F.include.hr === false || +F.headcount > 0,
    vendors: () => F.include.vendors === false || +F.vendorN > 0,
    applications: () => F.include.applications === false || +F.appN > 0,
  };
  const unlocked = key => {
    const order = ["company", ...COMPANY.SECTION_ORDER];
    const i = order.indexOf(key);
    for (let j = 0; j < i; j++) {
      const k = order[j];
      if (k !== "company" && F.include[k] === false) continue;
      if (!complete[k] || !complete[k]()) return false;
    }
    return true;
  };

  const summary = (items, model) => {
    const sites = (model.sites || []).length;
    return `<div class="panel blank-side"><h3>Live summary</h3>
<div class="stats" style="margin-top:12px">
<span class="badge badge-neutral">Headcount ${F.include.hr === false ? 0 : F.headcount}</span>
<span class="badge badge-neutral">Sites ${F.include.facilities === false ? 0 : sites}</span>
<span class="badge badge-neutral">Units ${F.include.units === false ? 0 : F.unitCount}</span>
<span class="badge badge-neutral">Vendors ${F.include.vendors === false ? 0 : F.vendorN}</span>
<span class="badge badge-neutral">Apps ${F.include.applications === false ? 0 : F.appN}</span>
<span class="badge badge-neutral">CIs ${F.include.cmdb === false ? 0 : "from apps and sites"}</span>
</div>
<div class="hint">Seed ${F.seed}. Domain ${esc((GEN.slug(F.name) || "company") + ".example")}.</div>
<h3 style="margin-top:16px">Guardrails</h3>
${items.length ? items.map(x => `<div class="${x.level === "error" ? "guard-err" : "guard-warn"}">${esc(x.message)}</div>`).join("") : '<div class="hint">No issues.</div>'}
</div>`;
  };

  const render = () => {
    if (!F) return;
    const model = COMPANY.formModel(F);
    const items = COMPANY.guard(model);
    const inds = Object.entries(UNITS_GEN.INDUSTRIES);
    const sizes = Object.entries(COMPANY.SIZE);
    const pool = SORTED.filter(c => ["US", "GB", "CA", "DE", "IE", "FR", "NL", "AU", "IN", "JP", "SG", "ES", "SE", "CH"].includes(c) || c === F.hq || (F.other || []).includes(c));
    const surprise = k => `<button class="btn btn-secondary${(F.surprised || {})[k] ? " btn-surprised" : ""}" type="button" data-surprise="${k}">Surprise Me</button>`;
    const more = k => `<button class="btn btn-ghost" type="button" data-detail="${k}" aria-pressed="${!!(F.detail || {})[k]}">${(F.detail || {})[k] ? "Less detail" : "More detail"}</button>`;
    const checks = (attr, items, selected, label) => items.map(k => `<label class="opt"><input type="checkbox" ${attr}="${k}" ${selected.includes(k) ? "checked" : ""}><span>${esc(label(k))}</span></label>`).join("");
    const mix = (attr, obj) => `<div class="mix">${Object.entries(obj || {}).map(([k, val]) => `<span>${esc(k)}</span><span class="row" style="gap:6px"><input class="input num" type="number" min="0" max="100" ${attr}="${esc(k)}" value="${val}">%</span>`).join("")}</div>`;
    const sect = (key, title, body) => {
      if (key !== "company" && F.include[key] === false) return "";
      const on = unlocked(key);
      const surprised = !!(F.surprised || {})[key];
      return `<section data-sec="${key}" class="${surprised ? "sec-surprised" : ""}" ${on ? "" : "inert"} style="${on ? "" : "opacity:.55"}"><div class="sh spread"><div><div class="eyebrow">${title}</div><h2>${title}${surprised ? ' <span class="badge badge-accent">Surprised</span>' : ""}</h2></div><div class="row">${surprise(key)}</div></div><div class="panel">${on ? body : '<div class="hint">Finish the section above to unlock this one.</div>'}</div></section>`;
    };
    const cityBoxes = countries().map(cc => `<div><div class="lbl">${esc(COUNTRIES[cc][0])}</div>${cities(cc).map(city => {
      const on = (F.sites || []).some(s => s.country === cc && (s.city === city || s.city === GEN.place(cc, city).city));
      return `<label class="opt"><input type="checkbox" data-city="${esc(city)}" data-cc="${cc}" ${on ? "checked" : ""}><span>${esc(city)}</span></label>`;
    }).join("")}</div>`).join("");

    if (!F.surprised) F.surprised = {};
    if (!F.detail) F.detail = {};
    host.innerHTML = `<div class="row" style="margin-bottom:16px">
<button class="btn btn-secondary${F.surprised.all ? " btn-surprised" : ""}" type="button" id="bkSurprise">Surprise Me</button>
<button class="btn btn-secondary" type="button" id="bkOver">Start over</button>
</div>
<div class="blank-layout"><div>
${sect("company", "Company", `<div class="grid g2">
<div><label class="lbl" for="bkName">Company name</label><input class="input" id="bkName" value="${esc(F.name)}">${fieldErr("name", items)}</div>
<div><label class="lbl">Email domain</label><input class="input" value="${esc((GEN.slug(F.name) || "company") + ".example")}" disabled></div>
<div><label class="lbl" for="bkInd">Industry</label><select class="input" id="bkInd">${inds.map(([k, x]) => `<option value="${k}" ${k === F.industry ? "selected" : ""}>${esc(x.label)}</option>`).join("")}</select></div>
<div><label class="lbl" for="bkSize">Size band</label><select class="input" id="bkSize">${sizes.map(([k, x]) => `<option value="${k}" ${k === F.size ? "selected" : ""}>${esc(x.label)}</option>`).join("")}</select></div>
<div><label class="lbl" for="bkHq">HQ country</label><select class="input" id="bkHq">${SORTED.map(c => `<option value="${c}" ${c === F.hq ? "selected" : ""}>${esc(COUNTRIES[c][0])}</option>`).join("")}</select></div>
<div><div class="spread"><label class="lbl" for="bkYear">Founding year: <span id="bkYearN">${F.founded}</span></label>${more("company")}</div><input id="bkYear" type="range" min="1970" max="2024" value="${F.founded}" style="width:100%"></div>
</div>
${F.detail.company ? `<div class="more-box"><div class="lbl">All countries</div><div class="grid g3">${SORTED.filter(c => c !== F.hq).map(c => `<label class="opt"><input type="checkbox" data-other="${c}" ${(F.other || []).includes(c) ? "checked" : ""}><span>${esc(COUNTRIES[c][0])}</span></label>`).join("")}</div></div>` : ""}
<div style="margin-top:16px"><div class="lbl">Other countries</div><div class="grid g3">${pool.filter(c => c !== F.hq).map(c => `<label class="opt"><input type="checkbox" data-other="${c}" ${(F.other || []).includes(c) ? "checked" : ""}><span>${esc(COUNTRIES[c][0])}</span></label>`).join("")}</div>${fieldErr("hq", items)}</div>
<div style="margin-top:16px"><div class="lbl">What to build</div><div class="grid g3">${[["facilities", "Facilities"], ["units", "Business Units"], ["hr", "HR"], ["vendors", "Vendors"], ["applications", "Applications"], ["cmdb", "CMDB"]].map(([k, l]) => `<label class="opt"><input type="checkbox" data-inc="${k}" ${F.include[k] !== false ? "checked" : ""}><span>${l}</span></label>`).join("")}</div></div>
<div class="hint" style="margin-top:12px">Governance roles created automatically: ${COMPANY.rolesFor(F).map(r => esc(r.title)).join(", ")}.</div>${fieldErr("roles", items)}`)}
${sect("facilities", "Facilities", `<div class="spread"><span class="lbl" style="margin:0">Sites</span>${more("facilities")}</div><div class="grid g2">${cityBoxes}</div>${F.detail.facilities ? `<div class="more-box"><div class="lbl">Site types</div>${checks("data-stype", ["Headquarters", "Office", "Data Center", "Warehouse", "Lab", "Coworking"], F.siteTypes || ["Headquarters", "Office"], k => k)}</div>` : ""}${fieldErr("sites", items)}`)}
${sect("units", "Business Units", `<div class="grid g3">
<div><label class="lbl" for="bkDepth">Hierarchy depth</label><select class="input" id="bkDepth"><option value="1" ${F.depth == 1 ? "selected" : ""}>Divisions only</option><option value="2" ${F.depth == 2 ? "selected" : ""}>Divisions and business units</option><option value="3" ${F.depth == 3 ? "selected" : ""}>Divisions, business units and departments</option></select></div>
<div><div class="spread"><label class="lbl" for="bkUnits">Number of units: <span>${F.unitCount}</span></label>${more("units")}</div><input id="bkUnits" type="range" min="4" max="80" value="${F.unitCount}" style="width:100%"></div>
<div><label class="lbl" for="bkSpread">Spread</label><select class="input" id="bkSpread">${UNITS_GEN.SPREADS.map(([k, l]) => `<option value="${k}" ${k === F.spread ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div>
</div>${F.detail.units ? `<div class="more-box hint">Depth, unit count and spread are the Business Units controls. Countries come from the Company card.</div>` : ""}${fieldErr("units", items)}`)}
${sect("hr", "HR", `<div class="spread"><label class="lbl" for="bkHead">Headcount: <span>${F.headcount}</span></label>${more("hr")}</div><input id="bkHead" type="range" min="${COMPANY.SIZE[F.size].min}" max="${COMPANY.SIZE[F.size].max}" value="${F.headcount}" style="width:100%">${F.detail.hr ? `<div class="more-box grid g2"><div><h3>Employment type</h3>${mix("data-htype", F.hrTypes)}</div><div><h3>Employment status</h3>${mix("data-hstat", F.hrStatus)}</div></div>` : ""}${fieldErr("headcount", items)}${fieldErr("hr", items)}`)}
${sect("vendors", "Vendors", `<div class="spread"><label class="lbl" for="bkVendN">Number of vendors: <span>${F.vendorN}</span></label>${more("vendors")}</div><input id="bkVendN" type="range" min="1" max="80" value="${F.vendorN}" style="width:100%"><div class="hint">Categories and data types follow the industry preset.</div>${F.detail.vendors ? `<div class="more-box"><div class="grid g2"><div><h3>Vendor categories</h3>${checks("data-vcat", VENDORS_GEN.catsFor(F.industry), F.vendorCats || [], k => VENDORS_GEN.CATS[k])}</div><div><h3>Data types vendors can access</h3>${checks("data-vdata", VENDORS_GEN.dataFor(F.industry), F.vendorData || [], k => VENDORS_GEN.DTYPES[k])}</div></div><h3 style="margin-top:12px">Risk tier mix</h3>${mix("data-vmix", F.vendorMix)}<div class="grid g2" style="margin-top:12px"><div><label class="lbl" for="bkVendSpread">Spread across countries</label><select class="input" id="bkVendSpread">${UNITS_GEN.SPREADS.map(([k, l]) => `<option value="${k}" ${k === (F.vendorSpread || "hq") ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div></div><label class="opt"><input type="checkbox" id="bkVendReal" ${F.realVendorNames ? "checked" : ""}><span>Use well-known real vendor names</span></label></div>` : ""}${fieldErr("vendors", items)}`)}
${sect("applications", "Applications", `<div class="grid g2"><div><div class="spread"><label class="lbl" for="bkAppN">Number of applications: <span>${F.appN}</span></label>${more("applications")}</div><input id="bkAppN" type="range" min="1" max="60" value="${F.appN}" style="width:100%"></div>
<div><label class="lbl" for="bkInet">Internet-facing share: <span>${F.internet}</span>%</label><input id="bkInet" type="range" min="0" max="100" value="${F.internet}" style="width:100%"></div></div>${F.detail.applications ? `<div class="more-box"><div class="grid g2"><div><h3>Application categories</h3>${checks("data-acat", APPLICATIONS_GEN.catsFor(F.industry), F.appCats || [], k => APPLICATIONS_GEN.CATS[k])}</div><div><h3>Data types applications can handle</h3>${checks("data-adata", APPLICATIONS_GEN.dataFor(F.industry), F.appData || [], k => VENDORS_GEN.DTYPES[k])}</div></div><div class="grid g2" style="margin-top:12px"><div><h3>In-house versus SaaS</h3>${mix("data-host", F.hostMix)}</div><div><h3>Criticality mix</h3>${mix("data-amix", F.appMix)}</div></div><label class="opt"><input type="checkbox" id="bkAppReal" ${F.realAppNames ? "checked" : ""}><span>Use well-known real product names</span></label></div>` : ""}${fieldErr("applications", items)}`)}
${sect("cmdb", "CMDB", `<div class="spread"><p class="hint" style="margin:0">Configuration items are built from the applications, sites and people above, using the company builder.</p>${more("cmdb")}</div>${F.detail.cmdb ? `<div class="more-box"><div class="lbl">Cloud providers</div>${checks("data-cloud", ["AWS", "Azure", "Google Cloud", "Oracle Cloud"], F.cmdbClouds || ["AWS"], k => k)}</div>` : ""}`)}
<section><div class="sh"><div class="eyebrow">Build</div><h2>Generate and check</h2></div><div class="panel">
<div class="row build-bar"><button class="btn btn-primary" type="button" id="bkBuild" ${items.some(x => x.level === "error") ? "disabled" : ""}>Build company</button>
<button class="btn btn-secondary" type="button" id="bkYaml">Download as YAML</button>
<span class="hint" id="bkStat" style="margin:0"></span>
<div class="seed-end"><label class="lbl" for="bkSeed">Seed</label><input class="input" id="bkSeed" type="number" min="1" value="${F.seed}" style="width:140px"></div></div>
<div class="err" id="bkErr" hidden></div>
<div id="bkOut" hidden></div>
</div></section>
</div>${summary(items, model)}</div>`;
    enhance();
    save();
  };

  const show = () => {
    host.hidden = false; $("#coProfileRest", v).hidden = true; v.classList.add("blank-on");
    $("#coSum", v).innerHTML = ""; $("#coDown", v).disabled = true;
  };
  const hide = () => { host.hidden = true; $("#coProfileRest", v).hidden = false; v.classList.remove("blank-on"); F = null; };

  const start = (form) => {
    let saved = null;
    try { saved = JSON.parse(store.get(KEY) || "null"); } catch (e) {}
    F = form || (saved && saved.name ? saved : COMPANY.blankDefaults());
    if (!F.surprised) F.surprised = {};
    if (!F.detail) F.detail = {};
    store.set("company.start", "blank");
    const sel = $("#coEx", v); if (sel) sel.value = "blank";
    show(); render();
  };

  const build = async () => {
    read();
    const err = $("#bkErr", host), stat = $("#bkStat", host);
    err.hidden = true; stat.textContent = "Building…";
    try {
      await GEN.load("vendor/js-yaml.min.js");
      const P = await COMPANY.toProfile(F);
      const text = COMPANY.dumpProfile(P);
      built = { P, text };
      await COMPANY.prepare(P);
      const ctx = COMPANY.run(P, { seed: F.seed, profileName: `${COMPANY.slug(F.name)}.profile.yaml`, modules: COMPANY.modulesFor(F.include), exact: true });
      const files = COMPANY.files(ctx);
      const ok = COMPANY.ok(ctx);
      $("#bkOut", host).hidden = false;
      $("#bkOut", host).innerHTML = `<h3 style="margin-top:20px">Validation report <span class="badge ${ok ? "badge-success" : "badge-warning"}">${ok ? `All ${ctx.checks.length} checks pass` : "Some checks fail"}</span></h3>
<div style="overflow-x:auto;margin-top:8px"><table><thead><tr><th>Check</th><th>Result</th><th>Detail</th></tr></thead><tbody>${ctx.checks.map(c => `<tr><td>${esc(c.name)}</td><td>${c.ok ? "Pass" : "Fail"}</td><td class="hint">${esc(c.detail)}</td></tr>`).join("")}</tbody></table></div>
<div class="row" style="margin-top:16px"><button class="btn btn-primary" type="button" id="bkZip" ${ok ? "" : "disabled"}>Download .zip</button><button class="btn btn-secondary" type="button" id="bkXlsx" ${ok ? "" : "disabled"}>Excel workbook</button></div>`;
      $("#bkZip", host).onclick = () => ok && GEN.download(`${COMPANY.slug(F.name)}_seed${F.seed}.zip`, GEN.zip(files));
      $("#bkXlsx", host).onclick = () => {
        if (!ok) return;
        const tables = Object.entries(ctx.tables).map(([n, t]) => ({ name: n.replace(/\.csv$/, ""), cols: t.cols, rows: t.rows }));
        GEN.saveTables("xlsx", `${COMPANY.slug(F.name)}_seed${F.seed}`, tables);
      };
      store.set("company.profile", JSON.stringify({ text, name: `${COMPANY.slug(F.name)}.profile.yaml` }));
      stat.textContent = `${ctx.people.length} people · seed ${F.seed}`;
    } catch (e) {
      err.hidden = false; err.textContent = e.message; stat.textContent = "";
    }
  };

  const refreshLive = () => {
    const model = COMPANY.formModel(F), items = COMPANY.guard(model);
    const side = $(".blank-side", host);
    if (side) side.outerHTML = summary(items, model);
    const btn = $("#bkBuild", host);
    if (btn) btn.disabled = items.some(x => x.level === "error");
    const yearN = $("#bkYearN", host); if (yearN) yearN.textContent = F.founded;
    $$("[data-sec]", host).forEach(sec => {
      const on = !!(F.surprised || {})[sec.dataset.sec];
      sec.classList.toggle("sec-surprised", on);
      const badge = sec.querySelector(".badge-accent");
      if (!on && badge && badge.textContent === "Surprised") badge.remove();
      const sbtn = sec.querySelector("[data-surprise]");
      if (sbtn) sbtn.classList.toggle("btn-surprised", on);
    });
    const top = $("#bkSurprise", host);
    if (top) top.classList.toggle("btn-surprised", !!(F.surprised || {}).all);
    save();
  };
  const clearSurprise = e => {
    const sec = e.target.closest("[data-sec]")?.dataset.sec;
    if (!F.surprised) F.surprised = {};
    if (sec) F.surprised[sec] = false;
    F.surprised.all = false;
  };
  host.addEventListener("input", e => {
    if (!F) return;
    if (e.target.closest("[data-detail]")) return;
    clearSurprise(e);
    if (e.target.id === "bkName" || e.target.type === "range" || e.target.id === "bkSeed" || e.target.classList.contains("num")) {
      read(); refreshLive();
      const dom = host.querySelector('input[disabled]');
      if (dom && e.target.id === "bkName") dom.value = `${GEN.slug(F.name) || "company"}.example`;
      return;
    }
    read(); render();
  });
  host.addEventListener("change", e => {
    if (!F) return;
    if (e.target.id === "bkInd") {
      F.industry = e.target.value;
      F.vendorCats = VENDORS_GEN.catsFor(F.industry);
      F.vendorData = VENDORS_GEN.dataFor(F.industry);
      F.appCats = APPLICATIONS_GEN.catsFor(F.industry);
      F.appData = APPLICATIONS_GEN.dataFor(F.industry);
    }
    clearSurprise(e);
    if (e.target.id === "bkName") { read(); refreshLive(); return; }
    read(); render();
  });
  host.addEventListener("click", e => {
    if (!F) return;
    const detailBtn = e.target.closest("[data-detail]");
    if (detailBtn) {
      if (!F.detail) F.detail = {};
      F.detail[detailBtn.dataset.detail] = !F.detail[detailBtn.dataset.detail];
      render();
      return;
    }
    if (e.target.closest("#bkSurprise") || e.target.closest("[data-surprise]")) {
      const sec = (e.target.closest("[data-surprise]") || {}).dataset?.surprise || "all";
      const seed = 1 + Math.floor(Math.random() * 99999999);
      F = COMPANY.surprise(F, seed, sec === "company" ? "company" : sec);
      if (!F.surprised) F.surprised = {};
      if (sec === "all") {
        F.surprised.all = true;
        ["company", ...COMPANY.SECTION_ORDER].forEach(k => { if (k === "company" || F.include[k] !== false) F.surprised[k] = true; });
      } else F.surprised[sec] = true;
      render();
    }
    if (e.target.closest("#bkOver")) { try { localStorage.removeItem(KEY); localStorage.removeItem("company.profile"); } catch (x) {} start(); }
    if (e.target.closest("#bkBuild")) build();
    if (e.target.closest("#bkYaml")) {
      (async () => {
        read();
        await GEN.load("vendor/js-yaml.min.js");
        const P = await COMPANY.toProfile(F);
        GEN.download(`${COMPANY.slug(F.name)}.profile.yaml`, COMPANY.dumpProfile(P), "text/yaml");
      })().catch(err => { const el = $("#bkErr", host); el.hidden = false; el.textContent = err.message; });
    }
  });

  window.BLANK = {
    start: () => start(),
    hide,
    load: (guided) => start({ ...COMPANY.blankDefaults(guided), ...guided }),
  };

  try {
    if (window.PENDING_GUIDED && window.PENDING_GUIDED !== true) start(window.PENDING_GUIDED);
    else if (store.get("company.start") === "blank" || window.PENDING_GUIDED === true) start();
  } catch (e) {}
})();
