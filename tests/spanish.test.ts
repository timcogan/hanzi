import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { studyOrder } from '../src/data/commonIds'
import { spanishGloss } from '../src/data/spanish'
import glosses from '../src/data/spanish-glosses.json' with { type: 'json' }
import provenance from '../src/data/spanish-provenance.json' with { type: 'json' }
import sources from '../src/data/provenance.json' with { type: 'json' }
import { extra, han } from '../src/graph'

test('Spanish glosses cover exactly the characters without an existing Spanish label', () => {
  const needed = studyOrder.filter((id) => !han[id] && !extra[id] && id !== '铝')
  assert.deepEqual(Object.keys(glosses).sort(), needed.sort())
  for (const [id, value] of Object.entries(glosses)) {
    assert.match(id, /^\p{Script=Han}$/u)
    assert.match(value, /^[\p{Script=Latin}¡!() ,«»-]{1,48}$/u, id)
    assert.equal(value.trim().normalize('NFC'), value, id)
    assert.equal(spanishGloss(id), value, id)
  }
})

test('the lookup keeps course entries separate and describes phonetic loans in context', () => {
  for (const id of ['木', '子', '铝', '咖啡', 'constructor']) assert.equal(spanishGloss(id), undefined)
  assert.equal(spanishGloss('电'), undefined)
  assert.equal(extra['电'].meaning.es, 'electricidad')
  assert.equal(spanishGloss('氢'), 'hidrógeno')
  assert.equal(spanishGloss('咖'), 'sonido en «café»')
  assert.equal(spanishGloss('啡'), 'sonido en «café»')
})

test('the draft records its source credits and the digest of the Spanish labels', () => {
  const bytes = readFileSync(new URL('../src/data/spanish-glosses.json', import.meta.url))
  assert.equal(createHash('sha256').update(bytes).digest('hex'), provenance.sha256)
  assert.equal(Object.keys(glosses).length, provenance.count)
  assert.equal(provenance.review, 'draft')
  assert.equal(provenance.license, 'CC-BY-SA-4.0')
  for (const reference of provenance.sources) {
    const source = sources.sources.find(({ id }) => id === reference.id)
    assert.equal(source?.license, reference.license)
    assert.equal(source?.attribution, reference.attribution)
    if (reference.date) assert.equal(source?.date, reference.date)
  }
})
