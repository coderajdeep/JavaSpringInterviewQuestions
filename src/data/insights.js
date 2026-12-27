// Curated content. Two provenances, kept explicit throughout the UI:
//  - source: distilled from the interview-prep PDF pack
//  - editor: added analysis & suggestions (labelled "Editor's Insight" in the UI)

// ── Frequency heatmap (from Top 200 front matter) ───────────────────────────
export const HEATMAP = {
  columns: ['Service MNCs', 'Product Co', 'Startup / GCC'],
  rows: [
    ['OOP fundamentals', 100, 95, 85],
    ['Collections', 95, 95, 85],
    ['String / immutability', 90, 80, 70],
    ['Exception handling', 85, 75, 70],
    ['Concurrency basics', 75, 95, 90],
    ['Concurrency advanced', 30, 85, 75],
    ['Spring core', 60, 90, 95],
    ['Hibernate / JPA', 55, 80, 70],
    ['JVM internals', 30, 75, 70],
    ['Java 8 functional', 70, 90, 80],
    ['Java 17/21 modern', 40, 80, 65],
    ['Design patterns', 40, 65, 50],
    ['JDBC / SQL', 60, 50, 45],
    ['Reflection / annotations', 25, 55, 50],
    ['File I/O & serialization', 30, 35, 30],
  ],
}

// ── The five big shifts of 2026 (from "What Changed in 2026") ───────────────
export const SHIFTS_2026 = [
  {
    title: 'Virtual threads went mainstream',
    body:
      'From preview-curiosity to standard senior-backend topic. Java 21 made them GA; Spring Boot 3.2 flipped them on with one config flag. If you cannot talk about pinning, structured concurrency, and when virtual threads HURT (CPU-bound work), you are behind.',
  },
  {
    title: 'Spring Boot 3 / Jakarta migration replaced "what\'s new in Java 8"',
    body:
      'Most candidates now come from Spring Boot 3 codebases. "Explain Spring beans" grew into "you upgraded 2.7 → 3.0 — what broke?" (answer starts with javax.* → jakarta.*).',
  },
  {
    title: 'Service-MNC fresher hiring is down ~30–40%',
    body:
      'Coding rounds at TCS/Infosys/Cognizant got more selective. Clearing the 2024 cutoff is no longer enough — panels now filter at 70%+ where 50% used to pass.',
  },
  {
    title: 'Product companies pay 1.4–1.8× the 2023 rate',
    body:
      'A war for proven mid-to-senior backend talent, especially fintech, commerce, and AI-adjacent firms. Negotiation leverage in this segment is unusually high right now.',
  },
  {
    title: 'System design moved to round 2, not round 4',
    body:
      'Product companies push design questions much earlier — selecting for "can you architect", not just "can you implement". Rate limiter and notification-system designs are the two most-asked.',
  },
]

// Java 17/21 questions that did not exist 18 months ago (ordered by frequency)
export const MODERN_JAVA_QS = [
  'Virtual threads vs platform threads — walk me through the difference',
  'What is "pinning" for virtual threads, and when does it happen?',
  'How would you migrate a Tomcat-thread-pool app to virtual threads?',
  'Structured concurrency vs CompletableFuture chains — what problem does it solve?',
  'What is a record? When should you NOT use one?',
  'Pattern matching for switch with sealed types',
  'Sealed classes — design a small hierarchy',
  'Java 17 vs Java 21 from a developer\'s perspective',
  'Sequenced collections — why were they added in 21?',
  'How does Spring Boot 3 use virtual threads?',
  'ScopedValue vs ThreadLocal — when is each better?',
  'G1 vs generational ZGC',
  'Text blocks — show an SQL embed',
  'Record with a compact constructor for validation',
  'Switch expressions vs statements — when each?',
]

// Topics that are wasted prep time in 2026
export const FADING = [
  'XML configuration in Spring',
  'Struts / JSF / EJB internals',
  'Servlet API & JSP deep-dives',
  'Java 8 streams *basics* (assumed, not asked)',
  'CMS garbage collector (removed in Java 14)',
  'The Vector class (trick question only)',
  'Pure SQL joins/indexes inside Java rounds',
]

// Company-segment focus (from the intel report)
export const SEGMENTS = [
  {
    name: 'Service MNC',
    examples: 'TCS · Infosys · Wipro · Accenture · Cognizant',
    focus:
      'OOP + Collections + Exceptions in round 1 (now with follow-ups). Round 2 is Spring Boot 3 autoconfiguration and @Transactional depth. Coding cutoff moved to 70%+.',
  },
  {
    name: 'Indian Product Co',
    examples: 'Razorpay · Cred · Swiggy · Meesho · Zerodha · Groww',
    focus:
      'Distributed-systems fundamentals at mid-senior. "Design a rate limiter" and "design a notification system" are top asks. Concurrency depth + virtual threads expected. Idempotency for payments.',
  },
  {
    name: 'GCC',
    examples: 'Walmart Labs · Target · JP Morgan · Wells Fargo',
    focus:
      'Treat like a product company. Add system-design questions. Cloud + CI/CD + observability (Datadog, Prometheus) increasingly named directly.',
  },
  {
    name: 'Startup',
    examples: 'Seed / Series A → Series B+',
    focus:
      'Ship end-to-end. Full-stack + DevOps awareness, tradeoff sensitivity ("good enough, fast"). "What would you build first?" is the signature question. AI-infra startups now hire Java for orchestration/inference layers.',
  },
]

// ── EDITOR'S INSIGHTS (added analysis, not from the pack) ────────────────────
export const EDITOR_STUDY_PLAN = [
  {
    phase: 'Days 1–2 · Recognition',
    detail:
      'Read Top 50 cover to cover once — do not memorize, read for recognition. Star every question you could not answer cold in 30 seconds. Those stars become your real syllabus.',
  },
  {
    phase: 'Days 3–4 · Depth on the gaps',
    detail:
      'Open only your starred questions in the matching Core Library chapter. Use Practice (flashcard) mode: say the 30-second answer out loud before flipping. Reading silently feels like progress and is not.',
  },
  {
    phase: 'Day 5 · Scenarios',
    detail:
      'Do 10 Scenario Library items in your target category (Debug if you maintain systems, Design if you lead). The muscle these build — spot bug → name failure mode → propose fix — is exactly what round 2 grades.',
  },
  {
    phase: 'Day 6 · Consolidate',
    detail:
      'Re-read the Cheatsheet twice. Re-visit starred + "still learning" cards only. Add nothing new — consolidation beats coverage the day before.',
  },
  {
    phase: 'Interview eve · Light touch',
    detail:
      'Top 50 → The Hot 10 only, 30 minutes max. Sleep early. Confidence on interview day comes from sleep, not from one more question.',
  },
]

export const EDITOR_PITFALLS = [
  {
    q: '"Java is pass-by-reference for objects"',
    why: 'The single most common wrong answer. Java is always pass-by-value — the value passed is the reference. You can mutate the object, not reassign the caller\'s variable.',
  },
  {
    q: '"volatile makes operations atomic"',
    why: 'volatile is visibility only. counter++ on a volatile is still a race. Reach for AtomicInteger or synchronized for compound actions.',
  },
  {
    q: 'Override equals() but not hashCode()',
    why: 'Silently corrupts every hash-based collection. get() returns null for a key you just put(). Override both or neither; derive both from the same fields.',
  },
  {
    q: '"Treeification happens at 8 entries"',
    why: 'Wrong precision downgrades you. It is 8 nodes in ONE bucket AND table capacity ≥ 64 — otherwise the map resizes instead.',
  },
  {
    q: '@Autowired on fields "because it\'s cleaner"',
    why: 'Actively bad advice in modern Spring. Constructor injection makes dependencies explicit, supports immutability and final fields, and fails fast on cycles.',
  },
  {
    q: 'Using == to compare Strings',
    why: 'Compares references, not content. Works by luck for pooled literals and breaks for anything built at runtime. Use .equals() — or Objects.equals() when either side can be null.',
  },
]

// A dependency-ordered concept map — the order I'd actually learn topics in.
export const CONCEPT_MAP = [
  { tier: 'Foundation', topics: ['Type system & memory', 'OOP: overload vs override', 'equals / hashCode contract', 'Checked vs unchecked exceptions'] },
  { tier: 'Everyday tools', topics: ['Collections: pick the right one', 'String immutability & pool', 'Generics & wildcards', 'Java 8 streams & Optional'] },
  { tier: 'Where mid-level is won/lost', topics: ['volatile / synchronized / atomic', 'ExecutorService & thread pools', 'ConcurrentHashMap internals', 'CompletableFuture'] },
  { tier: 'Senior signal', topics: ['JVM memory & GC', 'Virtual threads & pinning', 'Records / sealed / pattern matching', 'Spring Boot 3 autoconfig & @Transactional'] },
  { tier: 'Architecture', topics: ['Rate limiter & idempotency', 'Caching (LRU, L1/L2)', 'REST & API design', 'Distributed-systems tradeoffs'] },
]

export const EDITOR_APP_TIPS = [
  'Star anything you could not answer in 30 seconds — the Bookmarks page becomes your personal syllabus.',
  'Practice mode grades you honestly: "Got it" / "Almost" / "Review". Only cards you rate below "Got it" come back.',
  'Say answers out loud. These questions are written the way you would speak them for exactly this reason.',
  'Use the frequency heatmap to bias effort: a TCS L1 needs OOP + Collections; a Razorpay L3 needs concurrency + JVM + Spring depth.',
  'Progress and bookmarks live in your browser (localStorage) — private to you, nothing leaves the machine.',
]
