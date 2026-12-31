import { useEffect, useState } from 'react'
import { DrawingCanvas } from './DrawingCanvas'

const EMAIL = 'akira@akma.productions'

function formatNyDate(now: Date) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(now)
}

function formatNyTime(now: Date) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(now)
}

export default function App() {
  const [bioOpen, setBioOpen] = useState(false)
  const [showEmail, setShowEmail] = useState(false)
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <>
      <main className="page">
        <div className={bioOpen ? 'intro is-open' : 'intro'}>
          <button
            className="name"
            type="button"
            aria-expanded={bioOpen}
            onClick={() => setBioOpen((open) => !open)}
          >
            Akira Ishikura
          </button>
          <span className="bio">
            {' '}
            is a designer working in architecture and images. He is a founding
            partner of{' '}
            <a
              href="https://akma.productions"
              target="_blank"
              rel="noopener noreferrer"
            >
              AKMA
            </a>
            .
          </span>
        </div>

        <div className="footer">
          <div>Currently in: New York, NY</div>
          <div>{formatNyDate(now)}</div>
          <div className="clock">{formatNyTime(now)}</div>
          <a
            className={showEmail ? 'contact email' : 'contact'}
            href={`mailto:${EMAIL}`}
            draggable={false}
            onClick={(event) => {
              if (showEmail) return
              setShowEmail(true)
              if (!/iPhone/i.test(navigator.userAgent)) event.preventDefault()
            }}
          >
            {showEmail ? EMAIL : 'Contact'}
          </a>
        </div>
      </main>
      <DrawingCanvas />
    </>
  )
}
