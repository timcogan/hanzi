# Original illustration prompts

OpenAI ImageGen produced the 138 source images documented here. Builds reuse the checked-in files. Regenerating an image from its prompt will give different results.

The [art lookup](../src/graph.ts) maps all 3,500 character IDs to images independently of study order. The [Learn banner](../src/home.tsx) uses the wide tree scene only for 木. Other characters use the watercolor from their card, including the wave for 水. The app ships the tree scene as a 1,600-pixel-wide WebP in `public/art/tree.webp` and the six nature illustrations as 400-pixel-wide WebPs in `public/art/nature-0.webp` through `public/art/nature-5.webp`.

## Final 2,822 character cards

These watercolors complete the original set of 678 cards. They are visual mnemonics. For example, the seven on the calendar for 周 recalls a week. A scene may suggest one meaning, an example word or a related idea. It provides no evidence about the origin of a character. Educational review is pending. The [asset manifest](../public/assets.json) records attribution and licensing.

The [prompt archive](illustration-prompts.json) contains the exact instructions for 95 sheets. Each used the four project illustrations listed in `references`, in order. To recover a prompt from the parsed archive, join its layout prefix and the sheet’s lines with a single newline between entries.

```js
const sheet = archive.sheets[94]
const prompt = [archive.layouts[sheet.layout].prefix, ...sheet.lines].join('\n')
```

Sheet indexes start at zero. Read tiles left to right, then top to bottom. Each character in `Array.from(sheet.ids)` corresponds to the same position in `sheet.serials`. A file serial starts at one and takes four digits in the path. For example, the first tile on sheet 0 is 注 in `public/art/card-0001.webp`.

- Sheets 0–93 measure 1,374 × 1,145 pixels and each contain six columns and five rows. Skip the seven tiles whose serial is `null`. Their original prompts remain in the archive to preserve the complete sheet instructions.
- Sheet 94 measures 1,254 × 1,254 pixels and has three columns and three rows. It supplies the last two cards, 囊 and 瓤, and replaces the earlier paintings for 周, 庚, 氨, 痊, 馒, 蜜 and 述. Each replacement keeps the original file number.

ImageMagick split the sheets along the gaps between paintings, with individual cut adjustments where needed. The crops were centered on square backgrounds sampled from the paper margins, resized to 256 × 256 pixels and stripped of metadata. WebP encoding used quality 85 and method 6.

## Mandarin fruit mark

The header and browser tab share [mandarin.png](../public/mandarin.png), a transparent PNG downscaled to 128 × 128. Image 1 was the [original fruit mark](mandarin-original.svg). Images 2–4 were the tree, fire and sun lesson illustrations (`nature-0`, `nature-3` and `nature-4`). The mark retains its [MIT license](../LICENSE).

Repaint the Mandarin fruit logo from image 1 as a handmade watercolor illustration, matching the Chinese ink and watercolor style of the lesson art in images 2–4. The output is one square icon on a genuinely transparent background. Keep the original silhouette and layout, one plump slightly flattened whole mandarin orange, one short curved dark ink stem leaning left and one generous pointed green leaf sweeping up to the right. Use bold luminous tangerine orange with a rich vermilion wash at bottom right, a small broken warm paper-white highlight at upper left, and deep jade and olive brush strokes on the leaf. Show pigment granulation and irregular wet brush edges as in the painted sun. A clear strong silhouette that reads at 36 pixels. Center the fruit with leaf in frame filling 94% of the canvas, with slight clear margins. No text, outline, ground, cast shadow, splatters outside the silhouette, paper background, decorative border or additional elements.

## Tree scene

A wide landscape 2.1:1 aspect ratio full bleed watercolor illustration for the background art of an elegant Chinese language app lesson about a tree. Absolutely no text, calligraphy, characters, signatures, borders or UI elements. Traditional East Asian brush painting meets contemporary high-end editorial travel illustration, with expressive rich watercolor texture and speckled pigments on pale ivory paper. Composition: LEFT 39% of entire image is empty light warm ivory parchment sky, almost flat and luminous (absolutely empty for typography). On the RIGHT side at x=72%, one magnificent full, organically shaped, beautifully branching Chinese tallow tree in early autumn, with a visible dark brown ink trunk, rich clusters of fiery burnt orange and vermilion red leaves. It is quite large, shows the whole tree from roots to crown, occupies 85% height. Tree stands on small mossy rocky riverbank on the bottom RIGHT, with brushstroke grasses and several stones. Behind it are several layers of misty, receding Chinese karst mountains painted in soft sage greens and deep blue-green ink washes, and a serene pale reflective river in the middle distance. Tiny pair of dark ink birds flying over mountains at center. A little rust-orange foliage scattered on the ground. Art gradually fades away to luminous light cream empty space on the left. Simple, airy and exceptionally tasteful. No frames, no buildings, no sun disk, no person.

## Nature lessons

A perfectly aligned CONTACT SHEET in landscape 3:2 aspect ratio with 6 equal square tiles in a 3 column by 2 row grid, touching with no gutters and no lines or borders. NO TEXT, no stamps, no letters, no labels. Each tile is a separate beautiful minimalist Chinese ink wash and handmade watercolor spot illustration, bold silhouettes with rich granulated watercolor blooms on warm near-white cream paper. Each subject centered with all edges fading to plain ivory blank paper around it. Refined editorial artwork, lively brushwork, direct and very legible when SMALL. Top left tile: a beautiful single tree with a dark brown branching ink trunk and full vermilion burnt-orange leaf crown on a patch of grass. Top center: three towering uneven Chinese green blue karst mountain peaks in mist, tiny deep forest green pines. Top right: an energetic elegant curving splash of water, a stylized turquoise and deep blue cresting ocean wave with white foam. Bottom left: a single vivid rich orange-red flame burning on two charred logs, white background. Bottom center: a perfect round bold vermilion-orange sun disk above minimal pale peach colored clouds. Bottom right: pale golden yellow crescent moon surrounded by dusty evening blue watercolor clouds and three stars. No other elements, no drop shadows. Exactly SIX separate illustrations. Make each subject about 76% of its square tile width.

## Additional lesson illustrations

The sheets use the tree, wave and sun in `public/art/nature-{0,2,4}.webp` as style references. Each 1448 × 1086 source was divided into twelve equal 362-pixel squares in row order, resized to 360 × 360, stripped of metadata and encoded as WebP at quality 86. All 30 lesson images are visual memory cues. For example, the check mark recalls an affirmative reply with 是. The lesson itself explains usage.

Each prompt combined this opening paragraph with one of the two arrangements below.

Create a new landscape 4:3 watercolor illustration contact sheet for children's picture dictionary, a perfectly aligned invisible grid of 4 columns and 3 rows with exactly 12 separate square illustrations. Match the painterly style of the three supplied style references (tree, wave and sun) without repeating those subjects. Smooth, blank warm ivory rice paper all over, saturated high contrast colors, very expressive loose Chinese ink and watercolor brushwork, granulated pigments and natural lively edges, realistic proportions, simple clear silhouettes and delicate details. Each illustration must be a complete isolated vignette, fully visible and centered in its own equal-sized square with at least 12 percent blank paper padding on EVERY side. Leave wide clean gutters, absolutely no overlapping. No grid lines, panels, frames, borders, labels, numbers, logos, letters, written words or decorative elements. Read the following as an exact row-by-row arrangement from left to right.

### Sheet one

The files `public/art/lesson-0.webp` through `public/art/lesson-11.webp` correspond to 我 你 好 是 / 不 有 吗 人 / 想 喝 茶 请.

Top row: (1) A friendly young East Asian man with short black hair in a teal shirt pointing to his OWN chest with his index finger, bust portrait, meaning me. (2) A young East Asian woman with a black bob haircut in a coral shirt smiling warmly and pointing directly toward the viewer, bust portrait, meaning you. (3) A clear confident single thumbs-up hand gesture with a deep yellow cuff. (4) A vivid emerald green brushstroke checkmark, its two strokes connected, beautiful dry brush ink texture.
Middle row: (1) A bold vermilion red X of two crossing watercolor brushstrokes, dry brush texture. (2) A single cupped human hand holding one vivid orange tangerine with two green leaves. (3) A single bold blue watercolor question mark with a clear round blue dot below. (4) A single full-length adult walking in profile wearing dark blue trousers and an ochre jacket, natural gait.
Bottom row: (1) A young woman thinking, head tilted, chin resting on her hand, gazing thoughtfully upward, wearing a blue top, bust portrait. (2) A young man in a green shirt in profile drinking clear water from a transparent glass held to his lips, bust portrait. (3) A small celadon green teapot with a sprig of bright green tea leaves. (4) Two hands courteously offering a small blue and white porcelain teacup to the viewer.

### Sheet two

The files `public/art/lesson-12.webp` through `public/art/lesson-23.webp` correspond to 大 小 今 天 / 明 口 林 青 / 情 清 晴 睛.

Top row: (1) A massive gray elephant with raised trunk seen in profile. (2) A tiny brown mouse beside a single acorn. (3) A desk calendar with small muted gray dot markings for days and a single red hand-drawn circle around one dot, no text or digits. (4) A blue sky with two puffy white clouds and a pair of dark swallows in flight, soft edges of blue sky wash fading into ivory.
Middle row: (1) A single bright glowing round amber paper lantern hanging on a short red string with a red tassel below. (2) A mouth with natural coral lips, slightly parted and showing a hint of white teeth, just a mouth with no face. (3) A small grove of three lush tall green trees sharing one grassy patch. (4) A beautiful vivid blue-green sprig of bamboo leaves with deep turquoise watercolor gradients.
Bottom row: (1) A bold crimson heart painted in loose watercolor washes with a tiny joyful flourish. (2) A gleaming perfectly clear teardrop of water above concentric delicate pale blue ripples. (3) A brilliant yellow sunny sky with a golden sun disk shining radiant short rays over a small white cloud. (4) A beautiful single open human eye viewed from the front with warm brown iris, glints of light, clear white sclera and natural eyelashes, no face.

## Dictionary illustrations

These two sheets used the same three reference images, opening paragraph and WebP processing as the [additional lesson illustrations](#additional-lesson-illustrations). Each image shows one sense. For instance, the picture for 里 shows a kitten inside a box, and the picture for 道 shows a road. The heart for 心 is a stylized mnemonic.

### Dictionary sheet one

The files `public/art/dictionary-0.webp` through `public/art/dictionary-11.webp` correspond to 一 上 说 里 / 子 时 出 下 / 看 学 家 道.

Top row: (1) Exactly ONE whole round mandarin orange fruit, vivid orange skin and a small green leaf. (2) A single straight brushstroke arrow pointing vertically UP painted in deep teal watercolor. (3) A young East Asian woman speaking in profile, mouth open, three small blue sound marks coming from her mouth, wearing a coral shirt, bust portrait. (4) A ginger kitten peeking up from INSIDE a little open cardboard box, paws over the rim.
Middle row: (1) A little child standing and smiling, head to toe, in a sunny yellow shirt and denim overalls, short black hair. (2) A classic round blue wall clock with two dark clock hands and plain dots for hours, no numerals. (3) A young man in a red jacket stepping OUT through an open front door onto a small patch of grass, bright day outside and shadowed inside behind him, whole person visible. (4) A single straight brushstroke arrow pointing vertically DOWN painted in cobalt blue watercolor.
Bottom row: (1) A young man in a green shirt with one hand shading his eyes, looking into the distance, bust portrait. (2) A student with black hair wearing glasses and a blue shirt carefully studying an open book at a desk. (3) A cozy house with a traditional curved tile roof, warm windows, front door and green shrubs. (4) A winding country road with a central dashed yellow stripe curving away through green hills.

### Dictionary sheet two

The files `public/art/dictionary-12.webp` through `public/art/dictionary-23.webp` correspond to 头 开 心 走 / 高 三 二 手 / 草 树 力 眼.

Top row: (1) A side view of a young adult East Asian man's head with black hair, ears and neck fully visible, no shoulders. (2) A wide-open turquoise wooden door on hinges in a doorframe letting in a wash of golden light, no people. (3) A clear simple anatomical human heart in beautiful crimson red and blue watercolor, flowing curved blood vessels, like a gentle biology textbook illustration, clean. (4) A person walking briskly in side view taking a long step, navy trousers and bright orange jacket with a green backpack, full body including both shoes.
Middle row: (1) A single exceptionally tall slender Chinese pagoda, with many levels, reaching up above small clouds with tiny shrubs at the base. (2) Exactly THREE round whole mandarin orange fruits grouped in a triangle, one fruit above two fruits below, vivid orange skins, tiny green leaves, no slices. (3) Exactly TWO round whole mandarin orange fruits lying side by side, vivid orange skins, tiny green leaves, no slices. (4) A single open human hand, palm facing us and all five fingers gently spread, teal sleeve on wrist.
Bottom row: (1) A vibrant tuft of fresh green grass blades growing up from a tiny patch of earth. (2) A single full-grown leafy summer tree, dark brown trunk, lush round emerald green canopy, a little grass below. (3) A single strong bare arm bent to flex its bicep with a clenched fist, a classic pose for strength. (4) A single open human eye with deep dark brown iris and clear white sclera, long natural eyelashes, eyebrow, a glint of light, no face.

## Component illustrations

The files `public/art/component-0.webp` through `public/art/component-3.webp` correspond to 女 马 / 目 言. The tree, wave, sun and speaker in `nature-0.webp`, `nature-2.webp`, `nature-4.webp` and `dictionary-2.webp` provided the style references. The 1254 × 1254 source was split at x = 615 and y = 627 to preserve each figure. Each crop was centered on a 650-pixel ivory square, resized to 360 × 360, stripped of metadata and encoded as WebP at quality 86.

Create a new square 1:1 watercolor illustration contact sheet for a picture dictionary. A perfectly aligned invisible grid of 2 columns and 2 rows with exactly FOUR separate square illustrations. Match the painterly style of all four supplied style references (tree, wave, sun and woman speaking) without copying these subjects or their poses. Smooth blank warm ivory rice paper all over, saturated high contrast colors, expressive loose Chinese ink and watercolor brushwork, granulated pigments and natural lively edges, realistic proportions, simple clear silhouettes and delicate details. Each complete isolated vignette must be fully visible and centered in its own equal square with clean blank paper on every side, using about 82 percent of the tile width. No overlaps, lines between images, borders, frames, words, letters, symbols, logos, numbers or captions.
Top left: A beautiful warm bust portrait of a smiling adult East Asian woman, about forty years old, facing forward with shoulder-length wavy dark hair, wearing a bright teal collared blouse and small pearl earrings, no hands.
Top right: A single majestic chestnut horse with flowing dark mane and tail, trotting in side view to the right, whole horse visible including all four legs and hooves, on a small patch of green grass, no saddle or rider.
Bottom left: An extreme close-up of a single open human eye in SIDE PROFILE looking far to the LEFT, with emerald green iris foreshortened to an oval, dark natural lashes sweeping left, clear white sclera, sparkle in the pupil, hint of eyelids and eyebrow, no other facial features. Keep the eye dominant, luminous, clear, expressive and easy to recognize.
Bottom right: A bust portrait of a young East Asian man with short black hair and a golden ochre shirt, in side profile on the LEFT part of his tile, speaking with mouth open toward the RIGHT. Above and to the right of his lips is a very clear large round empty speech balloon with a pointed tail, rendered in a gently flowing sky blue watercolor wash with cobalt blue ink edges. Completely blank inside, no lettering. Keep speech balloon and man together inside this tile.

## Everyday scenes, animals, nature, objects and food

These 120 pictures fill gaps in the first four pages and add thematic vocabulary later in the path. Each illustrated card has a bilingual example. Some pictures cue an idea in the example, such as linked rings for 的 and an hourglass for 还. They make no claim about a character’s origin. The [asset manifest](../public/assets.json) records the license and review status.

Each of the ten sheets used the same four style references in this order, `public/art/nature-0.webp`, `public/art/nature-2.webp`, `public/art/lesson-1.webp`, `public/art/dictionary-3.webp`. The full prompt for each sheet combined this common text with the corresponding instructions below.

```text
Create one new, precisely arranged landscape 4:3 watercolor contact sheet for the next page of an illustrated Chinese dictionary. The four uploaded paintings are existing style references only. Compose a perfectly regular invisible grid of FOUR columns and THREE rows with exactly TWELVE independent tiny watercolor paintings on a continuous blank, pale warm ivory rice paper ground (#fff9ef). Give each of the twelve square zones equal space. Center each entire scene in its own zone with clean empty gutters all around each scene. Each scene must be fully contained within the middle 76% of its square, including all heads, feet and shadows. No tile borders, no gridlines, no dividers. The center of each painting is at x=12.5%,37.5%,62.5%,87.5% and y=16.7%,50%,83.3%.
Match these elegant Chinese brush and DEEPLY SATURATED watercolor paintings: luminous natural sunlight, loose traditional expressive ink gestures, granulated pigment, wet painted edges and paper highlights, strong bold silhouettes readable at small sizes. Adult editorial field-guide spot artwork, lively, realistic East Asian people with natural anatomy and charming gestures. Consistent vermilion, teal, indigo, deep jade and golden ochre. No floating decorations, no text, numbers, lettering, labels, hanzi, logos or signatures anywhere. Do not illustrate the references themselves. Paint this exact arrangement in reading order:
```

ImageMagick split each 1448 × 1086 sheet into three rows of four squares, reading from left to right. Rows start at 0, 362 and 724 px. The default internal column cuts are 362, 724 and 1086 px. The following adjustments keep brush strokes inside their frames. Rows in the table start at 1.

| Sheet | Row | Internal cuts in pixels |
| --- | --- | --- |
| link | 2 | 355, 729, 1086 |
| everyday | 3 | 359, 728, 1071 |
| actions | 2 | 350, 715, 1093 |
| activity | 3 | 343, 727, 1086 |
| weather | 2 | 369, 724, 1074 |
| weather | 3 | 369, 716, 1068 |

Each crop was centered on a 408 × 408 field matching the mean paper color of the sheet’s upper left 16 × 16 pixels. ImageMagick resized each to 360 × 360 and stripped metadata before WebP encoding at quality 84 with method 6.

### Links and actions

`public/art/link-0.webp` through `public/art/link-11.webp` cover 的 了 在 这 他 们 来 个 地 著 着 就 in order.

```text
TOP ROW:
1. Two thick interlocking chain links, one vermilion, one turquoise, unmistakably linked together (a visual cue for a grammatical link).
2. A very satisfied man in a teal shirt leaning back rubbing his full belly with both hands and smiling, his empty rice bowl and chopsticks before him.
3. A single large red location pin with a round opening, standing above a small folded paper map in greens and blues, to show location.
4. Close-up of a hand pointing straight down at a small vivid orange fruit immediately below the fingertip: THIS ONE here.
MIDDLE ROW:
1. Bust of a smiling young man with windblown black hair and an ochre collared shirt, facing slightly left, sipping green tea from a blue teacup.
2. A tight group of three cheerful young adult friends, shoulders side by side, indigo, red and jade clothing, for the idea of plural people.
3. A smiling woman in a loose vermilion coat walking directly toward the viewer, waving hello.
4. One single perfectly round orange persimmon cradled in a shallow celadon counting dish, symbolizing a single item.
BOTTOM ROW:
1. A little brown snail with a bright amber spiral shell crawling slowly along one green leaf.
2. A famous towering green rocky mountain with a tiny distinctive red Chinese pagoda on top, standing out above a curl of mist.
3. A traditional red wooden door standing partway open in a simple frame, looking through to a sunlit leafy green garden.
4. A young adult man in a turquoise sports jacket and russet scarf running fast in profile with a few dynamic trailing dry brush streaks, racing to get there.
```

### Everyday scenes

`public/art/everyday-0.webp` through `public/art/everyday-11.webp` cover 到 和 要 么 也 去 那 得 主 会 国 过 in order.

```text
TOP ROW:
1. A young traveler with a jade backpack and blue roller suitcase just arriving at the front step of a cozy small red-roofed house.
2. Two beautiful koi fish, one golden-orange and one dark blue, swimming in a balanced circular dance of harmony, a delicate ripple.
3. A slightly thirsty young man in an indigo tank top reaching longingly toward a tall glass of clear cool water, in profile.
4. A small mysterious object under a rust-orange cloth and a single inquisitive teal question mark above it, suggesting 'what?'.
MIDDLE ROW:
1. Two friends sitting together in blue and coral shirts, each one raising a tiny teacup to drink tea too, close bust view.
2. A student in a mustard jacket with a bright blue schoolbag, viewed from behind, walking away along a footpath toward a small schoolhouse.
3. A large hand in foreground pointing diagonally into the distance at a small solitary person in a scarlet jacket on a distant hill, meaning 'that one over there'.
4. Two raised hands holding up a shiny golden trophy cup adorned with red ribbons, to receive a prize.
BOTTOM ROW:
1. A welcoming smiling female host in a jade cardigan extending an arm graciously at her front door.
2. A meeting of three adults around a round wooden table, small papers, seen from slightly above, one is speaking, the others listening.
3. A small tilted classroom globe on a dark wood stand, its oceans deep turquoise with land colored as different countries, no writing.
4. A figure with an orange parasol crossing a curved stone footbridge over a blue stream.
Allow generous blank margins, NO full-bleed backgrounds.
```

### Actions and quantities

`public/art/actions-0.webp` through `public/art/actions-11.webp` cover 为 以 可 还 生 都 没 起 能 多 年 把 in order.

```text
TOP ROW:
1. Two arms in green sleeves presenting a neatly wrapped, bright red gift box with a golden bow toward the viewer, 'for you'.
2. One traditional Chinese calligraphy brush with a bamboo handle, depositing a beautiful thick curved black ink stroke, a small ink stone. No lettering.
3. A clearly recognizable circular green traffic light glowing brightly at the bottom of a small vertical charcoal-colored street traffic signal. Red and amber lamps are dark, permission to proceed.
4. A simple antique hourglass with golden sand still falling in a thin stream, blue glass reflections.
MIDDLE ROW:
1. A fresh green seedling unfolding two vibrant leaves from rich brown soil in sunlight. New life.
2. Together ALL of a small family of five figures in red, gold and teal clothes standing shoulder to shoulder and holding hands. Compact scene.
3. Two hands holding an empty brown leather coin purse wide open showing there is no money left. No coins.
4. A young woman in coral pajamas rising from her blue bed, seated and joyfully stretching both arms upward in the morning.
BOTTOM ROW:
1. A strong smiling man wearing a deep green shirt successfully lifting a large weighty cardboard crate, chest-high, in both arms.
2. A large overflowing round wicker basket heaped with many tiny red and yellow apples, a few rolling out.
3. Round tree crown transitioning clockwise around a single dark tree trunk from delicate spring pink blossoms to green summer leaves, golden fall foliage and winter snow, a whole year in one tree.
4. Closeup of a single hand gripping firmly around a vertical polished bamboo walking stick, indigo cuff.
Leave generous blank margins especially left and right, NO full-bleed backgrounds.
```

### Work and activity

`public/art/activity-0.webp` through `public/art/activity-11.webp` cover 工 发 动 对 用 中 又 作 同 民 自 样 in order.

```text
TOP ROW:
1. A single craftsman's workbench with a golden hard hat and a wooden-handled carpenter's claw hammer resting together on the edge. Work, no writing.
2. A white paper envelope with a red wax seal flying swiftly toward the right, three fine swooping blue motion lines behind it, sending a letter.
3. A leaping vivid russet hare in profile racing with powerful outstretched legs past a few flying blades of grass. Dynamic movement.
4. A rich green brush-painted checkmark inside a loose unclosed jade-green circle on blank ivory, for correct.
MIDDLE ROW:
1. A hand using a pair of dark wooden chopsticks to lift a small white dumpling above a blue ceramic bowl.
2. A scarlet arrow embedded precisely in the red center of a circular blue, ivory and vermilion bullseye target, a sharp front view.
3. A bold teal circular brushstroke arrow curving clockwise, showing again, a single clear arrowhead near the upper right, no other details.
4. A thoughtful young female author in a red blouse composing a story, writing in a small open book with a fountain pen. No writing visible.
BOTTOM ROW:
1. Two identical vivid blue porcelain vases, side by side with matching blue bamboo patterns and the same shape, no differences.
2. A friendly town community, four ordinary people together, including an elderly gray-haired woman, a grocer holding vegetables, a courier and a businesswoman. Bust-length compact group.
3. A seated young man in a dark jade shirt checking his own face in a round tabletop mirror. Side view, face reflected in mirror.
4. A folded stack of small fabric swatches with distinct repeating painted patterns: red dots, indigo stripes and jade leaves.
Every object has warm cream paper around it, no full bleed or decoration. No writing or words whatsoever.
```

### Ideas and relationships

`public/art/ideas-0.webp` through `public/art/ideas-11.webp` cover 面 成 她 义 后 经 产 十 什 进 现 只 in order.

```text
TOP ROW:
1. A front-facing close-up portrait of a friendly young adult Chinese man's face with short black hair, calm brown eyes and a slight smile. Focus on face, a tiny hint of shirt collar.
2. A lovely monarch butterfly with orange wings emerging from its translucent jade chrysalis hanging on a short leafy twig, transformation.
3. A cheerful adult Chinese woman with long black hair tied in a high ponytail, wearing a dark blue blouse and turning her head to smile, bust portrait, she.
4. A beautiful antique golden balance scale, both brass pans hanging level from a single central stand to represent justice.
MIDDLE ROW:
1. A small red fox mostly hidden BEHIND a thick tree trunk. Only its bright face, ears and fluffy tail peek out opposite sides.
2. A small blue steam train coming through an arched tunnel in a rocky green hill, little puff of steam, passing through.
3. A little abundant mandarin orchard tree bearing many perfectly ripe orange fruits on dark glossy green branches, a wicker basket catching the harvest beneath it.
4. Exactly TEN little round red cinnabar counters in TWO straight horizontal rows of FIVE each, evenly spaced, all ten separate with generous surrounding paper.
BOTTOM ROW:
1. A curious young man in a blue sweater scratching his head and looking up at one vermilion question mark, puzzled. What?
2. The back of a woman wearing a mustard coat stepping into a half-open dark green doorway, one raised foot over the threshold going in.
3. A radiant orange morning sun appearing from behind a soft deep blue-gray cloud, long golden rays, no horizon line.
4. One tiny dumpling sitting alone in the center of a large empty indigo and white plate viewed from above, just one.
Keep the four columns and three rows well separated with empty ivory paper. No frames.
```

### Everyday life

`public/art/life-0.webp` through `public/art/life-11.webp` cover 儿 点 种 从 甚 些 很 然 前 见 老 事 in order.

```text
TOP ROW:
1. A father in a teal jacket crouching beside his small son in a vermilion sweater, arm around his child, both smiling at one another lovingly.
2. A single large rich vermilion hand-painted round dot on ivory paper, beautiful vivid pigments, natural granulation at the edges. Just one circular dot, no scenery.
3. A single cracked dark brown bean seed shown close up on the ground starting to sprout, a pale root and one tender green shoot emerging.
4. A winding trail of muddy footprints leading FROM a tiny traditional farmhouse in the distance towards the viewer, origin of the journey.
MIDDLE ROW:
1. A young man wiping perspiration from his brow with a white handkerchief beneath a hot small orange sun, flushed and very hot.
2. A few, just three scattered ripe golden apricots with one or two little green leaves between them, 'some'.
3. A single exceptionally massive blue and green misty Chinese mountain peak dwarfing a tiny orange-clad hiker at its foot.
4. A tranquil view of the natural world, winding turquoise river between vivid green forested hills with two herons in flight. Soft edges ending in empty paper.
BOTTOM ROW:
1. A little orange fox standing prominently IN FRONT OF the base of a dark brown pine tree trunk. Fox fully exposed, tail out, trunk behind it.
2. A young adult woman in a yellow jacket peering through a pair of dark blue binoculars held to her eyes, three quarter view, looking at something.
3. A kindly elderly Chinese gentleman with silver hair, round eyeglasses, wrinkles and a short white beard, wearing a blue jacket.
4. A small tilted wooden clipboard with a pale sheet of paper, a row of three dark green check marks down the left and a yellow pencil, symbol for tasks. No letters, words or numbers on sheet.
Leave wide clean gaps of blank ivory paper between scenes and all edges.
```

### Animals

`public/art/animal-0.webp` through `public/art/animal-11.webp` cover 龙 虎 牛 羊 猪 猴 蛇 兔 鸡 狗 鼠 象 in order.

```text
Make a sheet of 12 ANIMALS in this precise order. No people. Each animal full-body with a tiny suggestion of grass or a soft grounding shadow and ample room around it.
TOP ROW:
1. A majestic mythical Chinese dragon, traditionally depicted with a long serpentine body coiled into a loose S, jade and golden scales, vermilion mane, horns, whiskers and tiny claws, no wings, friendly but noble.
2. A handsome alert orange tiger with black stripes and white cheeks sitting upright in three-quarter view.
3. A calm brown ox with wide ivory horns standing in profile on a little patch of grass.
4. A small fluffy white woolly sheep with a charcoal face and feet, slight profile.
MIDDLE ROW:
1. A plump pink domestic pig with a round snout, triangular upright ears and curly tail.
2. A lively golden monkey sitting on a rock, its long curved tail tucked beside it, holding a peach.
3. A single emerald green snake coiled in a loop with head raised and a fine forked tongue.
4. An alert white rabbit with long upstanding ears, delicate blue-gray shadows, pink nose.
BOTTOM ROW:
1. A splendid rooster with red comb, copper chest and swooping sapphire and jade tail feathers in side view.
2. A friendly tan dog sitting upright, curled tail, red collar and happy open mouth.
3. A single little gray mouse in side view with large round pink ears and long curved tail.
4. An Asian elephant standing in three-quarter view with its trunk curling up, blue grey watercolor washes.
Keep generous paper around each animal. All 12 must be centered individually, separate, unclipped, same scale.
```

### Nature and weather

`public/art/weather-0.webp` through `public/art/weather-11.webp` cover 电 雨 雪 风 云 雷 星 花 叶 果 竹 石 in order.

```text
All nature subjects; no people. Each spot is simple and distinct. No full backgrounds or scene extending beyond a cell. No text, no borders.
TOP ROW:
1. A classic warm yellow electric lightbulb glowing with a visible filament and small lively rays, metal blue-gray threaded base, suggesting electricity.
2. A single soft blue gray raincloud with several very distinct big blue raindrops falling below it.
3. A single large exquisitely symmetrical six-branched blue snowflake, crisp dark icy blue watercolor core, frosty tips.
4. A strong gust of wind painted as two swooping pale teal brushstrokes blowing a few red and golden maple leaves to the right.
MIDDLE ROW:
1. A soft fluffy cumulus white cloud with volumetric sky blue shadows, fair weather, no rain.
2. A powerful dark indigo stormcloud with a bold bright golden zigzag lightning bolt and two small radiating rumble marks.
3. One large five-pointed golden star, luminous highlights with rich amber shadows and a tiny hint of night sky, no other stars.
4. A single rich pink open Chinese peony blossom with a golden yellow center and two dark green leaves, traditional brush painting.
BOTTOM ROW:
1. One single large fresh green deciduous leaf on a curved stem, clear central vein and fine branching veins.
2. A lush bunch of different ripe fruits sitting together: deep red apple, dark violet grapes, golden pear, a few green leaves. No bowl.
3. A small cluster of three tall upright segmented green bamboo stalks with jagged elegant ink-brush leaves.
4. One rough irregular faceted gray river boulder with flecks of moss and a small tuft of grass.
Each subject MUST be distinctly separated from every other painting.
```

### Objects and transport

`public/art/object-0.webp` through `public/art/object-11.webp` cover 车 船 飞 机 桥 路 门 书 笔 灯 伞 钟 in order.

```text
Twelve recognizable everyday objects and travel images with realistic proportions, no people or written markings.
TOP ROW:
1. One contemporary bright red compact car in a dynamic front three-quarter view, dark wheels, no brand.
2. A little traditional wooden sailing boat with a bold rusty orange triangular sail on a few turquoise ripples.
3. A single elegant white crane in flight from left to right, full wide wings with black tips lifted high, red crown and outstretched long neck.
4. A small vintage green metal sewing machine with handwheel and golden needle stitching a little piece of ochre cloth, mechanical detail, no lettering.
MIDDLE ROW:
1. A charming arched red lacquered footbridge reflected in a thin band of calm teal water with one little reed clump by the bank.
2. A sliver of winding ochre country road from foreground into a distant green hill lined by sparse trees, all edges disperse into ivory.
3. A closed traditional double red wooden door with a pair of round gold handles and dark frame, front view.
4. An open book with blank cream leaves fanning slightly over a closed indigo-bound volume, golden ribbon bookmark. Absolutely no letters or writing.
BOTTOM ROW:
1. One traditional Chinese writing brush with a long brown bamboo handle and an expressive pointed dark ink-loaded bristle tip, diagonal, one droplet of ink.
2. A single lit vermilion Chinese silk lantern with curved ribs, warm gold glow and a simple gold tassel, no writing.
3. An open rich blue teal umbrella with curved wood handle facing upward on a slight tilt.
4. An antique ornate bronze Chinese temple bell with a round hanging loop on top, warm golden patina, recognizable bell profile. No characters, no writing.
Give each subject very generous paper margins, keep the pure 4 by 3 grid.
```

### Food

`public/art/food-0.webp` through `public/art/food-11.webp` cover 米 饭 肉 蛋 菜 瓜 桃 梨 糖 奶 油 盐 in order.

```text
Food vocabulary sheet, twelve distinct physical subjects, no humans. Traditional Chinese culinary illustration style. Each dish isolated with a small grounding shadow, nothing else around it, plain ivory ground.
TOP ROW:
1. A little open sack of coarse tan cloth full of loose uncooked long white rice grains, a little stream of separate grains spilling out at front.
2. A steaming mound of freshly cooked fluffy white rice in a round blue and white Chinese porcelain bowl.
3. A savory portion of glistening deep red-brown sliced roast pork with caramelized edges arranged on a small ivory plate.
4. Two simple intact brown chicken eggs with one broken egg showing a bright golden yolk in half a shell.
MIDDLE ROW:
1. A lush vivid green bunch of fresh Chinese bok choy with white juicy stalks, a bok choy and a smaller one next to it.
2. A juicy bright red watermelon wedge with black seeds and a ripe deep green striped watermelon half behind it.
3. A single beautiful pink peach with golden blush, natural cleft, and one dark green leaf.
4. A single ripe greenish yellow pear with a graceful curved brown stem and one leaf.
BOTTOM ROW:
1. Three bright little candies in twisting glossy wrappers of vivid vermilion, ochre and sky blue. No logos or writing.
2. A clear glass bottle of white milk with no label and a short glass of milk beside it.
3. A small transparent rounded vintage glass oil cruet with a handle, long spout and cork, filled with luminous golden cooking oil.
4. A tiny dark blue ceramic dish heaped with sparkling coarse white salt crystals, small bamboo scoop, a few scattered salt crystals.
No overlapping pictures or extras. Each spot centered within its square and fully visible.
```

## Extended watercolor cards

These 500 illustrations fill gaps in the learning path through character 651. The file numbers follow their source sheets in reading order. The [lookup](../src/graph.ts) keeps them independent of future changes to lesson order. Each picture cues one meaning or use. For example, the chess pieces for 战 suggest conflict and the alley for 死 illustrates the word 死路, a dead end. These images serve as memory aids. The historical structure of each character is a separate question.

The 25 plates below used the same four style references as the preceding set, in the same order. Each full prompt consists of the common text followed by the corresponding sheet instructions. ImageMagick split the plates into five columns and four rows along the local gaps between paintings. Each tile has a paper margin of about 6% based on the median background color along the edges. The 320 × 320 WebPs use quality 84, method 6 and stripped metadata.

For offline use the [static build](../scripts/site.mjs) groups up to 32 WebPs in each content-hashed pack. The browser verifies each pack and serves each picture at its original local URL. This reduces installation requests while preserving the full images offline.

### Common prompt

```text
Create a single LANDSCAPE 5:4 illustration plate for a Chinese visual dictionary, designed to be cut into twenty individual equal square spot illustrations. Use the four uploaded paintings ONLY for their beautiful saturated traditional Chinese brush watercolor style. Exactly FIVE columns across, FOUR rows down, 20 independent miniatures precisely aligned on an invisible 5 × 4 grid. Each miniature must be contained entirely within the middle 73% of its cell with generous empty ivory margins around ALL sides, including feet and shadows. Centers x=10%,30%,50%,70%,90% and y=12.5%,37.5%,62.5%,87.5%. Place every item separately with clear empty gutters. No borders, lines, frames or dividers. Uniform blank warm pale ivory rice paper background #fff9ef. No captions or lettering, no Chinese characters, numerals, logos, flags, watermarks or signatures.
Strong legible silhouettes with subtle dry-ink detail, luminous natural sunlight, lively wet edges, rich granulated vermilion, teal, ochre, indigo and jade watercolor pigment. Sophisticated editorial illustration, warm, realistic, family friendly, all people fully clothed with natural anatomy. No frightening or sexual content, weapons, blood or violence. No extra objects or connecting scenery. Do not copy the references. Paint exactly the following scenes from left to right, one independent painting for each numbered item:
```

### Plate 1 · 方 分 于 而 两 行 长 当 它 回 给 实 问 全 部 几 命 正 定 党

`public/art/path-001.webp` through `public/art/path-020.webp`.

```text
ROW 1:
1. A perfect square of vermilion paper lying flat, seen exactly from above
2. A bright navel orange split into two separate juicy halves
3. A round scarlet lighthouse at the tip of a rocky island
4. A red poppy blooming bravely through a patch of white snow
5. Exactly two matching porcelain teacups of blue and white
ROW 2:
1. A traveler in teal jacket and ochre trousers walking briskly in profile
2. Three stages of a green seedling growing taller from left to right
3. A friendly chef in white toque presenting a bowl of hot soup
4. A hand pointing toward one curious brown puppy sitting upright
5. A dark blue swallow returning to its small straw nest
ROW 3:
1. Hands passing a bright red apple to another open hand
2. A single heavy polished cube of solid grey granite
3. A puzzled adult in blue raising a hand, brows lifted
4. An entire uncut round sesame flatbread on a bamboo tray
5. A single golden pie wedge beside the matching round pie with a wedge missing
ROW 4:
1. An open palm holding a small handful of colorful marbles to count
2. A newly hatched fluffy yellow chick beside its cracked white eggshell
3. A perfectly upright red cylindrical post standing on a level stone base
4. A hand placing a single black go stone onto a small wooden Go board
5. A neutral blue ballot box with a hand depositing blank folded paper
```

### Plate 2 · 己 气 意 向 所 知 等 社 物 理 战 边 话 候 但 呢 本 声 如 呐

`public/art/path-021.webp` through `public/art/path-040.webp`.

```text
ROW 1:
1. A smiling woman pointing to herself in a turquoise shirt
2. A curved gust of soft blue wind lifting three golden leaves
3. A yellow light bulb glowing above an open blue notebook
4. A wooden arrow sign pointing along a winding mountain path
5. A tiny red roofed cottage tucked into a green valley
ROW 2:
1. A thoughtful scholar with round glasses lifting one finger in recognition
2. A traveler in yellow quietly waiting on a bench beside luggage
3. Small friendly group of neighbors next to a village community hall
4. A still life of a clay jug, fruit and a blue bowl
5. Two different colored interlocking jigsaw pieces fitting neatly together
ROW 3:
1. Opposing black and ivory chess knights facing each other on a small chessboard
2. Foamy blue sea meeting the curving edge of a golden beach
3. Two smiling adults in animated conversation in profile, one wearing orange
4. A woman in a green coat checking her wristwatch by a bus stop
5. A grey raincloud suddenly covering half a bright yellow sun
ROW 4:
1. An adult man tilting his head and holding out an open questioning palm
2. A little tree with a large tangled fan of exposed ochre roots
3. A small crimson barrel drum with blue vibrating sound waves
4. Two almost identical white cranes flying in parallel with the same pose
5. A happy young adult cupping both hands at their mouth to cheer
```

### Plate 3 · 使 之 打 叫 外 罢 法 做 身 重 化 革 才 间 反 已 四 最 真 业

`public/art/path-041.webp` through `public/art/path-060.webp`.

```text
ROW 1:
1. One red domino tipping over a short row of blue dominoes
2. A small golden medallion hanging from a jade necklace
3. A red table tennis paddle bouncing a white ping pong ball
4. A person calling out from an open upstairs window
5. An orange cat sitting outside a small fenced garden gate
ROW 2:
1. A raised open hand gesturing stop, palm outward in a blue sleeve
2. A bronze balance scale resting on a dark red law book
3. A potter shaping a wet clay vase on a spinning wheel
4. A fully clothed person in teal sportswear stretching both arms out sideways
5. A dark heavy iron kettlebell denting a plump red cushion
ROW 3:
1. A golden butterfly emerging from a green hanging chrysalis
2. A well-crafted stitched brown leather satchel with brass buckles
3. A violinist playing a lively melody in flowing blue clothes
4. One yellow bird perched in the gap between two upright blue posts
5. One orange arrow facing right above one blue arrow facing left
ROW 4:
1. An empty bowl with chopsticks resting across its rim and tiny rice crumbs
2. Exactly four scarlet cherries arranged in a clear two-by-two square
3. Three distant mountain peaks with the highest summit brightly lit with gold
4. A ripe pear with green leaf next to its ink sketch on paper
5. A neatly dressed office worker in navy holding a business case
```

### Plate 4 · 怎 志 听 吧 别 级 放 妈 无 先 干 因 新 量 文 阶 代 少 五 加

`public/art/path-061.webp` through `public/art/path-080.webp`.

```text
ROW 1:
1. A thoughtful woman trying to untangle a loop of orange yarn
2. A determined hiker reaching the top of a steep green mountain
3. A woman with short dark hair cupping one hand behind her ear
4. A friend smiling and beckoning to go on a walk
5. One bright red umbrella standing out beside a cluster of blue umbrellas
ROW 2:
1. Three staggered wooden podium steps getting higher, blank faces
2. An adult hand placing a blue teapot gently onto a tea tray
3. A smiling mother in jade holding a baby wrapped in a yellow blanket
4. An open bright blue treasure chest showing a completely empty interior
5. A runner in a red jersey crossing a finish ribbon ahead of others
ROW 3:
1. An adult gardener in overalls working hard with a small watering can
2. A raindrop causing concentric ripples in a still pool
3. A pair of immaculate new red sneakers peeking out of an open shoebox
4. A clear measuring jug half full of orange juice with simple tick marks
5. A calligraphy brush and black inkstone resting on a blank rolled scroll
ROW 4:
1. A mossy stone staircase climbing between red azaleas
2. A red relay baton being passed between two runners’ hands
3. An almost empty glass jar with three dry beans in the bottom
4. One open hand with exactly five distinct fingers spread wide
5. A little spoon of white sugar being added to a yellow cup
```

### Plate 5 · 解 制 政 军 度 活 各 住 比 员 第 常 关 体 建 太 次 争 原 再

`public/art/path-081.webp` through `public/art/path-100.webp`.

```text
ROW 1:
1. Two hands loosening a simple coral rope knot, ends coming free
2. A craftsperson sewing a blue fabric bag by hand
3. A dignified town hall with pale columns and a red tiled roof
4. A tidy row of olive green military dress caps without insignia
5. A semicircular blue protractor with plain tick marks and no digits
ROW 2:
1. A lively bright green tree frog springing from a lotus leaf
2. Three distinct little bowls each holding a single red cherry
3. A cozy yellow house with warmly lit windows and a smoking chimney
4. Two upright blue and orange pencils of different lengths side by side
5. A smiling member of a rowing crew in uniform holding an oar
ROW 3:
1. Three race medals in order gold silver bronze, unmarked satin ribbons
2. A neat stack of repeated calendar pages with simple tick marks
3. A hand pulling a glossy vermilion door almost shut
4. A gymnast in a full blue tracksuit balancing on one leg
5. A bricklayer in a yellow hard hat building a low red brick wall
ROW 4:
1. A blue porcelain teacup overflowing dramatically with tea
2. A small wooden turnstile with one traveler passing through
3. Two small sailing boats racing side by side toward a buoy
4. A turquoise mountain stream emerging between rocks at its source
5. A ball bouncing twice along a curved dotted path
```

### Plate 6 · 吃 变 应 题 条 西 光 思 由 快 利 表 东 总 您 合 立 百 提 被

`public/art/path-101.webp` through `public/art/path-120.webp`.

```text
ROW 1:
1. A smiling woman lifting noodles with chopsticks from a bowl to eat
2. A maple branch changing color from green at left to bright red at right
3. A young adult carefully buckling a seat belt across a blue jacket
4. A curious person pondering a colorful wooden puzzle cube
5. A long narrow strip of red silk loosely curling
ROW 2:
1. A deep red setting sun sinking behind violet mountains
2. Brilliant golden light rays shining through an open round window
3. Thoughtful scholar leaning his chin on his hand looking upward
4. A tiny gold stream flowing out of an upturned clay jug
5. A sprinting cheetah in full stride with loose trailing ink strokes
ROW 3:
1. A small green sprout growing from a stack of gold coins
2. An analog wristwatch with a brown leather strap and simple tick marks
3. A radiant sunrise over an azure sea with one silhouetted sailboat
4. A traditional wooden abacus with red and brown beads
5. A smiling adult in teal giving a small respectful bow of greeting
ROW 4:
1. Two open halves of a round carved jade pendant fitting together
2. An adult woman standing tall in a red jacket and dark trousers
3. A compact square array of tiny golden beads precisely ten rows of ten
4. A hand lifting a small woven basket by its handle
5. A fluffy red and blue patchwork quilt neatly folded on a pillow
One exception to the no numerals rule: replace the beads at row 4 column 3 with one beautifully painted vermilion and gold Arabic numeral “100” centered by itself. No other digits anywhere.
```

### Plate 7 · 跟 领 结 啊 决 完 平 教 队 论 许 科 其 亲 资 者 九 展 内 更

`public/art/path-121.webp` through `public/art/path-140.webp`.

```text
ROW 1:
1. A tiny duckling following a large mother duck along a grassy path
2. A hiking guide in orange leading walkers along a short path
3. A decorative traditional red Chinese knot with two long tassels
4. A surprised smiling adult in blue with raised eyebrows and open mouth
5. A hand firmly choosing a bright yellow pear from a group of apples
ROW 2:
1. The final small green puzzle piece being fitted in place
2. A small wooden boat floating on a perfectly calm flat lake
3. A smiling teacher holding an open picture book in front of a blank chalkboard
4. Three smiling teammates in matching plain teal jerseys holding a soccer ball
5. Two scholars in conversation leaning over a manuscript with no visible writing
ROW 3:
1. A friendly caretaker holding a garden gate open with a welcoming gesture
2. A classic indigo and brass laboratory microscope
3. A brown bird holding its own fallen feather in its beak
4. A grandmother in red and her grown granddaughter hugging warmly
5. A small cloth pouch filled with round gold coins
ROW 4:
1. A painter wearing a smock painting a blue landscape on a small easel
2. Exactly nine small bright round red apples precisely arranged three rows of three
3. A fully opened decorative folding fan painted with pink plum blossoms
4. A little yellow bird sitting inside a round nest
5. A spoon adding more rice to an already heaped ceramic bowl
```

### Plate 8 · 并 呀 哪 导 笑 性 白 系 造 斗 相 带 万 敌 指 界 共 接 直 便

`public/art/path-141.webp` through `public/art/path-160.webp`.

```text
ROW 1:
1. Two emerald streams joining into a single turquoise river
2. Smiling woman in a red coat beckoning with a welcoming wave
3. A hand hesitating between a green pear and a red apple
4. Hiking guide pointing the way for a companion carrying a backpack
5. A laughing woman in blue with eyes crinkled in delight
ROW 2:
1. A naturally curious kitten peeking out of a wicker basket
2. A snow-white egret with a golden beak against a deep teal wash
3. A tiny solar system with colorful planets orbiting the sun
4. A small wooden house under construction with exposed rafters
5. Two playful puppies tugging opposite ends of a colorful rope
ROW 3:
1. Two people facing each other exchanging friendly bows
2. A curled brown leather belt with a shiny brass buckle
3. An immense shimmering shoal of tiny golden fish in a swirling spiral
4. A black chess knight facing a white chess knight across a chessboard
5. A tiny red ladybug perched on an outstretched index finger
ROW 4:
1. A low stone wall separating two fields of different colors
2. Two friends sharing a bright yellow umbrella in the rain
3. Two open hands catching a falling orange ball
4. A perfectly straight road between two neat rows of cypress trees
5. An easy-carry lunch box with a handle and neatly fitted chopsticks
```

### Plate 9 · 公 往 农 记 线 位 认 每 研 世 将 任 孩 根 难 区 觉 群 运 办

`public/art/path-161.webp` through `public/art/path-180.webp`.

```text
ROW 1:
1. People strolling through the open gates of a leafy public park
2. A hiker walking toward a tiny hilltop pavilion along a curved path
3. A farmer planting neat rows of bright green seedlings
4. A hand with a pencil resting on a small open diary
5. A wooden spool trailing a long fine red thread
ROW 2:
1. One empty red seat between two occupied seats at a theater
2. A delighted traveler recognizing a waving friend across a platform
3. Three tiny flowerpots each holding a single yellow daisy
4. A researcher in a white coat looking through a microscope
5. Planet Earth in space with blue oceans and soft swirling white clouds
ROW 3:
1. A chick's beak just peeking out of a cracking egg
2. A friendly vendor offering a choice of three colorful fans
3. A cheerful young child in yellow overalls carrying a pinwheel
4. A small green plant lifted to reveal its network of tawny roots
5. A hiker climbing a long steep flight of rocky steps
ROW 4:
1. Small overhead town map with one neighborhood shaded golden yellow
2. A calm woman closing her eyes as a breeze lifts her scarf
3. A compact flock of fluffy white sheep huddled together
4. A small blue delivery truck carrying wooden crates of fruit
5. A clerk sorting folded papers into two tidy desk trays
```

### Plate 10 · 数 究 望 识 写 处 治 件 流 却 众 半 师 通 爱 或 拿 八 形 步

`public/art/path-181.webp` through `public/art/path-200.webp`.

```text
ROW 1:
1. A traditional wooden abacus with glossy red and brown beads
2. A magnifying glass revealing the delicate veins of a green leaf
3. A traveler shading her eyes while gazing toward distant blue peaks
4. A naturalist matching a butterfly to an illustration in a field guide
5. A fine calligraphy brush poised above a blank sheet beside an inkstone
ROW 2:
1. A single cozy cottage nestled in a sheltered green valley
2. A smiling doctor listening to a patient's heart with a stethoscope
3. One bright red winter coat hanging neatly on a wooden hanger
4. A lively blue stream flowing over smooth gray pebbles
5. A bright sun shining through an unexpected shower of raindrops
ROW 3:
1. A cheerful crowd of people in colorful coats viewed from above
2. Exactly half an orange showing its juicy cut face
3. A teacher holding up an illustrated book for two seated students
4. A little sailboat passing through a stone bridge arch
5. A parent warmly embracing a smiling child in a blue jacket
ROW 4:
1. A path splitting in two toward a little house and a mountain
2. A hand lifting a ripe peach from a wooden bowl
3. Exactly eight round red cherries arranged in two distinct rows of four
4. A red circle, a blue square and a yellow triangle cut from paper
5. A walking shoe taking a step across smooth stepping stones
```

### Plate 11 · 此 计 必 站 特 设 改 受 连 切 信 谁 强 该 术 且 找 远 算 六

`public/art/path-201.webp` through `public/art/path-220.webp`.

```text
ROW 1:
1. A finger pointing directly at one small blue patterned teacup
2. An unlettered garden plan with a tiny pond, paths and neatly arranged flowerbeds
3. A cyclist fastening a bright yellow helmet before a ride
4. A small train arriving at a station with a red roof
5. One vivid golden tulip standing tall among white tulips
ROW 2:
1. Two campers setting up a bright orange tent beneath a pine
2. A wide brush repainting a blue wooden stool bright green
3. A smiling graduate receiving a rolled diploma tied with a red ribbon
4. Two small wooden train carriages linked by a visible metal coupling
5. Two close friends smiling warmly with their arms around each other's shoulders
ROW 3:
1. A bird resting trustingly on a person's open palm
2. An inquisitive face peeking around the edge of a red door
3. A powerful ox pulling a heavy cart piled high with hay
4. A thoughtful shopper returning a stray shopping basket to the stack
5. Skilled hands shaping a tall clay vase on a potter's wheel
ROW 4:
1. A hand adding a golden pear to an already full fruit basket
2. Someone lifting the sofa cushion to look for a missing key
3. A tiny distant sailboat near the horizon beyond a broad blue bay
4. A shopkeeper using a small tabletop calculator beside stacks of coins
5. Exactly six speckled eggs in two rows of three in a small carton
```

### Plate 12 · 满 观 早 报 坐 热 期 济 似 告 够 跑 啦 管 料 感 爸 让 讲 与

`public/art/path-221.webp` through `public/art/path-240.webp`.

```text
ROW 1:
1. A porcelain bowl filled to the brim with little red berries
2. A birdwatcher in a green hat peering through black binoculars
3. A rooster crowing on a fence as the sun first rises
4. A field reporter holding a microphone beside a video camera
5. A relaxed person sitting upright on a bamboo chair
ROW 2:
1. Wisps of steam curling from a bright copper kettle
2. A series of moon phases from a slim crescent to a full moon
3. A volunteer offering a neatly folded blanket to a grateful neighbor
4. A fluffy little white lamb standing beside its very similar mother
5. One person leaning closer to tell a friend something in confidence
ROW 3:
1. Three empty bowls each with its own pair of chopsticks
2. A runner in an orange tracksuit jogging with a lively stride
3. A smiling traveler with a suitcase greeting family on the doorstep
4. A hollow green bamboo tube with a clearly visible circular opening
5. Small kitchen bowls of flour, sugar and eggs ready for baking
ROW 4:
1. A smiling person placing a hand over their heart with gratitude
2. A smiling father carrying a laughing child on his shoulders
3. A walker stepping aside on a narrow path to let a cyclist pass
4. A teacher explaining a globe to an attentive student
5. A matching blue and white teapot and teacup placed side by side
```

### Plate 13 · 组 统 河 越 爷 服 七 色 转 死 脸 块 确 空 务 取 场 海 极 质

`public/art/path-241.webp` through `public/art/path-260.webp`.

```text
ROW 1:
1. A small group of musicians playing violin, cello and flute together
2. Several colored strands being woven into one strong braid
3. A broad winding river with green banks viewed from above
4. A leaping athlete clearing a low red hurdle on a track
5. A silver-haired grandfather showing his grandchild how to fold a paper boat
ROW 2:
1. A neat stack of folded shirts in soft blue and ochre
2. Exactly seven golden stars arranged in a gentle arc
3. A wooden artist's palette with vivid dabs of rainbow paint
4. A red bicycle turning around a bend in a tree-lined lane
5. A quiet cobblestone alley ending at a solid ivy-covered wall
ROW 3:
1. Close portrait of a smiling person with rosy cheeks and short dark hair
2. A single clear blue ice cube melting in a tiny puddle
3. Someone nodding confidently with a warm smile and a thumbs-up
4. A wide open empty wicker picnic basket showing its bare interior
5. A neat briefcase holding folders and a pencil at a desk
ROW 4:
1. A hand receiving a small golden trophy with red ribbons
2. A green soccer field with white sidelines and two small goalposts
3. A deep blue sea with rolling waves and a white gull
4. A red thermometer beside a sparkling mound of ice and snow
5. A rough stone split open to reveal sparkling purple crystals
```

### Plate 14 · 紧 准 整 钱 倒 基 团 照 千 品 神 刚 怕 轻 土 劳 影 保 史 细

`public/art/path-261.webp` through `public/art/path-280.webp`.

```text
ROW 1:
1. A close-up of a thick scarlet rope pulled into a tight knot
2. A single precise red paint dot at the center of concentric blue rings
3. A neat row of folded colorful towels on a short wooden shelf
4. A little open red coin purse spilling shiny golden coins
5. An upside-down blue teacup balanced neatly on its saucer
ROW 2:
1. A tiny cedar cabin built on a wide sturdy stone foundation
2. A cheerful group of hikers posing together in bright outdoor clothing
3. A curved green desk lamp casting a warm circle of light
4. An immense flock of tiny golden birds swirling around a tall pine
5. An attractive display of colorful handmade ceramic bowls on a market counter
ROW 3:
1. A serene translucent mountain spirit emerging from curling turquoise clouds above a peak
2. A tiny yellow chick just hatched between two broken eggshell halves
3. A timid ginger kitten peeking nervously from behind a flowerpot
4. A single soft white feather drifting gently on a pale blue breeze
5. A little mound of rich brown earth with a green sprout
ROW 4:
1. A farmer in blue overalls carrying two heavy baskets on a shoulder pole
2. A bright red bicycle casting a long distinct purple shadow
3. A mother hen sheltering little chicks under her wings
4. An ancient terracotta horse beside an unrolled parchment and an antique bronze vessel
5. A slender needle threaded with a single fine curling red thread
```

### Plate 15 · 红 习 程 近 容 历 求 送 错 字 村 据 片 席 夜 较 响 类 验 离

`public/art/path-281.webp` through `public/art/path-300.webp`.

```text
ROW 1:
1. A vibrant scarlet peony with a few dark green leaves
2. A young adult pianist carefully practicing with both hands on a keyboard
3. A tiny backpacker following a long winding mountain path toward a distant village
4. Two fluffy sparrows perched very close together on a snowy twig
5. A roomy glass jar filled to the brim with colorful marbles
ROW 2:
1. An antique stone sundial in front of an old palace ruin
2. A sweet brown puppy offering a paw to ask for a treat
3. A smiling courier in a teal jacket handing over a wrapped parcel
4. A visibly mismatched pair of shoes, one red sneaker and one yellow boot
5. A calligraphy brush poised above a blank square of rice paper
ROW 3:
1. A small cluster of tiled village houses nestled between green rice fields
2. A magnifying lens revealing a clear muddy paw print beside a woodland path
3. One golden slice of soft bread leaning against a fresh loaf
4. A single woven bamboo seat cushion at a low wooden tea table
5. A crescent moon and bright stars above a rooftop in deep indigo twilight
ROW 4:
1. Two different-sized pears being weighed on opposite pans of a small balance
2. A shiny brass handbell ringing with delicate golden ripples
3. Two small baskets sorted by fruit type, apples in one and pears in the other
4. A botanist examining a tiny green leaf with a hand lens
5. Two small islands far apart in a stretch of turquoise water
```

### Plate 16 · 底 至 张 入 备 买 屋 深 器 收 名 规 咱 集 需 南 胜 布 病 具

`public/art/path-301.webp` through `public/art/path-320.webp`.

```text
ROW 1:
1. A single blue pebble resting at the bottom of a clear glass of water
2. A bright train arriving at a tiny sunlit station
3. A graceful white heron spreading its long wings wide
4. A little red fox stepping into a hollow tree trunk
5. An open green backpack with a rolled blanket and water bottle ready for packing
ROW 2:
1. A shopper offering coins to a fruit vendor for fresh oranges
2. A cozy white cottage with a red tiled roof and a small chimney
3. A long rope and wooden bucket descending into a deep stone well
4. An elegant glazed turquoise ceramic vessel with two curved handles
5. A gardener gathering ripe tomatoes into a woven basket
ROW 3:
1. An orange tabby cat wearing a blank golden name tag on its collar
2. A red traffic light beside pedestrians waiting at a striped crosswalk
3. Two smiling friends in bright coats pointing to themselves together
4. Colorful butterflies gathering around a single blooming sunflower
5. A drooping potted plant with dry soil beneath a small watering can
ROW 4:
1. A round compass with a red needle pointing straight down toward tropical palms
2. A smiling runner crossing the finish ribbon with arms raised
3. Three colorful bolts of patterned silk with soft cascading folds
4. A bundled adult with a red nose, tissues and a steaming mug
5. An open wooden toolbox holding a wrench and a bright yellow tape measure
```

### Plate 17 · 须 铁 织 装 厂 晚 北 及 况 院 传 友 技 房 哥 消 包 际 母 坚

`public/art/path-321.webp` through `public/art/path-340.webp`.

```text
ROW 1:
1. A cyclist carefully buckling a bright red helmet before riding
2. A dark iron horseshoe showing its distinctive nail holes
3. A small wooden loom with vivid blue and gold threads crossing
4. Hands arranging folded clothes inside a bright yellow suitcase
5. A modest brick factory with a sawtooth roof and tall chimney
ROW 2:
1. A glowing orange sun setting behind purple hills and a quiet lake
2. A compass needle pointing straight up toward snowy northern mountains
3. A tall giraffe stretching up to reach the highest green leaves
4. A traveler assessing a muddy puddle blocking the forest path
5. A stone courtyard enclosed by low walls with a flowering plum tree
ROW 3:
1. Two relay runners passing a bright blue baton
2. Two cheerful adult friends sitting together sharing a picnic lunch
3. A talented juggler keeping three colorful balls airborne
4. A narrow two-story townhouse with green shutters and a balcony
5. A taller brother in red teaching his younger sibling to fly a kite
ROW 4:
1. A translucent ice cube melting into a small puddle in sunlight
2. Hands wrapping a neat square parcel in patterned blue cloth
3. A clear horizon line where a blue sea meets peach-colored sky
4. A smiling mother reading a picture book to her little daughter
5. A sturdy pine growing upright from a rocky ledge in strong wind
```

### Plate 18 · 批 谈 何 市 黑 非 忙 赶 断 汽 族 睡 拉 委 速 低 精 兴 抗 害

`public/art/path-341.webp` through `public/art/path-360.webp`.

```text
ROW 1:
1. A single bakery tray holding a batch of identical golden buns
2. Two cheerful neighbors chatting across a low garden fence
3. A curious young adult pondering two closed gift boxes with palms raised
4. A colorful city skyline of tall buildings beside a river
5. A glossy jet-black cat with bright amber eyes
ROW 2:
1. A bold red prohibition circle and slash over a small blue bicycle
2. A busy waiter carefully balancing two trays of steaming teacups
3. A traveler hurrying toward a waiting bus with a rolling suitcase
4. A snapped brown twig separated into two jagged halves
5. White curls of steam rising from a bright yellow kettle
ROW 3:
1. An extended family of three generations gathered for a group portrait
2. A sleepy orange fox curled up with its tail over its nose
3. A child in overalls pulling a little red wagon by its handle
4. A homeowner entrusting a small potted plant to a smiling neighbor
5. A spotted cheetah sprinting across a short patch of bright golden grass
ROW 4:
1. A little wooden stool next to a tall dining chair
2. One golden droplet falling from a rose into a tiny glass vial
3. An eager student leaning forward to observe a bright butterfly
4. A tiny green sapling bending against a gust of strong wind
5. A small green caterpillar beside a leaf with neatly nibbled holes
```

### Plate 19 · 围 刻 派 答 衣 苦 击 交 支 娘 音 严 广 脚 压 句 急 坏 嘴 艺

`public/art/path-361.webp` through `public/art/path-380.webp`.

```text
ROW 1:
1. A neat circle of little white stones surrounding a single purple flower
2. A block of pale wood with a deeply carved leaf and curling wood shavings
3. A postmaster sending a messenger pigeon from an open hand
4. An eager student raising a hand to answer a teacher
5. A bright blue shirt and a striped sweater on wooden hangers
ROW 2:
1. A bumpy green bitter melon with a few thin slices beside it
2. A padded drumstick striking the center of a big red drum
3. Two narrow country roads crossing at right angles between green fields
4. A sturdy wooden prop supporting a branch laden with ripe plums
5. A smiling mother braiding her little daughter's hair beneath a willow
ROW 3:
1. A bamboo flute with flowing colorful ribbons of sound
2. A stern teacher wearing glasses with arms folded neatly across a navy jacket
3. A broad grassland stretching toward distant hills beneath a vast open sky
4. A striped sock on one foot sliding into a green sneaker
5. A thumb pressing a large red button down into a yellow base
ROW 4:
1. A speech bubble enclosing a short row of colorful blocks ending in a dot
2. An alarm clock ringing vigorously beside a sealed red envelope
3. A spoiled red apple with a single wrinkled brown patch
4. An orange goldfish opening its round mouth to catch a tiny floating flake
5. A painter’s wooden palette dotted with vivid pigments beside two brushes
```

### Plate 20 · 始 帝 破 单 调 专 持 增 随 帮 安 诉 穿 城 乎 士 联 式 阵 伟

`public/art/path-381.webp` through `public/art/path-400.webp`.

```text
ROW 1:
1. A runner in a blue tracksuit crouching at the starting line
2. A smiling ancient emperor in golden robes and a dangling bead crown
3. A pale blue ceramic vase broken into three large pieces
4. One solitary scarlet tulip in a narrow white vase
5. A young musician playing a bamboo flute with flowing teal sound waves
ROW 2:
1. A careful watchmaker in a work apron examining a golden watch through a loupe
2. Two hands firmly holding a bright red umbrella handle
3. Three neat piles of copper coins increasing in height from left to right
4. Yellow ducklings in single file following a white mother duck
5. Two neighbors in bright jackets carrying one heavy wooden box together
ROW 3:
1. A ginger kitten curled up asleep on a soft round turquoise cushion
2. A storyteller gesturing with open hands to a smiling listener in green
3. A woman in a blue sweater putting on a yellow raincoat
4. A bustling walled city of tiled rooftops behind an arched stone gate
5. A curious girl in a yellow sweater tilting her head with raised eyebrows
ROW 4:
1. An elderly scholar in flowing indigo robes carrying a stack of bound books
2. Two colorful wooden railway cars joined by a golden coupling
3. Two elegant teapots of different shapes with matching blue floral patterns
4. A flock of wild geese flying in a neat V formation
5. A magnificent old redwood towering over a tiny hiker at its base
```

### Plate 21 · 议 客 金 般 积 商 复 达 虫 约 参 亮 举 育 左 虽 鱼 毛 兵 则

`public/art/path-401.webp` through `public/art/path-420.webp`.

```text
ROW 1:
1. Three adults around a small round table sharing ideas with animated gestures
2. A smiling visitor at a front door holding a ribboned gift box
3. Lustrous golden ingots shining in an open wooden chest
4. Three different kinds of pears grouped by color on a plate
5. A squirrel adding an acorn to its growing pile of acorns
ROW 2:
1. A cheerful produce vendor weighing oranges for a customer
2. A repeating row of identical blue ceramic cups encircled by a curling orange arrow
3. A triumphant hiker finally reaching a snowy mountain summit
4. A bright red black-spotted ladybug perched on a curling green fern
5. Two people in different colored sleeves shaking hands in agreement
ROW 3:
1. A runner in a teal tracksuit joining two other joggers
2. A radiant full moon illuminating a small silhouette of pine branches
3. A student in a yellow sweater raising one hand at a school desk
4. A robin gently feeding tiny chirping chicks in a nest
5. A single blue wooden arrow sign pointing clearly to the viewer’s left
ROW 4:
1. A bright sunflower standing upright despite a gray rain cloud overhead
2. One orange goldfish with elegant flowing fins and a few bubbles
3. A fluffy longhaired white rabbit with tufts of soft fur
4. A friendly painted wooden toy soldier in a red coat with a small drum
5. A brass referee’s whistle on an orange cord next to a soccer ball
```

### Plate 22 · 忽 节 段 推 台 卖 易 落 钢 失 材 愿 靠 皮 岁 伙 证 父 朋 阳

`public/art/path-421.webp` through `public/art/path-440.webp`.

```text
ROW 1:
1. A ginger cat suddenly popping out of a blue gift box
2. A joyful red and gold lion dance costume beside festive paper lanterns
3. One short section of bamboo cut cleanly at both ends
4. A gardener in green overalls pushing a wheelbarrow filled with flowers
5. A raised wooden stage with red theater curtains pulled open
ROW 2:
1. A baker behind a stall exchanging a loaf of bread for coins
2. A toddler in blue overalls effortlessly fitting two large puzzle pieces together
3. An autumn maple leaf gently falling from a bare twig
4. A neat bundle of shiny blue-gray steel bars catching the light
5. A worried traveler checking empty pockets as a red scarf blows away
ROW 3:
1. A neat stack of sawn timber planks with visible golden wood grain
2. A girl in a purple sweater closing her eyes beneath a shooting star
3. A tired hiker in a blue jacket leaning comfortably against a tree trunk
4. A tangerine with its orange skin curling off in one long spiral
5. A little birthday cake topped with colorful candles on a blue plate
ROW 4:
1. Two cheerful hiking companions with matching backpacks crossing a small footbridge
2. A large magnifying glass revealing a crisp paw print in the sand
3. A smiling father in a teal sweater lifting his small child onto his shoulders
4. Two friends in yellow and green raincoats sharing one bright blue umbrella
5. A brilliant golden sun casting long rays over a sunflower field
```

### Plate 23 · 即 误 微 停 示 划 局 背 显 欢 夫 引 息 除 画 食 温 首 图 右

`public/art/path-441.webp` through `public/art/path-460.webp`.

```text
ROW 1:
1. A startled runner springing to his feet as an alarm clock rings
2. A person in cuffed trousers accidentally wearing two completely different shoes
3. A tiny red ant balancing on the very tip of a pencil
4. A bicycle stopped beneath a traffic light glowing bright red
5. A presenter holding up a large seashell for her audience to see
ROW 2:
1. A pencil and ruler on a rolled architectural sketch of a cottage
2. A tidy post office counter with letters and small wrapped parcels
3. Rear view of a traveler in a red jacket carrying a small blue backpack
4. A projector casting a clear image of mountains onto a white screen
5. A delighted girl in purple overalls jumping up with arms wide open
ROW 3:
1. A smiling adult husband in a blue suit holding a small wedding bouquet
2. A bright red horseshoe magnet attracting three small silver paper clips
3. A gardener in a straw hat resting on a shaded wooden bench
4. A large pink eraser removing a gray pencil smudge from white paper
5. A painter in a blue smock painting a tree on an easel
ROW 4:
1. A lunch tray with rice, vegetables and a bowl of soup
2. Two hands warming around a ceramic mug with a faint curl of steam
3. A gold medal with a red ribbon on the tallest step of a podium
4. A framed watercolor picture of a mountain lake with a red sailboat
5. A single orange wooden arrow sign pointing clearly to the viewer’s right
```

### Plate 24 · 号 续 层 呼 留 权 敢 密 旧 静 另 突 旁 掉 查 跳 护 久 纪 纸

`public/art/path-461.webp` through `public/art/path-480.webp`.

```text
ROW 1:
1. A green rotary telephone with a circular dial of ten empty finger holes
2. A winding golden path continuing over one green hill and beyond the next
3. A tall slice of cake showing distinct strawberry, vanilla and chocolate layers
4. A person in a wool scarf breathing out a visible puff of winter air
5. A faithful dog staying on the porch while its owner walks away
ROW 2:
1. A stately golden crown resting on a dark red velvet cushion
2. A brave little penguin taking its first leap into sparkling blue water
3. A dense grove of tightly packed green bamboo stalks and overlapping leaves
4. A worn brown book with yellowed pages and a faded ribbon bookmark
5. A perfectly still mountain reflected in the glassy water of a tranquil lake
ROW 3:
1. A bright orange mitten standing apart from two matching blue mittens
2. A bright yellow chick suddenly popping up through a cracked white eggshell
3. A little blue bicycle parked right beside a red mailbox
4. A ripe red apple falling from a green branch toward the grass
5. A scientist in a lab coat examining a leaf through a microscope
ROW 4:
1. An athlete in a yellow tracksuit leaping into a long jump sandpit
2. Two hands cupped like a shelter around a small green seedling
3. A weathered tree stump showing many concentric annual growth rings
4. A timeworn archive of rolled parchment scrolls tied with dark red cords
5. A white folded paper crane resting on a stack of colorful square paper
```

### Plate 25 · 美 助 修 喊 冲 存 医 渐 喜 球 姑 呵 激 令 冷 势 创 弟 念 沉

`public/art/path-481.webp` through `public/art/path-500.webp`.

```text
ROW 1:
1. A graceful peacock displaying a splendid fan of blue and emerald feathers
2. A friendly cyclist helping a neighbor lift a bicycle up one step
3. A mechanic in blue overalls tightening a bolt on a bicycle wheel
4. A hiker in an orange jacket calling across a valley with hands cupped around mouth
5. A pair of hands rinsing a red apple under a flowing faucet
ROW 2:
1. A hand dropping a golden coin into a pink piggy bank
2. A smiling female doctor in a white coat wearing a blue stethoscope
3. A row of leaves gradually changing from green through gold to red
4. A joyful person in a red sweater clapping as paper confetti falls
5. A black and white soccer ball resting on bright green grass
ROW 3:
1. A cheerful aunt in a golden coat reading a picture book with her niece
2. A smiling woman in a green blouse chuckling softly behind one hand
3. An enthusiastic coach cheering on a young runner in a red tracksuit
4. A trainer giving a hand signal to a seated attentive golden retriever
5. A shivering traveler in a thick winter coat and scarf under falling snow
ROW 4:
1. A powerful ocean wave curling into white foam against dark rocks
2. A potter in an apron shaping a new clay vase on a spinning wheel
3. A small boy in blue overalls beside his taller brother in matching clothes
4. An older woman in a lavender cardigan fondly holding an old family photograph
5. A smooth dark pebble sinking beneath the water surface with a trail of bubbles
```
