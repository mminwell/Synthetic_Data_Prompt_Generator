/* Shared company guardrails. The guided form runs these live; the same rules
   stay in one place so they cannot drift from the builder's output checks. */
(() => {
  const EU = new Set(["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE"]);
  const SIZE = {
    startup: { label: "Startup (1–49)", min: 1, max: 49, units: [4, 16], depth: [1, 2] },
    small: { label: "Small (50–199)", min: 50, max: 199, units: [8, 40], depth: [2, 3] },
    mid: { label: "Mid-size (200–499)", min: 200, max: 499, units: [16, 60], depth: [2, 3] },
    large: { label: "Large (500–1,999)", min: 500, max: 1999, units: [24, 80], depth: [3, 3] },
    enterprise: { label: "Enterprise (2,000+)", min: 2000, max: 20000, units: [40, 120], depth: [3, 3] },
  };
  const INCLUDE = ["facilities", "units", "hr", "vendors", "applications", "cmdb"];
  const ORDER = ["facilities", "units", "hr", "vendors", "applications", "cmdb"];

  const countriesOf = F => [F.hq, ...(F.other || [])].filter(Boolean).filter((c, i, a) => a.indexOf(c) === i);
  const euPresent = F => countriesOf(F).some(c => EU.has(c) || c === "GB");
  const sizeOf = F => SIZE[F.size] || SIZE.small;

  const rolesFor = F => {
    const roles = [{ key: "ceo", title: "Chief Executive Officer" }, { key: "it_dir", title: "Director, Corporate IT" }];
    const band = F.size || "small";
    if (band !== "startup" || ["payroll", "saas", "federal", "healthcare"].includes(F.industry))
      roles.push({ key: "ciso", title: "Chief Information Security Officer" });
    if (euPresent(F)) roles.push({ key: "dpo", title: "Data Protection Officer" });
    if (F.industry === "healthcare") roles.push({ key: "hipaa_po", title: "HIPAA Privacy Officer" });
    if (F.industry === "federal") roles.push({ key: "fed_lead", title: "Facility Security Officer" });
    if (F.industry === "payroll") roles.push({ key: "cpo_privacy", title: "Chief Privacy Officer" });
    return roles;
  };

  const add = (out, level, field, message) => out.push({ level, field, message });

  COMPANY.SIZE = SIZE;
  COMPANY.INCLUDE = INCLUDE;
  COMPANY.SECTION_ORDER = ORDER;
  COMPANY.EU = EU;
  COMPANY.rolesFor = rolesFor;
  COMPANY.countriesOf = countriesOf;
  COMPANY.euPresent = euPresent;

  COMPANY.guard = F => {
    const out = [];
    const inc = F.include || {};
    const countries = countriesOf(F);
    const size = sizeOf(F);
    const sites = F.sites || [];
    const units = F.units || [];
    const vendors = F.vendors || [];
    const apps = F.apps || [];
    const titles = (F.roles || rolesFor(F)).map(r => (r.title || r).toLowerCase());
    const keys = new Set((F.roles || rolesFor(F)).map(r => r.key || r));

    if (!String(F.name || "").trim()) add(out, "error", "name", "Enter a fictional company name.");
    if (!F.industry) add(out, "error", "industry", "Choose an industry.");
    if (!F.size) add(out, "error", "size", "Choose a size band.");
    if (!F.hq) add(out, "error", "hq", "Choose a headquarters country.");
    if (F.industry === "federal" && !countries.includes("US"))
      add(out, "error", "hq", "A federal contractor needs the United States among its countries.");

    if (inc.facilities !== false) {
      const bad = sites.filter(s => s.country && !countries.includes(s.country));
      if (bad.length) add(out, "error", "sites", "These locations don't match the countries you selected.");
      for (const s of sites) {
        const meta = typeof GEN !== "undefined" && GEN.meta ? GEN.meta(s.country) : {};
        const place = typeof GEN !== "undefined" && GEN.place ? GEN.place(s.country, s.city) : {};
        if (s.currency && meta.currency && s.currency !== meta.currency)
          add(out, "error", "sites", `${s.city || s.id}: currency ${s.currency} does not match ${s.country}.`);
        if (s.time_zone && place.tz && s.time_zone !== place.tz)
          add(out, "error", "sites", `${s.city || s.id}: time zone ${s.time_zone} does not match ${s.city}.`);
        const ent = typeof GEN !== "undefined" && GEN.entity ? GEN.entity(F.name || "Company", s.country) : "";
        if (s.legal_entity && ent && s.legal_entity !== ent)
          add(out, "error", "sites", `${s.city || s.id}: legal entity does not match ${s.country}.`);
      }
    }

    if (inc.hr !== false) {
      const n = +F.headcount || 0;
      if (n && (n < size.min || n > size.max))
        add(out, "error", "headcount", `Headcount ${n} does not fit the ${size.label} size band.`);
      if (inc.facilities !== false && !sites.length)
        add(out, "error", "hr", "Staff with no site.");
      if (inc.facilities === false && !(F.sites || []).length)
        add(out, "error", "hr", "Staff with no site.");
      const staffed = new Set((F.staffSites || sites.map(s => s.id)).filter(Boolean));
      if (inc.facilities !== false) {
        for (const s of sites) if (!staffed.has(s.id) && !(+s.staff > 0))
          add(out, "warning", "sites", `${s.name || s.city || s.id} has no staff.`);
      }
    } else if (inc.facilities !== false && sites.length) {
      add(out, "warning", "sites", "Facilities are on and HR is off, so sites have no staff.");
    }

    if (inc.units !== false) {
      const depth = +F.depth || 0, n = +F.unitCount || 0;
      if (depth && (depth < size.depth[0] || depth > size.depth[1]))
        add(out, "error", "units", `Hierarchy depth ${depth} is impossible for a ${size.label} company.`);
      if (n && (n < size.units[0] || n > size.units[1]))
        add(out, "error", "units", `Unit count ${n} is impossible for a ${size.label} company.`);
      if (typeof UNITS_GEN !== "undefined" && depth && n && n < UNITS_GEN.minUnits(depth))
        add(out, "error", "units", `A depth-${depth} hierarchy needs at least ${UNITS_GEN.minUnits(depth)} units.`);
    }

    for (const r of rolesFor(F)) {
      if (![...keys].includes(r.key) && !titles.some(t => t.includes(r.title.toLowerCase().split(",")[0].toLowerCase()) || t.includes(r.key)))
        add(out, "error", "roles", `Missing governance role: ${r.title}.`);
    }
    if (euPresent(F) && !titles.some(t => /privacy|dpo|data protection/.test(t)) && !keys.has("dpo") && !keys.has("cpo_privacy"))
      add(out, "error", "roles", "EU data is present, so a privacy officer is required.");
    if (F.industry === "federal" && !(F.usPersons || countries.includes("US")))
      add(out, "error", "roles", "A federal contractor needs US persons.");

    const siteIds = new Set(sites.map(s => s.id));
    const unitIds = new Set(units.map(u => u.id || u.code));
    const vendorIds = new Set(vendors.map(v => v.id || v.code));
    if (inc.units === false) unitIds.add(F.companyCode || "CO");

    const mixSum = m => Object.values(m || {}).reduce((s, x) => s + (+x || 0), 0);
    if (inc.vendors !== false && F.vendorMix && mixSum(F.vendorMix) !== 100)
      add(out, "error", "vendors", `Risk tier mix adds up to ${mixSum(F.vendorMix)}%. It must add up to 100%.`);
    if (inc.vendors !== false && F.vendorCats && !F.vendorCats.length)
      add(out, "error", "vendors", "Choose at least one vendor category.");
    if (inc.applications !== false && F.hostMix && mixSum(F.hostMix) !== 100)
      add(out, "error", "applications", `In-house versus SaaS mix adds up to ${mixSum(F.hostMix)}%. It must add up to 100%.`);
    if (inc.applications !== false && F.appMix && mixSum(F.appMix) !== 100)
      add(out, "error", "applications", `Criticality mix adds up to ${mixSum(F.appMix)}%. It must add up to 100%.`);
    if (inc.applications !== false && F.appCats && !F.appCats.length)
      add(out, "error", "applications", "Choose at least one application category.");
    if (inc.vendors !== false) {
      for (const v of vendors) {
        const loc = v.location || v.site;
        if (loc && siteIds.size && !siteIds.has(loc) && !countries.includes(v.country))
          add(out, "error", "vendors", `Vendor ${v.id || v.code} references a location that doesn't exist.`);
        const u = v.owning_business_unit || (v.units && v.units[0]);
        if (u && unitIds.size && !unitIds.has(u) && inc.units !== false)
          add(out, "error", "vendors", `Vendor ${v.id || v.code} references a unit that doesn't exist.`);
      }
    }
    if (inc.applications !== false) {
      for (const a of apps) {
        const u = a.owning_business_unit || a.unit;
        if (u && unitIds.size && !unitIds.has(u) && inc.units !== false)
          add(out, "error", "applications", `Application ${a.id} references a unit that doesn't exist.`);
        const saas = String(a.hosting || "").includes("SaaS") || a.hosting === "SaaS";
        if (saas && !a.vendor) {
          if (inc.vendors === false) add(out, "warning", "applications", `${a.name || a.id} is SaaS and has a blank vendor because Vendors is off.`);
          else add(out, "error", "applications", `SaaS application ${a.name || a.id} has no vendor.`);
        } else if (saas && a.vendor && vendorIds.size && !vendorIds.has(a.vendor) && inc.vendors !== false)
          add(out, "error", "applications", `Application ${a.id} references a vendor that doesn't exist.`);
      }
    }
    return out;
  };

  COMPANY.guardErrors = F => COMPANY.guard(F).filter(x => x.level === "error");
  COMPANY.guardOk = F => !COMPANY.guardErrors(F).length;
})();
