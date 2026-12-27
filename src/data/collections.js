// Collection metadata + lazy loaders.
// Each collection maps to one parsed JSON file extracted from the source PDF pack.

export const COLLECTIONS = [
  {
    id: 'top50',
    name: 'Top 50 Most-Asked',
    short: 'Top 50',
    template: 'qa',
    count: 50,
    icon: '🔥',
    accent: '#ef4444',
    tagline: 'The week-of-interview file. ~70–80% of what actually gets asked.',
    blurb:
      'The highest value-per-minute questions in the whole pack. If you have five days, this is the file. Every answer is phrased the way you would actually say it out loud.',
    load: () => import('./top50.json'),
    groupOrder: ['Section A', 'Section B', 'Section C', 'Section D', 'Section E'],
    groupNames: {
      'Section A': 'The Hot 10',
      'Section B': 'Collections Deep Cuts',
      'Section C': 'Multithreading Traps',
      'Section D': 'Java 8+ Functional',
      'Section E': 'Java 17/21 Hot Topics',
    },
  },
  {
    id: 'top200',
    name: 'Top 200 Most-Asked',
    short: 'Top 200',
    template: 'qa',
    count: 200,
    icon: '🎯',
    accent: '#f59e0b',
    tagline: 'Frequency-tiered coverage for a 2–3 week runway.',
    blurb:
      'Organized by how often each question shows up — not by topic. Spend most of your budget on Tier S, work Tier A over a weekend, skim Tier B for senior "tell me more" follow-ups.',
    load: () => import('./top200.json'),
    groupOrder: ['Tier S', 'Tier A', 'Tier B'],
    groupNames: {
      'Tier S': 'Tier S · asked in 80%+',
      'Tier A': 'Tier A · asked in 50–80%',
      'Tier B': 'Tier B · asked in 25–50%',
    },
  },
  {
    id: 'core',
    name: 'Core Java Library',
    short: 'Core Library',
    template: 'qa',
    count: 770,
    icon: '📚',
    accent: '#6366f1',
    tagline: '13 chapters, fundamentals through Java 21. The deep-prep file.',
    blurb:
      'Systematic cover-to-cover preparation for a long runway. Fundamentals, OOP, exceptions, collections, concurrency, JVM internals, functional Java, and modern Java 17/21 features.',
    load: () => import('./core.json'),
    groupOrder: [
      'Chapter 1', 'Chapter 2', 'Chapter 3', 'Chapter 4', 'Chapter 5',
      'Chapter 6', 'Chapter 7', 'Chapter 8', 'Chapter 9', 'Chapter 10',
      'Chapter 11', 'Chapter 12', 'Chapter 13',
    ],
    groupNames: {
      'Chapter 1': 'Basics of Java',
      'Chapter 2': 'OOP Fundamentals',
      'Chapter 3': 'OOP Advanced',
      'Chapter 4': 'Exception Handling',
      'Chapter 5': 'Collections Framework',
      'Chapter 6': 'Strings & Regex',
      'Chapter 7': 'Multithreading & Concurrency',
      'Chapter 8': 'JVM Internals',
      'Chapter 9': 'File I/O & Serialization',
      'Chapter 10': 'Annotations & Reflection',
      'Chapter 11': 'JDBC & Database',
      'Chapter 12': 'Java 8+ Functional',
      'Chapter 13': 'Java 17/21 Modern',
    },
  },
  {
    id: 'spring',
    name: 'Spring + Hibernate + REST',
    short: 'Spring',
    template: 'qa',
    count: 160,
    icon: '🌱',
    accent: '#22c55e',
    tagline: 'Backend Java. Spring Boot 3.x / Spring 6 / Jakarta EE 9+.',
    blurb:
      'If your role is backend Java — and most are — this matters more than any other file. Targeted at exactly the stack teams run in 2026.',
    load: () => import('./spring.json'),
    groupOrder: [
      'Section 1', 'Section 2', 'Section 3', 'Section 4', 'Section 5', 'Section 6', 'Section 7',
    ],
    groupNames: {
      'Section 1': 'Spring Core',
      'Section 2': 'Spring Boot',
      'Section 3': 'Spring MVC + REST',
      'Section 4': 'Spring Security',
      'Section 5': 'Spring Data + JPA',
      'Section 6': 'Hibernate',
      'Section 7': 'REST Design',
    },
  },
  {
    id: 'scenario',
    name: 'Scenario Library',
    short: 'Scenarios',
    template: 'scenario',
    count: 800,
    icon: '🧩',
    accent: '#06b6d4',
    tagline: 'Round-2/3 code scenarios — debug, design, output, refactor.',
    blurb:
      'Real code that looks harmless and is not. Spot the bug, name the failure mode, and propose the fix the way you would in the interview room. This is where product-company rounds live.',
    load: () => import('./scenario.json'),
    groupOrder: [
      'Category 1', 'Category 2', 'Category 3', 'Category 4', 'Category 5', 'Category 6', 'Category 7',
    ],
    groupNames: {
      'Category 1': 'Debug This Code',
      'Category 2': 'Design This',
      'Category 3': 'What Will This Output',
      'Category 4': 'Memory & Performance',
      'Category 5': 'Concurrency Bugs',
      'Category 6': 'Refactor This',
      'Category 7': 'Real-World Tradeoffs',
    },
  },
]

export const COLLECTION_MAP = Object.fromEntries(COLLECTIONS.map((c) => [c.id, c]))

const cache = {}
export async function loadCollection(id) {
  if (cache[id]) return cache[id]
  const meta = COLLECTION_MAP[id]
  if (!meta) return []
  const mod = await meta.load()
  const data = mod.default || mod
  cache[id] = data
  return data
}

export function groupLabelFor(collectionId, groupKey) {
  const meta = COLLECTION_MAP[collectionId]
  return meta?.groupNames?.[groupKey] || groupKey
}

// Broad topic buckets. The source topics are far too granular (400–600 distinct
// values per library), so we categorize each item into a handful of themes for
// filtering. Order matters — the first matching rule wins.
export const TOPIC_CATEGORIES = [
  { label: 'Concurrency & Threads', rx: /concurren|thread|volatile|synchron|atomic|\block|deadlock|livelock|\brace\b|parallel|completablefuture|\bfutures?\b|executor|semaphore|countdownlatch|fork-?join|blocking\s?queue|\bcas\b|longadder|reentrant|\bjmm\b|memory model/ },
  { label: 'Collections', rx: /collection|hashmap|hashtable|linkedhashmap|navigablemap|\blists?\b|arraylist|linkedlist|arraydeque|\bsets?\b|hashset|treemap|treeset|\bmaps?\b|\bqueues?\b|deque|iterator|comparator|comparable|priorityqueue|\barrays?\b/ },
  { label: 'Strings & Regex', rx: /string|regex|\bchar\b|text block|stringbuilder|stringbuffer/ },
  { label: 'Streams & Functional', rx: /stream|lambda|functional|\boptional\b|collector|method reference|predicate|supplier|\bconsumer\b/ },
  { label: 'Modern Java (17/21)', rx: /record|sealed|pattern match|virtual thread|sequenced|switch expression|java 2[01]|java 1[567]|scopedvalue|modern java/ },
  { label: 'Exceptions', rx: /exception|\berror\b|try-with|try\/catch|throw|\bfinally\b|throwable|\bnpe\b|\boom\b/ },
  { label: 'OOP & Design Patterns', rx: /\boop\b|inherit|polymorph|encapsul|abstract|interface|overload|overrid|\bsolid\b|design pattern|singleton|factory|builder|equals|hashcode|object methods|immutab|constructor|inner class|nested class|default method|hierarchy|access design/ },
  { label: 'JVM & Memory', rx: /\bjvm\b|garbage|\bgc\b|\bmemory\b|\bheap\b|\bstack\b|classloader|class load|bytecode|\bjit\b|metaspace|profiling|diagnostics/ },
  { label: 'Generics & Type System', rx: /generic|type erasure|wildcard|type system|primitive|autobox|casting|enum/ },
  { label: 'Spring', rx: /spring|\bbean\b|autowir|dependency inj|injection|\bioc\b|@transactional|component scan|\bboot\b|autoconfig|actuator|\bprofile\b|stereotype|\baop\b|\bspel\b|\bscopes?\b/ },
  { label: 'Hibernate & JPA', rx: /hibernate|\bjpa\b|\bentity\b|\borm\b|\blazy\b|\beager\b|n\+1|persistence|criteria|\bhql\b|first-level|second-level/ },
  { label: 'REST & API', rx: /\brest\b|\bhttp\b|\bapi\b|endpoint|controller|\bmvc\b|\bjson\b|status code|idempoten|webflux/ },
  { label: 'Database & JDBC', rx: /jdbc|\bsql\b|database|connection pool|transaction|\bdao\b|resultset|metadata/ },
  { label: 'Annotations & Reflection', rx: /annotation|reflection|meta-annotation|\bproxy\b/ },
  { label: 'Language Basics', rx: /\bloops?\b|control flow|\boperators?\b|access modif|final keyword|compile vs run|\bnaming\b|\bpackages?\b|main method|\bvar\b|framework usage|best practices/ },
  { label: 'Performance & Architecture', rx: /performance|scalab|\bcache\b|rate limit|tradeoff|latency|throughput|architecture|distributed|serializ|resource management/ },
]

export function topicCategory(item) {
  // Match on the topic tag only — titles mention many types incidentally
  // (e.g. a functional-interface question whose title shows .map()), which
  // produces false positives. The topic field is the reliable signal.
  const s = (item.topic || '').toLowerCase()
  for (const c of TOPIC_CATEGORIES) if (c.rx.test(s)) return c.label
  return 'Other'
}

export const DIFFICULTY_ORDER = ['Easy', 'Easy-Medium', 'Medium', 'Medium-Hard', 'Hard']

export function difficultyBucket(d) {
  if (!d) return 'Medium'
  const s = d.toLowerCase()
  if (s.includes('hard')) return s.includes('medium') ? 'Medium-Hard' : 'Hard'
  if (s.includes('easy')) return s.includes('medium') ? 'Easy-Medium' : 'Easy'
  return 'Medium'
}
