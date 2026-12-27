import React from 'react'

// Wrap code-looking tokens in <code>. Conservative: only clear signals.
const TOKEN = new RegExp(
  [
    '@[A-Za-z][A-Za-z0-9_]*', // @Annotation
    '[A-Za-z_][A-Za-z0-9_]*\\([^)]{0,60}\\)', // method(), put("k","v")
    '[A-Za-z_][A-Za-z0-9_]*(?:\\.[A-Za-z_][A-Za-z0-9_]*)+', // a.b.c
    '(?:==|!=|->|>=|<=|&&|\\|\\|)', // operators
    '\\b[a-z][a-zA-Z0-9]*[A-Z][A-Za-z0-9]*\\b', // camelCase identifiers
  ].join('|'),
  'g',
)

let keyCounter = 0
export function inlineCode(text) {
  if (!text) return null
  const out = []
  let last = 0
  let m
  TOKEN.lastIndex = 0
  while ((m = TOKEN.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index))
    out.push(
      <code key={`c${keyCounter++}`}>{m[0]}</code>,
    )
    last = m.index + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

// Split "1. a 2. b 3. c" into ["a","b","c"]
export function splitSteps(text) {
  if (!text) return []
  const parts = text
    .split(/\s+(?=\d+\.\s)/)
    .map((s) => s.replace(/^\d+\.\s*/, '').trim())
    .filter(Boolean)
  return parts.length ? parts : [text]
}

// Split "- a - b - c" into ["a","b","c"]
export function splitBullets(text) {
  if (!text) return []
  const parts = text
    .split(/(?:^|\s)[-•]\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
  return parts
}

export function FieldText({ text, kind = 'text' }) {
  if (!text) return <p className="qa-body dim">—</p>
  if (kind === 'steps') {
    const steps = splitSteps(text)
    if (steps.length > 1) {
      return (
        <ol className="qa-body">
          {steps.map((s, i) => (
            <li key={i}>{inlineCode(s)}</li>
          ))}
        </ol>
      )
    }
  }
  if (kind === 'bullets') {
    const items = splitBullets(text)
    if (items.length > 1) {
      return (
        <ul className="qa-body">
          {items.map((s, i) => (
            <li key={i}>{inlineCode(s)}</li>
          ))}
        </ul>
      )
    }
  }
  return <p className="qa-body">{inlineCode(text)}</p>
}
