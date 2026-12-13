/* Python Interview Notebook — shared behaviour. No build step. */
(function () {
  "use strict";
  var NB = window.NB || { tracks: [] };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var slug = document.body.getAttribute("data-page") || "index";
  var flat = [];
  NB.tracks.forEach(function (t) { t.pages.forEach(function (p) { p.track = t; flat.push(p); }); });

  /* ---------- theme ---------- */
  var theme = store.get("nb-theme", window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  document.documentElement.setAttribute("data-theme", theme);

  /* ---------- progress ---------- */
  var prog = store.get("nb-progress", {}); // { slug: { qid: true } }
  function pageTotal(s) { var t = store.get("nb-total-" + s, 0); return t; }
  function pageDone(s) { return Object.keys(prog[s] || {}).filter(function (k) { return prog[s][k]; }).length; }

  /* ---------- shell ---------- */
  var base = ""; // all pages are flat in root
  var content = $("main#content");
  if (!content) return;
  var hasToc = slug !== "index";
  var shell = document.createElement("div");
  shell.className = "shell" + (hasToc ? "" : " no-toc");
  content.parentNode.insertBefore(shell, content);

  var top = document.createElement("header");
  top.className = "topbar";
  top.innerHTML =
    '<button class="icon-btn menu-btn" aria-label="Menu" id="menuBtn">☰</button>' +
    '<a class="brand" href="index.html"><div class="logo">py</div><span class="t">Interview Notebook</span></a>' +
    '<div class="top-spacer"></div>' +
    '<div class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
    '<input id="q" type="search" placeholder="সার্চ করুন… (  /  চাপুন )" autocomplete="off"><div class="search-results" id="sr"></div></div>' +
    '<button class="icon-btn" id="themeBtn" aria-label="Theme">◐</button>';
  document.body.insertBefore(top, document.body.firstChild);

  var side = document.createElement("nav");
  side.className = "sidebar";
  var allQ = 0, allDone = 0;
  var html = '<div class="overall" id="overall"></div><div class="bar"><i id="overallBar"></i></div>' +
    '<a href="index.html" class="' + (slug === "index" ? "cur" : "") + '">🏠 Home</a>';
  NB.tracks.forEach(function (t) {
    html += "<h4>" + t.name + "</h4>";
    t.pages.forEach(function (p) {
      var tot = pageTotal(p.slug), dn = Math.min(pageDone(p.slug), tot || 99999);
      allQ += tot; allDone += dn;
      html += '<a href="' + p.slug + '.html" class="' + (p.slug === slug ? "cur" : "") + '" data-slug="' + p.slug + '">' + p.title +
        '<span class="done">' + (tot ? dn + "/" + tot : "") + "</span></a>";
    });
  });
  side.innerHTML = html;
  var overlay = document.createElement("div");
  overlay.className = "overlay";
  shell.appendChild(side);
  shell.appendChild(content);
  document.body.appendChild(overlay);
  function refreshOverall() {
    var t = 0, d = 0;
    flat.forEach(function (p) { var tot = pageTotal(p.slug); t += tot; d += Math.min(pageDone(p.slug), tot); });
    var ov = $("#overall");
    if (ov) ov.textContent = t ? "মোট অগ্রগতি: " + d + " / " + t + " প্রশ্ন Mastered" : "প্রতিটি প্রশ্নে ✔ দিয়ে progress track করুন";
    var bar = $("#overallBar"); if (bar) bar.style.transform = "scaleX(" + (t ? d / t : 0) + ")";
    $$(".sidebar a[data-slug]").forEach(function (a) {
      var s = a.getAttribute("data-slug"), tot = pageTotal(s);
      var sp = $(".done", a); if (sp) sp.textContent = tot ? Math.min(pageDone(s), tot) + "/" + tot : "";
    });
  }
  refreshOverall();

  $("#menuBtn").onclick = function () { document.body.classList.toggle("nav-open"); };
  overlay.onclick = function () { document.body.classList.remove("nav-open"); };
  $("#themeBtn").onclick = function () {
    theme = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", theme);
    store.set("nb-theme", theme);
    if (window.mermaid && window.__mermaidSrc) renderMermaid(true);
  };
  var cur = $(".sidebar a.cur");
  if (cur && cur.scrollIntoView) { try { side.scrollTop = cur.offsetTop - 120; } catch (e) {} }

  /* ---------- Q&A: mastered + numbering ---------- */
  var qas = $$(".qa", content);
  if (qas.length) content.classList.add("qa-wrap");
  qas.forEach(function (q, i) {
    if (!q.id) q.id = "q" + (i + 1);
    var lab = document.createElement("label"); lab.className = "mastered";
    lab.innerHTML = '<input type="checkbox"> Mastered';
    var cb = $("input", lab);
    cb.checked = !!(prog[slug] && prog[slug][q.id]);
    q.classList.toggle("is-done", cb.checked);
    cb.onchange = function () {
      prog[slug] = prog[slug] || {}; prog[slug][q.id] = cb.checked; store.set("nb-progress", prog);
      q.classList.toggle("is-done", cb.checked); refreshOverall();
    };
    q.appendChild(lab);
    var lv = q.getAttribute("data-level"), hot = q.hasAttribute("data-hot");
    if (lv || hot) {
      var b = document.createElement("div"); b.className = "badges";
      if (lv) b.innerHTML += '<span class="badge ' + lv + '">' + (lv === "mid" ? "Mid-level" : "Senior") + "</span>";
      if (hot) b.innerHTML += '<span class="badge hot">🔥 প্রায়ই জিজ্ঞেস করে</span>';
      var h2 = $("h2", q); h2.parentNode.insertBefore(b, h2.nextSibling);
    }
  });
  if (qas.length) { store.set("nb-total-" + slug, qas.length); refreshOverall(); }

  /* ---------- headings anchors + TOC ---------- */
  var heads = $$("main#content h2");
  heads.forEach(function (h, i) {
    if (!h.id) { var p = h.closest(".qa"); h.id = p ? p.id + "-h" : "s" + (i + 1); }
  });
  if (hasToc) {
    var toc = document.createElement("aside"); toc.className = "toc";
    var th = "<b>এই পেজে</b>";
    heads.forEach(function (h) {
      var t = h.textContent.replace(/^\d+\s*/, "").trim();
      th += '<a href="#' + (h.closest(".qa") ? h.closest(".qa").id : h.id) + '">' + (t.length > 56 ? t.slice(0, 54) + "…" : t) + "</a>";
    });
    toc.innerHTML = th; shell.appendChild(toc);
    var links = $$("a", toc);
    var io = "IntersectionObserver" in window ? new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        if (e.isIntersecting) {
          var id = e.target.closest(".qa") ? e.target.closest(".qa").id : e.target.id;
          links.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + id); });
        }
      });
    }, { rootMargin: "-70px 0px -70% 0px" }) : null;
    if (io) heads.forEach(function (h) { io.observe(h); });
  }

  /* ---------- pager ---------- */
  var idx = flat.findIndex(function (p) { return p.slug === slug; });
  if (idx >= 0) {
    var pg = document.createElement("div"); pg.className = "pager";
    var pv = flat[idx - 1], nx = flat[idx + 1];
    pg.innerHTML = (pv ? '<a href="' + pv.slug + '.html"><small>← আগের টপিক</small>' + pv.title + "</a>" : "<span></span>") +
      (nx ? '<a class="next" href="' + nx.slug + '.html"><small>পরের টপিক →</small>' + nx.title + "</a>" : "<span></span>");
    content.appendChild(pg);
  }

  /* ---------- code blocks ---------- */
  function loadScript(src, cb) {
    var s = document.createElement("script"); s.src = src; s.onload = function () { cb(); }; s.onerror = function () { cb(new Error("load fail " + src)); };
    document.head.appendChild(s);
  }
  function loadCss(href) { var l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; document.head.appendChild(l); }
  loadCss("https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap");

  // runnable blocks -> editor widgets (must happen before highlight)
  var pyodidePromise = null, sqlPromise = null;
  var PRESETS = {
    company:
      "CREATE TABLE departments(id INTEGER PRIMARY KEY, name TEXT);" +
      "CREATE TABLE employees(id INTEGER PRIMARY KEY, name TEXT, dept_id INTEGER, salary INTEGER, manager_id INTEGER, joined DATE);" +
      "INSERT INTO departments VALUES (1,'Engineering'),(2,'Sales'),(3,'HR'),(4,'Finance');" +
      "INSERT INTO employees VALUES (1,'Rahim',1,90000,NULL,'2019-01-10'),(2,'Karim',1,75000,1,'2020-03-15'),(3,'Salma',1,75000,1,'2021-07-01')," +
      "(4,'Nasir',2,60000,1,'2018-11-20'),(5,'Mitu',2,52000,4,'2022-02-14'),(6,'Jahid',3,48000,1,'2017-05-05'),(7,'Tania',NULL,45000,1,'2023-01-09'),(8,'Rony',1,120000,NULL,'2016-09-30');",
    shop:
      "CREATE TABLE customers(id INTEGER PRIMARY KEY, name TEXT, city TEXT);" +
      "CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER, amount INTEGER, status TEXT, created DATE);" +
      "CREATE TABLE products(id INTEGER PRIMARY KEY, name TEXT, price INTEGER, stock INTEGER);" +
      "INSERT INTO customers VALUES (1,'Anika','Dhaka'),(2,'Bashir','Chattogram'),(3,'Chaity','Dhaka'),(4,'Dipu','Sylhet');" +
      "INSERT INTO orders VALUES (1,1,500,'paid','2024-01-05'),(2,1,1500,'paid','2024-02-11'),(3,2,700,'pending','2024-02-14'),(4,3,300,'paid','2024-03-01'),(5,3,900,'cancelled','2024-03-09'),(6,1,250,'paid','2024-03-20');" +
      "INSERT INTO products VALUES (1,'Keyboard',1200,40),(2,'Mouse',600,0),(3,'Monitor',15000,8);"
  };
  function getPyodide() {
    if (!pyodidePromise) pyodidePromise = new Promise(function (res, rej) {
      loadScript("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js", function (e) {
        if (e) return rej(e);
        window.loadPyodide().then(res, rej);
      });
    });
    return pyodidePromise;
  }
  function getSql() {
    if (!sqlPromise) sqlPromise = new Promise(function (res, rej) {
      loadScript("https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-wasm.js", function (e) {
        if (e) return rej(e);
        window.initSqlJs({ locateFile: function (f) { return "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/" + f; } }).then(res, rej);
      });
    });
    return sqlPromise;
  }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }

  $$("pre > code[data-run]", content).forEach(function (code) {
    var pre = code.parentNode, lang = /language-sql/.test(code.className) ? "sql" : "python";
    var src = code.textContent.replace(/^\n+|\s+$/g, "");
    var preset = code.getAttribute("data-db") || "company";
    var box = document.createElement("div"); box.className = "runner";
    box.innerHTML = '<div class="runner-bar"><span>▶ ' + lang + (lang === "sql" ? " · sqlite (" + preset + " db)" : " · Pyodide") + '</span><span class="sp"></span><button class="reset">Reset</button><button class="run">Run</button></div>' +
      '<textarea spellcheck="false"></textarea><pre class="out"></pre>';
    var ta = $("textarea", box), out = $(".out", box);
    ta.value = src; ta.rows = Math.max(3, src.split("\n").length + 1);
    ta.addEventListener("keydown", function (e) {
      if (e.key === "Tab") { e.preventDefault(); var s = ta.selectionStart; ta.value = ta.value.slice(0, s) + "    " + ta.value.slice(ta.selectionEnd); ta.selectionStart = ta.selectionEnd = s + 4; }
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); run(); }
    });
    $(".reset", box).onclick = function () { ta.value = src; out.className = "out"; out.textContent = ""; };
    var runBtn = $(".run", box);
    function show(text, err) { out.className = "out show" + (err ? " err" : ""); out.textContent = text; }
    function run() {
      runBtn.disabled = true; var old = runBtn.textContent; runBtn.textContent = "…";
      show(lang === "python" ? "Python runtime লোড হচ্ছে (প্রথমবার ~10 সেকেন্ড)…" : "SQLite লোড হচ্ছে…");
      if (lang === "python") {
        getPyodide().then(function (py) {
          var buf = [];
          py.setStdout({ batched: function (s) { buf.push(s); } });
          py.setStderr({ batched: function (s) { buf.push(s); } });
          return py.loadPackagesFromImports(ta.value).then(function () { return py.runPythonAsync(ta.value); }).then(function (r) {
            if (r !== undefined && r !== null && buf.length === 0) buf.push(String(r));
            show(buf.join("\n") || "(কোনো output নেই)");
          }).catch(function (e) { show(buf.concat([String(e.message || e).split("\n").slice(-6).join("\n")]).join("\n"), true); });
        }).catch(function () { show("Pyodide লোড করা যায়নি (internet লাগবে)।", true); })
          .then(function () { runBtn.disabled = false; runBtn.textContent = old; });
      } else {
        getSql().then(function (SQL) {
          var db = new SQL.Database(); db.run(PRESETS[preset] || PRESETS.company);
          try {
            var res = db.exec(ta.value);
            if (!res.length) { show("OK — query সফল (কোনো row ফেরত আসেনি)"); }
            else {
              out.className = "out show";
              out.innerHTML = res.map(function (r) {
                return "<table><tr>" + r.columns.map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("") + "</tr>" +
                  r.values.map(function (row) { return "<tr>" + row.map(function (v) { return "<td>" + (v === null ? "<i>NULL</i>" : esc(v)) + "</td>"; }).join("") + "</tr>"; }).join("") + "</table>";
              }).join("");
            }
          } catch (e) { show("Error: " + e.message, true); }
          db.close();
        }).catch(function () { show("sql.js লোড করা যায়নি (internet লাগবে)।", true); })
          .then(function () { runBtn.disabled = false; runBtn.textContent = old; });
      }
    }
    runBtn.onclick = run;
    pre.parentNode.replaceChild(box, pre);
  });

  // copy buttons on static blocks
  $$("pre", content).forEach(function (pre) {
    if (pre.classList.contains("mermaid") || pre.classList.contains("out")) return;
    var b = document.createElement("button"); b.className = "copy"; b.textContent = "copy";
    b.onclick = function () {
      var c = $("code", pre); var t = (c || pre).textContent;
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { b.textContent = "copied ✓"; setTimeout(function () { b.textContent = "copy"; }, 1200); });
    };
    pre.appendChild(b);
  });

  // syntax highlighting (highlight.js)
  if ($("pre code", content)) {
    loadCss("https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github-dark.min.css");
    loadScript("https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js", function (e) {
      if (e || !window.hljs) return;
      $$("pre code", content).forEach(function (c) {
        if (c.closest(".mermaid")) return;
        if (!/language-/.test(c.className)) c.classList.add("language-python");
        var btn = c.parentNode.querySelector(".copy"); if (btn) btn.remove();
        window.hljs.highlightElement(c);
        if (btn) c.parentNode.appendChild(btn);
      });
    });
  }

  /* ---------- tabs ---------- */
  $$(".tabs", content).forEach(function (t) {
    var panes = $$(":scope > [data-tab]", t);
    var head = document.createElement("div"); head.className = "tab-head";
    panes.forEach(function (p, i) {
      var b = document.createElement("button"); b.textContent = p.getAttribute("data-tab");
      b.onclick = function () { sel(i); }; head.appendChild(b); p.classList.add("tab-body");
    });
    t.insertBefore(head, t.firstChild);
    function sel(i) { panes.forEach(function (p, j) { p.style.display = i === j ? "" : "none"; $$("button", head)[j].classList.toggle("on", i === j); }); }
    sel(0);
  });

  /* ---------- quiz ---------- */
  $$(".quiz", content).forEach(function (q) {
    var lis = $$("li", q);
    lis.forEach(function (li) {
      li.onclick = function () {
        if (q.classList.contains("answered")) return;
        q.classList.add("answered");
        lis.forEach(function (x) { if (x.hasAttribute("data-correct")) x.classList.add("right"); });
        if (!li.hasAttribute("data-correct")) li.classList.add("wrong");
      };
    });
  });

  /* ---------- flashcards ---------- */
  $$(".fcard", content).forEach(function (c) {
    if (!$(".fcard-in", c)) {
      var inner = document.createElement("div"); inner.className = "fcard-in";
      while (c.firstChild) inner.appendChild(c.firstChild);
      c.appendChild(inner);
    }
    c.onclick = function () { c.classList.toggle("flip"); };
  });

  /* ---------- mermaid ---------- */
  var mm = $$("pre.mermaid, div.mermaid", content);
  function renderMermaid(redo) {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    window.mermaid.initialize({
      startOnLoad: false, securityLevel: "loose", theme: "base", fontFamily: "Hind Siliguri, sans-serif",
      themeVariables: dark ?
        { background: "#1a2125", primaryColor: "#16312f", primaryTextColor: "#e8ecec", primaryBorderColor: "#4fd1c5", lineColor: "#7e8b8b", secondaryColor: "#222b30", tertiaryColor: "#1a2125", noteBkgColor: "#33260f", noteTextColor: "#f6ad55" } :
        { primaryColor: "#dff3ef", primaryTextColor: "#1d1c1a", primaryBorderColor: "#0b6e66", lineColor: "#55524b", secondaryColor: "#f3f1ea", tertiaryColor: "#ffffff", noteBkgColor: "#fdf0dc", noteTextColor: "#b45309" }
    });
    mm.forEach(function (el) {
      if (!el.getAttribute("data-src")) {
        // innerHTML keeps <br/> that the HTML parser turned into elements; a textarea decodes entities without parsing tags
        var ta = document.createElement("textarea"); ta.innerHTML = el.innerHTML.replace(/<br\s*\/?>/gi, "<br/>");
        el.setAttribute("data-src", ta.value);
      }
      el.removeAttribute("data-processed"); el.innerHTML = ""; el.textContent = el.getAttribute("data-src");
    });
    window.mermaid.run({ nodes: mm }).catch(function (e) { console.warn("mermaid", e); });
  }
  if (mm.length) {
    window.__mermaidSrc = true;
    loadScript("https://cdn.jsdelivr.net/npm/mermaid@10.9.1/dist/mermaid.min.js", function (e) { if (!e) renderMermaid(); });
  }

  /* ---------- search ---------- */
  var input = $("#q"), sr = $("#sr"), selIdx = -1, searchIndex = null;
  function getIndex(cb) {
    if (searchIndex) return cb(searchIndex);
    if (window.NB_INDEX) { searchIndex = window.NB_INDEX; return cb(searchIndex); }
    loadScript("assets/search-index.js", function () { searchIndex = window.NB_INDEX || []; cb(searchIndex); });
  }
  function doSearch() {
    var v = input.value.trim().toLowerCase();
    if (v.length < 2) { sr.classList.remove("open"); return; }
    getIndex(function (ix) {
      var terms = v.split(/\s+/), res = [];
      ix.forEach(function (it) {
        var hay = (it.h + " " + it.p).toLowerCase(), ok = terms.every(function (t) { return hay.indexOf(t) > -1; });
        if (ok) res.push({ it: it, s: (it.h.toLowerCase().indexOf(terms[0]) > -1 ? 2 : 0) + (it.t ? 1 : 0) });
      });
      res.sort(function (a, b) { return b.s - a.s; });
      res = res.slice(0, 14);
      sr.innerHTML = res.length ? res.map(function (r) {
        var h = esc(r.it.h).replace(new RegExp("(" + terms[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig"), "<mark>$1</mark>");
        return '<a href="' + r.it.u + '">' + h + "<small>" + esc(r.it.p) + "</small></a>";
      }).join("") : '<a href="#" onclick="return false">কিছু পাওয়া যায়নি</a>';
      sr.classList.add("open"); selIdx = -1;
    });
  }
  input.addEventListener("input", doSearch);
  input.addEventListener("keydown", function (e) {
    var items = $$("a", sr);
    if (e.key === "ArrowDown") { selIdx = Math.min(items.length - 1, selIdx + 1); e.preventDefault(); }
    else if (e.key === "ArrowUp") { selIdx = Math.max(0, selIdx - 1); e.preventDefault(); }
    else if (e.key === "Enter" && items[Math.max(0, selIdx)]) { location.href = items[Math.max(0, selIdx)].getAttribute("href"); }
    else if (e.key === "Escape") { sr.classList.remove("open"); input.blur(); }
    items.forEach(function (a, i) { a.classList.toggle("sel", i === selIdx); });
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".search")) sr.classList.remove("open"); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); input.focus(); }
  });

  /* ---------- back to top ---------- */
  var tb = document.createElement("button"); tb.className = "top-btn"; tb.textContent = "↑"; tb.setAttribute("aria-label", "Back to top");
  tb.onclick = function () { window.scrollTo({ top: 0, behavior: "smooth" }); };
  document.body.appendChild(tb);
  window.addEventListener("scroll", function () { tb.classList.toggle("show", window.scrollY > 700); }, { passive: true });
})();
