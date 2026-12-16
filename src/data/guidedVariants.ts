// Small projection of characterFacts for the two guided characters whose
// traditional form differs. Keep the full dictionary out of the starter bundle.
export const guidedVariants = new Map([
  ['嗎', { strokes: 13, radical: '口' }],
  ['請', { strokes: 15, radical: '言' }],
])
export function componentShape(id: string, traditional: boolean) {
  if (!traditional) return id
  if (id === '讠') return '訁'
  if (id === '马') return '馬'
  return id
}
