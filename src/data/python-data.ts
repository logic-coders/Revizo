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
                  "CPython compiles `.py` files dynamically into stack-based `.pyc` bytecode executed inside the Python Virtual Machine with dynamic object references—maximizing developer speed while trading away raw CPU-bound thread parallelism unless offloading to C extensions or `multiprocessing`.",
                mentalModel:
                  "Python acts like LEGO bricks powered by precision steel motors underneath: you wire systems together cleanly in high-level Python (`fast authoring`), while NumPy, PyTorch, and Polars run heavy loops directly inside compiled C/Rust engines.",
                whatItIs:
                  "**How CPython Executes Code Under the Hood:**\n" +
                  "• **Compilation Step:** Parses source code to AST -> compiles to `.pyc` bytecode cached inside `__pycache__`\n" +
                  "• **Dynamic Name Binding:** Variables aren't typed memory boxes; every name binds a pointer onto heap `PyObject` structs carrying reference counts + type pointers\n\n" +
                  "**Worked Example (Why Pure Python Loops Lag C vs NumPy Vectorization):**\n" +
                  "Summing `10M` floats inside a Python `for` loop executes `10M` dynamic type dispatches and heap box allocations (`~450ms`). Executing `np.sum(arr)` drops inside a compiled C SIMD vector loop releasing the GIL (`~4ms` — **100x speedup!**).",
                whyItExists:
                  "Prioritizes clean readability and rapid AI/backend iteration where developer time dominates single-core latency—paired smoothly with C/Rust bindings on compute bottlenecks.",
                codeDemo: {
                  language: "python",
                  code: `x = 42           # Name 'x' points to int PyObject(42)
x = "hello"      # Rebinds 'x' cleanly to str PyObject("hello")

# Pythonic comprehensions run C-level list append loops cleanly
evens_sq = [n * n for n in range(10) if n % 2 == 0]
lengths = {w: len(w) for w in ["hello", "world"]}`,
                  explanation: "Names carry zero static box constraints; values carry runtime type headers."
                },
                tradeoffs:
                  "• **CPU Throughput:** Pure Python runs 30–100x slower than compiled Java/C++/Rust on tight numeric math.\n" +
                  "• **Dynamic Typing Risk:** Catching typo bugs late at runtime demands strict **type hints + mypy/pyright** across production services.",
                followUpQuestions: [
                  {
                    question: "What is the GIL and how does Python 3.13+ free-threading address it?",
                    answer: "The Global Interpreter Lock is a mutex permitting only one thread to execute CPython bytecode per process at once (protecting reference counts safely). Workarounds: `multiprocessing`, `asyncio` (I/O), or C/Rust extensions (`NumPy`); Python 3.13/3.14 adds experimental `--disable-gil` free-threaded builds (`PEP 703`)."
                  },
                  {
                    question: "How is memory actually reclaimed in CPython when cycles form (`a.next = b; b.next = a`)?",
                    answer: "Immediate **Reference Counting** frees 95% of normal objects instantly when `refcount == 0`; a periodic generational **Cyclic Garbage Collector** walks container graphs (`gen0/gen1/gen2`) breaking circular reference islands cleanly."
                  }
                ],
                usedInProduction:
                  "• Instagram (Django + Cython), Netflix orchestration, and FastAPI/PyTorch AI stacks power massive systems pairing Python developer ergonomics with C/Rust compute cores.",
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
                  "Lists are dynamic contiguous arrays (`O(1)` index, `O(N)` search); Tuples are fixed immutable sequences (`hashable` if elements immutable); Sets and Dicts (`insertion-ordered 3.7+`) use compact open-addressed hash tables giving `O(1)` average lookups.",
                mentalModel:
                  "A List is a numbered shelf (`fast positional index, slow scanning search`); a Tuple is laminated (`read-only, usable as hash keys`); Set/Dict are instant index cabinets flipping straight to the drawer via `hash(key)`.",
                whatItIs:
                  "**Internal Layout & Cost Highlights:**\n" +
                  "• **List (`[]`):** Over-allocates dynamic pointer array (`sys.getsizeof` grows cleanly amortized `O(1)` on `.append()`, yet `.insert(0, x)` shifts every element **`O(N)`**—use `collections.deque` for queues!)\n" +
                  "• **Tuple (`()`):** Fixed memory size without growth buffer; valid as Dict keys ONLY when every nested member stays immutable\n" +
                  "• **Dict (`{k: v}`) & Set (`{k}`):** Since Python 3.7, Dict maintains exact insertion order using compact index + sparse entry arrays (`~30%` less RAM!)\n\n" +
                  "**Worked Example (`1M` Membership Lookup Trap):**\n" +
                  "Checking `999_999 in big_list` walks all 1,000,000 items linearly (`~15ms` per call!); converting once via `big_set = set(big_list)` drops repeated checks to `O(1)` (`~40ns` — **300,000x faster**!).",
                whyItExists:
                  "Hidden `O(N)` `x in my_list` inside nested loops is the single most common algorithmic slowdown in everyday backend Python services.",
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
                  explanation: "Prefer collections.deque whenever popping or inserting cleanly at index 0."
                },
                tradeoffs:
                  "• **Hash Table Memory Tax:** Dicts allocate spare empty slots (`~1/3` open load factor ceiling) using ~2x memory per element compared to packed lists/tuples.",
                followUpQuestions: [
                  {
                    question: "Why can a Tuple containing a List (`t = (1, [2, 3])`) NOT be a Dictionary key?",
                    answer: "Tuples hash recursively over their children (`hash(elem)`). Since `[2, 3]` is mutable and raises `TypeError: unhashable type: 'list'`, the wrapping tuple fails hashing cleanly."
                  },
                  {
                    question: "How does `is` differ from `==` (and why does `a = 256; b = 256; a is b` return True while `257` may differ)?",
                    answer: "`==` checks structural equality (`__eq__`), whereas `is` checks memory pointer identity (`id(a) == id(b)`). CPython interns small integers `[-5..256]` once at startup (`use == for values, is strictly for None`!)."
                  }
                ],
                usedInProduction:
                  "• Redis Python clients, FastAPI dependency graphs, and ML feature mappers rely heavily on `dict` O(1) routing, `set` deduplication, and immutable tuples/frozensets as cache keys.",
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
                  "Default function arguments evaluate strictly **once at `def` compile time** (not per call!), so mutable defaults like `items=[]` leak shared mutations across calls; similarly `copy.copy()` copies only outer container references unless `copy.deepcopy()` clones nested objects.",
                mentalModel:
                  "Putting `items=[]` inside a function header acts like placing ONE shared communal notepad on the breakroom table—every caller scribbling onto it leaks notes onto tomorrow's caller! Always write `items=None`.",
                whatItIs:
                  "**1. Mutable Default Trap Trace:**\n" +
                  "• `def add_item(val, cart=[]): cart.append(val); return cart`\n" +
                  "• Call 1: `add_item('Apple')` -> `['Apple']`\n" +
                  "• Call 2: `add_item('Banana')` -> **`['Apple', 'Banana']` (Shared state leak bug!)**\n" +
                  "• **Clean Fix:** `def add_item(val, cart=None): cart = [] if cart is None else cart`\n\n" +
                  "**2. Shallow (`list.copy()` / `[:]`) vs Deep Copy (`copy.deepcopy()`):**\n" +
                  "• Shallow copy allocates a brand-new outer list container `[ptrA, ptrB]` still pointing at the **exact same inner nested dicts/lists**!\n" +
                  "• Mutating `cloned[0]['score'] = 99` corrupts `original[0]['score']` unless `copy.deepcopy()` clones recursively!",
                whyItExists:
                  "Understanding Python's pass-by-object-reference semantics eliminates subtle cross-request data leaks in web servers and cached ML config structs.",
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
                  explanation: "Notice tuple += list subtle edge cases too—mutating inner containers inside shallow copies always ripples across shared references."
                },
                tradeoffs:
                  "• **`deepcopy` Latency & Memo Cost:** Recursive deep cloning over huge object graphs is slow; for read-heavy shared trees prefer immutable `@dataclass(frozen=True)` + tuples cleanly!",
                followUpQuestions: [
                  {
                    question: "What happens if you pass a mutable list into a function and reassign `lst = [1, 2]` vs mutate `lst.append(9)`?",
                    answer: "Reassigning `lst = [1, 2]` simply rebinds the local parameter name inside the function (`caller list unchanged`); mutating `lst.append(9)` modifies the underlying heap `PyObject` visible to the caller!"
                  },
                  {
                    question: "How does `copy.deepcopy()` survive circular self-references without infinite recursion?",
                    answer: "Internally `deepcopy` passes a `memo` dictionary mapping `id(original_obj) -> cloned_obj` so cyclic pointers resolve cleanly in `O(1)`!"
                  }
                ],
                usedInProduction:
                  "• Linters (`ruff B006` / PyCharm) explicitly forbid mutable `=[]` / `={}` defaults across FastAPI & Django backends, while immutable Pydantic configs minimize `deepcopy` overhead.",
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
                  "Python implements OOP dynamically around explicit `self`, C3 Method Resolution Order (`MRO`) for multiple inheritance, runtime Duck Typing (plus static `typing.Protocol`), and lightweight `@dataclass` / `__slots__` data containers.",
                mentalModel:
                  "Java checks formal job badges (`implements Flyer`) before running; Python practices structural **Duck Typing** (`if it has .fly(), call it`), backed cleanly by `@dataclass(slots=True)` removing redundant per-instance dicts.",
                whatItIs:
                  "**Core Python OOP Pillars & Internals:**\n" +
                  "• **Multiple Inheritance Diamond Fix (C3 Linearization):** `Class.__mro__` computes a deterministic left-to-right monotonic lookup order visiting shared grandparent mixins strictly ONCE\n" +
                  "• **Duck Typing vs `typing.Protocol`:** Structural subtyping checked statically by `mypy/pyright` without forcing concrete inheritance coupling\n" +
                  "• **Memory Optimization (`slots=True`):** Replaces flexible per-instance `__dict__` hashmaps with compact fixed C-array attribute slots saving **`~40–60%` RAM per object**\n\n" +
                  "**Worked Example:**\n" +
                  "Loading `1,000,000` tiny `Point(x, y)` objects cleanly via `@dataclass(frozen=True, slots=True)` cuts memory footprint from `~152 MB` (`__dict__` per instance) down to `~56 MB`!",
                whyItExists:
                  "Eliminates verbose getter/setter ceremony while giving staff engineers explicit memory control (`__slots__`) and clean composition (`Protocol` / ABC) at scale.",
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
                  explanation: "Combining frozen=True + slots=True makes domain events simultaneously thread-safe, hashable, and ultra memory-efficient."
                },
                tradeoffs:
                  "• **Multiple Inheritance Readability:** Deep diamond mixins quickly tangle `super()` chains—prefer shallow composition + `Protocol` interfaces over multi-level inheritance.\n" +
                  "• **Dynamic Attribute Trade-Off:** Enabling `__slots__` blocks adding arbitrary ad-hoc fields at runtime (`obj.extra = 1` raises `AttributeError`).",
                followUpQuestions: [
                  {
                    question: "What is MRO (Method Resolution Order) and how does `super()` actually resolve next classes?",
                    answer: "Python uses **C3 Linearization** (`Class.mro()`) guaranteeing children precede parents cleanly and cooperative `super()` always advances to the next class in the runtime `self`'s MRO list—NOT necessarily the direct lexical parent!"
                  },
                  {
                    question: "Compare `@classmethod` vs `@staticmethod` clearly.",
                    answer: "`@classmethod` receives `cls` implicitly (ideal for alternative factory constructors `User.from_row(row)` preserving subclass inheritance), whereas `@staticmethod` takes no implicit argument and acts purely as a namespaced helper."
                  }
                ],
                usedInProduction:
                  "• Pydantic v2, FastAPI, Django ORM, and SQLAlchemy combine Metaclasses, Descriptors (`@property`), Protocols, and `__slots__` across millions of RPS workloads.",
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
                  "Use **`asyncio`** for massive concurrent network I/O (`10k+` HTTP/DB sockets on 1 thread), **`threading`** only for blocking sync I/O SDKs (`releases GIL on sockets`), and **`multiprocessing`** (or C extensions) for CPU-bound crunching bypassing the GIL completely.",
                mentalModel:
                  "Think of a single fast kitchen chef (**1 `asyncio` thread**): while waiting 2 seconds for DB/API pasta to boil (`await`), the chef immediately chops 50 peer orders (`non-blocking cooperative I/O`). If you actually need 8 heavy meat grinders concurrently (`CPU-bound`), open **8 separate kitchens (`multiprocessing`)**!",
                whatItIs:
                  "**Python Concurrency Decision Matrix:**\n\n" +
                  "• **`asyncio` (`Cooperative Event Loop`, 1 Thread):** Zero OS thread switching overhead (`~4 KB` per coroutine!). **Fatal Trap:** Calling ONE synchronous blocking `time.sleep(5)` or `requests.get()` inside `async def` stalls the ENTIRE server!\n" +
                  "• **`threading` (`Preemptive OS Threads`):** OS context-switches automatically and releases GIL on disk/network syscalls—great for legacy blocking SDKs (`psycopg2`), though multi-core Python CPU loops still serialize sequentially under the GIL!\n" +
                  "• **`multiprocessing` / `ProcessPoolExecutor`:** Spawns separate OS processes each owning an independent GIL -> **true 100% multi-core CPU parallelism**, paying IPC pickle serialization overhead\n\n" +
                  "**Worked Example:**\n" +
                  "Fetching 50 URLs (`200ms` each) sequentially takes `10.0s`; running `asyncio.gather(*calls)` via `httpx.AsyncClient` finishes all 50 cleanly in **`~220ms`** on 1 thread!",
                whyItExists:
                  "Picking `threading` for heavy matrix/crypto math or putting blocking DB drivers inside `async def` routes silently crushes Python backend p99 latency under traffic.",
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
                  explanation: "Offloading CPU bursts via run_in_executor keeps the asyncio event loop ultra-responsive for concurrent HTTP health checks."
                },
                tradeoffs:
                  "• **Process Startup Overhead:** `spawn` mode (default on macOS/Windows) re-imports Python modules per child process—keep a persistent worker pool warm rather than creating pools per request.",
                followUpQuestions: [
                  {
                    question: "If you must call a legacy synchronous library like `boto3` inside FastAPI `async def`, how do you keep the event loop alive?",
                    answer: "Wrap the call with `await asyncio.to_thread(blocking_fn, args)` (or declare the FastAPI endpoint simply as `def` instead of `async def`), which dispatches work cleanly onto FastAPI's AnyIO worker threadpool!"
                  },
                  {
                    question: "What causes CPU Thrashing when mixing 1 CPU-bound thread with 4 I/O threads under older CPython GIL?",
                    answer: "Background CPU loops saturate the 5ms GIL switch interval (`sys.getswitchinterval()`) starving waiting I/O wakeups intermittently—keep heavy CPU math cleanly out in separate processes or C extensions."
                  }
                ],
                usedInProduction:
                  "• FastAPI + `uvicorn`/`uvloop` handles tens of thousands of async LLM/RAG streaming connections cleanly, while Ray / Celery / Gunicorn workers parallelize multi-core tasks.",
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
                  "Context managers automate resource setup (`__enter__`) and deterministic teardown (`__exit__`) wrapped like `try...finally`—ensuring DB locks, file descriptors, and HTTP connections close cleanly even when exceptions fire mid-block.",
                mentalModel:
                  "Walking through a bank airlock: `__enter__` unlocks and opens the door cleanly, and `__exit__` GUARANTEES the heavy vault slams shut behind you automatically even if you trip and drop everything inside.",
                whatItIs:
                  "**Two Ways to Implement Context Managers:**\n" +
                  "• **Class Protocol (`__enter__`, `__exit__(exc_type, exc_val, tb)`):** Returning `True` from `__exit__` suppresses the raised exception; returning `False/None` propagates it after cleanup!\n" +
                  "• **`@contextlib.contextmanager` Generator Shortcut:** Everything before `yield` acts as `__enter__`; put cleanup safely inside `try: yield finally: cleanup()`!\n\n" +
                  "**Worked Example (`Async DB Transaction Pool`):**\n" +
                  "`async with pool.acquire() as conn, conn.transaction(): ...` commits atomically if zero errors occur and calls `ROLLBACK` + returns connection cleanly to pool on any `ValueError` or timeout.",
                whyItExists:
                  "Forgetting `conn.close()` or `lock.release()` inside early-return `if/except` branches drains production Postgres/Redis connection pools cleanly within minutes.",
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
                  explanation: "Wrapping yield in try/finally guarantees latency timers or lock releases run even when exceptions raise inside the block."
                },
                tradeoffs:
                  "• **Forgetting `finally:` Inside `@contextmanager`:** A common bug puts cleanup directly *after* `yield` without `try...finally`—skipping cleanup completely if the caller throws an exception!",
                followUpQuestions: [
                  {
                    question: "What does `contextlib.ExitStack` solve cleanly when opening a variable runtime list of N files/connections?",
                    answer: "`ExitStack` lets you register dynamically looped `stack.enter_context(open(path))` handles at runtime and unwinds ALL of them cleanly in reverse LIFO order on exit!"
                  },
                  {
                    question: "How do `__aenter__` and `__aexit__` differ from synchronous `__enter__` / `__exit__`?",
                    answer: "`async with` awaits both setup and teardown coroutines cleanly so database pools (`asyncpg`) or HTTP clients (`httpx.AsyncClient`) flush sockets without blocking the event loop."
                  }
                ],
                usedInProduction:
                  "• Every DB driver (`SQLAlchemy`, `asyncpg`), distributed Redis lock (`with lock:`), PyTorch inference guard (`with torch.inference_mode():`), and telemetry tracer (`with tracer.start_as_current_span():`) runs on context managers.",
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
                  "A Decorator is higher-order syntactic sugar (`fn = deco(fn)`) powered by Lexical Closures keeping outer variables alive inside wrapper `__closure__` cells—requiring `@functools.wraps` to preserve metadata and default args to beat loop Late Binding bugs.",
                mentalModel:
                  "Think of a Decorator like an airport security check layered transparently around a boarding gate (`@auth @rate_limit @timer`), while Closures act like sealed backpacks retaining outer environment variables even after the outer function finishes.",
                whatItIs:
                  "**3 Critical Closure & Decorator Mechanics:**\n" +
                  "• **Metadata Preservation (`@functools.wraps(func)`):** Without it, `wrapped.__name__` changes to `'wrapper'`, breaking FastAPI OpenAPI doc paths and pytest discovery!\n" +
                  "• **Decorators With Args (`3` Nested Functions):** `retry(max_attempts=3)` returns the real decorator returning `wrapper`\n\n" +
                  "**Worked Late-Binding Loop Trap (`Classic Interview Question!`):**\n" +
                  "`funcs = [lambda: i for i in range(3)]` -> calling `[f() for f in funcs]` returns **`[2, 2, 2]`** (NOT `[0, 1, 2]`!) because Python looks up closure cell `i` lazily *when called*, after loop finishes at `2`! **Fix:** capture immediately via default arg `[lambda i=i: i for i in range(3)]`.",
                whyItExists:
                  "Powering FastAPI routing (`@app.get`), caching (`@lru_cache`), retries (`tenacity`), and auth guards cleanly without duplicating cross-cutting boilerplate.",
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
                  explanation: "Binding x=i inside the lambda signature evaluates immediately at loop iteration time instead of lazily on invocation."
                },
                tradeoffs:
                  "• **Stacking Debugging Friction & `@lru_cache` Leak Risk:** Putting `@functools.lru_cache` directly on instance methods holds strong references pinning `self` in RAM forever—prefer caching standalone pure functions or weakref keys!",
                followUpQuestions: [
                  {
                    question: "In what exact order do stacked decorators execute (`@A` on top of `@B` above `def fn()`)?",
                    answer: "Decoration wraps **bottom-up** (`fn = A(B(fn))`), so at call time **`A`'s wrapper executes FIRST** on entry (`outside-in`), delegates to `B`, runs `fn`, then returns back `B -> A`!"
                  },
                  {
                    question: "When must you declare `nonlocal` inside a nested Closure?",
                    answer: "Assigning `count += 1` inside an inner closure creates a brand-new local variable causing `UnboundLocalError` unless `nonlocal count` tells Python to mutate the enclosing scope's cell directly."
                  }
                ],
                usedInProduction:
                  "• FastAPI `@router.post`, Tenacity `@retry`, Pytest `@pytest.mark.parametrize`, and `functools.singledispatch` form the backbone of idiomatic Python services.",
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
                  "A generator freezes stack frame state at every `yield` pausing cleanly between caller `next()` pulls, streaming gigabytes of records line-by-line in constant ~200 bytes RAM rather than allocating million-item lists upfront.",
                mentalModel:
                  "A List prints an entire 10GB novel into RAM before turning Page 1; a Generator acts like a lazy bookmark reading ONE line at a time (`~200 bytes` in memory regardless of whether the log file is 1 MB or 500 GB!).",
                whatItIs:
                  "**Generator Suspension & Lazy Pipelines:**\n" +
                  "• Calling a `yield` function returns a lazy `Generator` iterator immediately without executing Line 1 until the first `next()`!\n" +
                  "• Generator expressions `(x*x for x in items)` use identical `()` lazy syntax inside `sum(...)` or `any(...)`, short-circuiting immediately on first match!\n\n" +
                  "**Worked Memory Comparison (`50M` Log Lines):**\n" +
                  "Using list comprehension `[parse(line) for line in open('huge.log')]` spikes RAM past **`4+ GB` (OOM crash!)**; chaining `(parse(line) for line in open('huge.log'))` keeps live RSS steady at **`< 20 MB`** cleanly end-to-end!",
                whyItExists:
                  "Essential for ETL ingestion, log parsing, RAG document chunking, and streaming LLM token responses cleanly within bounded container RAM limits.",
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
                  explanation: "Streaming fixed batches incrementally via yield powers memory-safe vector DB & SQL upserts."
                },
                tradeoffs:
                  "• **Single-Pass Exhaustion Trap:** Iterating a generator once exhausts it completely (`len(gen)` also fails!). Never loop twice over a single generator variable—convert tiny sequences to tuples or re-call the factory function.",
                followUpQuestions: [
                  {
                    question: "What does `yield from sub_gen` do cleanly beyond simplifying nested `for x in sub_gen: yield x`?",
                    answer: "`yield from` establishes a transparent bidirectional pipeline forwarding `.send()`, `.throw()`, and `.close()` straight into sub-generators cleanly (`which originally birthed Python asyncio coroutines!`)."
                  },
                  {
                    question: "What happens if `next()` pulls past the final `yield` of a generator?",
                    answer: "Python raises `StopIteration` internally (`for` loops catch it silently), carrying any explicit `return val` inside `StopIteration.value`."
                  }
                ],
                usedInProduction:
                  "• FastAPI `StreamingResponse`, PyTorch `IterableDataset` loaders, and Apache Airflow DAG pipelines stream multi-TB datasets safely via generators.",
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
                  "CPython frees 95%+ objects deterministically the instant their Reference Count drops to zero (`Py_DECREF`), sweeps rare circular reference loops via 3-generation trace GC (`Gen 0/1/2`), and optimizes small objects via `pymalloc` pools/arenas.",
                mentalModel:
                  "Every object wears a checkout tally card (`refcount`): dropping from 1 to 0 recycles immediately (`deterministic cleanup`); a periodic janitor walks closed circular friend-rings (`Gen 0->1->2`) that keep tally = 1 artificially!",
                whatItIs:
                  "**Three Memory Subsystems:**\n" +
                  "• **1. Reference Counting (`sys.getrefcount`):** Every assignment/list insert bumps count `+1`; leaving scope drops `-1` freeing RAM instantaneously at `0` (**causes heavy cache-line ping-pong across CPU cores without GIL!**)\n" +
                  "• **2. Generational Cyclic GC:** Tracks ONLY container objects (`list`, `dict`, custom class) across 3 generations (`0 -> 1 -> 2` surviving objects promoted upward)\n" +
                  "• **3. `pymalloc` Small-Object Allocator (`<= 512 bytes`):** Requests `256 KB` **Arenas** from OS rather than hammering `malloc/free`\n\n" +
                  "**Worked Memory Fragmentation Surprise (`Why Process RSS Doesn't Drop After Deleting Dicts!`):**\n" +
                  "Loading 5M objects allocates 1,000 CPython Arenas; deleting 4.9M still leaves 1 tiny surviving object inside each Arena pinning RAM until the ENTIRE `256KB` arena goes empty (and Gunicorn workers mitigate this via **`--max-requests`** recycling!).",
                whyItExists:
                  "Explains why long-running Python AI/web workers slowly balloon OS memory (`RSS`) even with zero strict leaks, and why disabling Gen0/Gen2 freezes improves tail latency.",
                codeDemo: {
                  language: "python",
                  code: `import gc, sys

a = []
b = [a]
a.append(b)      # Circular cycle: refcount >= 1 forever even after 'del a, b'!
del a, b
collected = gc.collect()   # Cyclic GC traces container graph and reclaims cycle!`,
                  explanation: "Without generational cyclic collection, mutual parent<->child references would leak memory forever."
                },
                tradeoffs:
                  "• **Instagram GC Pause Optimization:** Long GC pauses hitting `Gen 2` can stall API requests—some high-throughput Python workers call `gc.freeze()` after master boot (`Copy-on-Write` fork sharing across Gunicorn workers saving hundreds of MB RAM!).",
                followUpQuestions: [
                  {
                    question: "How do `weakref` references prevent accidental cache/observer memory leaks?",
                    answer: "`weakref.WeakValueDictionary` references objects **without bumping their refcount**, letting objects reclaim cleanly the moment real callers drop them (`widely used in caches & observer registries`)."
                  },
                  {
                    question: "Why does `sys.getrefcount(x)` return `2` instead of `1` for a newly created variable `x = object()`?",
                    answer: "Passing `x` as an argument *into* `sys.getrefcount(x)` temporarily creates a second stack reference during that call!"
                  }
                ],
                usedInProduction:
                  "• Instagram (`gc.freeze()` before pre-forking), Gunicorn `max-requests` jitter restarts, and FastAPI workers tuning cyclic GC thresholds.",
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
