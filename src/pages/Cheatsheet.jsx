import { CHEAT_TABLES, CHEAT_CODE, CHEAT_TIPS } from '../data/cheatsheet.js'
import { inlineCode } from '../lib/format.jsx'

export default function Cheatsheet() {
  return (
    <div>
      <div className="eyebrow">Day-of reference</div>
      <h1 className="page-title">🧾 The one-page cheatsheet</h1>
      <p className="page-sub">
        Read it once before you walk in — don't try to memorize. Trust your prep. Everything here is the
        distilled "which one, when" of Java + Spring.
      </p>

      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        {CHEAT_TABLES.map((t) => (
          <div className="card" key={t.title}>
            <div className="coll-name" style={{ fontSize: '1.05rem', margin: '0 0 12px' }}>{t.title}</div>
            <table className="heatmap" style={{ fontSize: '0.85rem' }}>
              <thead>
                <tr>{t.cols.map((c) => <th key={c} style={{ textAlign: 'left' }}>{c}</th>)}</tr>
              </thead>
              <tbody>
                {t.rows.map((r, i) => (
                  <tr key={i}>
                    <td style={{ whiteSpace: 'nowrap', color: 'var(--text)', fontWeight: 650 }}>{inlineCode(r[0])}</td>
                    <td style={{ textAlign: 'left', color: 'var(--text-dim)', fontWeight: 500 }}>{inlineCode(r[1])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>

      <h2 className="section-title">💻 Code you should be able to write cold</h2>
      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        {CHEAT_CODE.map((c) => (
          <div className="card" key={c.title}>
            <div className="coll-name" style={{ fontSize: '1rem', margin: '0 0 10px' }}>{c.title}</div>
            <pre className="code">{c.code}</pre>
          </div>
        ))}
      </div>

      <div className="card callout good" style={{ marginTop: 24 }}>
        <div className="qa-label">🎤 Interview-day micro-tips</div>
        <ul className="qa-body" style={{ paddingLeft: 20, margin: 0, display: 'flex', flexDirection: 'column', gap: 7 }}>
          {CHEAT_TIPS.map((t, i) => <li key={i}>{inlineCode(t)}</li>)}
        </ul>
      </div>
    </div>
  )
}
