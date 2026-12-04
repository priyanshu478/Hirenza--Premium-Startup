import { useSearchParams } from 'react-router-dom'
import Jobs from './Jobs.jsx'

export default function Browse() {
  const [params] = useSearchParams()
  const query = params.get('search')
  return (
    <>
      {query && <div className="sr-only" aria-live="polite">Showing roles matching {query}</div>}
      <Jobs />
    </>
  )
}
