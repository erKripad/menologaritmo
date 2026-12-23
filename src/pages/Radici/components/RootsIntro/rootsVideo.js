// Video in public/: linee nere su fondo bianco. Con il tema scuro i colori si invertono
// (vedi RootsIntro.css), quindi basta un solo file.
const VIDEO_URL = '/roots_4k.mp4'

// Un solo elemento <video> per tutto il sito, che RootsIntro mette nella pagina. Scaricare il
// file in anticipo non basta: anche preparare il primo fotogramma richiede quasi mezzo secondo.
export const rootsVideo = document.createElement('video')
rootsVideo.className = 'roots-intro__video'
rootsVideo.width = 3840
rootsVideo.height = 2160
rootsVideo.muted = true
rootsVideo.playsInline = true
rootsVideo.preload = 'auto'
rootsVideo.setAttribute('aria-hidden', 'true')

let request = null

// Scarica il video una volta sola e lo prepara. Si chiama all'apertura del sito (main.jsx),
// così in Radici l'animazione parte subito. Se il download fallisce il video usa l'indirizzo
// normale e la volta dopo si riprova.
export function loadRootsVideo() {
  request ??= fetch(VIDEO_URL, { priority: 'low' })
    .then((response) => {
      if (!response.ok) throw new Error(`Roots video request failed: ${response.status}`)
      return response.blob()
    })
    .then((blob) => {
      rootsVideo.src = URL.createObjectURL(blob)
    })
    .catch(() => {
      request = null
      rootsVideo.src = VIDEO_URL
    })
  return request
}
