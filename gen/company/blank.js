/* Guided Start blank: form state -> company profile in the existing schema.
   Units, vendors and applications come from the quick-dataset generators. */
(() => {
  const INCLUDE = COMPANY.INCLUDE;
  const cityList = cc => String((COUNTRIES[cc] || [])[7] || GEN.meta(cc).capital || cc).split(",").map(s => s.trim()).filter(Boolean);
  const slugDom = name => `${GEN.slug(name) || "company"}.example`;
  const siteId = (cc, city, used) => {
    let id = `LOC-${cc}-${(typeof cityCode === "function" ? cityCode(city) : city.slice(0, 3).toUpperCase())}`, k = 2;
    while (used.has(id)) id = `LOC-${cc}-${city.slice(0, 3).toUpperCase()}${k++}`;
    used.add(id); return id;
  };
  const phoneMain = (cc, city) => {
    if (cc === "GB") return null;
    const p = GEN.place(cc, city), meta = GEN.meta(cc);
    if (cc === "US") return `+1 ${p.area || "303"}-555-0100`;
    if (cc === "PH") return `+63 2 0000 0100`;
    return `+${meta.phone || "1"} 000 0100`;
  };

  COMPANY.blankDefaults = (over = {}) => {
    const name = over.name || "Northbridge Works";
    const industry = over.industry || "saas";
    const size = over.size || "small";
    const hq = over.hq || "US";
    const other = over.other || [];
    const band = COMPANY.SIZE[size];
    const include = Object.fromEntries(INCLUDE.map(k => [k, over.include ? over.include[k] !== false : true]));
    const countries = [hq, ...other];
    const used = new Set();
    const sites = [];
    countries.forEach((cc, i) => {
      const city = cityList(cc)[0];
      const place = GEN.place(cc, city);
      sites.push({
        id: siteId(cc, city, used), name: GEN.siteName(place.city || city, i === 0 && cc === hq),
        type: i === 0 && cc === hq ? "Headquarters" : ((over.siteTypes || ["Office"]).includes("Office") ? "Office" : (over.siteTypes || ["Office"])[0]), city: place.city || city, state: place.state || "",
        country: cc, staff: 1,
      });
    });
    const mid = Math.round((band.min + Math.min(band.max, band.min * 3)) / 2);
    return {
      name, industry, size, hq, other, founded: over.founded || 2016, include,
      seed: over.seed || 2026,
      sites: over.sites || sites,
      depth: over.depth || band.depth[1],
      unitCount: over.unitCount || Math.min(band.units[1], Math.max(band.units[0], size === "startup" ? 8 : 24)),
      spread: over.spread || "hq",
      headcount: over.headcount || Math.min(band.max, Math.max(band.min, mid)),
      vendorN: over.vendorN || (size === "startup" ? 8 : 20),
      vendorCats: over.vendorCats || VENDORS_GEN.catsFor(industry),
      vendorData: over.vendorData || VENDORS_GEN.dataFor(industry),
      vendorMix: over.vendorMix || { ...VENDORS_GEN.MIX_DEFAULT },
      realVendorNames: !!over.realVendorNames,
      vendorSpread: over.vendorSpread || "hq",
      siteTypes: over.siteTypes || ["Headquarters", "Office"],
      hrTypes: over.hrTypes || { "Full-time": 88, "Part-time": 4, Contractor: 4, Intern: 2, Temporary: 2 },
      hrStatus: over.hrStatus || { Active: 87, "On Leave": 5, "Pending Start": 1, Terminated: 7 },
      cmdbClouds: over.cmdbClouds || ["AWS"],
      appN: over.appN || (size === "startup" ? 8 : 16),
      appCats: over.appCats || APPLICATIONS_GEN.catsFor(industry),
      appData: over.appData || APPLICATIONS_GEN.dataFor(industry),
      hostMix: over.hostMix || { ...APPLICATIONS_GEN.HOST_DEFAULT },
      appMix: over.appMix || { ...APPLICATIONS_GEN.MIX_DEFAULT },
      internet: over.internet ?? APPLICATIONS_GEN.INTERNET_DEFAULT,
      realAppNames: !!over.realAppNames,
      cmdbN: over.cmdbN || 0,
      roles: over.roles || COMPANY.rolesFor({ industry, size, hq, other }),
    };
  };

  COMPANY.formModel = F => {
    const countries = COMPANY.countriesOf(F);
    const sites = (F.include.facilities === false && F.include.hr !== false)
      ? (F.sites && F.sites.length ? F.sites : COMPANY.blankDefaults(F).sites)
      : (F.sites || []);
    return {
      ...F, sites,
      staffSites: sites.filter(s => s.staff !== 0).map(s => s.id),
      companyCode: UNITS_GEN.companyCode(F.name),
      usPersons: countries.includes("US"),
    };
  };

  const countriesArg = F => COMPANY.countriesOf(F).map(cc => ({
    cc, sites: (F.sites || []).filter(s => s.country === cc).map(s => ({ id: s.id, city: s.city, cc })),
  }));

  COMPANY.surprise = (F, seed, section) => {
    const R = COMPANY.rng(seed, "surprise", section || "all");
    const industries = Object.keys(UNITS_GEN.INDUSTRIES);
    const sizes = Object.keys(COMPANY.SIZE);
    const pool = ["US", "GB", "CA", "DE", "IE", "FR", "NL", "AU"];
    const next = { ...F, seed };
    const inc = F.include || {};
    const roll = key => {
      if (key !== "company" && inc[key] === false) return false;
      return !section || section === "all" || section === key;
    };
    if (roll("company")) {
      next.industry = R.choice(industries);
      next.size = R.choice(sizes.filter(s => s !== "enterprise"));
      next.hq = R.choice(pool);
      next.other = R.sample(pool.filter(c => c !== next.hq), R.range(0, 3));
      next.founded = R.range(1998, 2022);
      if (next.industry === "federal" && next.hq !== "US" && !next.other.includes("US")) next.other = ["US", ...next.other];
    }
    const companyRolled = roll("company");
    const base = COMPANY.blankDefaults({ ...next, sites: undefined });
    if (roll("facilities") || companyRolled) {
      next.sites = base.sites;
      if (next.other.length && R.choice([true, false])) {
        const cc = next.other[0], city = cityList(cc)[Math.min(1, cityList(cc).length - 1)] || cityList(cc)[0];
        const used = new Set(next.sites.map(s => s.id));
        const place = GEN.place(cc, city);
        if (!next.sites.some(s => s.city === (place.city || city) && s.country === cc))
          next.sites.push({ id: siteId(cc, city, used), name: GEN.siteName(place.city || city, false), type: "Office",
            city: place.city || city, state: place.state || "", country: cc, staff: 1 });
      }
    }
    const band = COMPANY.SIZE[next.size];
    if (roll("units")) {
      next.depth = band.depth[1];
      next.unitCount = R.range(band.units[0], Math.min(band.units[1], band.units[0] + 12) + 1);
      next.spread = R.choice(["hq", "even", "offices"]);
    }
    if (roll("hr"))
      next.headcount = R.range(band.min, Math.min(band.max, band.min + Math.max(20, Math.round((band.max - band.min) * 0.4))) + 1);
    if (roll("vendors")) {
      next.vendorCats = VENDORS_GEN.catsFor(next.industry);
      next.vendorData = VENDORS_GEN.dataFor(next.industry);
      next.vendorN = next.size === "startup" ? 8 : 16;
      next.vendorMix = { ...VENDORS_GEN.MIX_DEFAULT };
    }
    if (roll("applications")) {
      next.appCats = APPLICATIONS_GEN.catsFor(next.industry);
      next.appData = APPLICATIONS_GEN.dataFor(next.industry);
      next.appN = next.size === "startup" ? 8 : 12;
      next.hostMix = { ...APPLICATIONS_GEN.HOST_DEFAULT };
      next.appMix = { ...APPLICATIONS_GEN.MIX_DEFAULT };
      next.internet = APPLICATIONS_GEN.INTERNET_DEFAULT;
    }
    next.roles = COMPANY.rolesFor(next);
    next.include = next.include || base.include;
    if (!next.sites || !next.sites.length) next.sites = COMPANY.blankDefaults({ ...next, sites: undefined }).sites;
    /* Re-roll until the live guardrails report zero errors. */
    if (COMPANY.guardErrors(COMPANY.formModel(next)).length) {
      const safe = COMPANY.blankDefaults({ name: next.name, seed, industry: next.industry === "federal" ? "federal" : next.industry, hq: next.industry === "federal" ? "US" : next.hq, other: next.other, size: next.size, include: next.include });
      return { ...next, ...safe, seed, name: next.name, roles: COMPANY.rolesFor(safe) };
    }
    return next;
  };

  const dtypeKey = name => {
    const hit = Object.entries(VENDORS_GEN.DTYPES).find(([, n]) => n === name);
    return hit ? hit[0] : GEN.slug(name).slice(0, 12) || "data";
  };

  COMPANY.toProfile = async F => {
    const model = COMPANY.formModel(F);
    const inc = model.include;
    const name = String(model.name || "Northbridge Works").trim();
    const code = UNITS_GEN.companyCode(name);
    const countries = COMPANY.countriesOf(model);
    const sitesIn = (model.sites && model.sites.length) ? model.sites : COMPANY.blankDefaults(model).sites;
    const hqSite = sitesIn.find(s => s.country === model.hq) || sitesIn[0];
    const asOf = "2026-11-25";
    const founded = +model.founded || 2016;
    const roles = COMPANY.rolesFor(model);
    const positions = {};
    const hqId = hqSite.id;
    roles.forEach((r, i) => {
      positions[r.key] = i ? { title: r.title, unit: code, site: hqId, reports_to: "ceo" } : { title: r.title, unit: code, site: hqId };
    });
    if (!positions.ceo) positions.ceo = { title: "Chief Executive Officer", unit: code, site: hqId };
    sitesIn.forEach((s, i) => {
      const key = `fac_${i}`;
      positions[key] = { title: `Facilities Manager, ${s.city}`, unit: code, site: s.id, reports_to: "ceo" };
      s.facility_manager = key;
    });

    let unitRows = [{ id: code, name, parent: "", level: "Company" }];
    if (inc.units !== false) {
      const pack = await UNITS_GEN.generate({
        n: +model.unitCount, seed: +model.seed, asof: asOf, company: name, domain: slugDom(name),
        industry: model.industry, depth: +model.depth, spread: model.spread || "hq",
        primary: model.hq, countries: countriesArg({ ...model, sites: sitesIn }),
      });
      unitRows = pack.rows;
    }

    const leaves = unitRows.filter(u => !unitRows.some(c => c.parent === u.id));
    const staffN = inc.hr === false ? Math.max(roles.length + sitesIn.length, 1) : Math.max(+model.headcount || 1, roles.length + sitesIn.length);
    const per = Math.max(1, Math.floor(staffN / Math.max(1, leaves.length)));
    let left = staffN;
    const units = unitRows.map(u => {
      const level = { Company: "company", Division: "division", "Business unit": "business_unit", Department: "department" }[u.level] || u.level;
      const row = { code: u.id, name: u.name, level };
      if (u.parent) row.parent = u.parent;
      if (u.level === "Company") row.head = "ceo";
      if (leaves.includes(u) || unitRows.length === 1) {
        const site = sitesIn.find(s => s.id === u.location) || hqSite;
        const n = u === leaves[leaves.length - 1] || unitRows.length === 1 ? left : Math.min(left, per);
        left -= n;
        row.headcount = { [site.id]: Math.max(n, 1) };
        if (!row.head) row.head = "ceo";
      }
      return row;
    });
    if (left > 0) {
      const last = units.find(u => u.headcount) || units[units.length - 1];
      last.headcount = last.headcount || { [hqId]: 0 };
      const k = Object.keys(last.headcount)[0];
      last.headcount[k] += left;
    }
    /* Named positions sit on the company unit; keep that headcount high enough. */
    const co = units.find(u => u.level === "company");
    co.headcount = co.headcount || {};
    for (const p of Object.values(positions)) {
      if (p.unit !== code) continue;
      co.headcount[p.site] = Math.max(co.headcount[p.site] || 0, 0) + 1;
    }
    for (const [site, n] of Object.entries(co.headcount)) co.headcount[site] = Math.max(n, 1);

    const dataKeys = inc.vendors === false && inc.applications === false ? ["hr"] : (model.vendorData || model.appData || VENDORS_GEN.dataFor(model.industry));
    const data_types = dataKeys.map(k => ({
      key: k, name: VENDORS_GEN.DTYPES[k] || k, category: "Business data",
      classification: ["phi", "cui", "card", "eu", "payroll"].includes(k) ? "Restricted" : "Confidential",
      regulatory_tags: k === "eu" ? ["GDPR"] : k === "phi" ? ["HIPAA"] : [],
      steward: positions.dpo ? "dpo" : positions.hipaa_po ? "hipaa_po" : "ceo",
    }));

    let vendors = [];
    if (inc.vendors !== false) {
      const pack = await VENDORS_GEN.generate({
        n: +model.vendorN, seed: +model.seed, asof: asOf, company: name, domain: slugDom(name),
        industry: model.industry, spread: model.vendorSpread || model.spread || "hq", realNames: !!model.realVendorNames,
        categories: model.vendorCats, dataTypes: model.vendorData, mix: model.vendorMix,
        primary: model.hq, countries: countriesArg({ ...model, sites: sitesIn }),
      });
      vendors = pack.rows.map(v => ({
        code: v.id, name: v.name, domain: v.domain, tier: v.tier, type: v.category,
        data: String(v.data_types || "").split(",").map(s => s.trim()).filter(Boolean).map(dtypeKey).filter(k => data_types.some(d => d.key === k)),
        system_access: v.system_access === "Yes", country: v.country, owner: positions.it_dir ? "it_dir" : "ceo",
        units: inc.units === false ? [code] : [v.owning_business_unit].filter(id => units.some(u => u.code === id)),
        fictional: !model.realVendorNames,
      })).map(v => {
        const restricted = (v.data || []).some(k => ["phi", "cui", "card", "eu", "payroll"].includes(k));
        if (restricted && !["Critical", "High"].includes(v.tier)) v.tier = "High";
        return v;
      });
      vendors.forEach(v => { if (!v.units.length) v.units = [code]; });
    }

    let applications = [];
    if (inc.applications !== false) {
      const vendorN = inc.vendors === false ? 0 : +model.vendorN;
      let rows = [];
      if (inc.vendors === false) {
        const R = COMPANY.rng(model.seed, "apps-novendor");
        const cats = model.appCats || APPLICATIONS_GEN.catsFor(model.industry);
        rows = Array.from({ length: +model.appN }, (_, i) => {
          const saas = R.choice([true, false]);
          return {
            id: `APP-${String(i + 1).padStart(3, "0")}`, name: `${name} App ${i + 1}`,
            category: APPLICATIONS_GEN.CATS[cats[i % cats.length]], hosting: saas ? "SaaS" : "Built in-house (cloud)",
            internet_facing: "No", user_type: "Internal", sign_in_method: "Okta SSO",
            owning_business_unit: inc.units === false ? code : (leaves[i % leaves.length] || co).id || code,
            data_types: "", criticality: "Medium", rto_hours: 24, rpo_hours: 8, vendor: "",
          };
        });
      } else {
        const pack = await APPLICATIONS_GEN.generate({
          n: +model.appN, seed: +model.seed, asof: asOf, company: name, domain: slugDom(name),
          industry: model.industry, internet: +model.internet, realNames: !!model.realAppNames,
          categories: model.appCats, dataTypes: model.appData, mix: model.appMix, hostMix: model.hostMix,
          vendorN, primary: model.hq, countries: countriesArg({ ...model, sites: sitesIn }),
        });
        rows = pack.rows;
      }
      applications = rows.map(a => {
        const saas = String(a.hosting).includes("SaaS");
        const data = String(a.data_types || "").split(",").map(s => s.trim()).filter(Boolean).map(dtypeKey).filter(k => data_types.some(d => d.key === k));
        const unit = inc.units === false ? code : (units.some(u => u.code === a.owning_business_unit) ? a.owning_business_unit : code);
        return {
          id: a.id, name: a.name, kind: /product|customer/i.test(a.category) ? "product" : saas ? "corporate" : "platform",
          hosting: a.hosting === "SaaS" ? "SaaS" : (a.hosting || "Built in-house (cloud)"),
          internet_facing: a.internet_facing === "Yes" || a.internet_facing === true,
          users: a.user_type || "Internal", sign_in: a.sign_in_method || "Okta SSO",
          owner: "ceo", tech: positions.it_dir ? "it_dir" : "ceo", data, vendor: saas ? (a.vendor || "") : "",
          services: ["svc_corp_it"], revenue: "under $1M", outage: "under $10K", users_affected: "under 1,000",
          records: "under 1,000", rto: +a.rto_hours || 24, rpo: +a.rpo_hours || 8, mtd: 72, reputational: "Medium",
          unit,
        };
      });
    }

    const legal_entities = Object.fromEntries(countries.map(cc => [cc, GEN.entity(name, cc)]));
    const sites = sitesIn.map((s, i) => {
      const place = GEN.place(s.country, s.city);
      const meta = GEN.meta(s.country);
      const types = model.siteTypes || ["Headquarters", "Office"];
      const type = i === 0 && types.includes("Headquarters") ? "Headquarters" : (types.find(t => t !== "Headquarters") || s.type || "Office");
      return {
        id: s.id, name: s.name, type, city: s.city, state: s.state || place.state || "",
        country: s.country, region: meta.region, postal_code: s.postal_code || "00000",
        time_zone: s.time_zone || place.tz || meta.tz, ownership: "Leased", landlord: "Fictional Holdings LLC",
        lease_end: "2030-12-31", opened: `${founded}-03-01`, building: `${s.city} House`, floors: 2, area_sqft: 12000,
        facility_manager: s.facility_manager || `fac_${i}`, currency: s.currency || meta.currency,
        legal_entity: s.legal_entity || legal_entities[s.country],
      };
    });

    const phone_main = Object.fromEntries(sites.map(s => [s.id, phoneMain(s.country, s.city)]));
    const profile = {
      schema_version: 1, seed: +model.seed || 1,
      include: { ...inc },
      guided: { ...model, sites: sitesIn, roles },
      company: {
        name, legal_name: GEN.entity(name, model.hq), code, email_domain: slugDom(name),
        industry: (UNITS_GEN.INDUSTRIES[model.industry] || {}).label || model.industry,
        founded, ownership: "Private", as_of: asOf, history_start: `${Math.max(founded, 2024)}-01-01`,
        annual_leaver_rate: inc.hr === false ? 0 : Math.max(0, Math.min(0.4, (+(model.hrStatus || {}).Terminated || 6) / 100)),
        contractor_share: Math.max(0, Math.min(0.4, (+(model.hrTypes || {}).Contractor || 3) / 100)), legal_entities,
      },
      sites, secure_areas: sites.map(s => ({
        id: `${s.id}-SA01`, name: "Network closet", site: s.id, type: "Network closet",
        access_control: "Badge; IT and facilities only", owner: positions.it_dir ? "it_dir" : "ceo", purpose: "Comms equipment",
      })),
      units, positions, ladders: Object.fromEntries(units.filter(u => u.headcount).map(u => [u.code, [`${u.name} Specialist`]])),
      data_types, vendors, applications,
      products: [], services: [{ key: "svc_corp_it", name: "Corporate IT services", type: "Internal service", units: [code], owner: positions.it_dir ? "it_dir" : "ceo", customers: "Internal", rto_hours: 24, data: data_types.some(d => d.key === "hr") ? ["hr"] : [data_types[0].key], products: [] }],
      business_functions: [],
      regulations_by_data_type: Object.fromEntries(data_types.map(d => [d.key, d.regulatory_tags || []])),
      generator_rules: {
        contractor_divisions: units.filter(u => u.level === "division").map(u => u.code),
        staff_per_lead: 8, on_leave_count: inc.hr === false ? 0 : Math.min(12, Math.max(0, Math.round(staffN * ((+(model.hrStatus || {})["On Leave"] || 5) / 100)))),
        default_site: hqId, phone_main,
        groups: {}, federal_group: "Federal access (US persons)", restricted_site: "",
        grc_positions: roles.map(r => r.key), ceo: "ceo",
        app_roles: {
          security_federal: positions.ciso ? "ciso" : "ceo", security_inhouse: positions.it_dir ? "it_dir" : "ceo",
          security_saas: positions.ciso ? "ciso" : "ceo", privacy_phi: positions.hipaa_po ? "hipaa_po" : "ceo",
          privacy_eu: positions.dpo ? "dpo" : "ceo", privacy_default: positions.dpo ? "dpo" : "ceo",
          continuity: "ceo", dr_federal: "ceo", dr_inhouse: positions.it_dir ? "it_dir" : "ceo", dr_saas: positions.it_dir ? "it_dir" : "ceo",
        },
        source_name: `${name} application inventory`, code_org: GEN.slug(name) || "company",
        accounts: { us: [`${GEN.slug(name)}-prod`, "100000000301", "us-west-2"], eu: [`${GEN.slug(name)}-eu`, "100000000302", "eu-west-1"],
          dr: [`${GEN.slug(name)}-dr`, "100000000303", "us-east-2"], gov: [`${GEN.slug(name)}-gov`, "100000000304", "us-gov-west-1"],
          sec: [`${GEN.slug(name)}-sec`, "100000000305", "us-west-2"], swift: [`${GEN.slug(name)}-swift`, "100000000306", "us-east-2"] },
        assets: {
          platform_owner: positions.it_dir ? "it_dir" : "ceo", federal_owner: "ceo",
          security_owner: positions.ciso ? "ciso" : "ceo", it_owner: positions.it_dir ? "it_dir" : "ceo",
          shared_clusters: {
            us: { name: "eks-prod-us-west-2", env: "Production", services: ["svc_corp_it"] },
            eu: { name: "eks-prod-eu-west-1", env: "Production", services: ["svc_corp_it"] },
            dr: { name: "eks-dr-us-east-2", env: "Disaster recovery", services: ["svc_corp_it"] },
            gov: { name: "eks-gov-us-gov-west-1", env: "Production", services: ["svc_corp_it"] },
          },
          bucket_apps: [], swift: { app: "" }, clinic: { app: "" }, network_owner_site: {},
          mac_share: 0.85, mac_share_divisions: {}, retired_laptop_share: 0.2, spare_laptops: 2, spare_site: hqId,
        },
      },
    };
    if (model.industry === "federal") {
      profile.generator_rules.groups = { "Federal access (US persons)": { description: "US persons on federal work", positions: roles.map(r => r.key) } };
    }
    return profile;
  };

  COMPANY.modulesFor = include => {
    const inc = include || {};
    const ids = [];
    if (inc.units !== false || inc.hr !== false || inc.facilities !== false || inc.vendors !== false || inc.applications !== false || inc.cmdb !== false) ids.push("org");
    if (inc.facilities !== false) ids.push("facilities");
    if (inc.vendors !== false) ids.push("catalog");
    if (inc.applications !== false) ids.push("applications");
    if (inc.cmdb !== false) ids.push("assets");
    return ids;
  };

  COMPANY.dumpProfile = P => {
    if (!window.jsyaml || !window.jsyaml.dump) throw new Error("The YAML writer isn't loaded");
    return window.jsyaml.dump(P, { lineWidth: 120, noRefs: true, skipInvalid: true });
  };
})();
