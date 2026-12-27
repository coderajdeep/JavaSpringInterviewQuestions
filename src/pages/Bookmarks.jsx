import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { COLLECTIONS, COLLECTION_MAP, loadCollection } from '../data/collections.js'
import { useApp } from '../store/AppContext.jsx'
import QADetail, { DifficultyPill } from '../components/QADetail.jsx'

export default function Bookmarks() {
  const { bookmarks, toggleBookmark, progress, resetProgress } = useApp()
  const ids = Object.keys(bookmarks)
  const [loaded, setLoaded] = useState({})
  const [expanded, setExpanded] = useState(null)

  const neededCollections = useMemo(
    () => [...new Set(ids.map((id) => id.split('-')[0]))].filter((c) => COLLECTION_MAP[c]),
    [ids],
  )

  useEffect(() => {
    let alive = true
    Promise.all(neededCollections.map((c) => loadCollection(c).then((d) => [c, d]))).then((entries) => {
      if (!alive) return
      setLoaded((prev) => ({ ...prev, ...Object.fromEntries(entries) }))
    })
    return () => { alive = false }
  }, [neededCollections.join(',')]) // eslint-disable-line react-hooks/exhaustive-deps

  const items = useMemo(() => {
    const out = []
    for (const id of ids) {
      const cid = id.split('-')[0]
      const data = loaded[cid]
      if (!data) continue
      const item = data.find((x) => x.id === id)
      if (item) out.push({ item, cid })
    }
    return out
  }, [ids, loaded])

  const progressCount = Object.keys(progress).length

  return (
    <div>
      <div className="eyebrow">Your syllabus</div>
      <h1 className="page-title">★ Bookmarks</h1>
      <p className="page-sub">
        Everything you starred, from every library — your personal study list. Star questions in Browse or
        Practice as you find the ones you can't answer cold.
      </p>

      {progressCount > 0 && (
        <div className="filters" style={{ justifyContent: 'space-between' }}>
          <span className="qa-body dim" style={{ fontSize: '0.87rem' }}>
            You've graded {progressCount} questions across all libraries.
          </span>
          <button className="btn sm ghost" onClick={() => { if (confirm('Clear all self-grades? Bookmarks are kept.')) resetProgress() }}>
            Reset progress
          </button>
        </div>
      )}

      {ids.length === 0 && (
        <div className="empty">
          <div style={{ fontSize: '2.4rem', marginBottom: 8 }}>☆</div>
          <p>No bookmarks yet.</p>
          <Link className="btn primary" to="/browse/top50" style={{ marginTop: 8 }}>Browse the Top 50</Link>
        </div>
      )}

      {ids.length > 0 && items.length === 0 && <div className="spinner" />}

      <div className="q-list">
        {items.map(({ item, cid }) => {
          const meta = COLLECTION_MAP[cid]
          const open = expanded === item.id
          const status = progress[item.id]
          return (
            <div key={item.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div className="q-row" style={{ border: 'none', borderRadius: 0 }}
                role="button" tabIndex={0}
                onClick={() => setExpanded(open ? null : item.id)}
                onKeyDown={(e) => { if (e.key === 'Enter') setExpanded(open ? null : item.id) }}>
                <span className={`status-dot ${status || ''}`} />
                <span className="q-n">{meta.short}</span>
                <span className="q-main">
                  <div className="q-title">{item.title}</div>
                  <div className="q-meta">
                    <DifficultyPill value={item.difficulty} />
                    <span className="q-topic">{meta.groupNames[item.group] || item.group}</span>
                  </div>
                </span>
                <button className="star on" title="Remove bookmark" onClick={(e) => { e.stopPropagation(); toggleBookmark(item.id) }}>★</button>
                <span style={{ color: 'var(--text-faint)', marginLeft: 4 }}>{open ? '▲' : '▼'}</span>
              </div>
              {open && (
                <div style={{ padding: '4px 18px 20px', borderTop: '1px solid var(--border-soft)' }}>
                  <div className="drawer-meta">
                    {item.askedAt && <span className="pill">🏢 {item.askedAt}</span>}
                    {item.topic && <span className="pill">🏷️ {item.topic}</span>}
                  </div>
                  <QADetail item={item} template={meta.template} />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
