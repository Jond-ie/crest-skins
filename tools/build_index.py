#!/usr/bin/env python3
"""Check every skin in skins/ and write index.json, the list Crest's Get Skins page reads.

    python3 tools/build_index.py           check + write index.json
    python3 tools/build_index.py --check   check only (exit 1 on a problem)

One folder per skin: skins/<id>/<Name>.crestskin, nothing else. The checks match what Crest itself accepts, plus a
few rules for the gallery. Skins are colours, a layout and corners only: no pictures or fonts (and no preview
pictures), because a crafted image or font could attack the image and font code that runs inside Crest. Only the
keys listed below are allowed, so nothing else can ride along in a listed skin.
Standard library only.
"""
import hashlib, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAX_BYTES = 64 * 1024  # a colours-only skin is well under 2 KB
BASES = {"crest", "deck", "stage", "fullbleed", "minimal"}
COLOR_KEYS = {"accent", "background", "plate", "plateEdge", "keys", "keyIcons", "lcd", "page", "dock"}
TOP_KEYS = {"format", "name", "author", "description", "base", "colors", "cover"}
HEX = re.compile(r"^#?([0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$")
ID = re.compile(r"^[a-z0-9][a-z0-9-]{1,39}$")


def check_skin(path):
    problems = []
    raw = path.read_bytes()
    if len(raw) > MAX_BYTES:
        return None, [f"larger than 64 KB ({len(raw)} bytes)"]
    try:
        skin = json.loads(raw)
    except ValueError as e:
        return None, [f"not readable JSON: {e}"]
    if not isinstance(skin, dict):
        return None, ["not a JSON object"]
    if skin.get("format", 1) not in (1, 2):
        problems.append("format must be 1 or 2")
    name = str(skin.get("name", "")).strip()
    if not name or len(name) > 40:
        problems.append("name is missing or longer than 40 characters")
    if path.stem != name:
        problems.append(f'file name should be "{name}.crestskin"')
    if not str(skin.get("author", "")).strip():
        problems.append("author is missing (a handle is fine)")
    if len(str(skin.get("description", ""))) > 140:
        problems.append("description is longer than 140 characters")
    if skin.get("base", "crest") not in BASES:
        problems.append(f"base must be one of {sorted(BASES)}")
    colors = skin.get("colors", {}) or {}
    for k, v in colors.items():
        if k not in COLOR_KEYS:
            problems.append(f"unknown colour {k}")
        elif v and not HEX.match(str(v)):
            problems.append(f"colours.{k} isn't #RRGGBB or #RRGGBBAA")
    for k in skin:
        if k in ("images", "fonts"):
            problems.append(f"{k}: skins can't carry pictures or fonts (Crest doesn't load them); remove the \"{k}\" key")
        elif k not in TOP_KEYS:
            problems.append(f"unknown key {k}")
    radius = (skin.get("cover", {}) or {}).get("radius")
    if radius is not None and not (isinstance(radius, (int, float)) and 0 <= radius <= 60):
        problems.append("cover.radius must be 0–60")
    return skin, problems


def main():
    check_only = "--check" in sys.argv
    entries, failed, names = [], False, set()
    for folder in sorted(p for p in (ROOT / "skins").iterdir() if p.is_dir()):
        files = list(folder.glob("*.crestskin"))
        where = f"skins/{folder.name}"
        if not ID.match(folder.name):
            print(f"{where}: folder name must be lowercase letters, digits and dashes"); failed = True; continue
        if len(files) != 1:
            print(f"{where}: needs exactly one .crestskin file"); failed = True; continue
        skin, problems = check_skin(files[0])
        if skin and skin["name"].lower() in names:
            problems.append("another skin already has this name")
        for p in problems:
            print(f"{where}: {p}")
        if problems:
            failed = True; continue
        names.add(skin["name"].lower())
        raw = files[0].read_bytes()
        entry = {
            "id": folder.name, "name": skin["name"], "author": skin.get("author", ""),
            "base": {"crest": "crest", "deck": "crest"}.get(skin.get("base", "crest"), skin.get("base")),
            "description": skin.get("description", ""), "format": skin.get("format", 1),
            "file": f"{where}/{files[0].name}".replace(" ", "%20"),
            "bytes": len(raw), "sha256": hashlib.sha256(raw).hexdigest(),
            "colors": {k: v for k, v in (skin.get("colors") or {}).items() if k in COLOR_KEYS and v},  # every colour: Crest draws the row's preview from them
            **({"radius": (skin.get("cover") or {})["radius"]} if (skin.get("cover") or {}).get("radius") is not None else {}),
        }
        extra = [p.name for p in folder.iterdir() if p.suffix != ".crestskin"]
        if extra:
            print(f"{where}: only the .crestskin file belongs here, not {', '.join(sorted(extra))}"); failed = True; continue
        entries.append(entry)
    if failed:
        print("problems found: index.json not written" if not check_only else "problems found")
        return 1
    entries.sort(key=lambda e: e["name"].lower())
    if not check_only:
        (ROOT / "index.json").write_text(json.dumps({"format": 1, "skins": entries}, indent=1, ensure_ascii=False) + "\n")
        print(f"index.json: {len(entries)} skins")
    else:
        print(f"ok: {len(entries)} skins")
    return 0


if __name__ == "__main__":
    sys.exit(main())
