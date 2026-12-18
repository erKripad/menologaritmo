import Reveal from '../Reveal/Reveal.jsx'
import './StoryBlocks.css'

// Testo diviso in blocchi, affiancati da una foto orizzontale a lati alterni (testo e foto,
// poi foto e testo, ...). Sul cellulare uno sotto l'altro: testo, poi foto.
// blocks: [{ text, photo, alt }]. text è l'elenco delle frasi del blocco: ognuna va a capo,
// staccata dalla successiva, così il blocco non è un muro di testo. Le parole chiave vanno
// tra ** (es. 'uno **spazio indipendente** di produzione') e si vedono evidenziate.
// photo è l'immagine importata (es. import foto from '.../assets/chi-siamo/studio.jpg'),
// alt una breve descrizione. Senza photo resta lo spazio, con un segnaposto in bianco e nero
// come quello dei lavori.

// Frase con le parole chiave (tra **) evidenziate
function withKeywords(sentence) {
  return sentence.split(/\*\*(.+?)\*\*/).map((part, index) =>
    index % 2 ? (
      <strong key={index} className="story__keyword">
        {part}
      </strong>
    ) : (
      part
    ),
  )
}

export default function StoryBlocks({ blocks, className = '' }) {
  return (
    <div className={['story', className].filter(Boolean).join(' ')}>
      {blocks.map(({ text, photo, alt = '' }, index) => (
        <div key={index} className={`story__block${index % 2 ? ' story__block--flipped' : ''}`}>
          <Reveal className="story__text prose">
            {[text].flat().map((sentence) => (
              <p key={sentence} className="lead">
                {withKeywords(sentence)}
              </p>
            ))}
          </Reveal>
          <Reveal as="figure" className="story__photo" delay={150}>
            {photo ? (
              <img className="story__image" src={photo} alt={alt} loading="lazy" decoding="async" />
            ) : (
              <div className={`story__image story__placeholder story__placeholder--${index % 3}`} aria-hidden="true" />
            )}
          </Reveal>
        </div>
      ))}
    </div>
  )
}
