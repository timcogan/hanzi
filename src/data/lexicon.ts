import type { Component, Part, Reading, Support, Tone, Word } from './types'

function reading(character: string, pinyin: string, tone: Tone, en: string, es: string): Reading {
  return { id: character + '-' + pinyin, character, pinyin, tone, meaning: { en, es } }
}

// The first reading per graph is the focus of its introductory lesson.
// See provenance.json for the source, adaptation and review status of each collection.
export const readings: Reading[] = [
  reading('木', 'mù', 4, 'tree, wood', 'árbol, madera'),
  reading('山', 'shān', 1, 'mountain', 'montaña'),
  reading('水', 'shuǐ', 3, 'water', 'agua'),
  reading('火', 'huǒ', 3, 'fire', 'fuego'),
  reading('日', 'rì', 4, 'sun, day', 'sol, día'),
  reading('月', 'yuè', 4, 'moon, month', 'luna, mes'),
  reading('口', 'kǒu', 3, 'mouth, opening', 'boca, abertura'),
  reading('人', 'rén', 2, 'person, people', 'persona, gente'),
  reading('林', 'lín', 2, 'grove, woods', 'arboleda, bosque'),
  reading('大', 'dà', 4, 'big', 'grande'),
  reading('大', 'dài', 4, 'as in 大夫 (doctor)', 'como en 大夫 (médico)'),
  reading('小', 'xiǎo', 3, 'small', 'pequeño'),
  reading('明', 'míng', 2, 'bright, clear', 'luminoso, claro'),
  reading('天', 'tiān', 1, 'sky, day', 'cielo, día'),
  reading('我', 'wǒ', 3, 'I, me', 'yo, me'),
  reading('你', 'nǐ', 3, 'you', 'tú, te'),
  reading('好', 'hǎo', 3, 'good, well', 'bueno, bien'),
  reading('好', 'hào', 4, 'to be fond of', 'tener afición por'),
  reading('吗', 'ma', 5, 'question particle', 'partícula interrogativa'),
  reading('是', 'shì', 4, 'to be', 'ser'),
  reading('有', 'yǒu', 3, 'to have, to exist', 'tener, haber'),
  reading('喝', 'hē', 1, 'to drink', 'beber'),
  reading('想', 'xiǎng', 3, 'to think, to want', 'pensar, querer'),
  reading('不', 'bù', 4, 'no, not', 'no'),
  reading('茶', 'chá', 2, 'tea', 'té'),
  reading('今', 'jīn', 1, 'now, present', 'ahora, presente'),
  reading('青', 'qīng', 1, 'blue or green', 'azul o verde'),
  reading('清', 'qīng', 1, 'clear, pure', 'claro, puro'),
  reading('晴', 'qíng', 2, 'sunny, clear skies', 'soleado, despejado'),
  reading('情', 'qíng', 2, 'feeling, emotion', 'sentimiento, emoción'),
  reading('请', 'qǐng', 3, 'please, to invite', 'por favor, invitar'),
  reading('睛', 'jīng', 1, 'eyeball', 'globo ocular'),
]

function component(id: string, en: string, es: string): Component {
  return { id, meaning: { en, es } }
}

// Roles belong to edges. For example, 日 is a graphic part in modern 明
// and a meaning cue in 晴. We do not infer roles from radical indexes.
export const components: Component[] = [
  component('木', 'tree', 'árbol'),
  component('日', 'sun', 'sol'),
  component('月', 'moon shape', 'forma de luna'),
  component('口', 'mouth', 'boca'),
  component('一', 'horizontal stroke', 'trazo horizontal'),
  component('大', 'big', 'grande'),
  component('亻', 'person (人)', 'persona (人)'),
  component('尔', 'ěr', 'ěr'),
  component('女', 'woman', 'mujer'),
  component('子', 'child', 'niño'),
  component('马', 'horse (mǎ)', 'caballo (mǎ)'),
  component('𤴓', 'lower part of 是', 'parte inferior de 是'),
  component('𠂇', 'top of 有', 'parte superior de 有'),
  component('曷', 'hé', 'hé'),
  component('相', 'xiāng', 'xiāng'),
  component('心', 'heart, mind', 'corazón, mente'),
  component('艹', 'grass, plants', 'hierba, plantas'),
  component('𠆢', 'person shape', 'forma de persona'),
  component('龶', 'top of 青', 'parte superior de 青'),
  component('朩', 'wood-like shape', 'forma parecida a 木'),
  component('青', 'blue or green (qīng)', 'azul o verde (qīng)'),
  component('氵', 'water (水)', 'agua (水)'),
  component('忄', 'heart (心)', 'corazón (心)'),
  component('讠', 'speech (言)', 'habla (言)'),
  component('目', 'eye', 'ojo'),
]

export function shapes(...ids: string[]): Part[] {
  return ids.map(id => ({ id, role: 'graphic' }))
}

export function cue(id: string, role: 'semantic' | 'phonetic'): Part {
  return { id, role }
}

// Extra characters support word lookups. They do not create lessons or review credit.
function entry(id: string, pinyin: string, en: string, es: string, traditional = id): Support {
  return { id, traditional, pinyin, meaning: { en, es } }
}

export const support: Support[] = [
  entry('头', 'tóu', 'head', 'cabeza', '頭'),
  entry('树', 'shù', 'tree', 'árbol', '樹'),
  entry('亮', 'liàng', 'bright', 'brillante'),
  entry('夫', 'fū', 'man, husband', 'hombre, esposo'),
  entry('气', 'qì', 'air', 'aire', '氣'),
  entry('草', 'cǎo', 'grass', 'hierba'),
  entry('心', 'xīn', 'heart, mind', 'corazón, mente'),
  entry('眼', 'yǎn', 'eye', 'ojo'),
  entry('这', 'zhè', 'this', 'esto', '這'),
  entry('很', 'hěn', 'very', 'muy'),
  entry('上', 'shàng', 'on, above', 'sobre, encima'),
  entry('一', 'yī', 'one', 'uno'),
  entry('几', 'jǐ', 'how many', 'cuántos', '幾'),
  entry('三', 'sān', 'three', 'tres'),
  entry('里', 'lǐ', 'inside', 'dentro', '裡'),
  entry('的', 'de', 'linking particle', 'partícula de enlace'),
]

function word(id: string, pinyin: string, en: string, es: string, traditional = id,
              formation: Word['formation'] = id.length === 1 ? 'simple' : 'compound'): Word {
  return { ...entry(id, pinyin, en, es, traditional), formation }
}

export const words: Word[] = [
  word('木头', 'mùtou', 'wood', 'madera', '木頭', 'other'),
  word('树木', 'shùmù', 'trees', 'árboles', '樹木'),
  word('山', 'shān', 'mountain', 'montaña'),
  word('山水', 'shānshuǐ', 'landscape', 'paisaje'),
  word('水', 'shuǐ', 'water', 'agua'),
  word('火', 'huǒ', 'fire', 'fuego'),
  word('火山', 'huǒshān', 'volcano', 'volcán'),
  word('日', 'rì', 'day of the month', 'día del mes'),
  word('日月', 'rìyuè', 'sun and moon', 'sol y luna'),
  word('月', 'yuè', 'month', 'mes'),
  word('月亮', 'yuèliang', 'moon', 'luna'),
  word('口', 'kǒu', 'mouthful, sip', 'bocado, sorbo'),
  word('人', 'rén', 'person', 'persona'),
  word('大人', 'dàren', 'adult', 'adulto'),
  word('树林', 'shùlín', 'woods, grove', 'bosque, arboleda', '樹林'),
  word('大', 'dà', 'big', 'grande'),
  word('大夫', 'dàifu', 'doctor', 'médico'),
  word('小', 'xiǎo', 'small', 'pequeño'),
  word('小山', 'xiǎoshān', 'hill', 'colina'),
  word('明天', 'míngtiān', 'tomorrow', 'mañana'),
  word('天', 'tiān', 'day, sky', 'día, cielo'),
  word('天气', 'tiānqì', 'weather', 'tiempo', '天氣'),
  word('我', 'wǒ', 'I, me', 'yo, me'),
  word('你', 'nǐ', 'you', 'tú, te'),
  word('好', 'hǎo', 'good, well', 'bueno, bien'),
  word('吗', 'ma', 'yes/no question particle', 'partícula de pregunta de sí o no', '嗎'),
  word('是', 'shì', 'to be', 'ser'),
  word('有', 'yǒu', 'to have, there is', 'tener, hay'),
  word('喝', 'hē', 'to drink', 'beber'),
  word('想', 'xiǎng', 'to want to', 'querer'),
  word('不', 'bù', 'not', 'no'),
  word('茶', 'chá', 'tea', 'té'),
  word('今天', 'jīntiān', 'today', 'hoy'),
  word('青草', 'qīngcǎo', 'green grass', 'hierba verde'),
  word('清', 'qīng', 'clear', 'claro'),
  word('清水', 'qīngshuǐ', 'clear water', 'agua limpia'),
  word('晴天', 'qíngtiān', 'sunny day', 'día soleado'),
  word('心情', 'xīnqíng', 'mood', 'estado de ánimo'),
  word('请', 'qǐng', 'please', 'por favor', '請'),
  word('眼睛', 'yǎnjing', 'eye', 'ojo'),
  word('这', 'zhè', 'this', 'esto', '這'),
  word('很', 'hěn', 'very, often unstressed', 'muy, a menudo sin énfasis'),
  word('上', 'shàng', 'on, on top of', 'sobre, encima de'),
  word('一', 'yī', 'one', 'uno'),
  word('几', 'jǐ', 'how many, what number', 'cuántos, qué número', '幾'),
  word('三', 'sān', 'three', 'tres'),
  word('这里', 'zhèlǐ', 'here', 'aquí', '這裡'),
  word('的', 'de', 'possessive marker', 'partícula de posesión'),
]
