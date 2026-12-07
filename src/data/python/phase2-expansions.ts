import { Question } from "@/types";

export const pythonCoreAdditions: Question[] = [
  {
    id: "py-phase2-1",
    question: "Compare **`is` vs `==`**, CPython **Small Integer (`-5..256`) & String Interning**, and **Compact `dict` Hash Table Internals**.",
    difficulty: "Easy",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "`==` tests **value equality** (`__eq__()`), whereas `is` tests **object identity** (`id(a) == id(b)`, identical Heap `PyObject*` pointer!). Because CPython pre-allocates singletons for integers `-5` to `256` and interns identifier-like strings (`sys.intern`), `a = 256; b = 256; a is b` returns `True` while `a = 257` may return `False` (always check `None` with `is None`, NEVER numbers/strings!). Inside **`dict`** (Python 3.7+), CPython uses a **two-array compact open-addressing table** (`dk_indices` sparse hash array + `dk_entries` dense `[hash, key, val]` array)—preserving insertion order cleanly while saving ~20–25% RAM.",
      whyItExists:
        "Interviewers catch subtle `is` bugs (`if x is 200:`) and check whether you understand why Python dicts became both **ordered** AND **smaller** in Python 3.6+/3.7+.",
      whatItIs:
        "Identity vs equality semantics, CPython object caching pools, and compact insertion-ordered hash tables.",
      mentalModel:
        "`is` checks 'Are we holding the exact same physical house key (`id()`)?' `==` checks 'Do these two houses have identical rooms inside?' Compact `dict` keeps entries tightly packed in insertion order in `dk_entries` while `dk_indices` holds tiny 1/2/4-byte index pointers.",
      codeDemo: {
        language: "python",
        code: `x = 256; y = 256
print(x is y)        # True (cached [-5, 256] singleton!)
a = 1000; b = 1000
print(a == b)        # True (ALWAYS use == for values, 'is' ONLY for None / sentinels!)

# Python 3.7+ Compact Ordered Dict: keys preserve exact insertion order cleanly!
d = {"z": 1, "a": 2, "m": 3}
print(list(d.keys()))  # ['z', 'a', 'm']`,
        explanation:
          "Note: compile-time constant folding inside a single function bytecode block can coalesce two `1000` literals, whereas runtime computation (`int('1000')`) allocates distinct `PyObject`s."
      },
      tradeoffs:
        "Custom `__eq__` without `__hash__` automatically sets `__hash__ = None` in Python—making mutable/custom equality classes unhashable (`TypeError` in sets/dicts) rather than silently leaking HashMap bugs!",
      usedInProduction:
        "Sentry/Pydantic/FastAPI check sentinels cleanly via `MISSING = object(); if val is MISSING:` rather than overloading `None`.",
      importantTakeaways: [
        "Always use `is None` / `is not None`; NEVER use `is` to compare strings or numbers.",
        "`dict` preserves insertion order guaranteed by the Python language spec since **Python 3.7**."
      ],
      followUpQuestions: [
        {
          question: "Why does `class User` defining `__eq__` automatically lose hashability unless `__hash__` is also defined?",
          answer: "To enforce the `a == b => hash(a) == hash(b)` invariant—Python sets `__hash__ = None` when `__eq__` is overridden so broken objects can't corrupt `dict` or `set` buckets."
        },
        {
          question: "Why use `x is None` instead of `x == None`?",
          answer: "`x is None` executes a single C pointer comparison (cannot be fooled by a custom class overriding `__eq__` to return `True` for `None`!)."
        }
      ],
      relatedTopics: [
        { title: "Lists, Tuples, Sets & Dicts", id: "py-basic-2" },
        { title: "Mutable Default Argument & Copy Traps", id: "py-phase2-2" }
      ]
    }
  },
  {
    id: "py-phase2-2",
    question: "Explain Python's **Mutable Default Argument Trap**, **Late-Binding Loop Closures**, and **`LEGB` Scope (`global` vs `nonlocal`)**.",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Code-Based",
    answer: {
      quickAnswer:
        "**Mutable Default Trap**: Default argument values (`def add(x, bag=[]):`) evaluate **ONCE at function definition (`def`) time**, NOT on each call—so mutating `bag` shares state permanently across every caller! Fix with `bag: list | None = None` (`if bag is None: bag = []`). **Late-Binding Closure Trap**: `[lambda: i for i in range(3)]` binds the *variable cell `i`*, NOT its value during iteration—so calling ANY lambda afterward prints `2`! Fix via default-arg capture `lambda i=i: i`. **`LEGB`** resolves names strictly in order: **Local -> Enclosing -> Global -> Built-in** (`nonlocal` mutates Enclosing closure variables; `global` mutates module scope).",
      whyItExists:
        "The single #1 live-coding output trap across Python interviews—testing whether you know when `def` evaluates defaults and how cell closures bind names.",
      whatItIs:
        "Evaluation timing (`def`-time defaults vs call-time closure resolution) and Python's lexical LEGB lookup chain.",
      mentalModel:
        "`def add(item, items=[])` buys **one shared bucket** the day the function is declared—every guest drops into that same bucket forever unless you default to `None` and allocate a fresh `[]` per call!",
      codeDemo: {
        language: "python",
        code: `# 1. SAFE Default Pattern (Never use [] or {} as default parameter!)
def add_item(item: str, bucket: list[str] | None = None) -> list[str]:
    if bucket is None:
        bucket = []
    bucket.append(item)
    return bucket

# 2. Late-Binding Closure Trap vs Capture Fix:
bad_fns = [lambda: i for i in range(3)]
print([f() for f in bad_fns])           # [2, 2, 2]  <-- TRAP!
good_fns = [lambda i=i: i for i in range(3)]
print([f() for f in good_fns])          # [0, 1, 2]  <-- FIXED via def-time default capture!

# 3. nonlocal mutating enclosing variable cleanly:
def make_counter():
    count = 0
    def inc():
        nonlocal count
        count += 1
        return count
    return inc`,
        explanation:
          "Ruff/Pylint flag `B006` (`Do not use mutable data structures for argument defaults`) and `@dataclass` catches the same bug cleanly via `field(default_factory=list)`!"
      },
      tradeoffs:
        "Deliberately caching with a mutable default dict (`cache={}`) exists in legacy tricks—avoid it in favor of explicit `@functools.lru_cache` / `@cache` for thread-safe clarity.",
      usedInProduction:
        "FastAPI / Pydantic schemas enforce `Field(default_factory=list)` (`dataclasses.field(default_factory=list)`) for the exact same reason.",
      importantTakeaways: [
        "Always default optional list/dict args to `None` (or `field(default_factory=list)` inside `@dataclass`).",
        "Closures look up enclosing variables at **call time** (`late binding`), whereas default parameters evaluate once at **definition time**."
      ],
      followUpQuestions: [
        {
          question: "What causes `UnboundLocalError: cannot access local variable 'x'` inside a function that reads a module variable?",
          answer: "Assigning `x += 1` ANYWHERE inside the function body makes Python treat `x` as a **Local** variable for the whole function—requiring `global x` or `nonlocal x`!"
        },
        {
          question: "How does `functools.partial` compare to `lambda i=i:` for binding arguments?",
          answer: "`functools.partial(fn, i)` cleanly captures arguments eagerly in an explicit immutable callable wrapper with better introspection and pickling support than lambdas."
        }
      ],
      relatedTopics: [
        { title: "Closures & Parameterized Decorators", id: "py-phase2-3" },
        { title: "Dataclasses, NamedTuple & Pydantic", id: "py-phase2-5" }
      ]
    }
  }
];

export const pythonFunctionsOopAdditions: Question[] = [
  {
    id: "py-phase2-3",
    question: "Master **`*args` / `**kwargs`**, **Positional/Keyword-Only Parameters (`/` and `*`)**, and **Parameterized Decorators (`@functools.wraps`)**.",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Code-Based",
    answer: {
      quickAnswer:
        "`*args` packs extra positional args into a `tuple`; `**kwargs` packs extra keyword args into a `dict`. Inside signatures (`def f(a, /, b, *, flag=False):`), parameters before **`/`** are **positional-only** (API renames won't break callers!), and parameters after **`*`** are **keyword-only** (`flag` MUST be passed explicitly by name!). A **Parameterized Decorator** (`@retry(times=3)`) adds **3 nested closures**: `outer(times) -> decorator(fn) -> wrapper(*args, **kwargs)`, and MUST apply **`@functools.wraps(fn)`** on `wrapper` so `fn.__name__`, docstrings, and `inspect.signature` survive!",
      whyItExists:
        "Without `@functools.wraps(fn)`, FastAPI/Pytest/Sphinx inspect the decorator wrapper instead of your route/function signature and break dependency injection!",
      whatItIs:
        "Modern Python parameter boundary syntax (`/`, `*`, unpacking) plus 3-level decorator factory anatomy.",
      mentalModel:
        "`/` locks left arguments behind positional-only ('don't depend on parameter names'); `*` enforces keyword-only on the right ('spell `timeout=5` explicitly so booleans/numbers aren't mis-ordered'). `@wraps` pins the original function's ID badge onto the wrapper.",
      codeDemo: {
        language: "python",
        code: `import functools, time
from typing import Callable, TypeVar

F = TypeVar("F", bound=Callable)

def retry(times: int = 3) -> Callable[[F], F]:  # Level 1: Decorator Factory (takes config)
    def decorator(fn: F) -> F:                  # Level 2: Receives target function
        @functools.wraps(fn)                    # Preserves __name__, __doc__, __wrapped__!
        def wrapper(*args, **kwargs):           # Level 3: Intercepts runtime call
            for i in range(times):
                try:
                    return fn(*args, **kwargs)
                except Exception:
                    if i == times - 1: raise
                    time.sleep(0.05)
        return wrapper  # type: ignore
    return decorator

@retry(times=2)
def charge(order_id: str, /, *, sandbox: bool = False) -> str:
    return f"charged:{order_id}:sandbox={sandbox}"`,
        explanation:
          "Notice `charge('ord-1', sandbox=True)` succeeds cleanly while `charge(order_id='ord-1', True)` is rejected at runtime (`positional-only` `/` and `keyword-only` `*`)."
      },
      tradeoffs:
        "Stacking decorators (`@A` on top of `@B` over `def fn`) applies **bottom-up** (`fn = A(B(fn))`) at import time and executes **top-down** (`A.wrapper -> B.wrapper -> fn`) at call time.",
      usedInProduction:
        "FastAPI `@app.get`, Pytest `@pytest.mark.parametrize`, Tenacity `@retry`, and `@functools.lru_cache(maxsize=1024)`.",
      importantTakeaways: [
        "Parameter order rule: `(positional_only, /, normal_or_kw, *args, keyword_only, **kwargs)`.",
        "ALWAYS wrap decorator inner closures with `@functools.wraps(fn)` (especially when building reusable `@retry`/`@cache` libraries)."
      ],
      followUpQuestions: [
        {
          question: "In `@decorator_a` above `@decorator_b` on `def foo()`, which wrapper runs FIRST when `foo()` is called?",
          answer: "`decorator_b` wraps `foo` first at definition time, then `decorator_a` wraps `decorator_b`'s result—so **at runtime `decorator_a`'s wrapper executes FIRST** (outside-in)!"
        },
        {
          question: "How do you preserve async coroutine behavior when writing a single `@timer` decorator for BOTH sync and async functions?",
          answer: "Inspect `inspect.iscoroutinefunction(fn)` inside `decorator(fn)` and return an `async def async_wrapper(...)` awaiting `await fn(...)` when True!"
        }
      ],
      relatedTopics: [
        { title: "Decorators & Closures Fundamentals", id: "py-dec-1" },
        { title: "Generators, yield from & itertools", id: "py-phase2-4" }
      ]
    }
  },
  {
    id: "py-phase2-4",
    question: "Explain **`yield` vs `yield from`**, **Generator Pipelines (`O(1)` memory streaming)**, and **`itertools` / `functools`** essentials.",
    difficulty: "Medium",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Code-Based",
    answer: {
      quickAnswer:
        "A **Generator** suspends stack frames lazily on `yield`, yielding items one at a time in **`O(1)` memory** instead of materializing multi-GB lists in RAM. **`yield from subgen()`** delegates transparently to a nested sub-generator (forwarding `.send()`, `.throw()`, and return values cleanly—much faster and cleaner than a `for x in sub: yield x` loop). Pair generator expressions (`(x for x in stream)`) with `itertools` (`islice`, `chain`, `batched` in Python 3.12+, `groupby`—remember `groupby` requires **pre-sorted** consecutive keys!) for blazing streaming ETL pipelines.",
      whyItExists:
        "Streaming 50GB log/CSV datasets inside FastAPI/Airflow containers crashes OOM instantly with list comprehensions `[...]`—generators stream gigabytes cleanly in `< 50MB` RAM.",
      whatItIs:
        "Lazy iterator protocol state machines, sub-generator delegation (`yield from`), and standard streaming combinators.",
      mentalModel:
        "A List returns a full warehouse shelf upfront (`O(N)` RAM). A Generator is a factory conveyor belt building **one box only when `.next()` asks for it**—and `yield from` connects a feeder belt directly to the main belt!",
      codeDemo: {
        language: "python",
        code: `import itertools

# Lazy O(1)-RAM Multi-Stage Log Pipeline:
def stream_errors(paths: list[str]):
    for p in paths:
        with open(p) as f:
            yield from (line.strip() for line in f if "ERROR" in line)

# Python 3.12+ itertools.batched chunks huge streams without intermediate lists!
# for chunk in itertools.batched(stream_errors(["a.log", "b.log"]), 500): bulk_insert(chunk)

# TRAP: itertools.groupby ONLY groups CONSECUTIVE matching keys!
print([(k, list(g)) for k, g in itertools.groupby("AAABBA")])
# Prints: [('A', ['A','A','A']), ('B', ['B','B']), ('A', ['A'])] — sort first if full grouping needed!`,
        explanation:
          "Generators are **single-use exhaustible iterators**—iterating a generator a second time yields zero elements silently unless wrapped in an `Iterable` class."
      },
      tradeoffs:
        "`sum(x*x for x in range(10**7))` beats `sum([x*x for ...])` massively on RAM, whereas for tiny slices (`len < 1000`) list comprehensions execute slightly faster in C.",
      usedInProduction:
        "FastAPI `StreamingResponse`, Django `StreamingHttpResponse`, PyTorch `IterableDataset`, and LLM SSE token chunk generators.",
      importantTakeaways: [
        "Remember: `itertools.groupby` only groups **adjacent identical keys** (sort by key first, or use `collections.defaultdict(list)` for unsorted grouping!).",
        "Generators exhaust permanently after 1 pass (`StopIteration`)."
      ],
      followUpQuestions: [
        {
          question: "How do `sum(x for x in gen)` and `any()`/`all()` short-circuit cleanly with Generators?",
          answer: "`any(item > 100 for item in stream)` pulls lazily from the generator and **stops immediately** on the very first match without reading remaining gigabytes!"
        },
        {
          question: "What happens if a generator yields inside a `with open(...)` block and the caller stops iterating early (`break`)?",
          answer: "When the generator falls out of scope and is garbage-collected (or `.close()` called), Python raises `GeneratorExit` inside it—running the `with` context manager cleanup reliably!"
        }
      ],
      relatedTopics: [
        { title: "Generators & Memory Internals", id: "py-gen-1" },
        { title: "AsyncIO Coroutines & Streams", id: "py-phase2-7" }
      ]
    }
  },
  {
    id: "py-phase2-5",
    question: "Explain Python **OOP Internals**: **MRO (`C3 Linearization`)**, **`__new__` vs `__init__`**, **`@dataclass` vs `NamedTuple` vs `Pydantic`**, and **`__slots__` / Descriptors / Metaclasses**.",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "**`__new__(cls)`** allocates & returns the actual new instance (override for Singletons or subclassing immutables like `str`/`int`); **`__init__(self)`** initializes that instance afterward (`returns None`). Python resolves multiple inheritance diamonds cleanly via **C3 Linearization (`Class.__mro__`)** guaranteeing cooperative **`super()`** walks each ancestor strictly once. Use **`@dataclass(frozen=True, slots=True)`** (Python 3.10+) for fast immutable value objects without per-instance `__dict__` overhead (`40–60%` RAM savings!), **`NamedTuple`** for lightweight tuple-unpackable records, and **`Pydantic BaseModel`** at untrusted JSON/API boundaries. **Descriptors** (`__get__`/`__set__`) power `@property`, `staticmethod`, and ORM fields (`SQLAlchemy`); **Metaclasses** (`type`) customize class creation itself.",
      whyItExists:
        "Distinguishes surface Python syntax from real CPython object creation (`__new__` vs `__init__`), cooperative MRO `super()`, and `__slots__` memory optimization.",
      whatItIs:
        "Complete CPython object construction, multiple-inheritance resolution, memory optimization (`__slots__`), and descriptor protocol.",
      mentalModel:
        "`__new__` is the builder constructing the empty house; `__init__` is the interior decorator placing furniture inside. `__slots__` replaces each object's dynamic hash-table backpack (`__dict__`) with a fixed C array of named drawers!",
      comparisonTable: {
        title: "@dataclass vs NamedTuple vs TypedDict vs Pydantic BaseModel",
        headers: ["Construct", "Runtime Validation?", "Mutable / Hashable", "Memory / Speed"],
        rows: [
          ["@dataclass(slots=True)", "No (type hints ignored at runtime unless checked)", "Configurable (`frozen=True` -> hashable!)", "Fastest + minimal RAM with `slots=True`"],
          ["NamedTuple", "No", "Strictly immutable tuple subclass", "Tiny tuple layout; supports unpacking `a, b = pt`"],
          ["TypedDict", "No (purely a `dict` at runtime!)", "Mutable `dict`", "Static type-checker contract for raw JSON dicts"],
          ["Pydantic v2 BaseModel", "**Yes** (Rust `pydantic-core` parses & coerces!)", "Configurable (`frozen=True`)", "Best at external API / Config / LLM Structured Output"]
        ]
      },
      codeDemo: {
        language: "python",
        code: `from dataclasses import dataclass, field

# Python 3.10+ high-efficiency immutable domain model (no per-instance __dict__!):
@dataclass(frozen=True, slots=True)
class OrderLine:
    sku: str
    qty: int
    tags: tuple[str, ...] = field(default_factory=tuple)

# Cooperative MRO Diamond:
class A:
    def greet(self): print("A")
class B(A):
    def greet(self): print("B"); super().greet()
class C(A):
    def greet(self): print("C"); super().greet()
class D(B, C):
    pass

# D.__mro__ == (D, B, C, A, object) -> D().greet() prints B, C, then A (A runs ONLY ONCE!)`,
        explanation:
          "Note that `super()` in Python means **'next class in `self`'s MRO'**, NOT strictly 'my immediate parent'—that's why `B`'s `super().greet()` calls `C` before `A`!"
      },
      tradeoffs:
        "Setting `slots=True` / `__slots__` forbids adding arbitrary runtime attributes (`obj.extra = 1` raises `AttributeError`) and drops `__weakref__` unless `'__weakref__'` is explicitly included—yet slashes memory for millions of small objects dramatically.",
      usedInProduction:
        "FastAPI + Pydantic v2 for API edge validation, `@dataclass(slots=True)` for internal services, and SQLAlchemy/Django ORMs powered by Descriptors & Metaclasses.",
      importantTakeaways: [
        "`__new__` creates the instance (`cls`), `__init__` populates it (`self`).",
        "Inspect `Cls.__mro__` for diamond order; always call `super()` cleanly across cooperating mixins.",
        "Prefer **`@dataclass(slots=True)`** over heavy `BaseModel` inside tight millions-of-objects inner loops."
      ],
      followUpQuestions: [
        {
          question: "When should you use a Class Decorator or `__init_subclass__` instead of a custom Metaclass?",
          answer: "95% of the time! `__init_subclass__` (Python 3.6+) cleanly registers or validates subclasses with zero complex metaclass conflict bugs (`TypeError: metaclass conflict`)."
        },
        {
          question: "How does Python's `@property` work internally?",
          answer: "`property` is literally a built-in **Data Descriptor** implementing `__get__`, `__set__`, and `__delete__` on the class dictionary!"
        }
      ],
      relatedTopics: [
        { title: "OOP Protocols & Dataclasses", id: "py-oop-1" },
        { title: "Type Hints & Protocol Structural Typing", id: "py-phase2-8" }
      ]
    }
  }
];

export const pythonConcurrencyTestingOpsAdditions: Question[] = [
  {
    id: "py-phase2-6",
    question: "Compare **`threading` vs `multiprocessing` vs `concurrent.futures` vs Python 3.13+ Free-Threading (No-GIL)**—how do you choose?",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Comparison",
    answer: {
      quickAnswer:
        "Because CPython's **GIL** serializes bytecode execution per process, choose concurrency strictly by bottleneck type: **(1) I/O-bound** (DB, HTTP, S3 -> GIL releases cleanly during C syscalls!): use **`asyncio`** for `1,000s` of concurrent sockets OR **`ThreadPoolExecutor`** for moderate (`10–100`) blocking libraries. **(2) CPU-bound** (video encoding, AST parsing, pure Python math): use **`ProcessPoolExecutor` / `multiprocessing`** (separate OS processes + own GIL per core, paying IPC pickling cost) or C extensions (`NumPy`/`Polars` releasing GIL). **Python 3.13+ (`PEP 703`)** introduces experimental free-threaded builds (`python3.13t` / `3.14t`) disabling the GIL via per-object locking and biased reference counting!",
      whyItExists:
        "Spinning up 32 `threading.Thread` workers to speed up CPU image/hash loops actually makes standard CPython *slower* due to GIL contention!",
      whatItIs:
        "GIL concurrency selection rules across threads, processes, C-released extensions, and modern free-threaded Python.",
      mentalModel:
        "**`threading`** shares one kitchen (`1` chef cutting with 1 knife = GIL; great when everyone waits on ovens/`I/O`!). **`multiprocessing`** rents 8 separate kitchens (`8` knives = true parallel CPU, expensive to pass heavy groceries/`pickle` between rooms!).",
      comparisonTable: {
        title: "Python Concurrency Decision Matrix",
        headers: ["Workload", "Recommended Tool", "Scalability & Trade-off"],
        rows: [
          ["High-Concurrency I/O (1k–50k sockets)", "`asyncio` (single-thread event loop)", "Tiny ~KB coroutine overhead; breaks if calling blocking sync I/O!"],
          ["Moderate Sync I/O (10–200 blocking calls)", "`ThreadPoolExecutor`", "Works seamlessly with sync SDKs (`boto3`/`psycopg2`); ~MB stack per OS thread"],
          ["Heavy CPU Math (Pure Python)", "`ProcessPoolExecutor`", "True multi-core parallelism; data must be **picklable** across processes"],
          ["Array / Tensor Crunch", "`NumPy` / `PyTorch` / `Polars`", "Releases GIL inside compiled C/Rust SIMD loops cleanly"]
        ]
      },
      codeDemo: {
        language: "python",
        code: `from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor

def cpu_heavy(n: int) -> int:
    return sum(i * i for i in range(n))

if __name__ == "__main__": # CRITICAL guard on macOS/Windows ('spawn' start method!)
    with ProcessPoolExecutor() as pool:
        results = list(pool.map(cpu_heavy, [10_000_000] * 4))`,
        explanation:
          "Always guard `multiprocessing` / `ProcessPoolExecutor` under `if __name__ == '__main__':`—macOS/Windows use `spawn`, which re-imports the module in every worker process and crashes recursively otherwise!"
      },
      tradeoffs:
        "Linux `fork()` start method duplicates parent memory fast via CoW yet **deadlocks multi-threaded programs** safely (`fork` copies only 1 thread leaving mutexes locked forever!)—Python 3.14 switches default Linux `fork` away to `forkserver`/`spawn` safely.",
      usedInProduction:
        "FastAPI + `asyncio` for web endpoints + **Celery / Dramatiq / Ray** separate worker processes for heavy CPU/ML inference.",
      importantTakeaways: [
        "Always check **`if __name__ == '__main__':`** before launching `ProcessPoolExecutor`.",
        "Don't serialize huge DataFrames repeatedly over IPC pipes—use `multiprocessing.shared_memory` or Arrow zero-copy!"
      ],
      followUpQuestions: [
        {
          question: "Why does `multiprocessing` fail cleanly with `PicklingError` on nested `lambda` or inner functions?",
          answer: "Default `pickle` serializes functions by module import path (`module.fn_name`); nested closures/lambdas lack top-level module paths—keep worker functions top-level!"
        },
        {
          question: "What happens if an async endpoint runs `requests.get()` or `time.sleep(2)` directly inside `asyncio`?",
          answer: "It **freezes the ENTIRE `asyncio` Event Loop** (`100%` of concurrent requests pause for 2s!)—use `httpx.AsyncClient` / `await asyncio.sleep()` or offload sync calls via `await asyncio.to_thread(...)`!"
        }
      ],
      relatedTopics: [
        { title: "AsyncIO Event Loop & TaskGroup Internals", id: "py-phase2-7" },
        { title: "GIL, Asyncio & Context Managers", id: "py-gil-asyncio-1" }
      ]
    }
  },
  {
    id: "py-phase2-7",
    question: "Deep-dive **Python `asyncio` Internals**: Coroutines, Event Loop, `asyncio.gather` vs `TaskGroup` (Structured Concurrency), and `to_thread`.",
    difficulty: "Hard",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "Calling an `async def` function returns an unstarted **Coroutine** object—scheduling requires `await` (yielding control to the single-threaded **Event Loop** backed by `epoll`/`kqueue` selectors) or wrapping in `asyncio.create_task()` (**SAVE a strong reference**—unreferenced tasks can be garbage-collected mid-flight!). Compare parallel fan-outs: **`asyncio.gather(*tasks)`** swallows or delays cancelling sibling tasks on errors, whereas Python 3.11+ **`async with asyncio.TaskGroup() as tg:`** gives **Structured Concurrency**—automatically cancelling remaining sibling tasks immediately if one fails and raising an **`ExceptionGroup`** (`except*`) cleanly!",
      whyItExists:
        "Classic FastAPI / LLM-orchestrator bug: forgetting strong task references, blocking the single event loop with `requests.post()`, or leaking orphaned background `gather()` tasks after client timeouts.",
      whatItIs:
        "Cooperative multitasking mechanics, dangling-task GC bug, structured cancellation (`TaskGroup`), and blocking offload (`asyncio.to_thread`).",
      mentalModel:
        "`asyncio` is a single nimble chess master playing 50 games concurrently—whenever one opponent takes time thinking (`await db.fetch()`), the master walks cleanly to the next board instead of staring blankly (`time.sleep()` freezes ALL 50 boards!).",
      codeDemo: {
        language: "python",
        code: `import asyncio

async def fetch_profile(uid: int) -> dict:
    await asyncio.sleep(0.05)  # Yields cleanly to event loop!
    return {"id": uid}

async def load_dashboard(uids: list[int]) -> list[dict]:
    # Python 3.11+ Structured Concurrency: auto-cancels siblings if any task fails!
    async with asyncio.TaskGroup() as tg:
        tasks = [tg.create_task(fetch_profile(u)) for u in uids]
    return [t.result() for t in tasks]

# Offloading blocking sync SDK (e.g. boto3 / PIL image resize) safely:
# result = await asyncio.to_thread(sync_boto3_upload, payload)`,
        explanation:
          "Always keep `asyncio.create_task()` handles in a `set()` (`bg_tasks.add(t); t.add_done_callback(bg_tasks.discard)`) so CPython doesn't GC an active fire-and-forget task mid-flight!"
      },
      tradeoffs:
        "Drop-in Cython loop replacement **`uvloop`** (built on `libuv`—default inside Uvicorn `[standard]`) runs `asyncio` 2x–4x faster than Python's default selector loop.",
      usedInProduction:
        "FastAPI, LangGraph/OpenAI async orchestrators, httpx connection pools, and Discord/Telegram bots.",
      importantTakeaways: [
        "NEVER call blocking I/O (`requests`, `time.sleep`, sync SQLAlchemy) inside `async def`—use async clients or **`await asyncio.to_thread(...)`**.",
        "Prefer **`asyncio.TaskGroup`** (Python 3.11+) over raw `gather()` for leak-free cancellation."
      ],
      followUpQuestions: [
        {
          question: "Why MUST background fire-and-forget `asyncio.create_task()` tasks be saved in a `set`?",
          answer: "The Event Loop only keeps a **weak reference** to created tasks! Without a strong reference, GC can destroy your background task before it ever finishes!"
        },
        {
          question: "How does Python 3.11 `except* ValueError as eg:` handle multiple concurrent failures inside `TaskGroup`?",
          answer: "`except*` handles **ExceptionGroups** cleanly—allowing distinct error handlers to match and unwrap subset failures from multiple parallel coroutines simultaneously."
        }
      ],
      relatedTopics: [
        { title: "threading vs multiprocessing vs asyncio", id: "py-phase2-6" },
        { title: "GIL, Asyncio & Context Managers", id: "py-gil-asyncio-1" }
      ]
    }
  },
  {
    id: "py-phase2-8",
    question: "Explain Python **Type Hints (`Generics`, `Protocol` Structural Duck Typing, `Union` `|`)**, **`pytest` Best Practices**, and **Production Tooling (`uv`, `pyproject.toml`, `tracemalloc`)**.",
    difficulty: "Medium",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Design-Based",
    answer: {
      quickAnswer:
        "Python Type Hints are checked statically by **`mypy` / `pyright`** (and inspected at runtime by FastAPI/Pydantic). **`typing.Protocol`** unlocks **Structural Subtyping (Static Duck Typing)**: a class satisfies `Protocol` merely by implementing matching methods—**NO inheritance (`extends`) needed**! For testing, **`pytest`** replaces verbose `unittest` classes with composable dependency-injected **`fixtures`**, **`@pytest.mark.parametrize`**, and **`monkeypatch`** (auto-restored after every test!). Modern Python 2025/2026 projects standardize on **`pyproject.toml` (PEP 621)** + **`uv`** (10–100x faster Rust resolver/venv manager) + **`ruff`** (linter + formatter) + **`tracemalloc` / `cProfile`** for memory/CPU profiling.",
      whyItExists:
        "Senior Python roles probe static typing architecture (`Protocol` decoupling!), clean `pytest` isolation (`yield` fixture teardown), and modern `uv`/`ruff` engineering fluency.",
      whatItIs:
        "Modern typed Python contracts (`Protocol`, `TypeVar`), dependency-injected `pytest` fixtures, and Rust-accelerated toolchain (`uv`/`ruff`).",
      mentalModel:
        "**`ABC`** (`Nominal` inheritance) says 'Show me your family tree (`class Repo(BaseRepo)`).' **`Protocol`** (`Structural` typing) says 'If you implement `.save()`, you qualify—even if you're a third-party class or lightweight test fake!'",
      codeDemo: {
        language: "python",
        code: `from typing import Protocol
import pytest

# 1. Structural Subtyping (Zero inheritance needed on implementations/fakes!)
class PaymentStore(Protocol):
    def record(self, tx_id: str) -> None: ...

class InMemoryStore:           # Does NOT inherit PaymentStore — yet mypy accepts it!
    def record(self, tx_id: str) -> None: print(f"saved {tx_id}")

# 2. pytest Fixture with clean yield teardown + parametrize:
@pytest.fixture
def temp_store():
    store = InMemoryStore()
    yield store                # Setup before yield; teardown cleanup runs AFTER yield!

@pytest.mark.parametrize("tx_id,expected", [("t1", True), ("t2", True)])
def test_record(temp_store: PaymentStore, tx_id: str, expected: bool):
    temp_store.record(tx_id)
    assert expected`,
        explanation:
          "Using `Protocol` eliminates annoying ABC import coupling across microservices/libraries while keeping `mypy --strict` 100% happy."
      },
      tradeoffs:
        "Remember Type Hints carry **zero runtime enforcement** in plain functions unless explicitly checked via **Pydantic** (`@validate_call`) or **Beartype**—and `from __future__ import annotations` defers string annotations (`PEP 563`) speeding imports yet requires `get_type_hints()` when reflecting cleanly.",
      usedInProduction:
        "Standard modern production Python stack: **`uv`** + **`pyproject.toml`** + **`ruff`** + **`pyright`/`mypy`** + **`pytest` (`pytest-asyncio`)** + **`Pydantic v2`**.",
      importantTakeaways: [
        "Prefer **`Protocol`** over rigid `ABC` inheritance whenever writing decoupled library/service boundaries.",
        "Always lock deterministic dependencies (`uv.lock` / `poetry.lock`) in Docker CI builds so production never drifts."
      ],
      followUpQuestions: [
        {
          question: "How do you diagnose a slow memory leak inside a long-running FastAPI/Celery worker?",
          answer: "Enable Python's built-in **`tracemalloc`** (`tracemalloc.start()`), capture two snapshots across traffic (`snap2.compare_to(snap1, 'lineno')`), or use **`memray`** (Bloomberg's native C+Python profiler) to pinpoint exact leaking frames!"
        },
        {
          question: "Difference between `monkeypatch` in `pytest` vs `unittest.mock.patch`?",
          answer: "`pytest`'s built-in `monkeypatch` cleanly mutates env vars (`setenv`), dicts, and attributes and **guarantees automatic teardown restoration** after the test finishes without nesting `@patch(...)` decorators."
        }
      ],
      relatedTopics: [
        { title: "OOP, Protocols & Dataclasses", id: "py-oop-1" },
        { title: "AsyncIO Event Loop Internals", id: "py-phase2-7" }
      ]
    }
  }
];
