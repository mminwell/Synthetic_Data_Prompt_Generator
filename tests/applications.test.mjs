// Applications generator tests. Run:  node --test tests/*.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { root } from "./harness.mjs";

const DETAIL = {
  US: ["United States", "AMER", "USD", "biweekly", "+1", "SSN", "", "Denver, New York, Austin, Chicago, San Francisco", "5-digit ZIP"],
  GB: ["United Kingdom", "EMEA", "GBP", "monthly", "+44", "National Insurance number", "", "London, Manchester", ""],
  CA: ["Canada", "AMER", "CAD", "biweekly", "+1", "SIN", "", "Toronto, Vancouver", ""],
  DE: ["Germany", "EMEA", "EUR", "monthly", "+49", "Steuer-ID", "", "Berlin, Munich", ""],
  IN: ["India", "APAC", "INR", "monthly", "+91", "PAN", "", "Bengaluru, Hyderabad", ""],
};

const loadApps = () => {
  const ctx = { console };
  ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const s of ["vendor/faker-core.js", "vendor/faker-locales/en_US.js", "vendor/faker-locales/en_GB.js", "data/countries.js", "gen/common.js", "gen/units.js", "gen/vendors.js", "gen/applications.js"])
    vm.runInContext(readFileSync(path.join(root, s), "utf8"), ctx, { filename: s });
  const COUNTRY_LIST = vm.runInContext("COUNTRY_LIST", ctx);
  const COUNTRIES = {}, COUNTRY_META = {};
  COUNTRY_LIST.split(";").forEach(r => {
    const [c, rest] = r.split(":"), [nm, rg, cu, ph, cap, tz, loc] = rest.split("|");
    COUNTRY_META[c] = { cap, tz, loc };
    COUNTRIES[c] = DETAIL[c] || [nm, rg, cu, "", "+" + ph, "", "", cap || "", ""];
  });
  ctx.COUNTRIES = COUNTRIES;
  ctx.COUNTRY_META = COUNTRY_META;
  return {
    APPLICATIONS_GEN: vm.runInContext("APPLICATIONS_GEN", ctx),
    VENDORS_GEN: vm.runInContext("VENDORS_GEN", ctx),
    UNITS_GEN: vm.runInContext("UNITS_GEN", ctx),
    GEN: vm.runInContext("GEN", ctx),
  };
};

const { APPLICATIONS_GEN, VENDORS_GEN, UNITS_GEN, GEN } = loadApps();
const plain = x => JSON.parse(JSON.stringify(x));
const sites = (cc, cities) => cities.map(city => ({ id: `LOC-${cc}-${city.slice(0, 3).toUpperCase()}`, city, cc }));
const cats = industry => APPLICATIONS_GEN.catsFor(industry);
const dtypes = industry => APPLICATIONS_GEN.dataFor(industry);
const base = (over = {}) => ({
  n: 40, seed: 2026, asof: "2026-12-31", company: "Meridian Works", domain: "meridianworks.example",
  industry: "payroll", internet: APPLICATIONS_GEN.INTERNET_DEFAULT, realNames: false, primary: "US",
  categories: cats("payroll"), dataTypes: dtypes("payroll"),
  mix: { ...APPLICATIONS_GEN.MIX_DEFAULT },
  hostMix: { ...APPLICATIONS_GEN.HOST_DEFAULT },
  countries: [
    { cc: "US", sites: sites("US", ["Denver", "New York"]) },
    { cc: "GB", sites: sites("GB", ["London"]) },
  ],
  ...over,
});
const run = (over = {}) => APPLICATIONS_GEN.generate(base(over));
const REAL = ["Workday", "Salesforce", "Okta", "Snowflake", "GitHub Enterprise", "Microsoft 365", "Zendesk"];
const HOSTING = new Set(["Built in-house (cloud)", "Built in-house (GovCloud)", "SaaS"]);

test("same settings and seed give identical applications", async () => {
  const a = await run(), b = await run();
  assert.deepEqual(plain(a.rows), plain(b.rows));
  const fresh = loadApps();
  const c = await fresh.APPLICATIONS_GEN.generate(base());
  assert.deepEqual(plain(c.rows), plain(a.rows));
});

test("a different seed changes applications and keeps the count", async () => {
  const a = await run(), b = await run({ seed: 99 });
  assert.notDeepEqual(plain(a.rows.map(r => r.name)), plain(b.rows.map(r => r.name)));
  assert.equal(a.rows.length, b.rows.length);
});

test("the generator writes exactly the requested application count", async () => {
  for (const n of [1, 40, 500]) {
    const { rows } = await run({ n, categories: n === 1 ? ["product"] : cats("payroll") });
    assert.equal(rows.length, n, `n=${n}`);
    assert.equal(new Set(rows.map(r => r.id)).size, n);
  }
});

test("required columns are present and IDs follow the company-builder style", async () => {
  const { rows } = await run();
  for (const r of rows) {
    assert.deepEqual(plain(Object.keys(r)), plain(APPLICATIONS_GEN.COLS));
    for (const c of APPLICATIONS_GEN.COLS) assert.notEqual(r[c], undefined, c);
    assert.match(r.id, /^APP-\d{3}$/);
    assert.ok(HOSTING.has(r.hosting), r.hosting);
    assert.ok(["Yes", "No"].includes(r.internet_facing));
    assert.ok(["Internal", "External", "Both"].includes(r.user_type));
  }
  assert.equal(rows[0].id, "APP-001");
});

test("hosting, internet-facing and criticality mixes match the requested shares", async () => {
  const mix = { Critical: 10, High: 20, Medium: 40, Low: 30 };
  const hostMix = { "In-house": 40, SaaS: 60 };
  const { rows } = await run({ n: 40, mix, hostMix, internet: 35 });
  const cnt = (k, v) => rows.filter(r => r[k] === v).length;
  assert.equal(cnt("criticality", "Critical"), 4);
  assert.equal(cnt("criticality", "High"), 8);
  assert.equal(cnt("criticality", "Medium"), 16);
  assert.equal(cnt("criticality", "Low"), 12);
  assert.equal(rows.filter(r => r.hosting === "SaaS").length, 24);
  assert.equal(rows.filter(r => r.hosting !== "SaaS").length, 16);
  assert.equal(cnt("internet_facing", "Yes"), 14);
});

test("owning business unit IDs and SaaS vendor IDs resolve from the same seed", async () => {
  const S = base();
  const pack = await APPLICATIONS_GEN.generate(S);
  const units = await UNITS_GEN.generate(APPLICATIONS_GEN.unitSettings(S));
  const vendors = await VENDORS_GEN.generate(APPLICATIONS_GEN.vendorSettings(S));
  const unitIds = new Set(units.rows.map(r => r.id));
  const vendorIds = new Set(vendors.rows.map(r => r.id));
  for (const r of pack.rows) {
    assert.ok(unitIds.has(r.owning_business_unit), r.owning_business_unit);
    if (r.hosting === "SaaS") assert.ok(vendorIds.has(r.vendor), r.vendor);
    else assert.equal(r.vendor, "");
  }
});

test("the vendor field is filled for SaaS apps only", async () => {
  const { rows } = await run({ hostMix: { "In-house": 50, SaaS: 50 } });
  assert.ok(rows.some(r => r.hosting === "SaaS"));
  assert.ok(rows.some(r => r.hosting !== "SaaS"));
  for (const r of rows) {
    if (r.hosting === "SaaS") assert.match(r.vendor, /^V-[A-Z0-9]{2,6}$/);
    else assert.equal(r.vendor, "");
  }
});

test("RTO and RPO stay consistent with criticality", async () => {
  const { rows } = await run({ n: 80 });
  for (const r of rows) {
    assert.ok(APPLICATIONS_GEN.RTO[r.criticality].includes(r.rto_hours), `${r.id} rto ${r.rto_hours}`);
    assert.ok(r.rpo_hours <= r.rto_hours, `${r.id} rpo ${r.rpo_hours} rto ${r.rto_hours}`);
    if (r.criticality === "Critical") assert.ok(r.rto_hours <= APPLICATIONS_GEN.CRITICAL_RTO_MAX);
  }
});

test("any domain or URL uses .example only", async () => {
  for (const realNames of [false, true]) {
    const { rows } = await run({ realNames, n: 40 });
    const blob = JSON.stringify(rows);
    assert.ok(!/\.(com|net|org|io)\b/i.test(blob));
    for (const r of rows) {
      for (const v of Object.values(r)) {
        const s = String(v);
        if (/https?:\/\//i.test(s) || /[a-z0-9-]+\.[a-z]{2,}/i.test(s)) assert.match(s, /\.example\b/);
      }
    }
  }
});

test("names are fictional by default and the real-names toggle can use well-known names", async () => {
  const fake = await run({ realNames: false, n: 40 });
  assert.ok(fake.rows.every(r => !REAL.includes(r.name)));
  const real = await run({ realNames: true, n: 40, hostMix: { "In-house": 20, SaaS: 80 } });
  assert.ok(real.rows.some(r => REAL.includes(r.name)));
});

test("exports include every row and the required header", async () => {
  const { rows } = await run({ n: 20, categories: cats("payroll").slice(0, 4) });
  const cols = APPLICATIONS_GEN.COLS;
  const csv = GEN.toCSV(cols, rows);
  assert.equal(csv.replace(/^\uFEFF/, "").split(/\r?\n/)[0], cols.join(","));
  assert.equal(csv.trim().split(/\r?\n/).length, rows.length + 1);
  const json = JSON.parse(GEN.toJSON(cols, rows));
  assert.equal(json.length, rows.length);
  assert.deepEqual(Object.keys(json[0]), plain(cols));
  const md = GEN.toMD(cols, rows);
  assert.ok(md.startsWith(`| ${cols.join(" | ")} |`));
  const sql = GEN.toSQL("applications", cols, rows, "id");
  assert.ok(sql.includes("CREATE TABLE applications"));
  assert.match(sql, /id text PRIMARY KEY/);
  assert.ok(sql.includes("INSERT INTO applications"));
});

test("the LLM prompt names the industry, fields, seed and ID style", () => {
  const text = APPLICATIONS_GEN.prompt(base(), "csv");
  assert.match(text, /Payroll and fintech/);
  assert.match(text, /seed \(2026\)/);
  assert.match(text, /APP-001/);
  assert.match(text, /exactly 40/);
  assert.match(text, /\.example/);
  for (const c of APPLICATIONS_GEN.COLS) assert.match(text, new RegExp(`\\b${c}\\b`));
});

test("a short count warns but still generates", async () => {
  const S = base({ n: 3, categories: cats("payroll") });
  assert.deepEqual(plain(APPLICATIONS_GEN.validate(S)), []);
  assert.ok(APPLICATIONS_GEN.warnings(S).some(w => /categor/i.test(w)));
  const { rows } = await APPLICATIONS_GEN.generate(S);
  assert.equal(rows.length, 3);
});

test("guardrails flag contradictory inputs and generate refuses them", async () => {
  const cases = [
    [base({ countries: [] }), /country/i],
    [base({ n: 0 }), /1 to 500|whole number/i],
    [base({ n: 501 }), /1 to 500/i],
    [base({ n: 12.5 }), /whole number/i],
    [base({ n: "12.0" }), /whole number/i],
    [base({ n: "" }), /whole number|1 to 500/i],
    [base({ categories: [] }), /categor/i],
    [base({ mix: { Critical: 10, High: 20, Medium: 40, Low: 20 } }), /100%/],
    [base({ hostMix: { "In-house": 40, SaaS: 40 } }), /100%/],
    [base({ mix: { Critical: 10, High: 20, Medium: 40, Low: 30.5 } }), /whole number/i],
    [base({ internet: 12.5 }), /whole number/i],
    [base({ hostMix: { "In-house": 0, SaaS: 100 }, vendorN: 0 }), /vendor/i],
    [base({ industry: "federal", countries: [{ cc: "GB", sites: sites("GB", ["London"]) }], primary: "GB", categories: cats("federal"), dataTypes: dtypes("federal") }), /United States/],
    [base({ industry: "nope" }), /industry/i],
  ];
  for (const [S, re] of cases) {
    const flags = APPLICATIONS_GEN.validate(S);
    assert.ok(flags.length, JSON.stringify(S));
    assert.ok(flags.some(f => re.test(f)), flags.join(" | "));
    await assert.rejects(() => APPLICATIONS_GEN.generate(S), err => !!(err.flags && err.flags.length));
  }
  assert.deepEqual(plain(APPLICATIONS_GEN.validate(base())), []);
});
