// Copia della scritta in un'immagine (canvas), da usare come sfondo della lente.
// Ogni carattere va dove lo mette il browser nella pagina (spaziatura e crenatura comprese):
// la copia combacia con la scritta vera. Il colore conta poco: il filtro tiene solo la forma
// delle lettere e le ricolora (GlassLens.jsx).
export function createTextImage(element) {
  const box = element.getBoundingClientRect()
  const style = getComputedStyle(element)
  const ratio = window.devicePixelRatio || 1

  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.ceil(box.width * ratio))
  canvas.height = Math.max(1, Math.ceil(box.height * ratio))
  const context = canvas.getContext('2d')
  context.scale(ratio, ratio)
  context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  context.fillStyle = style.color

  // Linea di base: a metà riga c'è il carattere (ascendente + discendente), come nella pagina
  const size = parseFloat(style.fontSize)
  const metrics = context.measureText('M')
  const ascent = metrics.fontBoundingBoxAscent ?? size * 0.8
  const descent = metrics.fontBoundingBoxDescent ?? size * 0.2

  const range = document.createRange()
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    let index = 0
    for (const char of node.data) {
      range.setStart(node, index)
      range.setEnd(node, index + char.length)
      index += char.length
      if (!char.trim()) continue
      const rect = range.getBoundingClientRect()
      const baseline = rect.top - box.top + (rect.height - ascent - descent) / 2 + ascent
      context.fillText(char, rect.left - box.left, baseline)
    }
  }

  return { url: canvas.toDataURL('image/png'), width: box.width, height: box.height }
}
