#!/usr/bin/env python3
"""Publish and check the live site: privacy check, commit, push, then verify every file.

Usage: python3 scripts/publish.py "commit message"
"""
import json, pathlib, re, subprocess, sys, time

ROOT = pathlib.Path(__file__).resolve().parent.parent
LIVE = "https://salmonscallion.github.io/city-maps/"

def run(*args):
    subprocess.run(args, cwd=ROOT, check=True)

def get(url, *extra):
    return subprocess.run(["curl", "-s", *extra, url], capture_output=True).stdout

def code(path):
    return get(LIVE + path, "-o", "/dev/null", "-w", "%{http_code}").decode()

def main():
    run("python3", "scripts/build_sw.py")
    run("python3", "scripts/check_private.py")
    run("git", "add", "-A")
    if subprocess.run(["git", "diff", "--cached", "--quiet"], cwd=ROOT).returncode:
        run("git", "commit", "-q", "-m", sys.argv[1] + "\n\nCo-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>")
    run("git", "push", "-q")
    want = (ROOT / "sw.js").read_bytes()
    for i in range(60):
        if get(f"{LIVE}sw.js?n={time.time()}") == want:
            break
        time.sleep(10)
    else:
        raise SystemExit("new version not live after 10 minutes")
    assets = json.loads(re.search(rb"const ASSETS = (\[.*?\]);", want).group(1))
    data = [f"data/{f.name}" for f in sorted((ROOT / "data").iterdir())]
    bad = [a for a in assets + data if code(a) != "200"]
    leaked = [f for f in ("private/stays.json", "private/bookings.md", "private/picks.md", "stays.json", "raw/") if code(f) != "404"]
    print(f"live: {len(assets + data)} files checked, failures {bad}, private paths exposed {leaked}")
    sys.exit(1 if bad or leaked else 0)

if __name__ == "__main__":
    main()
