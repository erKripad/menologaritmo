import Reveal from '../Reveal/Reveal.jsx'
import './StoryBlocks.css'

// Testo diviso in blocchi. Un blocco con la foto la mostra di fianco, a lati alterni (testo e
// foto, poi foto e testo, ...). Sul cellulare uno sotto l'altro: testo, poi foto.
// blocks: [{ text, photo, alt }]. text è l'elenco delle frasi del blocco: ognuna va a capo,
// staccata dalla successiva, così il blocco non è un muro di testo.
// photo è l'immagine importata (es. import foto from '.../assets/chi-siamo/studio.jpg'),
// alt una breve descrizione. Senza photo c'è solo il testo.

export default function StoryBlocks({ blocks, className = '' }) {
  return (
    <div className={['story', className].filter(Boolean).join(' ')}>
      {blocks.map(({ text, photo, alt = '' }, index) => (
        <div
          key={index}
          className={['story__block', photo && 'story__block--photo', photo && index % 2 && 'story__block--flipped']
            .filter(Boolean)
            .join(' ')}
        >
          <Reveal className="story__text prose">
            {[text].flat().map((sentence) => (
              <p key={sentence} className="lead">
                {sentence}
              </p>
            ))}
          </Reveal>
          {photo && (
            <Reveal as="figure" className="story__photo" delay={150}>
              <img className="story__image" src={photo} alt={alt} loading="lazy" decoding="async" />
            </Reveal>
          )}
        </div>
      ))}
    </div>
  )
}
