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
        "**`__new__(cls, *args)`** is a static-like allocator that creates and returns the new instance (override for Singletons or immutable subclasses like `str`/`tuple` before object creation freezes); **`__init__(self, *args)`** initializes that instance afterward (`returns None`). **`__call__(self, *args)`** makes an instance directly invokable like a function (`model(tensor)` in PyTorch!). Among methods: **Instance methods** bind `self`; **`@classmethod`** binds `cls` (respecting inheritance cleanly—gold standard for alternative factory constructors `User.from_json(raw)`!); **`@staticmethod`** receives neither `self` nor `cls` (pure utility namespaced on the class).",
      whyItExists:
        "Explains why `from_dict()` should ALWAYS be `@classmethod` instead of `@staticmethod` (subclass `AdminUser.from_dict()` returns an `AdminUser`, NOT a hardcoded `User`!) and how PyTorch `nn.Module` uses `__call__`.",
      whatItIs:
        "Two-phase CPython object construction (`__new__` -> `__init__`), callable objects (`__call__`), and method binding descriptors.",
      mentalModel:
        "`__new__` stamps out the physical car chassis (`must return the object!`); `__init__` paints and equips that chassis (`returns None`). `@classmethod` passes the blueprint class `cls` so child classes produce child instances automatically!",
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
          "Watch out for the Singleton `__new__` gotcha: `__init__` STILL runs after `__new__` returns the cached instance unless guarded with an `_initialized` flag!"
      },
      tradeoffs:
        "For Python Singletons, a simple module-level singleton object (`config = Config()` imported cleanly across modules) is far simpler and more Pythonic than overriding `__new__` (plus zero thread-race checks!).",
      usedInProduction:
        "PyTorch `nn.Module.__call__` (wraps `forward()` with pre/post hooks), `datetime.fromtimestamp()` (`@classmethod`), and callable stateful strategies.",
      importantTakeaways: [
        "Always use **`@classmethod`** (not `@staticmethod`) for alternative constructors (`from_json`, `from_bytes`) so inheritance works properly.",
        "`__new__` MUST return the created instance; `__init__` MUST return `None`."
      ],
      followUpQuestions: [
        {
          question: "When does `__init__` NOT run after `__new__` finishes?",
          answer: "If `__new__` returns an object that is NOT an instance of `cls` (e.g., returning a completely different cached proxy type), Python skips calling `cls.__init__` automatically."
        },
        {
          question: "How can you subclass immutable `str` cleanly to auto-strip/uppercase values?",
          answer: "Override `__new__(cls, val)` passing `val.strip().upper()` into `super().__new__(cls, ...)`—because by the time `__init__` runs, `str` bytes are already immutable!"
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
        "Python resolves Multiple Inheritance cleanly without Java's interface restriction using **C3 Linearization (`Class.__mro__`)**: a deterministic left-to-right, depth-first topological order preserving parent precedence (`D(B, C)` resolves `D -> B -> C -> Base -> object`). Crucially, **`super()` does NOT mean 'my parent class'—it dispatches to the NEXT class in `self`'s runtime `__mro__`**! Meanwhile, **`__slots__ = ('x', 'y')`** removes per-instance dynamic `__dict__` hash tables, cutting RAM 40–60% for millions of objects; **Descriptors** (`__get__`/`__set__`) implement `@property` and ORM columns cleanly; and **Metaclasses** (`class Meta(type):`) intercept class creation (though `__init_subclass__` handles 95% of use cases more cleanly!).",
      whyItExists:
        "Explains why `class Broken(Base, Sub):` raises `TypeError: Cannot create a consistent method resolution order (MRO)` and how SQLAlchemy/Pydantic build declarative fields via Descriptors + Metaclasses.",
      whatItIs:
        "C3 MRO algorithm, cooperative mixin `super()`, C-array slot memory layouts, and descriptor/metaclass hooks.",
      mentalModel:
        "`__mro__` flattens a diamond family tree into one deterministic queue line (`D -> B -> C -> A`). Every `super()` call simply hands the baton to the next person standing behind you in that queue—guaranteeing `A` gets called ONLY ONCE!",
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
          "`__init_subclass__` gives you 95% of classic Metaclass auto-registration/validation power in 4 readable lines without metaclass inheritance conflicts!"
      },
      tradeoffs:
        "Remember with `__slots__`: subclasses MUST also define `__slots__ = ()` (otherwise subclass gets a new `__dict__` silently!), and instances lose dynamic `obj.ad_hoc = 1` attribute assignment.",
      usedInProduction:
        "FastAPI/Pydantic v2 (`ModelMetaclass`), Django Models/Forms, SQLAlchemy (`Column` descriptors), and high-volume AST/telemetry nodes (`slots=True`).",
      importantTakeaways: [
        "Inspect MRO anytime with `MyClass.__mro__` or `MyClass.mro()`.",
        "Prefer **`__init_subclass__`** or class decorators over custom Metaclasses unless transforming namespaces before creation."
      ],
      followUpQuestions: [
        {
          question: "Difference between a Data Descriptor and a Non-Data Descriptor in Python attribute lookup?",
          answer: "A **Data Descriptor** defines `__set__` or `__delete__` alongside `__get__` and takes **highest precedence BEFORE instance `__dict__`** (`@property`); a **Non-Data Descriptor** defines only `__get__` (plain methods!) so instance `__dict__` overrides it cleanly."
        },
        {
          question: "Why does `class X(A, B)` sometimes raise `Cannot create a consistent MRO`?",
          answer: "When `A` and `B` violate local monotonicity (e.g., trying `class Child(Base, Sub)` where `Sub` inherits `Base`—putting `Base` ahead of its own specialization `Sub` breaks C3!)."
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
        "Python `try` supports 4 clauses cleanly: `try` (guarded code) -> `except E as err` (runs on match) -> **`else`** (runs ONLY if `try` raised ZERO exceptions—keeping error handlers narrow!) -> **`finally`** (ALWAYS runs for cleanup, even across `return`!). Always chain wrapped exceptions cleanly with **`raise ServiceError(...) from err`** (`from None` hides noisy low-level cause!). For files, prefer **`pathlib.Path`** with **`with path.open('r', encoding='utf-8')`** (`ALWAYS specify encoding='utf-8'` explicitly!) rather than OS-dependent defaults or legacy `os.path.join` strings.",
      whyItExists:
        "Classic bugs: putting too much logic inside `try:` (accidentally catching unrelated `KeyError`s instead of keeping narrow `else:`!), losing exception tracebacks (`raise NewEx()` without `from`), and forgetting `encoding='utf-8'` on Windows/Linux containers.",
      whatItIs:
        "4-clause exception semantics, explicit cause chaining (`__cause__` vs `__context__`), and modern `pathlib` safe resource I/O.",
      mentalModel:
        "Put ONLY the fragile glass operation inside `try:`, process the safely loaded data inside `else:`, catch specific errors inside `except:`, and rely on `with` (context managers) rather than manual `finally: f.close()`.",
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
          "Using `with` handles deterministic file descriptor closure immediately upon exiting the block—even if an exception occurs mid-read."
      },
      tradeoffs:
        "Remember: putting `return` inside `finally:` silently swallows active exceptions raised in `try`/`except` (same anti-pattern as Java!)—avoid returning from `finally`.",
      usedInProduction:
        "Custom service exception hierarchies (`class AppError(Exception)`), `pathlib` ETL pipelines, and `contextlib.suppress(FileNotFoundError)` for clean idempotent deletes.",
      importantTakeaways: [
        "Always catch specific exceptions (`ValueError`, `OSError`)—NEVER bare `except:` (which catches `KeyboardInterrupt` & `SystemExit`!).",
        "Use **`raise ... from err`** when wrapping exceptions and specify **`encoding='utf-8'`** on file opens."
      ],
      followUpQuestions: [
        {
          question: "Difference between `raise CustomError() from err` vs `raise CustomError()` inside an `except` block?",
          answer: "`from err` sets `__cause__` explicitly ('The above exception was the direct cause'); plain `raise CustomError()` sets implicit `__context__` ('During handling of the above...')."
        },
        {
          question: "How does `contextlib.ExitStack` help when opening a dynamic list of N files cleanly?",
          answer: "`with ExitStack() as stack: files = [stack.enter_context(open(p)) for p in paths]` opens N files dynamically and guarantees ALL close reliably in reverse order!"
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
        "**WSGI** (legacy PEP 3333: `Gunicorn + Flask/Django`) is synchronous **1 thread/worker per active HTTP request**, blocking cleanly on sync DB calls yet struggling on 1,000s of concurrent SSE/WebSockets or slow LLM streams. **ASGI** (`Uvicorn + FastAPI/Starlette`) runs natively on an **async event loop**, handling thousands of concurrent connections effortlessly (HTTP, WebSockets, SSE streaming). **Critical FastAPI trap**: declaring `def route():` (NO `async`) automatically runs in Uvicorn's **AnyIO ThreadPool (40 threads)** so sync `requests`/`sqlalchemy` stay safe—whereas declaring `async def route():` AND calling sync `time.sleep()`/`requests.get()` freezes the **entire Event Loop**!",
      whyItExists:
        "Understanding FastAPI's `def` vs `async def` dispatch internals is one of the highest-signal modern Python backend/AI interview questions.",
      whatItIs:
        "Synchronous WSGI worker scaling vs Asynchronous ASGI event loop concurrency and FastAPI `Depends()` DI.",
      mentalModel:
        "`def` routes in FastAPI safely step aside into a worker thread pool so blocking I/O doesn't stall neighbors. `async def` routes sit directly on the VIP express lane—stopping for blocking sync code jams every car behind you!",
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
          "Note in production: reuse ONE app-scoped shared `httpx.AsyncClient` inside FastAPI `lifespan` instead of constructing a fresh TCP/TLS pool per request!"
      },
      tradeoffs:
        "In production Docker/K8s, run **Gunicorn + UvicornWorker** (`--workers 4`) or multiple single-worker Uvicorn Pods (1 pod = 1 process + K8s HPA!) so you scale across CPU cores cleanly without fighting process managers inside containers.",
      usedInProduction:
        "FastAPI + Pydantic v2 + Uvicorn (`uvloop`) serves high-concurrency LLM orchestration APIs, ML inference gateways, and modern Python microservices.",
      importantTakeaways: [
        "FastAPI **`def`** route -> runs in ThreadPool (use for blocking sync DB SDKs); **`async def`** route -> runs on Event Loop (MUST stay strictly non-blocking!).",
        "Manage long-lived shared pools (`asyncpg`, `httpx.AsyncClient`, `Redis`) cleanly inside FastAPI's **`lifespan` async context manager**."
      ],
      followUpQuestions: [
        {
          question: "How do FastAPI `BackgroundTasks` differ from Celery / Redis Queue?",
          answer: "`BackgroundTasks` run in-process right after sending the HTTP response (great for tiny fast logs/webhooks; **lost forever if the Pod crashes/restarts!**). Durable retries/heavy jobs belong in **Celery / Dramatiq / Temporal**."
        },
        {
          question: "How do you prevent Pydantic validation from bottlenecking huge 5MB responses?",
          answer: "Use **Pydantic v2** (written in Rust!), return `ORJSONResponse` for faster serialization, or stream/skip validation on trusted internal DB projections (`model_construct`)."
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
        "In Python live coding, leverage standard-library C accelerators cleanly: **`OrderedDict`** (`move_to_end` + `popitem(last=False)`) builds an `O(1)` **LRU Cache** in 15 lines (or `@functools.lru_cache(maxsize=1024)` for pure functions—remember `lru_cache` holds strong refs to arguments/self!). Use **`bisect`** (`bisect_left`/`insort`) for `O(log N)` sorted lookups, **`heapq`** (Min-Heap; negate numbers `-x` or store `(-prio, item)` tuples for Max-Heap!) for Top-K streaming, and watch **`x in list` (`O(N)`) vs `x in set` (`O(1)`)** inside loops!",
      whyItExists:
        "Practical Python coding rounds look for standard-library fluency (`heapq`, `bisect`, `OrderedDict`, `enumerate`, `zip(strict=True)`) alongside clean thread safety (`threading.Lock`).",
      whatItIs:
        "Interview implementation patterns uniting `OrderedDict` LRU, `threading.RLock`, `heapq`, and standard-lib gotchas.",
      mentalModel:
        "`OrderedDict` already keeps an internal C doubly-linked list + dict—giving you LeetCode #146 LRU Cache out of the box cleanly when guarded by `threading.Lock()`!",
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
          "Also check `zip(a, b, strict=True)` (Python 3.10+) so mismatched-length iterables fail loudly instead of silently truncating to the shorter sequence!"
      },
      tradeoffs:
        "Applying `@functools.lru_cache` on an **instance method** (`def fetch(self, id)`) caches `(self, id)` strongly inside the function object—keeping the class instance alive forever (memory leak!). Store `@lru_cache` on standalone functions or per-instance in `__init__` (`cachetools.TTLCache`).",
      usedInProduction:
        "Custom config TTL caches (`cachetools`), Dijkstra shortest-path (`heapq`), consistent hashing rings (`bisect.bisect_left`), and batch dedup filters.",
      importantTakeaways: [
        "NEVER place `@functools.lru_cache` directly on instance methods (leaks `self` references forever!).",
        "Use `zip(..., strict=True)` (3.10+), `heapq` for Top-K, `bisect` for sorted binary search, and `set` for O(1) membership."
      ],
      followUpQuestions: [
        {
          question: "Why can `heapq.heappush(h, (priority, task_obj))` crash when two tasks share identical priority?",
          answer: "If tuples tie on element `0` (`priority`), Python compares element `1` (`task_obj < task_obj`), raising `TypeError` unless `task_obj` defines `__lt__` or a monotonic counter `(priority, seq, task_obj)` sits in between!"
        },
        {
          question: "Difference between `list.sort()` sorting tuples vs `sorted(..., key=lambda x: x[1])` stability?",
          answer: "Python's **Timsort** (`list.sort` / `sorted`) is **100% stable (`O(N log N)` worst-case, `O(N)` nearly-sorted)**—preserving relative original order on equal keys!"
        }
      ],
      relatedTopics: [
        { title: "CPython Compact Dict Internals", id: "py-exp-1" },
        { title: "Design LRU Cache (LLD)", id: "sd-lld-case-8" }
      ]
    }
  }
];
