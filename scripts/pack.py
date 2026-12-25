#!/usr/bin/env python3
"""Packs the plugin into danmaku-<version>.zip (plugin.json at the archive root)."""
import json, os, zipfile

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
manifest = json.load(open(os.path.join(root, "plugin.json"), encoding="utf-8"))
files = ["plugin.json"]
for base in ("dist",):
    for d, _, names in os.walk(os.path.join(root, base)):
        for n in sorted(names):
            files.append(os.path.relpath(os.path.join(d, n), root))

required = [manifest["runtime"]["backend"]]
frontend = manifest["runtime"].get("frontend") or {}
if frontend.get("entry"):
    required.append(frontend["entry"])
if frontend.get("style"):
    required.append(frontend["style"])

for rel in required:
    if rel not in files:
        raise SystemExit(f"missing {rel}: run `npm run build` first")

out = os.path.join(root, f'{manifest["id"]}-{manifest["version"]}.zip')
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for rel in files:
        z.write(os.path.join(root, rel), rel)
print(out, f"({os.path.getsize(out)} bytes, {len(files)} files)")
