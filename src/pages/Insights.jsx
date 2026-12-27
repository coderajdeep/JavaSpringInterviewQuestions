import { Link } from 'react-router-dom'
import {
  HEATMAP, SHIFTS_2026, MODERN_JAVA_QS, FADING, SEGMENTS,
  EDITOR_STUDY_PLAN, EDITOR_PITFALLS, CONCEPT_MAP, EDITOR_APP_TIPS,
} from '../data/insights.js'

function heatColor(v) {
  // 0 -> muted, 100 -> hot. Uses a blue→amber→red-ish ramp via hsl.
  const t = v / 100
  const hue = 210 - 210 * t // 210 (blue) → 0 (red)
  const light = 34 + 30 * (1 - Math.abs(t - 0.5) * 0.6)
  return `hsl(${hue}, ${55 + t * 25}%, ${light}%)`
}

function Provenance({ kind }) {
  if (kind === 'editor')
    return <span className="pill" style={{ color: '#b79dfb', borderColor: '#a78bfa55' }}>✦ Editor's insight</span>
  return <span className="pill" style={{ color: 'var(--text-dim)' }}>📄 From the 2026 intel report</span>
}

export default function Insights() {
  return (
    <div>
      <div className="eyebrow">Market intel · 2026</div>
      <h1 className="page-title">📈 What changed &amp; where to spend your hours</h1>
      <p className="page-sub">
        The Java interview landscape moved this year. This page distills the pack's 2026 intel report,
        then adds my own study strategy on top — the two are labelled so you always know which is which.
      </p>

      {/* Shifts */}
      <h2 className="section-title">🌊 The five big shifts <Provenance /></h2>
      <div className="grid grid-2">
        {SHIFTS_2026.map((s, i) => (
          <div className="card" key={i}>
            <div className="coll-name" style={{ fontSize: '1.05rem', margin: '0 0 6px' }}>{i + 1}. {s.title}</div>
            <p className="qa-body dim" style={{ margin: 0, fontSize: '0.92rem' }}>{s.body}</p>
          </div>
        ))}
      </div>

      {/* Heatmap */}
      <h2 className="section-title">🔥 Topic frequency heatmap <Provenance /></h2>
      <p className="prose" style={{ marginTop: -6, marginBottom: 14 }}>
        Roughly how often each topic comes up, by company type. <strong>Bias your prep with this:</strong> a
        TCS L1 hits OOP + Collections + Exceptions; a Razorpay L3 skips those and grills concurrency, JVM,
        and Spring depth.
      </p>
      <div className="card" style={{ overflowX: 'auto' }}>
        <table className="heatmap">
          <thead>
            <tr>
              <th>Topic</th>
              {HEATMAP.columns.map((c) => <th key={c}>{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {HEATMAP.rows.map((r) => (
              <tr key={r[0]}>
                <td>{r[0]}</td>
                {r.slice(1).map((v, i) => (
                  <td key={i}>
                    <div className="heat-cell" style={{ background: heatColor(v) }}>{v}%</div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Segments */}
      <h2 className="section-title">🏢 What each company type asks <Provenance /></h2>
      <div className="grid grid-2">
        {SEGMENTS.map((s) => (
          <div className="card" key={s.name}>
            <div className="coll-name" style={{ fontSize: '1.05rem', margin: '0 0 2px' }}>{s.name}</div>
            <div className="coll-tag" style={{ marginBottom: 10 }}>{s.examples}</div>
            <p className="qa-body dim" style={{ margin: 0, fontSize: '0.9rem' }}>{s.focus}</p>
          </div>
        ))}
      </div>

      {/* Modern Java + fading */}
      <div className="grid grid-2" style={{ marginTop: 16, alignItems: 'start' }}>
        <div className="card">
          <div className="coll-name" style={{ fontSize: '1.05rem', margin: '0 0 4px' }}>🆕 New in the last 18 months</div>
          <div className="coll-tag" style={{ marginBottom: 12 }}>Java 17/21 questions, ordered by how often they now appear</div>
          <ol className="list-plain">
            {MODERN_JAVA_QS.map((q, i) => <li key={i}>{q}</li>)}
          </ol>
          <div style={{ marginTop: 14 }}>
            <Link className="btn sm" to="/browse/core">Drill Java 17/21 in Core → Ch.13</Link>
          </div>
        </div>
        <div className="card">
          <div className="coll-name" style={{ fontSize: '1.05rem', margin: '0 0 4px' }}>🥀 Falling out of fashion</div>
          <div className="coll-tag" style={{ marginBottom: 12 }}>Prep time on these in 2026 is largely wasted</div>
          <ul className="list-plain">
            {FADING.map((q, i) => <li key={i} style={{ color: 'var(--text-faint)', textDecoration: 'line-through' }}>{q}</li>)}
          </ul>
        </div>
      </div>

      {/* ── EDITOR SECTION ── */}
      <div className="divider" style={{ marginTop: 44 }} />
      <div className="eyebrow" style={{ color: '#b79dfb' }}>Added analysis</div>
      <h2 className="page-title" style={{ fontSize: '1.6rem' }}>✦ Editor's insights</h2>
      <p className="page-sub">Not from the pack — this is how I'd actually approach the material.</p>

      <h2 className="section-title">🗺️ Learn topics in this order <Provenance kind="editor" /></h2>
      <p className="prose" style={{ marginTop: -6, marginBottom: 14 }}>
        Interview topics have prerequisites. Climbing them in dependency order means each layer reinforces
        the last, instead of memorizing disconnected facts.
      </p>
      <div className="grid grid-auto">
        {CONCEPT_MAP.map((row, i) => (
          <div className="card" key={i}>
            <div className="pill" style={{ marginBottom: 10 }}>Layer {i + 1}</div>
            <div className="coll-name" style={{ fontSize: '1rem', margin: '0 0 8px' }}>{row.tier}</div>
            <div className="tag-list">
              {row.topics.map((t) => <span className="pill" key={t}>{t}</span>)}
            </div>
          </div>
        ))}
      </div>

      <h2 className="section-title">📅 A 5-session plan that actually sticks <Provenance kind="editor" /></h2>
      <div className="grid grid-2">
        {EDITOR_STUDY_PLAN.map((p, i) => (
          <div className="card" key={i}>
            <div className="coll-name" style={{ fontSize: '1rem', margin: '0 0 6px' }}>{p.phase}</div>
            <p className="qa-body dim" style={{ margin: 0, fontSize: '0.9rem' }}>{p.detail}</p>
          </div>
        ))}
      </div>

      <h2 className="section-title">🚫 Six answers that quietly downgrade you <Provenance kind="editor" /></h2>
      <div className="grid grid-2">
        {EDITOR_PITFALLS.map((p, i) => (
          <div className="card callout bad" key={i} style={{ padding: 16 }}>
            <div className="coll-name" style={{ fontSize: '0.98rem', margin: '0 0 6px', color: 'var(--bad)' }}>✗ {p.q}</div>
            <p className="qa-body" style={{ margin: 0, fontSize: '0.9rem' }}>{p.why}</p>
          </div>
        ))}
      </div>

      <div className="card callout editor" style={{ marginTop: 24 }}>
        <div className="qa-label">✦ Getting the most out of this app</div>
        <ul className="qa-body" style={{ paddingLeft: 20, margin: 0, display: 'flex', flexDirection: 'column', gap: 7 }}>
          {EDITOR_APP_TIPS.map((t, i) => <li key={i}>{t}</li>)}
        </ul>
      </div>
    </div>
  )
}
