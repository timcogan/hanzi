// Offline build step. Each row uses one sense of an attested CC-CEDICT entry.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import ids from '../src/data/common-ids.json' with { type: 'json' }
import rows from '../src/data/common-data.json' with { type: 'json' }
import translations from '../src/data/word-translations.json' with { type: 'json' }
import { toneOf } from '../src/data/pinyin'

// CC-CEDICT, published by MDBG on 2026-12-14T02:06:03Z, CC BY-SA 4.0.
const archive = process.argv[2]
assert(archive, 'Usage: tsx scripts/generate-context.ts cedict_1_0_ts_utf-8_mdbg.txt.gz')
const input = readFileSync(archive)
const sha256 = '1734cbc5052cd735adc3bc454df5461e4edac29c3de0e2d9817c34be649f4d61'
assert.equal(createHash('sha256').update(input).digest('hex'), sha256, 'Unexpected CC-CEDICT archive')
const lines = gunzipSync(input, { maxOutputLength: 32 * 1024 * 1024 })
  .toString('utf8')
  .split(/\r?\n/)
const characters = new Map(
  rows.map(([id, readings, , variants]) => [id, { readings: readings.split(' '), variants }]),
)
const rank = new Map(Array.from(ids, (id, i) => [id, i]))
const marks = ['āáǎàa', 'ēéěèe', 'īíǐìi', 'ōóǒòo', 'ūúǔùu', 'ǖǘǚǜü']

function marked(token: string) {
  const tone = Number(token.at(-1))
  const plain = token.slice(0, -1).toLowerCase().replace('u:', 'ü')
  const main = plain.search(/[ae]|ou/)
  const index = main < 0 ? plain.search(/[aeiouü](?![aeiouü])/) : main
  const mark = marks.find((row) => row[4] === plain[index])?.[tone - 1]
  if (!mark) return ''
  const result = plain.slice(0, index) + mark + plain.slice(index + 1)
  return toneOf(result) === tone ? result : ''
}

// Skip entries with register warnings and sensitive content even if a second sense looks neutral.
const exclude =
  /\b(?:cunnilingus|fellatio|lolita|nigg(?:er|a)s?|racial|archaic|obsolete|vulgar|taboo|offensive|derogatory|pejorative|obscene|profane|slang|dialect|dialectal|racist|slur|porn\w*|sexual\w*|sex|prostitut\w*|erotic\w*|genital\w*|rape|nude|penis|vagina|fuck\w*|shit\w*|bitch\w*|bastard|damn|asshole|piss\w*|tortur\w*|murder\w*|suicid\w*|massacre\w*|execution|kill\w*|death|dead|bomb\w*|gun\w*|weapon\w*|terroris\w*|warfare|war|military|army|drug\w*|narcotic\w*|opium|heroin|cocaine)\b/i
const gloss = /^(?:[a-zA-Z][a-zA-Zé ',\-]{0,46}[?!]?|[0-9]+-[0-9]+ [ap]m)$/
const sensitive =
  /\b(?:sacrifice oneself|virgin|brutal|arousal|clitoris|slut|sucker|enslave|armed|obscene|scum|stupid|idiot|bastard|whore|crude|insulted|pregnant|penile|anal|nipple|orgasm|intercourse|anilingus|bullshit|fool|defecate|adultery|erection|butt|rimming|rectal|sperm|warhead|missile|spearhead|cannon|sword|archer|pistol|rifle|ammo|assassin|grenade|carbine|yakuza|pussy|cock|thrust|islamophobe|vulva|anus|sexy|naked|vicious|slave|feces|slaughter\w*|die|hate|blood\w*|ass|bullet|dagger|explosi\w*|shell|assault|raid|attack|prison\w*|troops?|drunk|kidnap|punch|to hit|to beat|to strike|rebel\w*|to aim|to shoot|malignant|tumor|wound|coffin|hell|riot|fights?|demon|racism|cruel|rape|murder|phallus|barmaid)\b/i
const annotation =
  /^(?:see |same as |variant |old |also |abbr|surname |a surname|named after|classifier |used |prefix|suffix|particle |literally |euphemism |short for |alternative |Taiwan pr\.)|\b(?:sb|sth|fig|etc|esp|variant|abbreviation|transliteration)\b/i

function sense(senses: string, proper: boolean) {
  const options = senses.split(/[;/]/)
  for (const preferred of ['classmate', 'hobby', 'thank you', 'should']) {
    if (options.some((s) => s.trim() === preferred)) return preferred
  }
  for (const raw of options) {
    const text = raw
      .trim()
      .replace(
        /^\((?:bird species of China|loanword|idiom|onom\.|coll\.|zoology|botany|medicine|chemistry|physics|math|music|concept of|pronoun|adjective)\) /,
        '',
      )
      .replace(/ \(CL:.*$/, '')
      .replace(/ \([^)]+\)$/, '')
    if (gloss.test(text) && !annotation.test(text) && !sensitive.test(text)) return text
  }
  if (proper)
    return /^([A-Z][a-z]+(?:['-][A-Za-z]+)*(?: [A-Z][a-z]+(?:['-][A-Za-z]+)*){0,3})(?: \(|, )/.exec(
      senses,
    )?.[1]
}

// Prefer familiar combinations when the frequency of the individual glyphs alone is misleading.
const familiar = new Set(
  (
    '电脑 手机 电视 电影 咖啡 茶叶 朋友 学生 老师 学校 小学 你好 早上 再见 ' +
    '早饭 谢谢 我们 你们 他们 她们 大家 今天 昨天 明天 现在 时间 时候 上午 ' +
    '下午 晚上 天气 晴天 下雨 下雪 白天 天空 月亮 太阳 火山 大人 人口 树木 ' +
    '森林 水果 水平 眼睛 女儿 孩子 马车 说话 语言 看书 想念 喝水 吃饭 走路 ' +
    '道路 工作 已经 有时 一起 明白 知道 认识 需要 还有 没有 很多 一些 不是 ' +
    '什么 怎么 为什么 哪里 这里 那里 可以 应该 觉得 还是 中国 中文 汉字 名字 ' +
    '颜色 快乐 开心 高兴 帮助 同学 家人 好吃 妈妈 爸爸 哥哥 弟弟 姐姐 妹妹 ' +
    '城市 汽车 火车 飞机 银行 车站 公园 医院 医生 生日 音乐 读书 写字 纸张 ' +
    '运动 爱好 旅行 会议 起床 今年 人民 成功 同事 和平 个人 子女 去年 也许 ' +
    '希望 可能 国家 出口 小心 自己 目标 对面 用法 用途 星期 好像 上课 机场 ' +
    '意思 声音 候车 听见 做饭 但是 身体 变化 知识 生活 再次 公共 工厂 作业 ' +
    '准备 文化 幸福 学习 跑步 呢子 开始 生气 练习 是的 必须 外面 家庭 好看 ' +
    '开门 动物 亲人 发明 旁边 见面 关心 重要 表示 方向 总是 夏天 冬天 北方 ' +
    '西方 东方 南方 每天 考试 介绍 事情 许多 学院 交通 左边 右边 地图 方便 ' +
    '选择 信用 送给 香蕉 空气 休息 了解 散步 出发 出生 保护 考虑 办公室 咳嗽 ' +
    '情况 照片 可爱 帮忙 春天 在家 等待 世界 第一 方法 关门 现金 注意 照顾 ' +
    '微笑 地方 做事 房间 相同 参加 开车 死海 生命 未来 过来 图书 牛奶 面包 ' +
    '杯子 春节 认真 准时 经理 饮料 流行 日记 新年 欢迎 挑战 干净 回家 工具 ' +
    '故事 历史 常常 房子 上海 北京 花园 帽子 机会 举手 手表 越来越 累积 或者 ' +
    '舒服 空调 精神 简单 计划 常用 带来 结果 好处 解决 教室 图书馆 洗澡 错误 ' +
    '便宜 试验 电话 特别 牙齿 向前 冰箱 放假 长城 写信 放心 葡萄 苹果 新鲜 ' +
    '面条 奶奶 礼物 消毒 端午节 稻米 坚强 篮球 好久 严肃 居住 漂亮 安全 恭喜 ' +
    '奸商 矛盾 石头 生气勃勃 红色 以后 从来 晚饭 早餐 半年 风景 刀叉 勇敢 群体 ' +
    '爱心 要求 海边 能够 数学 收入 距离 课本 铅笔 周末 船票 学期 长度 张开 ' +
    '商品 意义 互相 足球 远方 亲切 客人 公司 部门 学会 测试 菜单 道理 拍马屁 ' +
    '其他 季节 信心 兴趣 恭敬 大脑 免费 安静 打扫 听说 晚安 眼镜 小时 完成 ' +
    '平安 起点 水杯 日出 结束 刀具 天使 笑话 象棋'
  ).split(' '),
)

// Stronger preferences handle polyphony, rare meanings and close ties.
const preferred = new Map(
  Object.entries({
    莉: '茉莉',
    舔: '舔舐',
    尼: '尼姑',
    砍: '砍树',
    番: '番茄',
    琴: '钢琴',
    扒: '扒开',
    棉: '棉花',
    乳: '乳牛',
    电: '电脑',
    有: '有时',
    起: '起床',
    家: '家庭',
    同: '同学',
    会: '会议',
    年: '今年',
    民: '人民',
    成: '成功',
    里: '这里',
    是: '是的',
    什: '什么',
    么: '什么',
    又: '又名',
    吧: '网吧',
    吗: '不是吗',
    头: '石头',
    了: '为了',
    手: '手机',
    为: '成为',
    职: '职业',
    爸: '爸爸',
    妈: '妈妈',
    朋: '朋友',
    脑: '电脑',
    肛: '棕肛凤鹛',
    屁: '拍马屁',
    弹: '弹力',
    枪: '加油枪',
    炮: '低音炮',
    勃: '生机勃勃',
    奸: '奸商',
    恭: '恭喜',
    鬼: '鬼脸',
    尿: '尿布',
    贱: '低贱',
    殉: '殉难',
    贞: '忠贞',
    兽: '野兽',
    坏: '坏处',
    咱: '咱俩',
    汉: '汉语',
    寡: '寡言',
    天: '天气',
    中: '中国',
    国: '国家',
    淫: '淫雨',
    蒂: '瓜蒂',
    牺: '牺牲打',
    死: '死海',
    呆: '发呆',
    御: '御寒',
    矛: '矛盾',
    牲: '牲畜',
    脯: '果脯',
    听: '听说',
    点: '点心',
    水: '水果',
    日: '日出',
    马: '马车',
  }),
)

// Prefer the words selected for illustrated lessons when the dictionary has a suitable sense.
for (const [id, [word]] of Object.entries(translations)) preferred.set(id, word)

type Row = [string, string, string, string, string]
const best = new Map<string, { row: Row; score: number }>()
for (const line of lines) {
  const match = /^(\p{Script=Han}{2,4}) (\p{Script=Han}{2,4}) \[([A-Za-z1-5: ]+)\] \/(.+)\/$/u.exec(line)
  if (!match) continue
  const [, traditional, simplified, numbered, senses] = match
  const word = [...simplified]
  const trad = [...traditional]
  const tokens = numbered.split(' ')
  if (word.length !== trad.length || word.length !== tokens.length || exclude.test(senses)) continue
  const proper = /[A-Z]/.test(numbered)
  const english = sense(senses, proper)
  if (!english || sensitive.test(english)) continue
  const syllables = tokens.map(marked)
  if (!syllables.every(Boolean)) continue
  for (const [i, id] of word.entries()) {
    const info = characters.get(id)
    if (!info) continue
    const primary = info.readings[0] === syllables[i]
    let score = primary ? 180 : info.readings.includes(syllables[i]) ? 50 : 0
    if (trad[i] === (info.variants[0] ?? id)) score += 20
    if (trad[i] !== id && !info.variants.includes(trad[i])) score -= 110
    if (familiar.has(simplified)) score += 95
    if (preferred.get(id) === simplified) score += 700
    if (proper) score -= 145
    if (i === 0) score += 10
    score -= (word.length - 2) * 65
    score -= english.length
    for (const [j, partner] of word.entries()) {
      if (i === j) continue
      score -= (rank.get(partner) ?? 5600) / 50
      if (partner === id) score -= 35
    }
    if (score <= (best.get(id)?.score ?? -Infinity)) continue
    best.set(id, { score, row: [id, simplified, traditional, syllables.join(' '), english] })
  }
}

const result = [...ids].filter((id) => best.has(id)).map((id) => JSON.stringify(best.get(id)!.row))
const missing = [...ids].filter((id) => !best.has(id)).join('')
const json = '[\n' + result.join(',\n') + '\n]\n'
writeFileSync('src/data/word-context.json', json)
console.log('Context entries', result.length, 'uncovered', missing)
console.log('Output SHA-256', createHash('sha256').update(json).digest('hex'))
