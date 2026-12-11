import { Question } from "@/types";

export const pythonExpandedPart2B: Question[] = [
  {
    id: "py-exp-9",
    question: "Compare **`__init__` vs `__new__` vs `__call__`** and **`@classmethod` vs `@staticmethod` vs Instance Methods**.",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "`__new__(cls)` allocates and returns a new instance, while `__init__(self)` initializes its attributes and returns `None`. `__call__(self)` lets an instance be invoked like a function, `@classmethod` binds `cls` for subclass-safe factories, and `@staticmethod` binds neither.",
      whyItExists:
        "Using `@staticmethod` for factory constructors like `from_dict()` breaks inheritance because `AdminUser.from_dict()` returns a base `User` instead of an `AdminUser`. Similarly, trying to modify immutable types like `str` or `tuple` inside `__init__` fails because the object is already frozen before `__init__` runs.",
      whatItIs:
        "How CPython constructs objects and binds methods step by step:\n\n" +
        "1. **`__new__(cls, *args)` (Allocator):** Runs first before the object exists. It must return an instance (typically via `super().__new__(cls)`). Override it for singletons or when subclassing immutable types (`str`, `int`, `tuple`).\n" +
        "2. **`__init__(self, *args)` (Initializer):** Runs automatically if `__new__` returns an instance of `cls`. It mutates `self` in place and must return `None`.\n" +
        "3. **`__call__(self, *args)` (Callable Instances):** Lets an object act like a function (`cfg('PORT')` or PyTorch `model(tensor)`).\n" +
        "4. **Instance vs `@classmethod` vs `@staticmethod`:** Instance methods receive `self`; `@classmethod` receives `cls` so subclasses return their own type; `@staticmethod` receives no implicit argument.\n\n" +
        "**Concrete Trace (Factory Method Inheritance):**\n" +
        "• Suppose `AdminConfig` subclasses `Config`. Calling `AdminConfig.from_env('prod')` passes `cls = AdminConfig` into `from_env`, so `return cls(env)` creates an `AdminConfig` instance automatically.",
      mentalModel:
        "`__new__` builds and returns the empty car chassis; `__init__` paints and equips that chassis afterward. `@classmethod` hands the factory method the exact blueprint (`cls`) that was requested, so child classes automatically build child instances.",
      internalWorking:
        "1. `Config('prod')` invokes `type.__call__(Config, 'prod')`, which calls `Config.__new__(Config, 'prod')` and then `obj.__init__('prod')`.\n" +
        "2. Methods are non-data descriptors on the class: `obj.method` binds `self`, `Cls.method` for `@classmethod` binds `cls`, and `@staticmethod` returns the raw function unchanged.",
      codeDemo: {
        language: "python",
        code: `class Config:
    _instance = None

    def __new__(cls, *args, **kwargs):       # Controls actual instance creation!
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def __init__(self, env: str):            # Runs EVERY time Config(...) is called!
        self.env = env

    @classmethod
    def from_env(cls, env: str) -> "Config": # Uses cls, so subclasses return Subclass!
        return cls(env)

    def __call__(self, key: str) -> str:     # Allows cfg("PORT")!
        return f"{self.env}:{key}"`,
        explanation:
          "Watch out for the Singleton `__new__` gotcha: `__init__` still runs every time `Config(...)` is called unless guarded with an `_initialized` check."
      },
      tradeoffs:
        "• **Advantage:** Two-phase construction cleanly separates memory allocation from attribute setup, and `__call__` enables clean stateful strategies.\n" +
        "• **Limitation:** Writing singletons with `__new__` still re-runs `__init__` on every call and requires locking for thread safety—a module-level instance (`config = Config('prod')`) is far simpler and safer.",
      usedInProduction:
        "PyTorch `nn.Module.__call__` (wraps `forward()` with pre/post hooks), `datetime.fromtimestamp()` (`@classmethod`), and stateful rate limiters or ML model wrappers.",
      importantTakeaways: [
        "Use `@classmethod` (not `@staticmethod`) for alternative constructors (`from_json`, `from_env`) so subclasses work properly.",
        "`__new__` must return the created instance; `__init__` must return `None`.",
        "For singletons in Python, prefer a module-level object over overriding `__new__`."
      ],
      followUpQuestions: [
        {
          question: "When does `__init__` NOT run after `__new__` finishes?",
          answer: "If `__new__` returns an object that is not an instance of `cls` (for example, returning a different cached proxy type), Python skips calling `cls.__init__` automatically."
        },
        {
          question: "How can you subclass immutable `str` cleanly to auto-strip/uppercase values?",
          answer: "Override `__new__(cls, val)` and pass `val.strip().upper()` to `super().__new__(cls, ...)`—because by the time `__init__` runs, `str` bytes are already immutable."
        }
      ],
      relatedTopics: [
        { title: "MRO, C3 Linearization & super()", id: "py-exp-10" },
        { title: "OOP, Protocols & Dataclasses", id: "py-oop-1" }
      ]
    }
  },
  {
    id: "py-exp-10",
    question: "Explain Python **Multiple Inheritance, Diamond Problem & MRO (`C3 Linearization` + `super()`)**, plus **`__slots__`, Descriptors & Metaclasses**.",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "Python resolves multiple inheritance using C3 Linearization (`__mro__`), and `super()` calls the next class in `self`'s runtime MRO rather than always its direct parent. `__slots__` replaces per-instance `__dict__`s to save RAM, while descriptors and metaclasses customize attribute access and class creation.",
      whyItExists:
        "Without understanding C3 MRO and cooperative `super()`, diamond mixins either run shared base constructors twice or crash with `TypeError: Cannot create a consistent method resolution order`. Knowing `__slots__` and `__init_subclass__` also saves huge memory and avoids brittle metaclasses.",
      whatItIs:
        "Four advanced Python class-model mechanics:\n\n" +
        "1. **C3 Linearization (`__mro__`) & `super()`:** Given `class D(B, C)` where both inherit `Base`, Python computes a monotonic lookup order `(D, B, C, Base, object)` so children precede parents and `Base` appears once. `super()` advances to the next entry in `self.__mro__`.\n" +
        "2. **`__slots__` Memory Layout:** Declaring `__slots__ = ('x', 'y')` removes the per-instance `__dict__` hash table and stores fields in fixed slot descriptors, cutting RAM by 40–60% when creating millions of small objects.\n" +
        "3. **Descriptors (`__get__`, `__set__`, `__delete__`):** Objects placed on a class that intercept attribute lookup—powering `@property`, methods, and SQLAlchemy ORM columns.\n" +
        "4. **Metaclasses vs `__init_subclass__`:** A metaclass (`class Meta(type)`) intercepts class creation itself, but `__init_subclass__` (Python 3.6+) handles 95% of validation and plugin-registration needs cleanly without metaclass conflicts.\n\n" +
        "**Concrete Trace (Attribute Lookup Order):**\n" +
        "• Reading `obj.attr` checks: (1) Data descriptors (`__get__` + `__set__`, e.g., `@property`) on `type(obj).__mro__`, (2) `obj.__dict__` (or slot descriptor), (3) Non-data descriptors (`__get__` only, e.g., methods) and class attributes on `__mro__`.",
      mentalModel:
        "`__mro__` flattens a branching family tree into a single ordered queue (`D -> B -> C -> Base`). Each `super()` call hands the baton to the next person in that queue so `Base` runs once. `__slots__` replaces each object's flexible backpack (`__dict__`) with fixed pockets sewn into the class.",
      internalWorking:
        "1. C3 merge preserves local precedence order (listed bases left-to-right) and monotonicity; if `class Broken(Base, Sub)` puts a parent ahead of its child, C3 raises `TypeError`.\n" +
        "2. Defining `__slots__` on a base class creates C-level member descriptors at fixed byte offsets inside each `PyObject` struct.",
      codeDemo: {
        language: "python",
        code: `# 1. Lightweight Memory Optimization with __slots__ (Zero per-object __dict__!):
class CompactPoint:
    __slots__ = ("x", "y")
    def __init__(self, x: float, y: float):
        self.x, self.y = x, y

# 2. Modern Class Registration WITHOUT heavy Metaclasses (__init_subclass__):
class Plugin:
    registry: dict[str, type["Plugin"]] = {}
    def __init_subclass__(cls, *, plugin_name: str, **kwargs):
        super().__init_subclass__(**kwargs)
        Plugin.registry[plugin_name] = cls

class PdfExporter(Plugin, plugin_name="pdf"):
    pass  # Automatically registers Plugin.registry["pdf"] = PdfExporter!`,
        explanation:
          "`__init_subclass__` delivers automatic subclass registration or validation in a few readable lines without custom metaclass conflicts."
      },
      tradeoffs:
        "• **Advantage:** `__slots__` cuts memory sharply on high-volume models, and `__init_subclass__` keeps plugin frameworks simple.\n" +
        "• **Limitation:** Subclasses of a `__slots__` class must also declare `__slots__ = ()` or they silently gain a `__dict__` again, and slotted objects reject ad-hoc attributes (`obj.extra = 1`).",
      usedInProduction:
        "FastAPI/Pydantic v2 (`ModelMetaclass`), Django Models/Forms, SQLAlchemy (`Column` descriptors), and high-volume AST or telemetry nodes (`slots=True`).",
      importantTakeaways: [
        "Inspect inheritance order anytime via `MyClass.__mro__` or `MyClass.mro()`.",
        "Prefer `__init_subclass__` or class decorators over custom metaclasses unless rewriting the class namespace before creation.",
        "With `__slots__`, every subclass must also declare `__slots__` to stay `__dict__`-free."
      ],
      followUpQuestions: [
        {
          question: "Difference between a Data Descriptor and a Non-Data Descriptor in Python attribute lookup?",
          answer: "A data descriptor implements `__set__` or `__delete__` alongside `__get__` (like `@property`) and takes priority over `obj.__dict__`. A non-data descriptor implements only `__get__` (like regular methods), so an entry in `obj.__dict__` overrides it."
        },
        {
          question: "Why does `class X(A, B)` sometimes raise `Cannot create a consistent MRO`?",
          answer: "C3 linearization fails when base classes violate monotonicity—for example, `class Child(Base, Sub)` where `Sub` inherits from `Base`, forcing `Base` ahead of its own subclass `Sub`."
        }
      ],
      relatedTopics: [
        { title: "@dataclass vs NamedTuple vs Pydantic", id: "py-phase2-5" },
        { title: "__new__ vs __init__ & classmethod", id: "py-exp-9" }
      ]
    }
  },
  {
    id: "py-exp-11",
    question: "Explain Python **Exception Handling (`try/except/else/finally`, `raise ... from`, ExceptionGroups)** and **File I/O (`pathlib`, UTF-8, `with` buffering)**.",
    difficulty: "Easy",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Code-Based",
    answer: {
      quickAnswer:
        "Python `try` blocks support four clauses: `try` (guarded code), `except` (runs on error), `else` (runs only when zero exceptions occurred), and `finally` (always runs). Use `raise ... from err` to chain causes, and `pathlib.Path` with `with` and `encoding='utf-8'` for safe file I/O.",
      whyItExists:
        "Putting too much logic inside `try:` accidentally swallows unrelated `KeyError` or `ValueError` bugs, re-raising without `from err` obscures root-cause tracebacks, and omitting `encoding='utf-8'` causes `UnicodeDecodeError` failures when code moves between macOS, Linux, and Windows.",
      whatItIs:
        "Clean error handling and file I/O in Python:\n\n" +
        "1. **Four-Clause `try` Flow:** Keep `try:` as narrow as possible around the operation that can fail. Use `else:` for follow-up processing so `except` does not mask unrelated bugs, and `finally:` (or a `with` block) for guaranteed cleanup.\n" +
        "2. **Exception Chaining (`raise ... from`):** `raise RuntimeError(...) from exc` sets `__cause__` explicitly so tracebacks show both errors; `from None` hides noisy internal causes when exposing public errors.\n" +
        "3. **Modern `pathlib` & UTF-8 File I/O:** Prefer `Path.open('r', encoding='utf-8')` inside a `with` block over string `os.path.join` paths or relying on platform-default encodings. For large files, iterate line by line (`for line in f:`) so Python streams via an internal buffer instead of reading the whole file into RAM.\n\n" +
        "**Concrete Trace (`else:` Clause Protection):**\n" +
        "• In `load_config()`, if `cfg_path.open()` succeeds and `data.strip()` somehow raises an error inside `else:`, `except OSError` will **not** catch it—preventing a logic error from being misreported as a missing file.",
      mentalModel:
        "Put only the fragile glass step inside `try:`, handle broken glass in `except:`, process the intact result in `else:`, and let `with` automatically sweep up and lock the door when leaving.",
      codeDemo: {
        language: "python",
        code: `from pathlib import Path

def load_config(cfg_path: Path) -> str:
    try:
        with cfg_path.open("r", encoding="utf-8") as f:
            data = f.read()
    except OSError as exc:
        raise RuntimeError(f"Failed reading {cfg_path}") from exc  # Preserves __cause__ cleanly!
    else:
        return data.strip()  # Runs ONLY if file read succeeded — won't catch wrong OSError!`,
        explanation:
          "Using `with` closes the file descriptor immediately when exiting the block—even if reading raises an exception."
      },
      tradeoffs:
        "• **Advantage:** Narrow `try`/`else` blocks plus `pathlib` and `with` eliminate silent error masking and leaked file descriptors.\n" +
        "• **Limitation:** Never put a `return` statement inside `finally:`, because returning from `finally:` silently swallows any active exception raised in `try` or `except`.",
      usedInProduction:
        "Custom domain exception hierarchies (`class AppError(Exception)`), `pathlib` ETL pipelines, `ExceptionGroup` + `except*` for concurrent tasks, and `contextlib.suppress(FileNotFoundError)` for idempotent file cleanup.",
      importantTakeaways: [
        "Catch specific exceptions (`ValueError`, `OSError`)—never bare `except:`, which also catches `KeyboardInterrupt` and `SystemExit`.",
        "Use `raise ... from err` when wrapping exceptions so root-cause tracebacks stay intact.",
        "Always pass `encoding='utf-8'` when opening text files with `pathlib.Path`."
      ],
      followUpQuestions: [
        {
          question: "Difference between `raise CustomError() from err` vs `raise CustomError()` inside an `except` block?",
          answer: "`from err` sets `__cause__` explicitly ('The above exception was the direct cause'), whereas `raise CustomError()` sets implicit `__context__` ('During handling of the above exception...')."
        },
        {
          question: "How does `contextlib.ExitStack` help when opening a dynamic list of N files cleanly?",
          answer: "`with ExitStack() as stack: files = [stack.enter_context(p.open(encoding='utf-8')) for p in paths]` opens N files dynamically and guarantees all of them close in reverse order on exit."
        }
      ],
      relatedTopics: [
        { title: "Context Managers & AsyncExitStack", id: "py-context-mgr-1" },
        { title: "Generators & File Streaming", id: "py-phase2-4" }
      ]
    }
  },
  {
    id: "py-exp-12",
    question: "Compare **WSGI (`Flask`/`Django`) vs ASGI (`FastAPI`/`Uvicorn`)**, Dependency Injection, and Sync vs Async Endpoints inside **FastAPI**.",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "WSGI (`Gunicorn + Flask/Django`) handles requests synchronously with one worker thread per connection, whereas ASGI (`Uvicorn + FastAPI`) runs an async event loop supporting thousands of concurrent requests, WebSockets, and streaming. In FastAPI, `def` routes run in a threadpool, while `async def` routes must stay strictly non-blocking.",
      whyItExists:
        "Declaring a FastAPI route as `async def` and then calling blocking libraries like `requests.get()` or sync SQLAlchemy freezes the entire event loop for every active user—turning a single slow downstream call into a full service outage.",
      whatItIs:
        "How WSGI, ASGI, and FastAPI endpoint dispatching work:\n\n" +
        "1. **WSGI (`Flask` / sync `Django`):** Synchronous request-response interface where each active HTTP request ties up a process or thread until it finishes, making thousands of long-lived WebSocket or LLM SSE connections expensive.\n" +
        "2. **ASGI (`FastAPI` / `Uvicorn`):** Built on an `asyncio` (or `uvloop`) event loop that multiplexes thousands of concurrent HTTP, WebSocket, and Server-Sent Event streams on a single worker.\n" +
        "3. **FastAPI `def` vs `async def` Dispatch:**\n" +
        "   • Plain `def route():` is automatically dispatched onto AnyIO's worker `ThreadPool` (default 40 threads), making sync SDKs like `requests` or `psycopg2` safe.\n" +
        "   • `async def route():` executes directly on the event loop thread—only call `await`able libraries (`httpx.AsyncClient`, `asyncpg`) or offload blocking work via `await asyncio.to_thread(...)`.\n" +
        "4. **Dependency Injection (`Depends`):** Resolves per-request dependencies (like auth or DB sessions) and runs `yield` teardown automatically after the response is sent.\n\n" +
        "**Concrete Trace (Blocking Trap):**\n" +
        "• If `async def route():` runs `time.sleep(2)`, 100 concurrent health checks wait `2s+` in line behind it.\n" +
        "• Changing it to `def route():` (or `await asyncio.sleep(2)`) lets all 100 health checks respond concurrently.",
      mentalModel:
        "In FastAPI, `def` routes safely pull over into a side lane (worker threadpool) so blocking I/O does not stall anyone else. `async def` routes drive in the single express lane—stopping for blocking sync code causes a pileup behind you.",
      comparisonTable: {
        title: "WSGI (Flask / Django) vs ASGI (FastAPI / Uvicorn)",
        headers: ["Dimension", "WSGI (Gunicorn Sync)", "ASGI (Uvicorn / Hypercorn)"],
        rows: [
          ["Concurrency Model", "Sync callable `(environ, start_response)`; 1 thread/process per req", "Async Event Loop (`asyncio`/`uvloop`) multiplexing 1,000s connections"],
          ["WebSockets & SSE", "Requires hacky gevent/Channels extensions", "First-class native WebSocket, HTTP/2 & LLM SSE streaming"],
          ["FastAPI `def` Route", "N/A", "Auto-offloaded safely to AnyIO `ThreadPool` (default cap 40 threads)"],
          ["FastAPI `async def` Route", "N/A", "Runs directly on Event Loop — MUST only call `await` async libraries (`httpx`, `asyncpg`)!"]
        ]
      },
      codeDemo: {
        language: "python",
        code: `from fastapi import FastAPI, Depends
import httpx

app = FastAPI()

async def get_http_client() -> httpx.AsyncClient:
    async with httpx.AsyncClient(timeout=5.0) as client:
        yield client  # Cleaned up automatically after response finishes!

@app.get("/health-proxy")
async def proxy(client: httpx.AsyncClient = Depends(get_http_client)):
    resp = await client.get("https://httpbin.org/status/200")
    return {"upstream": resp.status_code}`,
        explanation:
          "In production, initialize one shared `httpx.AsyncClient` or DB pool inside FastAPI's `lifespan` context manager instead of opening a fresh TCP/TLS pool per request."
      },
      tradeoffs:
        "• **Advantage:** ASGI handles high-concurrency I/O, streaming, and WebSockets with minimal memory per connection.\n" +
        "• **Limitation:** One blocking call inside `async def` stalls the whole worker, and in Kubernetes/Docker you still need multiple Uvicorn pods (or `gunicorn -k uvicorn.workers.UvicornWorker --workers 4`) to use multiple CPU cores.",
      usedInProduction:
        "FastAPI + Pydantic v2 + Uvicorn (`uvloop`) powers high-concurrency LLM orchestration gateways, ML inference APIs, and modern Python microservices.",
      importantTakeaways: [
        "FastAPI `def` routes run in a threadpool (safe for sync DB/HTTP SDKs); `async def` routes run on the event loop (must stay non-blocking).",
        "Initialize long-lived shared pools (`asyncpg`, `httpx.AsyncClient`, `Redis`) inside FastAPI's `lifespan` handler.",
        "Scale across CPU cores in production with multiple single-worker pods or Gunicorn + `UvicornWorker`."
      ],
      followUpQuestions: [
        {
          question: "How do FastAPI `BackgroundTasks` differ from Celery / Redis Queue?",
          answer: "`BackgroundTasks` run in-process right after the HTTP response is sent—good for lightweight logs or webhooks, but lost forever if the pod restarts. Durable retries and heavy jobs belong in Celery, Dramatiq, or Temporal."
        },
        {
          question: "How do you prevent Pydantic validation from bottlenecking huge 5MB responses?",
          answer: "Use Pydantic v2 (backed by Rust `pydantic-core`), switch to `ORJSONResponse` for faster JSON encoding, or bypass re-validation on trusted internal projections with `model_construct()`."
        }
      ],
      relatedTopics: [
        { title: "AsyncIO Event Loop & TaskGroup", id: "py-phase2-7" },
        { title: "pytest Fixtures & Tooling", id: "py-phase2-8" }
      ]
    }
  },
  {
    id: "py-exp-13",
    question: "Write **Thread-Safe LRU Cache**, **Rate Limiter**, and solve **Python Algorithmic Complexity Pitfalls (`bisect`, `heapq`, `zip`, `in`)**.",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Code-Based",
    answer: {
      quickAnswer:
        "Combine `collections.OrderedDict` with `threading.Lock` for an `O(1)` thread-safe LRU cache, and `collections.deque` with `time.monotonic()` for a sliding-window rate limiter. For algorithmic tasks, use `heapq` (`O(N log K)` Top-K), `bisect` (`O(log N)` binary search), `set` (`O(1)` membership), and `zip(..., strict=True)`.",
      whyItExists:
        "Rebuilding a custom doubly-linked list by hand in Python wastes time, while common standard-library pitfalls—like placing `@functools.lru_cache` on instance methods, scanning lists with `x in lst`, or silently truncating mismatched `zip()` inputs—cause memory leaks and hidden `O(N^2)` bottlenecks.",
      whatItIs:
        "Four essential Python standard-library patterns and traps:\n\n" +
        "1. **Thread-Safe `O(1)` LRU Cache (`OrderedDict` + `threading.Lock`):** `OrderedDict` pairs a hash table with a doubly-linked list in C. Calling `move_to_end(key)` marks recent access in `O(1)`, and `popitem(last=False)` evicts the least-recently-used head in `O(1)`.\n" +
        "2. **Thread-Safe Sliding-Window Rate Limiter (`deque` + `time.monotonic()`):** Store per-user request timestamps in a `deque`. Under a lock, pop timestamps older than `now - window_sec` from the left (`O(1)` per expired entry), then allow if `len(q) < limit`.\n" +
        "3. **Top-K & Binary Search (`heapq` & `bisect`):** `heapq` is a Min-Heap (negate values `-x` or store `(-priority, seq, item)` for Max-Heap). `bisect_left` finds insertion positions in sorted lists in `O(log N)`.\n" +
        "4. **Complexity & Safety Traps:** Convert lists to `set` before repeated `x in c` checks (`O(1)` vs `O(N)`), and pass `zip(a, b, strict=True)` (Python 3.10+) so unequal lengths raise `ValueError` instead of dropping tail items.\n\n" +
        "**Concrete Trace (LRU Eviction, `cap=2`):**\n" +
        "• `put('a', 1)` -> `['a']`; `put('b', 2)` -> `['a', 'b']`; `get('a')` moves `'a'` to end -> `['b', 'a']`.\n" +
        "• `put('c', 3)` exceeds `cap=2`, so `popitem(last=False)` evicts `'b'` in `O(1)` leaving `['a', 'c']`.",
      mentalModel:
        "`OrderedDict` already ships a C-level doubly-linked list wired to a hash map, so wrapping `move_to_end` and `popitem(last=False)` in a `threading.Lock()` gives you a production-grade `O(1)` LRU cache in 15 lines.",
      codeDemo: {
        language: "python",
        code: `from collections import OrderedDict
import threading, heapq, bisect

# 1. Thread-Safe O(1) LRU Cache in 15 lines:
class ThreadSafeLRU:
    def __init__(self, cap: int):
        self.cap = cap
        self._lock = threading.Lock()
        self._cache: OrderedDict[str, object] = OrderedDict()

    def get(self, key: str):
        with self._lock:
            if key not in self._cache: return None
            self._cache.move_to_end(key)
            return self._cache[key]

    def put(self, key: str, val: object) -> None:
        with self._lock:
            if key in self._cache: self._cache.move_to_end(key)
            self._cache[key] = val
            if len(self._cache) > self.cap:
                self._cache.popitem(last=False)  # Evicts LRU head in O(1)!

# 2. Top-K Largest cleanly via heapq in O(N log K):
top3 = heapq.nlargest(3, [12, 5, 99, 43, 8, 71])`,
        explanation:
          "Use `zip(a, b, strict=True)` (Python 3.10+) whenever pairing sequences so mismatched lengths fail loudly instead of silently truncating."
      },
      tradeoffs:
        "• **Advantage:** Standard-library C implementations (`OrderedDict`, `heapq`, `bisect`, `deque`) are fast, well-tested, and concise.\n" +
        "• **Limitation:** Applying `@functools.lru_cache` directly on an instance method (`def fetch(self, id)`) caches `(self, id)` strongly inside the function object—pinning `self` in RAM forever! Put `@lru_cache` on standalone functions or use `cachetools.TTLCache` per instance.",
      usedInProduction:
        "In-memory TTL/LRU caches (`cachetools`), Dijkstra priority queues (`heapq`), consistent hashing rings (`bisect.bisect_left`), and API rate limiters (`deque` + `time.monotonic()`).",
      importantTakeaways: [
        "Never apply `@functools.lru_cache` directly on instance methods—it leaks strong references to `self`.",
        "Use `OrderedDict` + `threading.Lock` for thread-safe `O(1)` LRU caches and `deque` + `time.monotonic()` for sliding-window rate limiters.",
        "Use `zip(..., strict=True)`, `heapq` for Top-K, `bisect` for sorted search, and `set` for `O(1)` membership checks."
      ],
      followUpQuestions: [
        {
          question: "Why can `heapq.heappush(h, (priority, task_obj))` crash when two tasks share identical priority?",
          answer: "When tuples tie on index `0` (`priority`), Python compares index `1` (`task_obj < task_obj`), raising `TypeError` unless `task_obj` implements `__lt__` or you insert a tie-breaking counter `(priority, seq, task_obj)`."
        },
        {
          question: "Difference between `list.sort()` sorting tuples vs `sorted(..., key=lambda x: x[1])` stability?",
          answer: "Python's Timsort (`list.sort` and `sorted`) is 100% stable (`O(N log N)` worst case, `O(N)` on nearly sorted data), preserving the original relative order of elements with equal sort keys."
        }
      ],
      relatedTopics: [
        { title: "CPython Compact Dict Internals", id: "py-exp-1" },
        { title: "Design LRU Cache (LLD)", id: "sd-lld-case-8" }
      ]
    }
  }
];
