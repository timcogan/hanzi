"""Optional offline generation of the Chinese examples. See docs/AUDIO.md."""
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys


def clip_path(target, clip):
    """Keep FFmpeg's overwrite option scoped to the intended generated MP3."""
    text = clip["text"]
    if not re.fullmatch(r"[\u3400-\u4dbf\u4e00-\u9fff\U00020000-\U000323af]+[。？！]?", text):
        raise ValueError("Invalid Mandarin text for audio filename")
    # Extra readings of the same text have an explicit, pronunciation-specific URL.
    filename = f"tts-{text}.mp3"
    if clip["file"] != filename:
        spoken = clip["spoken"]
        if not re.fullmatch(r"[a-z]+[1-5](?: [a-z]+[1-5])*", spoken):
            raise ValueError("Invalid pronunciation for audio filename")
        filename = f"tts-{text}-{spoken.replace(' ', '-')}.mp3"
    out = target / filename
    if clip["file"] != filename or out.is_symlink():
        raise ValueError("Unexpected audio destination")
    return out


def render(folder, missing_only=False):
    import numpy as np
    import onnxruntime as ort

    target = Path(__file__).resolve().parents[2] / "public" / "audio"
    manifest = target / "synthetic.json"
    if manifest.resolve() != manifest:
        raise ValueError("Unexpected manifest destination")
    spec = json.loads(manifest.read_text())
    model = folder / "chaowen.onnx"
    config = folder / "config.json"
    for item in [model, config]:
        if hashlib.sha256(item.read_bytes()).hexdigest() != spec["hashes"][item.name]:
            raise ValueError(f"Unexpected file checksum: {item}")
    symbols = json.loads(config.read_text())["phoneme_id_map"]
    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    engine = ort.InferenceSession(str(model), sess_options=options, providers=["CPUExecutionProvider"])
    for clip in spec["clips"]:
        # Chaowen accepts an explicit initial, final and tone for each syllable.
        sequence = ["^"]
        syllables = clip["spoken"].split()
        text = clip["text"]
        out = clip_path(target, clip)
        if missing_only and out.exists():
            if hashlib.sha256(out.read_bytes()).hexdigest() != clip["sha256"]:
                raise ValueError("Existing clip does not match the manifest")
            continue
        if len(syllables) != len(text.rstrip("。？！")):
            raise ValueError("Text and spoken syllable counts differ")
        for sound in syllables:
            match = re.fullmatch(r"(zh|sh|ch|[^aeiouv])?([a-z]+)([1-5])", sound)
            if not match:
                raise ValueError(sound)
            initial, final, tone = match.groups()
            sequence.extend([initial or "Ø", final, tone, "_"])
        # For a clearer first take, some isolated words use a second repetition
        # as right context. Keep only the first take, cutting inside the pause.
        if clip.get("repeatForContext"):
            sequence.extend(["，", "_", *sequence[1:]])
        sequence.extend([text[-1] if text[-1] in "？！" else "。", "_", "$"])
        ids = [symbols[p][0] for p in sequence]
        data = {
            "input": np.array([ids], dtype=np.int64),
            "input_lengths": np.array([len(ids)], dtype=np.int64),
            "scales": np.array(clip.get("scales", spec["scales"]), dtype=np.float32),
        }
        pcm = engine.run(None, data)[0].flatten()
        if pcm.size <= 5000 or not np.isfinite(pcm).all():
            raise ValueError("Invalid synthesized audio")
        if clip.get("repeatForContext"):
            middle = pcm.size // 2
            # Check 50 ms around the cut at 22,050 Hz before discarding the repeat.
            pause = pcm[middle - 550:middle + 550]
            if middle <= 5000 or np.abs(pause).max() > 0.01 * np.abs(pcm).max():
                raise ValueError("No clear pause between repetitions")
            pcm = pcm[:middle]
        if not np.any(pcm):
            raise ValueError("Silent synthesized audio")
        pcm *= 0.84 / np.abs(pcm).max()
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", "22050", "-ac", "1",
             "-i", "pipe:0", "-b:a", "64k", str(out)],
            input=pcm.astype("<f4").tobytes(), check=True,
        )
        clip["sha256"] = hashlib.sha256(out.read_bytes()).hexdigest()
    manifest.write_text(json.dumps(spec, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    render(Path(sys.argv[1]), "--missing-only" in sys.argv[2:])
