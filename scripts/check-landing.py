#!/usr/bin/env python3
"""Static checks for site/index.html. Run: python3 scripts/check-landing.py"""
import re, sys
from html.parser import HTMLParser
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / "site"
ALLOWED_HOSTS = {"github.com", "arnav1771.github.io"}
errors = []

class P(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.hrefs, self.urls, self.copy, self.tags = [], [], [], [], []
        self.lang = self.title = self.desc = None
        self._in_title = False
        self._pre = None
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.tags.append(tag)
        if "id" in a: self.ids.append(a["id"])
        if tag == "html": self.lang = a.get("lang")
        if tag == "title": self._in_title = True; self.title = ""
        if tag == "meta" and a.get("name") == "description": self.desc = a.get("content")
        if tag == "a" and "href" in a: self.hrefs.append(a["href"])
        for k in ("href", "src", "action", "srcset", "poster", "data"):
            if k in a and a[k]: self.urls.append((tag, k, a[k]))
        if "data-copy" in a: self.copy.append((a.get("aria-label"), a["data-copy"]))
        if tag == "button" and "data-copy" in a and not a.get("aria-label"):
            errors.append("copy button without aria-label")
    def handle_endtag(self, tag):
        if tag == "title": self._in_title = False
    def handle_data(self, d):
        if self._in_title: self.title += d

raw = (SITE / "index.html").read_text()
p = P(); p.feed(raw)

dupes = sorted({i for i in p.ids if p.ids.count(i) > 1})
if dupes: errors.append(f"duplicate ids: {dupes}")
for h in p.hrefs:
    if h.startswith("#") and len(h) > 1 and h[1:] not in p.ids:
        errors.append(f"anchor {h} has no target")
if "http://" in raw: errors.append("http:// found in index.html")
for css in ("style.css", "script.js"):
    t = (SITE / css).read_text()
    if re.search(r"https?://", t): errors.append(f"{css} contains a URL")
for tag, k, v in p.urls:
    if re.match(r"^(https?:)?//", v):
        host = re.sub(r"^(https?:)?//", "", v).split("/")[0]
        if host not in ALLOWED_HOSTS: errors.append(f"third-party host in <{tag} {k}>: {host}")
    elif ":" in v.split("/")[0] and not v.startswith("#"):
        errors.append(f"odd URL scheme in <{tag} {k}>: {v}")
    elif not v.startswith("#"):
        if not (SITE / v.split("#")[0]).exists(): errors.append(f"local file missing: {v}")
if not p.copy: errors.append("no data-copy buttons")
for label, text in p.copy:
    if not text.strip(): errors.append(f"empty data-copy ({label})")
for must in ("curl -fsSL https://arnav1771.github.io/fahh-agent/install.sh | sh", "irm https://arnav1771.github.io/fahh-agent/install.ps1 | iex"):
    if must not in [c for _, c in p.copy]: errors.append(f"install command missing from copy buttons: {must}")
if not p.lang: errors.append("html lang missing")
if not (p.title or "").strip(): errors.append("title missing")
if not (p.desc or "").strip(): errors.append("meta description missing")
if "Fahh Local" in re.sub(r"<[^>]+>", " ", raw): errors.append('"Fahh Local" appears in the page text')
if re.search(r"Sound on Error", raw, re.I): errors.append("Sound on Error mentioned")
for f in ("install.sh", "install.ps1", "favicon.svg", "style.css", "script.js"):
    if not (SITE / f).exists(): errors.append(f"site/{f} missing")
if errors:
    print("FAIL"); [print(" -", e) for e in errors]; sys.exit(1)
print(f"ok: {len(p.ids)} ids unique, {sum(h.startswith('#') for h in p.hrefs)} in-page anchors resolve, {len(p.copy)} copy buttons with text, lang={p.lang}, no third-party hosts, no http://")
