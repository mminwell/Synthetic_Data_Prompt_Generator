/* In-app help: overlay drawer loaded from content/help/<area>.md */
(() => {
  const TOPICS = [
    { id: "home", label: "Home" },
    { id: "units", label: "Business Units" },
    { id: "vendors", label: "Vendors" },
    { id: "applications", label: "Applications" },
    { id: "hr", label: "HR data" },
    { id: "facilities", label: "Facilities data" },
    { id: "cmdb", label: "CMDB data" },
    { id: "company", label: "Build a company" },
  ];
  const GUIDE = "docs/Synthetic%20Data%20Generator%20-%20User%20Guide.pdf";
  const cache = {};
  const state = { topic: "home", query: "", last: null };

  const currentTopic = () => {
    const id = (location.hash || "#home").slice(1);
    if (id === "company" || id === "units" || id === "vendors" || id === "applications" || id === "hr" || id === "facilities" || id === "cmdb") return id;
    return "home";
  };

  const safeHref = url => {
    const u = String(url || "").trim();
    if (/^(https?:|mailto:)/i.test(u)) return u;
    if (u.startsWith("#") || u.startsWith("./") || u.startsWith("../") || /^[\w./%+\- ]+$/.test(u)) return u;
    return "";
  };

  const inline = raw => {
    const slots = [];
    const hold = html => { slots.push(html); return `\u0000${slots.length - 1}\u0000`; };
    let s = String(raw ?? "");
    s = s.replace(/`([^`]+)`/g, (_, c) => hold(`<code>${esc(c)}</code>`));
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, href) => {
      const safe = safeHref(href);
      return safe ? hold(`<a href="${esc(safe)}">${esc(t)}</a>`) : esc(t);
    });
    s = esc(s);
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/(^|[^\w*])\*([^*]+)\*(?!\*)/g, "$1<em>$2</em>");
    return s.replace(/\u0000(\d+)\u0000/g, (_, i) => slots[+i]);
  };

  const mdToHtml = src => {
    const lines = String(src || "").replace(/\r\n/g, "\n").split("\n");
    const out = [];
    let para = [], list = null;
    const flushP = () => { if (para.length) { out.push(`<p>${inline(para.join(" "))}</p>`); para = []; } };
    const flushL = () => { if (list) { out.push(`<${list.tag}>${list.items.map(i => `<li>${inline(i)}</li>`).join("")}</${list.tag}>`); list = null; } };
    for (const line of lines) {
      const h = /^(#{1,3})\s+(.+)$/.exec(line);
      const ul = /^[-*]\s+(.+)$/.exec(line);
      const ol = /^\d+\.\s+(.+)$/.exec(line);
      if (!line.trim()) { flushP(); flushL(); continue; }
      if (h) { flushP(); flushL(); out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); continue; }
      if (ul) { flushP(); if (!list || list.tag !== "ul") { flushL(); list = { tag: "ul", items: [] }; } list.items.push(ul[1]); continue; }
      if (ol) { flushP(); if (!list || list.tag !== "ol") { flushL(); list = { tag: "ol", items: [] }; } list.items.push(ol[1]); continue; }
      flushL(); para.push(line.trim());
    }
    flushP(); flushL();
    return out.join("");
  };

  const fallback = () =>
    `<p>Help for this page could not be loaded. If you opened the app as a file, browsers block loading the help pages. Serve the folder locally, for example with <code>python3 -m http.server 8765</code>, or use the live site.</p>` +
    `<p>You can still open the <a href="${GUIDE}">User Guide (PDF)</a>.</p>`;

  const loadTopic = async id => {
    if (cache[id] != null) return cache[id];
    try {
      const res = await fetch(`content/help/${id}.md`);
      if (!res.ok) throw new Error("missing");
      cache[id] = await res.text();
    } catch (e) {
      cache[id] = "";
    }
    return cache[id];
  };

  const loadAll = () => Promise.all(TOPICS.map(t => loadTopic(t.id)));

  const matches = (text, q) => !q || String(text).toLowerCase().includes(q);

  const render = async () => {
    const q = state.query.trim().toLowerCase();
    await loadAll();
    const visible = TOPICS.filter(t => matches(t.label + "\n" + (cache[t.id] || ""), q));
    if (visible.length && !visible.some(t => t.id === state.topic)) state.topic = visible[0].id;
    $("#helpTopics").innerHTML = TOPICS.map(t => {
      const hit = visible.some(v => v.id === t.id);
      return `<button type="button" class="help-topic${t.id === state.topic ? " active" : ""}" data-help="${t.id}" ${hit ? "" : "hidden"}>${esc(t.label)}</button>`;
    }).join("");
    const body = $("#helpBody");
    if (q && !visible.length) {
      body.innerHTML = `<p>No help topics match “${esc(state.query.trim())}”.</p>`;
      return;
    }
    const text = cache[state.topic];
    body.innerHTML = text ? mdToHtml(text) : fallback();
  };

  const openHelp = async () => {
    state.last = document.activeElement;
    state.topic = currentTopic();
    state.query = "";
    $("#helpSearch").value = "";
    $("#helpBg").hidden = false;
    $("#helpBtn").setAttribute("aria-expanded", "true");
    await render();
    $("#helpSearch").focus();
  };

  const closeHelp = () => {
    if ($("#helpBg").hidden) return;
    $("#helpBg").hidden = true;
    $("#helpBtn").setAttribute("aria-expanded", "false");
    state.last && state.last.focus();
  };

  $("#helpBtn").onclick = () => ($("#helpBg").hidden ? openHelp() : closeHelp());
  $("#helpClose").onclick = closeHelp;
  $("#helpBg").addEventListener("mousedown", e => { if (e.target.id === "helpBg") closeHelp(); });
  $("#helpTopics").addEventListener("click", e => {
    const btn = e.target.closest("[data-help]");
    if (!btn) return;
    state.topic = btn.dataset.help;
    render();
  });
  $("#helpSearch").addEventListener("input", e => { state.query = e.target.value; render(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#helpBg").hidden) closeHelp(); });
  window.addEventListener("hashchange", () => { if (!$("#helpBg").hidden) { state.topic = currentTopic(); render(); } });
})();
