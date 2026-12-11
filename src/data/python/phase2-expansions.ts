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
        "`==` checks value equality (`__eq__`), whereas `is` checks whether two names point to the exact same object in memory (`id(a) == id(b)`). CPython caches small integers (`-5` to `256`) and identifier strings, while modern `dict`s use a two-array compact layout to save RAM and preserve insertion order.",
      whyItExists:
        "Using `is` to compare numbers or strings works accidentally in small tests due to CPython caching, then fails unpredictably on larger values in production. Understanding how Python connects `__eq__`, `__hash__`, and compact dicts also prevents unhashable-type errors.",
      whatItIs:
        "How identity, interning, and compact dictionaries work step by step:\n\n" +
        "1. **Identity (`is`) vs Equality (`==`):** `a is b` compares memory addresses (`id(a) == id(b)`). `a == b` invokes `a.__eq__(b)` to compare logical contents. Always use `is` for `None` or singleton sentinels, and `==` for values.\n" +
        "2. **Small-Int & String Interning:** At startup CPython pre-allocates singletons for integers `-5` through `256` and interns identifier-like strings (`'user_id'`). Because both `x = 256` and `y = 256` point to the same cached `PyObject`, `x is y` is `True`, whereas `int('257') is int('257')` is `False`.\n" +
        "3. **Compact Ordered `dict` (Python 3.7+):** Instead of one large sparse table, `dict` stores a tiny sparse `dk_indices` array of integer offsets pointing into a dense `dk_entries` array of `[hash, key, value]` rows appended in insertion order.\n\n" +
        "**Concrete Trace (`dict` Insertion & RAM):**\n" +
        "• Inserting `'z': 1, 'a': 2, 'm': 3` appends entries sequentially at slots `0, 1, 2` in `dk_entries` while `dk_indices` stores 1-byte offsets `[..., 0, ..., 1, ..., 2]`—cutting RAM by ~20–25% and guaranteeing `['z', 'a', 'm']` order.",
      mentalModel:
        "`is` asks 'Are we holding the exact same physical house key (`id()`)?' while `==` asks 'Do these two houses have identical rooms inside?' Compact `dict` seats entries tightly side-by-side in insertion order (`dk_entries`) while keeping a tiny index card (`dk_indices`) pointing to each seat.",
      internalWorking:
        "1. **Lookup Flow:** Compute `hash(key) & mask` -> probe `dk_indices` for an entry index `idx` -> read `dk_entries[idx]` and verify `entry.hash == h` and `entry.key == key`.\n" +
        "2. **Hash Invariant:** Overriding `__eq__` without `__hash__` automatically sets `__hash__ = None` so mutable objects with custom equality cannot corrupt `dict` or `set` buckets.",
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
          "Compile-time constant folding inside a single function block can reuse two `1000` literals, whereas runtime values like `int('1000')` allocate separate objects."
      },
      tradeoffs:
        "• **Advantage:** Small-int/string interning avoids millions of tiny allocations, and compact dicts combine `O(1)` lookup with deterministic insertion order.\n" +
        "• **Limitation:** Overriding `__eq__` disables hashing by default unless you also implement `__hash__` using immutable fields.",
      usedInProduction:
        "Libraries like Sentry, Pydantic, and FastAPI create module-level sentinel objects (`MISSING = object()`) checked via `if val is MISSING:` so callers can distinguish omitted fields from explicit `None`.",
      importantTakeaways: [
        "Always use `is None` / `is not None` (or sentinel checks); never use `is` to compare numbers or strings.",
        "CPython caches integers `-5..256` and identifier strings, which is an implementation detail, not a value-comparison rule.",
        "`dict` preserves insertion order by language specification since Python 3.7."
      ],
      followUpQuestions: [
        {
          question: "Why does `class User` defining `__eq__` automatically lose hashability unless `__hash__` is also defined?",
          answer: "Python enforces the rule that equal objects must share equal hashes (`a == b => hash(a) == hash(b)`). When `__eq__` is customized, Python sets `__hash__ = None` so objects cannot silently break `dict` or `set` lookups."
        },
        {
          question: "Why use `x is None` instead of `x == None`?",
          answer: "`x is None` performs a single C pointer comparison and cannot be tricked by a custom class overriding `__eq__` to return `True` for `None`."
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
        "Default arguments evaluate once when `def` runs, so mutable defaults like `bag=[]` leak across every call; use `None` instead. Loop closures look up variables lazily when called (`late binding`), and LEGB resolves names in Local -> Enclosing -> Global -> Built-in order.",
      whyItExists:
        "Misunderstanding when Python binds defaults versus closure variables causes hard-to-spot bugs: API endpoints accidentally sharing cached request lists across users, callbacks firing with the final loop index, and `UnboundLocalError` crashes when updating outer counters.",
      whatItIs:
        "Three scope and binding rules every Python developer needs:\n\n" +
        "1. **Mutable Default Arguments (`def`-Time Evaluation):**\n" +
        "   • Default values are evaluated once when the `def` statement executes and stored on `fn.__defaults__`.\n" +
        "   • With `def add(x, bag=[])`, calling `add('a')` returns `['a']`, and the next call `add('b')` mutates the same list to `['a', 'b']`.\n" +
        "   • **Fix:** Default to `None` and allocate a new list per call (`if bag is None: bag = []`).\n\n" +
        "2. **Late-Binding Loop Closures (Call-Time Lookup):**\n" +
        "   • In `[lambda: i for i in range(3)]`, every lambda shares the same closure cell pointing to `i`. Calling any lambda after the loop finishes sees `i == 2`, returning `[2, 2, 2]`.\n" +
        "   • **Fix:** Capture `i` eagerly at definition time with a default arg: `[lambda i=i: i for i in range(3)]` -> `[0, 1, 2]`.\n\n" +
        "3. **LEGB Name Resolution (`global` vs `nonlocal`):**\n" +
        "   • Python searches **Local -> Enclosing -> Global -> Built-in**. Reading outer variables works automatically, but rebinding (`count += 1`) requires `nonlocal` for an enclosing function variable or `global` for a module variable.",
      mentalModel:
        "`def add(item, items=[])` buys one shared bucket the day the function is declared—every caller drops items into that same bucket. Meanwhile, a loop closure holds a live window into `i`, so by the time you look through the window after the loop ends, `i` is already at its final value.",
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
          "Linters like Ruff (`B006`) flag mutable default arguments automatically, and `@dataclass` solves the same issue with `field(default_factory=list)`."
      },
      tradeoffs:
        "• **Advantage:** Understanding evaluation timing makes closures and factory functions predictable.\n" +
        "• **Limitation:** Some legacy code intentionally abuses `cache={}` as a mutable default memoization hack—avoid this in favor of `@functools.lru_cache` or `@functools.cache` for readability and thread safety.",
      usedInProduction:
        "FastAPI and Pydantic schemas enforce `Field(default_factory=list)` (and `dataclasses.field(default_factory=list)`) specifically to prevent shared mutable defaults across requests.",
      importantTakeaways: [
        "Always default optional list or dict parameters to `None` (or use `default_factory` in dataclasses/Pydantic).",
        "Default parameters evaluate at definition time (`def`); closures look up enclosing variables at call time (`late binding`).",
        "Use `nonlocal` to rebind an enclosing closure variable and `global` only when rebinding module-level state."
      ],
      followUpQuestions: [
        {
          question: "What causes `UnboundLocalError: cannot access local variable 'x'` inside a function that reads a module variable?",
          answer: "If you assign to `x` (such as `x += 1`) anywhere in a function body, Python marks `x` as a local variable for the entire function at compile time. Reading `x` before assigning it then fails unless you declare `global x` or `nonlocal x`."
        },
        {
          question: "How does `functools.partial` compare to `lambda i=i:` for binding arguments?",
          answer: "`functools.partial(fn, i)` captures arguments eagerly in an explicit callable wrapper with cleaner introspection, stack traces, and pickling support than `lambda i=i:`."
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
        "`*args` packs extra positional arguments into a tuple and `**kwargs` packs extra keyword arguments into a dict. Parameters before `/` are positional-only and parameters after `*` are keyword-only, while parameterized decorators use three nested functions plus `@functools.wraps(fn)`.",
      whyItExists:
        "Without `@functools.wraps(fn)`, frameworks like FastAPI, pytest, and Sphinx inspect the decorator wrapper's empty signature instead of your real function, breaking dependency injection and API docs. Explicit `/` and `*` boundaries also prevent callers from accidentally mis-ordering boolean flags or relying on internal parameter names.",
      whatItIs:
        "How modern Python signatures and parameterized decorators work:\n\n" +
        "1. **`*args` and `**kwargs`:** `*args` collects extra positional arguments into a `tuple`; `**kwargs` collects extra named arguments into a `dict`.\n" +
        "2. **Positional-Only (`/`) and Keyword-Only (`*`):** In `def charge(order_id, /, *, sandbox=False)`, `/` locks `order_id` so callers cannot pass `order_id='...'` by name (allowing safe future renames). `*` forces `sandbox` to be spelled explicitly as `sandbox=True`.\n" +
        "3. **Parameterized Decorators (3 Nested Functions):** Writing `@retry(times=2)` calls `retry(2)` first, which returns `decorator(fn)`, which returns `wrapper(*args, **kwargs)`. Applying `@functools.wraps(fn)` copies `__name__`, `__doc__`, and `__wrapped__` onto `wrapper`.\n\n" +
        "**Concrete Trace (Call Rules):**\n" +
        "• `charge('ord-1', sandbox=True)` -> valid (`'ord-1'` is positional; `sandbox=True` is keyword).\n" +
        "• `charge(order_id='ord-1', sandbox=True)` -> raises `TypeError` (because `order_id` is before `/`).\n" +
        "• `charge('ord-1', True)` -> raises `TypeError` (because `sandbox` is after `*`).",
      mentalModel:
        "`/` puts a one-way fence on the left ('pass by position only so I can rename this parameter later'), and `*` puts a label gate on the right ('spell `sandbox=True` so nobody guesses what a bare boolean means'). `@functools.wraps` pins the original function's ID badge onto the decorator wrapper.",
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
          "charge('ord-1', sandbox=True) succeeds, whereas passing order_id by keyword or sandbox positionally is rejected cleanly at runtime."
      },
      tradeoffs:
        "• **Advantage:** Clean, self-documenting public APIs and reusable cross-cutting wrappers.\n" +
        "• **Limitation:** Stacking multiple decorators (`@A` over `@B`) wraps bottom-up at import time (`A(B(fn))`) and runs top-down at call time (`A -> B -> fn`), which can make stack traces deeper.",
      usedInProduction:
        "FastAPI `@app.get`, pytest `@pytest.mark.parametrize`, Tenacity `@retry`, and `@functools.lru_cache(maxsize=1024)` all rely on `*args`/`**kwargs` and `@functools.wraps`.",
      importantTakeaways: [
        "Parameter order in signatures: `(positional_only, /, normal, *args, keyword_only, **kwargs)`.",
        "Always apply `@functools.wraps(fn)` on decorator wrappers so metadata and `inspect.signature` survive.",
        "Use `*` before boolean or timeout flags so call sites stay readable (`timeout=5`, not a mysterious `5`)."
      ],
      followUpQuestions: [
        {
          question: "In `@decorator_a` above `@decorator_b` on `def foo()`, which wrapper runs FIRST when `foo()` is called?",
          answer: "At definition time `decorator_b` wraps `foo` first and `decorator_a` wraps the result (`foo = decorator_a(decorator_b(foo))`). At call time, `decorator_a`'s wrapper executes first (outside-in)."
        },
        {
          question: "How do you preserve async coroutine behavior when writing a single `@timer` decorator for BOTH sync and async functions?",
          answer: "Check `inspect.iscoroutinefunction(fn)` inside `decorator(fn)`. If true, return an `async def async_wrapper(...)` that `await fn(...)`; otherwise return a standard sync `wrapper`."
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
        "Generators pause at `yield` and produce one value at a time in `O(1)` memory. `yield from` delegates directly to a nested generator, and `itertools` utilities like `islice`, `chain`, `batched`, and `groupby` let you compose lazy data pipelines without materializing huge lists.",
      whyItExists:
        "Building intermediate lists over 50 GB log files or database exports causes immediate out-of-memory crashes in containers. Lazy generator pipelines also keep `itertools.groupby` bugs away once you know it only groups consecutive keys.",
      whatItIs:
        "How lazy streaming pipelines work step by step:\n\n" +
        "1. **`yield` (Lazy Suspension):** A generator yields one record per `next()` call, keeping RAM flat (~200 bytes for the frame) even across millions of lines.\n" +
        "2. **`yield from subgen()` (Delegation):** Connects an outer generator directly to an inner generator without writing a `for x in subgen: yield x` loop, forwarding `.send()`, `.throw()`, and return values cleanly.\n" +
        "3. **`itertools` Combinators:** `itertools.islice` slices streams without loading them; `chain` concatenates iterators lazily; `batched(stream, 500)` (Python 3.12+) emits fixed-size chunks; and `groupby` groups **adjacent** equal keys.\n\n" +
        "**Concrete Trace (`itertools.groupby` Trap):**\n" +
        "• Calling `itertools.groupby('AAABBA')` yields `('A', ['A','A','A'])`, `('B', ['B','B'])`, and a second `('A', ['A'])`—because it only merges consecutive runs!\n" +
        "• Sort by key first (`sorted(...)`) if you need global grouping, or use `collections.defaultdict(list)` for one-pass unsorted grouping.",
      mentalModel:
        "A list loads the whole warehouse shelf into RAM upfront. A generator is a conveyor belt building one box only when the next station asks for it—and `yield from` welds a feeder conveyor directly onto the main belt.",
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
          "Generators are single-pass iterators—looping over the same generator object a second time produces zero items."
      },
      tradeoffs:
        "• **Advantage:** `sum(x*x for x in range(10**7))` uses virtually zero RAM compared to a list comprehension, and short-circuits immediately in `any()` / `all()`.\n" +
        "• **Limitation:** For tiny collections (`len < 1000`), a list comprehension runs slightly faster in C, and generators cannot be indexed or reused after exhaustion.",
      usedInProduction:
        "FastAPI `StreamingResponse`, Django `StreamingHttpResponse`, PyTorch `IterableDataset` loaders, and LLM Server-Sent Events (SSE) token streams all use generator pipelines.",
      importantTakeaways: [
        "`itertools.groupby` only groups consecutive identical keys—sort first or use `defaultdict(list)`.",
        "Use `yield from` to delegate cleanly to nested generators or generator expressions.",
        "Generators exhaust permanently after one pass (`StopIteration`)."
      ],
      followUpQuestions: [
        {
          question: "How do `sum(x for x in gen)` and `any()`/`all()` short-circuit cleanly with Generators?",
          answer: "`any(item > 100 for item in stream)` pulls one item at a time from the generator and stops immediately on the first match without reading the rest of the stream."
        },
        {
          question: "What happens if a generator yields inside a `with open(...)` block and the caller stops iterating early (`break`)?",
          answer: "When the generator goes out of scope and is garbage-collected (or `.close()` is called), Python injects `GeneratorExit` at the paused `yield`, which triggers the `with` block's `__exit__` cleanup and closes the file."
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
        "`__new__` allocates a new object while `__init__` sets its attributes. Python resolves multiple inheritance via C3 MRO (`__mro__`), lets `@dataclass(slots=True)` cut memory by removing `__dict__`, and powers `@property` and ORMs through descriptors and metaclasses.",
      whyItExists:
        "Without knowing how `__new__`, cooperative `super()`, and `__slots__` work under the hood, teams hit confusing diamond-inheritance double-calls, fail when subclassing immutable types like `str`, or pick heavy `BaseModel` validation inside tight inner loops instead of lightweight dataclasses.",
      whatItIs:
        "Key internals of Python's object construction and data modeling:\n\n" +
        "1. **`__new__(cls)` vs `__init__(self)`:** `__new__` runs first as a class-level allocator that creates and returns the instance (needed for singletons or subclassing immutables like `str`/`int`). `__init__` runs afterward to populate `self` and returns `None`.\n" +
        "2. **C3 MRO & Cooperative `super()`:** `Class.__mro__` orders ancestors so children come before parents and bases stay left-to-right. `super()` delegates to the *next class in `self.__mro__`*, not necessarily your direct parent class.\n" +
        "3. **Data Container Choice:** Use `@dataclass(frozen=True, slots=True)` for fast, compact internal objects (saving 40–60% RAM), `NamedTuple` for lightweight unpacked records, `TypedDict` for typed raw dicts, and `Pydantic BaseModel` for untrusted JSON/API validation.\n" +
        "4. **Descriptors & Metaclasses:** Descriptors (`__get__`/`__set__`) power `@property` and ORM columns, while metaclasses (`type`) customize class creation (though `__init_subclass__` covers 95% of cases more cleanly).\n\n" +
        "**Concrete Trace (Diamond MRO):**\n" +
        "• Given `class D(B, C)` where `B(A)` and `C(A)` both call `super().greet()`, `D.__mro__` is `(D, B, C, A, object)`.\n" +
        "• `D().greet()` prints `B`, then `B`'s `super()` jumps to `C` (printing `C`), then `C`'s `super()` jumps to `A`—so `A` runs **only once**.",
      mentalModel:
        "`__new__` is the builder pouring the concrete foundation and returning the house; `__init__` is the decorator placing furniture inside. `__slots__` swaps each object's flexible hash-table backpack (`__dict__`) for a fixed C array of named drawers.",
      internalWorking:
        "1. Calling `MyClass(x)` executes `type.__call__`, which calls `MyClass.__new__(MyClass, x)` and, if it returns an instance of `MyClass`, runs `obj.__init__(x)`.\n" +
        "2. Attribute lookup prioritizes data descriptors (`__get__` + `__set__`) on the class MRO before checking the instance's `__dict__` or slot offset.",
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
          "`super()` resolves to the next class in `self`'s MRO rather than strictly the immediate parent, which is why `B`'s `super().greet()` calls `C` before `A`."
      },
      tradeoffs:
        "• **Advantage:** Clear separation between external validation (`Pydantic`) and zero-overhead internal models (`@dataclass(slots=True)`).\n" +
        "• **Limitation:** `slots=True` forbids setting arbitrary dynamic attributes (`obj.extra = 1` raises `AttributeError`) and omits `__weakref__` unless `'__weakref__'` is explicitly included.",
      usedInProduction:
        "FastAPI and Pydantic v2 validate external API and LLM outputs, `@dataclass(slots=True)` models high-volume internal events, and SQLAlchemy/Django ORMs use descriptors and metaclasses to map columns.",
      importantTakeaways: [
        "`__new__` allocates and returns the instance (`cls`); `__init__` initializes it (`self`) and returns `None`.",
        "Inspect `Cls.__mro__` for multiple inheritance order, and use `super()` consistently across mixins.",
        "Use `Pydantic BaseModel` at untrusted boundaries and `@dataclass(slots=True)` inside tight internal loops."
      ],
      followUpQuestions: [
        {
          question: "When should you use a Class Decorator or `__init_subclass__` instead of a custom Metaclass?",
          answer: "Roughly 95% of the time. `__init_subclass__` (Python 3.6+) lets a base class validate or register subclasses in a few lines without causing `TypeError: metaclass conflict` when mixing bases."
        },
        {
          question: "How does Python's `@property` work internally?",
          answer: "`property` is a built-in data descriptor implementing `__get__`, `__set__`, and `__delete__` on the class, so reading `obj.prop` invokes the getter method automatically."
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
        "Because CPython's GIL serializes bytecode per process, match your tool to the bottleneck: use `asyncio` or `ThreadPoolExecutor` for I/O-bound waits, and `ProcessPoolExecutor` or C/Rust extensions for CPU-bound work. Python 3.13+ (`PEP 703`) adds experimental free-threaded (`No-GIL`) builds.",
      whyItExists:
        "Spinning up 32 threads to speed up pure-Python image hashing or parsing actually makes standard CPython slower due to GIL lock contention. Conversely, spawning processes for simple network calls wastes RAM and pickle serialization time.",
      whatItIs:
        "How to choose across Python's concurrency tools:\n\n" +
        "1. **High-Concurrency Network I/O (`asyncio`):** Handles `1k–50k` concurrent sockets on a single thread using ~KB coroutines. Only use when calling async drivers (`httpx`, `asyncpg`).\n" +
        "2. **Moderate Blocking Sync I/O (`ThreadPoolExecutor`):** CPython releases the GIL around C-level socket and file syscalls, so 10–200 threads overlap waits cleanly when using sync SDKs like `boto3` or `psycopg2`.\n" +
        "3. **CPU-Bound Pure Python (`ProcessPoolExecutor`):** Launches separate OS processes, each with its own Python interpreter and GIL, giving true multi-core parallelism at the cost of IPC pickling.\n" +
        "4. **C/Rust Extensions & Free-Threading:** `NumPy`, `PyTorch`, and `Polars` release the GIL inside native loops, while experimental Python 3.13t/3.14t (`--disable-gil`, PEP 703) replaces the GIL with per-object locking and biased reference counting.\n\n" +
        "**Concrete Trace (macOS/Windows `spawn` Guard):**\n" +
        "• Without `if __name__ == '__main__':`, each child process spawned by `ProcessPoolExecutor` re-imports your script and tries to spawn more processes recursively until crashing with `RuntimeError`.",
      mentalModel:
        "`threading` puts multiple chefs in one kitchen sharing a single knife (the GIL)—great while waiting for ovens (I/O), bad for chopping. `multiprocessing` rents 8 separate kitchens with 8 knives for true parallel chopping, though passing groceries between kitchens (`pickle` IPC) takes effort.",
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
          "Guard ProcessPoolExecutor with `if __name__ == '__main__':` so worker processes using `spawn` do not recursively re-spawn themselves on import."
      },
      tradeoffs:
        "• **Advantage:** `concurrent.futures` provides a unified `.submit()` / `.map()` API across both thread and process pools.\n" +
        "• **Limitation:** Linux `fork()` copies parent memory quickly via Copy-on-Write but can deadlock if the parent already has background threads holding locks—which is why Python 3.14 moves away from `fork` by default toward `forkserver`/`spawn`.",
      usedInProduction:
        "Web backends pair FastAPI + `asyncio` for HTTP/WebSocket traffic with Celery, Dramatiq, or Ray worker processes for heavy CPU or ML inference jobs.",
      importantTakeaways: [
        "Always guard `ProcessPoolExecutor` / `multiprocessing` entry points with `if __name__ == '__main__':`.",
        "Use `ThreadPoolExecutor` for blocking sync I/O SDKs and `ProcessPoolExecutor` for CPU-bound Python code.",
        "Avoid pickling huge DataFrames over IPC pipes—use `multiprocessing.shared_memory` or Arrow zero-copy buffers."
      ],
      followUpQuestions: [
        {
          question: "Why does `multiprocessing` fail cleanly with `PicklingError` on nested `lambda` or inner functions?",
          answer: "Default `pickle` serializes functions by module import path (`module.fn_name`). Nested closures and lambdas have no top-level module path, so worker functions should be defined at module top level."
        },
        {
          question: "What happens if an async endpoint runs `requests.get()` or `time.sleep(2)` directly inside `asyncio`?",
          answer: "It blocks the single `asyncio` event loop thread, stalling 100% of concurrent requests for 2 seconds. Replace with `httpx.AsyncClient` / `await asyncio.sleep()`, or offload sync calls via `await asyncio.to_thread(...)`."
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
        "Calling an `async def` function returns a coroutine object that runs only when awaited or scheduled as a task on the single-threaded event loop. Prefer Python 3.11+ `asyncio.TaskGroup` over `asyncio.gather()` so sibling tasks cancel automatically on failure, and offload blocking sync calls via `asyncio.to_thread()`.",
      whyItExists:
        "Fire-and-forget `create_task()` calls without strong references can be garbage-collected mid-flight, raw `gather()` leaks orphaned tasks after errors or timeouts, and one accidental `requests.get()` inside `async def` stalls every user on the server.",
      whatItIs:
        "How `asyncio` schedules and coordinates concurrent tasks:\n\n" +
        "1. **Coroutines & Event Loop:** Calling `fetch_profile(1)` builds a coroutine object without running it. `await` yields control back to the event loop (backed by OS `epoll`/`kqueue` selectors) until I/O is ready.\n" +
        "2. **`asyncio.create_task()` Reference Trap:** The event loop holds only a weak reference to tasks. Always keep background tasks in a `set()` (`bg.add(t); t.add_done_callback(bg.discard)`) so garbage collection does not destroy them mid-run.\n" +
        "3. **`asyncio.gather` vs `asyncio.TaskGroup` (3.11+):** `gather()` can leave sibling tasks running or swallow exceptions if one fails; `async with asyncio.TaskGroup() as tg:` enforces structured concurrency—cancelling all siblings immediately if any task raises, and wrapping errors in an `ExceptionGroup`.\n" +
        "4. **`asyncio.to_thread()`:** Dispatches legacy blocking SDKs (`boto3`, `PIL`) into a worker threadpool so the event loop stays free.\n\n" +
        "**Concrete Trace (`TaskGroup` Failure):**\n" +
        "• Suppose `tg.create_task()` spawns 5 profile fetches and task #2 raises `TimeoutError` at 30ms.\n" +
        "• `TaskGroup` immediately cancels tasks #1, #3, #4, and #5, awaits their cleanup, and exits the `async with` block raising an `ExceptionGroup`.",
      mentalModel:
        "`asyncio` is a single chess grandmaster playing 50 boards at once: while opponent #1 thinks (`await db.fetch()`), the master walks to boards #2 through #50. Stopping to read a paper manual (`time.sleep()`) freezes all 50 games simultaneously.",
      internalWorking:
        "1. Each `await` suspends the coroutine frame and registers its file descriptor with the OS selector (`epoll` on Linux, `kqueue` on macOS).\n" +
        "2. When the socket becomes readable, the selector wakes the event loop, which schedules the waiting task's callback on the ready queue.",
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
          "Store fire-and-forget tasks from `asyncio.create_task()` in a `set()` with `add_done_callback(set.discard)` so CPython does not garbage-collect running tasks."
      },
      tradeoffs:
        "• **Advantage:** Structured concurrency with `TaskGroup` prevents zombie background tasks, and swapping in `uvloop` (built on `libuv`, included in `uvicorn[standard]`) speeds up the event loop 2x–4x.\n" +
        "• **Limitation:** Cooperative multitasking cannot preempt CPU-bound Python code—any tight loop without `await` blocks the entire loop thread.",
      usedInProduction:
        "FastAPI, LangGraph and OpenAI async orchestrators, `httpx` connection pools, and high-concurrency Discord/Telegram bots rely on `asyncio` and `uvloop`.",
      importantTakeaways: [
        "Never call blocking I/O (`requests`, `time.sleep`, sync SQLAlchemy) directly inside `async def`—use async clients or `await asyncio.to_thread(...)`.",
        "Prefer `asyncio.TaskGroup` (Python 3.11+) over raw `gather()` for automatic sibling cancellation.",
        "Always retain a strong reference to fire-and-forget `create_task()` handles until they finish."
      ],
      followUpQuestions: [
        {
          question: "Why MUST background fire-and-forget `asyncio.create_task()` tasks be saved in a `set`?",
          answer: "The event loop stores only weak references to tasks. Without a strong reference in user code, the garbage collector can destroy a running task mid-execution."
        },
        {
          question: "How does Python 3.11 `except* ValueError as eg:` handle multiple concurrent failures inside `TaskGroup`?",
          answer: "`except*` matches subsets of exceptions inside an `ExceptionGroup`, letting you handle multiple concurrent failure types cleanly without losing sibling errors."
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
        "Python type hints are checked statically by `mypy` or `pyright`, while `typing.Protocol` enables structural duck typing without base-class inheritance. In testing and ops, `pytest` fixtures + `monkeypatch` isolate dependencies cleanly, paired with `pyproject.toml`, `uv`, `ruff`, and `tracemalloc`.",
      whyItExists:
        "Large Python services become hard to refactor safely when type contracts rely on rigid inheritance (`ABC`), tests mutate shared environment state without cleanup, and builds drift across unpinned `pip` environments.",
      whatItIs:
        "Modern Python typing, testing, and tooling practices:\n\n" +
        "1. **Static Typing & `typing.Protocol`:** Standard type hints (`int | str`, `TypeVar`) are checked offline by `mypy`/`pyright` and inspected at runtime by Pydantic/FastAPI. `Protocol` checks method shapes structurally—any class with a matching `.record()` method qualifies without inheriting a base class.\n" +
        "2. **`pytest` Fixtures, `parametrize`, and `monkeypatch`:** Fixtures inject test dependencies and run cleanup automatically after `yield`. `@pytest.mark.parametrize` tests multiple inputs without duplicating functions, and `monkeypatch` safely overrides env vars or attributes for a single test.\n" +
        "3. **Modern Toolchain (`uv`, `pyproject.toml`, `ruff`, `tracemalloc`):** `pyproject.toml` (PEP 621) centralizes project metadata, `uv` resolves and installs lockfiles 10–100x faster than `pip`, `ruff` replaces `flake8`/`black`/`isort`, and `tracemalloc` / `memray` track memory leaks.\n\n" +
        "**Concrete Trace (`Protocol` Decoupling):**\n" +
        "• `test_record(store: PaymentStore)` accepts `InMemoryStore()` even though `InMemoryStore` never inherits `PaymentStore`—keeping test fakes free of production imports.",
      mentalModel:
        "`ABC` is a formal club that checks your family tree (`class Repo(BaseRepo)`). `Protocol` checks only whether you can do the job ('if you have `.record(tx_id)`, you are in')—which keeps production code and test fakes cleanly decoupled.",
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
          "`Protocol` eliminates cross-module ABC import coupling while keeping `mypy --strict` and `pyright` completely satisfied."
      },
      tradeoffs:
        "• **Advantage:** Fast static checks, clean test isolation, and reproducible builds with `uv.lock`.\n" +
        "• **Limitation:** Plain Python functions do not enforce type hints at runtime unless paired with Pydantic (`@validate_call`) or Beartype, and `from __future__ import annotations` defers type evaluation to strings requiring `get_type_hints()` for runtime reflection.",
      usedInProduction:
        "Modern Python teams standardize on `uv` + `pyproject.toml` + `ruff` + `pyright`/`mypy` + `pytest` (`pytest-asyncio`) + Pydantic v2.",
      importantTakeaways: [
        "Prefer `typing.Protocol` over rigid `ABC` inheritance at service and storage boundaries.",
        "Use `pytest` `yield` fixtures and `monkeypatch` so tests always tear down cleanly.",
        "Lock dependencies (`uv.lock`) and run `ruff` + `pyright`/`mypy` in CI to catch bugs before deploy."
      ],
      followUpQuestions: [
        {
          question: "How do you diagnose a slow memory leak inside a long-running FastAPI/Celery worker?",
          answer: "Enable Python's built-in `tracemalloc` (`tracemalloc.start()`), compare two snapshots taken under traffic (`snap2.compare_to(snap1, 'lineno')`), or attach `memray` to pinpoint both Python and native C allocations."
        },
        {
          question: "Difference between `monkeypatch` in `pytest` vs `unittest.mock.patch`?",
          answer: "`pytest`'s `monkeypatch` updates environment variables (`setenv`), dict keys, or attributes inline and automatically restores them when the test finishes, without nesting `@patch(...)` decorators."
        }
      ],
      relatedTopics: [
        { title: "OOP, Protocols & Dataclasses", id: "py-oop-1" },
        { title: "AsyncIO Event Loop Internals", id: "py-phase2-7" }
      ]
    }
  }
];
