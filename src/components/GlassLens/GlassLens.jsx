import { useEffect, useId, useRef, useState } from 'react'
import { createLensImages, IMAGE_RATIO } from './lensMap.js'
import { createTextImage } from './textImage.js'
import './GlassLens.css'

// Raggio della palla rispetto alla dimensione del testo (0.9 → diametro di 1,8 volte il font)
const LENS_SIZE = 0.9
// Frange colorate, stessa scala di aberrationIntensity di liquid-glass-react: il verde si
// sposta del 5% in più del rosso per ogni punto, il blu del 10%. 0 = niente frange.
const ABERRATION = 5
// Bordo irregolare: quanto si deforma la palla (rispetto al raggio)
const WOBBLE = 0.6
// Il bordo ondeggia anche a mouse fermo: la deformazione gira su un ciclo di WOBBLE_LOOP
// millisecondi, ampio WOBBLE_DRIFT (rispetto al raggio). Spostando la palla cambia ancora.
const WOBBLE_LOOP = 5000
const WOBBLE_DRIFT = 0.4
// Quanto in fretta la palla raggiunge il mouse e compare/scompare (0–1 per fotogramma)
const FOLLOW = 0.22
const FADE = 0.14
// Sui dispositivi senza mouse la palla passa da sola sopra la scritta una volta, appena la
// pagina si apre: SWEEP_DELAY ms dopo (il tempo che la scritta compaia), in SWEEP_DURATION ms
const SWEEP_DELAY = 900
const SWEEP_DURATION = 2200

const CHANNELS = [
  { name: 'r', shift: 0, matrix: '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0' },
  { name: 'g', shift: 0.05, matrix: '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0' },
  { name: 'b', shift: 0.1, matrix: '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0' },
]

// Maschere, moltiplicate per quanto è visibile la palla: dal grigio (contorno, immagine rim)
// o dalla trasparenza (riflesso, immagine shine; palla, dalla mappa: dentro si vede, fuori no)
const maskFromGrey = (strength) => `0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${strength} 0 0 0 0`
const maskFromAlpha = (strength) => `0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${strength} 0`

// Contorno: il filtro ammorbidisce di EDGE_SOFTNESS pixel il bordo della palla deformata
// (sull'orlo l'opacità scende da 1 dentro a 0 fuori) e tiene solo la fascia attorno a metà
// discesa (CONTOUR_TABLE, picco a 0.5): una linea sottile, liscia, esattamente sul bordo.
// Più morbido = linea più liscia ma meno nitida.
const EDGE_SOFTNESS = 2.5
const CONTOUR_TABLE = '0 0 0 0 0.5 1 0.5 0 0 0 0'

// Metà del lato della lente: palla con riflesso, deformazione del bordo e ondeggiamento
const lensHalf = (radius) => Math.ceil(radius * (IMAGE_RATIO + WOBBLE + WOBBLE_DRIFT))

// Palla di vetro che segue il mouse quando passa sopra il testo: le lettere sotto si
// ingrandiscono e si piegano, il bordo è irregolare, ondeggia e si vede (contorno sottile e
// riflesso di luce). Solo distorsione, nessuna sfocatura. Filtro SVG, nessuna libreria.
//
// La palla è una "lente": un quadrato che si sposta sopra la scritta, col filtro solo sulla
// lente. Il filtro mostra soltanto la palla (contorno e riflesso compresi): attorno, nel resto
// del quadrato, è trasparente e si vede la scritta vera. Dentro la lente il testo è una sua
// immagine di sfondo (textImage.js), non una copia in HTML. Due accorgimenti per Safari, e
// quindi per ogni browser su iPhone:
// - la lente non ha elementi dentro: Safari allarga l'area del filtro fino a comprendere
//   tutto quello che contiene (anche ciò che è nascosto), quindi una copia del testo, larga
//   quanto la scritta, gli faceva disegnare la palla stirata, spostata e tagliata dal quadrato;
// - nessun passaggio del filtro ha riquadri (x/y/width/height): Safari li misura
//   dall'angolo della pagina invece che dall'elemento e tagliano la palla.
//
// Senza mouse (cellulare, tablet) il tocco non la muove: all'apertura la palla passa da sola
// sopra la scritta.
export default function GlassLens({ children }) {
  const baseId = useId()
  const stageRef = useRef(null)
  const textRef = useRef(null)
  const glassRef = useRef(null)
  const filterRef = useRef(null)
  const lensRef = useRef(null)
  const motion = useRef({ x: 0, y: 0, targetX: 0, targetY: 0, strength: 0, target: 0, frame: 0 })
  const sweep = useRef({ timer: 0, frame: 0 })
  const [lens, setLens] = useState(null)
  const [textImage, setTextImage] = useState(null)
  const ready = lens !== null

  // Il raggio e l'immagine del testo seguono la dimensione della scritta, che cambia con la
  // larghezza della finestra
  useEffect(() => {
    const text = textRef.current
    const observer = new ResizeObserver(() => {
      setTextImage(createTextImage(text))
      const radius = Math.round(parseFloat(getComputedStyle(text).fontSize) * LENS_SIZE)
      setLens((current) => {
        if (current?.radius === radius) return current
        const half = lensHalf(radius)
        // Chrome costruisce il filtro una volta sola: id nuovo a ogni immagine nuova
        return { radius, half, id: `${baseId}-${radius}`, ...createLensImages(radius, half) }
      })
    })
    observer.observe(text)
    return () => observer.disconnect()
  }, [baseId])

  useEffect(() => {
    lensRef.current = lens
    // Lente nuova (la scritta ha cambiato misura): si ridisegna subito nella posizione attuale
    if (lens && motion.current.strength > 0) apply(performance.now())
  }, [lens])

  useEffect(() => () => cancelAnimationFrame(motion.current.frame), [])

  // Passaggio automatico, solo se il dispositivo non ha un puntatore che "passa sopra".
  // Lo dice il browser con la media query (hover: none): vale per cellulari e tablet, ma non
  // per un tablet con mouse o trackpad, dove la palla segue il cursore come sul computer.
  // Niente passaggio se nel sistema è attivo "riduci movimento".
  // Parte quando la palla è pronta e non si ferma se poi la palla si rigenera (la scritta
  // cambia misura): la posizione si ricalcola a ogni fotogramma.
  useEffect(() => {
    if (!ready || sweep.current.done) return
    if (!window.matchMedia('(hover: none)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const current = sweep.current
    current.timer = setTimeout(() => {
      current.done = true
      const start = performance.now()
      const step = (now) => {
        const [left, right, y] = textLine()
        const progress = Math.max(0, Math.min(1, (now - start) / SWEEP_DURATION))
        const eased = progress < 0.5 ? 2 * progress * progress : 1 - (-2 * progress + 2) ** 2 / 2
        moveTo(left + (right - left) * eased, y, progress < 0.85 ? 1 : 0)
        current.frame = progress < 1 ? requestAnimationFrame(step) : 0
      }
      current.frame = requestAnimationFrame(step)
    }, SWEEP_DELAY)

    return stopSweep
  }, [ready])

  function stopSweep() {
    const current = sweep.current
    clearTimeout(current.timer)
    if (current.frame) {
      cancelAnimationFrame(current.frame)
      current.frame = 0
      motion.current.target = 0
    }
  }

  // Aggiorna lente e filtro direttamente, senza ridisegnare il componente a ogni fotogramma
  function apply(time) {
    const m = motion.current
    const glass = glassRef.current
    const filter = filterRef.current
    if (!lensRef.current || !glass || !filter) return

    // A palla spenta la lente non si disegna: il testo resta identico all'originale
    const visible = m.strength > 0.001
    glass.style.visibility = visible ? 'visible' : 'hidden'
    if (!visible) return

    const { radius, half, scale } = lensRef.current
    const node = (name) => filter.querySelector(`[data-node="${name}"]`)

    // Lente a pixel interi, immagine del testo esattamente sopra l'originale
    const left = Math.round(m.x - half)
    const top = Math.round(m.y - half)
    const [textX, textY] = textOrigin()
    glass.style.transform = `translate(${left}px, ${top}px)`
    glass.style.backgroundPosition = `${textX - left}px ${textY - top}px`

    // Il rumore che deforma il bordo scorre su un cerchio: la forma cambia di continuo,
    // senza scatti
    const turn = ((time % WOBBLE_LOOP) / WOBBLE_LOOP) * 2 * Math.PI
    node('noise').setAttribute('dx', -Math.cos(turn) * radius * WOBBLE_DRIFT)
    node('noise').setAttribute('dy', -Math.sin(turn) * radius * WOBBLE_DRIFT)

    CHANNELS.forEach(({ name, shift }) =>
      node(`${name}-moved`).setAttribute('scale', m.strength * scale * (1 + shift * ABERRATION)),
    )
    node('ball').setAttribute('values', maskFromAlpha(m.strength))
    node('edge').setAttribute('values', maskFromGrey(m.strength))
    node('shine').setAttribute('values', maskFromAlpha(m.strength))
  }

  function tick(time) {
    const m = motion.current
    m.x += (m.targetX - m.x) * FOLLOW
    m.y += (m.targetY - m.y) * FOLLOW
    m.strength += (m.target - m.strength) * FADE
    // La palla ondeggia finché è visibile; ci si ferma solo quando è sparita
    const gone = m.target === 0 && m.strength < 0.002
    if (gone) m.strength = 0
    apply(time)
    m.frame = gone ? 0 : requestAnimationFrame(tick)
  }

  // Porta la palla in un punto (coordinate dentro il riquadro); target: 1 compare, 0 sparisce
  function moveTo(x, y, target) {
    if (!lensRef.current) return
    const m = motion.current
    m.targetX = x
    m.targetY = y
    // La palla compare dove si trova il puntatore, non scivola dalla posizione precedente
    if (m.strength < 0.01) {
      m.x = x
      m.y = y
    }
    if (target !== undefined) m.target = target
    if (!m.frame) m.frame = requestAnimationFrame(tick)
  }

  function pointAt(event) {
    const rect = stageRef.current.getBoundingClientRect()
    return [event.clientX - rect.left, event.clientY - rect.top]
  }

  // Angolo in alto a sinistra della scritta, dentro il riquadro
  function textOrigin() {
    const stage = stageRef.current.getBoundingClientRect()
    const text = textRef.current.getBoundingClientRect()
    return [text.left - stage.left, text.top - stage.top]
  }

  // Inizio, fine e altezza a metà della scritta, dentro il riquadro
  function textLine() {
    const stage = stageRef.current.getBoundingClientRect()
    const text = textRef.current.getBoundingClientRect()
    return [text.left - stage.left, text.right - stage.left, text.top - stage.top + text.height / 2]
  }

  // Solo col mouse (o la penna): il tocco del dito non muove la palla
  function follow(event, target) {
    if (event.pointerType === 'touch') return
    moveTo(...pointAt(event), target)
  }

  return (
    <span ref={stageRef} className={lens ? 'glass-lens glass-lens--ready' : 'glass-lens'}>
      <span
        ref={textRef}
        className="glass-lens__text"
        onPointerEnter={(event) => follow(event, 1)}
        onPointerMove={(event) => follow(event)}
        onPointerLeave={(event) => follow(event, 0)}
      >
        {children}
      </span>

      {lens && textImage && (
        <span
          ref={glassRef}
          className="glass-lens__glass"
          aria-hidden="true"
          style={{
            width: lens.half * 2,
            height: lens.half * 2,
            filter: `url(#${lens.id})`,
            backgroundImage: `url(${textImage.url})`,
            backgroundSize: `${textImage.width}px ${textImage.height}px`,
          }}
        />
      )}

      {lens && (
        <svg className="glass-lens__filter" aria-hidden="true" focusable="false">
          {/* Nessun passaggio ha x/y/width/height: ognuno copre tutta la lente (vedi sopra) */}
          <filter
            ref={filterRef}
            id={lens.id}
            x="0"
            y="0"
            width="1"
            height="1"
            primitiveUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            {/* Testo della lente: forma delle lettere dall'immagine di sfondo, nei colori della
                pagina (cambiano col tema chiaro/scuro) */}
            <feFlood className="glass-lens__paper" result="paper" />
            <feFlood className="glass-lens__ink" result="ink" />
            <feComposite in="ink" in2="SourceAlpha" operator="in" result="letters" />
            <feComposite in="letters" in2="paper" operator="over" result="text" />

            {/* Rumore che rende il bordo irregolare e lo fa ondeggiare */}
            <feTurbulence type="fractalNoise" baseFrequency={1 / lens.radius} numOctaves="1" seed="4" result="noise-still" />
            <feOffset data-node="noise" in="noise-still" result="noise" />

            {/* Mappa della palla deformata dal rumore, ferma (grigio) fuori dalla palla.
                Le immagini sono grandi quanto la lente e la riempiono esattamente. */}
            <feFlood floodColor="rgb(128 128 128)" result="still" />
            <feImage href={lens.map} result="map-raw" />
            <feDisplacementMap in="map-raw" in2="noise" scale={lens.radius * WOBBLE} xChannelSelector="R" yChannelSelector="G" result="map-wobbly" />
            {/* Chrome deforma la mappa "a pixel": la si ammorbidisce un poco, se no le lettere
                hanno i bordi granulosi. Si ammorbidisce la mappa, non il testo (che resta nitido). */}
            <feGaussianBlur in="map-wobbly" stdDeviation="1.5" result="map-smooth" />
            <feComposite in="map-smooth" in2="still" operator="over" result="map" />

            {/* Testo visto attraverso la palla: rosso, verde e blu spostati un po' diversamente */}
            {CHANNELS.flatMap(({ name, matrix }) => [
              <feDisplacementMap
                key={`${name}-moved`}
                data-node={`${name}-moved`}
                in="text"
                in2="map"
                scale="0"
                xChannelSelector="R"
                yChannelSelector="G"
                result={`${name}-moved`}
              />,
              <feColorMatrix key={name} in={`${name}-moved`} type="matrix" values={matrix} result={name} />,
            ])}
            <feBlend in="r" in2="g" mode="screen" result="rg" />
            <feBlend in="rg" in2="b" mode="screen" result="glass" />

            {/* Contorno: linea ricavata dal bordo della mappa deformata, così è liscia e segue
                esattamente la palla (una linea disegnata e poi deformata dal rumore si sfilaccia).
                L'immagine rim dice solo quanto è marcata da che lato: dipende solo dalla
                direzione, quindi non serve deformarla. */}
            <feImage href={lens.rim} result="rim" />
            <feGaussianBlur in="map-wobbly" stdDeviation={EDGE_SOFTNESS} result="edge-soft" />
            <feComponentTransfer in="edge-soft" result="contour-line">
              <feFuncA type="table" tableValues={CONTOUR_TABLE} />
            </feComponentTransfer>
            <feColorMatrix data-node="edge" in="rim" type="matrix" values={maskFromGrey(0)} result="contour-strength" />
            <feComposite in="contour-line" in2="contour-strength" operator="in" result="edge-mask" />
            <feFlood className="glass-lens__edge" result="edge-color" />
            <feComposite in="edge-color" in2="edge-mask" operator="in" result="edge" />

            {/* Riflesso, deformato dallo stesso rumore della palla */}
            <feImage href={lens.shine} result="shine-raw" />
            <feDisplacementMap in="shine-raw" in2="noise" scale={lens.radius * WOBBLE} xChannelSelector="R" yChannelSelector="G" result="shine-wobbly" />
            <feColorMatrix data-node="shine" in="shine-wobbly" type="matrix" values={maskFromAlpha(0)} result="shine-mask" />
            <feFlood className="glass-lens__shine" result="shine-color" />
            <feComposite in="shine-color" in2="shine-mask" operator="in" result="shine" />

            {/* Solo la palla: fuori è trasparente e si vede la scritta vera, quindi il quadrato
                della lente non compare mai */}
            <feColorMatrix data-node="ball" in="map-smooth" type="matrix" values={maskFromAlpha(0)} result="ball-mask" />
            <feComposite in="glass" in2="ball-mask" operator="in" result="ball" />
            <feMerge>
              <feMergeNode in="ball" />
              <feMergeNode in="edge" />
              <feMergeNode in="shine" />
            </feMerge>
          </filter>
        </svg>
      )}
    </span>
  )
}
