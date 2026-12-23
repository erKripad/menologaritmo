import Section from '../../components/Section/Section.jsx'
import Reveal from '../../components/Reveal/Reveal.jsx'
import BackLink from '../../components/BackLink/BackLink.jsx'
import StoryBlocks from '../../components/StoryBlocks/StoryBlocks.jsx'
import RootsIntro from './components/RootsIntro/RootsIntro.jsx'
import GrowingTree from './components/GrowingTree/GrowingTree.jsx'
import './Radici.css'

// Animazione dell'albero nascosta per ora: per rimetterla basta impostare true.
const SHOW_GROWING_TREE = false

// Bio del format: un blocco per argomento, ognuno con lo spazio per una foto (a lati alterni),
// e in ogni blocco una frase per paragrafo.
// Per mettere una foto: copiarla in src/assets/radici, importarla qui e scriverla
// in photo, con una breve descrizione in alt (vedi StoryBlocks.jsx). Senza foto resta un
// segnaposto.
const BIO = [
  {
    text: [
      'Radici è un format musicale ideato da menologaritmo che unisce live session e direzione artistica, con l’obiettivo di esplorare le origini dell’identità artistica e creativa dei musicisti e dei loro progetti.',
      'Attraverso performance dal vivo e ricerca estetica, il format approfondisce ciò che si cela dietro un progetto musicale o un percorso artistico, indagandone le influenze, le esperienze personali, le fonti di ispirazione e i processi creativi.',
    ],
    photo: null,
    alt: '',
  },
  {
    text: [
      'Ogni episodio è caratterizzato da una direzione artistica e fotografica sviluppata a partire dall’identità dell’artista ospite, preservando al contempo una coerenza e una riconoscibilità visiva comuni all’intero format.',
      'Ciascuna puntata prevede l’esecuzione di tre brani accomunati da un fil rouge tematico, sonoro o concettuale, accompagnati da una cover selezionata in relazione all’estetica dell’artista o al progetto musicale.',
    ],
    photo: null,
    alt: '',
  },
  {
    text: [
      'Radici nasce con l’intento di valorizzare la scena musicale emergente, offrendo agli artisti uno spazio di espressione autentica che vada oltre la semplice performance musicale.',
    ],
    photo: null,
    alt: '',
  },
]

export default function Radici() {
  return (
    <Section fullHeight className="radici" aria-labelledby="radici-title">
      <h1 id="radici-title" className="visually-hidden">
        menologaritmo × Radici
      </h1>
      <div className="radici__opening">
        <Reveal className="container container--wide radici__back">
          <BackLink section="progetti" />
        </Reveal>
        <RootsIntro />
      </div>
      <div className="container container--wide radici__content">
        {SHOW_GROWING_TREE ? (
          <GrowingTree />
        ) : (
          <StoryBlocks blocks={BIO} />
        )}
      </div>
    </Section>
  )
}
