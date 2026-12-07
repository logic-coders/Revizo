import { SystemFlowDiagram } from "@/types";

export const pythonVisualFlows: Record<string, SystemFlowDiagram> = {
  "py-basic-1": {
    title: "CPython Execution Pipeline (.py -> AST -> Bytecode -> PVM + C/Rust)",
    subtitle: "How Python runs code dynamically while NumPy/PyTorch bypass pure Python loop bottlenecks",
    steps: [
      { step: 1, title: "Source Code (.py) -> AST -> .pyc Bytecode", desc: "Compiled once & cached in `__pycache__`", icon: "📝" },
      { step: 2, title: "PVM Bytecode Eval Loop (Acquires GIL)", desc: "Dispatches dynamic PyObject pointer references sequentially", icon: "🐍", highlight: true }
    ],
    branches: {
      condition: "Compute Path Executed",
      options: [
        { label: "Pure Python Loop", color: "amber", steps: [{ step: "SLOW", title: "10M Dynamic PyObject Dispatches", desc: "Boxes ints/floats on Heap (~450ms)", icon: "🐢" }] },
        { label: "NumPy / PyTorch / Polars", color: "green", steps: [{ step: "FAST", title: "C/Rust SIMD Loop Releases GIL!", desc: "Vectorized contiguous memory math (~4ms — 100x faster!)", icon: "⚡" }] }
      ]
    }
  },
  "py-phase2-1": {
    title: "Python Identity (`is`) vs Value Equality (`==`) & Interning",
    subtitle: "Why `-5..256` reuse singleton pointers while larger ints allocate separately",
    steps: [
      { step: 1, title: "`a is b` -> `id(a) == id(b)`", desc: "Checks whether BOTH variables point to the identical Heap `PyObject*` address", icon: "🔎", highlight: true },
      { step: 2, title: "`a == b` -> `a.__eq__(b)`", desc: "Compares logical values (ALWAYS use `==` for values, `is` ONLY for `None` / sentinels!)", icon: "⚖️" }
    ]
  },
  "py-exp-1": {
    title: "Python 3.7+ Two-Array Compact Ordered Dict Internals",
    subtitle: "Why modern dicts preserve insertion order while saving ~25% RAM",
    steps: [
      { step: 1, title: "Compute Hash -> Probe `dk_indices`", desc: "Tiny 1/2/4-byte sparse index array stores slot position inside `dk_entries`", icon: "🗺️" },
      { step: 2, title: "Dense `dk_entries` Stores `[hash, key*, val*]`", desc: "Appended contiguously in exact insertion order (`O(1)` average lookup + ordered iteration!)", icon: "📦", highlight: true }
    ]
  },
  "py-exp-2": {
    title: "O(N) String Assembly (`''.join`) vs `+=` Loop Penalty",
    subtitle: "Allocating one contiguous PEP 393 buffer instead of quadratic copying",
    steps: [
      { step: 1, title: "Pass 1: Sum Lengths & Max Unicode Width", desc: "Measures exact final byte size (Latin-1 / UCS-2 / UCS-4)", icon: "📏" },
      { step: 2, title: "Pass 2: Single Allocation + Direct Copy", desc: "Copies every chunk cleanly in one O(N) sweep", icon: "⚡", highlight: true }
    ]
  },
  "py-exp-3": {
    title: "FIFO Queue Cost: `list.pop(0)` O(N) vs `collections.deque.popleft()` O(1)",
    subtitle: "Why sliding-window / BFS workloads always prefer deque",
    steps: [
      { step: 1, title: "Need Head Removal or Bounded Tail?", desc: "Compare contiguous `list` array against chunked doubly-linked `deque`", icon: "⏳" }
    ],
    branches: {
      condition: "Container Selected",
      options: [
        { label: "list.pop(0)", color: "red", steps: [{ step: "O(N)", title: "Shifts All Remaining N-1 Pointers!", desc: "Turns N pops into O(N^2) slowdown on large queues", icon: "🐢" }] },
        { label: "deque.popleft()", color: "green", steps: [{ step: "O(1)", title: "Drops Front Block Pointer Directly", desc: "Constant O(1) head & tail ops + optional `maxlen` ring buffer!", icon: "⚡" }] }
      ]
    }
  },
  "py-mutability-copy": {
    title: "Reference Assignment vs Shallow Copy vs Deep Copy",
    subtitle: "How nested mutable lists behave under `=`, `copy.copy()`, and `copy.deepcopy()`",
    steps: [
      { step: 1, title: "Direct Assignment (`b = a`)", desc: "Aliases exact same list; top-level append mutates `a`", icon: "🔗" },
      { step: 2, title: "Shallow Copy (`a.copy()` / `a[:]`)", desc: "New outer list, YET inner nested `[1, 2]` lists remain shared!", icon: "📋", highlight: true },
      { step: 3, title: "Deep Copy (`copy.deepcopy(a)`)", desc: "Recursively clones inner graphs using a `memo` dict for cycles", icon: "🧬" }
    ]
  },
  "py-gc-memory-1": {
    title: "CPython Hybrid Memory Reclamation (Ref Counting + Cyclic GC)",
    subtitle: "Instant cleanup for acyclic objects + Gen 0/1/2 tracing for cycles",
    steps: [
      { step: 1, title: "Primary: Immediate Reference Counting", desc: "Object freed instantaneously the moment `ob_refcnt` drops to 0 (~95% of objects)", icon: "⚡", highlight: true },
      { step: 2, title: "Secondary: Generational Cyclic GC (Gen 0 -> 1 -> 2)", desc: "Detects mutually-referencing `a <-> b` container islands and reclaims cycles safely", icon: "♻️" }
    ]
  },
  "py-phase2-2": {
    title: "Def-Time Default Evaluation vs Call-Time Late-Binding Closures",
    subtitle: "Understanding why `def f(x=[]):` shares state and `lambda: i` prints 2",
    steps: [
      { step: 1, title: "`def` Statement Executes (Import Time)", desc: "Evaluates default arguments (`[]`) ONCE — use `None` + `if x is None: x = []`!", icon: "📦" },
      { step: 2, title: "Loop Closures Execute Later (Call Time)", desc: "Looks up `i` cell dynamically at call time -> capture via `lambda i=i: i`!", icon: "🔗", highlight: true }
    ]
  },
  "py-exp-4": {
    title: "Call-by-Object-Reference: In-Place Mutation vs Parameter Rebinding",
    subtitle: "Tracing Heap object aliases inside Python function calls",
    steps: [
      { step: 1, title: "Caller Passes Reference Copy to Function", desc: "Both caller and local parameter point to same Heap `PyObject`", icon: "🏷️" }
    ],
    branches: {
      condition: "Operation Inside Function",
      options: [
        { label: "In-Place Mutate (`lst.append(9)`)", color: "amber", steps: [{ step: "SHARED", title: "Caller Sees Mutation!", desc: "Heap object itself changed", icon: "🔄" }] },
        { label: "Rebind (`lst = []` / `x += 1`)", color: "blue", steps: [{ step: "LOCAL", title: "Caller Untouched!", desc: "Local name moved to a brand-new Heap object", icon: "🛡️" }] }
      ]
    }
  },
  "py-exp-5": {
    title: "Python LEGB Lexical Scope Resolution Chain",
    subtitle: "Local -> Enclosing -> Global -> Built-in lookup order",
    steps: [
      { step: 1, title: "L: Local Scope -> E: Enclosing Closures", desc: "`nonlocal` required ONLY to rebind Enclosing names", icon: "📦" },
      { step: 2, title: "G: Module Global -> B: Built-ins", desc: "`global` required ONLY to rebind module-level variables", icon: "🌍", highlight: true }
    ]
  },
  "py-exp-6": {
    title: "Short-Circuit Value Semantics & Falsy Zero Trap",
    subtitle: "Evaluating `a or b` without clobbering valid `0` or `''`",
    steps: [
      { step: 1, title: "Evaluate Operand Truthiness (`__bool__` / `__len__`)", desc: "`0`, `''`, `[]`, `None`, `False` all test Falsy", icon: "🔎" },
      { step: 2, title: "Guard Intentional Falsy Inputs Explicitly", desc: "Use `default if val is None else val` instead of `val or default`!", icon: "🛡️", highlight: true }
    ]
  },
  "py-exp-7": {
    title: "Argument Packing/Unpacking (`*args`, `**kwargs`) & Matrix Aliasing Guard",
    subtitle: "Unzipping iterables and dicts safely at function calls",
    steps: [
      { step: 1, title: "Positional (`*args` -> tuple) & Keyword (`**kwargs` -> dict)", desc: "Order: `(pos_only, /, normal, *args, kw_only, **kwargs)`", icon: "📦" },
      { step: 2, title: "Safe Dict Merge (`d1 | d2`) & Grid Comprehension", desc: "`[[0]*cols for _ in range(rows)]` prevents row aliasing!", icon: "✅", highlight: true }
    ]
  },
  "py-dec-1": {
    title: "Python Decorator Wrapping & Call Execution Order",
    subtitle: "How `@decorator` transforms functions at import time cleanly with `@functools.wraps`",
    steps: [
      { step: 1, title: "Definition Time (`fn = decorator(fn)`)", desc: "Bottom-up wrapping replaces `fn` binding with `wrapper`; `@wraps` preserves metadata", icon: "🎁" },
      { step: 2, title: "Runtime Call (`wrapper(*args, **kwargs)`)", desc: "Runs pre-hook (timer/auth) -> invokes original `fn` -> runs post-hook", icon: "⚡", highlight: true }
    ]
  },
  "py-phase2-3": {
    title: "3-Level Parameterized Decorator Factory (`@retry(times=3)`)",
    subtitle: "Passing arguments to decorators via outer configuration closure",
    steps: [
      { step: 1, title: "Level 1: `retry(times=3)` Returns `decorator`", desc: "Captures config `times` cleanly in closure cell", icon: "⚙️" },
      { step: 2, title: "Level 2: `decorator(fn)` Returns `@wraps(fn) wrapper`", desc: "Wraps target function preserving signature", icon: "🎁" },
      { step: 3, title: "Level 3: `wrapper(*args, **kwargs)` Executes Retry Loop", desc: "Catches transient failures cleanly up to `times` attempts", icon: "🔁", highlight: true }
    ]
  },
  "py-exp-8": {
    title: "How Python `for x in obj` Executes the Iterator Protocol",
    subtitle: "`Iterable.__iter__()` -> `Iterator.__next__()` -> `StopIteration`",
    steps: [
      { step: 1, title: "`it = iter(obj)` Calls `obj.__iter__()`", desc: "Iterables (`list`, `range`) create fresh cursor; Iterators (`gen`) return `self`", icon: "🔖" },
      { step: 2, title: "Loop Calling `next(it)` (`__next__`)", desc: "Yields values lazily until `StopIteration` exits loop cleanly", icon: "🔁", highlight: true }
    ]
  },
  "py-gen-1": {
    title: "Generator Stack Frame Suspension (`O(1)` Memory Streaming)",
    subtitle: "Resuming paused local state per `next()` instead of building full lists",
    steps: [
      { step: 1, title: "Call `gen()` -> Returns Unstarted Generator Object", desc: "Zero work runs yet!", icon: "⏸️" },
      { step: 2, title: "`next()` Runs Until `yield` & Freezes Frame", desc: "Returns yielded item in `O(1)` RAM preserving exact instruction pointer & locals", icon: "⚡", highlight: true },
      { step: 3, title: "Resume From Paused Line Until `StopIteration`", desc: "Single-pass lazy streaming across GB-sized files", icon: "🌊" }
    ]
  },
  "py-phase2-4": {
    title: "Lazy Generator ETL Pipeline (`yield from` + `itertools`)",
    subtitle: "Chaining filters and `batched` chunks without RAM spikes",
    steps: [
      { step: 1, title: "Source File Stream -> `yield from` Delegation", desc: "Sub-generators pipe rows cleanly without inner `for` copy boilerplate", icon: "📥" },
      { step: 2, title: "Lazy Filter + `itertools.batched(stream, 500)`", desc: "Pulls ONLY 500 lines into RAM per DB bulk insert cleanly!", icon: "⚡", highlight: true }
    ]
  },
  "py-oop-1": {
    title: "Nominal (`ABC` Inheritance) vs Structural (`typing.Protocol` Duck Typing)",
    subtitle: "Choosing flexible static contracts without rigid subclass coupling",
    steps: [
      { step: 1, title: "Define Method Contract (`def save(self, x) -> None`)", desc: "Specify required behavior cleanly", icon: "📐" }
    ],
    branches: {
      condition: "Contract Enforcement Style",
      options: [
        { label: "ABC (`extends BaseRepo`)", color: "blue", steps: [{ step: "ABC", title: "Nominal Runtime Check", desc: "Forces explicit inheritance + enforces `@abstractmethod` at instantiation", icon: "🏛️" }] },
        { label: "typing.Protocol", color: "green", steps: [{ step: "PROTO", title: "Structural Static Check", desc: "Any matching class satisfies `mypy` with ZERO inheritance coupling!", icon: "🦆" }] }
      ]
    }
  },
  "py-exp-9": {
    title: "Two-Phase Python Object Instantiation (`__new__` -> `__init__`)",
    subtitle: "How allocation (`cls`) precedes initialization (`self`)",
    steps: [
      { step: 1, title: "1. `__new__(cls, *args)` Allocates Instance", desc: "Must return the new object instance (needed for immutable subclasses!)", icon: "🧱", highlight: true },
      { step: 2, title: "2. `__init__(self, *args)` Populates State", desc: "Runs only if `__new__` returned an instance of `cls`; returns `None`", icon: "🎨" }
    ]
  },
  "py-exp-10": {
    title: "C3 Linearization MRO Diamond Dispatch (`D(B, C)` -> `A` Runs Once)",
    subtitle: "Why `super()` follows `self.__class__.__mro__`, not static parent",
    steps: [
      { step: 1, title: "D.greet() -> B.greet()", desc: "First class in MRO `[D, B, C, A, object]` executes", icon: "1️⃣" },
      { step: 2, title: "B calls `super().greet()` -> Runs C.greet()!", desc: "MRO routes `B`'s `super()` cleanly to sibling `C` BEFORE `A`", icon: "2️⃣", highlight: true },
      { step: 3, title: "C calls `super().greet()` -> Runs A.greet() ONCE", desc: "Guarantees diamond base initializer executes strictly once", icon: "✅" }
    ]
  },
  "py-exp-11": {
    title: "4-Clause Exception Control Flow (`try / except / else / finally`)",
    subtitle: "Separating error capture cleanly from post-success logic & deterministic cleanup",
    steps: [
      { step: 1, title: "`try:` Fragile Operation (Minimal Lines)", desc: "Runs protected call cleanly", icon: "🛡️" }
    ],
    branches: {
      condition: "Did `try:` raise an Exception?",
      options: [
        { label: "Yes (Matched `except E as e:`)", color: "red", steps: [{ step: "CATCH", title: "Handle or `raise NewErr from e`", desc: "Preserves `__cause__` chain; `else` skipped", icon: "🚨" }] },
        { label: "No Exception Raised", color: "green", steps: [{ step: "ELSE", title: "`else:` Runs Safely", desc: "Processes result without catching wrong errors", icon: "✅" }] }
      ]
    }
  },
  "py-context-mgr-1": {
    title: "Python Context Manager Protocol (`__enter__` -> Body -> `__exit__`)",
    subtitle: "Guaranteeing cleanup across exceptions and async resources",
    steps: [
      { step: 1, title: "`__enter__()` Acquires Lock / Connection / File", desc: "Binds `as var` resource", icon: "🔌" },
      { step: 2, title: "Execute `with` Body", desc: "Runs business code (success or raises exception)", icon: "⚙️" },
      { step: 3, title: "`__exit__(exc_type, exc_val, tb)` ALWAYS Runs", desc: "Releases resource cleanly; returns `True` ONLY to intentionally suppress exception", icon: "🧹", highlight: true }
    ]
  },
  "py-phase2-7": {
    title: "AsyncIO Event Loop vs Blocking Sync Call Freeze",
    subtitle: "Why `TaskGroup` + `await` + `asyncio.to_thread()` keep FastAPI/Orchestrators responsive",
    steps: [
      { step: 1, title: "Single-Thread Event Loop (`epoll`/`uvloop`)", desc: "Multiplexes thousands of `await` I/O coroutines cleanly", icon: "⚡" }
    ],
    branches: {
      condition: "I/O Type Invoked Inside `async def`",
      options: [
        { label: "`await httpx` / `asyncio.to_thread`", color: "green", steps: [{ step: "YIELD", title: "Event Loop Serves Other Tasks", desc: "Suspends cleanly until kernel notifies readiness; `TaskGroup` cancels siblings on error", icon: "✅" }] },
        { label: "Direct `requests.get()` / `time.sleep()`", color: "red", steps: [{ step: "FREEZE", title: "Stalls ENTIRE Event Loop!", desc: "100% of concurrent requests halt until sync call returns!", icon: "🛑" }] }
      ]
    }
  },
  "py-phase2-8": {
    title: "Modern Python Quality Pipeline (`uv` + `ruff` + `mypy Protocol` + `pytest`)",
    subtitle: "Fast static duck typing + fixture teardown isolation",
    steps: [
      { step: 1, title: "`uv sync` Deterministic Lockfile + `ruff check`", desc: "Rust-speed reproducible envs & lint checks", icon: "📦" },
      { step: 2, title: "`mypy` / `pyright` Structural `Protocol` Check", desc: "Verifies implementations statically without ABC coupling", icon: "📐", highlight: true },
      { step: 3, title: "`pytest` Yield Fixtures + `monkeypatch`", desc: "Runs parametrized tests with guaranteed teardown isolation", icon: "🧪" }
    ]
  },
  "py-exp-13": {
    title: "O(1) Thread-Safe LRU Cache (`OrderedDict` + `threading.Lock`)",
    subtitle: "Doubly-linked order tracking paired with atomic lock guard",
    steps: [
      { step: 1, title: "Acquire `threading.Lock()`", desc: "Protects compound check-move-evict sequence across threads", icon: "🔒" },
      { step: 2, title: "`get`: `move_to_end(key)` -> O(1) Promote", desc: "Moves accessed key to Most-Recently-Used tail", icon: "⚡", highlight: true },
      { step: 3, title: "`put` Over Capacity -> `popitem(last=False)`", desc: "Evicts Least-Recently-Used head entry in O(1)", icon: "🧹" }
    ]
  }
};
