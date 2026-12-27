import * as C from './content.js'

// Set data-libs="top50 spring" on <html> to ship only some of the libraries.
const only = document.documentElement.dataset.libs?.split(' ')
const LIBS = C.LIBS.filter((l) => !only || only.includes(l.id))
const LIB = Object.fromEntries(LIBS.map((l) => [l.id, l]))
const TOTAL = LIBS.reduce((n, l) => n + l.count, 0)
const LEVELS = ['Easy', 'Easy-Medium', 'Medium', 'Medium-Hard', 'Hard']
const GRADES = [['review', 'Review', 'bad'], ['almost', 'Almost', 'warn'], ['got', 'Got it', 'good']]
const PAGE = 100

const $ = (s, r = document) => r.querySelector(s)
const main = $('#main'), drawer = $('#drawer')
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const num = (n) => n.toLocaleString('en-US')
const libOf = (q) => LIB[q.id.split('-')[0]]
const groupName = (q) => libOf(q).groupNames[q.group] || q.group

/* ---------- Saved state ---------- */
const read = (k, d, s = 'localStorage') => { try { return JSON.parse(window[s].getItem('jsp.' + k)) ?? d } catch { return d } }
const save = (k, v, s = 'localStorage') => { try { window[s].setItem('jsp.' + k, JSON.stringify(v)) } catch { /* storage unavailable */ } }
const stars = read('bookmarks', {}), grades = read('progress', {})
const setGrade = (id, g) => { if (g) grades[id] = g; else delete grades[id]; save('progress', grades) }
function toggleStar(id) {
  if (stars[id]) delete stars[id]; else stars[id] = true
  save('bookmarks', stars); countStars()
}
const inSite = (o) => Object.keys(o).filter((id) => LIB[id.split('-')[0]])
const countStars = () => { $('#stars').textContent = inSite(stars).length || '' }

/* ---------- Data ---------- */
const cache = {}
function load(id) {
  if (id === 'all') return Promise.all(LIBS.map((l) => load(l.id))).then((a) => a.flat())
  return cache[id] ??= fetch(`data/${id}.json`)
    .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() })
    .catch((e) => { delete cache[id]; throw e })
}
const failed = `<div class="empty"><p>The questions could not be loaded. If you opened this file directly from disk, serve the folder over HTTP instead.</p><button class="btn" data-do="retry">Try again</button></div>`

/* ---------- Text formatting ---------- */
const TOKEN = /@[A-Za-z]\w*|\b(?!e\.g\b|i\.e\b)[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*\([^)]{0,60}\)|\b(?!e\.g\b|i\.e\b)[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)+|==|!=|->|>=|<=|&&|\|\||\b[a-z][a-zA-Z0-9]*[A-Z]\w*\b/g
function rich(text) {
  let out = '', last = 0
  for (const m of text.matchAll(TOKEN)) { out += esc(text.slice(last, m.index)) + `<code>${esc(m[0])}</code>`; last = m.index + m[0].length }
  return out + esc(text.slice(last))
}
const unquote = (s) => { const m = s.trim().match(/^"\s*([^"]*)"$/); return m ? m[1].trim() : s.trim() }
// Only split where the numbers run 1, 2, 3… so "since Java 21. Then" stays whole.
function steps(text) {
  const parts = []; let want = 1, from = 0
  for (const m of text.matchAll(/(?:^|\s)(\d+)\.\s/g)) {
    if (+m[1] !== want) continue
    parts.push(text.slice(from, m.index)); from = m.index + m[0].length; want++
  }
  parts.push(text.slice(from))
  return parts.map(unquote).filter(Boolean)
}
const bullets = (text) => text.split(/(?:^|\s)[-•]\s+(?!\d+(?:[\s).,;]|$))/).map((s) => s.trim()).filter(Boolean)
function body(text, kind) {
  const items = kind === 'steps' ? steps(text) : kind === 'bullets' ? bullets(text) : []
  if (items.length < 2) return `<p>${rich(items[0] || text)}</p>`
  const tag = kind === 'steps' ? 'ol' : 'ul'
  return `<${tag}>${items.map((i) => `<li>${rich(i)}</li>`).join('')}</${tag}>`
}
const JAVA = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(@\w+)|\b(abstract|boolean|break|byte|case|catch|char|class|continue|default|do|double|else|enum|extends|final|finally|float|for|if|implements|import|instanceof|int|interface|long|new|null|package|permits|private|protected|public|record|return|sealed|short|static|super|switch|synchronized|this|throw|throws|true|false|try|var|void|volatile|while|yield)\b/g
function code(src) {
  let out = '', last = 0
  for (const m of src.matchAll(JAVA)) {
    out += esc(src.slice(last, m.index)) + `<span class="${m[1] ? 'c' : m[2] ? 's' : m[3] ? 'a' : 'k'}">${esc(m[0])}</span>`
    last = m.index + m[0].length
  }
  return `<div class="code"><button data-do="copy">Copy</button><pre tabindex="0">${out + esc(src.slice(last))}</pre></div>`
}

/* ---------- Shared pieces ---------- */
const level = (d) => `<span class="pill ${d.startsWith('Easy') ? 'd1' : d.endsWith('Hard') ? 'd3' : 'd2'}">${esc(d)}</span>`
const star = (id) => `<button class="star" data-do="star" data-id="${esc(id)}" aria-pressed="${!!stars[id]}" aria-label="Star this question">${stars[id] ? '★' : '☆'}</button>`
const options = (list, now) => list.map(([v, t]) => `<option value="${esc(v)}"${v === now ? ' selected' : ''}>${esc(t)}</option>`).join('')
const gradeRow = (now, act) => `<div class="grade">${GRADES.map(([g, t, k]) => `<button class="btn" style="--k:var(--${k})" data-do="${act}" data-g="${g}" aria-pressed="${now === g}">${t}</button>`).join('')}</div>`

// [field, heading, layout, box colour]
const QA = [['question', 'The question'], ['answer30', '30-second answer', '', 'accent'], ['steps', 'Say this out loud', 'steps'],
  ['edgeCases', 'Edge cases to mention', 'bullets', 'warn'], ['whatNotToSay', 'What not to say', 'bullets', 'bad'], ['followUp', 'Likely follow-up', '', 'good']]
const SCENARIO = [['code', 'The code', 'code'], ['interviewerPrompt', "The interviewer's prompt", '', 'accent'], ['thinkingOutLoud', 'Thinking out loud', 'steps'],
  ['actualBug', 'The actual bug', '', 'bad'], ['fix', 'The fix', 'bullets', 'good'], ['edgeCases', 'Edge cases', 'bullets', 'warn'],
  ['whatNotToSay', 'What not to say', 'bullets', 'bad'], ['followUp', 'Likely follow-up', '', 'good']]
const detail = (q, skip = []) => `<div class="qa">${(libOf(q).template === 'scenario' ? SCENARIO : QA)
  .filter(([f]) => q[f] && !skip.includes(f))
  .map(([f, title, kind, box]) => `<section${box ? ` class="box" style="--k:var(--${box})"` : ''}><h3>${title}</h3>${kind === 'code' ? code(q[f]) : body(q[f], kind)}</section>`).join('')}</div>`
const meta = (q) => `<div class="meta">${level(q.difficulty)}${q.topic ? `<span class="pill">${esc(q.topic)}</span>` : ''}${q.askedAt ? `<span class="pill">Asked at: ${esc(q.askedAt)}</span>` : ''}</div>`
const rows = (list, showLib) => `<ul class="list">${list.map((q) => `<li><button class="open" data-do="open" data-id="${esc(q.id)}"><span class="dot ${grades[q.id] || ''}" title="${grades[q.id] || 'not graded'}"></span><strong>${esc(q.title)}</strong><small>${showLib ? esc(libOf(q).short) + ' · ' : ''}#${q.n} · ${esc(q.difficulty)} · ${esc(q.topic)}</small></button>${star(q.id)}</li>`).join('')}</ul>`
function meter(id) {
  const mine = Object.entries(grades).filter(([k]) => k.startsWith(id + '-')).map(([, g]) => g)
  return `<div class="meter">${['got', 'almost', 'review'].map((g) => `<i class="${g}" style="width:${mine.filter((x) => x === g).length / LIB[id].count * 100}%"></i>`).join('')}</div><span class="small dim">${mine.length ? `${mine.length} of ${LIB[id].count} graded` : 'Not started'}</span>`
}
const note = (title, text) => `<div class="card"><h3>${esc(title)}</h3><p class="dim">${rich(text)}</p></div>`

/* ---------- Home ---------- */
let tryQ
function home() {
  const done = inSite(grades), first = LIBS[0]
  main.innerHTML = `<section class="hero"><div>
    <h1>Walk into your next Java interview already having heard the question</h1>
    <p class="sub">${num(TOTAL)} interview questions on core Java, concurrency${LIB.spring ? ', Spring Boot 3 and Hibernate' : ' and modern Java'}${LIB.scenario ? ', plus round-two code scenarios' : ''}. Each has a 30-second answer, the reasoning to say out loud, edge cases, and the lines that get you downgraded.</p>
    <div class="row"><a class="btn main" href="#browse-${first.id}">Start with the ${esc(first.short)}</a><a class="btn" href="#practice-${first.id}">Practise with flashcards</a></div>
  </div><div class="card try" id="try"><p class="dim">Loading a question…</p></div></section>
  <div class="stats"><div><b>${num(TOTAL)}</b>questions</div><div><b>${num(done.length)}</b>graded</div><div><b>${num(done.filter((i) => grades[i] === 'got').length)}</b>marked “got it”</div><div><b>${num(inSite(stars).length)}</b>starred</div></div>
  <h2>${LIBS.length > 1 ? 'Pick a library' : 'The library'}</h2>
  <div class="grid">${LIBS.map((l) => `<a class="card lib" style="--c:${l.accent}" href="#browse-${l.id}"><header><h3>${esc(l.name)}</h3><b>${l.count}</b></header><p class="dim">${esc(l.tagline)}</p>${meter(l.id)}</a>`).join('')}</div>
  <h2>What changed in 2026</h2>
  <div class="grid">${C.SHIFTS_2026.slice(0, 4).map((s) => note(s.title, s.body)).join('')}</div>
  <p style="margin-top:18px"><a class="btn" href="#insights">See the topic heatmap and study plan</a></p>`
  load(first.id).then((d) => { tryQ ??= d[Math.floor(Math.random() * Math.min(10, d.length))]; drawTry(false) })
    .catch(() => { if ($('#try')) $('#try').innerHTML = failed })
}
function drawTry(shown) {
  const el = $('#try'); if (!el) return
  el.innerHTML = `<div class="row"><span class="dim small" style="flex:1">Could you answer this cold?</span>${level(tryQ.difficulty)}</div>
  <blockquote>${rich(unquoteAll(tryQ.question || tryQ.interviewerPrompt))}</blockquote>
  ${shown ? `<p>${rich(tryQ.answer30 || tryQ.actualBug || '')}</p><div class="row"><button class="btn main" data-do="open" data-id="${esc(tryQ.id)}">See the full answer</button><button class="btn" data-do="another">Another one</button></div>`
    : `<p class="dim">Say your answer out loud first.</p><div class="row"><button class="btn main" data-do="reveal-try">Show the 30-second answer</button><button class="btn" data-do="another">Another one</button></div>`}`
}
const unquoteAll = (s = '') => s.replace(/^"\s*|"\s*$/g, '')

/* ---------- Browse ---------- */
const fresh = { group: '', theme: '', diff: '', grade: '', q: '' }
let view = { page: '', lib: '' }, f = { ...fresh }, data = [], shown = [], limit = PAGE
async function browse(lib) {
  const l = LIB[lib], title = l ? l.name : 'All libraries'
  f = { ...fresh, ...read('filters.' + lib, {}, 'sessionStorage') }; limit = PAGE; data = []
  main.innerHTML = `<h1>${esc(title)}</h1><p class="sub">${esc(l ? l.blurb : 'Search every question at once.')}</p>
  ${LIBS.length > 1 ? `<div class="chips">${[...LIBS, { id: 'all', short: 'All', count: TOTAL }].map((x) => `<a class="chip" href="#browse-${x.id}"${x.id === lib ? ' aria-current="page"' : ''}>${esc(x.short)} <span>${num(x.count)}</span></a>`).join('')}</div>` : ''}
  <div class="filters"><input type="search" id="q" aria-label="Search questions" placeholder="Search ${num(l ? l.count : TOTAL)} questions" value="${esc(f.q)}"><select id="theme-f" aria-label="Topic"></select><select id="diff" aria-label="Difficulty"></select><select id="grade" aria-label="Your grade"></select></div>
  ${l ? `<div class="chips">${[['', 'All sections', l.count], ...l.groupOrder.map((g) => [g, l.groupNames[g] || g, l.groupCounts[g] || 0])].map(([g, t, n]) => `<button class="chip" data-do="group" data-g="${esc(g)}" aria-pressed="${f.group === g}">${esc(t)} <span>${n}</span></button>`).join('')}</div>` : ''}
  <div id="results" aria-live="polite"><p class="empty">Loading questions…</p></div>`
  let d
  try { d = await load(lib) } catch { if (view.page === 'browse' && view.lib === lib) $('#results').innerHTML = failed; return }
  if (view.page !== 'browse' || view.lib !== lib) return
  data = d
  const tally = (key) => d.reduce((m, q) => (m[q[key]] = (m[q[key]] || 0) + 1, m), {})
  const t = tally('theme'), lv = tally('difficulty')
  $('#theme-f').innerHTML = options([['', 'All topics'], ...C.THEMES.filter((x) => t[x]).map((x) => [x, `${x} (${t[x]})`])], f.theme)
  $('#diff').innerHTML = options([['', 'All difficulties'], ...[...LEVELS, ...Object.keys(lv).filter((x) => !LEVELS.includes(x))].filter((x) => lv[x]).map((x) => [x, `${x} (${lv[x]})`])], f.diff)
  $('#grade').innerHTML = options([['', 'Any grade'], ['none', 'Not graded'], ['review', 'Review'], ['almost', 'Almost'], ['got', 'Got it']], f.grade)
  results()
}
const hay = (q) => q._h ??= [q.title, q.topic, q.question, q.answer30, q.interviewerPrompt, q.actualBug, q.code].join(' ').toLowerCase()
function results() {
  const words = f.q.trim().toLowerCase().split(/\s+/).filter(Boolean)
  shown = data.filter((q) => (!f.group || q.group === f.group) && (!f.theme || q.theme === f.theme) && (!f.diff || q.difficulty === f.diff)
    && (!f.grade || (grades[q.id] || 'none') === f.grade) && words.every((w) => hay(q).includes(w)))
  save('filters.' + view.lib, f, 'sessionStorage')
  const any = Object.values(f).some(Boolean)
  $('#results').innerHTML = shown.length
    ? `<div class="row small dim" style="min-height:44px"><span>${num(shown.length)} ${shown.length === 1 ? 'question' : 'questions'}</span>${any ? '<button class="btn" data-do="clear">Clear filters</button>' : ''}</div>${rows(shown.slice(0, limit), view.lib === 'all')}${shown.length > limit ? `<button class="btn more" data-do="more">Show ${Math.min(PAGE, shown.length - limit)} more</button>` : ''}`
    : `<div class="empty"><p>No questions match those filters.</p><button class="btn" data-do="clear">Clear filters</button></div>`
}

/* ---------- Question drawer ---------- */
let deckList = [], at = 0, back = 'home'
function drawDrawer() {
  const q = deckList[at]
  drawer.innerHTML = `<div class="dhead"><div><p class="dim small">${esc(libOf(q).short)} · ${esc(groupName(q))} · #${q.n}</p><h2 id="dtitle">${esc(q.title)}</h2></div>${star(q.id)}<button class="icon" data-do="close" aria-label="Close">✕</button></div>
  ${meta(q)}${detail(q)}<div class="ask"><h3>How well did you know this?</h3>${gradeRow(grades[q.id], 'grade')}</div>
  <div class="pager"><button class="btn" data-do="move" data-d="-1"${at ? '' : ' disabled'}>Previous</button><span class="dim small">${at + 1} of ${num(deckList.length)}</span><button class="btn" data-do="move" data-d="1"${at < deckList.length - 1 ? '' : ' disabled'}>Next</button></div>`
  drawer.scrollTop = 0
}
async function openQ(id) {
  let list = view.page === 'bookmarks' ? marked : view.page === 'browse' ? shown : []
  if (!list.some((q) => q.id === id)) { try { list = await load(id.split('-')[0]) } catch { return } }
  if (location.hash !== '#q-' + id) return
  at = list.findIndex((q) => q.id === id); if (at < 0) return
  deckList = [...list]; drawDrawer()
  if (!drawer.open) drawer.showModal()
}
function move(d) {
  if (!deckList[at + d]) return
  at += d; drawDrawer()
  try { history.replaceState(null, '', '#q-' + deckList[at].id) } catch { /* address bar stays put */ }
}
drawer.addEventListener('close', () => {
  if (location.hash.startsWith('#q-')) location.hash = back
  if (view.page === 'browse' && data.length) results(); else if (view.page === 'bookmarks') bookmarks()
})
drawer.addEventListener('click', (e) => { if (e.target === drawer) drawer.close() })

/* ---------- Practice ---------- */
let P = read('deck', null), pool = [], PF = { group: '', scope: 'all' }
async function practice(lib) {
  const l = LIB[lib]; PF = { group: '', scope: 'all' }; pool = []; data = []
  if (P && P.lib !== lib) P = null
  main.innerHTML = `<div class="flash"><h1>Flashcards</h1><p class="sub">Say your 30-second answer out loud, then reveal. Grade yourself honestly: only cards below “Got it” are worth coming back to.</p>
  <div class="setup"><select id="p-lib" aria-label="Library">${options([...LIBS.map((x) => [x.id, `${x.name} (${x.count})`]), ...(LIBS.length > 1 ? [['all', `All libraries (${num(TOTAL)})`]] : [])], lib)}</select>
  <select id="p-group" aria-label="Section">${options([['', 'All sections'], ...(l ? l.groupOrder.map((g) => [g, l.groupNames[g] || g]) : [])], '')}</select>
  <select id="p-scope" aria-label="Which cards">${options([['all', 'Everything'], ['open', 'Not yet “got it”'], ['stars', 'Starred only']], 'all')}</select></div>
  <div class="row"><button class="btn main" id="p-start" data-do="start" disabled>Loading cards…</button><span id="p-none" class="dim small"></span></div><div id="card"></div></div>`
  let d
  try { d = await load(lib) } catch { if (view.page === 'practice' && view.lib === lib) $('#card').innerHTML = failed; return }
  if (view.page !== 'practice' || view.lib !== lib) return
  data = d; setPool(); drawCard()
}
function setPool() {
  pool = data.filter((q) => (!PF.group || q.group === PF.group) && (PF.scope !== 'stars' || stars[q.id]) && (PF.scope !== 'open' || grades[q.id] !== 'got'))
  const b = $('#p-start'); b.disabled = !pool.length
  b.textContent = `${P ? 'New deck' : 'Start'}: shuffle ${num(pool.length)} ${pool.length === 1 ? 'card' : 'cards'}`
  $('#p-none').textContent = pool.length ? '' : PF.scope === 'stars' ? 'Star a few questions in Browse first.' : 'Nothing left in this selection.'
}
function start() {
  const ids = pool.map((q) => q.id)
  for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]] }
  P = { lib: view.lib, ids, pos: 0, open: false, tally: { got: 0, almost: 0, review: 0 } }
  setPool(); drawCard()
}
function drawCard() {
  save('deck', P)
  const el = $('#card'); if (!P) { el.innerHTML = ''; return }
  const n = P.ids.length, q = data.find((x) => x.id === P.ids[P.pos])
  if (!q) {
    el.innerHTML = `<div class="card" style="margin-top:24px"><h2 style="margin-top:0">Deck complete</h2><p class="dim">You went through ${num(n)} ${n === 1 ? 'card' : 'cards'}.</p><div class="stats" style="grid-template-columns:repeat(3,1fr);margin:18px 0">${[...GRADES].reverse().map(([g, t]) => `<div style="border-top:0"><b>${P.tally[g]}</b>${t}</div>`).join('')}</div><button class="btn main" data-do="start">Shuffle again</button></div>`
    return
  }
  const sc = libOf(q).template === 'scenario'
  el.innerHTML = `<div class="prog"><span>${P.pos + 1} / ${num(n)}</span><div class="meter">${['got', 'almost', 'review'].map((g) => `<i class="${g}" style="width:${P.tally[g] / n * 100}%"></i>`).join('')}</div><span class="dim small">${P.tally.got} got it</span></div>
  <article class="card"><div class="top2"><span class="pill">${esc(groupName(q))} · #${q.n}</span>${level(q.difficulty)}${star(q.id)}</div>
  <p class="fq">${rich(unquoteAll(q.question || q.interviewerPrompt || q.title))}</p>${sc && q.code ? code(q.code) : ''}
  ${P.open ? `${detail(q, ['question', 'interviewerPrompt', 'code'])}<div class="ask"><h3>How did you do?</h3>${gradeRow('', 'grade-card')}<p class="dim small" style="margin-top:12px">Keys: <kbd>1</kbd> review, <kbd>2</kbd> almost, <kbd>3</kbd> got it</p></div>`
    : `<button class="btn main" data-do="reveal">Show answer</button> <span class="dim small">or press <kbd>Space</kbd></span>`}</article>`
}
function gradeCard(g) {
  if (!P?.open || !P.ids[P.pos]) return
  setGrade(P.ids[P.pos], g); P.tally[g]++; P.pos++; P.open = false
  setPool(); drawCard(); $('#card').scrollIntoView({ block: 'start' })
}

/* ---------- Starred ---------- */
let marked = [], sure = false
async function bookmarks() {
  const ids = inSite(stars), n = inSite(grades).length
  const head = `<h1>Starred questions</h1><p class="sub">Your personal syllabus: everything you could not answer cold.</p>`
  const reset = n ? `<div class="row" style="margin-top:28px"><span class="dim small">You have graded ${num(n)} ${n === 1 ? 'question' : 'questions'}.</span><button class="btn" data-do="reset">${sure ? 'Really clear all grades?' : 'Clear all grades'}</button></div>` : ''
  if (!ids.length) { marked = []; main.innerHTML = `${head}<div class="empty"><p>Nothing starred yet. Use the ☆ beside any question.</p><a class="btn main" href="#browse-${LIBS[0].id}">Browse the ${esc(LIBS[0].short)}</a></div>${reset}`; return }
  try { await Promise.all([...new Set(ids.map((i) => i.split('-')[0]))].map(load)).then((a) => { marked = a.flat().filter((q) => stars[q.id]) }) } catch { main.innerHTML = head + failed; return }
  if (view.page === 'bookmarks') main.innerHTML = head + rows(marked, true) + reset
}

/* ---------- Insights and cheatsheet ---------- */
const fromPack = '<p class="from">From the 2026 hiring report in the prep pack.</p>', fromEditor = '<p class="from">Editor’s own analysis, not from the pack.</p>'
function insights() {
  const H = C.HEATMAP
  main.innerHTML = `<h1>Where to spend your prep hours</h1><p class="sub">What the 2026 hiring cycle asks, by company type, followed by a study plan.</p>
  <h2>How often each topic comes up</h2>${fromPack}
  <div class="card scroll"><table class="heat"><thead><tr><th>Topic</th>${H.columns.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${H.rows.map(([t, ...v]) => `<tr><td>${esc(t)}</td>${v.map((x) => `<td><b>${x}%</b><span style="width:${x}%"></span></td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <h2>What each company type asks</h2>${fromPack}<div class="grid">${C.SEGMENTS.map((s) => `<div class="card"><h3>${esc(s.name)}</h3><p class="small dim">${esc(s.examples)}</p><p style="margin-top:8px">${rich(s.focus)}</p></div>`).join('')}</div>
  <h2>Five shifts this year</h2>${fromPack}<div class="grid">${C.SHIFTS_2026.map((s) => note(s.title, s.body)).join('')}</div>
  <h2>What is in and what is out</h2>${fromPack}<div class="grid"><div class="card"><h3>New Java 17/21 questions, most frequent first</h3><ol>${C.MODERN_JAVA_QS.map((q) => `<li>${esc(q)}</li>`).join('')}</ol>${LIB.core ? '<p style="margin-top:16px"><button class="btn" data-do="drill">Browse Java 17/21 in the Core Library</button></p>' : ''}</div>
  <div class="card fade"><h3>No longer worth your prep time</h3><ul>${C.FADING.map((q) => `<li>${esc(q.replace(/\*/g, ''))}</li>`).join('')}</ul></div></div>
  <h2>Learn topics in this order</h2>${fromEditor}<div class="grid tight">${C.CONCEPT_MAP.map((r, i) => `<div class="card"><p class="small dim">Layer ${i + 1}</p><h3>${esc(r.tier)}</h3><div class="tags">${r.topics.map((t) => `<span class="pill">${esc(t)}</span>`).join('')}</div></div>`).join('')}</div>
  <h2>A study plan in five sessions</h2>${fromEditor}<div class="grid">${C.EDITOR_STUDY_PLAN.map((p) => note(p.phase, p.detail)).join('')}</div>
  <h2>Six answers that quietly downgrade you</h2>${fromEditor}<div class="grid">${C.EDITOR_PITFALLS.map((p) => `<div class="box" style="--k:var(--bad)"><h3 style="color:var(--bad)">${esc(p.q)}</h3><p style="margin-top:8px">${rich(p.why)}</p></div>`).join('')}</div>
  <h2>Getting the most from this site</h2><ul>${C.EDITOR_APP_TIPS.map((t) => `<li>${esc(t.replace('Bookmarks page', 'Starred page'))}</li>`).join('')}</ul>`
}
function cheatsheet() {
  main.innerHTML = `<h1>The day-of cheatsheet</h1><p class="sub">Read it once before you walk in. It prints cleanly from your browser’s print menu.</p>
  <div class="grid" style="align-items:start">${C.CHEAT_TABLES.map((t) => `<div class="card"><h3>${esc(t.title)}</h3><div class="scroll"><table class="kv"><thead><tr>${t.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c) => `<td>${rich(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`).join('')}</div>
  <h2>Code you should be able to write cold</h2><div class="grid" style="align-items:start">${C.CHEAT_CODE.map((c) => `<div><h3 style="margin-bottom:10px">${esc(c.title)}</h3>${code(c.code)}</div>`).join('')}</div>
  <h2>In the room</h2><ul>${C.CHEAT_TIPS.map((t) => `<li>${rich(t)}</li>`).join('')}</ul>`
}

/* ---------- Routing: #home, #browse-core, #practice-spring, #q-<id> ---------- */
const PAGES = { home, browse, practice, insights, cheatsheet, bookmarks }
function show(page, lib = '') {
  if (view.page === page && view.lib === lib) return
  view = { page, lib }; back = page + (lib ? '-' + lib : ''); sure = false
  document.querySelectorAll('.top nav a').forEach((a) => { if ((a.dataset.p || a.hash.slice(1)) === page) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current') })
  PAGES[page](lib); window.scrollTo(0, 0)
}
function route() {
  const h = location.hash.slice(1)
  if (h === 'main') return
  if (h.startsWith('q-')) {
    const id = h.slice(2), lib = id.split('-')[0]
    if (!LIB[lib]) return show('home')
    if (!view.page) show('browse', lib)
    return openQ(id)
  }
  if (drawer.open) drawer.close()
  const [page, lib] = h.split('-')
  if (page === 'browse' || page === 'practice') return show(page, LIB[lib] || (lib === 'all' && LIBS.length > 1) ? lib : LIBS[0].id)
  show(Object.hasOwn(PAGES, page) ? page : 'home')
}
addEventListener('hashchange', route)

/* ---------- Events ---------- */
const DO = {
  open: (b) => { location.hash = 'q-' + b.dataset.id },
  close: () => drawer.close(),
  move: (b) => move(+b.dataset.d),
  star: (b) => {
    const id = b.dataset.id; toggleStar(id)
    document.querySelectorAll(`.star[data-id="${CSS.escape(id)}"]`).forEach((s) => { s.setAttribute('aria-pressed', !!stars[id]); s.textContent = stars[id] ? '★' : '☆' })
  },
  grade: (b) => {
    const id = deckList[at].id, g = grades[id] === b.dataset.g ? null : b.dataset.g; setGrade(id, g)
    drawer.querySelectorAll('.grade .btn').forEach((x) => x.setAttribute('aria-pressed', x.dataset.g === g))
  },
  group: (b) => { f.group = b.dataset.g; limit = PAGE; main.querySelectorAll('[data-do=group]').forEach((x) => x.setAttribute('aria-pressed', x === b)); if (data.length) results() },
  more: () => { limit += PAGE; results() },
  clear: () => { save('filters.' + view.lib, {}, 'sessionStorage'); browse(view.lib) },
  retry: () => { const v = view; view = { page: '' }; show(v.page, v.lib) },
  copy: (b) => navigator.clipboard.writeText(b.nextSibling.textContent).then(() => { b.textContent = 'Copied' }, () => { b.textContent = 'Select to copy' }).then(() => setTimeout(() => { b.textContent = 'Copy' }, 1600)),
  start, reveal: () => { P.open = true; drawCard() },
  'grade-card': (b) => gradeCard(b.dataset.g),
  'reveal-try': () => drawTry(true),
  another: () => load(LIBS[0].id).then((d) => { const o = d.filter((q) => q !== tryQ); tryQ = o[Math.floor(Math.random() * o.length)]; drawTry(false) }),
  drill: () => { save('filters.core', { group: 'Chapter 13' }, 'sessionStorage'); location.hash = 'browse-core' },
  reset: () => { if (sure) { Object.keys(grades).forEach((k) => delete grades[k]); save('progress', grades) } sure = !sure; bookmarks() },
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (b) DO[b.dataset.do]?.(b) })
let wait
main.addEventListener('input', (e) => { if (e.target.id === 'q') { f.q = e.target.value; clearTimeout(wait); wait = setTimeout(() => { if (view.page === 'browse' && data.length) { limit = PAGE; results() } }, 120) } })
main.addEventListener('change', (e) => {
  const { id, value } = e.target, key = { 'theme-f': 'theme', diff: 'diff', grade: 'grade' }[id]
  if (key) { f[key] = value; limit = PAGE; results() }
  if (id === 'p-lib') location.hash = 'practice-' + value
  if (id === 'p-group' || id === 'p-scope') { PF[id.slice(2)] = value; if (data.length) setPool() }
})
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,select')) return
  if (drawer.open) { if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1); return }
  if (e.key === '/' && $('#q')) { e.preventDefault(); $('#q').focus() }
  if (view.page !== 'practice' || !P || !data.length) return
  if (e.key === ' ' && !P.open && P.ids[P.pos] && !e.target.closest?.('button,a')) { e.preventDefault(); DO.reveal() }
  const g = GRADES[+e.key - 1]; if (g) gradeCard(g[0])
})
$('#skip').addEventListener('click', (e) => { e.preventDefault(); main.focus() })
$('#theme').addEventListener('click', () => {
  const root = document.documentElement, now = root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  root.dataset.theme = now === 'dark' ? 'light' : 'dark'; save('theme', root.dataset.theme)
})

$('#foot').textContent = `${num(TOTAL)} questions in ${LIBS.length} ${LIBS.length === 1 ? 'library' : 'libraries'}.`
countStars(); route()
