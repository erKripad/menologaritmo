import Section from '../../components/Section/Section.jsx'
import Reveal from '../../components/Reveal/Reveal.jsx'
import BackLink from '../../components/BackLink/BackLink.jsx'
import StoryBlocks from '../../components/StoryBlocks/StoryBlocks.jsx'
import './AddettiAiLavori.css'

// Bio del format: un blocco per argomento, ognuno con lo spazio per una foto (a lati alterni),
// e in ogni blocco una frase per paragrafo.
// Per mettere una foto: copiarla in src/assets/addetti-ai-lavori, importarla qui e scriverla
// in photo, con una breve descrizione in alt (vedi StoryBlocks.jsx). Senza foto resta un
// segnaposto.
const BIO = [
  {
    text: [
      'Addetti ai Lavori è un format ideato da menologaritmo per raccontare l’industria musicale attraverso le persone che ne fanno parte, lontano dai riflettori.',
      'Attraverso interviste e conversazioni con professionisti del settore, il format esplora le diverse figure che contribuiscono alla nascita, allo sviluppo e alla realizzazione di un progetto musicale, raccontandone i percorsi, le esperienze e i retroscena.',
    ],
    photo: null,
    alt: '',
  },
  {
    text: [
      'Dagli A&R ai tour manager, dai producer ai fotografi, ogni episodio approfondisce un ruolo diverso, offrendo uno sguardo diretto sulle dinamiche e sulle professionalità che animano il settore.',
    ],
    photo: null,
    alt: '',
  },
  {
    text: [
      'Uno spazio di confronto e scoperta, nato per dare voce a chi lavora dietro le quinte e rendere più accessibile il mondo dell’industria musicale.',
    ],
    photo: null,
    alt: '',
  },
]

// Come Radici: nell'header la collaborazione menologaritmo × Addetti ai lavori (Layout.jsx),
// nella pagina la bio del format
export default function AddettiAiLavori() {
  return (
    <Section fullHeight className="addetti-ai-lavori" aria-labelledby="addetti-ai-lavori-title">
      <h1 id="addetti-ai-lavori-title" className="visually-hidden">
        menologaritmo × Addetti ai lavori
      </h1>
      <Reveal className="container container--wide addetti-ai-lavori__back">
        <BackLink section="progetti" />
      </Reveal>
      <div className="container container--wide addetti-ai-lavori__content">
        <StoryBlocks blocks={BIO} />
      </div>
    </Section>
  )
}
