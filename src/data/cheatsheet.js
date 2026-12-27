// Day-of reference, distilled from the pack's cheatsheet page.

export const CHEAT_TABLES = [
  {
    title: 'OOP recap',
    cols: ['Concept', 'Rule'],
    rows: [
      ['Overloading', 'Same method name, different parameters. Compile-time, same class.'],
      ['Overriding', 'Same signature in subclass. Runtime polymorphism. @Override.'],
      ['Abstract class', 'Can have state + concrete methods. extends. Single inheritance.'],
      ['Interface', 'No state (constants only). default methods since Java 8. Multiple via implements.'],
      ['Access modifiers', 'public everywhere · protected same pkg + subclasses · default same pkg · private same class'],
      ['final', 'variable = no reassign · method = no override · class = no extend'],
      ['static', 'Belongs to class, not instance. Cannot use this.'],
      ['equals/hashCode', 'a.equals(b) ⇒ a.hashCode() == b.hashCode(). Override both or neither.'],
    ],
  },
  {
    title: 'Collections — pick the right one',
    cols: ['Need', 'Use'],
    rows: [
      ['Indexed list, fast random access', 'ArrayList'],
      ['Frequent middle insert/remove (with iterator)', 'LinkedList'],
      ['LIFO stack', 'Deque<T> = new ArrayDeque<>()  (NOT Stack)'],
      ['FIFO queue', 'Queue<T> = new ArrayDeque<>()'],
      ['Producer-consumer', 'BlockingQueue (e.g. ArrayBlockingQueue)'],
      ['Unique elements, no order', 'HashSet'],
      ['Unique + sorted', 'TreeSet'],
      ['Unique + insertion order', 'LinkedHashSet'],
      ['Key-value, no order', 'HashMap'],
      ['Key-value sorted by key', 'TreeMap'],
      ['Key-value, insertion/access order', 'LinkedHashMap (accessOrder=true for LRU)'],
      ['Concurrent map', 'ConcurrentHashMap'],
      ['Read-heavy concurrent list', 'CopyOnWriteArrayList'],
    ],
  },
  {
    title: 'Concurrency primitives — when each',
    cols: ['Tool', 'Use when'],
    rows: [
      ['volatile', 'Visibility only (flag read by many, written rarely). NOT for compound ops.'],
      ['synchronized', 'Mutual exclusion + visibility. Default for compound ops on shared state.'],
      ['Atomic* (CAS)', 'Lock-free single-variable read-modify-write.'],
      ['LongAdder', 'High-contention counter. Faster than AtomicLong under heavy writes.'],
      ['ReentrantLock', 'Need tryLock, fairness, interruptible acquire, or multiple Conditions.'],
      ['ReadWriteLock', 'Many readers, few writers.'],
      ['StampedLock', 'Read-heavy, want optimistic reads.'],
      ['ExecutorService', 'Thread pooling. Use ThreadPoolExecutor directly in prod.'],
      ['CompletableFuture', 'Async composition: thenCompose / thenCombine / exceptionally.'],
      ['Virtual threads (21)', 'IO-bound server work. Executors.newVirtualThreadPerTaskExecutor().'],
    ],
  },
  {
    title: 'Spring annotations — what each is for',
    cols: ['Annotation', 'Purpose'],
    rows: [
      ['@Component', 'Generic Spring-managed bean.'],
      ['@Service', 'Business-logic layer (semantic, no behavioral diff vs Component).'],
      ['@Repository', 'Data access; auto-wraps JDBC/JPA exceptions as DataAccessException.'],
      ['@Controller', 'Spring MVC controller (returns view name).'],
      ['@RestController', '@Controller + @ResponseBody (returns JSON/XML body).'],
      ['@Autowired', 'DI injection (constructor injection preferred — no annotation needed if single ctor).'],
      ['@Qualifier("name")', 'Disambiguate when multiple beans match the type.'],
      ['@Configuration + @Bean', 'Programmatic bean definitions.'],
      ['@Transactional', 'Declarative transaction boundary.'],
      ['@Value("${prop}")', 'Inject a property from config / env.'],
    ],
  },
  {
    title: "JVM commands you'll be asked about",
    cols: ['Command', 'Use'],
    rows: [
      ['jps -lv', 'List running JVMs with main class + args.'],
      ['jstack <pid>', 'Thread dump — find deadlocks, blocked threads.'],
      ['jmap -heap <pid>', 'Heap summary.'],
      ['jmap -histo:live <pid>', 'Live objects by class (count + bytes).'],
      ['jcmd <pid> GC.heap_dump f.hprof', 'Heap dump for offline analysis (MAT, VisualVM).'],
      ['jstat -gc <pid> 1s', 'Live GC stats every second.'],
      ['-Xlog:gc* (Java 9+)', 'Unified GC logging (replaces -XX:+PrintGCDetails).'],
    ],
  },
]

export const CHEAT_CODE = [
  {
    title: 'Stream API — quick patterns',
    lang: 'java',
    code: `// Filter + map + collect
List<String> emails = users.stream()
    .filter(User::isActive)
    .map(User::getEmail)
    .toList();                       // Java 16+

// Group by + count
Map<String, Long> byDept = employees.stream()
    .collect(groupingBy(Employee::getDept, counting()));

// Sum/avg/min/max in one pass
DoubleSummaryStatistics stats = orders.stream()
    .mapToDouble(Order::getAmount)
    .summaryStatistics();

// Join to a string
String csv = items.stream()
    .map(Item::getName)
    .collect(joining(", ", "[", "]"));
// Lazy: nothing runs until a terminal op.`,
  },
  {
    title: 'Exception handling',
    lang: 'java',
    code: `// try-with-resources — auto-close, suppressed exceptions chained
try (var conn = DriverManager.getConnection(url);
     var stmt = conn.prepareStatement(sql)) {
    stmt.executeUpdate();
}   // closed in reverse order

// Multi-catch
try { ... }
catch (IOException | SQLException e) { ... }
// Checked = caller MUST handle. Unchecked = bug, propagates.
// Spring wraps SQLException -> DataAccessException.`,
  },
  {
    title: 'Java 21 syntax you should be able to write',
    lang: 'java',
    code: `record Point(int x, int y) {}                 // Java 16

sealed interface Shape permits Circle, Square {} // Java 17
record Circle(double r) implements Shape {}
record Square(double side) implements Shape {}

String describe(Shape s) {                       // Java 21
    return switch (s) {
        case Circle(double r) -> "circle r=" + r;
        case Square(double side) -> "square s=" + side;
    };
}

String sql = """
    SELECT id, name FROM users WHERE active = true
    """;                                          // text block, Java 15

try (var ex = Executors.newVirtualThreadPerTaskExecutor()) {
    ex.submit(() -> handleRequest());            // virtual threads, Java 21
}`,
  },
]

export const CHEAT_TIPS = [
  'Read the question twice before you talk. Most candidates rush.',
  'State your assumptions out loud before coding. Interviewers grade thinking, not typing speed.',
  'SELECT * and String.equals (without Objects.equals) signal junior-level. Avoid both.',
  'When stuck: "My first instinct is X, though I\'d verify Y in the docs." Beats silence or guessing.',
  'Mention edge cases unprompted: null, empty, concurrent access, large input.',
  'End your answer, don\'t trail off. A strong close is remembered.',
]
