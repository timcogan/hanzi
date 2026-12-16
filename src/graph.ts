import { characters, words, components, support, sentences, grammar } from './data'
import type { Character, Sentence } from './data/types'
import { positionOf } from './data/commonIds'
import { dictionaryLabels } from './data/dictionaryLabels'
import { skills, type Skill } from './engine'

function index<T extends { id: string }>(items: T[]) {
  return Object.assign(
    Object.create(null),
    Object.fromEntries(items.map((item) => [item.id, item])),
  ) as Record<string, T>
}
export const han = index(characters)
export const vocab = index(words)
export const parts = index(components)
// Component links need compact glosses and variants without loading all 3,500 rows.
export const extra = index([...support, ...dictionaryLabels])
export const lines = index(sentences)
export const rules = index(grammar)

export const textOf = (s: Sentence) => s.words.join('') + s.punctuation
// A standalone character may be ambiguous. Prefer a course sense or one unambiguous variant.
export function compactTraditional(id: string, variants: string[]) {
  return han[id]?.traditional ?? extra[id]?.traditional ?? (variants.length === 1 ? variants[0] : id)
}

export function traditional(text: string) {
  return (
    vocab[text]?.traditional ??
    Array.from(text, (c) => han[c]?.traditional ?? extra[c]?.traditional ?? c).join('')
  )
}
// Each sheet follows the illustration order in docs/ILLUSTRATIONS.md, independent of study order.
const artSheets = {
  nature: '木山水火日月',
  lesson: '我你好是不有吗人想喝茶请大小今天明口林青情清晴睛',
  dictionary: '一上说里子时出下看学家道头开心走高三二手草树力眼',
  component: '女马目言',
  link: '的了在这他们来个地著着就',
  everyday: '到和要么也去那得主会国过',
  actions: '为以可还生都没起能多年把',
  activity: '工发动对用中又作同民自样',
  ideas: '面成她义后经产十什进现只',
  life: '儿点种从甚些很然前见老事',
  animal: '龙虎牛羊猪猴蛇兔鸡狗鼠象',
  weather: '电雨雪风云雷星花叶果竹石',
  object: '车船飞机桥路门书笔灯伞钟',
  food: '米饭肉蛋菜瓜桃梨糖奶油盐',
}
const artByCharacter = new Map<string, string>()
for (const [sheet, ids] of Object.entries(artSheets)) {
  Array.from(ids).forEach((id, i) => artByCharacter.set(id, `/art/${sheet}-${i}.webp`))
}
// Keep the sheet order fixed even when the learning path is re-ranked.
const pathArt = [
  '方分于而两行长当它回给实问全部几命正定党',
  '己气意向所知等社物理战边话候但呢本声如呐',
  '使之打叫外罢法做身重化革才间反已四最真业',
  '怎志听吧别级放妈无先干因新量文阶代少五加',
  '解制政军度活各住比员第常关体建太次争原再',
  '吃变应题条西光思由快利表东总您合立百提被',
  '跟领结啊决完平教队论许科其亲资者九展内更',
  '并呀哪导笑性白系造斗相带万敌指界共接直便',
  '公往农记线位认每研世将任孩根难区觉群运办',
  '数究望识写处治件流却众半师通爱或拿八形步',
  '此计必站特设改受连切信谁强该术且找远算六',
  '满观早报坐热期济似告够跑啦管料感爸让讲与',
  '组统河越爷服七色转死脸块确空务取场海极质',
  '紧准整钱倒基团照千品神刚怕轻土劳影保史细',
  '红习程近容历求送错字村据片席夜较响类验离',
  '底至张入备买屋深器收名规咱集需南胜布病具',
  '须铁织装厂晚北及况院传友技房哥消包际母坚',
  '批谈何市黑非忙赶断汽族睡拉委速低精兴抗害',
  '围刻派答衣苦击交支娘音严广脚压句急坏嘴艺',
  '始帝破单调专持增随帮安诉穿城乎士联式阵伟',
  '议客金般积商复达虫约参亮举育左虽鱼毛兵则',
  '忽节段推台卖易落钢失材愿靠皮岁伙证父朋阳',
  '即误微停示划局背显欢夫引息除画食温首图右',
  '号续层呼留权敢密旧静另突旁掉查跳护久纪纸',
  '美助修喊冲存医渐喜球姑呵激令冷势创弟念沉',
].join('')
Array.from(pathArt).forEach((id, i) => {
  artByCharacter.set(id, '/art/path-' + String(i + 1).padStart(3, '0') + '.webp')
})
const cardArt = [
  '注顶略古评按律脑室搞乡唱府读简价板养县校烈沙惊章视采维血姐慢',
  '故怪省药角初继抓班仅排封础烧周座担央伤竟棉曾摇困枪终熟功态止',
  '源床仍尽懂弹充防试双哭窗吸例属翻叔祖挥缺游责模野乱杂适痛歌替',
  '换妇烟负黄奇瞭占岸标待依侵值课卫选嘛称乐庄武检握田益街考嫂巨',
  '演营爬暗未灭货春差固元顾普希含弄针降短斤构型架格供透射致富攻',
  '副忘践足司危泥既伸迫朝抬费永景哎印店减江洋宣劲某绝抱掌环配遍',
  '映素谢互洗察优余概桌鼓镜刀摸效怀奋味肯唯粮境矛盾楚王讨官杀逐',
  '摆筑仿燃冬追袋午列宝挂置状鞋顺假丰投矿独墙腿酒语遇哦浪策端园',
  '妹猛彻幸炼超碎案闹退佛判英闪努犯煤瞧男散湖鲜骨枝练企抽银朵馆',
  '露限吹挺脱季婶洞盖碗项召泪堆像姓折束沿率输否哈汉削测套哩毫鬼',
  '勇玩拍轮险巴耐预移硬震股临绿倍碰执守败染悄植铺户哲伍救镇丽胡',
  '编旗穷雄玻璃剥艰粉零肩挑混颗善戏钻均昨顿借偷舞施洲篇陆厚招范',
  '傅醒剩福默良躺警升夺休纤恶夏圆俩亿盘擦伯免弱征遭迅控鸟齐岛堂',
  '鼻灰忍爆毒威牲帽牙冒丝液灵宽训松居罪若骂炮粗膀圈孔贵扬献楼缩',
  '份纺途胸辆炉耳渡倾涂菌票壮械播拖职克帐挤秋肚括索麻谓插棵湿尾',
  '阿尖盆涌梁慌趣冰怒财咬避累辩曲逃饿磨承疑刺肥探糊赞香弯徒付腰',
  '扩愤暖吨阻介绍获柴藏隔缓奔秘叹偏窝净诗晨稳殖喂暴潮协迷登毕壁',
  '阴附纷浮阔井巧拼荣哼滚厉异麦谷惯寒丢宇泛肃载培录舒健婆搬禁寻',
  '补驼灌扑析刷促珠旅跃愈拔袖彩凝庭航援幕戴杆呆沟挖猿凡吓迎扫凭',
  '骑扎冻纯闻箱操仔讯绩踏颜抢序疯恨眉横宙卷氧凉梦距铜繁仗损瓶割',
  '摄摔豆昏疼绳悲订烂烦蓝巩软侧虑尺匆贴域躲赛役驶狠恰剧惟释薄兄',
  '拥杯俺授谋幅尊劝博仪网捧睁触腾夹抖匪揭稍腐稼闭胞脉浓骆刑贫监',
  '脏皱惜锅蒸礼私波炸绕违塑磁丈玉茫吐废怜恢挨悉淡喷敲尤忆灾蜜述',
  '恐啥隐残额甲污亩迟胆旋蹲伴乘掏缝刮椅串抵秒埋捉乏坡舍捕牺粒添',
  '允柜哇酸扔托狂措寄遗伏珍辉勤糟拾浑殊滴典猜漠障贡壳忿牵峡唇盛',
  '棒滑撞德歼宜哟笼斜敬暂骗蜂聪扭详辟貌亡峰归励秀焊寸唤脆绪销毁',
  '稻库贯祝爹渠坑辛蒙飘遵闲披胃婚逼趟扯垂娃狼塞锻嚷卵肤炕迹辈凳',
  '箭巾匠洁耗涨陷虚臂吵疗饱咳皇狱翅铃搭森脾雾漂拣尚牧振掩符趁番',
  '歇迈纲挡晓递舅肠浅瘦撤壤尘妙砍塘碑齿焦衡匹剂剑竞摘凶纱拱疲堵',
  '售盒康漆杨坦苹轰泡逗斯缘盟瞪享挣棚喘签嘿闷泼饼舱甜宿溉芦盼捏',
  '铅棍愉篮汇奴访版隶炭宫脖窑牌聚轨池词昆咐钓臭桶猎摊碍颤亏仇择',
  '苗锋智仰抄岗译岩岭届慰欠乌丛苍妻径厘奖荷悟陪凑辑纠柱叛捞株核',
  '瓷润锁漏撒厌扶估宗荡蚀骄捆裂傲幼拨鸣挽掀锐盯胳款屈歪晃秧恳眯',
  '偶寂综踩稿鲸朴吼欣扁莫嗓幻扣牢拢蚕掠猫腔裤跨傻溶滩榴蝗霜宅冶',
  '咽搜遮启抹码彼敏搁筋键漫厅吊舌拒旱钉驾袄琴欺蔽燕币丘拦审鸦浇',
  '赏愣摧撕犹涉晶蛙丫肝驴宪柔顽朗描隆稀嗡裳僚瞎橘延闯汤庙哀姨耕',
  '倡崇颇堤童跪碳辫胀胁孤荒勃哗洒栽晒拳嫁膜耀抑妥帘咧亭逢烛梅患',
  '填督截攀魔伐肺绑戚悬盗煮媳末岂庆抛弃帜侦诚眨俗哨租浸惨喉港窜',
  '醉刊肖炎盏桩锦踢墨贝柳萄啪塔惹葡紫筐罩颠辨甩伪妄吩返屁览姿阀',
  '眠晌冤厨渴粥频愁溜蝉鞭仓汗纹泉怨壶窄跌傍瓦扛扮坟衬虾洪秩脂谅',
  '袭魂裹乙卧倘筒矮膊昂栏砖疾痕揉餐膨夸肌饮纵拆斧沫趴胖涡崖兜欲',
  '龄丹勾甘朽戒拴钩袜铝袱裁御撑嘻譬纬拧购盲鸭淹渔搅筷催熊氏予呈',
  '饰诞哄蚁蚂恒兼娶梯兽淋逮溪殿蜡慧罐轴绘耸悔剪叠碧嗽蝇槽豫蹬叮',
  '圾皂垃肢沾垮尝缸胎窃艳脊慎酷霉膝潜雕冈饥吆灿拌泊巷勉闺胶症揪',
  '晰愧隙嫌馒踱豁瓣弓旦李饲贸耻砸债烤铸粪酱誉熄墩仙斥芒页亦驰邻',
  '妨押框畜袍爽婴笨硫寞豪蝶蝴嘱癌籍匀迁赤君枕枯倚宵宴扇崭渗凿蛛',
  '焰缚瞅蜘僵讶苏驻砂挫埃耽雀淘渣慨鉴蔬躁辽吁扰苇邮诊怖陌侮胧循',
  '塌缠瞒朦燥丑扒凸凹芽宏虏刹俘狭陡逝贼颂陵梢辅辐碱懒夕爪丙屿州',
  '吞汹贪竖哆竿浊蚊烫谊梳淀绷翘嗦遣黎艘邀乒乓华茂佩柄耍贱矩烁昼',
  '聊铲堪毯橡膛潭卡圣囱甸沥垄氛荔卸垒倦巢葫鹊赖锣寡嘲蹦乃讼驮旺',
  '忠昧拜恼绒络轿脯搀滋署竭磷覆霸尔亚劣驳纽枉顷咙郊衫奏罚捡徐盔',
  '粘猩奠谦搏煌窟谬嫩窿卜叭旬灶奉杰氓沸弥钞涤萝阐揍搂喇储雇锡剿',
  '誓赚辣毅融址坝吟伺陈坯拐乳肿询垫砌恍剖诸逻惭绸赔鹅堡羡蓬腹慕',
  '忧泌饶捣档悦陶匾搓惑税溅墓辞遥歉磕篷澡蟋蟀翼宁帆汞拟丧奈炒捂',
  '辱氨俯躬阅绣淌锄锈艇酬廓煎雌隧醋鞠轧册扳纳佳狮姻畔舰颁涛啸谎',
  '趋棋蜓疏熬蜻孵膏熔骡敷憾申奸寿汪枣侍闸茸畏毡狡津翁祥捷猾衙慈',
  '滔谨榜穗簇骤蠕讥孙乖庞荐柏捎哮晕舀逛衰烘崩寇敞谣跺蔼熏憋鹰瀑',
  '屹沃拘畅狐怯叙俱狸绢菩萤萨梗厢眶绵琢缕携滥镀摩糕簸杉茅咋疙泳',
  '屉徊捍毙钳浆啃徘舶厦嵌湾裕碌煞瘩粹漾磅劈撼薪缰缴镶丁凤叼羽杜',
  '尿欧郑弦姆绅珊挎砰蚓豺凄桨蚯铛偎凰痒淳惧惕祸葵硝鹃渺稚舔樟糙',
  '臣伶茎枢枚怔诡贺捐秤豹娱捶屠惩雹锤褂槛碟锹撩蝠蝙蹄噪篱霞嚼尸',
  '讽芯旷咕贩泣茧泵哑诬诵屎莹哺涕掷硅唬唾悠惋缀搔猬愕隘嗅锯腮榕',
  '嘀蕉蕴嘶鳄藤镰蹭疆矗丸邦吉伊舟抚岖秃狈坠拄郁呻帕卑帚拭鸥钥氢',
  '峦姜绚宰桑掐勘勒匙崎衔颈暑锌氮惶犀瞄鄙廉慷瘪谴薯檐蹋襟犬曰汛',
  '巡甫佃刨忱驱秆炊赴俄诱娇桦剔峭峨峻琐埠菇啄啤堰揩揣椒晾蛤啼掰',
  '筛窖裙缔槐睫蔑褐踪鲤蟆瞻蘑巍帅芝韧抡坊呜牡佑龟拇咒挟钙衍疫桔',
  '蚣恋浩捻掘菊笛偿衅鸽悼惦椭跛馋湃寓靴蓄蜈蜗蛾腥颖痰滨箫魄碾澎',
  '瓢霎坎吻吭姊茄厕肪泄驹玲咸皆钦饺籽诫垦屏梆砾蚪羔屑蛀犁躯馅鹿',
  '颊赌溃痹蔗酿撵蝌穆汁汰茁咖陋俭逊宾啡庸葬葱辜棺链翔缎蒜酵箩舆',
  '豌磊蹈沛愚稠黯匕刁乞川勺巳刃叉丐歹屯戈壬夭仁仆仑勿亢冗邓卉艾',
  '夯戊卢叽叩叨冉皿囚矢乍禾卯冯玄兰穴尼弗弘孕迂戎寺芋吏戌夷邪尧',
  '贞吕朱廷乔迄臼仲伦兆肋旨旭匈妆刘亥汝讳讹诀弛妃驯纫玖玛坛抠扼',
  '孝抒劫芙芜芹芥芬芳芭杠杖杏巫匣吾酉辰尬轩卤吴吱吠呕呛邑囤吮佐',
  '佣岔肛肘删彤灸庇吝庐闰兑灼沐沦沧沪沈沁宋祀诈罕忌妓妖妒矣玫卦',
  '坷拓坪坤拎拂拙拗茉昔苛苟苑苞苔枫杭矾殴斩歧卓肾贤昌迪咏咄帖罗',
  '凯账贬贮迭秉岳侠侥侄侣侨侈肴觅肮狞京疟疚卒庚券炬沽沮泞泻沼泽',
  '怡宠宛郎祈弧孟陕函妮迢叁绊绎契贰玷拷挠赵拽哉垢垛挪拯荆茬茵荤',
  '荧荫栈柑栋栅柿柠柬砚殃韭虐盹昭虹勋咪贻幽钝钠钧钮贷俏俐禹侯俊',
  '胚狰饵疮疤咨闽阁娄逆兹炫剃洼柒洽洛浏恃恬恤宦冠祠诲陨姥姚娜盈',
  '怠癸蚤绞骇耘耙泰秦匿埂袁捌挚捅耿聂恭莽莱莲莉晋莺桂栖桐栓栗贾',
  '酌殉逞唠蚌圃恩鸯唁唧唉唆贿赂赃钾笋赁倔殷胰脐脓卿鸵鸳馁凌衷郭',
  '斋疹紊唐羞烙浙涝浦浴涣涧涩悖悍悯窍诺诽冥谆祟娟恕娥骏琉琅捺焉',
  '赦掂掺聆菱菲萌萎萍菠乾萧彬婪梧梭曹酝酗硕奢聋颅彪曼晦趾鄂啰崔',
  '帷崛铐铭矫秸秽笙徙舵敛豚逸猖祭烹庶庵痊廊阎羚眷焕鸿涯淑淮淆渊',
  '淫淤涮涵悴寅窒谍谐祷谚谜尉隋堕隅婉绰绽琳琼斑揽彭壹募葛董蒋蒂',
  '韩棱椰焚椎棕榔惠粟棘酣酥雁雳雅棠睐鼎喳遏畴跋蜒喻喧赋赎赐甥氯',
  '筏筝皓皖粤奥逾禽腊腋腕鲁惫馈蛮敦斌痘痢痪竣遂滞湘渤渝渲惰窘禅',
  '禄谤屡媒絮媚婿缅缆缉骚瑟鹉瑞瑰瑙肆聘斟靶蒲蓉椿楷榄榆酪碘尴睹',
  '睦睬嗜暇畸跷跤蜕蜀幌锚锥锰颓筹魁腻腺鹏鲍雏馍馏禀痴靖韵誊滇滤',
  '漓溢溯溺粱窥寝裸嫉缤赘墟嘉赫撇暮摹蔓蔡熙蔚兢榨辖辗墅踊箕僧魅',
  '瘟彰弊煽潇漱寨寥谭肇褪谱翠撮撬擒撰鞍蕊樱橄醇霄嘹蝎幢镐镑稽篓',
  '僻鲫褒瘤瘫凛鲨澳潘澈澜澄憔懊憎翩褥鹤憨履缭擂擅蕾薛薇擎翰噩橱',
  '橙霍辙冀蹂螃鹦赠黔篡儒瘾瘸濒懈藉藐檬檀礁瞬瞳瞩曙螺嚎赡魏簧徽',
  '爵臊赢糠懦臀藕嚣鳍璧戳孽藻曝巅簿蟹靡癣羹鳖鬓馨鳞糯蠢霹躏髓赣',
  '囊瓤',
].join('')
Array.from(cardArt).forEach((id, i) => {
  artByCharacter.set(id, '/art/card-' + String(i + 1).padStart(4, '0') + '.webp')
})
export function art(id: string) {
  return artByCharacter.get(id)
}
export const url = (route: string, id: string) => '/' + route + '?id=' + encodeURIComponent(id)
export const pathPageSize = 30
export const pathPage = (id: string) => Math.ceil(positionOf(id) / pathPageSize)
export const pathUrl = (id: string) => '/?page=' + pathPage(id) + '#path'
export const lessonUrl = (id: string) => url('learn', id)
export const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/ü/g, 'v')
    .normalize('NFD')
    .replace(/u\u0308/g, 'v')
    .replace(/\p{M}|\s/gu, '')
export function search(c: Character, query: string, tone = '', strokes = '', role = '') {
  const normalized = norm(query)
  const match = c.readings.some(
    (r) =>
      (!tone || r.tone === Number(tone)) &&
      [
        c.id,
        c.traditional,
        c.radical,
        ...c.parts.map((p) => p.id),
        ...c.parts.flatMap((p) => Object.values(parts[p.id].meaning)),
        r.pinyin,
        norm(r.pinyin) + r.tone,
        ...Object.values(r.meaning),
      ].some((v) => norm(v).includes(normalized)),
  )
  return (
    match && (!strokes || c.strokes === Number(strokes)) && (!role || c.parts.some((p) => p.id === role))
  )
}

export function exercise(id: string, skill: Skill) {
  return { id, skill, key: 'exercise:' + skill + ':' + id, entity: skills[skill] }
}
export type Task = ReturnType<typeof exercise>

export function lessonTasks(c: Character) {
  return [
    exercise(c.id, 'recognition'),
    exercise(c.id, 'pronunciation'),
    exercise(c.id, 'tone'),
    exercise(c.words[0], 'vocabulary'),
    exercise(c.examples[0], 'construction'),
  ]
}

export function matches(line: Sentence, attempt: string[]) {
  const target = line.words.join(' ')
  const text = attempt.join(' ')
  return (
    text === target || (target.startsWith('我 今天 ') && text === target.replace('我 今天 ', '今天 我 '))
  )
}

export function mix(tokens: string[]) {
  const result = tokens.slice()
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  if (result.join(' ') === tokens.join(' ')) result.push(result.shift()!)
  return result
}
