import { useEffect, useRef, useState } from 'react'
import { Download, Upload, RotateCcw, Trash2, ArrowRight } from 'lucide-react'
import { Link, useApp } from './context'
import { downloadText } from './download'
import { ReadingGoal, formatCount, libraryUrl } from './readingGoal'
import { commonIds } from './data/commonIds'
import { Preferences } from './study'
import { characters, words, sentences, grammar } from './data'
import {
  hasBackup,
  exportProgress,
  importProgress,
  maxImportBytes,
  resetProgress,
  restoreProgress,
  eraseProgress,
  saveProgress,
  type Progress,
} from './engine'

function Storage() {
  const { t, p, set, local } = useApp()
  const [message, show] = useState('')
  const [reading, setReading] = useState(false)
  const latest = useRef(p)
  useEffect(() => {
    latest.current = p
  }, [p])
  function download() {
    const filename = 'hanzi-' + new Date().toISOString().slice(0, 10) + '.json'
    downloadText(filename, exportProgress(p), 'application/json')
  }
  function replace(action: () => Progress, erase = false) {
    const prompt = erase
      ? local(
          'Permanently delete Hanzi progress, settings and recovery copies in this browser? This cannot be undone. Downloaded files remain on your device.',
          '¿Eliminar definitivamente el progreso, los ajustes y las copias de recuperación de Hanzi en este navegador? No se puede deshacer. Se conservan los archivos que hayas descargado.',
        )
      : local(
          'Replace progress and settings on this device?',
          '¿Reemplazar el progreso y los ajustes en este dispositivo?',
        )
    if (!confirm(prompt)) return
    try {
      const next = action()
      if (!saveProgress(next)) throw new Error('Could not save progress')
      set(next)
      show(local('Local data updated.', 'Datos locales actualizados.'))
    } catch {
      show(
        local(
          'Could not replace data. Check the file, browser storage and other open tabs.',
          'No se pudieron sustituir los datos. Revisa el archivo, el almacenamiento y las demás pestañas abiertas.',
        ),
      )
    }
  }
  return (
    <section className="panel pad stack">
      <h2>{local('Your data', 'Tus datos')}</h2>
      <p>
        {local(
          'An import or reset keeps a recovery copy in this browser. Exports contain your study history in plain text. Keep them private.',
          'Al importar o reiniciar se guarda una copia de recuperación en este navegador. Las exportaciones contienen tu historial de estudio en texto sin cifrar. Guárdalas en privado.',
        )}
      </p>
      <div className="row wrap">
        <button className="btn secondary" onClick={download}>
          <Download size={17} />
          {local('Export progress', 'Exportar progreso')}
        </button>
        <label className="btn secondary upload">
          <Upload size={17} />
          {local('Import progress', 'Importar progreso')}
          <input
            type="file"
            accept=".json,application/json"
            disabled={reading}
            onChange={async (e) => {
              const input = e.currentTarget
              const file = input.files?.[0]
              input.value = ''
              if (!file) return
              if (file.size > maxImportBytes) {
                show(
                  local(
                    'Import files must be 8 MiB or smaller.',
                    'El archivo no puede superar los 8 MiB.',
                  ),
                )
                return
              }
              setReading(true)
              try {
                const json = await file.text()
                if (input.isConnected) replace(() => importProgress(json, latest.current))
              } catch {
                show(local('Unable to open file.', 'No se pudo abrir el archivo.'))
              } finally {
                setReading(false)
              }
            }}
          />
        </label>
      </div>
      <div className="between wrap">
        <button className="link" disabled={reading} onClick={() => replace(() => resetProgress(p))}>
          <Trash2 size={16} />
          {local('Reset all data', 'Restablecer datos')}
        </button>
        {hasBackup() && (
          <button className="link" disabled={reading} onClick={() => replace(restoreProgress)}>
            <RotateCcw size={16} />
            {local('Restore previous data', 'Restaurar datos anteriores')}
          </button>
        )}
      </div>
      <button className="link" disabled={reading} onClick={() => replace(eraseProgress, true)}>
        <Trash2 size={16} />
        {local('Erase progress and backups', 'Borrar progreso y copias')}
      </button>
      <span role="status">{message}</span>
      <Link className="link" to="/about">
        {t('about')} <ArrowRight size={17} />
      </Link>
    </section>
  )
}

export function SettingsPage() {
  const { t, s, change } = useApp()
  return (
    <div className="stack narrow">
      <h1>{t('settings')}</h1>
      <section className="panel pad stack preferences">
        <label>
          {t('language')}
          <select value={s.lang} onChange={(e) => change({ lang: e.target.value as typeof s.lang })}>
            <option value="en">English</option>
            <option value="es">Español</option>
          </select>
        </label>
        <label>
          {t('hanzi')}
          <select
            value={s.script}
            onChange={(e) => change({ script: e.target.value as typeof s.script })}
          >
            {(['simplified', 'traditional'] as const).map((v) => (
              <option value={v} key={v}>
                {t(v)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('theme')}
          <select value={s.theme} onChange={(e) => change({ theme: e.target.value as typeof s.theme })}>
            {(['system', 'light', 'dark'] as const).map((v) => (
              <option value={v} key={v}>
                {t(v)}
              </option>
            ))}
          </select>
        </label>
        <Preferences />
      </section>
      <ReadingGoal settings />
      <Storage />
    </div>
  )
}

export function About() {
  const { t, local, lang } = useApp()
  return (
    <div className="stack narrow">
      <h1>{t('about')}</h1>
      <a className="link" href="https://tim.cogan.dev">
        {t('credit')}
      </a>
      <div className="panel pad stack">
        <p>
          {local(
            'Free, open-source Mandarin practice with no accounts, ads or tracking. Your progress stays in this browser and microphone recordings never leave your device.',
            'Aprende mandarín gratis con código abierto, sin cuentas, anuncios ni rastreo. El progreso se guarda en este navegador y las grabaciones nunca salen de tu dispositivo.',
          )}
        </p>
        <p>
          {local(
            'The site downloads lessons and audio for offline use. The host can log your IP address and requested pages. External links open other sites. Keep exported progress files private.',
            'El sitio descarga lecciones y audios para usarlos sin conexión. El alojamiento puede registrar tu dirección IP y las páginas solicitadas. Los enlaces externos abren otros sitios. Guarda en privado los archivos de progreso exportados.',
          )}
        </p>
        <p>
          {local(
            'Lessons and Review prepare AI prompts on your device. Anyone with a shared link can see the character list. When a shortcut includes the message in its URL, the assistant receives it as soon as you open it. Other shortcuts copy the message for you to paste.',
            'Las lecciones y Repasar preparan los mensajes para la IA en tu dispositivo. Quien tenga el enlace podrá ver la lista de caracteres. Si el enlace incluye el mensaje en la URL, el asistente lo recibe al abrirlo. Los demás accesos copian el mensaje para que lo pegues.',
          )}
        </p>
        <h3>{local('Course and dictionary', 'Curso y diccionario')}</h3>
        <p>
          <Link to={libraryUrl}>
            {formatCount(commonIds.size, lang)} {t('common').toLowerCase()}
          </Link>{' '}
          · {characters.length} {local('guided lessons', 'lecciones guiadas')} · {words.length}{' '}
          {local('words', 'palabras')} · {sentences.length} {local('sentences', 'oraciones')} ·{' '}
          {grammar.length} {local('grammar patterns', 'estructuras gramaticales')}
        </p>
        <p>
          {local(
            'Course sentences and memory aids are original. Each character has a watercolor and an interactive example. Illustrations, study glosses, translations and synthetic speech await human review. Only the origin notes describe history. Dictionary tones can change in speech. Synthetic audio is labeled and may contain errors.',
            'Las frases y ayudas de memoria son originales del curso. Cada carácter tiene una acuarela y un ejemplo interactivo. Las ilustraciones, glosas, traducciones y voces sintéticas están pendientes de revisión humana. Solo las notas de origen describen la historia. Los tonos de diccionario pueden cambiar al hablar. El audio sintético está identificado y puede contener errores.',
          )}
        </p>
        <h3>{local('Sources and licenses', 'Fuentes y licencias')}</h3>
        <p>
          {local(
            'Adapted course materials and lesson illustrations',
            'Materiales adaptados del curso e ilustraciones de las lecciones',
          )}{' '}
          · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · Mandarin
          contributors, <a href="https://www.dong-chinese.com/wiki">Chinese Character Wiki</a>{' '}
          contributors, <a href="https://en.wiktionary.org">Wiktionary</a> contributors ·{' '}
          <a href="/provenance.json">{local('Source details', 'Fuentes detalladas')}</a>
        </p>
        <p>
          {local('Dictionary examples', 'Ejemplos de diccionario')} ·{' '}
          <a href="https://www.mdbg.net/chinese/dictionary?page=cc-cedict">CC-CEDICT</a>{' '}
          {local('contributors, published by MDBG', 'de la comunidad, publicado por MDBG')} ·{' '}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> ·{' '}
          {local(
            'Selected senses and reformatted pinyin.',
            'Selección de acepciones y adaptación del pinyin.',
          )}
        </p>
        <p>
          {t('common')} · Unicode Unihan 17.0 · © 2025 Unicode®, Inc. ·{' '}
          <a href="/UNICODE-LICENSE.txt">Unicode License v3</a>
        </p>
        <p>
          <a href="https://www.babelstone.co.uk/CJK/IDS.TXT">BabelStone IDS</a> · Andrew West (魏安) ·{' '}
          <a href="/character-facts-provenance.json">
            {local('Character structure', 'Estructura de los caracteres')}
          </a>
        </p>
        <p>
          <a href="/spanish-provenance.json">{local('Spanish glosses', 'Glosas en español')}</a> ·
          Mandarin contributors · CC BY-SA 4.0
        </p>
        <p>
          <a href="https://github.com/hugolpz/audio-cmn">Audio-CMN</a> (2015), Chen Wang, Yue Tan,
          Nicolas Vion, Hugo Pierre Lopez ·{' '}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> ·{' '}
          <a href="/audio/manifest.json">
            {local('Recording credits and licenses', 'Créditos y licencias de las grabaciones')}
          </a>
        </p>
        <p>
          {local('Synthetic speech', 'Voz sintética')} · Piper Chaowen, Nabu Casa Voice Datasets (CC0),
          Hi-Fi TTS (NVIDIA Corporation, Bakhturina et al., Cori Samuel) ·{' '}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> ·{' '}
          <a href="/audio/synthetic.json">{local('Voice credits', 'Créditos de voz')}</a>
        </p>
        <p>
          <a href="/LICENSE.txt">Hanzi · MIT</a> ·{' '}
          <a href="/notices.txt">{local('Libraries and fonts', 'Bibliotecas y fuentes')}</a> ·{' '}
          <a href="/assets.json">{local('Visual assets', 'Recursos visuales')}</a>
        </p>
      </div>
    </div>
  )
}
