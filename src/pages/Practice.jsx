import { useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { COLLECTIONS, COLLECTION_MAP, loadCollection } from '../data/collections.js'
import { useApp } from '../store/AppContext.jsx'
import QADetail, { DifficultyPill } from '../components/QADetail.jsx'
import { inlineCode } from '../lib/format.jsx'

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function Practice() {
  const { collectionId } = useParams()
  const navigate = useNavigate()
  const active = COLLECTION_MAP[collectionId] ? collectionId : 'top50'
  const meta = COLLECTION_MAP[active]

  const [data, setData] = useState(null)
  const [scope, setScope] = useState('all') // all | bookmarked | unmastered
  const [group, setGroup] = useState('all')
  const [deck, setDeck] = useState([])
  const [pos, setPos] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [session, setSession] = useState({ got: 0, almost: 0, review: 0 })

  const { bookmarks, toggleBookmark, progress, setStatus } = useApp()

  useEffect(() => {
    let alive = true
    setData(null)
    loadCollection(active).then((d) => { if (alive) setData(d) })
    return () => { alive = false }
  }, [active])

  const pool = useMemo(() => {
    if (!data) return []
    return data.filter((it) => {
      if (group !== 'all' && it.group !== group) return false
      if (scope === 'bookmarked' && !bookmarks[it.id]) return false
      if (scope === 'unmastered' && progress[it.id] === 'got') return false
      return true
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, group, scope])

  function start() {
    setDeck(shuffle(pool))
    setPos(0)
    setRevealed(false)
    setSession({ got: 0, almost: 0, review: 0 })
  }

  const card = deck[pos]

  function grade(s) {
    if (card) {
      setStatus(card.id, s)
      setSession((x) => ({ ...x, [s]: x[s] + 1 }))
    }
    if (pos + 1 < deck.length) {
      setPos(pos + 1)
      setRevealed(false)
    } else {
      setPos(deck.length) // done
    }
  }

  const done = deck.length > 0 && pos >= deck.length

  return (
    <div className="flash-wrap">
      <div className="eyebrow">Practice mode</div>
      <h1 className="page-title">🎴 Flashcards</h1>
      <p className="page-sub">
        Front shows the question. Say your 30-second answer out loud, <em>then</em> reveal. Grade
        yourself honestly — only cards you rate below "Got it" are worth coming back to.
      </p>

      {/* setup */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="filters" style={{ marginBottom: 12 }}>
          <select className="control" value={active} onChange={(e) => { navigate(`/practice/${e.target.value}`); setDeck([]) }}>
            {COLLECTIONS.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name} ({c.count})</option>)}
          </select>
          <select className="control" value={group} onChange={(e) => { setGroup(e.target.value); setDeck([]) }}>
            <option value="all">All sections</option>
            {meta.groupOrder.map((g) => <option key={g} value={g}>{meta.groupNames[g] || g}</option>)}
          </select>
          <select className="control" value={scope} onChange={(e) => { setScope(e.target.value); setDeck([]) }}>
            <option value="all">Everything</option>
            <option value="unmastered">Not yet "got it"</option>
            <option value="bookmarked">★ Bookmarked only</option>
          </select>
        </div>
        <button className="btn primary" onClick={start} disabled={pool.length === 0}>
          {deck.length ? '↻ Restart' : '▶ Start'} · shuffle {pool.length} cards
        </button>
        {pool.length === 0 && (
          <p className="qa-body dim" style={{ marginTop: 10, marginBottom: 0, fontSize: '0.87rem' }}>
            Nothing in this scope yet{scope === 'bookmarked' ? ' — bookmark a few questions in Browse first.' : '.'}
          </p>
        )}
      </div>

      {!data && <div className="spinner" />}

      {/* running deck */}
      {deck.length > 0 && !done && card && (
        <>
          <div className="flash-progress">
            <span style={{ fontSize: '0.82rem', color: 'var(--text-faint)', fontVariantNumeric: 'tabular-nums' }}>
              {pos + 1}/{deck.length}
            </span>
            <div className="bar"><span style={{ width: `${(pos / deck.length) * 100}%` }} /></div>
            <span style={{ fontSize: '0.82rem', color: 'var(--good)' }}>✓ {session.got}</span>
          </div>

          <div className="card flash-card">
            <div className="drawer-meta" style={{ marginTop: 0 }}>
              <span className="pill">{meta.groupNames[card.group] || card.group} · #{card.n}</span>
              <DifficultyPill value={card.difficulty} />
              <button className={`star ${bookmarks[card.id] ? 'on' : ''}`} style={{ marginLeft: 'auto' }} onClick={() => toggleBookmark(card.id)}>
                {bookmarks[card.id] ? '★' : '☆'}
              </button>
            </div>

            <div className="flash-q" style={{ marginTop: 8 }}>
              {inlineCode(card.question || card.interviewerPrompt || card.title)}
            </div>
            {meta.template === 'scenario' && card.code && (
              <pre className="code" style={{ marginTop: 16 }}>{card.code}</pre>
            )}

            {!revealed ? (
              <>
                <p className="flash-hint">Answer out loud first. Then reveal.</p>
                <div className="flash-actions">
                  <button className="btn primary" onClick={() => setRevealed(true)}>Show answer</button>
                </div>
              </>
            ) : (
              <>
                <div className="divider" />
                <QADetail item={card} template={meta.template} />
                <div className="divider" />
                <div className="qa-label">How did you do?</div>
                <div className="flash-actions">
                  <button className="btn grade-review" onClick={() => grade('review')}>Review again</button>
                  <button className="btn grade-almost" onClick={() => grade('almost')}>Almost</button>
                  <button className="btn grade-got" onClick={() => grade('got')}>Got it ✓</button>
                </div>
              </>
            )}
          </div>
        </>
      )}

      {/* summary */}
      {done && (
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2.6rem' }}>🎉</div>
          <h2 style={{ margin: '6px 0 4px' }}>Deck complete</h2>
          <p className="qa-body dim">You reviewed {deck.length} cards.</p>
          <div className="stat-row" style={{ maxWidth: 420, margin: '18px auto' }}>
            <div className="stat"><div className="num" style={{ color: 'var(--good)' }}>{session.got}</div><div className="lbl">Got it</div></div>
            <div className="stat"><div className="num" style={{ color: 'var(--warn)' }}>{session.almost}</div><div className="lbl">Almost</div></div>
            <div className="stat"><div className="num" style={{ color: 'var(--bad)' }}>{session.review}</div><div className="lbl">Review</div></div>
          </div>
          <div className="flash-actions" style={{ maxWidth: 420, margin: '0 auto' }}>
            <button className="btn" onClick={start}>↻ Shuffle again</button>
            <Link className="btn primary" to={`/browse/${active}`}>Browse this library</Link>
          </div>
        </div>
      )}
    </div>
  )
}
