import type { Support } from './types'

// One teaching sense for selected dictionary cards. Keep these separate from
// the reproducible Unihan rows and the supporting characters in course words.
function label(id: string, pinyin: string, en: string, es: string, traditional = id): Support {
  return { id, traditional, pinyin, meaning: { en, es } }
}

export const dictionaryLabels = [
  label('女', 'nǚ', 'woman', 'mujer'),
  label('马', 'mǎ', 'horse', 'caballo', '馬'),
  label('目', 'mù', 'eye', 'ojo'),
  label('言', 'yán', 'speech', 'habla'),
  label('尔', 'ěr', 'you', 'tú', '爾'),
  label('相', 'xiāng', 'mutual', 'mutuo'),
  label('了', 'le', 'completion particle', 'partícula de acción completada'),
  label('在', 'zài', 'to be at', 'estar en'),
  label('他', 'tā', 'he', 'él'),
  label('们', 'men', 'plural suffix', 'sufijo de plural', '們'),
  label('来', 'lái', 'to come', 'venir', '來'),
  label('个', 'gè', 'general classifier', 'clasificador general', '個'),
  label('地', 'de', 'adverbial marker', 'marca adverbial'),
  label('著', 'zhù', 'evident', 'evidente'),
  label('着', 'zhe', 'ongoing action', 'acción en curso', '著'),
  label('就', 'jiù', 'just', 'justamente'),
  label('到', 'dào', 'to arrive', 'llegar'),
  label('说', 'shuō', 'to speak', 'hablar', '說'),
  label('和', 'hé', 'harmony', 'armonía'),
  label('要', 'yào', 'necessary', 'necesario'),
  label('么', 'me', 'as in 什么 (what)', 'como en 什么 (qué)', '麼'),
  label('子', 'zǐ', 'child', 'niño'),
  label('也', 'yě', 'also', 'también'),
  label('去', 'qù', 'to go', 'ir'),
  label('那', 'nà', 'that', 'ese'),
  label('得', 'dé', 'to obtain', 'obtener'),
  label('主', 'zhǔ', 'host', 'anfitrión'),
  label('会', 'huì', 'meeting', 'reunión', '會'),
  label('时', 'shí', 'time', 'tiempo', '時'),
  label('出', 'chū', 'to go out', 'salir'),
  label('下', 'xià', 'below', 'abajo'),
  label('看', 'kàn', 'to look', 'mirar'),
  label('学', 'xué', 'to study', 'estudiar', '學'),
  label('家', 'jiā', 'home', 'hogar'),
  label('道', 'dào', 'road', 'camino'),
  label('开', 'kāi', 'to open', 'abrir', '開'),
  label('走', 'zǒu', 'to walk', 'caminar'),
  label('高', 'gāo', 'tall', 'alto'),
  label('二', 'èr', 'two', 'dos'),
  label('手', 'shǒu', 'hand', 'mano'),
  label('力', 'lì', 'strength', 'fuerza'),
]
