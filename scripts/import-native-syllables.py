"""Reproduce the local MP3s and pinyin index from the pinned Audio-CMN ZIP.

Run offline with Python 3.10+ and a local copy of the archive (docs/AUDIO.md).
The checksum covers the selected upstream bytes independently of ZIP compression.
"""

from hashlib import sha256
from pathlib import Path
import argparse
import json
import re
import unicodedata
import zipfile


ROOT = Path(__file__).resolve().parents[1]
REV = "3b48e380c5eb5d23c1d3d815d52c182a812c81c8"
SOURCE_DIGEST = "da424dd993e1e3554484f2fdef8e8a6e4a69996a19021c56c17b3585905f9900"
REPAIRS = {"peng3", "zang3"}
PRIVATE = {
    b"SWAC_SPEAK_" + field
    for field in (b"GENDER", b"BIRTH_YEAR", b"LANG_COUNTRY", b"LANG_REGION", b"LIV_COUNTRY", b"LIV_TOWN")
}
MARKS = "\u0304\u0301\u030c\u0300"
REMOVE_TONES = str.maketrans("", "", MARKS)


def selections():
    rows = json.loads((ROOT / "src/data/common-data.json").read_text(encoding="utf8"))
    bases = set()
    for _, readings, *_ in rows:
        for reading in readings.split():
            # Preserve the diaeresis in ü. Never substitute a lexical tone for a neutral one.
            nfd = unicodedata.normalize("NFD", reading)
            base = nfd.translate(REMOVE_TONES)
            if base != nfd and reading != "yō":  # No yo series in this collection.
                bases.add(unicodedata.normalize("NFC", base))
    index = {}
    for base in bases:
        if not re.fullmatch("[a-zü]+", base):
            raise ValueError("Unexpected pinyin base")
        pos = re.search("[ae]|ou|[aeiouü](?!.*[aeiouü])", base).start() + 1
        for tone, mark in enumerate(MARKS, 1):
            marked = unicodedata.normalize("NFC", base[:pos] + mark + base[pos:])
            # The source spells ü with v and uses jv4 for standard jù.
            key = "jv4" if marked == "jù" else base.replace("ü", "v") + str(tone)
            index[key] = marked
    return dict(sorted(index.items()))


def size(data):
    # ID3v2.4 encodes each length byte with seven significant bits.
    a, b, c, d = data
    return a << 21 | b << 14 | c << 7 | d


def redact(key, raw):
    if key in REPAIRS:
        return raw  # These two upstream repairs have no SWAC speaker fields.
    if not raw.startswith(b"ID3\x04\0\0") or b"SWAC_TEXT\0" + key.encode() + b"\0" not in raw:
        raise ValueError(f"Missing or mismatched syllable metadata for {key}")
    end = 10 + size(raw[6:10])
    keep = bytearray(raw[:10])
    pos = 10
    removed = set()
    while pos < end and raw[pos]:
        stop = pos + 10 + size(raw[pos + 4:pos + 8])
        frame = raw[pos:stop]
        field = frame[11:].split(b"\0", 1)[0]
        if frame.startswith(b"TXXX") and field in PRIVATE:
            removed.add(field)
        else:
            keep.extend(frame)
        pos = stop
    if removed != PRIVATE or pos > end:
        raise ValueError(f"Unexpected tag layout for {key}")
    # Pad back to the original tag length. Keep every MPEG frame byte-for-byte.
    return bytes(keep).ljust(end, b"\0") + raw[end:]


def encoded(value):
    return (json.dumps(value, indent=2, ensure_ascii=False) + "\n").encode()


def generate(archive):
    audio = ROOT / "public/audio"
    manifest_file = audio / "manifest.json"
    manifest = json.loads(manifest_file.read_text(encoding="utf8"))
    hsk = [r for r in manifest["recordings"] if r["source"].startswith("64k/hsk/")]
    records, files, index = [], {}, {}
    digest = sha256()
    prefix = f"audio-cmn-{REV}/"
    with zipfile.ZipFile(archive) as source:
        listing = source.getinfo(prefix + "lists/pin1yin1-syllables-all-by-letter.txt")
        if listing.file_size > 20000:
            raise ValueError("Unexpected source list size")
        labels = set(source.read(listing).decode().split())
        for key, pinyin in selections().items():
            name = key + ".mp3"
            path = f"64k/syllabs/cmn-{name}"
            item = source.getinfo(prefix + path)
            if item.file_size > 20000 or key not in labels:
                raise ValueError(f"Unexpected source item {key}")
            raw = source.read(item)
            digest.update(key.encode() + b"\0" + sha256(raw).digest())
            data = redact(key, raw)
            entry = dict(id="cmn-" + key, file=name, source=path, sha256=sha256(data).hexdigest())
            if data != raw:
                entry["sourceSha256"] = sha256(raw).hexdigest()
            records.append(entry)
            files[audio / name] = data
            index[pinyin] = name
    if digest.hexdigest() != SOURCE_DIGEST:
        raise ValueError("Selected audio differs from the pinned source")
    manifest["recordings"] = records + hsk
    files[manifest_file] = encoded(manifest)
    files[ROOT / "src/audio/nativeIndex.json"] = encoded(index)
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("--write", action="store_true", help="Restore missing files and regenerate JSON")
    args = parser.parse_args()
    files = generate(args.archive)
    changes = {}
    for path, data in files.items():
        if path.resolve() != path or (path.exists() and (not path.is_file() or path.stat().st_nlink != 1)):
            raise ValueError(f"Unsafe destination {path.name}")
        if path.exists() and path.read_bytes() == data:
            continue
        if not args.write or (path.exists() and path.suffix == ".mp3"):
            raise ValueError(f"Missing or mismatched file {path.name}")
        changes[path] = data
    for path, data in changes.items():
        path.write_bytes(data)
    print(f"Checked {len(files) - 2} syllables and two indexes, wrote {len(changes)} files.")


if __name__ == "__main__":
    main()
