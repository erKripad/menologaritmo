import ErrorPage from '../ErrorPage/ErrorPage.jsx'
import Button from '../Button/Button.jsx'
import './OfflineError.css'

// Errore a tutto schermo quando manca la connessione mentre si è già nel sito. Copre la pagina
// senza toglierla: quando la connessione torna si ritrova tutto dov'era.
// Se invece il sito non si apre proprio, compare public/offline.html (vedi public/sw.js).
export default function OfflineError() {
  return (
    <div className="offline-error" role="alert">
      <ErrorPage title="Connessione assente." message="Controlla la connessione e ricarica la pagina.">
        <Button onClick={() => window.location.reload()}>Ricarica la pagina</Button>
      </ErrorPage>
    </div>
  )
}
