// Guided Start blank tests. Run: node --test tests/*.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { root, larkspurText } from "./harness.mjs";

const DETAIL = {
  US: ["United States", "AMER", "USD", "biweekly", "+1", "SSN", "", "Denver, New York, Austin, Chicago, San Francisco", "5-digit ZIP"],
  GB: ["United Kingdom", "EMEA", "GBP", "monthly", "+44", "", "", "London, Manchester", ""],
  CA: ["Canada", "AMER", "CAD", "biweekly", "+1", "", "", "Toronto, Vancouver", ""],
  DE: ["Germany", "EMEA", "EUR", "monthly", "+49", "", "", "Berlin, Munich", ""],
  IE: ["Ireland", "EMEA", "EUR", "monthly", "+353", "", "", "Dublin, Cork", ""],
  FR: ["France", "EMEA", "EUR", "monthly", "+33", "", "", "Paris, Lyon", ""],
  NL: ["Netherlands", "EMEA", "EUR", "monthly", "+31", "", "", "Amsterdam", ""],
  AU: ["Australia", "APAC", "AUD", "fortnightly", "+61", "", "", "Sydney, Melbourne", ""],
};

const loadBlank = () => {
  const ctx = { console };
  ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  const scripts = [
    "vendor/faker-core.js", "vendor/faker-locales/en_US.js", "vendor/faker-locales/en_IE.js", "vendor/faker-locales/en_GB.js",
    "vendor/faker-locales/de.js", "vendor/js-yaml.min.js", "data/countries.js", "gen/common.js",
    "gen/units.js", "gen/vendors.js", "gen/applications.js",
    "gen/company/core.js", "gen/company/rules.js", "gen/company/org.js", "gen/company/facilities.js",
    "gen/company/catalog.js", "gen/company/applications.js", "gen/company/assets.js", "gen/company/report.js",
    "gen/company/guard.js", "gen/company/blank.js", "profiles/larkspur-pay.js",
  ];
  for (const s of scripts) vm.runInContext(readFileSync(path.join(root, s), "utf8"), ctx, { filename: s });
  const COUNTRY_LIST = vm.runInContext("COUNTRY_LIST", ctx);
  const COUNTRIES = {}, COUNTRY_META = {};
  COUNTRY_LIST.split(";").forEach(r => {
    const [c, rest] = r.split(":"), [nm, rg, cu, ph, cap, tz, loc] = rest.split("|");
    COUNTRY_META[c] = { cap, tz, loc };
    COUNTRIES[c] = DETAIL[c] || [nm, rg, cu, "", "+" + ph, "", "", cap || "", ""];
  });
  ctx.COUNTRIES = COUNTRIES; ctx.COUNTRY_META = COUNTRY_META;
  return { COMPANY: vm.runInContext("COMPANY", ctx) };
};

const { COMPANY } = loadBlank();
const failed = ctx => ctx.checks.filter(c => !c.ok).map(c => c.name);
const runForm = async (F) => {
  const P = await COMPANY.toProfile(F);
  return { P, ctx: COMPANY.run(P, { seed: F.seed, profileName: "blank.yaml", modules: COMPANY.modulesFor(F.include), exact: true }) };
};

test("a guided company with every dataset builds and passes the output checks", async () => {
  const F = COMPANY.blankDefaults({ name: "Northbridge Works", industry: "saas", size: "small", hq: "US", other: ["DE"], seed: 2026 });
  assert.equal(COMPANY.guardErrors(COMPANY.formModel(F)).length, 0);
  const { ctx } = await runForm(F);
  assert.equal(failed(ctx).join("; "), "");
  assert.ok(ctx.tables["people.csv"]);
  assert.ok(ctx.tables["facilities_sites.csv"]);
  assert.ok(ctx.tables["vendors.csv"]);
  assert.ok(ctx.tables["applications.csv"]);
  assert.ok(ctx.tables["assets.csv"]);
});

test("a guided company with Applications and CMDB excluded produces no application or asset files", async () => {
  const F = COMPANY.blankDefaults({
    name: "Northbridge Works", industry: "saas", size: "small", hq: "US", other: ["DE"], seed: 2026,
    include: { facilities: true, units: true, hr: true, vendors: true, applications: false, cmdb: false },
  });
  const { ctx } = await runForm(F);
  assert.equal(failed(ctx).join("; "), "");
  assert.equal(ctx.tables["applications.csv"], undefined);
  assert.equal(ctx.tables["assets.csv"], undefined);
  assert.ok(ctx.tables["people.csv"]);
});

test("guardrail: locations outside the selected countries", () => {
  const F = COMPANY.blankDefaults({ name: "Rhine Oak", industry: "saas", size: "small", hq: "DE", other: ["US"], seed: 1 });
  F.sites = [
    { id: "LOC-DE-BER", city: "Berlin", country: "DE", staff: 1 },
    { id: "LOC-US-DEN", city: "Denver", country: "US", state: "Colorado", staff: 1 },
    { id: "LOC-FR-PAR", city: "Paris", country: "FR", staff: 1 },
  ];
  const hit = COMPANY.guard(COMPANY.formModel(F)).find(x => x.message.includes("These locations don't match the countries you selected."));
  assert.ok(hit);
  assert.equal(hit.level, "error");
});

test("guardrail: a site with no staff is a warning", () => {
  const F = COMPANY.blankDefaults({ name: "Northbridge Works", seed: 1 });
  F.sites[0].staff = 0;
  F.staffSites = [];
  const hit = COMPANY.guard({ ...COMPANY.formModel(F), staffSites: [] }).find(x => /no staff/.test(x.message));
  assert.ok(hit);
  assert.equal(hit.level, "warning");
});

test("guardrail: staff with no site is an error", () => {
  const F = COMPANY.blankDefaults({ name: "Northbridge Works", seed: 1 });
  F.sites = [];
  const hit = COMPANY.guard(COMPANY.formModel({ ...F, sites: [] })).find(x => x.message === "Staff with no site.");
  assert.ok(hit);
  assert.equal(hit.level, "error");
});

test("guardrail: headcount that doesn't fit the size band", () => {
  const F = COMPANY.blankDefaults({ name: "Northbridge Works", size: "startup", seed: 1 });
  F.headcount = 400;
  const hit = COMPANY.guardErrors(COMPANY.formModel(F)).find(x => /Headcount/.test(x.message));
  assert.ok(hit);
});

test("guardrail: hierarchy depth or unit count that's impossible for the size", () => {
  const F = COMPANY.blankDefaults({ name: "Northbridge Works", size: "startup", seed: 1 });
  F.depth = 3; F.unitCount = 80;
  const msgs = COMPANY.guardErrors(COMPANY.formModel(F)).map(x => x.message).join(" ");
  assert.match(msgs, /impossible/);
});

test("guardrail: missing governance roles for the industry", () => {
  const F = COMPANY.blankDefaults({ name: "Rhine Oak", industry: "saas", size: "small", hq: "DE", other: [], seed: 1 });
  F.roles = [];
  const msgs = COMPANY.guardErrors(COMPANY.formModel(F)).map(x => x.message).join(" ");
  assert.match(msgs, /privacy officer|Missing governance role/);
});

test("guardrail: vendors or apps that reference missing locations or units", () => {
  const F = COMPANY.blankDefaults({ name: "Northbridge Works", seed: 1 });
  F.units = [{ id: "NW" }];
  F.vendors = [{ id: "V-NONE", owning_business_unit: "NOPE", country: "US" }];
  F.apps = [{ id: "APP-001", name: "Ledger", hosting: "SaaS", vendor: "V-NONE", owning_business_unit: "NOPE" }];
  const msgs = COMPANY.guardErrors(COMPANY.formModel(F)).map(x => x.message).join(" ");
  assert.match(msgs, /unit that doesn't exist/);
});

test("guardrail: SaaS apps without a vendor", () => {
  const F = COMPANY.blankDefaults({ name: "Northbridge Works", seed: 1 });
  F.apps = [{ id: "APP-001", name: "Mail", hosting: "SaaS", vendor: "" }];
  const hit = COMPANY.guardErrors(COMPANY.formModel(F)).find(x => /no vendor/.test(x.message));
  assert.ok(hit);
});

test("guardrail: currency, time zone, or legal entity that doesn't match a site's country", () => {
  const F = COMPANY.blankDefaults({ name: "Northbridge Works", hq: "US", seed: 1 });
  F.sites[0].currency = "EUR";
  F.sites[0].time_zone = "Europe/Berlin";
  F.sites[0].legal_entity = "Wrong Entity";
  const msgs = COMPANY.guardErrors(COMPANY.formModel(F)).map(x => x.message).join(" ");
  assert.match(msgs, /currency/);
  assert.match(msgs, /time zone/);
  assert.match(msgs, /legal entity/);
});

test("with Vendors off, SaaS apps get a blank vendor warning and the build still runs", async () => {
  const F = COMPANY.blankDefaults({
    name: "Northbridge Works", seed: 7,
    include: { facilities: true, units: true, hr: true, vendors: false, applications: true, cmdb: false },
  });
  const { P, ctx } = await runForm(F);
  assert.ok(P.applications.some(a => String(a.hosting).includes("SaaS") && !a.vendor));
  const warn = COMPANY.guard({ ...COMPANY.formModel(F), apps: P.applications }).find(x => /blank vendor/.test(x.message));
  assert.ok(warn);
  assert.equal(warn.level, "warning");
  assert.ok(ctx.tables["applications.csv"]);
});

test("Surprise Me passes every guardrail, and the same seed gives the same company", async () => {
  const base = COMPANY.blankDefaults({ name: "Northbridge Works", seed: 1 });
  const a = COMPANY.surprise(base, 4242, "all");
  const b = COMPANY.surprise(base, 4242, "all");
  assert.equal(COMPANY.guardErrors(COMPANY.formModel(a)).map(x => x.message).join("; "), "");
  assert.equal(JSON.stringify(a), JSON.stringify(b));
  const ra = await runForm(a), rb = await runForm(b);
  assert.equal(COMPANY.toCSV(ra.ctx.tables["people.csv"]), COMPANY.toCSV(rb.ctx.tables["people.csv"]));
});

test("YAML round trip restores the guided company", async () => {
  const F = COMPANY.blankDefaults({ name: "Northbridge Works", seed: 2026 });
  const P = await COMPANY.toProfile(F);
  const yaml = COMPANY.dumpProfile(P);
  const back = COMPANY.parseProfile(yaml);
  assert.equal(back.company.name, "Northbridge Works");
  assert.ok(back.guided);
  const ctx = COMPANY.run(back, { seed: 2026, profileName: "blank.yaml", modules: COMPANY.modulesFor(back.include), exact: true });
  assert.equal(failed(ctx).join("; "), "");
});

test("Larkspur and uploaded profiles still run", () => {
  const P = COMPANY.parseProfile(larkspurText());
  const ctx = COMPANY.run(P, { profileName: "larkspur-pay.profile.yaml" });
  assert.equal(ctx.checks.length, 23);
  assert.equal(failed(ctx).join("; "), "");
});

test("Start from lists Larkspur Pay first, then Blank, and has no Start blank button", () => {
  const src = readFileSync(path.join(root, "ui/company.js"), "utf8");
  assert.match(src, /\$\{esc\(p\.title\)\} \(example\)<\/option>`\)\.join\(""\)}<option value="blank">Blank<\/option>/);
  assert.equal(src.includes("Start blank"), false);
  assert.equal(src.includes("coBlankBtn"), false);
});

test("guided form has More detail, a seed field in Generate and check, and no Lock or Keep control", () => {
  const src = readFileSync(path.join(root, "ui/blank.js"), "utf8");
  assert.match(src, /More detail/);
  assert.match(src, /id="bkSeed"/);
  assert.match(src, /build-bar/);
  assert.equal(src.includes('class="seed-end"><label class="lbl" for="bkSeed">Seed</label>'), true);
  assert.equal(src.includes(">Lock<"), false);
  assert.equal(src.includes(">Keep<"), false);
  assert.equal(src.includes("data-keep"), false);
  assert.equal(src.includes("data-lock"), false);
  assert.equal(src.includes("btn-ghost\" type=\"button\" id=\"bkOver\""), false);
});

test("More detail vendor categories change the generated profile", async () => {
  const F = COMPANY.blankDefaults({ name: "Northbridge Works", industry: "saas", seed: 2026 });
  F.vendorCats = ["cloud"];
  F.vendorData = ["hr"];
  const P = await COMPANY.toProfile(F);
  assert.ok(P.vendors.length);
  assert.ok(P.vendors.every(v => v.type === "Cloud infrastructure"));
});

test("guardrail: vendor mix must add up to 100%", () => {
  const F = COMPANY.blankDefaults({ name: "Northbridge Works", seed: 1 });
  F.vendorMix = { Critical: 10, High: 20, Medium: 40, Low: 10 };
  const hit = COMPANY.guardErrors(COMPANY.formModel(F)).find(x => /Risk tier mix/.test(x.message));
  assert.ok(hit);
});

test("section Surprise Me re-rolls only that section", () => {
  const F = COMPANY.blankDefaults({ name: "Northbridge Works", seed: 1, headcount: 80, vendorN: 20 });
  const next = COMPANY.surprise(F, 99, "vendors");
  assert.equal(next.headcount, 80);
  assert.equal(next.name, "Northbridge Works");
});
