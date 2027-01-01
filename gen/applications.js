/* Applications generator. Same settings + seed => same applications.
   IDs follow the company builder: APP-001, APP-002, …
   Owning units come from Business Units; SaaS vendor IDs come from Vendors,
   both with the same seed, industry and countries. */
const APPLICATIONS_GEN = (() => {
  const COLS = ["id", "name", "category", "hosting", "internet_facing", "user_type", "sign_in_method",
    "business_owner", "technical_owner", "owning_business_unit", "data_types", "criticality",
    "rto_hours", "rpo_hours", "vendor", "status"];
  const TIERS = ["Critical", "High", "Medium", "Low"];
  const HOSTS = ["In-house", "SaaS"];
  const COUNT_MIN = 1, COUNT_MAX = 500;
  const VENDOR_N = 40, VENDOR_SPREAD = "hq";
  const MIX_DEFAULT = { Critical: 10, High: 20, Medium: 40, Low: 30 };
  const HOST_DEFAULT = { "In-house": 40, SaaS: 60 };
  const INTERNET_DEFAULT = 35;
  const CRITICAL_RTO_MAX = 24;
  const RTO = {
    Critical: [1, 2, 4, 8],
    High: [8, 12, 24],
    Medium: [24, 48, 72],
    Low: [72, 120, 168],
  };
  const RPO = {
    Critical: [0, 0.25, 1],
    High: [1, 4],
    Medium: [4, 8, 24],
    Low: [24, 48],
  };

  const CATS = {
    product: "Product and customer-facing",
    finance: "Finance and ERP",
    hr: "HR and payroll",
    identity: "Identity and security",
    collab: "Collaboration",
    eng: "Engineering and DevOps",
    data: "Data and analytics",
    crm: "CRM and support",
    pay: "Payments",
    clinical: "Clinical systems",
    stores: "Store and point of sale",
    ot: "Operational technology",
    cleared: "Federal and cleared systems",
  };
  const INDUSTRY = {
    payroll: { cats: ["product", "finance", "hr", "identity", "collab", "eng", "data", "crm", "pay"] },
    healthcare: { cats: ["product", "finance", "hr", "identity", "collab", "eng", "data", "crm", "clinical"] },
    saas: { cats: ["product", "finance", "hr", "identity", "collab", "eng", "data", "crm"] },
    retail: { cats: ["product", "finance", "hr", "identity", "collab", "eng", "data", "crm", "stores"] },
    manufacturing: { cats: ["product", "finance", "hr", "identity", "collab", "eng", "data", "crm", "ot"] },
    federal: { cats: ["product", "finance", "hr", "identity", "collab", "eng", "data", "crm", "cleared"] },
  };
  const UNIT_FOR = {
    product: ["PRD", "TEC", "CLN", "ECM", "FED"], finance: ["FIN", "REV"], hr: ["PPL"],
    identity: ["SEC", "TEC"], collab: ["OPS", "TEC"], eng: ["TEC", "ENG"], data: ["TEC"],
    crm: ["REV", "OPS", "PAT"], pay: ["FIN", "OPS", "TEC"], clinical: ["CLN", "TEC"],
    stores: ["STR", "TEC", "ECM"], ot: ["TEC", "PRD"], cleared: ["FED", "SEC", "CMP"],
  };
  const VENDOR_FOR = {
    product: ["cloud", "pay", "clinical", "pos", "dev"], finance: ["pay", "cloud", "pro"],
    hr: ["hr", "bg"], identity: ["sec"], collab: ["collab"], eng: ["dev", "cloud"],
    data: ["data", "cloud"], crm: ["data", "collab"], pay: ["pay", "cloud"],
    clinical: ["clinical", "devices"], stores: ["pos", "cloud"], ot: ["ot", "cloud"],
    cleared: ["cleared", "assess", "sec"],
  };
  const NAME_BITS = {
    product: ["Portal", "Console", "App"], finance: ["Ledger", "Books", "Close"],
    hr: ["People", "Payroll", "Hire"], identity: ["Gate", "Access", "Shield"],
    collab: ["Desk", "Rooms", "Mail"], eng: ["Build", "Deploy", "Repo"],
    data: ["Warehouse", "Insights", "Lake"], crm: ["Support", "Desk", "Care"],
    pay: ["Pay", "Clearing", "Settle"], clinical: ["Chart", "Clinic", "Care"],
    stores: ["Checkout", "Till", "Store"], ot: ["Plant", "Line", "Control"],
    cleared: ["Vault", "Enclave", "Programs"],
  };
  const PREFIX = ["Northbridge", "Harbor", "Cedar", "Summit", "Ridge", "Willow", "Maple", "Pioneer",
    "Granite", "Bluebell", "Ironwood", "Silverline", "Oakmont", "Redstone", "Clearwater", "Brightpath",
    "Fieldstone", "Copperleaf", "Westbrook", "Larkspur", "Meridian", "Aspen", "Thameside", "Liffey"];
  /* Well-known product names for the optional toggle. Nothing recorded about them is true. */
  const REAL = {
    product: ["Customer Portal", "Public API"],
    finance: ["NetSuite", "Workday Financials"],
    hr: ["Workday", "Greenhouse", "ADP"],
    identity: ["Okta", "CrowdStrike Falcon", "Splunk"],
    collab: ["Microsoft 365", "Slack", "Zoom"],
    eng: ["GitHub Enterprise", "Jira and Confluence", "GitLab"],
    data: ["Snowflake", "Tableau"],
    crm: ["Salesforce", "Zendesk"],
    pay: ["Adyen", "Stripe"],
    clinical: ["Epic", "athenahealth"],
    stores: ["Square", "NCR"],
    ot: ["Siemens", "Rockwell Automation"],
    cleared: ["ServiceNow", "Okta"],
  };
  const REAL_NAMES = new Set(Object.values(REAL).flat());

  const wholeCount = n => Number.isInteger(n) || (typeof n === "string" && /^\d+$/.test(n.trim()));
  const catsFor = industry => (INDUSTRY[industry] || INDUSTRY.payroll).cats;
  const dataFor = industry => VENDORS_GEN.dataFor(industry);
  const mixOf = (S, keys, fallback) => {
    const m = S.mix || fallback;
    return keys.map(t => m[t]);
  };
  const mixSum = (S, keys, fallback) => mixOf(S, keys, fallback).reduce((s, x) => s + (+x || 0), 0);

  function apportion(n, w) {
    const T = w.reduce((a, b) => a + b, 0);
    if (T <= 0) return w.map(() => 0);
    const raw = w.map(x => x * n / T), fl = raw.map(Math.floor);
    let r = n - fl.reduce((a, b) => a + b, 0);
    raw.map((x, i) => [x - fl[i], i]).sort((a, b) => b[0] - a[0]).slice(0, r).forEach(([, i]) => fl[i]++);
    return fl;
  }

  function vendorSettings(S) {
    const industry = S.industry;
    const n = S.vendorN == null ? VENDOR_N : S.vendorN;
    return {
      n, seed: S.seed, asof: S.asof, company: S.company, domain: S.domain,
      industry, spread: S.spread || VENDOR_SPREAD, realNames: !!S.realNames,
      categories: VENDORS_GEN.catsFor(industry), dataTypes: VENDORS_GEN.dataFor(industry),
      mix: { ...VENDORS_GEN.MIX_DEFAULT },
      primary: S.primary, countries: S.countries || [],
    };
  }

  function unitSettings(S) {
    return VENDORS_GEN.unitSettings(vendorSettings(S));
  }

  const shareOk = (raw, label) => {
    if (raw === "" || raw == null || Number.isNaN(+raw)) return `Enter a ${label} from 0 to 100.`;
    if (!wholeCount(raw) || !Number.isInteger(+raw)) return `${label} must be a whole number.`;
    if (+raw < 0 || +raw > 100) return `${label} must be from 0 to 100.`;
    return "";
  };

  function validate(S) {
    const flags = [];
    const industry = INDUSTRY[S.industry];
    const raw = S.n;
    const n = typeof raw === "string" && raw.trim() !== "" ? +raw : +raw;
    const countries = S.countries || [];
    const cats = S.categories || [];
    const data = S.dataTypes || [];
    const mix = S.mix || {};
    const host = S.hostMix || {};
    if (!industry) flags.push("Choose an industry preset.");
    if (raw === "" || raw == null || Number.isNaN(n)) flags.push("Enter a whole number of applications from 1 to 500.");
    else if (!wholeCount(raw) || !Number.isInteger(n)) flags.push("Application count must be a whole number.");
    else if (n < COUNT_MIN || n > COUNT_MAX) flags.push("Application count must be from 1 to 500.");
    if (!countries.length) flags.push("Choose at least one country.");
    if (!cats.length) flags.push("Choose at least one application category.");
    if (industry && cats.some(c => !industry.cats.includes(c))) flags.push("Choose application categories that belong to this industry.");
    if (industry && data.some(d => !dataFor(S.industry).includes(d))) flags.push("Choose data types that belong to this industry.");
    const hostVals = HOSTS.map(t => host[t]);
    if (hostVals.some(v => v === "" || v == null || Number.isNaN(+v))) flags.push("Enter an in-house versus SaaS mix.");
    else if (hostVals.some(v => !Number.isInteger(+v) || +v < 0 || +v > 100)) flags.push("Each hosting share must be a whole number from 0 to 100.");
    else if (mixSum({ mix: host }, HOSTS, HOST_DEFAULT) !== 100) flags.push(`In-house versus SaaS mix adds up to ${mixSum({ mix: host }, HOSTS, HOST_DEFAULT)}%. It must add up to 100%.`);
    const inet = shareOk(S.internet, "internet-facing share");
    if (inet) flags.push(inet);
    const vals = TIERS.map(t => mix[t]);
    if (vals.some(v => v === "" || v == null || Number.isNaN(+v))) flags.push("Enter a criticality mix for Critical, High, Medium and Low.");
    else if (vals.some(v => !Number.isInteger(+v) || +v < 0 || +v > 100)) flags.push("Each criticality share must be a whole number from 0 to 100.");
    else if (mixSum(S, TIERS, MIX_DEFAULT) !== 100) flags.push(`Criticality mix adds up to ${mixSum(S, TIERS, MIX_DEFAULT)}%. It must add up to 100%.`);
    if ((+mix.Critical || 0) > 0 && Math.max(...RTO.Critical) > CRITICAL_RTO_MAX)
      flags.push(`Critical applications need an RTO of ${CRITICAL_RTO_MAX} hours or less.`);
    if ((+host.SaaS || 0) > 0 && industry && countries.length) {
      const vs = vendorSettings(S);
      const vf = VENDORS_GEN.validate(vs);
      if (vf.length || !(+vs.n > 0)) flags.push("SaaS applications need at least one vendor to link.");
    }
    if (S.industry === "federal" && countries.length && !countries.some(c => c.cc === "US"))
      flags.push("Federal contractor needs the United States among the selected countries.");
    return flags;
  }

  function warnings(S) {
    const n = +S.n, cats = S.categories || [];
    if (Number.isInteger(n) && cats.length && n < cats.length)
      return [`There are ${cats.length} categories and only ${n} applications, so some categories will be missing.`];
    return [];
  }

  const appId = i => `APP-${String(i).padStart(3, "0")}`;

  const fictionalName = (R, cat, used) => {
    for (let i = 0; i < 40; i++) {
      const name = `${R.pick(PREFIX)} ${R.pick(NAME_BITS[cat] || ["App"])}`;
      if (!used.has(name) && !REAL_NAMES.has(name)) { used.add(name); return name; }
    }
    const name = `${R.pick(PREFIX)} ${R.pick(NAME_BITS[cat] || ["App"])} ${used.size + 1}`;
    used.add(name);
    return name;
  };

  const pickUnit = (R, units, cat) => {
    const pool = units.filter(u => u.level !== "Company");
    const prefs = UNIT_FOR[cat] || [];
    const hit = pool.filter(u => prefs.some(p => u.id === p || u.id.startsWith(p + "-")));
    const leaves = (hit.length ? hit : pool).filter(u => u.level === "Business unit");
    return R.pick(leaves.length ? leaves : (hit.length ? hit : pool)).id;
  };

  const pickVendor = (R, vendors, cat) => {
    const prefs = (VENDOR_FOR[cat] || []).map(k => VENDORS_GEN.CATS[k]);
    const hit = vendors.filter(v => prefs.includes(v.category));
    return R.pick(hit.length ? hit : vendors).id;
  };

  const pickData = (R, tier, keys) => {
    if (!keys.length) return [];
    if (tier === "Low" && R.chance(0.45)) return [];
    const n = tier === "Critical" ? R.int(1, Math.min(4, keys.length))
      : tier === "High" ? R.int(1, Math.min(3, keys.length))
      : R.int(tier === "Low" ? 0 : 1, Math.min(2, keys.length));
    return R.shuffle(keys.slice()).slice(0, Math.max(tier === "Critical" || tier === "High" ? 1 : 0, n));
  };

  const hostingOf = (saas, industry) => saas ? "SaaS" : (industry === "federal" ? "Built in-house (GovCloud)" : "Built in-house (cloud)");

  const userType = (R, cat, internet) => {
    if (cat === "product" || cat === "crm" || cat === "stores" || cat === "pay")
      return internet ? R.pick(["External", "Both", "Both"]) : R.pick(["Internal", "Both"]);
    if (internet && R.chance(0.25)) return "Both";
    return "Internal";
  };

  const signIn = (R, hosting, users, cat, industry) => {
    if (cat === "identity") return "Not applicable";
    if (hosting === "SaaS") return industry === "federal" && R.chance(0.3) ? "Okta SSO (federal, PIV-capable)" : (R.chance(0.85) ? "Okta SSO" : "Vendor accounts with MFA");
    if (users === "External" || users === "Both") return industry === "federal" ? "Customer identity service (federal)" : R.pick(["Customer identity service", "API keys and OAuth"]);
    return R.chance(0.45) ? "Service accounts" : "Okta SSO";
  };

  const recovery = (R, tier) => {
    const rto = R.pick(RTO[tier]);
    let rpo = R.pick(RPO[tier]);
    if (rpo > rto) rpo = rto;
    return { rto, rpo };
  };

  async function generate(S) {
    const flags = validate(S);
    if (flags.length) { const err = new Error(flags[0]); err.flags = flags; throw err; }
    const R = GEN.rng((S.seed >>> 0) ^ 0xA991C0DE);
    const locales = (S.countries || []).map(c => GEN.meta(c.cc).locale || "en");
    if (!window.FakerCore) await GEN.prepare(locales);
    const n = +S.n;
    const cats = S.categories.slice();
    const dataKeys = (S.dataTypes || []).slice();
    const assigned = Array.from({ length: n }, (_, i) => cats[i % cats.length]);
    R.shuffle(assigned);
    const hostCounts = apportion(n, HOSTS.map(t => +(S.hostMix || HOST_DEFAULT)[t] || 0));
    const hosts = [];
    HOSTS.forEach((t, i) => { for (let k = 0; k < hostCounts[i]; k++) hosts.push(t); });
    R.shuffle(hosts);
    const inetN = Math.round(n * (+S.internet) / 100);
    const internet = Array.from({ length: n }, (_, i) => i < inetN);
    R.shuffle(internet);
    const counts = apportion(n, mixOf(S, TIERS, MIX_DEFAULT).map(x => +x || 0));
    const tiers = [];
    TIERS.forEach((t, i) => { for (let k = 0; k < counts[i]; k++) tiers.push(t); });
    R.shuffle(tiers);

    const saasN = hosts.filter(h => h === "SaaS").length;
    let vendors = [], units;
    if (saasN) {
      const pack = await VENDORS_GEN.generate(vendorSettings(S));
      vendors = pack.rows;
      units = pack.units;
      if (!vendors.length) {
        const err = new Error("SaaS applications need at least one vendor to link.");
        err.flags = [err.message];
        throw err;
      }
    } else {
      units = (await UNITS_GEN.generate(unitSettings(S))).rows;
    }

    const usedNames = new Set(), usedPeople = new Set();
    const realLeft = {};
    Object.keys(REAL).forEach(k => { realLeft[k] = REAL[k].slice(); });
    const person = cc => {
      const loc = GEN.meta(cc).locale || "en";
      const fk = GEN.faker(loc, (S.seed ^ GEN.hash(cc + usedPeople.size)) >>> 0);
      for (let k = 0; k < 8; k++) {
        const nm = GEN.name(R, cc, loc, fk, R.chance(0.5));
        const full = `${nm.first} ${nm.last}`;
        if (!usedPeople.has(full)) { usedPeople.add(full); return full; }
      }
      const nm = GEN.name(R, cc, loc, fk, R.chance(0.5));
      return `${nm.first} ${nm.last}`;
    };
    const home = (S.countries || []).some(c => c.cc === S.primary) ? S.primary : S.countries[0].cc;

    const rows = assigned.map((cat, i) => {
      const saas = hosts[i] === "SaaS";
      const hosting = hostingOf(saas, S.industry);
      const facing = internet[i];
      const users = userType(R, cat, facing);
      const tier = tiers[i];
      const rec = recovery(R, tier);
      if (tier === "Critical" && rec.rto > CRITICAL_RTO_MAX) {
        const err = new Error(`Critical applications need an RTO of ${CRITICAL_RTO_MAX} hours or less.`);
        err.flags = [err.message];
        throw err;
      }
      let name = "";
      if (S.realNames && saas && realLeft[cat]) {
        while (realLeft[cat].length && usedNames.has(realLeft[cat][0])) realLeft[cat].shift();
        if (realLeft[cat].length) { name = realLeft[cat].shift(); usedNames.add(name); }
      }
      if (!name) name = fictionalName(R, cat, usedNames);
      const types = pickData(R, tier, dataKeys).map(k => VENDORS_GEN.DTYPES[k]);
      const status = R.chance(0.86) ? "Production" : (R.chance(0.6) ? "Pilot" : "Retired");
      return {
        id: appId(i + 1),
        name,
        category: CATS[cat],
        hosting,
        internet_facing: facing ? "Yes" : "No",
        user_type: users,
        sign_in_method: signIn(R, hosting, users, cat, S.industry),
        business_owner: person(home),
        technical_owner: person(home),
        owning_business_unit: pickUnit(R, units, cat),
        data_types: types.join(", "),
        criticality: tier,
        rto_hours: rec.rto,
        rpo_hours: rec.rpo,
        vendor: saas ? pickVendor(R, vendors, cat) : "",
        status,
      };
    });
    return { table: "applications", pk: "id", rows, flags: [], warnings: warnings(S), units, vendors };
  }

  function prompt(S, fmt) {
    const industry = (UNITS_GEN.INDUSTRIES[S.industry] || { label: S.industry }).label;
    const countries = (S.countries || []).map(c => `${GEN.meta(c.cc).name} (${c.cc})`).join(", ") || "the home country";
    const cats = (S.categories || []).map(c => CATS[c] || c).join(", ") || "none";
    const data = (S.dataTypes || []).map(d => VENDORS_GEN.DTYPES[d] || d).join(", ") || "none";
    const mix = TIERS.map(t => `${t} ${(S.mix || MIX_DEFAULT)[t]}%`).join(", ");
    const host = HOSTS.map(t => `${t} ${(S.hostMix || HOST_DEFAULT)[t]}%`).join(", ");
    const FMT = {
      csv: "a CSV file with a header row",
      xlsx: "an Excel .xlsx workbook with a header row (sheet name: applications)",
      sql: "PostgreSQL CREATE TABLE and INSERT statements for a table named applications (store IDs as text)",
      json: "a JSON array of objects, one per application",
      md: "a Markdown table with a header row",
    };
    const names = S.realNames
      ? "You may use well-known real product names for SaaS applications. Nothing recorded about those products is true. Any domain or URL must still use .example."
      : "Application names are fictional. Do not use real product names.";
    return [
      `You are generating a realistic but entirely synthetic application inventory for ${S.company || "a fictional company"}, a fictional ${industry} company. Nothing may describe a real person. ${names}`,
      "",
      "## Deliverable",
      `Write one self-contained Python 3 script that generates exactly ${S.n} applications and saves them as ${FMT[fmt] || FMT.csv}. Use a fixed random seed (${S.seed}) so every run produces identical output. After the script, show a preview of the first 5 rows.`,
      `Treat ${S.asof || "today"} as today's date.`,
      "",
      "## Fields",
      "Include exactly these fields, in this order:",
      ...COLS.map((c, i) => `${i + 1}. ${c}`),
      "",
      "## Applications",
      `- Categories: ${cats}.`,
      `- Hosting mix: ${host}. Counts must match this mix.`,
      `- Internet-facing share: ${S.internet}%.`,
      `- Criticality mix: ${mix}. Counts must match this mix.`,
      `- Data types applications may handle: ${data}.`,
      `- Countries: ${countries}.`,
      "- id is APP- plus a three-digit number, for example APP-001.",
      "- hosting is Built in-house (cloud), Built in-house (GovCloud) for federal in-house apps, or SaaS.",
      "- internet_facing is Yes or No. user_type is Internal, External or Both.",
      "- vendor is a Vendors ID for SaaS apps only, and blank for in-house apps.",
      "- owning_business_unit is a Business Units ID from the same seed, industry and countries (defaults: 40 units, divisions and business units, mostly at headquarters).",
      "- SaaS vendor IDs come from the Vendors generator with the same seed, industry and countries (defaults: 40 vendors, every industry category, default risk mix).",
      `- RTO and RPO stay consistent with criticality. RPO is never greater than RTO. Critical RTO is at most ${CRITICAL_RTO_MAX} hours.`,
      "- status is Production, Pilot or Retired.",
      "- Business owners and technical owners are fictional people. Do not use real names.",
      "- Any domain or URL uses .example only.",
      `- There must be exactly ${S.n} rows.`,
      "- If two settings contradict each other, stop and say so rather than inventing inconsistent rows.",
      "- Return only the script and the preview.",
    ].join("\n");
  }

  return {
    COLS, TIERS, HOSTS, CATS, INDUSTRY, MIX_DEFAULT, HOST_DEFAULT, INTERNET_DEFAULT,
    COUNT_MIN, COUNT_MAX, VENDOR_N, CRITICAL_RTO_MAX, RTO, RPO,
    catsFor, dataFor, vendorSettings, unitSettings, validate, warnings, generate, prompt,
  };
})();
