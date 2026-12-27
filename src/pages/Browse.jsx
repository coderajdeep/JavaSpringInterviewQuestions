import { useEffect, useMemo, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  COLLECTIONS, COLLECTION_MAP, loadCollection, difficultyBucket,
  TOPIC_CATEGORIES, topicCategory,
} from '../data/collections.js'
import { useApp } from '../store/AppContext.jsx'
import QADetail, { DifficultyPill } from '../components/QADetail.jsx'

const DIFFS = ['Easy', 'Medium', 'Hard']

export default function Browse() {
  const { collectionId } = useParams()
  const navigate = useNavigate()
  const active = COLLECTION_MAP[collectionId] ? collectionId : 'top50'
  const meta = COLLECTION_MAP[active]

  const [data, setData] = useState(null)
  const [group, setGroup] = useState('all')
  const [diff, setDiff] = useState('all')
  const [topic, setTopic] = useState('all')
  const [query, setQuery] = useState('')
  const [openIdx, setOpenIdx] = useState(-1)

  const { bookmarks, toggleBookmark, progress, setStatus } = useApp()

  useEffect(() => {
    let alive = true
    setData(null)
    setGroup('all')
    setDiff('all')
    setTopic('all')
    setQuery('')
    loadCollection(active).then((d) => {
      if (alive) setData(d)
    })
    return () => { alive = false }
  }, [active])

  const groupCounts = useMemo(() => {
    if (!data) return {}
    const c = {}
    for (const it of data) c[it.group] = (c[it.group] || 0) + 1
    return c
  }, [data])

  // Distinct broad topic buckets present in this library, with counts.
  const topicOptions = useMemo(() => {
    if (!data) return []
    const counts = {}
    for (const it of data) {
      const cat = topicCategory(it)
      counts[cat] = (counts[cat] || 0) + 1
    }
    const ordered = TOPIC_CATEGORIES.map((c) => c.label).filter((l) => counts[l])
    if (counts['Other']) ordered.push('Other')
    return ordered.map((label) => ({ label, count: counts[label] }))
  }, [data])

  const filtered = useMemo(() => {
    if (!data) return []
    const q = query.trim().toLowerCase()
    return data.filter((it) => {
      if (group !== 'all' && it.group !== group) return false
      if (diff !== 'all' && difficultyBucket(it.difficulty) !== diff) return false
      if (topic !== 'all' && topicCategory(it) !== topic) return false
      if (q) {
        const hay = (
          it.title + ' ' + (it.topic || '') + ' ' + (it.question || '') +
          ' ' + (it.answer30 || '') + ' ' + (it.interviewerPrompt || '')
        ).toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [data, group, diff, topic, query])

  const openItem = openIdx >= 0 ? filtered[openIdx] : null

  const move = useCallback(
    (delta) => {
      setOpenIdx((i) => {
        const n = i + delta
        return n >= 0 && n < filtered.length ? n : i
      })
    },
    [filtered.length],
  )

  useEffect(() => {
    if (openIdx < 0) return
    const onKey = (e) => {
      if (e.key === 'Escape') setOpenIdx(-1)
      else if (e.key === 'ArrowRight') move(1)
      else if (e.key === 'ArrowLeft') move(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openIdx, move])

  return (
    <div>
      <div className="eyebrow">Browse library</div>
      <h1 className="page-title">{meta.icon} {meta.name}</h1>
      <p className="page-sub">{meta.blurb}</p>

      {/* collection switch */}
      <div className="chips">
        {COLLECTIONS.map((c) => (
          <button
            key={c.id}
            className={`chip ${c.id === active ? 'active' : ''}`}
            onClick={() => navigate(`/browse/${c.id}`)}
          >
            {c.icon} {c.short}<span className="n">{c.count}</span>
          </button>
        ))}
      </div>

      {/* filters */}
      <div className="filters">
        <label className="search">
          🔍
          <input
            placeholder={`Search ${meta.count} questions…`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && <button className="btn sm ghost" onClick={() => setQuery('')}>✕</button>}
        </label>
        <select className="control" value={topic} onChange={(e) => setTopic(e.target.value)}>
          <option value="all">All topics</option>
          {topicOptions.map((t) => (
            <option key={t.label} value={t.label}>{t.label} ({t.count})</option>
          ))}
        </select>
        <select className="control" value={diff} onChange={(e) => setDiff(e.target.value)}>
          <option value="all">All difficulties</option>
          {DIFFS.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        {(topic !== 'all' || diff !== 'all') && (
          <button className="btn sm ghost" onClick={() => { setTopic('all'); setDiff('all') }}>Clear</button>
        )}
      </div>

      {/* group chips */}
      <div className="chips">
        <button className={`chip ${group === 'all' ? 'active' : ''}`} onClick={() => setGroup('all')}>
          All<span className="n">{meta.count}</span>
        </button>
        {meta.groupOrder.map((g) => (
          <button key={g} className={`chip ${group === g ? 'active' : ''}`} onClick={() => setGroup(g)}>
            {meta.groupNames[g] || g}<span className="n">{groupCounts[g] || 0}</span>
          </button>
        ))}
      </div>

      {!data && <div className="spinner" />}

      {data && (
        <>
          <p className="qa-body dim" style={{ fontSize: '0.85rem', marginBottom: 12 }}>
            Showing {filtered.length} {filtered.length === 1 ? 'question' : 'questions'}
          </p>
          {filtered.length === 0 && <div className="empty">No questions match those filters.</div>}
          <div className="q-list">
            {filtered.map((it, idx) => {
              const gid = it.id
              const status = progress[gid]
              return (
                <div key={gid} className="q-row" role="button" tabIndex={0}
                  onClick={() => setOpenIdx(idx)}
                  onKeyDown={(e) => { if (e.key === 'Enter') setOpenIdx(idx) }}>
                  <span className={`status-dot ${status || ''}`} title={status || 'not reviewed'} />
                  <span className="q-n">{meta.groupNames[it.group]?.split(' ')[0] || ''} #{it.n}</span>
                  <span className="q-main">
                    <div className="q-title">{it.title}</div>
                    <div className="q-meta">
                      <DifficultyPill value={it.difficulty} />
                      {it.topic && <span className="q-topic">{it.topic}</span>}
                    </div>
                  </span>
                  <button
                    className={`star ${bookmarks[gid] ? 'on' : ''}`}
                    title="Bookmark"
                    onClick={(e) => { e.stopPropagation(); toggleBookmark(gid) }}
                  >
                    {bookmarks[gid] ? '★' : '☆'}
                  </button>
                </div>
              )
            })}
          </div>
        </>
      )}

      {openItem && (
        <Drawer
          item={openItem}
          meta={meta}
          idx={openIdx}
          total={filtered.length}
          onClose={() => setOpenIdx(-1)}
          onMove={move}
          bookmarked={!!bookmarks[openItem.id]}
          onBookmark={() => toggleBookmark(openItem.id)}
          status={progress[openItem.id]}
          onStatus={(s) => setStatus(openItem.id, s)}
        />
      )}
    </div>
  )
}

function Drawer({ item, meta, idx, total, onClose, onMove, bookmarked, onBookmark, status, onStatus }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <div>
            <div className="eyebrow" style={{ marginBottom: 6 }}>
              {meta.groupNames[item.group] || item.group} · #{item.n}
            </div>
            <div className="drawer-title">{item.title}</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className={`icon-btn ${bookmarked ? 'on' : ''}`}
              style={bookmarked ? { color: 'var(--warn)' } : undefined}
              onClick={onBookmark} title="Bookmark">
              {bookmarked ? '★' : '☆'}
            </button>
            <button className="icon-btn" onClick={onClose} title="Close (Esc)">✕</button>
          </div>
        </div>

        <div className="drawer-meta">
          <DifficultyPill value={item.difficulty} />
          {item.topic && <span className="pill">🏷️ {item.topic}</span>}
          {item.askedAt && <span className="pill">🏢 {item.askedAt}</span>}
        </div>

        <QADetail item={item} template={meta.template} />

        <div className="divider" />
        <div className="qa-label">How well did you know this?</div>
        <div className="flash-actions">
          <button className={`btn grade-review ${status === 'review' ? 'active' : ''}`} onClick={() => onStatus(status === 'review' ? null : 'review')}>Review</button>
          <button className={`btn grade-almost ${status === 'almost' ? 'active' : ''}`} onClick={() => onStatus(status === 'almost' ? null : 'almost')}>Almost</button>
          <button className={`btn grade-got ${status === 'got' ? 'active' : ''}`} onClick={() => onStatus(status === 'got' ? null : 'got')}>Got it</button>
        </div>

        <div className="drawer-nav">
          <button className="btn" onClick={() => onMove(-1)} disabled={idx <= 0}>← Prev</button>
          <span style={{ flex: 1, textAlign: 'center', alignSelf: 'center', color: 'var(--text-faint)', fontSize: '0.85rem' }}>
            {idx + 1} / {total}
          </span>
          <button className="btn" onClick={() => onMove(1)} disabled={idx >= total - 1}>Next →</button>
        </div>
      </div>
    </div>
  )
}
