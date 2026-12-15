import { words } from './lexicon'
import type { Dialogue, Grammar, Passage, Sentence } from './types'

function pattern(id: string, enTitle: string, esTitle: string, en: string, es: string): Grammar {
  return { id, title: { en: enTitle, es: esTitle }, explanation: { en, es } }
}

export const grammar: Grammar[] = [
  pattern('identity', 'Identify with 是', 'Identificar con 是',
    'Place 是 between the thing you are pointing to and its name. In 这是木头, 这 means “this” and 木头 names the material. 是 stays the same with 我 or 你.',
    'Pon 是 entre lo que señalas y su nombre. En 这是木头, 这 significa «esto» y 木头 nombra el material. 是 no cambia con 我 ni con 你.'),
  pattern('description', 'Describe with 很', 'Describir con 很',
    'Try a noun followed by 很 and a quality, as in 山很大. You can leave out 是. An unstressed 很 often makes the description sound natural without adding much emphasis.',
    'Usa un sustantivo seguido de 很 y una cualidad, como en 山很大. Se prescinde de 是. Sin énfasis, 很 suele dar naturalidad a la frase sin intensificar mucho la cualidad.'),
  pattern('svo', 'Subject + verb + object', 'Sujeto + verbo + objeto',
    'Start with the person, then the action, then what the action affects. In 我喝水, 我 is the speaker, 喝 is the action and 水 is the drink. Swap 我 for 你 and 喝 stays the same.',
    'Empieza con la persona, sigue con la acción y termina con el objeto. En 我喝水, 我 es quien habla, 喝 es la acción y 水 es la bebida. Cambia 我 por 你 y 喝 sigue igual.'),
  pattern('date', 'Read the calendar', 'Leer el calendario',
    'Say the month before the day. 三月 is March and 一日 is the first day. Replace each number with 几 to ask the date. In conversation you often hear 号 in place of 日.',
    'Di el mes antes que el día. 三月 es marzo y 一日 es el primer día. Sustituye cada número por 几 para preguntar la fecha. Al hablar se suele usar 号 en lugar de 日.'),
  pattern('measure', 'Measure a sip with 口', 'Medir un sorbo con 口',
    'Put the measure between the number and the drink. 一口水 is one sip of water. Before the third tone in 口, 一 changes from yī to yì in speech.',
    'Coloca la medida entre el número y la bebida. 一口水 es un sorbo de agua. Al hablar, 一 pasa de yī a yì antes del tercer tono de 口.'),
  pattern('place', 'Say what is there', 'Decir qué hay',
    'Give the place first, then 有 and what you find there. 这里 means “here”. In 山上, 上 follows the noun to mean “on the mountain”.',
    'Empieza por el lugar, añade 有 y luego lo que hay allí. 这里 significa «aquí». En 山上, 上 va después del sustantivo para indicar «en la montaña».'),
  pattern('greeting', 'Greet with 你好', 'Saludar con 你好',
    'Use 你 followed by 好 to greet someone. Both carry third tones in the dictionary. In this pair the first becomes a rising tone, so you hear ní hǎo.',
    'Saluda con 你 seguido de 好. Ambos llevan tercer tono en el diccionario. En esta pareja, el primero pasa a tono ascendente y oyes ní hǎo.'),
  pattern('question', 'Ask with 吗', 'Preguntar con 吗',
    'To make a yes or no question, keep the statement in the same order and add a light ma at the end. 你有茶 becomes 你有茶吗？',
    'Para hacer una pregunta de sí o no, conserva el orden de la afirmación y añade un ma breve al final. 你有茶 pasa a ser 你有茶吗？'),
  pattern('have', 'Show possession with 有', 'Expresar posesión con 有',
    'Name the owner first, then put 有 before what they have. To say you have none, use 没有 (méiyǒu).',
    'Nombra primero a la persona y pon 有 delante de lo que tiene. Para decir que no tienes algo, usa 没有 (méiyǒu).'),
  pattern('want', 'Express a wish with 想', 'Expresar un deseo con 想',
    'Put 想 directly before an action to say you would like to do it. Add 想 to 我喝水 and you get 我想喝水.',
    'Pon 想 justo antes de una acción para decir que te gustaría hacerla. Añade 想 a 我喝水 y obtienes 我想喝水.'),
  pattern('negation', 'Negate with 不', 'Negar con 不',
    'Put 不 before the verb you want to negate. 不想喝 means “don’t want to drink”. Say bù before 想. Before a fourth tone, as in 不是, it rises to bú.',
    'Coloca 不 antes del verbo que quieres negar. 不想喝 significa «no querer beber». Di bù antes de 想. Ante un cuarto tono, como en 不是, sube a bú.'),
  pattern('time', 'Put time before the action', 'Situar el tiempo antes de la acción',
    'Put 今天 before the action. It can come before the subject or just after it. Changing 今天 to 明天 changes the day without changing the verb.',
    'Pon 今天 antes de la acción. Puede ir antes del sujeto o justo después. Cambiar 今天 por 明天 cambia el día sin modificar el verbo.'),
  pattern('omission', 'Leave the subject understood', 'Omitir el sujeto',
    'When the listener knows who is involved, you can start directly with the time or action. 明天喝茶吗？ can be a suggestion to have tea together tomorrow.',
    'Cuando se sabe de quién se habla, puedes empezar por el momento o la acción. 明天喝茶吗？ puede ser una propuesta para tomar té juntos mañana.'),
  pattern('please', 'Invite with 请', 'Invitar con 请',
    'Place 请 before an action to invite someone politely. 请喝茶 is a natural way to offer tea to a guest.',
    'Coloca 请 antes de una acción para invitar a alguien con cortesía. 请喝茶 sirve para ofrecer té a una visita.'),
  pattern('possessive', 'Link with 的', 'Unir con 的',
    'Put 的 between the owner and the noun. 你 becomes 你的, meaning “your”. The whole phrase 你的眼睛 is what the sentence describes.',
    'Coloca 的 entre la persona y el sustantivo. 你 pasa a ser 你的, que significa «tu» o «tus». La oración describe el grupo completo 你的眼睛.'),
]

const dictionary = new Map(words.map(word => [word.id, word]))

// Pinyin shows the dictionary tones of words. Specific notes explain changes in speech.
function example(
  id: string, segmented: string, en: string, es: string, grammar: string[],
  punctuation: Sentence['punctuation'] = '。',
): Sentence {
  const tokens = segmented.split(' ')
  const pinyin = tokens.map(token => dictionary.get(token)?.pinyin).join(' ')
  return { id, words: tokens, punctuation, pinyin, translation: { en, es }, grammar }
}

export const sentences: Sentence[] = [
  example('wood', '这 是 木头', 'This is wood.', 'Esto es madera.', ['identity']),
  example('trees', '这里 有 树木', 'There are trees here.', 'Aquí hay árboles.', ['place']),
  example('mountain', '山 很 大', 'The mountain is big.', 'La montaña es grande.', ['description']),
  example('water', '我 喝 水', 'I drink water.', 'Bebo agua.', ['svo']),
  example('fire', '火 很 大', 'The fire is big.', 'El fuego es intenso.', ['description']),
  example('volcano', '这 是 火山', 'This is a volcano.', 'Esto es un volcán.', ['identity']),
  example('date-question', '今天 是 几 月 几 日', 'What’s today’s date?', '¿Qué fecha es hoy?', ['date'], '？'),
  example('date', '今天 是 三 月 一 日', 'Today is March 1.', 'Hoy es primero de marzo.', ['date']),
  example('moon', '月亮 很 大', 'The moon is big.', 'La luna es grande.', ['description']),
  example('sip', '我 喝 一 口 水', 'I take a sip of water.', 'Tomo un sorbo de agua.', ['measure', 'svo']),
  example('anyone', '这里 有 人 吗', 'Is anyone here?', '¿Hay alguien aquí?', ['question', 'place'], '？'),
  example('grove', '山 上 有 树林', 'There are woods on the mountain.', 'Hay un bosque en la montaña.', ['place']),
  example('small-fire', '火 很 小', 'The flame is low.', 'La llama es pequeña.', ['description']),
  example('tomorrow', '明天 喝 茶 吗', 'Shall we have tea tomorrow?', '¿Tomamos té mañana?', ['omission', 'time', 'question'], '？'),
  example('weather', '今天 天气 很 好', 'The weather is nice today.', 'Hoy hace buen tiempo.', ['time', 'description']),
  example('hello', '你 好', 'Hello!', '¡Hola!', ['greeting'], '！'),
  example('how-are-you', '你 好 吗', 'How are you?', '¿Cómo estás?', ['question'], '？'),
  example('fine', '我 很 好', 'I’m fine.', 'Estoy bien.', ['description']),
  example('tea', '这 是 茶', 'This is tea.', 'Esto es té.', ['identity']),
  example('have-water', '我 有 水', 'I have water.', 'Tengo agua.', ['have']),
  example('offer', '你 想 喝 水 吗', 'Would you like some water?', '¿Quieres beber agua?', ['question', 'want'], '？'),
  example('want-water', '我 想 喝 水', 'I want to drink water.', 'Quiero beber agua.', ['want', 'svo']),
  example('decline', '我 不 想 喝 水', 'I don’t want to drink water.', 'No quiero beber agua.', ['negation', 'want']),
  example('want-tea', '我 想 喝 茶', 'I want to drink tea.', 'Quiero beber té.', ['want', 'svo']),
  example('today-tea', '我 今天 想 喝 茶', 'I want to drink tea today.', 'Hoy quiero beber té.', ['time', 'want']),
  example('grass', '山 上 有 青草', 'There’s green grass on the mountain.', 'Hay hierba verde en la montaña.', ['place']),
  example('clear', '水 很 清', 'The water is clear.', 'El agua está clara.', ['description']),
  example('sunny', '今天 是 晴天', 'It’s sunny today.', 'Hoy está soleado.', ['identity']),
  example('mood', '我 今天 心情 很 好', 'I’m in a good mood today.', 'Hoy estoy de buen humor.', ['time', 'description']),
  example('invitation', '请 喝 茶', 'Please have some tea.', 'Toma un poco de té, por favor.', ['please']),
  example('eyes', '你 的 眼睛 很 大', 'You have big eyes.', 'Tienes los ojos grandes.', ['possessive', 'description']),
  example('have-tea', '你 有 茶 吗', 'Do you have tea?', '¿Tienes té?', ['question', 'have'], '？'),
  example('yes-tea', '我 有 茶', 'I have tea.', 'Tengo té.', ['have']),
  example('doctor-question', '你 是 大夫 吗', 'Are you a doctor?', '¿Eres médico?', ['question', 'identity'], '？'),
  example('doctor', '我 是 大夫', 'I’m a doctor.', 'Soy médico.', ['identity']),
]

export const dialogues: Dialogue[] = [
  { id: 'introductions', title: { en: 'Meeting a doctor', es: 'Conocer a un médico' },
    sentences: ['hello', 'how-are-you', 'fine', 'doctor-question', 'doctor'] },
  { id: 'a-drink', title: { en: 'Tea or water?', es: '¿Té o agua?' },
    sentences: ['offer', 'want-tea', 'invitation'] },
]

export const passages: Passage[] = [
  { id: 'on-the-mountain', title: { en: 'On the mountain', es: 'En la montaña' },
    sentences: ['sunny', 'grove', 'grass', 'clear', 'mood'] },
]
