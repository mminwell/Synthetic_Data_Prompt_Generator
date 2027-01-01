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
    F.other = $$("[data-other]:checked", host).map(x => x.dataset.other).filter(c => c !== F.hq);
    F.founded = +$("#bkYear", host).value;
    COMPANY.INCLUDE.forEach(k => { F.include[k] = $(`[data-inc="${k}"]`, host).checked; });
    F.seed = +$("#bkSeed", host).value || 1;
    COMPANY.INCLUDE.concat(["company"]).forEach(k => { F.locks[k] = !!($(`[data-lock="${k}"]`, host) || {}).checked; });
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
    F.vendorCats = VENDORS_GEN.catsFor(F.industry);
    F.vendorData = VENDORS_GEN.dataFor(F.industry);
    F.appCats = APPLICATIONS_GEN.catsFor(F.industry);
    F.appData = APPLICATIONS_GEN.dataFor(F.industry);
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
    const lock = k => `<label class="opt sec-lock" style="padding:0"><input type="checkbox" data-lock="${k}" ${F.locks[k] ? "checked" : ""}><span>Lock</span></label>`;
    const surprise = k => `<button class="btn btn-ghost" type="button" data-surprise="${k}">Surprise Me</button>`;
    const sect = (key, title, body) => {
      if (key !== "company" && F.include[key] === false) return "";
      const on = unlocked(key);
      return `<section data-sec="${key}" ${on ? "" : "inert"} style="${on ? "" : "opacity:.55"}"><div class="sh spread"><div><div class="eyebrow">${title}</div><h2>${title}</h2></div><div class="row">${surprise(key)}${lock(key)}</div></div><div class="panel">${on ? body : '<div class="hint">Finish the section above to unlock this one.</div>'}</div></section>`;
    };
    const cityBoxes = countries().map(cc => `<div><div class="lbl">${esc(COUNTRIES[cc][0])}</div>${cities(cc).map(city => {
      const on = (F.sites || []).some(s => s.country === cc && (s.city === city || s.city === GEN.place(cc, city).city));
      return `<label class="opt"><input type="checkbox" data-city="${esc(city)}" data-cc="${cc}" ${on ? "checked" : ""}><span>${esc(city)}</span></label>`;
    }).join("")}</div>`).join("");

    host.innerHTML = `<div class="row" style="margin-bottom:16px">
<button class="btn btn-secondary" type="button" id="bkSurprise">Surprise Me</button>
<button class="btn btn-ghost" type="button" id="bkOver">Start over</button>
<span class="hint" style="margin:0">Seed <input class="input" id="bkSeed" type="number" min="1" value="${F.seed}" style="width:120px;display:inline-block"></span>
</div>
<div class="blank-layout"><div>
${sect("company", "Company", `<div class="grid g2">
<div><label class="lbl" for="bkName">Company name</label><input class="input" id="bkName" value="${esc(F.name)}">${fieldErr("name", items)}</div>
<div><label class="lbl">Email domain</label><input class="input" value="${esc((GEN.slug(F.name) || "company") + ".example")}" disabled></div>
<div><label class="lbl" for="bkInd">Industry</label><select class="input" id="bkInd">${inds.map(([k, x]) => `<option value="${k}" ${k === F.industry ? "selected" : ""}>${esc(x.label)}</option>`).join("")}</select></div>
<div><label class="lbl" for="bkSize">Size band</label><select class="input" id="bkSize">${sizes.map(([k, x]) => `<option value="${k}" ${k === F.size ? "selected" : ""}>${esc(x.label)}</option>`).join("")}</select></div>
<div><label class="lbl" for="bkHq">HQ country</label><select class="input" id="bkHq">${SORTED.map(c => `<option value="${c}" ${c === F.hq ? "selected" : ""}>${esc(COUNTRIES[c][0])}</option>`).join("")}</select></div>
<div><label class="lbl" for="bkYear">Founding year: <span id="bkYearN">${F.founded}</span></label><input id="bkYear" type="range" min="1970" max="2024" value="${F.founded}" style="width:100%"></div>
</div>
<div style="margin-top:16px"><div class="lbl">Other countries</div><div class="grid g3">${pool.filter(c => c !== F.hq).map(c => `<label class="opt"><input type="checkbox" data-other="${c}" ${(F.other || []).includes(c) ? "checked" : ""}><span>${esc(COUNTRIES[c][0])}</span></label>`).join("")}</div>${fieldErr("hq", items)}</div>
<div style="margin-top:16px"><div class="lbl">What to build</div><div class="grid g3">${[["facilities", "Facilities"], ["units", "Business Units"], ["hr", "HR"], ["vendors", "Vendors"], ["applications", "Applications"], ["cmdb", "CMDB"]].map(([k, l]) => `<label class="opt"><input type="checkbox" data-inc="${k}" ${F.include[k] !== false ? "checked" : ""}><span>${l}</span></label>`).join("")}</div></div>
<div class="hint" style="margin-top:12px">Governance roles created automatically: ${COMPANY.rolesFor(F).map(r => esc(r.title)).join(", ")}.</div>${fieldErr("roles", items)}`)}
${sect("facilities", "Facilities", `<div class="grid g2">${cityBoxes}</div>${fieldErr("sites", items)}`)}
${sect("units", "Business Units", `<div class="grid g3">
<div><label class="lbl" for="bkDepth">Hierarchy depth</label><select class="input" id="bkDepth"><option value="1" ${F.depth == 1 ? "selected" : ""}>Divisions only</option><option value="2" ${F.depth == 2 ? "selected" : ""}>Divisions and business units</option><option value="3" ${F.depth == 3 ? "selected" : ""}>Divisions, business units and departments</option></select></div>
<div><label class="lbl" for="bkUnits">Number of units: <span>${F.unitCount}</span></label><input id="bkUnits" type="range" min="4" max="80" value="${F.unitCount}" style="width:100%"></div>
<div><label class="lbl" for="bkSpread">Spread</label><select class="input" id="bkSpread">${UNITS_GEN.SPREADS.map(([k, l]) => `<option value="${k}" ${k === F.spread ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div>
</div>${fieldErr("units", items)}`)}
${sect("hr", "HR", `<label class="lbl" for="bkHead">Headcount: <span>${F.headcount}</span></label><input id="bkHead" type="range" min="${COMPANY.SIZE[F.size].min}" max="${COMPANY.SIZE[F.size].max}" value="${F.headcount}" style="width:100%">${fieldErr("headcount", items)}${fieldErr("hr", items)}`)}
${sect("vendors", "Vendors", `<label class="lbl" for="bkVendN">Number of vendors: <span>${F.vendorN}</span></label><input id="bkVendN" type="range" min="1" max="80" value="${F.vendorN}" style="width:100%"><div class="hint">Categories and data types follow the industry preset.</div>${fieldErr("vendors", items)}`)}
${sect("applications", "Applications", `<div class="grid g2"><div><label class="lbl" for="bkAppN">Number of applications: <span>${F.appN}</span></label><input id="bkAppN" type="range" min="1" max="60" value="${F.appN}" style="width:100%"></div>
<div><label class="lbl" for="bkInet">Internet-facing share: <span>${F.internet}</span>%</label><input id="bkInet" type="range" min="0" max="100" value="${F.internet}" style="width:100%"></div></div>${fieldErr("applications", items)}`)}
${sect("cmdb", "CMDB", `<p class="hint" style="margin:0">Configuration items are built from the applications, sites and people above, using the company builder.</p>`)}
<section><div class="sh"><div class="eyebrow">Build</div><h2>Generate and check</h2></div><div class="panel">
<div class="row"><button class="btn btn-primary" type="button" id="bkBuild" ${items.some(x => x.level === "error") ? "disabled" : ""}>Build company</button>
<button class="btn btn-secondary" type="button" id="bkYaml">Download as YAML</button>
<span class="hint" id="bkStat" style="margin:0"></span></div>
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
    if (!F.locks) F.locks = {};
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
    save();
  };
  host.addEventListener("input", e => {
    if (!F) return;
    if (e.target.id === "bkName" || e.target.type === "range" || e.target.id === "bkSeed") {
      read(); refreshLive();
      const dom = host.querySelector('input[disabled]');
      if (dom && e.target.id === "bkName") dom.value = `${GEN.slug(F.name) || "company"}.example`;
      return;
    }
    read(); render();
  });
  host.addEventListener("change", e => {
    if (!F) return;
    if (e.target.id === "bkName") { read(); refreshLive(); return; }
    read(); render();
  });
  host.addEventListener("click", e => {
    if (!F) return;
    if (e.target.closest("#bkSurprise") || e.target.closest("[data-surprise]")) {
      const sec = (e.target.closest("[data-surprise]") || {}).dataset?.surprise || "all";
      const seed = 1 + Math.floor(Math.random() * 99999999);
      F = COMPANY.surprise(F, seed, sec === "company" ? "company" : sec);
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
