import './App.css'

export default function App() {
  return (
    <div
      style={{ background: 'var(--cream)', minHeight: '100svh' }}
      className="flex flex-col items-center justify-center px-6 py-16"
    >
      <div className="w-full max-w-sm text-center">
        {/* Logo mark */}
        <div
          className="mx-auto mb-8 flex items-center justify-center rounded-2xl"
          style={{
            width: 72,
            height: 72,
            background: 'var(--navy)',
          }}
        >
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
            <rect x="6" y="8" width="24" height="3" rx="1.5" fill="#f7f4ef" />
            <rect x="6" y="14" width="18" height="3" rx="1.5" fill="#f7f4ef" />
            <rect x="6" y="20" width="21" height="3" rx="1.5" fill="#f7f4ef" />
            <circle cx="27" cy="28" r="5" fill="var(--accent)" />
            <path d="M24.5 28l1.5 1.5 3-3" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        {/* Name */}
        <h1
          style={{
            fontFamily: "'DM Serif Display', Georgia, serif",
            fontSize: '2.5rem',
            fontWeight: 400,
            color: 'var(--navy)',
            letterSpacing: '-0.02em',
            lineHeight: 1.1,
            margin: '0 0 12px',
          }}
        >
          ShelfSight
        </h1>

        {/* Tagline */}
        <p
          style={{
            fontSize: '1rem',
            color: 'var(--slate)',
            lineHeight: 1.6,
            margin: '0 0 40px',
            maxWidth: '22ch',
            marginLeft: 'auto',
            marginRight: 'auto',
          }}
        >
          Smarter food pantry intake &mdash; scan, check, clear.
        </p>

        {/* Divider */}
        <div
          style={{
            height: 1,
            background: 'var(--border)',
            margin: '0 0 32px',
          }}
        />

        {/* Flow preview pills */}
        <div className="flex items-center justify-center gap-2 flex-wrap">
          {['Scan label', 'AI reads it', 'Check recalls', 'Volunteer clears'].map((step, i) => (
            <span
              key={step}
              style={{
                background: i === 3 ? 'var(--accent)' : 'var(--navy)',
                color: '#fff',
                fontSize: '0.75rem',
                fontWeight: 500,
                padding: '4px 12px',
                borderRadius: 999,
                letterSpacing: '0.01em',
              }}
            >
              {step}
            </span>
          ))}
        </div>

        {/* Coming-soon note */}
        <p
          style={{
            fontSize: '0.75rem',
            color: 'var(--muted)',
            marginTop: 40,
          }}
        >
          USAII Global AI Hackathon 2026
        </p>
      </div>
    </div>
  )
}
