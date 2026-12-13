# Authoring guide — Python Interview Notebook

Static site, no build step. Shared: `assets/style.css`, `assets/app.js`, `assets/manifest.js` (page order/titles). **Do not edit those three.** Each topic = one flat file `<slug>.html` in the project root. The reference/template page is **`py-execution.html`** — read it fully first and copy its skeleton and quality bar.

## Audience & tone
- Aspirants for **mid → senior** Python/backend roles. Not junior fluff. Precise, interview-friendly.
- Language: **Bangla (সহজ, conversational)**; every technical term stays in **English** (GIL, bytecode, index, transaction, deadlock …). Write Bangla sentences naturally, don't transliterate technical terms.
- Do NOT be concise to save effort. Be thorough: why it works, internals, trade-offs, code, diagrams, follow-ups, traps. But no padding — every paragraph must teach something.
- Be **technically correct**. The source notes (`*.txt` in root) contain some mistakes/oversimplifications — correct them and call them out in a `.trap`/`.warn` box (e.g. "pass by value for immutables" is misleading → pass by object reference; `is` doesn't mean "both operands true"; `pip` = "Pip Installs Packages", not "Python Installer Package"; `__init__` initialises, `__new__` allocates; Python has no separate character literal; threads in CPython are preemptively switched, not "cooperative"; serialization isn't Java-specific). Version-sensitive facts: say the version (3.12/3.13).

## Page skeleton (copy from py-execution.html)
```html
<!doctype html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>TITLE — Python Interview Notebook</title><link rel="stylesheet" href="assets/style.css"></head>
<body data-page="SLUG"><main id="content">
  <header class="page-head"><span class="kicker">Track · টপিক</span><h1>…</h1><p class="lead">…</p><div class="meta-row">…</div></header>
  … overview diagram, then Q&A sections, widgets, quiz, flashcards, cheat sheet …
</main>
<script src="assets/manifest.js"></script><script src="assets/app.js"></script>
<script>/* page-specific widget code, IIFE, after app.js */</script>
</body></html>
```
`data-page` MUST equal the filename without `.html`. Cover **every question/subtopic listed for your page in the source `.txt` files** (and the questions implied by the topic) — nothing from your assigned scope may be skipped.

## Components (all styled/handled by shared files)
- **Q&A card**: `<section class="qa" data-level="mid|senior" data-hot><h2>Question (English technical terms OK)</h2> … </section>` — `data-hot` = commonly asked. Numbering, "Mastered" checkbox, badges are auto-added. Inside each card, follow this rhythm: `.say` (30-second interview answer) → deep explanation (headings `h3`, lists, tables) → code → `.why` (internals/reasoning) → `.trap`/`.warn`/`.tip`/`.note` → `.follow` (likely follow-up questions, `<ul>`).
- Callouts (title auto-added by CSS — don't repeat it): `<div class="say">`, `tip`, `warn`, `trap`, `note`, `why`, `follow`.
- Non-Q&A section headings use `<h2 id="some-id">` (quiz, cards, cheat). Never put `<h2>` without an id outside a `.qa`.
- **Tables**: wrap in `<div class="tablewrap"><table>…</table></div>`.
- **Code**: `<pre><code class="language-python">…</code></pre>` (also `language-sql`, `language-bash`, `language-text`). HTML-escape `<`, `>`, `&` in code.
- **Runnable Python** (Pyodide in browser, stdlib only, no threads/processes that need OS support — `threading` works poorly, `multiprocessing` doesn't; `asyncio` works): `<pre><code class="language-python" data-run>…</code></pre>`. Print results so the output teaches. Keep deterministic. Prefer runnable over static whenever safe.
- **Runnable SQL** (SQLite in browser): `<pre><code class="language-sql" data-run data-db="company">…</code></pre>`. Presets — `company`: `departments(id,name)`, `employees(id,name,dept_id,salary,manager_id,joined)` (8 rows; one NULL dept_id; duplicate salaries 75000; a manager hierarchy), `shop`: `customers(id,name,city)`, `orders(id,customer_id,amount,status,created)`, `products(id,name,price,stock)`. Each Run starts from a fresh DB. Dialect = SQLite; when MySQL/PostgreSQL/SQL Server differ (LIMIT vs TOP, FULL JOIN, `LIMIT/OFFSET`, `ILIKE`, window syntax, stored procs, locking) say so in a `.note`. Stored procedures/DDL-only topics → static `language-sql` blocks.
- **Mermaid diagrams**: `<pre class="mermaid">flowchart LR … </pre>` (also sequenceDiagram, stateDiagram-v2, erDiagram, classDiagram, graph TD, mindmap). Mermaid 10.9. **Quote all labels containing parentheses/colons/unicode**: `A["লেবেল (বন্ধনী)"]`. Use `<br/>` for line breaks inside quoted labels. Keep each diagram readable (≤ ~12 nodes). Every page needs ≥1 overview diagram and more where a picture beats text (flows, lifecycles, architecture, ER, timelines).
- **Hand-made SVG** diagrams allowed inside `<figure class="diagram">…<figcaption>…</figcaption></figure>`; use `currentColor`/CSS vars (`var(--accent)`, `var(--line)`, `var(--surface-2)`) so dark mode works.
- **Interactive widget**: `<div class="widget">…</div>` + inline `<script>` IIFE at page bottom (after app.js). Use classes `.row`, `.stage`, `.log`, `.pill (g|r|b|y)`, buttons (`.primary`). Use unique element ids prefixed by topic. Colors via CSS vars only. **≥1 meaningful widget per page** where it truly aids understanding (e.g. GIL timeline simulator, MRO visualizer, join Venn/row-matching demo, isolation-level anomaly simulator, B-Tree vs full-scan step counter, CAP chooser, normalization stepper, load-balancer simulation, request-lifecycle stepper, cache hit-ratio simulator…). It must work with plain JS, no libraries, and not throw.
- **Tabs**: `<div class="tabs"><div data-tab="Django">…</div><div data-tab="FastAPI">…</div></div>` — great for comparisons.
- **Quiz**: `<div class="quiz"><p class="qq">…</p><ul><li>…</li><li data-correct>…</li></ul><div class="explain">…</div></div>` — ≥4 quizzes per page, scenario/trap-style (not trivia), each with explanation.
- **Flashcards**: `<div class="cards"><div class="fcard"><div class="f">Q</div><div class="b">A</div></div>…</div>` ≥6.
- `<details><summary>…</summary>…</details>` for optional deep-dives / model answers to "hands-on" questions.
- Final section `<h2 id="cheat">📌 এক নজরে</h2>` with `<ul class="checklist">`.

## Depth targets per page
8–14 Q&A cards (merge/split source questions sensibly), each substantive (typically 250–600 words of Bangla + code/diagram). At least: 1 overview mermaid, 1 widget, 4 quizzes, 6 flashcards, cheat sheet, plus real code (runnable where possible), comparison tables, and "Interview Trap" boxes. Include "senior angle": trade-offs, production experience, how to answer follow-ups, what to *avoid* saying. Prefer realistic scenarios ("প্রোডাকশনে এটা কীভাবে ঘটে").

## Verification (required before you finish)
1. `python3 check_page.py <yourfile>.html …` must print OK (balanced tags, valid inline JS, unique ids).
2. Re-read your own page for factual errors in code outputs (if you claim an output, be sure it is right — for runnable blocks you can run `python3` locally in the Bash tool to confirm; use scratchpad temp files, not the project folder).
3. Do not start servers or open the browser; the lead verifies in-browser.
4. Do not modify files other than your assigned pages. Do not run `build_index.py` (lead does).
5. Final reply: ≤ 12 lines — files written, number of Q&A/widgets/diagrams, any source-note errors you corrected, anything the lead must double-check (e.g. a mermaid diagram you are unsure about).
