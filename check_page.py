#!/usr/bin/env python3
"""Static sanity check for a notebook page:  python3 check_page.py py-execution.html [...]
Checks: balanced tags, data-page == filename, required scripts, inline JS syntax (node --check), qa/quiz counts."""
import re, subprocess, sys, tempfile, pathlib
from html.parser import HTMLParser

VOID = {"meta", "link", "br", "hr", "img", "input", "source", "col", "area", "base", "wbr", "path", "circle", "rect", "line", "ellipse", "polygon", "polyline", "stop", "use"}

class P(HTMLParser):
    def __init__(s):
        super().__init__(); s.stack = []; s.errs = []
    def handle_starttag(s, t, a):
        if t not in VOID: s.stack.append((t, s.getpos()))
    def handle_startendtag(s, t, a): pass
    def handle_endtag(s, t):
        if t in VOID: return
        if not s.stack: s.errs.append(f"stray </{t}> at {s.getpos()}"); return
        if s.stack[-1][0] == t: s.stack.pop(); return
        names = [x[0] for x in s.stack]
        if t in names:
            while s.stack[-1][0] != t:
                o = s.stack.pop(); s.errs.append(f"unclosed <{o[0]}> opened at line {o[1][0]}")
            s.stack.pop()
        else: s.errs.append(f"stray </{t}> at line {s.getpos()[0]}")

bad = 0
for f in sys.argv[1:]:
    p = pathlib.Path(f); src = p.read_text(encoding="utf-8"); errs = []
    ps = P(); ps.feed(src); errs += ps.errs + [f"unclosed <{t}> line {pos[0]}" for t, pos in ps.stack]
    m = re.search(r'data-page="([^"]+)"', src)
    if not m or m.group(1) != p.stem: errs.append(f"data-page should be {p.stem!r}")
    for need in ("assets/style.css", "assets/manifest.js", "assets/app.js"):
        if need not in src: errs.append(f"missing {need}")
    for i, js in enumerate(re.findall(r"<script>(.*?)</script>", src, re.S)):
        with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False) as t: t.write(js)
        r = subprocess.run(["node", "--check", t.name], capture_output=True, text=True)
        if r.returncode: errs.append(f"inline script #{i+1} syntax: {r.stderr.strip().splitlines()[0:4]}")
    for mm in re.findall(r'<pre class="mermaid">(.*?)</pre>', src, re.S):
        if not mm.strip(): errs.append("empty mermaid block")
    ids = re.findall(r'\sid="([^"]+)"', src)
    dup = {i for i in ids if ids.count(i) > 1}
    if dup: errs.append(f"duplicate ids: {sorted(dup)}")
    nqa = len(re.findall(r'<section class="qa"', src)); nq = src.count('class="quiz"'); nm = src.count('class="mermaid"'); nw = src.count('class="widget"'); nr = src.count("data-run")
    print(f"{f}: {nqa} qa, {nq} quiz, {nm} mermaid, {nw} widget, {nr} runnable, {len(src)//1024} KB -> {'OK' if not errs else 'PROBLEMS'}")
    for e in errs: print("   -", e)
    bad += bool(errs)
sys.exit(1 if bad else 0)
