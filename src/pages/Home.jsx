import { Link } from 'react-router-dom'
import { COLLECTIONS } from '../data/collections.js'
import { useApp } from '../store/AppContext.jsx'
import { SHIFTS_2026 } from '../data/insights.js'

const TOTAL = COLLECTIONS.reduce((a, c) => a + c.count, 0)

function CollectionCard({ c }) {
  return (
    <Link to={`/browse/${c.id}`} className="card hover coll-card">
      <div className="coll-top">
        <span className="coll-icon">{c.icon}</span>
        <span className="coll-count" style={{ color: c.accent }}>{c.count}</span>
      </div>
      <div className="coll-name">{c.name}</div>
      <div className="coll-tag">{c.tagline}</div>
      <div className="coll-accent" style={{ background: c.accent }} />
    </Link>
  )
}

export default function Home() {
  const { progress, bookmarkCount } = useApp()
  const studied = Object.keys(progress).length
  const mastered = Object.values(progress).filter((s) => s === 'got').length

  return (
    <div>
      <section className="hero">
        <h1>
          Walk into your next Java interview <span className="grad">already having heard the question.</span>
        </h1>
        <p>
          {TOTAL.toLocaleString()} real interview questions from the 2026 hiring cycle — Core Java,
          concurrency, Spring Boot 3, Hibernate, and round-2 code scenarios — each with a 30-second
          answer, the out-loud thought process, edge cases, and the lines that get you downgraded.
        </p>
        <div className="hero-cta">
          <Link to="/browse/top50" className="btn primary">🔥 Start with the Top 50</Link>
          <Link to="/practice/top50" className="btn">🎴 Practice with flashcards</Link>
          <Link to="/insights" className="btn ghost">📈 What changed in 2026</Link>
        </div>
      </section>

      <section className="card" style={{ marginTop: 26 }}>
        <div className="stat-row">
          <div className="stat">
            <div className="num">{TOTAL.toLocaleString()}</div>
            <div className="lbl">Questions &amp; scenarios</div>
          </div>
          <div className="stat">
            <div className="num" style={{ color: 'var(--accent)' }}>{studied}</div>
            <div className="lbl">You've reviewed</div>
          </div>
          <div className="stat">
            <div className="num" style={{ color: 'var(--good)' }}>{mastered}</div>
            <div className="lbl">Marked "got it"</div>
          </div>
          <div className="stat">
            <div className="num" style={{ color: 'var(--warn)' }}>{bookmarkCount}</div>
            <div className="lbl">Bookmarked</div>
          </div>
        </div>
      </section>

      <h2 className="section-title">📂 The five libraries</h2>
      <div className="grid grid-auto">
        {COLLECTIONS.map((c) => (
          <CollectionCard key={c.id} c={c} />
        ))}
      </div>

      <div className="card callout editor" style={{ marginTop: 24 }}>
        <div className="qa-label">✦ Editor's insight — how to actually use this</div>
        <p className="qa-body" style={{ marginBottom: 0 }}>
          Don't read front-to-back. Skim <strong>Top 50</strong> once for recognition, star everything you
          couldn't answer cold, then drill only those in <strong>Practice</strong> mode — out loud. The
          starred set becomes your real syllabus, and the frequency heatmap on the{' '}
          <Link to="/insights">Insights</Link> page tells you where to spend the hours. There's a full
          day-by-day plan there too.
        </p>
      </div>

      <h2 className="section-title">📈 What changed in 2026</h2>
      <div className="grid grid-2">
        {SHIFTS_2026.slice(0, 4).map((s, i) => (
          <div className="card" key={i}>
            <div className="coll-name" style={{ fontSize: '1.02rem', margin: '0 0 6px' }}>
              {i + 1}. {s.title}
            </div>
            <p className="qa-body dim" style={{ margin: 0, fontSize: '0.9rem' }}>{s.body}</p>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 16 }}>
        <Link to="/insights" className="btn">See all shifts, company patterns &amp; the heatmap →</Link>
      </div>
    </div>
  )
}
