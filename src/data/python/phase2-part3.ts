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
        "Modern CPython `dict` uses two arrays: a compact sparse index table (`dk_indices`) of 1/2/4-byte offsets, and a dense array (`dk_entries`) storing `[hash, key, value]` in insertion order. This cuts memory by ~20–25% over older sparse tables while keeping `O(1)` lookups and guaranteed order since Python 3.7.",
      whyItExists:
        "Without knowing how `dict` hashes keys and tracks insertion order, developers accidentally mutate keys after insertion, insert unhashable objects, or misunderstand why deleting and re-inserting a key moves it to the end while updating an existing key keeps its spot.",
      whatItIs:
        "How CPython's compact open-addressed dictionary works step by step:\n\n" +
        "1. **Old vs Modern Layout:** Before Python 3.6, `dict` used a single sparse table of 24-byte entries, wasting ~66% of slots on empty holes and scrambling key order.\n" +
        "2. **Two-Array Compact Layout:** `dk_indices` is a compact sparse array storing small integer offsets (1 byte when `< 128` entries) that point into `dk_entries`, a dense array appended sequentially in insertion order.\n" +
        "3. **Insertion, Update & Deletion:** Inserting a new key appends to `dk_entries` (`O(1)`). Overwriting an existing key updates its value in place (keeping its position). Deleting a key writes a dummy tombstone in `dk_indices`; re-inserting that key later appends it to the end.\n" +
        "4. **Collision Probing & Resizing:** On hash collisions, CPython probes alternate slots pseudo-randomly and resizes once the table exceeds ~2/3 load factor.\n\n" +
        "**Concrete Trace (`del` + Re-insert):**\n" +
        "• Start with `{'k0': 0, 'k1': 1, 'k2': 2}` -> `dk_entries` holds `[k0, k1, k2]`.\n" +
        "• `del d['k2']` marks `'k2'` as deleted; `d['k1'] = 99` keeps `'k1'` at index 1; `d['k5'] = 5` appends `'k5'` at the end.",
      mentalModel:
        "Older `dict` scattered people randomly across empty stadium seats—wasting space and losing order. Modern `dict` seats everyone side-by-side in Row A (`dk_entries`) in arrival order while keeping a tiny numbered index card (`dk_indices`) pointing to each seat.",
      internalWorking:
        "1. `lookup(key)`: Compute `h = hash(key)`, probe `dk_indices[slot]` -> fetch `entry = dk_entries[idx]` -> verify `entry.hash == h` and (`entry.key is key` or `entry.key == key`).\n" +
        "2. **PEP 412 Key-Sharing:** For class instances that set the same attributes (`self.x, self.y`), all `obj.__dict__` dictionaries share one read-only `dk_keys` table while storing only per-instance values.",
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
          "Updating an existing key keeps its original slot in `dk_entries`; deleting and re-inserting moves it to the end."
      },
      tradeoffs:
        "• **Advantage:** `O(1)` average lookup/insert, ~25% lower RAM than older dicts, and deterministic insertion order.\n" +
        "• **Limitation:** Hash collisions still degrade to `O(N)` worst case, though `PYTHONHASHSEED` randomization (since Python 3.3) prevents HashDoS attacks.",
      usedInProduction:
        "Instance attribute storage (`obj.__dict__` with PEP 412 key sharing), JSON payloads, FastAPI routing tables, and caching layers.",
      importantTakeaways: [
        "`dict` guarantees insertion order by language spec since Python 3.7.",
        "Dict keys must be hashable and immutable (`str`, `int`, tuples of immutables, frozen dataclasses).",
        "Resizing triggers automatically around 2/3 capacity to keep open-addressing probe chains short."
      ],
      followUpQuestions: [
        {
          question: "What are PEP 412 Key-Sharing Dictionaries inside Python classes?",
          answer: "When `class Point` sets `self.x` and `self.y` consistently across 10,000 instances, all 10,000 `obj.__dict__` objects share one read-only `dk_keys` layout while storing only their own values array."
        },
        {
          question: "How does `OrderedDict` still differ from built-in `dict` in Python 3.12+?",
          answer: "`OrderedDict` provides `move_to_end(key, last=False)` and `popitem(last=False)` in `O(1)` (ideal for LRU caches), plus order-sensitive equality (`OrderedDict(a=1, b=2) != OrderedDict(b=2, a=1)`)."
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
        "Python `str` is an immutable sequence of Unicode characters stored compactly via PEP 393 (1, 2, or 4 bytes per character). Always join many strings with `''.join(parts)` (`O(N)`) instead of repeated `+=` in loops (`O(N^2)`), and use f-strings (`f'{val=}'`) for clean formatting.",
      whyItExists:
        "Building large CSVs, HTML, or LLM prompts with `s += chunk` inside a loop forces repeated buffer copies when strings are shared, turning a linear job into `O(N^2)` lag. Using eager f-strings inside disabled `logger.debug()` calls also wastes CPU formatting unused strings.",
      whatItIs:
        "How Python strings manage memory and concatenation:\n\n" +
        "1. **Compact Unicode Storage (PEP 393):** Each `str` inspects its widest code point at creation and picks 1-byte Latin-1, 2-byte UCS-2, or 4-byte UCS-4 storage—avoiding 4-byte overhead for normal ASCII text.\n" +
        "2. **Why `''.join(chunks)` Beats `s += chunk`:** Because strings are immutable, `s += chunk` must allocate a brand-new string and copy all existing characters whenever `s` has other references. `''.join(chunks)` runs in `O(N)` by computing the exact final size first.\n" +
        "3. **Modern f-Strings (`=` Debugging):** `f'{user=} | {latency_ms=:.2f}'` compiles to fast bytecode and prints both the variable name and formatted value.\n\n" +
        "**Concrete Trace (`10,000` Chunks):**\n" +
        "• `','.join(chunks)` makes Pass 1 (sum lengths + max char width), allocates one exact buffer, and copies all 10,000 chunks once in Pass 2 (`O(N)`).",
      mentalModel:
        "`s += chunk` rebuilds a brick wall by tearing it down and copying every old brick onto a slightly larger base each time. `''.join(chunks)` measures all bricks upfront, pours one exact foundation, and lays every brick once.",
      codeDemo: {
        language: "python",
        code: `chunks = [f"item-{i}" for i in range(10_000)]
payload = ",".join(chunks)

user, latency_ms = "alice", 42.3456
print(f"{user=} | {latency_ms=:.2f}")  # "user='alice' | latency_ms=42.35"`,
        explanation:
          "In logging calls like `logging.debug('Val: %s', val)`, prefer lazy `%s` placeholders over f-strings so disabled debug logs skip string formatting completely."
      },
      tradeoffs:
        "• **Advantage:** Immutability lets strings be hashed safely as `dict` keys and shared across threads, while `''.join()` makes bulk assembly linear-time.\n" +
        "• **Limitation:** Eager f-strings in `logger.debug(f'...')` evaluate and allocate even when `DEBUG` logging is turned off.",
      usedInProduction:
        "CSV and JSON response builders (`io.StringIO` or `''.join`), SQL/prompt template renderers, and structured API logging.",
      importantTakeaways: [
        "Use `''.join(iterable)` when combining many strings; save `+=` for 2–3 tiny strings.",
        "Use lazy `%s` formatting inside `logging.debug(...)` instead of eager f-strings.",
        "Decode `bytes` to `str` at I/O boundaries with `.decode('utf-8')` and encode back with `.encode('utf-8')`."
      ],
      followUpQuestions: [
        {
          question: "Difference between `str` and `bytes` in Python 3?",
          answer: "`str` stores immutable Unicode text characters, whereas `bytes` stores raw 8-bit octets (`0..255`). Convert cleanly at I/O boundaries using `.encode('utf-8')` and `.decode('utf-8')`."
        },
        {
          question: "Why does `''.join(list_comp)` run faster than `''.join(gen_expr)` inside CPython?",
          answer: "`str.join()` makes two passes (measure total length, then copy). When given a generator expression, CPython first materializes a temporary list internally—so passing a list comprehension avoids that extra step."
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
        "Slicing `seq[start:stop:step]` creates a new shallow copy (unlike NumPy array views). For FIFO queues, use `collections.deque` (`O(1)` `popleft()`) instead of `list.pop(0)` (`O(N)`), and use `Counter` and `defaultdict` for clean counting and grouping.",
      whyItExists:
        "Using `list.pop(0)` inside a BFS traversal or job queue turns an `O(N)` loop into `O(N^2)` lag as every remaining element shifts left. Similarly, assuming a Python list slice is a view—or forgetting that `defaultdict` inserts keys on read—introduces subtle state bugs.",
      whatItIs:
        "Slicing behavior and high-performance `collections` containers:\n\n" +
        "1. **List Slicing (`[start:stop:step]`):** `a[:]` creates a new shallow list copy (`a[::-1]` returns a reversed copy) and clamps out-of-range bounds instead of raising `IndexError`.\n" +
        "2. **`collections.deque` (Double-Ended Queue):** Backed by a doubly-linked list of fixed blocks, giving `O(1)` `append`, `appendleft`, `pop`, and `popleft`. Passing `maxlen=N` turns it into an automatic ring buffer.\n" +
        "3. **`Counter` & `defaultdict`:** `Counter(items).most_common(k)` builds frequency maps cleanly, while `defaultdict(list)` initializes missing keys automatically when appending.\n\n" +
        "**Concrete Trace (`list.pop(0)` vs `deque.popleft()`):**\n" +
        "• On a 100,000-item queue, calling `list.pop(0)` shifts `99,999`, `99,998`, ... pointers—roughly 5 billion shifts (`O(N^2)`).\n" +
        "• `deque.popleft()` advances a front block pointer in `O(1)` every time (`O(N)` total).",
      mentalModel:
        "`list.pop(0)` forces everyone in a checkout line to take one step forward whenever the front person leaves (`O(N)`). `deque` puts a service window at both ends so front and back departures finish in one step (`O(1)`).",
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
          "`deque(maxlen=N)` acts as a fixed-size ring buffer that automatically discards the oldest item when full."
      },
      tradeoffs:
        "• **Advantage:** `deque`, `Counter`, and `defaultdict` replace verbose boilerplate with fast C-backed implementations.\n" +
        "• **Limitation:** `defaultdict` inserts an empty default (`[]`) even on plain reads like `d['missing']`—use `key in d` or `d.get(key)` when checking existence without mutating, and note `deque[i]` random access in the middle is `O(N)`.",
      usedInProduction:
        "Sliding-window rate limiters and log buffers (`deque(maxlen=...)`), BFS/topological schedulers, NLP token counting (`Counter`), and graph adjacency lists (`defaultdict(list)`).",
      importantTakeaways: [
        "Python list slicing (`b = a[:]`) creates a shallow copy, never a view.",
        "Always use `collections.deque.popleft()` for FIFO queues (`O(1)`) rather than `list.pop(0)` (`O(N)`).",
        "Be careful reading missing keys on a `defaultdict`—accessing `d[k]` inserts a new default entry."
      ],
      followUpQuestions: [
        {
          question: "How does `a[10:20]` behave when `len(a) == 3` vs `a[10]`?",
          answer: "Direct indexing `a[10]` raises `IndexError`, whereas slicing `a[10:20]` clamps out-of-range bounds gracefully and returns an empty list `[]`."
        },
        {
          question: "What does `b = a; b[:] = [9, 9]` do compared to `b = [9, 9]`?",
          answer: "Slice assignment `b[:] = [9, 9]` mutates the existing list in place (so `a` also becomes `[9, 9]`), whereas `b = [9, 9]` simply rebinds `b` to a new list without affecting `a`."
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
        "Python uses Call-by-Object-Reference (Call by Sharing): functions receive references to the caller's objects. Mutating a mutable object in place (`items.append(99)`) is visible to the caller, whereas rebinding the parameter (`items = [0, 0]`) or updating an immutable (`count += 1`) leaves the caller unchanged.",
      whyItExists:
        "Confusing in-place mutation with variable rebinding leads to accidental side effects where helper functions silently alter caller lists or dictionaries, or developers wonder why `x += 1` does not update a caller's integer while `lst += [4]` updates the caller's list.",
      whatItIs:
        "How Python binds names and passes arguments step by step:\n\n" +
        "1. **Shared Object References:** Passing `data` into `mutate_vs_rebind(items, count)` binds the local parameter `items` to the exact same `list` object on the heap (`id(items) == id(data)`).\n" +
        "2. **In-Place Mutation (`append`, `[]=`, `list.__iadd__`):** Calling `items.append(99)` modifies the underlying heap object itself, so `data` sees `99` after the function returns.\n" +
        "3. **Parameter Rebinding (`=`) & Immutables:** Executing `items = [0, 0]` only moves the local label `items` to a new list; `data` still points to `[1, 2, 99]`. Similarly, `count += 1` creates a new `int` (`11`) and rebinds local `count`, leaving `num` at `10`.\n\n" +
        "**Concrete Trace (`t = ([1],); t[0] += [2]`):**\n" +
        "• `list.__iadd__` mutates `t[0]` in place to `[1, 2]`, and then `t[0] = ...` tries to assign back to the immutable tuple—raising `TypeError` even though `t[0]` is now `[1, 2]`!",
      mentalModel:
        "The caller clips a nametag `data` onto House #42 and hands the function a second nametag `items` pointing to the same House #42. Painting inside (`items.append(99)`) changes the house `data` sees; moving `items` onto House #99 (`items = [0, 0]`) leaves House #42 untouched.",
      internalWorking:
        "1. Function calls push object pointers (`PyObject*`) onto the new stack frame's fast locals array.\n" +
        "2. `x += y` calls `__iadd__` first: mutable types (`list`) mutate `self` and return `self`, while immutable types (`int`, `str`, `tuple`) return a new object.",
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
          "Famous edge case: `t = ([1],); t[0] += [2]` raises `TypeError` AND still mutates `t[0]` to `[1, 2]` because `list.__iadd__` runs before tuple item assignment."
      },
      tradeoffs:
        "• **Advantage:** Passing references avoids copying large objects on every function call.\n" +
        "• **Limitation:** Silently mutating caller containers creates unexpected bugs—either return a new object (`sorted(xs)`) or follow Python's convention of returning `None` from in-place mutators (`xs.sort()`).",
      usedInProduction:
        "Python standard APIs deliberately return `None` from in-place mutators (`list.sort()`, `random.shuffle()`) so callers never mistake an in-place mutation for a pure copy.",
      importantTakeaways: [
        "Python passes object references by value (Call by Sharing).",
        "In-place mutation (`append`, `[]=`, `+=` on lists) affects the caller; rebinding (`=`) or `+=` on immutables does not.",
        "Avoid mutating input arguments silently—prefer returning new values or making copies explicitly."
      ],
      followUpQuestions: [
        {
          question: "Why does `xs.sort()` return `None` while `sorted(xs)` returns a new list?",
          answer: "It is an intentional Python design choice so callers cannot accidentally assume `xs.sort()` leaves the original list unmodified."
        },
        {
          question: "Difference between `xs = xs + [4]` and `xs += [4]` when `xs` has an alias `ys = xs`?",
          answer: "`xs + [4]` creates a new list and rebinds `xs`, leaving `ys` unchanged. `xs += [4]` calls `list.__iadd__` (`extend`) in place, so both `xs` and `ys` see `[..., 4]`."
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
        "Python resolves bare variable names using the LEGB order: Local -> Enclosing -> Global -> Built-in. Reading outer variables needs no keyword, whereas rebinding them requires `nonlocal` (for enclosing function scopes) or `global` (for module scope), with closures preserving enclosing cells in `__closure__`.",
      whyItExists:
        "Shadowing built-in names like `list` or `len` breaks downstream calls in the same module, and updating an outer variable (`count += 1`) without `nonlocal` triggers `UnboundLocalError` because Python classifies assigned variables as local at compile time.",
      whatItIs:
        "How Python resolves scopes and closures step by step:\n\n" +
        "1. **LEGB Lookup Order:** When reading `x`, Python searches **L**ocal (current function), **E**nclosing (any outer functions), **G**lobal (module namespace), and **B**uilt-in (`len`, `int`, `Exception`).\n" +
        "2. **Compile-Time Scope Classification:** If a function body assigns to a name (`x = ...` or `x += 1`), Python marks `x` as Local for the entire function—so reading `x` before assignment raises `UnboundLocalError`.\n" +
        "3. **`nonlocal` vs `global`:** `nonlocal x` lets an inner function rebind `x` in the nearest enclosing function scope; `global x` rebinds `x` at module level.\n" +
        "4. **Closure Cell Objects (`__closure__`):** When `outer()` returns `inner`, Python keeps `outer`'s referenced local variables alive inside `cell` objects attached to `inner.__closure__`.\n\n" +
        "**Concrete Trace (`outer()` + `nonlocal`):**\n" +
        "• Module defines `x = 'Global'`, `outer()` defines `x = 'Enclosing'`, and `inner()` declares `nonlocal x; x = 'Mutated Enclosing!'`.\n" +
        "• Calling `outer()` updates `outer`'s cell so `outer()` returns `'Mutated Enclosing!'`, while module-level `x` remains `'Global'`.",
      mentalModel:
        "Looking up a variable is like checking pockets in order: your pants pocket (Local), your backpack (Enclosing), your desk (Global), and the city library (Built-in). A closure zips the needed Enclosing items into a pouch attached to the inner function.",
      internalWorking:
        "1. At compile time, Python classifies every name as `LOAD_FAST` (local), `LOAD_DEREF` (closure cell), or `LOAD_GLOBAL` (module/built-in).\n" +
        "2. Captured names are stored in `fn.__code__.co_freevars` and live inside `cell` wrappers in `fn.__closure__`.",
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
          "Since Python 3, list comprehensions (`[i for i in range(5)]`) isolate their loop variable `i` in its own scope, whereas regular `for i in range(5):` loops leave `i` bound in the surrounding scope."
      },
      tradeoffs:
        "• **Advantage:** Lexical closures enable clean decorator factories and lightweight stateful callbacks without defining full classes.\n" +
        "• **Limitation:** Mutating module-level `global` state makes tests order-dependent and hard to parallelize—encapsulate shared state in classes or `nonlocal` closures instead.",
      usedInProduction:
        "FastAPI middleware factories, parameterized decorators (`@retry`), and `pytest` fixture factories rely on enclosing closure cells.",
      importantTakeaways: [
        "Python resolves names strictly in Local -> Enclosing -> Global -> Built-in order; never shadow built-ins like `list`, `id`, or `dict`.",
        "Use `nonlocal` only when rebinding an enclosing function's variable, and avoid `global` mutable state.",
        "Assigning `x += 1` anywhere in a function marks `x` local unless `nonlocal` or `global` is declared."
      ],
      followUpQuestions: [
        {
          question: "Does reading an outer list and calling `outer_list.append(1)` require `nonlocal`?",
          answer: "No. `nonlocal` is only needed when rebinding the variable name (`=`). Calling `.append()` mutates the existing list object without rebinding the name."
        },
        {
          question: "How can you inspect variables captured inside a closure at runtime?",
          answer: "Inspect `fn.__code__.co_freevars` for the variable names and `[c.cell_contents for c in fn.__closure__]` for their current values."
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
        "Python treats `False`, `None`, numeric zero (`0`, `0.0`), and empty collections (`''`, `[]`, `{}`, `set()`, `()`) as falsy. `and` / `or` short-circuit and return the actual operand that decided the result, while the walrus operator (`:=`, Python 3.8+) assigns and returns a value inline.",
      whyItExists:
        "Writing `timeout = user_timeout or 30` is a classic bug whenever `0` is a valid setting—because `0` is falsy and gets overwritten with `30`. Understanding truthiness and `:=` also prevents redundant calls in filter comprehensions and streaming loops.",
      whatItIs:
        "How Python evaluates truthiness, logical operators, and `:=`:\n\n" +
        "1. **Truthiness Protocol (`bool(obj)`):** Python calls `obj.__bool__()` first; if not defined, it falls back to `len(obj) != 0` (`__len__`); otherwise it returns `True`. Custom classes are truthy by default unless they override one of those methods.\n" +
        "2. **Value-Returning `and` / `or`:** `a or b` returns `a` if truthy, else `b`. `a and b` returns `a` if falsy, else `b`—neither coerces the result to `bool`.\n" +
        "3. **Walrus Operator (`:=`):** Evaluates an expression, binds it to a variable, and returns the value in place (ideal for `while chunk := f.read(8192):` or `[clean for s in raw if (clean := s.strip())]`).\n\n" +
        "**Concrete Trace (`0 or 3` Trap):**\n" +
        "• `user_retries = 0` -> `user_retries or 3` sees `0` is falsy and returns `3` (wrong!).\n" +
        "• Checking `3 if user_retries is None else user_retries` preserves `0` cleanly.",
      mentalModel:
        "`or` stops at and hands back the first truthy value it finds; `and` stops at and hands back the first falsy value (or the last value if all are truthy). Always check `is None` explicitly whenever `0`, `''`, or `False` is a valid value.",
      codeDemo: {
        language: "python",
        code: `user_retries = 0
bad = user_retries or 3                            # BUG: 3!
good = 3 if user_retries is None else user_retries # 0!

results = [clean for raw in ["  hi ", "", " ok "] if (clean := raw.strip())]`,
        explanation:
          "`if items:` is cleaner and faster than `if len(items) > 0:` for built-in collections, except for NumPy arrays where you must check `items.size > 0`."
      },
      tradeoffs:
        "• **Advantage:** Truthiness keeps checks concise (`if items:`) and `:=` avoids computing expensive helper calls twice inside comprehensions or `while` loops.\n" +
        "• **Limitation:** Overusing `:=` inside nested expressions hurts readability—limit it to simple `while chunk := ...` loops, regex matches, and single-pass comprehension filters.",
      usedInProduction:
        "Chunked file and socket streaming loops (`while chunk := stream.read(8192):`), regex match guards, and deduplicated comprehension filters.",
      importantTakeaways: [
        "Never write `x or default` when `0`, `0.0`, `''`, or `False` is valid—check `if x is None:` instead.",
        "`bool(obj)` checks `__bool__()`, then `__len__() != 0`, and defaults to `True`.",
        "Use `:=` for clean streaming `while` loops and avoiding duplicate function calls in comprehensions."
      ],
      followUpQuestions: [
        {
          question: "Why does `1 == True` return `True` in Python while `1 is True` is `False`?",
          answer: "`bool` is a subclass of `int` (`isinstance(True, int)` is `True` and `True == 1`), so `{1: 'a', True: 'b'}` actually collides into a single dictionary key `{1: 'b'}`."
        },
        {
          question: "What do `all([])` and `any([])` return?",
          answer: "`all([])` returns `True` (vacuous truth: no element is false), while `any([])` returns `False` (no element is true)."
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
        "`*args` collects extra positional arguments into a tuple and `**kwargs` collects extra keyword arguments into a dict, while `*` and `**` at call sites unpack sequences and mappings. Use extended unpacking (`head, *mid, tail = xs`), dict merge (`d1 | d2`), and comprehensions over `map`/`filter` with lambdas.",
      whyItExists:
        "Writing wrapper functions without `*args, **kwargs` breaks forwarding, initializing 2D grids with `[[0] * 3] * 3` silently aliases every row to the same list, and chaining `map`/`filter` with lambdas creates harder-to-read code that runs slower than comprehensions.",
      whatItIs:
        "How packing, unpacking, and comprehensions work:\n\n" +
        "1. **Packing & Unpacking (`*`, `**`):** In a function definition, `*args` packs extra positional arguments into a `tuple` and `**kwargs` packs keyword arguments into a `dict`. At a call site, `fn(*seq, **mapping)` unpacks them back into separate arguments.\n" +
        "2. **Extended Destructuring & Dict Merge:** `head, *body, tail = [10, 20, 30, 40, 50]` binds `head=10`, `body=[20, 30, 40]`, `tail=50`. Since Python 3.9, `d1 | d2` merges two dicts into a new dict cleanly.\n" +
        "3. **Comprehensions (`List`, `Dict`, `Set`):** `[f(x) for x in xs if cond]` runs a fast C-level append loop and is usually both faster and clearer than `list(map(lambda ..., filter(...)))`.\n\n" +
        "**Concrete Trace (2D Grid Aliasing Trap):**\n" +
        "• `grid = [[0] * 3] * 3` creates 3 references to the **exact same row list**, so `grid[0][0] = 1` sets all three rows to `[1, 0, 0]`.\n" +
        "• Using a comprehension `[[0] * 3 for _ in range(3)]` allocates 3 independent row lists.",
      mentalModel:
        "`*` unzips a sequence into individual positional items; `**` unzips a dictionary into `key=value` keyword arguments. Comprehensions build new collections in one readable left-to-right pass.",
      codeDemo: {
        language: "python",
        code: `head, *body, tail = [10, 20, 30, 40, 50]
defaults = {"timeout": 5, "retries": 2}
effective = defaults | {"timeout": 10}   # {'timeout': 10, 'retries': 2}

matrix = [[1, 2], [3, 4]]
flat = [val for row in matrix for val in row]`,
        explanation:
          "Nested comprehension clauses follow the exact same left-to-right order as nested `for` loops."
      },
      tradeoffs:
        "• **Advantage:** Concise forwarding (`*args, **kwargs`), clean destructuring, and C-speed comprehension loops.\n" +
        "• **Limitation:** Comprehensions with more than 2 nested `for` clauses become hard to read—extract a helper function or loop instead, and use generator expressions `(x for ...)` inside `sum`/`any`/`all` on large inputs.",
      usedInProduction:
        "Decorator and API client wrappers (`*args, **kwargs`), config overrides (`base | env`), and ETL data normalization pipelines.",
      importantTakeaways: [
        "`{x for x in xs}` creates a `set`, while `{}` creates an empty `dict` (use `set()` for an empty set).",
        "Always build 2D grids with `[[0] * cols for _ in range(rows)]`, never `[[0] * cols] * rows`.",
        "Prefer comprehensions over `map`/`filter` with lambdas, and use `(x for ...)` inside `sum`/`any`/`all`."
      ],
      followUpQuestions: [
        {
          question: "When does `map(str.upper, words)` run faster than `[w.upper() for w in words]`?",
          answer: "When passing a C built-in directly without a Python `lambda` (such as `map(str.upper, words)` or `map(int, strs)`), `map()` avoids Python bytecode frame overhead per item."
        },
        {
          question: "Why does `[[0] * 3] * 3` corrupt grids on edit?",
          answer: "Multiplying a list of lists by `3` copies three references to the exact same inner list object, so editing `grid[0][0]` mutates every row."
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
        "An Iterable (`list`, `str`, `dict`, `range`) implements `__iter__()` to return a fresh Iterator on each loop, so it can be iterated repeatedly. An Iterator implements both `__iter__()` (returning `self`) and `__next__()`, yielding items until raising `StopIteration` on a single pass.",
      whyItExists:
        "Confusing an iterable with a single-pass iterator (like an open file, generator, or `zip`/`map` object) causes silent bugs where a second loop reads zero items without raising an error.",
      whatItIs:
        "How Python's iteration protocol and `for` loop work under the hood:\n\n" +
        "1. **Iterable (`__iter__`):** A reusable container (`list`, `tuple`, `dict`, `range`) whose `__iter__()` creates a brand-new iterator cursor every time you loop over it.\n" +
        "2. **Iterator (`__iter__` + `__next__`):** A stateful single-pass cursor. Calling `next(it)` returns the next item or raises `StopIteration` when finished. Every iterator is also an iterable (`iter(it) is it`).\n" +
        "3. **How `for x in obj:` Works:** Python implicitly calls `it = iter(obj)`, then runs a loop calling `next(it)` until catching `StopIteration`.\n\n" +
        "**Concrete Trace (Why `range` Is Reusable & `O(1)`):**\n" +
        "• `r = range(10**9)` stores only `start, stop, step` (~48 bytes)—calling `for x in r:` creates a fresh `range_iterator` each time, and `999_999 in r` checks arithmetic bounds in `O(1)`.",
      mentalModel:
        "An `Iterable` is a book—you can read it as many times as you want because each `for` loop opens a fresh bookmark (`Iterator`). A generator or file cursor *is* a single-use bookmark that reaches the back cover once and stops.",
      internalWorking:
        "1. `iter(obj)` checks `obj.__iter__()` first; if missing, it falls back to `__getitem__(0, 1, 2, ...)` until `IndexError` (the legacy sequence protocol).\n" +
        "2. `for` loops catch `StopIteration` internally and exit cleanly.",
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
          "To make a custom collection reusable across multiple loops, return a new iterator or generator from `__iter__()` instead of returning `self`."
      },
      tradeoffs:
        "• **Advantage:** Separating Iterables from Iterators lets huge or infinite streams compute one item at a time without storing elements in RAM.\n" +
        "• **Limitation:** Returning `self` from `__iter__()` limits an object to a single traversal—nested loops over the same iterator share and exhaust the same cursor.",
      usedInProduction:
        "Server-side database cursors, streaming file line readers (`open()`), and PyTorch `IterableDataset` pipelines.",
      importantTakeaways: [
        "Every Iterator is an Iterable (`iter(it) is it`), whereas reusable Iterables (`list`, `range`) produce a fresh Iterator each loop.",
        "`999_999 in range(10**9)` runs in `O(1)` arithmetic time without allocating a billion integers.",
        "Use `next(it, default)` when safely pulling the first match from an iterator without `try/except StopIteration`."
      ],
      followUpQuestions: [
        {
          question: "How does `next(it, default_val)` avoid `try/except StopIteration`?",
          answer: "Passing a second argument like `next(gen, None)` returns `None` cleanly if the iterator is empty—ideal for first-match lookups like `next((x for x in xs if cond(x)), None)`."
        },
        {
          question: "What does `iter(callable, sentinel)` do?",
          answer: "It creates an iterator that repeatedly calls zero-argument `callable()` until it returns the `sentinel` value—for example, `iter(lambda: f.read(4096), b'')`."
        }
      ],
      relatedTopics: [
        { title: "Generators, yield from & itertools", id: "py-phase2-4" },
        { title: "Iterator Pattern in LLD", id: "sd-lld-pat-2" }
      ]
    }
  }
];
