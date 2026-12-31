// Vendors generator tests. Run:  node --test tests/*.mjs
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

const loadVendors = () => {
  const ctx = { console };
  ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const s of ["vendor/faker-core.js", "vendor/faker-locales/en_US.js", "vendor/faker-locales/en_GB.js", "data/countries.js", "gen/common.js", "gen/units.js", "gen/vendors.js"])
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
    VENDORS_GEN: vm.runInContext("VENDORS_GEN", ctx),
    UNITS_GEN: vm.runInContext("UNITS_GEN", ctx),
    GEN: vm.runInContext("GEN", ctx),
  };
};

const { VENDORS_GEN, UNITS_GEN, GEN } = loadVendors();
const plain = x => JSON.parse(JSON.stringify(x));
const sites = (cc, cities) => cities.map(city => ({ id: `LOC-${cc}-${city.slice(0, 3).toUpperCase()}`, city, cc }));
const cats = industry => VENDORS_GEN.catsFor(industry);
const dtypes = industry => VENDORS_GEN.dataFor(industry);
const base = (over = {}) => ({
  n: 40, seed: 2026, asof: "2026-12-31", company: "Meridian Works", domain: "meridianworks.example",
  industry: "payroll", spread: "hq", realNames: false, primary: "US",
  categories: cats("payroll"), dataTypes: dtypes("payroll"),
  mix: { ...VENDORS_GEN.MIX_DEFAULT },
  countries: [
    { cc: "US", sites: sites("US", ["Denver", "New York"]) },
    { cc: "GB", sites: sites("GB", ["London"]) },
  ],
  ...over,
});
const run = (over = {}) => VENDORS_GEN.generate(base(over));
const REAL = ["Amazon Web Services", "Workday", "Okta", "Adyen", "CrowdStrike", "Snowflake", "Microsoft", "GitHub"];

test("same settings and seed give identical vendors", async () => {
  const a = await run(), b = await run();
  assert.deepEqual(plain(a.rows), plain(b.rows));
  const fresh = loadVendors();
  const c = await fresh.VENDORS_GEN.generate(base());
  assert.deepEqual(plain(c.rows), plain(a.rows));
});

test("a different seed changes vendors and keeps the count", async () => {
  const a = await run(), b = await run({ seed: 99 });
  assert.notDeepEqual(plain(a.rows.map(r => r.name)), plain(b.rows.map(r => r.name)));
  assert.equal(a.rows.length, b.rows.length);
});

test("the generator writes exactly the requested vendor count", async () => {
  for (const n of [1, 40, 500]) {
    const { rows } = await run({ n, categories: n === 1 ? ["cloud"] : cats("payroll") });
    assert.equal(rows.length, n, `n=${n}`);
    assert.equal(new Set(rows.map(r => r.id)).size, n);
  }
});

test("required columns are present and IDs follow the company-builder style", async () => {
  const { rows } = await run();
  for (const r of rows) {
    assert.deepEqual(plain(Object.keys(r)), plain(VENDORS_GEN.COLS));
    for (const c of VENDORS_GEN.COLS) assert.notEqual(r[c], undefined, c);
    assert.match(r.id, /^V-[A-Z0-9]{2,6}$/);
  }
});

test("tier mix matches the requested shares", async () => {
  const mix = { Critical: 10, High: 20, Medium: 40, Low: 30 };
  const { rows } = await run({ n: 40, mix });
  const cnt = t => rows.filter(r => r.tier === t).length;
  assert.equal(cnt("Critical"), 4);
  assert.equal(cnt("High"), 8);
  assert.equal(cnt("Medium"), 16);
  assert.equal(cnt("Low"), 12);
});

test("owning business unit IDs resolve against Business Units from the same seed", async () => {
  const S = base();
  const { rows } = await VENDORS_GEN.generate(S);
  const units = await UNITS_GEN.generate(VENDORS_GEN.unitSettings(S));
  const ids = new Set(units.rows.map(r => r.id));
  for (const r of rows) assert.ok(ids.has(r.owning_business_unit), r.owning_business_unit);
});

test("domains and contact emails use .example only", async () => {
  for (const realNames of [false, true]) {
    const { rows } = await run({ realNames, n: 40 });
    for (const r of rows) {
      assert.match(r.domain, /\.example$/);
      assert.ok(!r.domain.includes("amazon.com") && !r.domain.endsWith(".com"));
      assert.match(r.contact_email, /@[^@]+\.example$/);
      assert.ok(r.contact_email.endsWith("@" + r.domain));
    }
  }
});

test("names are fictional by default and the real-names toggle can use well-known names", async () => {
  const fake = await run({ realNames: false, n: 40 });
  assert.ok(fake.rows.every(r => !REAL.includes(r.name)));
  const real = await run({ realNames: true, n: 40 });
  assert.ok(real.rows.some(r => REAL.includes(r.name)));
  assert.ok(real.rows.every(r => r.domain.endsWith(".example")));
});

test("contracts end after they start, and countries stay in the selected set", async () => {
  const { rows } = await run({ spread: "even" });
  const allowed = new Set(["US", "GB"]);
  for (const r of rows) {
    assert.ok(r.contract_end > r.contract_start, `${r.id} ${r.contract_start} ${r.contract_end}`);
    assert.ok(r.renewal > r.contract_start && r.renewal < r.contract_end);
    assert.ok(allowed.has(r.country), r.country);
    assert.ok(["Yes", "No"].includes(r.system_access));
  }
});

test("exports include every row and the required header", async () => {
  const { rows } = await run({ n: 20, categories: cats("payroll").slice(0, 4) });
  const cols = VENDORS_GEN.COLS;
  const csv = GEN.toCSV(cols, rows);
  assert.equal(csv.replace(/^\uFEFF/, "").split(/\r?\n/)[0], cols.join(","));
  assert.equal(csv.trim().split(/\r?\n/).length, rows.length + 1);
  const json = JSON.parse(GEN.toJSON(cols, rows));
  assert.equal(json.length, rows.length);
  assert.deepEqual(Object.keys(json[0]), plain(cols));
  const md = GEN.toMD(cols, rows);
  assert.ok(md.startsWith(`| ${cols.join(" | ")} |`));
  const sql = GEN.toSQL("vendors", cols, rows, "id");
  assert.ok(sql.includes("CREATE TABLE vendors"));
  assert.match(sql, /id text PRIMARY KEY/);
  assert.ok(sql.includes("INSERT INTO vendors"));
});

test("the LLM prompt names the industry, fields, seed and ID style", () => {
  const text = VENDORS_GEN.prompt(base(), "csv");
  assert.match(text, /Payroll and fintech/);
  assert.match(text, /seed \(2026\)/);
  assert.match(text, /V-AWS/);
  assert.match(text, /exactly 40/);
  assert.match(text, /\.example/);
  for (const c of VENDORS_GEN.COLS) assert.match(text, new RegExp(`\\b${c}\\b`));
});

test("a short count warns but still generates", async () => {
  const S = base({ n: 3, categories: cats("payroll") });
  assert.deepEqual(plain(VENDORS_GEN.validate(S)), []);
  assert.ok(VENDORS_GEN.warnings(S).some(w => /categor/i.test(w)));
  const { rows } = await VENDORS_GEN.generate(S);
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
    [base({ mix: { Critical: 10, High: 20, Medium: 40, Low: 30.5 } }), /whole number/i],
    [base({ dataTypes: [], mix: { Critical: 10, High: 20, Medium: 40, Low: 30 } }), /Critical|data type/i],
    [base({ industry: "federal", countries: [{ cc: "GB", sites: sites("GB", ["London"]) }], primary: "GB", categories: cats("federal"), dataTypes: dtypes("federal") }), /United States/],
    [base({ industry: "nope" }), /industry/i],
  ];
  for (const [S, re] of cases) {
    const flags = VENDORS_GEN.validate(S);
    assert.ok(flags.length, JSON.stringify(S));
    assert.ok(flags.some(f => re.test(f)), flags.join(" | "));
    await assert.rejects(() => VENDORS_GEN.generate(S), err => !!(err.flags && err.flags.length));
  }
  assert.deepEqual(plain(VENDORS_GEN.validate(base())), []);
});
