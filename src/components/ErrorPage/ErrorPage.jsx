import Section from '../Section/Section.jsx'
import Reveal from '../Reveal/Reveal.jsx'
import './ErrorPage.css'

// Pagina di errore con lo stile della Home: titolo, spiegazione e azioni.
export default function ErrorPage({ title, message, children }) {
  return (
    <Section fullHeight className="error-page" aria-labelledby="error-page-title">
      <div className="container error-page__content">
        <Reveal as="h1" id="error-page-title" className="title-hero">
          {title}
        </Reveal>
        <Reveal as="p" className="lead error-page__lead" delay={150}>
          {message}
        </Reveal>
        <Reveal className="error-page__actions" delay={300}>
          {children}
        </Reveal>
      </div>
    </Section>
  )
}
