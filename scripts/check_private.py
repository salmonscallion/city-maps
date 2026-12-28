#!/usr/bin/env python3
"""Fail if anything private is in the files git would publish, or in history.
The search terms are read from private/ at run time, so this script holds none."""
import json, pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent

def git(*a):
    return subprocess.run(["git", "-C", str(ROOT), *a], capture_output=True, text=True, errors="replace").stdout

terms = set()
stays = json.loads((ROOT / "private/stays.json").read_text())["stays"]
for s in stays:
    for part in (s, s.get("checkinPlace") or {}):
        terms.update(part.get(k) for k in ("name", "localName", "address", "phone"))
bookings = (ROOT / "private/bookings.md").read_text()
terms.update(re.findall(r"\+\d[\d ]{7,}\d", bookings))
terms.update(re.findall(r"\b(?:CZ|HO|HX|SC|UA)\d{3,4}\b|\bD\d{3}\b", bookings))
full = subprocess.run(["id", "-F"], capture_output=True, text=True).stdout.strip()
terms.update([full, *full.split()])
terms = sorted(t for t in terms if t and len(t) >= 4)

args = [x for t in terms for x in ("-e", t)]
bad = git("grep", "--untracked", "--exclude-standard", "-I", "-i", "-l", "-F", *args).split()
for rev in git("rev-list", "--all").split():
    bad += git("grep", "-I", "-i", "-l", "-F", *args, rev, "--", ".", ":!vendor").split()
    bad += [f for f in git("ls-tree", "-r", "--name-only", rev).split()
            if f.startswith(("private/", "raw/")) or re.search(r"(stays|bookings|picks|trip)\.(json|md)$", f)]
bad += [a for a in git("log", "--all", "--format=%an %ae %B").split("\n") if full and full.lower() in a.lower()]
if bad:
    sys.exit("PRIVATE DATA FOUND in: " + ", ".join(sorted(set(bad))[:20]))
print(f"clean: {len(terms)} private terms, not found in files or history")
