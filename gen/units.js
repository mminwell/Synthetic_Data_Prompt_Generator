/* Business Units generator. Same settings + seed => same units.
   IDs follow the company builder: company code, then DIV, DIV-UNT, DIV-UNT-DEP.
   Later Vendors and Applications can point at these ids. */
const UNITS_GEN = (() => {
  const COLS = ["id", "name", "parent", "level", "leader", "cost_center", "headcount", "location", "legal_entity"];
  const LEVELS = { 1: ["Division"], 2: ["Division", "Business unit"], 3: ["Division", "Business unit", "Department"] };
  const NEXT = { Company: null, Division: "Company", "Business unit": "Division", Department: "Business unit" };
  const SPREADS = [
    ["hq", "Mostly at headquarters"],
    ["even", "Evenly across countries"],
    ["offices", "Across every office"],
  ];
  const COUNT_MIN = 1, COUNT_MAX = 200;

  /* Each industry: company-style 3-letter division codes, nested units, leader titles. */
  const INDUSTRIES = {
    payroll: {
      label: "Payroll and fintech",
      hq: "US",
      tree: [
        d("EXE", "Executive Office", "Chief Executive Officer", [
          u("OFF", "Executive Office", "Chief of Staff", [["ADM", "Office of the CEO"]]),
        ]),
        d("FIN", "Finance", "Chief Financial Officer", [
          u("ACC", "Accounting and Reporting", "Corporate Controller", [["GL", "General Ledger"], ["AP", "Accounts Payable"]]),
          u("TRS", "Treasury", "Treasurer", [["SWF", "SWIFT Operations"], ["CSH", "Cash Management"]]),
          u("FPA", "Financial Planning and Analysis", "Director, FP&A", [["BDG", "Budgeting"], ["FOR", "Forecasting"]]),
          u("TAX", "Tax", "Director, Tax", [["DIR", "Direct Tax"], ["IND", "Indirect Tax"]]),
        ]),
        d("OPS", "Operations", "Chief Operating Officer", [
          u("SUP", "Customer Support", "Director, Customer Support", [["T1", "Tier 1 Support"], ["T2", "Tier 2 Support"]]),
          u("PPO", "Payroll and Payment Operations", "Director, Payroll Operations", [["PAY", "Payroll Processing"], ["PMT", "Payment Operations"]]),
          u("IT", "Corporate IT", "Director, Corporate IT", [["HLP", "Service Desk"], ["EUC", "End User Computing"]]),
          u("WRK", "Workplace and Facilities", "Workplace Manager", [["FAC", "Facilities"], ["REC", "Reception"]]),
        ]),
        d("TEC", "Technology", "Chief Technology Officer", [
          u("ENG", "Engineering", "VP, Engineering", [["PAY", "Payroll Engineering"], ["PMT", "Payments Engineering"], ["PLT", "Platform Engineering"]]),
          u("SRE", "Infrastructure and SRE", "Head of Infrastructure", [["CLD", "Cloud Operations"], ["OBS", "Observability"]]),
          u("DAT", "Data", "Director, Data", [["ENG", "Data Engineering"], ["ANL", "Analytics"]]),
        ]),
        d("PRD", "Product", "Chief Product Officer", [
          u("PM", "Product Management", "Director, Product", [["PAY", "Payroll Product"], ["PMT", "Payments Product"]]),
          u("DES", "Product Design", "Director, Design", [["UX", "UX Design"], ["RES", "Design Research"]]),
        ]),
        d("REV", "Sales and Marketing", "Chief Revenue Officer", [
          u("SLS", "Sales", "VP, Sales", [["NA", "North America Sales"], ["EMEA", "EMEA Sales"]]),
          u("MKT", "Marketing", "VP, Marketing", [["DEM", "Demand Generation"], ["BRD", "Brand"]]),
          u("CS", "Customer Success", "Director, Customer Success", [["ONB", "Onboarding"], ["REN", "Renewals"]]),
        ]),
        d("SEC", "Security", "Chief Security Officer", [
          u("CYB", "Cyber Security", "CISO", [["ENG", "Security Engineering"], ["OPS", "Security Operations"], ["APP", "Application Security"], ["IAM", "Identity and Access"]]),
          u("GRC", "Security GRC", "Director, Security GRC", [["POL", "Policies"], ["TST", "Control Testing"]]),
          u("ORK", "Operational Risk", "VP, Operational Risk", [["TPR", "Third-Party Risk"], ["PCI", "PCI Compliance"]]),
        ]),
        d("RSK", "Risk", "Chief Risk Officer", [
          u("ERM", "Enterprise Risk", "VP, Enterprise Risk", [["STR", "Strategic Risk"]]),
          u("CMP", "Compliance", "VP, Compliance", [["AML", "BSA/AML"], ["LIC", "Licensing"]]),
          u("PRV", "Privacy", "Chief Privacy Officer", [["DPO", "Data Protection"], ["PIA", "Privacy Assessments"]]),
        ]),
        d("LGL", "Legal", "General Counsel", [
          u("COR", "Corporate Legal", "Deputy General Counsel", [["COM", "Commercial Contracts"], ["EMP", "Employment Law"]]),
        ]),
        d("PPL", "People", "Chief Human Resources Officer", [
          u("HR", "Human Resources", "Director, HR", [["TA", "Talent Acquisition"], ["BP", "HR Business Partners"]]),
          u("CLN", "Health Clinic", "Clinic Physician", [["CAR", "Clinical Care"]]),
        ]),
        d("AUD", "Internal Audit", "Chief Audit Executive", [
          u("IA", "Internal Audit", "IT Audit Manager", [["IT", "IT Audit"], ["OPS", "Operational Audit"]]),
        ]),
      ],
    },
    healthcare: {
      label: "Healthcare",
      hq: "US",
      tree: [
        d("EXE", "Executive Office", "Chief Executive Officer", [
          u("OFF", "Executive Office", "Chief of Staff", [["ADM", "Administration"]]),
        ]),
        d("CLN", "Clinical Operations", "Chief Medical Officer", [
          u("MED", "Medical Staff", "Chief of Staff, Medical", [["HOS", "Hospital Medicine"], ["SPC", "Specialty Clinics"]]),
          u("NRS", "Nursing", "Chief Nursing Officer", [["IP", "Inpatient Nursing"], ["OP", "Outpatient Nursing"]]),
          u("PHM", "Pharmacy", "Director, Pharmacy", [["IP", "Inpatient Pharmacy"], ["OP", "Outpatient Pharmacy"]]),
          u("LAB", "Laboratory", "Director, Laboratory", [["CHM", "Chemistry"], ["MIC", "Microbiology"]]),
        ]),
        d("PAT", "Patient Access", "VP, Patient Access", [
          u("REG", "Registration", "Director, Registration", [["SCH", "Scheduling"], ["ADM", "Admissions"]]),
          u("HIM", "Health Information", "Director, HIM", [["COD", "Coding"], ["ROI", "Release of Information"]]),
        ]),
        d("REV", "Revenue Cycle", "Chief Financial Officer", [
          u("BIL", "Patient Billing", "Director, Billing", [["INS", "Insurance Billing"], ["SP", "Self-Pay"]]),
          u("PAY", "Payer Relations", "Director, Payer Relations", [["CON", "Contracting"], ["DEN", "Denials"]]),
        ]),
        d("QLT", "Quality and Compliance", "Chief Quality Officer", [
          u("QI", "Quality Improvement", "Director, Quality", [["MSR", "Quality Measurement"]]),
          u("CMP", "Compliance", "Chief Compliance Officer", [["HIP", "HIPAA Privacy"], ["REG", "Regulatory"]]),
          u("INF", "Infection Prevention", "Director, Infection Prevention", [["SUR", "Surveillance"]]),
        ]),
        d("TEC", "Technology", "Chief Information Officer", [
          u("EHR", "Clinical Systems", "Director, Clinical Systems", [["EHR", "EHR Support"], ["INT", "Interfaces"]]),
          u("IT", "Corporate IT", "Director, IT", [["HLP", "Service Desk"], ["NET", "Network"]]),
          u("SEC", "Information Security", "CISO", [["OPS", "Security Operations"], ["IAM", "Identity"]]),
        ]),
        d("OPS", "Operations", "Chief Operating Officer", [
          u("FAC", "Facilities", "Director, Facilities", [["PLT", "Plant Operations"]]),
          u("SUP", "Supply Chain", "Director, Supply Chain", [["PUR", "Purchasing"], ["INV", "Inventory"]]),
          u("EVS", "Environmental Services", "Director, EVS", [["HSK", "Housekeeping"]]),
        ]),
        d("PPL", "People", "Chief Human Resources Officer", [
          u("HR", "Human Resources", "Director, HR", [["TA", "Talent Acquisition"], ["EDU", "Clinical Education"]]),
        ]),
        d("FIN", "Finance", "Controller", [
          u("ACC", "Accounting", "Controller", [["GL", "General Ledger"], ["AP", "Accounts Payable"]]),
        ]),
      ],
    },
    saas: {
      label: "SaaS and technology",
      hq: "US",
      tree: [
        d("EXE", "Executive Office", "Chief Executive Officer", [
          u("OFF", "Executive Office", "Chief of Staff", [["ADM", "Administration"]]),
        ]),
        d("TEC", "Engineering", "Chief Technology Officer", [
          u("PLT", "Platform", "VP, Platform", [["INF", "Infrastructure"], ["DEV", "Developer Experience"]]),
          u("APP", "Application Engineering", "VP, Application Engineering", [["WEB", "Web"], ["API", "API"], ["MOB", "Mobile"]]),
          u("DAT", "Data", "Director, Data", [["ENG", "Data Engineering"], ["SCI", "Data Science"]]),
          u("SRE", "Site Reliability", "Head of SRE", [["ONC", "On-call"], ["OBS", "Observability"]]),
        ]),
        d("PRD", "Product", "Chief Product Officer", [
          u("PM", "Product Management", "Director, Product", [["COR", "Core Product"], ["GRO", "Growth Product"]]),
          u("DES", "Design", "Director, Design", [["UX", "Product Design"], ["RES", "Research"]]),
        ]),
        d("REV", "Go to Market", "Chief Revenue Officer", [
          u("SLS", "Sales", "VP, Sales", [["ENT", "Enterprise Sales"], ["SMB", "SMB Sales"]]),
          u("MKT", "Marketing", "VP, Marketing", [["DEM", "Demand Generation"], ["PMM", "Product Marketing"]]),
          u("CS", "Customer Success", "VP, Customer Success", [["ONB", "Onboarding"], ["SUP", "Support"]]),
        ]),
        d("SEC", "Security", "CISO", [
          u("APP", "Application Security", "Director, AppSec", [["REV", "Code Review"]]),
          u("OPS", "Security Operations", "Director, SecOps", [["SOC", "SOC"], ["IR", "Incident Response"]]),
          u("GRC", "Security GRC", "Director, GRC", [["CMP", "Compliance"]]),
        ]),
        d("FIN", "Finance", "Chief Financial Officer", [
          u("ACC", "Accounting", "Controller", [["GL", "General Ledger"]]),
          u("FPA", "FP&A", "Director, FP&A", [["BDG", "Planning"]]),
        ]),
        d("PPL", "People", "Chief People Officer", [
          u("HR", "Human Resources", "Director, HR", [["TA", "Talent"], ["OPS", "People Operations"]]),
        ]),
        d("LGL", "Legal", "General Counsel", [
          u("COR", "Corporate Legal", "Deputy GC", [["COM", "Commercial"]]),
        ]),
        d("OPS", "Operations", "Chief Operating Officer", [
          u("IT", "Corporate IT", "Director, IT", [["HLP", "Service Desk"]]),
          u("WRK", "Workplace", "Workplace Manager", [["FAC", "Facilities"]]),
        ]),
      ],
    },
    retail: {
      label: "Retail",
      hq: "US",
      tree: [
        d("EXE", "Executive Office", "Chief Executive Officer", [
          u("OFF", "Executive Office", "Chief of Staff", [["ADM", "Administration"]]),
        ]),
        d("STR", "Stores", "Chief Stores Officer", [
          u("OPS", "Store Operations", "VP, Store Operations", [["NA", "North America Stores"], ["REG", "Regional Stores"]]),
          u("LP", "Loss Prevention", "Director, Loss Prevention", [["INV", "Investigations"]]),
        ]),
        d("MER", "Merchandising", "Chief Merchandising Officer", [
          u("BUY", "Buying", "VP, Buying", [["APP", "Apparel"], ["HOM", "Home"]]),
          u("PLN", "Planning", "Director, Planning", [["ALC", "Allocation"], ["INV", "Inventory Planning"]]),
        ]),
        d("ECM", "E-commerce", "VP, E-commerce", [
          u("WEB", "Digital Store", "Director, Digital", [["SITE", "Site Operations"], ["MKT", "Digital Marketing"]]),
          u("FUL", "Fulfillment", "Director, Fulfillment", [["DC", "Distribution Centers"], ["RET", "Returns"]]),
        ]),
        d("SUP", "Supply Chain", "VP, Supply Chain", [
          u("LOG", "Logistics", "Director, Logistics", [["INB", "Inbound"], ["OUT", "Outbound"]]),
        ]),
        d("MKT", "Marketing", "Chief Marketing Officer", [
          u("BRD", "Brand", "Director, Brand", [["CMP", "Campaigns"]]),
        ]),
        d("TEC", "Technology", "Chief Information Officer", [
          u("POS", "Store Systems", "Director, Store Systems", [["POS", "POS Support"]]),
          u("IT", "Corporate IT", "Director, IT", [["HLP", "Service Desk"]]),
          u("SEC", "Information Security", "CISO", [["OPS", "Security Operations"]]),
        ]),
        d("FIN", "Finance", "Chief Financial Officer", [
          u("ACC", "Accounting", "Controller", [["GL", "General Ledger"], ["AP", "Accounts Payable"]]),
        ]),
        d("PPL", "People", "Chief Human Resources Officer", [
          u("HR", "Human Resources", "Director, HR", [["TA", "Talent Acquisition"], ["STR", "Store HR"]]),
        ]),
      ],
    },
    manufacturing: {
      label: "Manufacturing",
      hq: "US",
      tree: [
        d("EXE", "Executive Office", "Chief Executive Officer", [
          u("OFF", "Executive Office", "Chief of Staff", [["ADM", "Administration"]]),
        ]),
        d("PRD", "Production", "VP, Production", [
          u("PLT", "Plant Operations", "Plant Manager", [["A", "Plant A"], ["B", "Plant B"]]),
          u("MNT", "Maintenance", "Director, Maintenance", [["MEC", "Mechanical"], ["ELE", "Electrical"]]),
        ]),
        d("QLT", "Quality", "VP, Quality", [
          u("QA", "Quality Assurance", "Director, QA", [["INC", "Incoming Inspection"], ["FIN", "Final Inspection"]]),
          u("QC", "Quality Control", "Director, QC", [["LAB", "Quality Lab"]]),
        ]),
        d("ENG", "Engineering", "VP, Engineering", [
          u("PDE", "Product Engineering", "Director, Product Engineering", [["DES", "Design"], ["TST", "Test"]]),
          u("MFE", "Manufacturing Engineering", "Director, Manufacturing Engineering", [["PRC", "Process Engineering"]]),
        ]),
        d("SUP", "Supply Chain", "VP, Supply Chain", [
          u("PUR", "Purchasing", "Director, Purchasing", [["DIR", "Direct Materials"], ["IND", "Indirect"]]),
          u("LOG", "Logistics", "Director, Logistics", [["WH", "Warehousing"], ["SHP", "Shipping"]]),
        ]),
        d("EHS", "Environment, Health and Safety", "Director, EHS", [
          u("SAF", "Safety", "Safety Manager", [["PLT", "Plant Safety"]]),
          u("ENV", "Environmental", "Environmental Manager", [["CMP", "Environmental Compliance"]]),
        ]),
        d("SLS", "Sales", "VP, Sales", [
          u("OEM", "OEM Sales", "Director, OEM Sales", [["NA", "North America"]]),
          u("DIS", "Distribution", "Director, Distribution", [["CHN", "Channel"]]),
        ]),
        d("TEC", "Technology", "Chief Information Officer", [
          u("OT", "Operational Technology", "Director, OT", [["SCD", "SCADA"]]),
          u("IT", "Corporate IT", "Director, IT", [["HLP", "Service Desk"]]),
        ]),
        d("FIN", "Finance", "Chief Financial Officer", [
          u("ACC", "Accounting", "Controller", [["CST", "Cost Accounting"], ["GL", "General Ledger"]]),
        ]),
        d("PPL", "People", "Chief Human Resources Officer", [
          u("HR", "Human Resources", "Director, HR", [["TA", "Talent"], ["LR", "Labor Relations"]]),
        ]),
      ],
    },
    federal: {
      label: "Federal contractor",
      hq: "US",
      tree: [
        d("EXE", "Executive Office", "Chief Executive Officer", [
          u("OFF", "Executive Office", "Chief of Staff", [["ADM", "Administration"]]),
        ]),
        d("FED", "Federal Programs", "President, Federal", [
          u("SLS", "Federal Sales", "Director, Federal Sales", [["CAP", "Capture"], ["PRP", "Proposals"]]),
          u("ENG", "Federal Engineering", "Director, Federal Engineering", [["DEV", "Cleared Development"], ["OPS", "Federal Operations"]]),
          u("SUP", "Federal Support", "Manager, Federal Support", [["HD", "Cleared Help Desk"]]),
        ]),
        d("CON", "Contracts", "VP, Contracts", [
          u("ADM", "Contract Administration", "Director, Contracts", [["SUB", "Subcontracts"], ["MOD", "Modifications"]]),
          u("PRC", "Pricing", "Director, Pricing", [["CST", "Cost Volume"]]),
        ]),
        d("SEC", "Security", "Facility Security Officer", [
          u("PER", "Personnel Security", "Personnel Security Manager", [["CLR", "Clearances"]]),
          u("PHY", "Physical Security", "Physical Security Manager", [["ACC", "Access Control"]]),
          u("CYB", "Cyber Security", "CISO", [["CUI", "CUI Protection"], ["OPS", "Security Operations"]]),
        ]),
        d("CMP", "Compliance", "Chief Compliance Officer", [
          u("FAR", "FAR/DFARS", "Director, Government Compliance", [["CST", "Cost Accounting Standards"]]),
          u("EXP", "Export Control", "Export Control Officer", [["ITAR", "ITAR/EAR"]]),
        ]),
        d("TEC", "Technology", "Chief Technology Officer", [
          u("ENG", "Engineering", "VP, Engineering", [["PLT", "Platform"], ["APP", "Applications"]]),
          u("IT", "Corporate IT", "Director, IT", [["HLP", "Service Desk"]]),
        ]),
        d("FIN", "Finance", "Chief Financial Officer", [
          u("ACC", "Accounting", "Controller", [["GOV", "Government Accounting"], ["GL", "General Ledger"]]),
        ]),
        d("PPL", "People", "Chief Human Resources Officer", [
          u("HR", "Human Resources", "Director, HR", [["TA", "Cleared Recruiting"], ["BP", "HR Business Partners"]]),
        ]),
        d("LGL", "Legal", "General Counsel", [
          u("GOV", "Government Contracts Legal", "Counsel, Government Contracts", [["BID", "Bid Protests"]]),
        ]),
      ],
    },
  };

  function d(code, name, title, units) { return { code, name, title, units }; }
  function u(code, name, title, depts) { return { code, name, title, depts: (depts || []).map(([c, n]) => ({ code: c, name: n })) }; }

  const companyCode = name => {
    const words = String(name || "CO").replace(/[^A-Za-z0-9 ]/g, " ").trim().split(/\s+/).filter(Boolean);
    const raw = (words.length >= 2 ? words[0][0] + words[1][0] : (words[0] || "CO").slice(0, 2)).toUpperCase();
    return (raw + "XX").slice(0, 2);
  };

  const cityCode = city => {
    if (typeof globalThis.cityCode === "function") return globalThis.cityCode(city);
    const k = String(city || "").toLowerCase().trim();
    const a = k.normalize("NFD").replace(/[^a-z ]/g, "").trim(), w = a.split(/\s+/).filter(Boolean);
    return ((w.length >= 3 ? w.map(x => x[0]).join("") : (w[0] || "xxx").slice(0, 3)) || "XXX").toUpperCase().padEnd(3, "X");
  };

  const sitesOf = S => {
    const out = [];
    (S.countries || []).forEach(c => {
      const list = c.sites && c.sites.length ? c.sites : [{ id: `LOC-${c.cc}-${cityCode(GEN.meta(c.cc).capital || c.cc)}`, city: GEN.meta(c.cc).capital || c.cc, cc: c.cc }];
      list.forEach(s => out.push({ id: s.id, city: s.city, cc: s.cc || c.cc }));
    });
    return out;
  };

  /* Company plus one unit at each chosen level. */
  const minUnits = depth => ({ 1: 2, 2: 3, 3: 4 }[depth] || 4);
  const wholeCount = n => Number.isInteger(n) || (typeof n === "string" && /^\d+$/.test(n.trim()));

  function validate(S) {
    const flags = [];
    const industry = INDUSTRIES[S.industry];
    const depth = +S.depth || 0;
    const raw = S.n;
    const n = typeof raw === "string" && raw.trim() !== "" ? +raw : +raw;
    const countries = S.countries || [];
    if (!industry) flags.push("Choose an industry preset.");
    if (![1, 2, 3].includes(depth)) flags.push("Choose a hierarchy depth: divisions, business units, or departments.");
    if (raw === "" || raw == null || Number.isNaN(n)) flags.push("Enter a whole number of units from 1 to 200.");
    else if (!wholeCount(raw) || !Number.isInteger(n)) flags.push("Unit count must be a whole number.");
    else if (n < COUNT_MIN || n > COUNT_MAX) flags.push("Unit count must be from 1 to 200.");
    if (!countries.length) flags.push("Choose at least one country.");
    if (countries.length && Number.isInteger(n) && n >= COUNT_MIN && countries.length > n)
      flags.push(`There are ${countries.length} countries and only ${n} units, so units cannot spread across every selected country.`);
    if (depth && Number.isInteger(n) && n > 1 && n < minUnits(depth))
      flags.push(`A ${LEVELS[depth].join(" → ").toLowerCase()} hierarchy needs at least ${minUnits(depth)} units. Raise the unit count or choose a shallower hierarchy.`);
    if (S.industry === "federal" && countries.length && !countries.some(c => c.cc === "US"))
      flags.push("Federal contractor needs the United States among the selected countries.");
    if (S.spread && !SPREADS.some(x => x[0] === S.spread)) flags.push("Choose how units spread across locations.");
    return flags;
  }

  const flatten = (industry, depth) => {
    const rows = [];
    industry.tree.forEach(div => {
      rows.push({ id: div.code, name: div.name, parent: "", level: "Division", title: div.title, leaf: depth === 1 });
      if (depth < 2) return;
      div.units.forEach(bu => {
        const id = `${div.code}-${bu.code}`;
        rows.push({ id, name: bu.name, parent: div.code, level: "Business unit", title: bu.title, leaf: depth === 2 || !bu.depts.length });
        if (depth < 3) return;
        bu.depts.forEach(dep => {
          rows.push({ id: `${id}-${dep.code}`, name: dep.name, parent: id, level: "Department", title: `Manager, ${dep.name}`, leaf: true });
        });
      });
    });
    return rows;
  };

  const pickCount = (catalog, n, depth) => {
    /* Keep the company row plus a tree of exactly n units. Prefer whole branches, then add extras. */
    if (n <= 1) return [];
    const need = n - 1;
    const keep = [];
    const byParent = {};
    catalog.forEach(r => (byParent[r.parent] = byParent[r.parent] || []).push(r));
    const walk = parent => {
      (byParent[parent] || []).forEach(r => {
        if (keep.length >= need) return;
        keep.push(r);
        walk(r.id);
      });
    };
    walk("");
    const ids = new Set(keep.map(r => r.id));
    let rows = keep.filter(r => !r.parent || ids.has(r.parent));
    const has = level => rows.some(r => r.level === level);
    const add = row => { if (rows.length < need && !rows.some(r => r.id === row.id)) rows.push(row); };
    if (!has("Division") && catalog[0]) add(catalog.find(r => r.level === "Division"));
    if (depth >= 2 && !has("Business unit")) {
      const bu = catalog.find(r => r.level === "Business unit" && rows.some(p => p.id === r.parent));
      if (bu) add(bu);
    }
    if (depth >= 3 && !has("Department")) {
      const dep = catalog.find(r => r.level === "Department" && rows.some(p => p.id === r.parent));
      if (dep) add(dep);
    }
    let k = 1;
    while (rows.length < need) {
      if (depth >= 3) {
        const parents = rows.filter(r => r.level === "Business unit");
        const p = parents[(k - 1) % parents.length];
        add({ id: `${p.id}-X${k}`, name: `${p.name} Team ${k}`, parent: p.id, level: "Department", title: `Manager, ${p.name} Team ${k}`, leaf: true });
      } else if (depth === 2) {
        const parents = rows.filter(r => r.level === "Division");
        const p = parents[(k - 1) % parents.length];
        add({ id: `${p.id}-X${k}`, name: `${p.name} Unit ${k}`, parent: p.id, level: "Business unit", title: `Director, ${p.name} Unit ${k}`, leaf: true });
      } else {
        add({ id: `X${String(k).padStart(2, "0")}`, name: `Division ${k}`, parent: "", level: "Division", title: `VP, Division ${k}`, leaf: true });
      }
      k++;
    }
    const kept = new Set(rows.map(r => r.id));
    rows = rows.filter(r => !r.parent || kept.has(r.parent)).slice(0, need);
    const leaves = new Set(rows.filter(r => !rows.some(c => c.parent === r.id)).map(r => r.id));
    return rows.map(r => ({ ...r, leaf: leaves.has(r.id) }));
  };

  const pickSite = (R, sites, primary, spread, i) => {
    if (!sites.length) return { id: "", cc: primary };
    if (spread === "hq") {
      const hq = sites.filter(s => s.cc === primary);
      const pool = hq.length ? hq : sites;
      return R.chance(0.7) ? R.pick(pool) : R.pick(sites);
    }
    if (spread === "even") {
      const ccs = [...new Set(sites.map(s => s.cc))];
      const cc = ccs[i % ccs.length];
      const pool = sites.filter(s => s.cc === cc);
      return R.pick(pool);
    }
    return sites[i % sites.length];
  };

  async function generate(S) {
    const flags = validate(S);
    if (flags.length) { const err = new Error(flags[0]); err.flags = flags; throw err; }
    const industry = INDUSTRIES[S.industry];
    const depth = +S.depth;
    const R = GEN.rng((S.seed >>> 0) ^ 0x51ED7A11);
    const locales = (S.countries || []).map(c => GEN.meta(c.cc).locale || "en");
    if (!window.FakerCore) await GEN.prepare(locales);
    const primary = (S.countries || []).some(c => c.cc === S.primary) ? S.primary : S.countries[0].cc;
    const sites = sitesOf(S);
    const code = companyCode(S.company);
    const catalog = pickCount(flatten(industry, depth), +S.n, depth);
    const usedNames = new Set();
    const leader = (cc, title) => {
      const loc = GEN.meta(cc).locale || "en";
      const fk = GEN.faker(loc, (S.seed ^ GEN.hash(title + cc)) >>> 0);
      for (let k = 0; k < 8; k++) {
        const nm = GEN.name(R, cc, loc, fk, R.chance(0.5));
        const full = `${nm.first} ${nm.last}`;
        if (!usedNames.has(full)) { usedNames.add(full); return full; }
      }
      const nm = GEN.name(R, cc, loc, fk, R.chance(0.5));
      return `${nm.first} ${nm.last}`;
    };

    const units = [{
      id: code, name: S.company || "Fictional Company", parent: "", level: "Company",
      title: "Chief Executive Officer", leaf: catalog.length === 0,
    }, ...catalog.map(r => ({ ...r, parent: r.parent || code }))];

    const byId = Object.fromEntries(units.map(u => [u.id, u]));
    units.forEach((u, i) => {
      const site = u.level === "Company" ? (sites.find(s => s.cc === primary) || sites[0]) : pickSite(R, sites, primary, S.spread || "hq", i);
      u.site = site;
      u.leader = leader(site.cc, u.title);
      u.own = u.leaf ? R.int(4, 28) : R.int(1, 3);
    });
    /* Headcount rolls up: a parent is its own staff plus every child. */
    const kids = {};
    units.forEach(u => { if (u.parent) (kids[u.parent] = kids[u.parent] || []).push(u); });
    const roll = id => {
      const u = byId[id];
      u.headcount = u.own + (kids[id] || []).reduce((s, c) => s + roll(c.id), 0);
      return u.headcount;
    };
    roll(code);

    const rows = units.map(u => ({
      id: u.id,
      name: u.name,
      parent: u.parent,
      level: u.level,
      leader: u.leader,
      cost_center: `CC-${u.id}`,
      headcount: u.headcount,
      location: u.site.id,
      legal_entity: GEN.entity(S.company || "Fictional Company", u.site.cc),
    }));
    return { table: "business_units", pk: "id", rows, flags: [] };
  }

  function prompt(S, fmt) {
    const industry = INDUSTRIES[S.industry] || { label: S.industry };
    const depth = LEVELS[+S.depth] || LEVELS[3];
    const countries = (S.countries || []).map(c => `${GEN.meta(c.cc).name} (${c.cc})`).join(", ") || "the home country";
    const spread = (SPREADS.find(x => x[0] === S.spread) || SPREADS[0])[1];
    const FMT = {
      csv: "a CSV file with a header row",
      xlsx: "an Excel .xlsx workbook with a header row (sheet name: business_units)",
      sql: "PostgreSQL CREATE TABLE and INSERT statements for a table named business_units (store IDs as text)",
      json: "a JSON array of objects, one per unit",
      md: "a Markdown table with a header row",
    };
    return [
      `You are generating a realistic but entirely synthetic business-unit hierarchy for ${S.company || "a fictional company"}, a fictional ${industry.label} company. Nothing may describe a real person or company.`,
      "",
      "## Deliverable",
      `Write one self-contained Python 3 script that generates exactly ${S.n} business units and saves them as ${FMT[fmt] || FMT.csv}. Use a fixed random seed (${S.seed}) so every run produces identical output. After the script, show a preview of the first 5 rows.`,
      `Treat ${S.asof || "today"} as today's date.`,
      "",
      "## Hierarchy",
      `- Levels, in order: Company, then ${depth.join(", then ")}.`,
      "- Exactly one Company row. Its parent is blank.",
      "- Every other parent must be an existing unit at the level directly above.",
      `- Unit IDs follow the company-builder style: company code (for example MW), then division codes such as FIN, business-unit codes such as FIN-ACC, and department codes such as FIN-ACC-GL.`,
      "",
      "## Fields",
      "Include exactly these fields, in this order:",
      ...COLS.map((c, i) => `${i + 1}. ${c}`),
      "",
      "## Countries and locations",
      `- Countries: ${countries}.`,
      `- Spread: ${spread}.`,
      "- location is a site ID such as LOC-US-DEN. Every location must belong to one of the selected countries.",
      "- legal_entity is the employing entity for that country, for example <Company> Inc. or <Company> Ltd.",
      "",
      "## Rules",
      "- Names are realistic for the chosen industry.",
      "- Leaders are fictional people. Do not use real names.",
      "- cost_center is CC- followed by the unit id.",
      "- headcount rolls up: a parent is at least the sum of its children.",
      `- There must be exactly ${S.n} rows.`,
      "- If two settings contradict each other, stop and say so rather than inventing inconsistent rows.",
      "- Return only the script and the preview.",
    ].join("\n");
  }

  return { COLS, INDUSTRIES, SPREADS, LEVELS, COUNT_MIN, COUNT_MAX, companyCode, minUnits, validate, generate, prompt };
})();
