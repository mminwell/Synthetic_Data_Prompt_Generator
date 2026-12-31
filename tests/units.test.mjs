// Business Units generator tests. Run:  node --test tests/*.mjs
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

const loadUnits = () => {
  const ctx = { console };
  ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const s of ["vendor/faker-core.js", "vendor/faker-locales/en_US.js", "vendor/faker-locales/en_GB.js", "data/countries.js", "gen/common.js", "gen/units.js"])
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
  return { UNITS_GEN: vm.runInContext("UNITS_GEN", ctx), GEN: vm.runInContext("GEN", ctx) };
};

const { UNITS_GEN, GEN } = loadUnits();
const plain = x => JSON.parse(JSON.stringify(x));
const sites = (cc, cities) => cities.map(city => ({ id: `LOC-${cc}-${city.slice(0, 3).toUpperCase()}`, city, cc }));
const base = (over = {}) => ({
  n: 40, seed: 2026, asof: "2026-12-31", company: "Meridian Works", domain: "meridianworks.example",
  industry: "payroll", depth: 3, spread: "hq", primary: "US",
  countries: [
    { cc: "US", sites: sites("US", ["Denver", "New York"]) },
    { cc: "GB", sites: sites("GB", ["London"]) },
  ],
  ...over,
});
const run = (over = {}) => UNITS_GEN.generate(base(over));
const byId = rows => Object.fromEntries(rows.map(r => [r.id, r]));

test("same settings and seed give identical business units", async () => {
  const a = await run(), b = await run();
  assert.deepEqual(plain(a.rows), plain(b.rows));
  const fresh = loadUnits();
  const c = await fresh.UNITS_GEN.generate(base());
  assert.deepEqual(plain(c.rows), plain(a.rows));
});

test("a different seed changes leaders and keeps the hierarchy", async () => {
  const a = await run(), b = await run({ seed: 99 });
  assert.notDeepEqual(plain(a.rows.map(r => r.leader)), plain(b.rows.map(r => r.leader)));
  assert.equal(a.rows.length, b.rows.length);
  assert.deepEqual(plain(a.rows.map(r => r.id)), plain(b.rows.map(r => r.id)));
});

test("the generator writes exactly the requested unit count", async () => {
  const one = await run({ n: 1, depth: 1, countries: [{ cc: "US", sites: sites("US", ["Denver"]) }] });
  assert.equal(one.rows.length, 1);
  assert.equal(one.rows[0].level, "Company");
  for (const n of [56, 200]) {
    const { rows } = await run({ n, depth: 3 });
    assert.equal(rows.length, n, `n=${n}`);
    assert.equal(new Set(rows.map(r => r.id)).size, n);
  }
});

test("required columns are present on every row", async () => {
  const { rows } = await run();
  for (const r of rows) {
    assert.deepEqual(plain(Object.keys(r)), plain(UNITS_GEN.COLS));
    for (const c of UNITS_GEN.COLS) assert.notEqual(r[c], undefined, c);
  }
});

test("IDs follow the company-builder style and stay unique", async () => {
  const { rows } = await run();
  const ids = rows.map(r => r.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(rows[0].id, "MW");
  assert.equal(rows[0].level, "Company");
  assert.equal(rows[0].parent, "");
  assert.ok(rows.some(r => r.id === "FIN" && r.level === "Division"));
  assert.ok(rows.some(r => r.id === "FIN-ACC" && r.level === "Business unit" && r.parent === "FIN"));
  assert.ok(rows.some(r => /^FIN-ACC-[A-Z0-9]+$/.test(r.id) && r.level === "Department" && r.parent === "FIN-ACC"));
  assert.ok(rows.every(r => r.cost_center === `CC-${r.id}`));
});

test("parents exist, levels match the tree, and headcounts roll up", async () => {
  const { rows } = await run({ depth: 3, n: 60 });
  const map = byId(rows);
  const NEXT = { Division: "Company", "Business unit": "Division", Department: "Business unit" };
  assert.equal(rows.filter(r => r.level === "Company").length, 1);
  for (const r of rows) {
    if (r.level === "Company") { assert.equal(r.parent, ""); continue; }
    assert.ok(map[r.parent], `${r.id} parent ${r.parent} missing`);
    assert.equal(map[r.parent].level, NEXT[r.level], `${r.id} parent level`);
  }
  const kids = {};
  rows.forEach(r => { if (r.parent) (kids[r.parent] = kids[r.parent] || []).push(r); });
  for (const r of rows) {
    const sum = (kids[r.id] || []).reduce((s, c) => s + Number(c.headcount), 0);
    assert.ok(Number(r.headcount) >= sum, `${r.id} headcount ${r.headcount} < children ${sum}`);
  }
});

test("shallower depth omits lower levels", async () => {
  const one = await run({ depth: 1, n: 20 });
  assert.ok(one.rows.every(r => r.level === "Company" || r.level === "Division"));
  const two = await run({ depth: 2, n: 40 });
  assert.ok(two.rows.every(r => r.level !== "Department"));
  assert.ok(two.rows.some(r => r.level === "Business unit"));
});

test("locations come only from the selected countries", async () => {
  const { rows } = await run();
  const allowed = new Set(["LOC-US-DEN", "LOC-US-NEW", "LOC-GB-LON"]);
  for (const r of rows) {
    assert.ok(allowed.has(r.location), r.location);
    assert.match(r.location, /^LOC-(US|GB)-/);
  }
});

test("each industry preset produces industry-typical names", async () => {
  const expect = {
    payroll: "Payroll and Payment Operations",
    healthcare: "Clinical Operations",
    saas: "Engineering",
    retail: "Stores",
    manufacturing: "Production",
    federal: "Federal Programs",
  };
  for (const [industry, name] of Object.entries(expect)) {
    const countries = industry === "federal"
      ? [{ cc: "US", sites: sites("US", ["Denver"]) }]
      : base().countries;
    const { rows } = await run({ industry, countries, n: 40, depth: 2 });
    assert.ok(rows.some(r => r.name === name), `${industry} missing ${name}`);
  }
});

test("exports include every row and the required header", async () => {
  const { rows } = await run({ n: 20, depth: 2 });
  const cols = UNITS_GEN.COLS;
  const csv = GEN.toCSV(cols, rows);
  assert.equal(csv.replace(/^\uFEFF/, "").split(/\r?\n/)[0], cols.join(","));
  assert.equal(csv.trim().split(/\r?\n/).length, rows.length + 1);
  const json = JSON.parse(GEN.toJSON(cols, rows));
  assert.equal(json.length, rows.length);
  assert.deepEqual(Object.keys(json[0]), plain(cols));
  const md = GEN.toMD(cols, rows);
  assert.ok(md.startsWith(`| ${cols.join(" | ")} |`));
  const sql = GEN.toSQL("business_units", cols, rows, "id");
  assert.ok(sql.includes("CREATE TABLE business_units"));
  assert.match(sql, /id text PRIMARY KEY/);
  assert.ok(sql.includes("INSERT INTO business_units"));
});

test("the LLM prompt names the industry, fields, seed and ID style", () => {
  const text = UNITS_GEN.prompt(base(), "csv");
  assert.match(text, /Payroll and fintech/);
  assert.match(text, /seed \(2026\)/);
  assert.match(text, /FIN-ACC/);
  assert.match(text, /exactly 40/);
  for (const c of UNITS_GEN.COLS) assert.match(text, new RegExp(`\\b${c}\\b`));
});

test("guardrails flag contradictory inputs and generate refuses them", async () => {
  const cases = [
    [base({ countries: [] }), /country/i],
    [base({ n: 3, depth: 3 }), /at least/i],
    [base({ n: 2, depth: 2 }), /at least/i],
    [base({ n: 0 }), /1 to 200|whole number/i],
    [base({ n: 201 }), /1 to 200/i],
    [base({ n: 56.5 }), /whole number/i],
    [base({ n: "12.0" }), /whole number/i],
    [base({ n: "" }), /whole number|1 to 200/i],
    [base({ n: 2, countries: [{ cc: "US", sites: [] }, { cc: "GB", sites: [] }, { cc: "CA", sites: [] }] }), /countries/i],
    [base({ industry: "federal", countries: [{ cc: "GB", sites: sites("GB", ["London"]) }], primary: "GB" }), /United States/],
    [base({ industry: "nope" }), /industry/i],
  ];
  for (const [S, re] of cases) {
    const flags = UNITS_GEN.validate(S);
    assert.ok(flags.length, JSON.stringify(S));
    assert.ok(flags.some(f => re.test(f)), flags.join(" | "));
    await assert.rejects(() => UNITS_GEN.generate(S), err => !!(err.flags && err.flags.length));
  }
  assert.deepEqual(plain(UNITS_GEN.validate(base())), []);
});
