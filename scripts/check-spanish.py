"""Cross-check character IDs and readings offline. See docs/SPANISH.md."""

import argparse
import gzip
import hashlib
import json
import re
import unicodedata
from pathlib import Path


DATA = Path("src/data")
TONES = {"\u0304": "1", "\u0301": "2", "\u030c": "3", "\u0300": "4"}


def numbered(syllable):
    letters = unicodedata.normalize("NFD", syllable.lower())
    tone = next((TONES[c] for c in letters if c in TONES), "5")
    return "".join(c for c in letters if c not in TONES).replace("u\u0308", "u:") + tone


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cedict", type=Path, help="Pinned CC-CEDICT .txt.gz archive")
    args = parser.parse_args()
    sources = json.loads((DATA / "provenance.json").read_bytes())["sources"]
    expected = next(s["sha256"] for s in sources if s["id"] == "cc-cedict")
    archive = args.cedict.read_bytes()
    if hashlib.sha256(archive).hexdigest() != expected:
        parser.error("The CC-CEDICT archive differs from the pinned snapshot.")

    labels = json.loads((DATA / "spanish-glosses.json").read_bytes())
    common = json.loads((DATA / "common-data.json").read_bytes())
    readings = {c: {numbered(p) for p in row.split()} for c, row, _, _ in common}
    missing = set(labels)
    for line in gzip.decompress(archive).decode("utf-8").splitlines():
        entry = re.match(r"^\S (\S) \[([^]]+)\] /", line)
        if entry and entry[1] in missing and entry[2].lower() in readings.get(entry[1], ()):
            missing.remove(entry[1])
    if missing:
        parser.error("No shared reading for " + "".join(sorted(missing)))
    print(f"Found at least one matching reading for each of {len(labels)} characters.")


if __name__ == "__main__":
    main()
