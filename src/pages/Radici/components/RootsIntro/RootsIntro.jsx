import { useEffect, useRef, useState } from 'react'
import { loadRootsVideo, rootsVideo } from './rootsVideo.js'
import './RootsIntro.css'

// Apertura di Radici: le radici crescono una volta sola, poi compare "Coming soon" e il
// disegno resta fermo sull'ultimo fotogramma. Uscendo e rientrando ricomincia.
export default function RootsIntro() {
  const frameRef = useRef(null)
  const [done, setDone] = useState(false)

  useEffect(() => {
    let active = true
    const finish = () => setDone(true)
    const showLastFrame = () => {
      rootsVideo.currentTime = rootsVideo.duration
    }

    // Senza animazione: subito il disegno finito e la scritta
    const skipToEnd = () => {
      if (!active) return
      if (rootsVideo.readyState >= HTMLMediaElement.HAVE_METADATA) showLastFrame()
      else rootsVideo.addEventListener('loadedmetadata', showLastFrame, { once: true })
      finish()
    }

    frameRef.current.append(rootsVideo)
    rootsVideo.addEventListener('ended', finish)

    loadRootsVideo().then(() => {
      if (!active) return
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) skipToEnd()
      // Il browser può rifiutare la riproduzione automatica (es. iPhone in risparmio energetico)
      else rootsVideo.play().catch(skipToEnd)
    })

    return () => {
      active = false
      rootsVideo.removeEventListener('ended', finish)
      rootsVideo.removeEventListener('loadedmetadata', showLastFrame)
      rootsVideo.pause()
      rootsVideo.currentTime = 0
      rootsVideo.remove()
    }
  }, [])

  return (
    <div className="roots-intro">
      <div ref={frameRef} className="roots-intro__frame" />
      <p className={`title-section roots-intro__soon${done ? ' roots-intro__soon--visible' : ''}`}>Coming soon</p>
      <p className="container container--wide roots-intro__credit">animation by Alex Longo</p>
    </div>
  )
}
