import { Question } from "@/types";

export const pythonExpandedPart2A: Question[] = [
  {
    id: "py-exp-1",
    question: "How does Python's `dict` work internally (Compact Open-Addressing Hash Table), and why did dicts become **ordered in Python 3.7+**?",
    difficulty: "Medium",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "Before Python 3.6, `dict` used a single sparse hash array wasting ~66% space on empty slots and scrambling order. Modern CPython `dict` uses **two arrays**: a compact sparse **`dk_indices`** table holding tiny 1/2/4-byte slot offsets, and a dense **`dk_entries`** array storing `(hash, key*, value*)` contiguously in **insertion order**. This saves ~20–25% RAM, preserves O(1) average lookup/insert, and makes insertion order deterministic by specification since Python 3.7.",
      whyItExists:
        "Explains why `dict` requires hashable immutable keys (`__hash__` + `__eq__`), why iteration order matches insertion, and why resizing triggers once `> 2/3` capacity fills.",
      whatItIs:
        "CPython two-tier compact open-addressing hash table (`dk_indices` + `dk_entries`) with pseudo-random collision probing.",
      mentalModel:
        "Old `dict` scattered people across empty stadium seats (`unordered, huge waste`). Modern `dict` seats everyone cleanly side-by-side in Row A (`dk_entries`, insertion order!) while keeping a tiny ticket stub index (`dk_indices`) pointing to seat numbers!",
      codeDemo: {
        language: "python",
        code: `import sys
d = {}
for i in range(5):
    d[f"k{i}"] = i
    print(i, sys.getsizeof(d))

del d["k2"]
d["k5"] = 5
print(list(d.keys()))  # ['k0', 'k1', 'k3', 'k4', 'k5']`,
        explanation:
          "Overwriting an *existing* key (`d['k1'] = 99`) preserves its original position in `dk_entries`; deleting (`del d['k1']`) then re-inserting moves it to the end."
      },
      tradeoffs:
        "Worst-case hash collisions still degrade linearly (`O(N)`), though Python randomizes string hashing per process (`PYTHONHASHSEED`) since 3.3 to prevent HashDoS attacks.",
      usedInProduction:
        "Every Python object's instance attribute dictionary (`obj.__dict__`, often sharing key arrays via Key-Sharing Dicts PEP 412!), JSON deserialization, and FastAPI/Django configs.",
      importantTakeaways: [
        "`dict` preserves **insertion order** strictly since **Python 3.7**.",
        "Only **hashable** objects (`str`, `int`, `tuple` of immutables, frozen dataclasses) can serve as `dict` keys or `set` elements."
      ],
      followUpQuestions: [
        {
          question: "What are PEP 412 Key-Sharing Dictionaries inside Python classes?",
          answer: "When `class Point` sets `self.x`, `self.y` identically on 10,000 instances, all 10,000 `obj.__dict__` objects share ONE read-only `dk_keys` layout array while storing only per-instance values!"
        },
        {
          question: "How does `OrderedDict` still differ from built-in `dict` in Python 3.12+?",
          answer: "`OrderedDict` supports `move_to_end(key, last=False)` (`O(1)` LRU cache!), `popitem(last=False)` FIFO pops, and **order-sensitive equality** (`OrderedDict(a=1,b=2) != OrderedDict(b=2,a=1)`)."
        }
      ],
      relatedTopics: [
        { title: "Lists, Tuples, Sets & Dicts Complexity", id: "py-basic-2" },
        { title: "Implement LRU Cache in Python", id: "py-exp-13" }
      ]
    }
  },
  {
    id: "py-exp-2",
    question: "Explain Python **Strings**, Immutability, **`join()` vs `+=` Concatenation Complexity**, and Modern **f-Strings (`=` debugging)**.",
    difficulty: "Easy",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Code-Based",
    answer: {
      quickAnswer:
        "Python `str` is an immutable sequence of Unicode code points (PEP 393 stores 1-byte Latin-1, 2-byte UCS-2, or 4-byte UCS-4 compactly per string!). Always concatenate loops using **`''.join(parts)`** (`O(N)` single allocation) rather than naive `s += part` across large loops (risks `O(N^2)` copying). Use **f-strings (`f\"{val=}\"`)** cleanly—they compile to fast bytecode.",
      whyItExists:
        "Tests algorithmic awareness of string loops + PEP 393 Unicode internals + modern Python 3.8/3.12 f-string capabilities.",
      whatItIs:
        "Compact Unicode string storage (`PEP 393`), linear-time `''.join()`, and f-string formatting best practices.",
      mentalModel:
        "`s += chunk` builds a brick wall one copied layer at a time (`O(N^2)` if shared); `''.join(chunks)` measures all chunks FIRST (`sum(len)`), allocates 1 exact wall, and copies once (`O(N)`).",
      codeDemo: {
        language: "python",
        code: `chunks = [f"item-{i}" for i in range(10_000)]
payload = ",".join(chunks)

user, latency_ms = "alice", 42.3456
print(f"{user=} | {latency_ms=:.2f}")  # "user='alice' | latency_ms=42.35"`,
        explanation:
          "Use lazy `%s` placeholders inside `logging.debug('Val: %s', val)` instead of eager f-strings so disabled debug logs zero allocation!"
      },
      tradeoffs:
        "Never use Python f-strings directly in logging hot paths (`logger.debug(f'...')`) if `DEBUG` level is disabled—Python evaluates the f-string eagerly BEFORE checking log level!",
      usedInProduction:
        "Template renderers, CSV/JSON builders (`io.StringIO` or `''.join`), and high-volume API structured logs.",
      importantTakeaways: [
        "Use `''.join(iterable)` for assembling many strings; reserve `+=` for 2–3 tiny strings.",
        "Use lazy `%s` formatting inside `logging.debug(...)` rather than eager f-strings!"
      ],
      followUpQuestions: [
        {
          question: "Difference between `str` and `bytes` in Python 3?",
          answer: "`str` holds abstract immutable Unicode text; `bytes` holds raw 8-bit octets. Convert cleanly via `.encode('utf-8')` and `.decode('utf-8')` at I/O boundaries."
        },
        {
          question: "Why does `''.join(list_comp)` run faster than `''.join(gen_expr)` inside CPython?",
          answer: "`str.join()` performs TWO passes (measuring total length then copying); passing a concrete `list` avoids converting generators to temporary lists internally."
        }
      ],
      relatedTopics: [
        { title: "is vs == & String Interning", id: "py-phase2-1" },
        { title: "File I/O & UTF-8 Encodings", id: "py-exp-11" }
      ]
    }
  },
  {
    id: "py-exp-3",
    question: "Master **List Slicing (`[start:stop:step]`)**, Copy Idioms, and **`collections` (`deque`, `Counter`, `defaultdict`)**.",
    difficulty: "Easy",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Code-Based",
    answer: {
      quickAnswer:
        "Slicing `seq[start:stop:step]` returns a **new shallow copy** (`a[::-1]` reverses, `a[:]` clones list—unlike NumPy views!). Never use `list.pop(0)` as a FIFO queue (`O(N)` shift!)—use **`collections.deque`** (`O(1)` both `append`/`popleft`!). Use **`Counter`** for O(N) frequency maps and **`defaultdict(list)`** for clean grouped accumulation.",
      whyItExists:
        "Everyday algorithmic Python interviews catch `list.pop(0)` (`O(N)` -> `O(N^2)` BFS!) instead of `deque.popleft()` (`O(1)`).",
      whatItIs:
        "Python sequence slice semantics vs `collections` high-performance standard containers.",
      mentalModel:
        "`list.pop(0)` forces everyone standing in line to step forward (`O(N)`). `deque` puts a sliding door at BOTH ends (`O(1)`).",
      codeDemo: {
        language: "python",
        code: `from collections import deque, Counter, defaultdict

q = deque([1, 2, 3], maxlen=100)
q.appendleft(0)
first = q.popleft()  # O(1)!

top2 = Counter(["api", "db", "api", "cache", "db", "api"]).most_common(2)

groups: defaultdict[str, list[int]] = defaultdict(list)
groups["eng"].append(101)`,
        explanation:
          "`deque(maxlen=N)` creates a built-in O(1) sliding ring buffer discarding old items automatically."
      },
      tradeoffs:
        "`defaultdict` creates an empty value on plain read lookups (`d['missing']` inserts `[]` even if you only meant to check existence!)—switch back to plain `dict` or check `key in d` first.",
      usedInProduction:
        "Sliding-window logs (`deque(maxlen=...)`), BFS/topological graphs, NLP word counts (`Counter`), and graph adjacency lists.",
      importantTakeaways: [
        "Python `list` slicing (`b = a[:]`) creates a **shallow copy**, NOT a NumPy view!",
        "Always use `collections.deque.popleft()` for FIFO queues (`O(1)` vs `list.pop(0)` `O(N)`)."
      ],
      followUpQuestions: [
        {
          question: "How does `a[10:20]` behave when `len(a) == 3` vs `a[10]`?",
          answer: "Direct indexing `a[10]` raises `IndexError`, whereas slicing `a[10:20]` gracefully clamps bounds and returns `[]` cleanly!"
        },
        {
          question: "What does `b = a; b[:] = [9, 9]` do compared to `b = [9, 9]`?",
          answer: "`b[:] = ...` (slice assignment) **mutates the original list in-place** (`a` sees `[9, 9]`), whereas `b = [9, 9]` rebinds only `b`."
        }
      ],
      relatedTopics: [
        { title: "Shallow vs Deep Copy", id: "py-mutability-copy" },
        { title: "Pythonic Idioms & heapq/bisect", id: "py-exp-13" }
      ]
    }
  },
  {
    id: "py-exp-4",
    question: "Is Python **Pass-by-Value or Pass-by-Reference**? Explain **Call-by-Object-Reference (Call by Sharing)** cleanly.",
    difficulty: "Easy",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "Python is strictly **Call-by-Object-Reference** (**Call by Sharing**): every argument passes a **reference to the same Heap `PyObject`**. **Mutating** a mutable argument in-place (`lst.append(9)`) IS visible to the caller, whereas **rebinding** the parameter variable (`lst = [1, 2]`, `x += 1` on immutable `int`) binds ONLY the local name to a new object—leaving the caller untouched!",
      whyItExists:
        "Explains why `x += 1` leaves caller ints unchanged while `lst += [4]` (`__iadd__` in-place extend!) mutates the caller's list!",
      whatItIs:
        "CPython name-to-object binding semantics across mutable vs immutable arguments and augmented assignments (`+=`).",
      mentalModel:
        "Caller clips tag `'house'` onto House #42. Function receives a second tag `'param'` on House #42: painting inside (`param.append('sofa')`) affects Caller; moving `'param'` tag onto House #99 (`param = []`) leaves Caller's house completely unchanged!",
      codeDemo: {
        language: "python",
        code: `def mutate_vs_rebind(items: list[int], count: int) -> None:
    items.append(99)     # Mutates shared Heap list -> caller SEES 99!
    items = [0, 0]       # Rebinds local 'items' ONLY -> caller unchanged!
    count += 1           # int is immutable -> caller unchanged!

data = [1, 2]
num = 10
mutate_vs_rebind(data, num)
print(data, num)         # [1, 2, 99]  10`,
        explanation:
          "Classic riddle: `t = ([1],); t[0] += [2]` throws `TypeError` AND STILL mutates `t[0]` to `[1, 2]` because `list.__iadd__` runs in-place before tuple item assignment fails!"
      },
      tradeoffs:
        "Mutating passed-in lists/dicts silently causes subtle side-effect bugs—return new values explicitly (`sorted(xs)`) or follow Python's `list.sort()` returning `None` convention.",
      usedInProduction:
        "Python standard APIs return `None` from in-place mutators (`list.sort()`, `random.shuffle()`) so callers never confuse in-place mutation with returning copies.",
      importantTakeaways: [
        "Python passes **object references by value** (**Call by Sharing**).",
        "Mutating in-place (`append`, `[]=`, `+=` on list) affects caller; rebinding (`=`) or `+=` on immutables never affects caller."
      ],
      followUpQuestions: [
        {
          question: "Why does `xs.sort()` return `None` while `sorted(xs)` returns a new list?",
          answer: "Intentional Python safety design so callers cannot confuse an in-place list mutation with creating a new sorted copy."
        },
        {
          question: "Difference between `xs = xs + [4]` and `xs += [4]` when `xs` has an alias `ys = xs`?",
          answer: "`xs + [4]` allocates a new list leaving `ys` unchanged; `xs += [4]` calls `extend` in-place so `ys` ALSO sees `4`!"
        }
      ],
      relatedTopics: [
        { title: "Shallow vs Deep Copy", id: "py-mutability-copy" },
        { title: "Mutable Default Argument Trap", id: "py-phase2-2" }
      ]
    }
  },
  {
    id: "py-exp-5",
    question: "Explain **LEGB Scope Resolution**, **`global` vs `nonlocal`**, and **Closures (`__closure__` cell objects)**.",
    difficulty: "Medium",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "Python resolves bare variable names along **LEGB**: **Local** -> **Enclosing** -> **Global** -> **Built-in**. Reading outer variables needs nothing; **rebinding** them creates a brand-new Local unless declared **`nonlocal x`** (targets Enclosing closure) or **`global x`** (targets module scope). Closures retain Enclosing cell variables alive in **`fn.__closure__`** even after the outer factory finishes returning!",
      whyItExists:
        "Explains why `len = 5` shadows Built-in `len()` silently and why `count += 1` inside a nested function raises `UnboundLocalError` without `nonlocal`.",
      whatItIs:
        "Static compile-time variable classification paired with dynamic LEGB lookup.",
      mentalModel:
        "Searching for a key checks your pocket (`Local`), outer backpack (`Enclosing`), hotel desk (`Global`), and city library (`Built-in`).",
      codeDemo: {
        language: "python",
        code: `x = "Global"

def outer():
    x = "Enclosing"
    def inner():
        nonlocal x
        x = "Mutated Enclosing!"
    inner()
    return x

print(outer(), "| global still:", x)`,
        explanation:
          "List comprehensions (`[i for i in range(5)]`) isolate loop variable `i` cleanly inside their own scope since Python 3, whereas classic `for i in range(5):` leaks `i` into the surrounding scope."
      },
      tradeoffs:
        "Avoid mutating module `global` state across threads/tests; encapsulate stateful counters cleanly inside a class or `nonlocal` closure.",
      usedInProduction:
        "Middleware factories, parameterized decorators, and Pytest fixture factories rely on clean Enclosing cell closures.",
      importantTakeaways: [
        "Order: **L -> E -> G -> B**. Never shadow built-ins (`list`, `id`, `dict`).",
        "`nonlocal` edits Enclosing function scope; `global` targets module scope."
      ],
      followUpQuestions: [
        {
          question: "Does reading an outer list and calling `outer_list.append(1)` require `nonlocal`?",
          answer: "**No!** `nonlocal` is ONLY required when **rebinding (`=`)** the variable name."
        },
        {
          question: "How can you inspect variables captured inside a closure at runtime?",
          answer: "Check `fn.__code__.co_freevars` and `[c.cell_contents for c in fn.__closure__]`!"
        }
      ],
      relatedTopics: [
        { title: "Mutable Default & Late-Binding Traps", id: "py-phase2-2" },
        { title: "Decorators & @functools.wraps", id: "py-dec-1" }
      ]
    }
  },
  {
    id: "py-exp-6",
    question: "Explain **Truthiness (`__bool__` vs `__len__`)**, **Short-Circuit Operators (`and` / `or`)**, and the **Walrus Operator (`:=`)**.",
    difficulty: "Easy",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Code-Based",
    answer: {
      quickAnswer:
        "Python treats `False`, `None`, `0`/`0.0`, and empty containers (`''`, `[]`, `{}`, `set()`, `()`) as **Falsy**. **`and` / `or` return the ACTUAL operand** where short-circuiting stopped (`0 or 42` -> `42`). The **Walrus Operator (`:=`)** (Python 3.8+) assigns AND returns an expression inline (`while chunk := f.read(8192):`).",
      whyItExists:
        "Avoids the classic bug `timeout = cfg_timeout or 30` overwriting valid `0` with `30` (check `is None` explicitly!).",
      whatItIs:
        "Python boolean protocol (`__bool__`/`__len__`), value-returning logical operators, and assignment expressions (`:=`).",
      mentalModel:
        "`or` returns the FIRST truthy value, `and` returns the FIRST falsy value (or last value if all truthy)—so check `if val is None:` whenever `0`, `''`, or `False` is valid input!",
      codeDemo: {
        language: "python",
        code: `user_retries = 0
bad = user_retries or 3                            # BUG: 3!
good = 3 if user_retries is None else user_retries # 0!

results = [clean for raw in ["  hi ", "", " ok "] if (clean := raw.strip())]`,
        explanation:
          "Note `if items:` is cleaner and faster than `if len(items) > 0:`, EXCEPT for NumPy arrays (`items.size > 0`)."
      },
      tradeoffs:
        "Keep `:=` strictly to simple `if (m := pattern.match(s)):` or `while chunk := ...` loops rather than cryptic nested expressions.",
      usedInProduction:
        "Chunked file/network streaming loops, regex parsing, and deduplicated filter comprehensions.",
      importantTakeaways: [
        "NEVER use `x or default` when `0`, `0.0`, `''`, or `False` are valid—check `if x is None:`!",
        "`bool(obj)` checks `__bool__()`, then `__len__() != 0`, else returns `True`."
      ],
      followUpQuestions: [
        {
          question: "Why does `1 == True` return `True` in Python while `1 is True` is `False`?",
          answer: "`bool` inherits `int` (`isinstance(True, int)` is `True`), meaning `{1: 'a', True: 'b'}` collides into 1 dict key `{1: 'b'}`!"
        },
        {
          question: "What do `all([])` and `any([])` return?",
          answer: "`all([])` returns **`True`** (vacuous truth), while `any([])` returns **`False`**."
        }
      ],
      relatedTopics: [
        { title: "is vs == & Identity", id: "py-phase2-1" },
        { title: "Generators & Lazy Pipelines", id: "py-phase2-4" }
      ]
    }
  },
  {
    id: "py-exp-7",
    question: "Explain **`*args`, `**kwargs`, Unpacking Operators (`*`, `**`)**, and **Comprehensions (`List`, `Dict`, `Set`)** vs `map`/`filter`.",
    difficulty: "Easy",
    frequency: 5,
    lastVerified: "2026-12-07",
    questionType: "Code-Based",
    answer: {
      quickAnswer:
        "`*args` collects extra positional args into a `tuple`; `**kwargs` collects extra keyword args into a `dict`; call-site `*seq`/`**mapping` unpacks containers cleanly. Extended unpacking (`head, *mid, tail = xs`) and dict merges (`d1 | d2` in Python 3.9+) keep data handling readable. Prefer **Comprehensions** over `map(lambda ...)`/`filter(lambda ...)`.",
      whyItExists:
        "Interviewers check Pythonic comprehension mastery (`[f(x) for x in xs if cond]`) and spot matrix-aliasing traps (`[[0]*3]*3`).",
      whatItIs:
        "Argument packing/unpacking mechanics, extended destructuring, and comprehension syntax.",
      mentalModel:
        "`*` unzips a list/tuple into positional values; `**` unzips a dict into `key=value` keyword arguments.",
      codeDemo: {
        language: "python",
        code: `head, *body, tail = [10, 20, 30, 40, 50]
defaults = {"timeout": 5, "retries": 2}
effective = defaults | {"timeout": 10}   # {'timeout': 10, 'retries': 2}

matrix = [[1, 2], [3, 4]]
flat = [val for row in matrix for val in row]`,
        explanation:
          "Nested comprehension loop order matches left-to-right standard `for` nesting cleanly."
      },
      tradeoffs:
        "Keep comprehensions to 1–2 `for` clauses; use generator expressions `(x for ...)` instead of `[x for ...]` when passing to `sum`/`any`/`all` on large inputs.",
      usedInProduction:
        "API wrapper forwarding (`*args, **kwargs`), config merging (`base | env`), and ETL data normalization.",
      importantTakeaways: [
        "`{x for x in xs}` creates a **Set**, while `{}` is an **empty Dict** (`set()` for empty set).",
        "Always allocate 2D grids via `[[0] * cols for _ in range(rows)]`—never `[[0] * cols] * rows`!"
      ],
      followUpQuestions: [
        {
          question: "When does `map(str.upper, words)` run faster than `[w.upper() for w in words]`?",
          answer: "When passing a C built-in WITHOUT a Python `lambda` (`map(int, strs)`), avoiding per-item Python call overhead!"
        },
        {
          question: "Why does `[[0] * 3] * 3` corrupt grids on edit?",
          answer: "Outer `* 3` copies 3 references to the SAME inner list object so mutating `grid[0][0]` mutates all rows!"
        }
      ],
      relatedTopics: [
        { title: "Positional/Keyword-Only (/ and *) & Decorators", id: "py-phase2-3" },
        { title: "Generators vs List Comprehensions", id: "py-gen-1" }
      ]
    }
  },
  {
    id: "py-exp-8",
    question: "Explain **Iterables vs Iterators (`__iter__`, `__next__`, `StopIteration`)** and how Python's `for` loop works under the hood.",
    difficulty: "Easy",
    frequency: 4,
    lastVerified: "2026-12-07",
    questionType: "Internal Working",
    answer: {
      quickAnswer:
        "An **Iterable** implements `__iter__()` returning a **fresh Iterator** (`list`, `str`, `dict`, `range`—reusable!). An **Iterator** implements BOTH `__iter__()` (returning `self`) and **`__next__()`** raising **`StopIteration`** once exhausted (single-pass!). Python's `for` loop calls `it = iter(obj)` then `next(it)` until `StopIteration`.",
      whyItExists:
        "Explains why iterating an open file handle or generator twice yields 0 elements on the second pass.",
      whatItIs:
        "Two-method Python iteration protocol separating reusable containers from single-pass cursors.",
      mentalModel:
        "`Iterable` is a book; `iter(book)` creates a fresh bookmark (`Iterator`). A generator IS its own single bookmark!",
      codeDemo: {
        language: "python",
        code: `class Countdown:
    def __init__(self, start: int):
        self.curr = start
    def __iter__(self):
        return self
    def __next__(self) -> int:
        if self.curr <= 0:
            raise StopIteration
        val = self.curr
        self.curr -= 1
        return val`,
        explanation:
          "Make reusable custom collections return a *new* iterator object from `__iter__()` rather than making the container itself hold mutable cursor state."
      },
      tradeoffs:
        "Returning `self` from `__iter__()` locks an object to 1 traversal; returning a fresh generator from `__iter__()` supports nested loops safely.",
      usedInProduction:
        "Database server-side cursors, `open()` file line streaming, and PyTorch `IterableDataset`.",
      importantTakeaways: [
        "Every Iterator is an Iterable (`iter(it) is it`); Iterables like `list`/`range` produce fresh Iterators per loop.",
        "`999_999 in range(10**9)` runs in **`O(1)`** arithmetic time!"
      ],
      followUpQuestions: [
        {
          question: "How does `next(it, default_val)` avoid `try/except StopIteration`?",
          answer: "`next(gen, None)` returns `None` cleanly if exhausted—ideal for finding first match (`next((x for x in xs if cond(x)), None)`)."
        },
        {
          question: "What does `iter(callable, sentinel)` do?",
          answer: "Repeatedly calls zero-arg `callable()` until it returns `sentinel` (`iter(lambda: f.read(4096), b'')`)."
        }
      ],
      relatedTopics: [
        { title: "Generators, yield from & itertools", id: "py-phase2-4" },
        { title: "Iterator Pattern in LLD", id: "sd-lld-pat-2" }
      ]
    }
  }
];
