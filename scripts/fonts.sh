#!/usr/bin/env bash
# Optional editorial tool. Run with fonttools and brotli installed, passing
# NotoSansCJKsc-Regular.otf from the version listed in public/assets.json.
set -eu
pyftsubset node_modules/@fontsource/ma-shan-zheng/files/*simplified*.woff2 \
  --text=木山水火日月口人林大小明天我你好吗是有喝想不茶今青清晴情请睛 \
  --flavor=woff2 --output-file=public/fonts/brush.woff2

# Keep the small introductory subset independent of dictionary and review content.
read -r glyphs common < <(node -e '
  const fs = require("node:fs")
  const extra = [
    "common-data.json", "dictionaryLabels.ts", "word-context.json", "word-translations.json", "english-glosses.json", "reviewExamples.ts",
    "character-facts.json"
  ]
  function glyphs(files) {
    const text = files.map(file => fs.readFileSync("src/data/" + file, "utf8")).join("")
    return new Set(text.match(/[\p{Script=Han}！。？]/gu))
  }
  const core = glyphs(fs.readdirSync("src/data").filter(f => f.endsWith(".ts") && !extra.includes(f)))
  const common = glyphs(extra)
  for (const glyph of core) common.delete(glyph)
  console.log([...core].join(""), [...common].join(""))
')
pyftsubset "$1" --text="$glyphs" --no-ignore-missing-unicodes \
  --flavor=woff2 --output-file=public/fonts/han.woff2
# Use the default Chinese glyph for each additional code point.
pyftsubset "$1" --text="$common" --no-ignore-missing-unicodes --layout-features='' \
  --flavor=woff2 --output-file=public/fonts/common.woff2
