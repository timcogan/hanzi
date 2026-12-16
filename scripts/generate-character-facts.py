"""Optional offline import. See docs/CHARACTER-FACTS.md for sources and versions."""

import hashlib
import io
import json
import re
import sys
import zipfile
from pathlib import Path

from fontTools.ttLib import TTFont


DATA = Path("src/data")


def checked(path, digest):
    data = Path(path).read_bytes()
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError("Source checksum mismatch: " + str(path))
    return data


def read_radicals(table):
    result = {}
    for line in table.splitlines():
        if line and line[0].isdigit():
            key, _, code = line.split("; ")
            glyph = chr(int(code, 16))
            # Match the starter course, retaining apostrophes in simplified keys.
            result[key] = {"艸": "艹", "靑": "青"}.get(glyph, glyph)
    return result


def unihan_fields(archive, glyphs):
    fields = {glyph: {} for glyph in glyphs}
    with zipfile.ZipFile(io.BytesIO(archive)) as z, z.open("Unihan_IRGSources.txt") as lines:
        for line in lines:
            if not line.startswith(b"U+"):
                continue
            code, field, value = line.decode().strip().split("\t")
            glyph = chr(int(code[2:], 16))
            if glyph in fields and field in {"kTotalStrokes", "kRSUnicode"}:
                fields[glyph][field] = value
    return fields


def split_graphics(data, glyphs, supported):
    # Accept only direct, unambiguous splits. Exclude virtual sources such
    # as [G], approximation markers, nested structures, strokes and overlays.
    leaf = r"[\u2e80-\u2eff\u3400-\u9fff\U00020000-\U000323af]"
    direct = re.compile(f"[⿰⿱⿴⿵⿶⿷⿸⿹⿺⿼⿽]{leaf}{{2}}|[⿲⿳]{leaf}{{3}}")
    descriptions = {}
    for line in data.splitlines():
        if not line.startswith("U+"):
            continue
        code, glyph, *columns = line.split("\t")
        if glyph not in glyphs:
            continue
        if chr(int(code[2:], 16)) != glyph or glyph in descriptions:
            raise ValueError("Inconsistent IDS key " + code)
        forms = set()
        for column in columns:
            match = re.fullmatch(r"\^(.+)\$\(([^)]+)\)", column)
            if match and "G" in re.sub(r"\[[^\]]+\]", "", match[2]):
                forms.add(match[1])
        if len(forms) != 1:
            continue
        ids = forms.pop()
        if direct.fullmatch(ids) and set(ids[1:]) <= supported and glyph not in ids:
            descriptions[glyph] = ids
    return descriptions


def main(archive, table, ids, font):
    course = json.loads((DATA / "provenance.json").read_text(encoding="utf-8"))
    manifest = json.loads((DATA / "character-facts-provenance.json").read_text(encoding="utf-8"))
    sources = {s["id"]: s for s in manifest["sources"]}
    unicode = next(s for s in course["sources"] if s["id"] == "unihan")
    common = json.loads((DATA / "common-data.json").read_text(encoding="utf-8"))
    compact = json.dumps(common, ensure_ascii=False, separators=(",", ":")).encode()
    if hashlib.sha256(compact).hexdigest() != course["collections"]["common"]["rowsSha256"]:
        raise ValueError("Unexpected set of common characters")
    # Keep each distinct variant once. Do not assume two scripts share a structure.
    glyphs = dict.fromkeys([row[0] for row in common] + list("".join(row[3] for row in common)))
    fields = unihan_fields(checked(archive, unicode["sha256"]), glyphs)
    radicals = read_radicals(checked(table, unicode["radicalsSha256"]).decode())
    with TTFont(io.BytesIO(checked(font, sources["noto-sans-cjk-sc"]["sha256"]))) as face:
        supported = set(map(chr, face.getBestCmap()))
    descriptions = split_graphics(checked(ids, sources["babelstone-ids"]["sha256"]).decode(), glyphs, supported)
    rows = []
    for glyph, info in fields.items():
        strokes = int(info["kTotalStrokes"])
        radical = radicals[info["kRSUnicode"].split()[0].split(".")[0]]
        if strokes <= 0 or glyph not in supported or radical not in supported:
            raise ValueError("Missing count or font coverage for " + glyph)
        row = [glyph, strokes, radical, descriptions.get(glyph, "")]
        rows.append(json.dumps(row, ensure_ascii=False, separators=(",", ":")))
    result = "[\n" + ",\n".join(rows) + "\n]\n"
    (DATA / "character-facts.json").write_bytes(result.encode())
    print(len(rows), "glyphs,", len(descriptions), "direct graphic descriptions")


if __name__ == "__main__":
    if len(sys.argv) != 5:
        sys.exit("Expected Unihan.zip CJKRadicals.txt IDS.TXT NotoSansCJKsc-Regular.otf")
    main(*sys.argv[1:])
