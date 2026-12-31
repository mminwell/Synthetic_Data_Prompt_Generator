/* Vendors generator. Same settings + seed => same vendors.
   IDs follow the company builder: V- plus a short code such as V-AWS.
   Owning units come from the Business Units generator with the same seed, industry and countries. */
const VENDORS_GEN = (() => {
  const COLS = ["id", "name", "domain", "category", "tier", "country", "data_types", "system_access",
    "business_owner", "owning_business_unit", "contract_start", "contract_end", "renewal", "status",
    "risk_rating", "last_assessment_date", "contact_name", "contact_email"];
  const TIERS = ["Critical", "High", "Medium", "Low"];
  const COUNT_MIN = 1, COUNT_MAX = 500;
  const UNIT_N = 40, UNIT_DEPTH = 2, UNIT_SPREAD = "hq";
  const MIX_DEFAULT = { Critical: 10, High: 20, Medium: 40, Low: 30 };

  const CATS = {
    cloud: "Cloud infrastructure",
    hr: "Payroll and HR",
    pay: "Payments and banking",
    sec: "Security tools",
    collab: "Collaboration and productivity",
    pro: "Professional services",
    fac: "Facilities",
    tel: "Telecom",
    bg: "Background checks",
    data: "Data and analytics",
    clinical: "Clinical systems",
    devices: "Medical devices",
    pos: "Point of sale",
    logistics: "Logistics",
    ot: "Operational technology",
    materials: "Direct materials",
    cleared: "Cleared services",
    assess: "Assessment organizations",
    dev: "Developer tools",
  };
  const DTYPES = {
    hr: "Employee personal data",
    payroll: "Payroll data",
    customer: "Customer personal data",
    card: "Payment card data",
    bank: "Bank account data",
    fin: "Financial reporting data",
    phi: "Health information",
    code: "Source code",
    logs: "Security logs",
    applicant: "Applicant data",
    cui: "Controlled unclassified information",
    eu: "EU and UK personal data",
  };
  const INDUSTRY = {
    payroll: { cats: ["cloud", "hr", "pay", "sec", "collab", "pro", "fac", "tel", "bg", "data"], data: ["hr", "payroll", "customer", "card", "bank", "fin", "logs", "code", "eu", "applicant"] },
    healthcare: { cats: ["cloud", "hr", "sec", "collab", "pro", "fac", "tel", "bg", "data", "clinical", "devices"], data: ["hr", "phi", "customer", "fin", "logs", "applicant"] },
    saas: { cats: ["cloud", "hr", "pay", "sec", "collab", "pro", "fac", "tel", "bg", "data", "dev"], data: ["hr", "customer", "fin", "logs", "code", "eu", "applicant"] },
    retail: { cats: ["cloud", "hr", "pay", "sec", "collab", "pro", "fac", "tel", "data", "pos", "logistics"], data: ["hr", "customer", "card", "fin", "logs", "applicant"] },
    manufacturing: { cats: ["cloud", "hr", "sec", "collab", "pro", "fac", "tel", "data", "ot", "materials", "logistics"], data: ["hr", "fin", "logs", "code", "customer"] },
    federal: { cats: ["cloud", "hr", "sec", "collab", "pro", "fac", "tel", "bg", "data", "cleared", "assess"], data: ["hr", "cui", "logs", "code", "fin", "applicant"] },
  };
  const UNIT_FOR = {
    cloud: ["TEC"], hr: ["PPL"], pay: ["FIN", "OPS"], sec: ["SEC"], collab: ["OPS", "TEC"],
    pro: ["LGL", "FIN", "AUD"], fac: ["OPS"], tel: ["OPS", "TEC"], bg: ["PPL"], data: ["TEC"],
    clinical: ["CLN"], devices: ["CLN", "OPS"], pos: ["TEC", "STR"], logistics: ["SUP", "ECM"],
    ot: ["TEC", "PRD"], materials: ["SUP"], cleared: ["FED", "PPL"], assess: ["SEC", "CMP"],
    dev: ["TEC"],
  };
  const NAME_BITS = {
    cloud: ["Cloud", "Hosting", "Compute"], hr: ["Payroll", "People", "Benefits"],
    pay: ["Payments", "Clearing", "Treasury"], sec: ["Security", "Shield", "Watch"],
    collab: ["Works", "Desk", "Team"], pro: ["Advisors", "Partners", "Counsel"],
    fac: ["Facilities", "Workplace", "Estates"], tel: ["Telecom", "Voice", "Network"],
    bg: ["Screening", "Checks", "Verify"], data: ["Analytics", "Insights", "Data"],
    clinical: ["Clinical", "Care", "Health"], devices: ["Devices", "Medtech", "Instruments"],
    pos: ["Retail", "Checkout", "POS"], logistics: ["Logistics", "Freight", "Dispatch"],
    ot: ["Controls", "Plant", "Ops"], materials: ["Materials", "Supply", "Metals"],
    cleared: ["Federal", "Cleared", "Programs"], assess: ["Assessors", "Assurance", "Audit"],
    dev: ["Labs", "Forge", "Build"],
  };
  const PREFIX = ["Northbridge", "Harbor", "Cedar", "Summit", "Ridge", "Willow", "Maple", "Pioneer",
    "Granite", "Bluebell", "Ironwood", "Silverline", "Oakmont", "Redstone", "Clearwater", "Brightpath",
    "Fieldstone", "Copperleaf", "Westbrook", "Larkspur", "Meridian", "Aspen", "Thameside", "Liffey"];
  /* Well-known names for the optional toggle. Domains stay on .example; nothing recorded is true. */
  const REAL = {
    cloud: [["AWS", "Amazon Web Services"], ["MSFT", "Microsoft"], ["GOOG", "Google Cloud"], ["CLDF", "Cloudflare"]],
    hr: [["WDAY", "Workday"], ["ADP", "ADP"], ["UKG", "UKG"]],
    pay: [["ADYEN", "Adyen"], ["STRP", "Stripe"], ["PLAID", "Plaid"]],
    sec: [["OKTA", "Okta"], ["CRWD", "CrowdStrike"], ["SPLK", "Splunk"], ["WIZ", "Wiz"], ["PFPT", "Proofpoint"]],
    collab: [["ZOOM", "Zoom"], ["ATLS", "Atlassian"], ["TEAM", "Slack"]],
    pro: [["DOCU", "DocuSign"], ["ORCL", "Oracle NetSuite"]],
    fac: [["VRKD", "Verkada"], ["FEDEX", "FedEx"]],
    tel: [["TWLO", "Twilio"], ["VZ", "Verizon"]],
    bg: [["CHKR", "Checkr"], ["GHSE", "Greenhouse"]],
    data: [["SNOW", "Snowflake"], ["SFDC", "Salesforce"], ["TABL", "Tableau"]],
    clinical: [["ATHN", "athenahealth"], ["EPIC", "Epic"]],
    devices: [["MDT", "Medtronic"], ["GEHC", "GE HealthCare"]],
    pos: [["SQ", "Square"], ["NCR", "NCR"]],
    logistics: [["UPS", "UPS"], ["FDX", "FedEx"]],
    ot: [["SIEM", "Siemens"], ["ROKW", "Rockwell Automation"]],
    materials: [["GRAI", "Grainger"]],
    cleared: [["BAH", "Booz Allen Hamilton"], ["LDOS", "Leidos"]],
    assess: [["COAL", "Coalfire"], ["SCHN", "Schellman"]],
    dev: [["GH", "GitHub"], ["JIRA", "Jira"], ["GTLB", "GitLab"]],
  };
  const REAL_NAMES = new Set(Object.values(REAL).flat().map(x => x[1]));

  const wholeCount = n => Number.isInteger(n) || (typeof n === "string" && /^\d+$/.test(n.trim()));
  const catsFor = industry => (INDUSTRY[industry] || INDUSTRY.payroll).cats;
  const dataFor = industry => (INDUSTRY[industry] || INDUSTRY.payroll).data;
  const mixOf = S => {
    const m = S.mix || MIX_DEFAULT;
    return TIERS.map(t => m[t]);
  };
  const mixSum = S => mixOf(S).reduce((s, x) => s + (+x || 0), 0);

  function apportion(n, w) {
    const T = w.reduce((a, b) => a + b, 0);
    if (T <= 0) return w.map(() => 0);
    const raw = w.map(x => x * n / T), fl = raw.map(Math.floor);
    let r = n - fl.reduce((a, b) => a + b, 0);
    raw.map((x, i) => [x - fl[i], i]).sort((a, b) => b[0] - a[0]).slice(0, r).forEach(([, i]) => fl[i]++);
    return fl;
  }

  function unitSettings(S) {
    const countries = S.countries || [];
    return {
      n: Math.max(UNIT_N, countries.length, 2),
      seed: S.seed, asof: S.asof, company: S.company, domain: S.domain,
      industry: S.industry, depth: UNIT_DEPTH, spread: UNIT_SPREAD,
      primary: S.primary, countries,
    };
  }

  function validate(S) {
    const flags = [];
    const industry = INDUSTRY[S.industry];
    const raw = S.n;
    const n = typeof raw === "string" && raw.trim() !== "" ? +raw : +raw;
    const countries = S.countries || [];
    const cats = S.categories || [];
    const data = S.dataTypes || [];
    const mix = S.mix || {};
    if (!industry) flags.push("Choose an industry preset.");
    if (raw === "" || raw == null || Number.isNaN(n)) flags.push("Enter a whole number of vendors from 1 to 500.");
    else if (!wholeCount(raw) || !Number.isInteger(n)) flags.push("Vendor count must be a whole number.");
    else if (n < COUNT_MIN || n > COUNT_MAX) flags.push("Vendor count must be from 1 to 500.");
    if (!countries.length) flags.push("Choose at least one country.");
    if (!cats.length) flags.push("Choose at least one vendor category.");
    if (industry && cats.some(c => !industry.cats.includes(c))) flags.push("Choose vendor categories that belong to this industry.");
    if (industry && data.some(d => !industry.data.includes(d))) flags.push("Choose data types that belong to this industry.");
    const vals = TIERS.map(t => mix[t]);
    if (vals.some(v => v === "" || v == null || Number.isNaN(+v))) flags.push("Enter a risk tier mix for Critical, High, Medium and Low.");
    else if (vals.some(v => !Number.isInteger(+v) || +v < 0 || +v > 100)) flags.push("Each risk tier share must be a whole number from 0 to 100.");
    else if (mixSum(S) !== 100) flags.push(`Risk tier mix adds up to ${mixSum(S)}%. It must add up to 100%.`);
    if ((+mix.Critical || 0) > 0 && !data.length) flags.push("Critical vendors need at least one data type they can access.");
    if (S.industry === "federal" && countries.length && !countries.some(c => c.cc === "US"))
      flags.push("Federal contractor needs the United States among the selected countries.");
    if (S.spread && UNITS_GEN.SPREADS && !UNITS_GEN.SPREADS.some(x => x[0] === S.spread)) flags.push("Choose how vendors spread across countries.");
    return flags;
  }

  function warnings(S) {
    const n = +S.n, cats = S.categories || [];
    if (Number.isInteger(n) && cats.length && n < cats.length)
      return [`There are ${cats.length} categories and only ${n} vendors, so some categories will be missing.`];
    return [];
  }

  const slug = s => GEN.slug(String(s).replace(/\(.*?\)/g, ""));
  const domainOf = name => `${slug(name) || "vendor"}.example`;

  const vendorId = (name, used, hint) => {
    const raw = (hint || name.replace(/[^A-Za-z0-9]/g, "").toUpperCase() || "VEND").slice(0, 4);
    const stem = raw.padEnd(Math.min(4, Math.max(2, raw.length)), "X");
    let id = `V-${stem}`, k = 2;
    while (used.has(id)) { id = `V-${stem.slice(0, 3)}${k++}`; }
    used.add(id);
    return id;
  };

  const fictionalName = (R, cat, used) => {
    for (let i = 0; i < 40; i++) {
      const name = `${R.pick(PREFIX)} ${R.pick(NAME_BITS[cat] || ["Services"])}`;
      if (!used.has(name) && !REAL_NAMES.has(name)) { used.add(name); return name; }
    }
    const name = `${R.pick(PREFIX)} ${R.pick(NAME_BITS[cat] || ["Services"])} ${used.size + 1}`;
    used.add(name);
    return name;
  };

  const pickCountry = (R, countries, primary, spread, i) => {
    const ccs = countries.map(c => c.cc);
    if (!ccs.length) return primary || "US";
    if (spread === "even" || spread === "offices") return ccs[i % ccs.length];
    return R.chance(0.7) && ccs.includes(primary) ? primary : R.pick(ccs);
  };

  const pickUnit = (R, units, cat) => {
    const pool = units.filter(u => u.level !== "Company");
    const prefs = UNIT_FOR[cat] || [];
    const hit = pool.filter(u => prefs.some(p => u.id === p || u.id.startsWith(p + "-")));
    const leaves = (hit.length ? hit : pool).filter(u => u.level === "Business unit");
    return R.pick(leaves.length ? leaves : (hit.length ? hit : pool)).id;
  };

  const pickData = (R, tier, keys) => {
    if (!keys.length) return [];
    if (tier === "Low" && R.chance(0.55)) return [];
    const n = tier === "Critical" ? R.int(1, Math.min(4, keys.length))
      : tier === "High" ? R.int(1, Math.min(3, keys.length))
      : R.int(tier === "Low" ? 0 : 1, Math.min(2, keys.length));
    return R.shuffle(keys.slice()).slice(0, Math.max(tier === "Critical" || tier === "High" ? 1 : 0, n));
  };

  const rating = (R, tier) => ({ Critical: R.int(80, 100), High: R.int(60, 79), Medium: R.int(35, 59), Low: R.int(10, 34) }[tier]);

  async function generate(S) {
    const flags = validate(S);
    if (flags.length) { const err = new Error(flags[0]); err.flags = flags; throw err; }
    const R = GEN.rng((S.seed >>> 0) ^ 0x7E4D0A11);
    const locales = (S.countries || []).map(c => GEN.meta(c.cc).locale || "en");
    if (!window.FakerCore) await GEN.prepare(locales);
    const units = (await UNITS_GEN.generate(unitSettings(S))).rows;
    const n = +S.n;
    const cats = S.categories.slice();
    const dataKeys = (S.dataTypes || []).slice();
    const assigned = Array.from({ length: n }, (_, i) => cats[i % cats.length]);
    R.shuffle(assigned);
    const counts = apportion(n, mixOf(S).map(x => +x || 0));
    const tiers = [];
    TIERS.forEach((t, i) => { for (let k = 0; k < counts[i]; k++) tiers.push(t); });
    R.shuffle(tiers);
    const asof = GEN.d(S.asof || GEN.iso(new Date()));
    const usedNames = new Set(), usedIds = new Set(), usedPeople = new Set();
    const realLeft = {};
    Object.keys(REAL).forEach(k => { realLeft[k] = REAL[k].slice(); });
    const person = cc => {
      const loc = GEN.meta(cc).locale || "en";
      const fk = GEN.faker(loc, (S.seed ^ GEN.hash(cc + usedPeople.size)) >>> 0);
      for (let k = 0; k < 8; k++) {
        const nm = GEN.name(R, cc, loc, fk, R.chance(0.5));
        const full = `${nm.first} ${nm.last}`;
        if (!usedPeople.has(full)) { usedPeople.add(full); return { first: nm.first, last: nm.last, full }; }
      }
      const nm = GEN.name(R, cc, loc, fk, R.chance(0.5));
      return { first: nm.first, last: nm.last, full: `${nm.first} ${nm.last}` };
    };

    const rows = assigned.map((cat, i) => {
      const tier = tiers[i];
      const country = pickCountry(R, S.countries, S.primary, S.spread || "hq", i);
      let name, hint = "";
      if (S.realNames && realLeft[cat]) {
        while (realLeft[cat].length && usedNames.has(realLeft[cat][0][1])) realLeft[cat].shift();
        if (realLeft[cat].length) {
          const pick = realLeft[cat].shift();
          hint = pick[0]; name = pick[1]; usedNames.add(name);
        }
      }
      if (!name) name = fictionalName(R, cat, usedNames);
      const domain = domainOf(name);
      const id = vendorId(name, usedIds, hint);
      const owner = person(country);
      const contact = person(country);
      const start = GEN.addDays(asof, -R.int(200, 1400));
      const end = GEN.addDays(start, R.int(365, 365 * 3));
      let renewal = GEN.addDays(end, -90);
      if (renewal <= start) renewal = GEN.addDays(start, 1);
      const assessTo = end < asof ? end : asof;
      const assess = GEN.between(R, start, assessTo < start ? start : assessTo);
      const status = end < asof ? "Expired" : (renewal <= asof ? "Renewal due" : "Active");
      const access = tier === "Critical" || (tier === "High" && R.chance(0.7)) || R.chance(0.2);
      const types = pickData(R, tier, dataKeys).map(k => DTYPES[k]);
      return {
        id, name, domain, category: CATS[cat], tier, country,
        data_types: types.join(", "),
        system_access: access ? "Yes" : "No",
        business_owner: owner.full,
        owning_business_unit: pickUnit(R, units, cat),
        contract_start: GEN.iso(start),
        contract_end: GEN.iso(end),
        renewal: GEN.iso(renewal),
        status,
        risk_rating: rating(R, tier),
        last_assessment_date: GEN.iso(assess),
        contact_name: contact.full,
        contact_email: `${GEN.slug(contact.first)}.${GEN.slug(contact.last)}@${domain}`,
      };
    });
    return { table: "vendors", pk: "id", rows, flags: [], warnings: warnings(S), units };
  }

  function prompt(S, fmt) {
    const industry = (UNITS_GEN.INDUSTRIES[S.industry] || { label: S.industry }).label;
    const countries = (S.countries || []).map(c => `${GEN.meta(c.cc).name} (${c.cc})`).join(", ") || "the home country";
    const spread = ((UNITS_GEN.SPREADS || []).find(x => x[0] === S.spread) || ["hq", "Mostly at headquarters"])[1];
    const cats = (S.categories || []).map(c => CATS[c] || c).join(", ") || "none";
    const data = (S.dataTypes || []).map(d => DTYPES[d] || d).join(", ") || "none";
    const mix = TIERS.map(t => `${t} ${(S.mix || MIX_DEFAULT)[t]}%`).join(", ");
    const FMT = {
      csv: "a CSV file with a header row",
      xlsx: "an Excel .xlsx workbook with a header row (sheet name: vendors)",
      sql: "PostgreSQL CREATE TABLE and INSERT statements for a table named vendors (store IDs as text)",
      json: "a JSON array of objects, one per vendor",
      md: "a Markdown table with a header row",
    };
    const names = S.realNames
      ? "You may use well-known real vendor names for realism. Nothing recorded about those companies is true. Every domain, including contact emails, must still use .example."
      : "Vendor names are fictional. Do not use real company names.";
    return [
      `You are generating a realistic but entirely synthetic vendor inventory for ${S.company || "a fictional company"}, a fictional ${industry} company. Nothing may describe a real person. ${names}`,
      "",
      "## Deliverable",
      `Write one self-contained Python 3 script that generates exactly ${S.n} vendors and saves them as ${FMT[fmt] || FMT.csv}. Use a fixed random seed (${S.seed}) so every run produces identical output. After the script, show a preview of the first 5 rows.`,
      `Treat ${S.asof || "today"} as today's date.`,
      "",
      "## Fields",
      "Include exactly these fields, in this order:",
      ...COLS.map((c, i) => `${i + 1}. ${c}`),
      "",
      "## Vendors",
      `- Categories: ${cats}.`,
      `- Risk tier mix: ${mix}. Counts must match this mix.`,
      `- Data types vendors may access: ${data}.`,
      `- Countries: ${countries}. Spread: ${spread}. Every country must be one of the selected countries.`,
      "- id is V- plus a short code, for example V-AWS or V-FRNB.",
      "- domain and contact_email use .example only.",
      "- system_access is Yes or No.",
      "- contract_end is after contract_start. renewal is a notice date before contract_end.",
      "- owning_business_unit is a Business Units ID from the same seed, industry and countries (defaults: 40 units, divisions and business units, mostly at headquarters).",
      "- Contacts and business owners are fictional people. Do not use real names.",
      `- There must be exactly ${S.n} rows.`,
      "- If two settings contradict each other, stop and say so rather than inventing inconsistent rows.",
      "- Return only the script and the preview.",
    ].join("\n");
  }

  return {
    COLS, TIERS, CATS, DTYPES, INDUSTRY, MIX_DEFAULT, COUNT_MIN, COUNT_MAX, UNIT_N, UNIT_DEPTH, UNIT_SPREAD,
    catsFor, dataFor, unitSettings, validate, warnings, generate, prompt,
  };
})();
