#!/usr/bin/env python3
"""Check every skin in skins/ and write index.json, the list Crest's Get Skins page reads.

    python3 tools/build_index.py           check + write index.json
    python3 tools/build_index.py --check   check only (exit 1 on a problem)

One folder per skin: skins/<id>/<Name>.crestskin, and optionally preview.png or preview.jpg (portrait, about
300 x 400 px). The checks match what Crest itself accepts, plus a few rules for the gallery.
Standard library only.
"""
import base64, hashlib, json, re, struct, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAX_BYTES = 15 * 1024 * 1024
BASES = {"crest", "deck", "stage", "fullbleed", "minimal"}
COLOR_KEYS = {"accent", "background", "plate", "plateEdge", "keys", "keyIcons", "lcd", "page", "dock"}
IMAGE_KEYS = {"background", "plate", "play", "pause", "next", "previous"}
FONT_KEYS = {"lcd", "title", "app"}
HEX = re.compile(r"^#?([0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$")
ID = re.compile(r"^[a-z0-9][a-z0-9-]{1,39}$")


def image_size(data):
    """(width, height) of a PNG or JPEG, or None."""
    if data[:8] == b"\x89PNG\r\n\x1a\n" and len(data) >= 24:
        return struct.unpack(">II", data[16:24])
    if data[:2] == b"\xff\xd8":
        i = 2
        while i + 9 < len(data):
            if data[i] != 0xFF:
                return None
            marker, length = data[i + 1], struct.unpack(">H", data[i + 2:i + 4])[0]
            if marker in (0xC0, 0xC1, 0xC2):
                h, w = struct.unpack(">HH", data[i + 5:i + 9])
                return w, h
            i += 2 + length
    return None


def check_skin(path):
    problems = []
    raw = path.read_bytes()
    if len(raw) > MAX_BYTES:
        return None, [f"larger than 15 MB ({len(raw)} bytes)"]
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
    for k, v in (skin.get("images", {}) or {}).items():
        if k not in IMAGE_KEYS:
            problems.append(f"unknown picture {k}")
        elif v:
            try:
                size = image_size(base64.b64decode(v))
            except ValueError:
                size = None
            if not size:
                problems.append(f"images.{k} isn't a PNG or JPEG")
            elif max(size) > 4096:
                problems.append(f"images.{k} is larger than 4096 px")
    for k, v in (skin.get("fonts", {}) or {}).items():
        if k not in FONT_KEYS:
            problems.append(f"unknown font {k}")
        elif v:
            try:
                head = base64.b64decode(v)[:4]
            except ValueError:
                head = b""
            if head not in (b"\x00\x01\x00\x00", b"OTTO", b"true"):
                problems.append(f"fonts.{k} isn't a TTF or OTF font")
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
            "colors": {k: v for k, v in (skin.get("colors") or {}).items() if k in ("accent", "page", "background", "plate", "keys") and v},
        }
        for preview in ("preview.png", "preview.jpg"):
            if (folder / preview).exists():
                data = (folder / preview).read_bytes()
                size = image_size(data)
                if not size or max(size) > 1200 or len(data) > 500_000:
                    print(f"{where}: {preview} must be a PNG/JPEG up to 1200 px and 500 KB"); failed = True
                else:
                    entry["preview"] = f"{where}/{preview}"
                break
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
