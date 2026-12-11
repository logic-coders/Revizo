import { Category, Question, Subject, SubjectModule, SubTopic } from "@/types";
import {
  pythonConcurrencyTestingOpsAdditions,
  pythonCoreAdditions,
  pythonFunctionsOopAdditions,
} from "./python/phase2-expansions";
import { pythonExpandedPart2B } from "./python/phase2-part2";
import { pythonExpandedPart2A } from "./python/phase2-part3";
import { pythonVisualFlows } from "./python/visual-flows";

const basePythonCategories: Category[] = [
    {
      id: "py-core",
      title: "Core Python",
      icon: "🔤",
      subTopics: [
        {
          id: "python-basics",
          title: "Language Fundamentals & Memory",
          questions: [
            {
              id: "py-basic-1",
              question: "What are Python's key execution internals (`CPython` bytecode, Dynamic Typing & GIL) and what makes it fast or slow?",
              difficulty: "Easy",
              frequency: 4,
              lastVerified: "2026-11-29",
              answer: {
                quickAnswer:
                  "CPython compiles `.py` files into bytecode and runs them in a virtual machine using dynamic object references and a Global Interpreter Lock (GIL). This makes Python fast to write, while heavy numerical loops delegate to compiled C or Rust extensions like NumPy.",
                mentalModel:
                  "Think of Python as a high-level control panel wired to steel engines underneath: you assemble business logic quickly in readable Python, while NumPy, PyTorch, and Polars run heavy data loops inside compiled C or Rust code.",
                whatItIs:
                  "How CPython runs your code step by step:\n\n" +
                  "1. **Compile to Bytecode:** CPython parses your `.py` source into an Abstract Syntax Tree (AST) and compiles it into `.pyc` bytecode cached inside `__pycache__`.\n" +
                  "2. **Execute on the PVM:** The Python Virtual Machine runs a stack-based evaluation loop over that bytecode. A mutex called the **Global Interpreter Lock (GIL)** allows only one thread to execute Python bytecode at a time inside a process.\n" +
                  "3. **Dynamic Name Binding:** Variables are not fixed-type memory boxes. Every name points to a heap `PyObject` struct storing both a reference count and a pointer to its runtime type.\n\n" +
                  "**Concrete Trace (Pure Python Loop vs NumPy Vectorization):**\n" +
                  "• Summing `10M` floats in a Python `for` loop performs `10M` dynamic type checks and heap object allocations (`~450ms`).\n" +
                  "• Calling `np.sum(arr)` passes a contiguous C array into compiled SIMD code and releases the GIL (`~4ms` — roughly **100x faster**).",
                whyItExists:
                  "Without understanding CPython's execution model, developers often write slow pure-Python math loops or spin up threads expecting multi-core CPU speedups—only to hit the GIL ceiling. Knowing when code stays in bytecode versus dropping into C extensions prevents major latency bottlenecks.",
                internalWorking:
                  "1. **Source -> Bytecode:** `compile()` lowers source into stack instructions (`LOAD_FAST`, `BINARY_OP`), visible via `dis.dis(fn)`.\n" +
                  "2. **PyObject Header:** Every value in CPython (`int`, `str`, `list`) wraps `ob_refcnt` (reference count) and `ob_type` (type pointer).\n" +
                  "3. **GIL Coordination:** Before calling blocking I/O or heavy C/SIMD loops (`NumPy`), C extensions release the GIL via `Py_BEGIN_ALLOW_THREADS` so other threads can run.",
                codeDemo: {
                  language: "python",
                  code: `x = 42           # Name 'x' points to int PyObject(42)
x = "hello"      # Rebinds 'x' cleanly to str PyObject("hello")

# Pythonic comprehensions run C-level list append loops cleanly
evens_sq = [n * n for n in range(10) if n % 2 == 0]
lengths = {w: len(w) for w in ["hello", "world"]}`,
                  explanation: "Names carry no static type constraints; the heap objects they point to carry runtime type headers."
                },
                tradeoffs:
                  "• **Advantage:** Fast development iteration, clean syntax, and seamless C/Rust FFI (`NumPy`, `PyTorch`, `Pydantic v2`).\n" +
                  "• **Limitation:** Pure Python CPU loops run 30–100x slower than Java/C++/Rust, and dynamic typing pushes typo or schema bugs to runtime unless enforced with type hints and `mypy`/`pyright`.",
                importantTakeaways: [
                  "CPython executes `.pyc` bytecode under the GIL; offload CPU-heavy work to `multiprocessing` or C/Rust libraries.",
                  "Variables are references to typed heap `PyObject`s, not typed containers.",
                  "Pair Python's fast authoring with `mypy`/`pyright` and `Pydantic` to catch type bugs early."
                ],
                followUpQuestions: [
                  {
                    question: "What is the GIL and how does Python 3.13+ free-threading address it?",
                    answer: "The Global Interpreter Lock is a mutex permitting only one thread to execute CPython bytecode per process at once (protecting reference counts safely). Standard workarounds are `multiprocessing`, `asyncio` for I/O, or C/Rust extensions; Python 3.13/3.14 adds experimental `--disable-gil` free-threaded builds (PEP 703) using per-object locks and biased reference counting."
                  },
                  {
                    question: "How is memory actually reclaimed in CPython when reference cycles form (`a.next = b; b.next = a`)?",
                    answer: "Immediate reference counting frees ~95% of objects the moment their `refcount` hits `0`. A periodic generational cyclic garbage collector walks container graphs (`Gen 0/1/2`) to detect and break unreachable circular reference islands."
                  }
                ],
                usedInProduction:
                  "Instagram (Django + Cython), Netflix orchestration pipelines, and FastAPI + PyTorch AI backends pair Python ergonomics with compiled C/Rust compute cores.",
                relatedTopics: ["GIL, Multiprocessing & Asyncio", "Lists, Tuples, Sets & Dicts", "Shallow vs Deep Copy"]
              }
            },
            {
              id: "py-basic-2",
              question: "Compare Python Lists, Tuples, Sets, and Dictionaries cleanly (Time Complexity & Hashability Rules).",
              difficulty: "Easy",
              frequency: 5,
              lastVerified: "2026-11-29",
              answer: {
                quickAnswer:
                  "Lists are resizable arrays with `O(1)` index access and `O(N)` value search. Tuples are immutable sequences usable as dictionary keys when their elements are hashable. Sets and dicts use hash tables for `O(1)` average lookups, and dicts preserve insertion order.",
                mentalModel:
                  "A `list` is a numbered bookshelf (fast to grab slot #5, slow to scan every spine for a title). A `tuple` is a laminated card (fixed and safe as a key). `set` and `dict` are indexed filing cabinets that jump straight to the right drawer using `hash(key)`.",
                whatItIs:
                  "How Python's four core containers behave under the hood:\n\n" +
                  "1. **`list` (`[]`):** Stores a dynamic contiguous array of object pointers. Over-allocating spare capacity makes `.append()` amortized `O(1)`, but `.insert(0, x)` or `.pop(0)` shifts every element (`O(N)`)—use `collections.deque` for queues.\n" +
                  "2. **`tuple` (`()`):** Allocates a fixed-size pointer array with no spare growth buffer. A tuple is hashable (valid as a `dict` key or `set` item) **only if all nested elements are also hashable**.\n" +
                  "3. **`dict` (`{k: v}`) & `set` (`{k}`):** Built on open-addressed hash tables giving `O(1)` average lookups. Since Python 3.7, `dict` guarantees exact insertion order using a compact two-array layout.\n\n" +
                  "**Concrete Trace (1M Membership Lookup):**\n" +
                  "• Checking `999_999 in big_list` scans up to 1,000,000 items linearly (`~15ms` per check).\n" +
                  "• Converting once via `big_set = set(big_list)` drops each lookup `999_999 in big_set` to `O(1)` (`~40ns` — over **300,000x faster**).",
                whyItExists:
                  "Hidden `O(N)` scans like `x in my_list` inside nested loops are the most common algorithmic slowdown in backend Python services, while placing mutable items inside tuples or dict keys triggers `TypeError: unhashable type` at runtime.",
                comparisonTable: {
                  title: "Python Core Collections Comparison",
                  headers: ["Collection", "Mutable?", "Ordered?", "Lookup `x in c`", "Valid Dict Key?"],
                  rows: [
                    ["`list`", "Yes", "Yes", "`O(N)` linear scan", "No (unhashable)"],
                    ["`tuple`", "No", "Yes", "`O(N)` linear scan", "**Yes** (if items hashable)"],
                    ["`set`", "Yes", "No", "**`O(1)` hash lookup**", "No (use `frozenset`)"],
                    ["`dict`", "Yes", "Yes (`3.7+`)", "**`O(1)` hash lookup**", "No"]
                  ]
                },
                codeDemo: {
                  language: "python",
                  code: `from collections import deque

q = deque(["t1", "t2"])
q.appendleft("urgent")   # O(1) vs list.insert(0) O(N)!

# Compact tuple key caching coordinates
grid_costs = {(10, 20): 4.5, (15, 30): 9.0}`,
                  explanation: "Use collections.deque whenever inserting or popping from index 0, and tuples when you need composite hash keys."
                },
                tradeoffs:
                  "• **Advantage:** `dict` and `set` give instant `O(1)` average lookups and deduplication without manual sorting.\n" +
                  "• **Limitation:** Hash tables reserve ~1/3 empty slots to keep collisions low, consuming roughly 2x more memory per item than packed tuples or lists.",
                importantTakeaways: [
                  "Use `set` or `dict` for repeated `x in collection` checks instead of scanning a `list`.",
                  "Use `collections.deque` for FIFO queues (`popleft` is `O(1)`, whereas `list.pop(0)` is `O(N)`).",
                  "Tuples are valid dict keys only when every element inside them is immutable and hashable."
                ],
                followUpQuestions: [
                  {
                    question: "Why can a Tuple containing a List (`t = (1, [2, 3])`) NOT be a Dictionary key?",
                    answer: "Tuples compute their hash recursively across all elements (`hash(elem)`). Because `[2, 3]` is mutable and unhashable, calling `hash(t)` raises `TypeError: unhashable type: 'list'`."
                  },
                  {
                    question: "How does `is` differ from `==` (and why does `a = 256; b = 256; a is b` return True while `257` may differ)?",
                    answer: "`==` checks value equality (`__eq__`), whereas `is` checks memory pointer identity (`id(a) == id(b)`). CPython pre-allocates singletons for integers `-5` to `256` at startup, so always use `==` for values and `is` only for `None` or sentinels."
                  }
                ],
                usedInProduction:
                  "Redis Python clients, FastAPI dependency graphs, and ML feature mappers rely heavily on `dict` `O(1)` routing, `set` deduplication, and immutable tuples or `frozenset`s as cache keys.",
                relatedTopics: ["Core Execution & GIL", "Mutable Defaults & Shallow/Deep Copy", "Generators & Iterators"]
              }
            },
            {
              id: "py-mutability-copy",
              question: "Explain Mutable Default Arguments (`def f(x=[])`) and Shallow Copy vs Deep Copy traps.",
              difficulty: "Medium",
              frequency: 5,
              lastVerified: "2026-11-29",
              answer: {
                quickAnswer:
                  "Python evaluates default function arguments only once when `def` executes, so a mutable default like `items=[]` gets shared across all future calls. Separately, a shallow copy clones only the outer container, so nested objects remain shared unless you use `copy.deepcopy()`.",
                mentalModel:
                  "Writing `items=[]` in a function signature is like leaving one shared notepad on a breakroom table—every caller writes onto the same page. A shallow copy (`list.copy()`) buys a new folder holding photocopies of the *same* sticky notes inside, while `deepcopy()` rewrites every sticky note from scratch.",
                whatItIs:
                  "Two classic reference-sharing pitfalls in Python:\n\n" +
                  "1. **Mutable Default Argument Trace:**\n" +
                  "   • Given `def add_item(val, cart=[]): cart.append(val); return cart`:\n" +
                  "   • Call 1: `add_item('Apple')` returns `['Apple']`.\n" +
                  "   • Call 2: `add_item('Banana')` mutates the *same* default list and returns `['Apple', 'Banana']`.\n" +
                  "   • **Fix:** Use `cart=None` and create a fresh list inside (`if cart is None: cart = []`).\n\n" +
                  "2. **Shallow Copy (`list.copy()` / `[:]`) vs Deep Copy (`copy.deepcopy()`):**\n" +
                  "   • A shallow copy allocates a new outer list (`[ptrA, ptrB]`), but its slots still point to the exact same inner dictionaries or lists.\n" +
                  "   • Mutating `shallow[0]['roles'].append('admin')` silently mutates `original[0]['roles']` too. `copy.deepcopy()` walks the entire object graph recursively so clones are completely isolated.",
                whyItExists:
                  "Forgetting how Python shares object references causes silent cross-request data leaks in web handlers and corrupts cached configuration dictionaries when one caller mutates a nested field.",
                codeDemo: {
                  language: "python",
                  code: `import copy

# Safe mutable parameter pattern
def append_tag(tag: str, tags: list[str] | None = None) -> list[str]:
    target = [] if tags is None else list(tags)
    target.append(tag)
    return target

nested = [{"id": 1, "roles": ["viewer"]}]
shallow = nested.copy()
shallow[0]["roles"].append("admin")   # Mutates BOTH nested[0] & shallow[0]!
deep = copy.deepcopy(nested)          # Completely independent clone`,
                  explanation: "Shallow copies only protect top-level additions or removals; mutating nested mutable items still leaks across copies."
                },
                tradeoffs:
                  "• **Advantage of `deepcopy`:** Total isolation across deeply nested dictionaries, lists, and custom objects.\n" +
                  "• **Limitation:** Recursive cloning over large object graphs is CPU- and memory-heavy; for read-heavy shared state, prefer immutable `@dataclass(frozen=True)` models and tuples.",
                importantTakeaways: [
                  "Never use `[]` or `{}` as a default argument—always default to `None` (or `field(default_factory=list)` in dataclasses).",
                  "Use `list.copy()` or slicing `[:]` only for flat containers of immutables; use `copy.deepcopy()` when nested items are mutable."
                ],
                followUpQuestions: [
                  {
                    question: "What happens if you pass a mutable list into a function and reassign `lst = [1, 2]` vs mutate `lst.append(9)`?",
                    answer: "Reassigning `lst = [1, 2]` only rebinds the local parameter name inside the function, leaving the caller's list untouched. Calling `lst.append(9)` mutates the shared heap object in place, so the caller sees the change."
                  },
                  {
                    question: "How does `copy.deepcopy()` survive circular self-references without infinite recursion?",
                    answer: "`deepcopy` carries an internal `memo` dictionary mapping `id(original_obj) -> cloned_obj`, so any cyclic pointer returns the already-allocated clone in `O(1)`."
                  }
                ],
                usedInProduction:
                  "Linters like `ruff` (`B006`) ban mutable `=[]` / `={}` defaults in FastAPI and Django codebases, while immutable Pydantic configs reduce the need for expensive `deepcopy()` calls.",
                relatedTopics: ["Lists, Tuples, Sets & Dicts", "OOP in Python", "Context Managers & Closures"]
              }
            }
          ]
        },
        {
          id: "python-oop",
          title: "OOP, Protocols & Dataclasses",
          questions: [
            {
              id: "py-oop-1",
              question: "How does Python implement OOP (Duck Typing, C3 MRO, `@dataclass(slots=True)`, and `Protocol`)?",
              difficulty: "Medium",
              frequency: 4,
              lastVerified: "2026-11-29",
              answer: {
                quickAnswer:
                  "Python models OOP around duck typing, C3 Method Resolution Order (MRO) for multiple inheritance, and `@dataclass`. Using `typing.Protocol` adds static interface checks without inheritance, while `slots=True` eliminates per-instance dictionaries to save memory.",
                mentalModel:
                  "Nominal languages check your badge (`implements CacheBackend`) before letting you in. Python practices structural duck typing ('if it has a `.get()` method, it works'), while `@dataclass(slots=True)` swaps a bulky per-object backpack (`__dict__`) for fixed attribute slots.",
                whatItIs:
                  "Key mechanisms behind Python's object model:\n\n" +
                  "1. **Duck Typing vs `typing.Protocol`:** At runtime Python only cares whether an object has the needed method. `Protocol` lets `mypy` or `pyright` verify that structural contract statically without forcing classes to inherit a base class.\n" +
                  "2. **C3 Linearization (MRO):** For diamond inheritance (`D(B, C)` where both inherit `A`), `Class.__mro__` builds a deterministic lookup list `(D, B, C, A, object)` so shared ancestors run only once.\n" +
                  "3. **Memory Optimization (`slots=True`):** Normally every instance carries a dynamic `__dict__` hash table. Adding `slots=True` stores attributes in a fixed C-level array instead.\n\n" +
                  "**Concrete Trace (`1,000,000` Objects):**\n" +
                  "• Storing `1,000,000` `Point(x, y)` instances with standard `__dict__` uses roughly `~152 MB` of RAM.\n" +
                  "• Switching to `@dataclass(frozen=True, slots=True)` drops the footprint to `~56 MB`—over **50% memory savings**.",
                whyItExists:
                  "Without `Protocol` and `__slots__`, large Python codebases end up tightly coupled through deep inheritance hierarchies and burn hundreds of megabytes on per-instance `__dict__` hash tables for small data records.",
                internalWorking:
                  "1. Attribute lookup checks data descriptors on the class MRO first, then instance `__dict__` (or slot descriptors if `__slots__` is set), then non-data descriptors/class attributes.\n" +
                  "2. `@dataclass` auto-generates `__init__`, `__repr__`, and `__eq__` (plus `__hash__` when `frozen=True`).",
                codeDemo: {
                  language: "python",
                  code: `from typing import Protocol
from dataclasses import dataclass

class CacheBackend(Protocol):
    def get(self, key: str) -> str | None: ...

@dataclass(frozen=True, slots=True)   # Immutable + hashable + 50% less RAM!
class OrderEvent:
    order_id: str
    amount_cents: int

class FakeCache:   # Zero inheritance needed -> matches CacheBackend structurally!
    def get(self, key: str) -> str | None:
        return "cached"`,
                  explanation: "Combining frozen=True and slots=True makes domain models immutable, hashable, and compact in memory."
                },
                tradeoffs:
                  "• **Advantage:** Removes boilerplate getters/setters while offering structural decoupling (`Protocol`) and C-level memory efficiency (`slots=True`).\n" +
                  "• **Limitation:** `slots=True` blocks adding arbitrary ad-hoc attributes at runtime (`obj.extra = 1` raises `AttributeError`), and deep multiple inheritance chains still get hard to trace.",
                importantTakeaways: [
                  "Prefer `typing.Protocol` + composition over deep inheritance hierarchies.",
                  "Use `@dataclass(frozen=True, slots=True)` for high-volume immutable domain objects.",
                  "`super()` advances to the next class in `self`'s runtime `__mro__`, not necessarily the lexical parent."
                ],
                followUpQuestions: [
                  {
                    question: "What is MRO (Method Resolution Order) and how does `super()` actually resolve next classes?",
                    answer: "Python uses C3 Linearization (`Class.mro()`), which ensures children come before parents and preserves left-to-right base order. Cooperative `super()` calls the next class in `self`'s runtime MRO list, which is why mixins pass control along cleanly."
                  },
                  {
                    question: "Compare `@classmethod` vs `@staticmethod` clearly.",
                    answer: "`@classmethod` receives `cls` as its first argument, making it ideal for factory constructors like `User.from_row(row)` that return the right subclass. `@staticmethod` receives no implicit argument and is simply a plain function namespaced inside the class."
                  }
                ],
                usedInProduction:
                  "Pydantic v2, FastAPI, Django ORM, and SQLAlchemy combine descriptors (`@property`), `Protocol`s, metaclasses, and `__slots__` across high-throughput backends.",
                relatedTopics: ["Lists, Tuples, Sets & Dicts", "Decorators & Closures", "Memory & GC"]
              }
            }
          ]
        }
      ]
    },
    {
      id: "py-advanced",
      title: "Concurrency & Advanced Python",
      icon: "🚀",
      subTopics: [
        {
          id: "concurrency-async",
          title: "GIL, Asyncio & Context Managers",
          questions: [
            {
              id: "py-gil-asyncio-1",
              question: "Compare `threading`, `multiprocessing`, and `asyncio` in Python — when does the GIL block parallelism?",
              difficulty: "Hard",
              frequency: 5,
              lastVerified: "2026-11-29",
              answer: {
                quickAnswer:
                  "Use `asyncio` for high-concurrency network I/O on a single thread, `threading` for moderate blocking I/O libraries, and `multiprocessing` for CPU-bound work across multiple cores. The GIL allows only one thread to execute Python bytecode at a time, so threads cannot parallelize pure-Python CPU loops.",
                mentalModel:
                  "Think of `asyncio` as one fast chef: while pasta boils for 2 minutes (`await`), the chef preps 50 other orders instead of standing idle. `threading` puts multiple cooks in one kitchen sharing a single knife (the GIL)—fine while waiting on ovens (I/O), useless for chopping. `multiprocessing` opens 8 separate kitchens with 8 knives for true CPU parallelism.",
                whatItIs:
                  "How to pick the right Python concurrency model:\n\n" +
                  "1. **`asyncio` (Single-Thread Cooperative Event Loop):** Multiplexes `10k+` network sockets using lightweight coroutines (~4 KB each). **Trap:** One blocking call like `time.sleep(5)` or `requests.get()` inside `async def` stalls the entire event loop.\n" +
                  "2. **`threading` (Preemptive OS Threads):** The OS switches threads automatically, and CPython releases the GIL during network/disk syscalls. Good for legacy sync SDKs (`psycopg2`, `boto3`), but pure-Python CPU loops still serialize under the GIL.\n" +
                  "3. **`multiprocessing` / `ProcessPoolExecutor`:** Spawns separate OS processes, each with its own Python interpreter and GIL, giving true multi-core CPU parallelism at the cost of higher RAM and pickle IPC overhead.\n\n" +
                  "**Concrete Trace (50 HTTP Requests @ 200ms Each):**\n" +
                  "• Sequential `requests.get()` takes `50 × 200ms = 10.0s`.\n" +
                  "• `asyncio.gather(*calls)` with `httpx.AsyncClient` overlaps all 50 waits on 1 thread and finishes in `~220ms`.",
                whyItExists:
                  "Picking `threading` for heavy CPU loops wastes memory and actually slows down due to GIL contention, while calling blocking sync drivers inside an `async def` endpoint freezes every concurrent request and destroys p99 latency.",
                comparisonTable: {
                  title: "Python Concurrency Tools Comparison",
                  headers: ["Tool", "Parallel Across CPU Cores?", "Best Workload", "Main Production Footgun"],
                  rows: [
                    ["`asyncio`", "No (1 event loop thread)", "`10k+` network HTTP/DB/WebSocket I/O", "Any sync `requests.get` / `time.sleep` freezes ALL users!"],
                    ["`threading`", "No for Python CPU (releases on I/O)", "Legacy blocking C/DB drivers (`10–200` threads)", "GIL contention on CPU-heavy worker pools"],
                    ["`multiprocessing`", "**Yes** (`1` GIL per process)", "CPU parsing, image resize, model pre-proc", "High RAM copy & pickle IPC latency"]
                  ]
                },
                codeDemo: {
                  language: "python",
                  code: `import asyncio, time
from concurrent.futures import ProcessPoolExecutor

async def handle_mixed_workload(urls: list[str], cpu_items: list):
    # 1. Non-blocking concurrent network I/O
    async_results = await asyncio.gather(*(fetch_async(u) for u in urls))
    # 2. Offload heavy CPU crunch safely off the event loop!
    loop = asyncio.get_running_loop()
    with ProcessPoolExecutor() as pool:
        heavy = await loop.run_in_executor(pool, cpu_crunch, cpu_items)
    return async_results, heavy`,
                  explanation: "Offloading CPU bursts via run_in_executor keeps the asyncio event loop responsive for concurrent HTTP requests."
                },
                tradeoffs:
                  "• **Advantage:** Matching the tool to the bottleneck lets a single Python service handle tens of thousands of async sockets or saturate all CPU cores via worker processes.\n" +
                  "• **Limitation:** `multiprocessing` using `spawn` (default on macOS/Windows) re-imports modules per child process—keep a persistent pool warm instead of creating one per request.",
                importantTakeaways: [
                  "I/O-bound + async SDK -> `asyncio`; I/O-bound + sync SDK -> `threading` or `asyncio.to_thread`.",
                  "Pure-Python CPU-bound -> `multiprocessing` or C/Rust extensions (`NumPy`, `Polars`).",
                  "Never run blocking `requests` or `time.sleep` directly on the `asyncio` event loop."
                ],
                followUpQuestions: [
                  {
                    question: "If you must call a legacy synchronous library like `boto3` inside FastAPI `async def`, how do you keep the event loop alive?",
                    answer: "Wrap the blocking call with `await asyncio.to_thread(blocking_fn, args)`—or declare the FastAPI route as a regular `def` instead of `async def`, so FastAPI dispatches it to its worker threadpool automatically."
                  },
                  {
                    question: "What causes CPU thrashing when mixing 1 CPU-bound thread with 4 I/O threads under CPython's GIL?",
                    answer: "The CPU-bound thread saturates the 5ms GIL switch interval (`sys.getswitchinterval()`), delaying waiting I/O threads from reacquiring the GIL. Move CPU work into separate processes or C extensions."
                  }
                ],
                usedInProduction:
                  "FastAPI with `uvicorn`/`uvloop` handles tens of thousands of async LLM and RAG streams, while Ray, Celery, and Gunicorn worker processes parallelize multi-core tasks.",
                relatedTopics: ["Context Managers & Generators", "Core Execution & GIL", "Agent Streaming UX"]
              }
            },
            {
              id: "py-context-mgr-1",
              question: "How do Context Managers (`with` / `async with` / `contextlib`) guarantee leak-free resource cleanup?",
              difficulty: "Easy",
              frequency: 4,
              lastVerified: "2026-11-29",
              answer: {
                quickAnswer:
                  "Context managers (`with` and `async with`) automate resource setup before a block runs and guarantee cleanup afterward, just like `try...finally`. Even if an exception or early `return` happens inside the block, files, locks, and connections close reliably.",
                mentalModel:
                  "Think of a `with` block like an airlock door: entering opens and prepares the resource (`__enter__`), and stepping out—even if you trip and drop everything inside—guarantees the door seals shut behind you (`__exit__`).",
                whatItIs:
                  "Two standard ways to build context managers in Python:\n\n" +
                  "1. **Class Protocol (`__enter__` and `__exit__`):** `__enter__` sets up and returns the resource (bound via `as`). When the block ends—normally or via an exception—Python calls `__exit__(exc_type, exc_val, tb)`. Returning `True` suppresses the exception; returning `False` or `None` lets it propagate.\n" +
                  "2. **`@contextlib.contextmanager` Generator Shortcut:** Code before `yield` runs on entry, and code inside `finally:` after `yield` runs on exit.\n\n" +
                  "**Concrete Trace (Async DB Transaction):**\n" +
                  "• Entering `async with pool.acquire() as conn, conn.transaction():` checks out a connection and starts `BEGIN`.\n" +
                  "• If queries succeed, exiting runs `COMMIT` and returns the connection to the pool; if a `ValueError` fires mid-query, `__aexit__` runs `ROLLBACK` and still returns the connection.",
                whyItExists:
                  "Calling `conn.close()` or `lock.release()` manually gets skipped easily on early `return` paths or unhandled exceptions, which leaks file descriptors and exhausts Postgres or Redis connection pools within minutes.",
                codeDemo: {
                  language: "python",
                  code: `from contextlib import contextmanager
import time

@contextmanager
def measure_latency(step_name: str):
    t0 = time.perf_counter()
    try:
        yield   # Body inside 'with measure_latency(...):' executes right here!
    finally:
        print(f"{step_name} finished in {(time.perf_counter() - t0)*1000:.1f}ms")`,
                  explanation: "Wrapping yield inside try...finally ensures cleanup and timing logs still run even if the caller raises an exception."
                },
                tradeoffs:
                  "• **Advantage:** Eliminates boilerplate `try...finally` blocks and guarantees deterministic cleanup.\n" +
                  "• **Limitation:** A common bug in `@contextmanager` functions is placing cleanup directly after `yield` without `try...finally`, which skips cleanup completely whenever an exception is raised.",
                importantTakeaways: [
                  "Always use `with` for files, locks, HTTP clients, and DB connections.",
                  "Inside `@contextmanager`, always wrap `yield` in `try...finally:` so cleanup runs on errors.",
                  "Use `contextlib.ExitStack` when you need to manage a dynamic number of resources."
                ],
                followUpQuestions: [
                  {
                    question: "What does `contextlib.ExitStack` solve cleanly when opening a variable runtime list of N files/connections?",
                    answer: "`ExitStack` lets you register a dynamic number of context managers in a loop via `stack.enter_context(open(path))` and unwinds all of them in reverse LIFO order on exit."
                  },
                  {
                    question: "How do `__aenter__` and `__aexit__` differ from synchronous `__enter__` / `__exit__`?",
                    answer: "`async with` awaits both `__aenter__` and `__aexit__` coroutines, allowing async database pools (`asyncpg`) or HTTP clients (`httpx.AsyncClient`) to flush and close sockets without blocking the event loop."
                  }
                ],
                usedInProduction:
                  "Database drivers (`SQLAlchemy`, `asyncpg`), distributed Redis locks (`with lock:`), PyTorch inference guards (`with torch.inference_mode():`), and OpenTelemetry spans all rely on context managers.",
                relatedTopics: ["Decorators & Closures", "Generators & Iterators", "GIL, Multiprocessing & Asyncio"]
              }
            }
          ]
        },
        {
          id: "decorators",
          title: "Decorators & Closures",
          questions: [
            {
              id: "py-dec-1",
              question: "How do Decorators & Closures work in Python (`@functools.wraps` + Parameterized Decorators + Late-Binding Lambda Trap)?",
              difficulty: "Medium",
              frequency: 5,
              lastVerified: "2026-11-29",
              answer: {
                quickAnswer:
                  "A decorator is syntactic sugar (`fn = deco(fn)`) that wraps a function to add behavior like retries or auth checks. Closures keep outer variables alive in the wrapper, `@functools.wraps` preserves function metadata, and default-arg binding prevents loop late-binding bugs.",
                mentalModel:
                  "Think of a decorator like a security checkpoint placed around a boarding gate (`@auth`, `@rate_limit`, `@timer`), and a closure as a sealed backpack holding the outer variables the wrapper needs even after the outer function has returned.",
                whatItIs:
                  "How decorators and closures work step by step:\n\n" +
                  "1. **Function Wrapping (`@deco`):** Writing `@deco` above `def fn():` simply runs `fn = deco(fn)` at import/definition time.\n" +
                  "2. **Metadata Preservation (`@functools.wraps(fn)`):** Without it, `fn.__name__` becomes `'wrapper'` and its docstring/signature are hidden—breaking FastAPI OpenAPI docs and pytest discovery.\n" +
                  "3. **Parameterized Decorators (`@retry(max_attempts=3)`):** Require 3 nested levels: `retry(config)` -> `decorator(fn)` -> `wrapper(*args, **kwargs)`.\n\n" +
                  "**Concrete Trace (Late-Binding Loop Trap):**\n" +
                  "• Writing `funcs = [lambda: i for i in range(3)]` creates 3 closures that all reference the **same variable cell `i`**.\n" +
                  "• When `[f() for f in funcs]` runs after the loop ends, `i` is `2`, so every call returns **`[2, 2, 2]`**.\n" +
                  "• **Fix:** Capture `i` eagerly at each iteration via a default argument: `[lambda i=i: i for i in range(3)]` -> **`[0, 1, 2]`**.",
                whyItExists:
                  "Decorators let teams centralize cross-cutting logic like auth, caching, and retries without duplicating boilerplate across routes—while understanding closures prevents subtle late-binding bugs and broken framework introspection.",
                internalWorking:
                  "1. When Python compiles an inner function referencing an enclosing variable, it creates a `cell` object stored in `wrapper.__closure__`.\n" +
                  "2. Stacked decorators (`@A` above `@B`) wrap bottom-up (`fn = A(B(fn))`) at definition time, so at call time `A`'s wrapper runs first, then `B`'s, then `fn`.",
                codeDemo: {
                  language: "python",
                  code: `import functools

def retry(max_attempts: int = 3):
    def decorator(fn):
        @functools.wraps(fn)   # Keeps fn.__name__ & fn.__wrapped__ intact!
        def wrapper(*args, **kwargs):
            for attempt in range(1, max_attempts + 1):
                try:
                    return fn(*args, **kwargs)
                except RuntimeError:
                    if attempt == max_attempts:
                        raise
        return wrapper
    return decorator

# Late binding trap vs fix:
fixed_fns = [lambda x=i: x for i in range(3)]   # [0, 1, 2] cleanly!`,
                  explanation: "Binding x=i as a default argument evaluates i immediately on each loop iteration instead of lazily when the lambda is called."
                },
                tradeoffs:
                  "• **Advantage:** Clean, reusable separation of concerns for routing, retries, caching, and instrumentation.\n" +
                  "• **Limitation:** Deeply stacked decorators complicate stack traces, and applying `@functools.lru_cache` directly on instance methods pins `self` in memory forever (use standalone functions or `cachetools` instead).",
                importantTakeaways: [
                  "Always apply `@functools.wraps(fn)` inside decorators so `__name__`, `__doc__`, and signatures survive.",
                  "Closures look up enclosing variables at call time; capture loop variables with `i=i` or `functools.partial`.",
                  "Parameterized decorators (`@retry(3)`) need 3 nested functions: factory -> decorator -> wrapper."
                ],
                followUpQuestions: [
                  {
                    question: "In what exact order do stacked decorators execute (`@A` on top of `@B` above `def fn()`)?",
                    answer: "Decoration wraps bottom-up at definition time (`fn = A(B(fn))`), so at call time `A`'s wrapper executes first (outside-in), calls `B`'s wrapper, runs `fn`, and unwinds back `B -> A`."
                  },
                  {
                    question: "When must you declare `nonlocal` inside a nested Closure?",
                    answer: "Reading an enclosing variable works automatically, but rebinding it (e.g., `count += 1`) makes Python treat `count` as local and raise `UnboundLocalError` unless `nonlocal count` is declared."
                  }
                ],
                usedInProduction:
                  "FastAPI `@router.post`, Tenacity `@retry`, Pytest `@pytest.mark.parametrize`, and `functools.singledispatch` form the backbone of idiomatic Python services.",
                relatedTopics: ["Generators & Iterators", "Context Managers & Async", "OOP & Protocols"]
              }
            }
          ]
        },
        {
          id: "generators",
          title: "Generators & Memory Internals",
          questions: [
            {
              id: "py-gen-1",
              question: "How do Generators (`yield` / `yield from`) achieve `O(1)` Streaming Memory vs Lists?",
              difficulty: "Medium",
              frequency: 4,
              lastVerified: "2026-11-29",
              answer: {
                quickAnswer:
                  "A generator freezes its stack frame at each `yield` and resumes only when the caller pulls the next item via `next()`. This lets you stream gigabytes of data one piece at a time in roughly 200 bytes of memory instead of loading huge lists into RAM.",
                mentalModel:
                  "A list prints an entire 10 GB book into RAM before you read page 1. A generator is a bookmark that reads one line at a time on demand—taking ~200 bytes of memory whether the file is 1 MB or 500 GB.",
                whatItIs:
                  "How generators and lazy pipelines work:\n\n" +
                  "1. **Lazy Creation:** Calling a function containing `yield` does not run line 1 yet—it returns a `Generator` iterator object.\n" +
                  "2. **Suspend & Resume:** Each `next(gen)` runs until the next `yield`, pauses the function's local variables and instruction pointer in a heap frame, and returns the yielded value.\n" +
                  "3. **Generator Expressions & Short-Circuiting:** Writing `(x * x for x in items)` inside `sum(...)` or `any(...)` pulls lazily and stops early as soon as `any()` finds a match.\n\n" +
                  "**Concrete Trace (50M Log Lines):**\n" +
                  "• `[parse(line) for line in open('huge.log')]` allocates all 50M objects upfront, spiking RAM past **4 GB** and crashing containers.\n" +
                  "• `(parse(line) for line in open('huge.log'))` processes one line at a time, keeping live memory steady under **20 MB**.",
                whyItExists:
                  "Loading large log files, database exports, or RAG document batches into lists quickly triggers out-of-memory (OOM) kills in bounded Kubernetes pods and serverless functions.",
                internalWorking:
                  "1. CPython stores the suspended frame (`PyFrameObject`) on the heap with `f_lasti` (instruction offset) and local variables intact.\n" +
                  "2. `yield from sub_gen` wires the caller's `next()`, `.send()`, and `.throw()` directly to the sub-generator without an outer Python loop.",
                codeDemo: {
                  language: "python",
                  code: `def chunk_stream(lines, batch_size: int = 100):
    batch = []
    for line in lines:
        batch.append(line.strip())
        if len(batch) >= batch_size:
            yield batch
            batch = []
    if batch:
        yield batch`,
                  explanation: "Yielding fixed-size batches keeps memory flat during large vector DB or SQL bulk upserts."
                },
                tradeoffs:
                  "• **Advantage:** Constant `O(1)` memory footprint and instant startup (`time-to-first-item`) on huge streams.\n" +
                  "• **Limitation:** Generators are single-pass—once exhausted, looping over the same generator variable again yields zero items, and `len(gen)` is not supported.",
                importantTakeaways: [
                  "Use generators or `(x for x in ...)` expressions when streaming large datasets.",
                  "Remember generators exhaust after one pass; re-call the factory function if you need another traversal.",
                  "Combine generators with `any()` / `all()` to short-circuit without scanning the rest of a stream."
                ],
                followUpQuestions: [
                  {
                    question: "What does `yield from sub_gen` do cleanly beyond simplifying nested `for x in sub_gen: yield x`?",
                    answer: "`yield from` establishes a transparent bidirectional channel that forwards `.send()`, `.throw()`, and `.close()` straight to the sub-generator and captures its `return` value—the mechanism that originally enabled early `asyncio` coroutines."
                  },
                  {
                    question: "What happens if `next()` pulls past the final `yield` of a generator?",
                    answer: "Python raises `StopIteration` (which `for` loops catch silently to exit). If the generator executed `return val`, that value is attached to `StopIteration.value`."
                  }
                ],
                usedInProduction:
                  "FastAPI `StreamingResponse`, PyTorch `IterableDataset` loaders, and Apache Airflow ETL pipelines stream multi-terabyte datasets safely via generators.",
                relatedTopics: ["Context Managers & Async", "Decorators & Closures", "Lists, Tuples, Sets & Dicts"]
              }
            },
            {
              id: "py-gc-memory-1",
              question: "How does CPython Memory Management work (Reference Counting, Generational Cyclic GC & Arena Allocator `pymalloc`)?",
              difficulty: "Hard",
              frequency: 4,
              lastVerified: "2026-11-29",
              answer: {
                quickAnswer:
                  "CPython frees most objects immediately when their reference count drops to zero. To catch circular reference loops that never hit zero, a generational cyclic garbage collector scans containers periodically, while `pymalloc` pools small objects into 256 KB arenas.",
                mentalModel:
                  "Every object wears a checkout tally (`refcount`)—the moment the last person drops it (`0`), it is recycled instantly. When two objects point at each other in a closed loop (`tally = 1` forever), a periodic janitor walks container groups (`Gen 0 -> 1 -> 2`) to break and sweep the cycle.",
                whatItIs:
                  "CPython's three memory management layers:\n\n" +
                  "1. **Reference Counting (Primary):** Every variable binding or container insert increments `ob_refcnt` (`+1`); leaving scope or `del` decrements it (`-1`). At `0`, memory is freed immediately.\n" +
                  "2. **Generational Cyclic GC (Secondary):** Tracks container objects (`list`, `dict`, custom classes) across three generations (`Gen 0`, `Gen 1`, `Gen 2`). Objects that survive a sweep are promoted upward so old objects are scanned rarely.\n" +
                  "3. **`pymalloc` Small-Object Allocator (`<= 512 bytes`):** Instead of calling OS `malloc`/`free` for every tiny object, CPython requests 256 KB **Arenas** divided into 4 KB pools and fixed-size blocks.\n\n" +
                  "**Concrete Trace (Why OS RSS Stays High After `del`):**\n" +
                  "• Loading 5M small dicts allocates ~1,000 `pymalloc` arenas.\n" +
                  "• Deleting 4.9M dicts frees Python objects, but if even 1 tiny surviving dict sits in each 256 KB arena, CPython cannot return those arenas to the OS—so process RSS stays elevated until Gunicorn recycles the worker (`--max-requests`).",
                whyItExists:
                  "Understanding reference cycles and `pymalloc` arena fragmentation explains why long-running Python workers grow in OS memory (RSS) even without true leaks, and why long `Gen 2` GC sweeps can spike API tail latency.",
                internalWorking:
                  "1. Cyclic GC temporarily copies container `ob_refcnt` into `gc_refs` and subtracts internal container-to-container references; any island whose `gc_refs` drops to `0` is unreachable and freed.\n" +
                  "2. Pre-fork servers like Instagram call `gc.freeze()` after startup so shared boot objects never get copy-on-written during `Gen 2` GC sweeps.",
                codeDemo: {
                  language: "python",
                  code: `import gc, sys

a = []
b = [a]
a.append(b)      # Circular cycle: refcount >= 1 forever even after 'del a, b'!
del a, b
collected = gc.collect()   # Cyclic GC traces container graph and reclaims cycle!`,
                  explanation: "Without the generational cyclic collector, mutual parent-child references like a <-> b would leak memory permanently."
                },
                tradeoffs:
                  "• **Advantage:** Deterministic immediate cleanup for ~95% of objects avoids unpredictable stop-the-world pauses for normal code.\n" +
                  "• **Limitation:** Reference counting causes CPU cache-line bouncing in multi-threaded builds (a key reason the GIL existed) and `Gen 2` sweeps can pause latency-sensitive workers unless tuned or frozen (`gc.freeze()`).",
                importantTakeaways: [
                  "Reference counting frees acyclic objects immediately; generational GC handles circular references.",
                  "Use `weakref` for caches or observer registries so cached entries do not keep objects alive.",
                  "High OS RSS after freeing objects often reflects `pymalloc` arena fragmentation—mitigate with worker recycling (`--max-requests`)."
                ],
                followUpQuestions: [
                  {
                    question: "How do `weakref` references prevent accidental cache/observer memory leaks?",
                    answer: "`weakref.WeakValueDictionary` holds a reference to an object without incrementing its `refcount`, so the object is reclaimed automatically as soon as all real callers drop it."
                  },
                  {
                    question: "Why does `sys.getrefcount(x)` return `2` instead of `1` for a newly created variable `x = object()`?",
                    answer: "Passing `x` as an argument into `sys.getrefcount(x)` temporarily creates a second reference on the call stack for the duration of that call."
                  }
                ],
                usedInProduction:
                  "Instagram uses `gc.freeze()` before pre-forking workers to preserve Linux Copy-on-Write RAM, while Gunicorn `--max-requests` with jitter periodically recycles workers to release fragmented `pymalloc` arenas.",
                relatedTopics: ["Core Execution & GIL", "OOP & __slots__", "Generators & Iterators"]
              }
            }
          ]
        }
      ]
    }
  ];

function findPythonQuestion(catId: string, subTopicId: string, qId: string): Question {
  const st = basePythonCategories
    .find((c) => c.id === catId)
    ?.subTopics.find((s) => s.id === subTopicId);
  const found = st?.questions.find((q) => q.id === qId);
  if (!found) throw new Error(`Missing Python question ${catId}/${subTopicId}/${qId}`);
  return found;
}

function extractSubTopic(catId: string, subTopicId: string): SubTopic {
  const st = basePythonCategories
    .find((c) => c.id === catId)
    ?.subTopics.find((s) => s.id === subTopicId);
  if (!st) throw new Error(`Missing Python subTopic ${catId}/${subTopicId}`);
  return st;
}

const pyCoreLangSubTopic: SubTopic = {
  id: "python-basics",
  title: "Execution Model, Data Structures, Dict Internals, Strings & Slicing",
  questions: [
    ...extractSubTopic("py-core", "python-basics").questions.filter((q) =>
      ["py-basic-1", "py-basic-2"].includes(q.id)
    ),
    ...pythonCoreAdditions.filter((q) => q.id === "py-phase2-1"),
    ...pythonExpandedPart2A.filter((q) =>
      ["py-exp-1", "py-exp-2", "py-exp-3"].includes(q.id)
    ),
  ],
};

const pyMemoryScopeSubTopic: SubTopic = {
  id: "python-memory-mutability-scope",
  title: "Mutability, Call-by-Sharing, Memory/GC, LEGB Scope & Traps",
  questions: [
    findPythonQuestion("py-core", "python-basics", "py-mutability-copy"),
    findPythonQuestion("py-advanced", "generators", "py-gc-memory-1"),
    ...pythonCoreAdditions.filter((q) => q.id === "py-phase2-2"),
    ...pythonExpandedPart2A.filter((q) =>
      ["py-exp-4", "py-exp-5", "py-exp-6"].includes(q.id)
    ),
  ],
};

const pyFunctionsDecoratorsSubTopic: SubTopic = {
  id: "py-functions-decorators",
  title: "*args/**kwargs, Unpacking, Comprehensions, Closures & Decorators",
  questions: [
    ...pythonExpandedPart2A.filter((q) => q.id === "py-exp-7"),
    ...extractSubTopic("py-advanced", "decorators").questions,
    ...pythonFunctionsOopAdditions.filter((q) => q.id === "py-phase2-3"),
  ],
};

const pyIteratorsGeneratorsSubTopic: SubTopic = {
  id: "py-iterators-generators",
  title: "Iterables vs Iterators, yield/yield from & itertools Pipelines",
  questions: [
    ...pythonExpandedPart2A.filter((q) => q.id === "py-exp-8"),
    findPythonQuestion("py-advanced", "generators", "py-gen-1"),
    ...pythonFunctionsOopAdditions.filter((q) => q.id === "py-phase2-4"),
  ],
};

const pyOopSubTopic: SubTopic = {
  ...extractSubTopic("py-core", "python-oop"),
  title: "OOP, Protocols, __new__/__init__, MRO/C3, Dataclasses & __slots__",
  questions: [
    ...extractSubTopic("py-core", "python-oop").questions,
    ...pythonExpandedPart2B.filter((q) =>
      ["py-exp-9", "py-exp-10"].includes(q.id)
    ),
    ...pythonFunctionsOopAdditions.filter((q) => q.id === "py-phase2-5"),
  ],
};

const pyExceptionsIoSubTopic: SubTopic = {
  id: "py-exceptions-context-io",
  title: "Exceptions (try/except/else/finally), Context Managers & pathlib I/O",
  questions: [
    ...pythonExpandedPart2B.filter((q) => q.id === "py-exp-11"),
    findPythonQuestion("py-advanced", "concurrency-async", "py-context-mgr-1"),
  ],
};

const pyConcurrencySubTopic: SubTopic = {
  id: "concurrency-async",
  title: "GIL & No-GIL, Multiprocessing, AsyncIO Event Loop & TaskGroup",
  questions: [
    findPythonQuestion("py-advanced", "concurrency-async", "py-gil-asyncio-1"),
    ...pythonConcurrencyTestingOpsAdditions.filter((q) =>
      ["py-phase2-6", "py-phase2-7"].includes(q.id)
    ),
  ],
};

const pyWebTypingTestingSubTopic: SubTopic = {
  id: "py-web-typing-pytest-uv",
  title: "WSGI vs ASGI (FastAPI), Protocol Typing, pytest & Production Coding",
  questions: [
    ...pythonExpandedPart2B.filter((q) =>
      ["py-exp-12", "py-exp-13"].includes(q.id)
    ),
    ...pythonConcurrencyTestingOpsAdditions.filter((q) => q.id === "py-phase2-8"),
  ],
};

export const pythonModules: SubjectModule[] = [
  {
    id: "py-mod-core-internals",
    title: "Core Python, Strings, Lists & Compact Dict Internals",
    description:
      "CPython Bytecode, Lists/Tuples/Sets/Dicts, Compact Ordered Hash Tables, String Interning, O(N) join(), Slicing & collections",
    icon: "🔤",
    categories: [
      {
        id: "py-core-internals",
        title: "Language Fundamentals, Strings & Data Structures",
        icon: "🔤",
        subTopics: [pyCoreLangSubTopic],
      },
    ],
  },
  {
    id: "py-mod-memory-scope",
    title: "Mutability, Memory/GC, LEGB Scope & Classic Traps",
    description:
      "Call-by-Sharing Semantics, Shallow/Deep Copy, Ref Counting & Cyclic GC, Mutable Default Trap, Late-Binding Closures & Truthiness",
    icon: "🧠",
    categories: [
      {
        id: "py-memory-scope-cat",
        title: "Memory Model, Binding Semantics & Scope Rules",
        icon: "🧠",
        subTopics: [pyMemoryScopeSubTopic],
      },
    ],
  },
  {
    id: "py-mod-functions",
    title: "Functions, Decorators, Iterators & Generators",
    description:
      "*args/**kwargs, / & * Signatures, Comprehensions, Closures, Parameterized Decorators (@wraps), Iterator Protocol & yield from",
    icon: "🎁",
    categories: [
      {
        id: "py-functions-functional",
        title: "Functions, Closures, Decorators & Lazy Streaming",
        icon: "🎁",
        subTopics: [pyFunctionsDecoratorsSubTopic, pyIteratorsGeneratorsSubTopic],
      },
    ],
  },
  {
    id: "py-mod-oop-exceptions",
    title: "OOP, MRO, Dataclasses, Exceptions & File I/O",
    description:
      "__new__ vs __init__, C3 MRO & super(), @dataclass(slots=True) vs Pydantic, Descriptors, Exception Chaining, with Context Managers & pathlib",
    icon: "🧱",
    categories: [
      {
        id: "py-oop-models",
        title: "OOP Object Model, Exceptions & Resource I/O",
        icon: "🧱",
        subTopics: [pyOopSubTopic, pyExceptionsIoSubTopic],
      },
    ],
  },
  {
    id: "py-mod-concurrency",
    title: "Concurrency, GIL, Multiprocessing & AsyncIO",
    description:
      "GIL & Python 3.13+ No-GIL, threading vs multiprocessing, AsyncIO Event Loop internals, TaskGroup Structured Concurrency & to_thread",
    icon: "⚡",
    categories: [
      {
        id: "py-concurrency-async",
        title: "GIL, Processes & AsyncIO Structured Concurrency",
        icon: "⚡",
        subTopics: [pyConcurrencySubTopic],
      },
    ],
  },
  {
    id: "py-mod-web-testing-coding",
    title: "FastAPI/ASGI, Typing, pytest & Coding Patterns",
    description:
      "WSGI vs ASGI (FastAPI), Structural Protocol Typing, pytest Fixtures/monkeypatch, uv/tracemalloc, Thread-Safe LRU Cache & heapq/bisect",
    icon: "🧪",
    categories: [
      {
        id: "py-testing-typing-ops",
        title: "Web Backend, Type Safety, Testing & Algorithmic Idioms",
        icon: "🧪",
        subTopics: [pyWebTypingTestingSubTopic],
      },
    ],
  },
];

const allPythonCategories: Category[] = pythonModules.flatMap(
  (m) => m.categories
);

allPythonCategories.forEach((cat) =>
  cat.subTopics.forEach((st) =>
    st.questions.forEach((q) => {
      if (!q.answer.flowDiagram && pythonVisualFlows[q.id]) {
        q.answer.flowDiagram = pythonVisualFlows[q.id];
      }
    })
  )
);

export const pythonSubject: Subject = {
  id: "python",
  slug: "python",
  title: "Python",
  tagline:
    "6 Modules (30 Deep Topics): CPython Memory, Dict/String Internals, Decorators, MRO/Dataclasses, GIL/AsyncIO, FastAPI & pytest",
  description:
    "Complete Python interview mastery across 6 structured modules — covering CPython internals, compact dicts, LEGB scope, decorators/generators, MRO & __slots__, GIL/No-GIL, Structured AsyncIO, FastAPI ASGI, pytest, and LRU/concurrency coding patterns.",
  icon: "🐍",
  difficulty: "Beginner to Advanced",
  totalQuestions: allPythonCategories.reduce(
    (sum, c) =>
      sum + c.subTopics.reduce((stSum, st) => stSum + st.questions.length, 0),
    0
  ),
  color: "#3776ab",
  gradient: "linear-gradient(135deg, #3776ab 0%, #ffd43b 100%)",
  modules: pythonModules,
  categories: allPythonCategories,
};
