#!/usr/bin/env python3
"""Generate assets/search-index.js from every page's headings. Run after editing pages:  python3 build_index.py"""
import html, json, re, pathlib

root = pathlib.Path(__file__).parent
manifest = (root / "assets/manifest.js").read_text(encoding="utf-8")
titles = dict(re.findall(r'slug:\s*"([^"]+)",\s*title:\s*"([^"]+)"', manifest))
strip = lambda s: html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", s))).strip()

index = []
for slug, title in titles.items():
    f = root / f"{slug}.html"
    if not f.exists():
        continue
    src = f.read_text(encoding="utf-8")
    for m in re.finditer(r'<section class="qa"[^>]*>\s*<h2[^>]*>(.*?)</h2>', src, re.S):
        index.append({"h": strip(m.group(1)), "p": title, "u": f"{slug}.html#q{len([i for i in index if i['p']==title])+1}", "t": 1})
    for m in re.finditer(r'<h2 id="([^"]+)"[^>]*>(.*?)</h2>', src, re.S):
        index.append({"h": strip(m.group(2)), "p": title, "u": f"{slug}.html#{m.group(1)}", "t": 0})
    for m in re.finditer(r"<h3[^>]*>(.*?)</h3>", src, re.S):
        index.append({"h": strip(m.group(1)), "p": title, "u": f"{slug}.html", "t": 0})
(root / "assets/search-index.js").write_text("window.NB_INDEX=" + json.dumps(index, ensure_ascii=False) + ";", encoding="utf-8")
print(f"indexed {len(index)} entries")
