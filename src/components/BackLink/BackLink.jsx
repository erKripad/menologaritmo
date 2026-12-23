import { Link } from 'react-router'
import './BackLink.css'

// "‹ Torna alla home". section: id della sezione della home su cui tornare (es. 'progetti').
export default function BackLink({ section }) {
  return (
    <Link to="/" state={section ? { scrollTo: section } : undefined} className="back-link">
      Torna alla home
    </Link>
  )
}
