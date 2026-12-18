import Section from '../../../../components/Section/Section.jsx'
import Reveal from '../../../../components/Reveal/Reveal.jsx'
import StoryBlocks from '../../../../components/StoryBlocks/StoryBlocks.jsx'
import './AboutSection.css'

// Testo di Chi siamo: un blocco per argomento, ognuno con lo spazio per una foto (a lati
// alterni), e in ogni blocco una frase per paragrafo. Le parole chiave, evidenziate, stanno
// tra **. Per mettere una foto: copiarla in src/assets/chi-siamo, importarla qui
// (es. import studio from '../../../../assets/chi-siamo/studio.jpg') e scriverla in photo,
// con una breve descrizione in alt (vedi StoryBlocks.jsx). Senza foto resta un segnaposto.
const ABOUT_BLOCKS = [
  {
    text: [
      'menologaritmo è uno **spazio indipendente** di produzione e **sperimentazione visiva** dedicato alla musica e alla scena creativa contemporanea.',
      'Siamo una **realtà giovane** che guarda alla crescita come a un percorso di **ricerca, sperimentazione e confronto** con artisti e professionisti del settore.',
    ],
    photo: null,
    alt: '',
  },
  {
    text: [
      'Crediamo in un approccio alla produzione fondato sulla ricerca, **sulla cura e sulla consapevolezza artistica**.',
      'In un panorama in cui la velocità di produzione spesso prevale sulla qualità dei contenuti, scegliamo di **dare tempo alle idee**, valorizzando il **processo creativo** tanto quanto il risultato finale.',
      'Attribuiamo particolare importanza al significato e al **valore artistico** di ciò che realizziamo, privilegiando la **qualità rispetto alla quantità**.',
    ],
    photo: null,
    alt: '',
  },
  {
    text: [
      '**La fotografia e la direzione creativa** diventano strumenti attraverso cui interpretare, raccontare e valorizzare **identità artistiche**, dando vita a progetti che siano **espressione di una visione** e non soltanto risposta a una necessità comunicativa.',
    ],
    photo: null,
    alt: '',
  },
]

export default function AboutSection() {
  return (
    <Section id="chi-siamo" centered={false} className="about" aria-labelledby="chi-siamo-title">
      <div className="container container--wide">
        <Reveal as="h2" id="chi-siamo-title" className="title-section">
          Chi siamo
        </Reveal>
        <StoryBlocks blocks={ABOUT_BLOCKS} className="about__story" />
      </div>
    </Section>
  )
}
