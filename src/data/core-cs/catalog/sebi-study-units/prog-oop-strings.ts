import { CoreCSSubConceptUnit } from "@/types/core-cs";

export const PROG_OOP_STRINGS_STUDY_UNITS: Record<string, CoreCSSubConceptUnit[]> = {
  // =========================================================================
  // 1. C++ vs Java OOP, Virtual Functions & Runtime Dispatch (10 units)
  // =========================================================================
  "sebi-cpp-java-oop-diff": [
    {
      id: "su-cj-1",
      title: "Virtual Functions & Dynamic Dispatch",
      summary:
        "- In **C++**, member functions are **statically bound** by default; add `virtual` to enable runtime dispatch through a `Base*` or `Base&`.\n" +
        "- In **Java**, all non-`private`, non-`static`, non-`final` instance methods are virtual (dynamically dispatched) by default.\n" +
        "- Runtime dispatch picks the override belonging to the **actual object type**, not the pointer/reference type.",
      codeSnippet: {
        language: "cpp",
        code: `struct Base {
  void f() { cout << "Base "; }
  virtual void g() { cout << "Base"; }
};
struct Derived : Base {
  void f() { cout << "Derived "; }
  void g() override { cout << "Derived"; }
};
Base* p = new Derived();
p->f(); p->g();`,
        output: "Base Derived",
      },
      keyTrap:
        "Omitting `virtual` on a C++ base method binds calls to the pointer/reference's static type, even when it points to a `Derived` object.",
      mcq: {
        id: "su-cj-q1",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What does the following C++ snippet print?",
        codeSnippet: {
          language: "cpp",
          code: `struct Base {
  void show() { cout << "Base"; }
};
struct Derived : Base {
  void show() { cout << "Derived"; }
};
int main() {
  Derived d;
  Base& ref = d;
  ref.show();
}`,
        },
        options: [
          "Derived",
          "BaseDerived",
          "Base",
          "Compile-time error: cannot bind Base& to Derived",
        ],
        correctOptionIndex: 2,
        answer: "Base",
        explanation:
          "`Base::show()` is not declared `virtual`, so C++ uses **static (compile-time) binding** based on the reference type `Base&`, ignoring the actual `Derived` object.",
        optionExplanations: [
          "Would only print `Derived` if `Base::show()` were declared `virtual`.",
          "Only one call `ref.show()` is executed, so only one word is printed.",
          "Correct — non-virtual member functions bind at compile time using `ref`'s static type (`Base&`).",
          "Upcasting a `Derived` object to a `Base&` reference is completely valid for public inheritance.",
        ],
      },
    },
    {
      id: "su-cj-2",
      title: "vtable & vptr Internals",
      summary:
        "- The compiler builds **one `vtable`** (array of function pointers) per polymorphic class.\n" +
        "- Each instance of that class stores **one hidden `vptr`** pointing to its class's `vtable`.\n" +
        "- Dynamic call cost: read `obj->vptr`, index the `vtable` slot, and jump (one extra pointer indirection).",
      keyTrap:
        "Adding more virtual functions increases the size of the class's `vtable`, NOT `sizeof(object)` — the object still stores only a single `vptr` (under single inheritance).",
      mcq: {
        id: "su-cj-q2",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "On a 64-bit platform (8-byte pointers, 4-byte `int`, 8-byte alignment), a C++ class has one `int` member and one `virtual` function. What is `sizeof(Obj)` after adding 3 more `virtual` functions?",
        options: [
          "Still 16 bytes",
          "Increases to 40 bytes (3 extra function pointers per object)",
          "Still 4 bytes (vptr is stored globally)",
          "Increases to 24 bytes (one extra pointer for alignment)",
        ],
        correctOptionIndex: 0,
        answer: "Still 16 bytes",
        explanation:
          "An object stores only **one `vptr` (8 bytes)** plus `int` (4 bytes) plus 4 bytes tail padding = **16 bytes**. Extra virtual functions only add entries to the shared per-class `vtable`, leaving object size unchanged.",
        optionExplanations: [
          "Correct — 8-byte `vptr` + 4-byte `int` + 4-byte padding = 16 bytes regardless of virtual function count.",
          "Function pointers live in the class's `vtable`, not inside each individual object.",
          "`vptr` is embedded per object instance so each object knows its own dynamic type.",
          "No extra `vptr` is added for additional virtual functions under single inheritance.",
        ],
      },
    },
    {
      id: "su-cj-3",
      title: "Pure Virtual Functions & Abstract Classes",
      summary:
        "- Writing `virtual void draw() = 0;` creates a **pure virtual function**, making its C++ class abstract (cannot be instantiated).\n" +
        "- A derived class must override all inherited pure virtual functions or it remains abstract too.\n" +
        "- Abstract classes **can** have constructors, data members, concrete methods, and even a body for a pure virtual function (`Base::draw()`).",
      keyTrap:
        "You cannot instantiate an abstract class by value, but you CAN declare pointers (`Shape*`) or references (`Shape&`) of the abstract type for polymorphism.",
      mcq: {
        id: "su-cj-q3",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which statement about C++ abstract classes is TRUE?",
        options: [
          "An abstract class cannot contain any data members or concrete methods.",
          "An abstract class cannot have a constructor.",
          "A pure virtual function can never have a definition body.",
          "An abstract class cannot be instantiated directly, but pointers and references to it are valid.",
        ],
        correctOptionIndex: 3,
        answer: "An abstract class cannot be instantiated directly, but pointers and references to it are valid.",
        explanation:
          "An abstract class enables runtime polymorphism via `Base*` or `Base&` pointing to concrete subclasses. It may hold state, concrete methods, constructors (called by subclasses), and even definitions for pure virtual functions.",
        optionExplanations: [
          "Abstract classes frequently store shared fields and concrete helper methods.",
          "Derived class constructors invoke the abstract base class constructor to initialize base members.",
          "C++ allows defining a pure virtual function body outside the class (mandatory for pure virtual destructors).",
          "Correct — instantiation is forbidden, while pointers/references are allowed and essential for dispatch.",
        ],
      },
    },
    {
      id: "su-cj-4",
      title: "The Virtual Destructor Trap",
      summary:
        "- If you run `delete basePtr;` pointing to a `Derived` object and `~Base()` is **not `virtual`**, behavior is **undefined** (in practice, `~Derived()` is skipped, leaking derived resources).\n" +
        "- Any C++ class intended for polymorphic deletion MUST declare `virtual ~Base() = default;`.\n" +
        "- Java has no destructors; garbage collection cleans objects regardless of reference type.",
      codeSnippet: {
        language: "cpp",
        code: `struct Base {
  ~Base() { cout << "~B"; } // NOT virtual!
};
struct Derived : Base {
  int* buf = new int[100];
  ~Derived() { delete[] buf; cout << "~D"; }
};
Base* p = new Derived();
delete p;`,
        output: "Undefined behavior (typically prints ~B only; buf leaks)",
      },
      keyTrap:
        "Missing `virtual` on a polymorphic base destructor causes undefined behavior and silently leaks derived-class heap resources.",
      mcq: {
        id: "su-cj-q4",
        type: "Debugging",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "A C++ hierarchy has `Base* p = new Derived(); delete p;`, where `Base` declares a non-virtual `~Base()` and `Derived` allocates memory freed in `~Derived()`. What is the bug and proper fix?",
        options: [
          "Compile error; cast `p` to `void*` before calling `delete`.",
          "Undefined behavior (`~Derived()` may never run); declare `~Base()` as `virtual`.",
          "Double-free crash; remove `~Derived()` completely.",
          "Memory leak only when `Base` is abstract; make `Derived` final.",
        ],
        correctOptionIndex: 1,
        answer: "Undefined behavior (`~Derived()` may never run); declare `~Base()` as `virtual`.",
        explanation:
          "Deleting a derived object via a base pointer without a virtual destructor is **undefined behavior** in C++. Marking `~Base()` as `virtual` ensures dynamic dispatch invokes `~Derived()` first, then `~Base()`.",
        optionExplanations: [
          "It compiles cleanly without error, and deleting a `void*` is itself undefined behavior.",
          "Correct — `virtual ~Base()` dispatches destruction to `~Derived()` and then chains to `~Base()`.",
          "No double-free happens; the issue is the derived destructor being skipped.",
          "The bug applies to any concrete or abstract polymorphic base deleted via `Base*`.",
        ],
      },
    },
    {
      id: "su-cj-5",
      title: "Static vs Dynamic Binding & Object Slicing",
      summary:
        "- Assigning or passing a `Derived` object **by value** to a `Base` variable copies **only the `Base` subobject** — called **object slicing**.\n" +
        "- Slicing strips derived fields and resets the copy's `vptr` to `Base`'s `vtable`.\n" +
        "- **Java** objects are always accessed via references, so object slicing never occurs.",
      codeSnippet: {
        language: "cpp",
        code: `struct Base { virtual void id() { cout << "Base"; } };
struct Derived : Base { void id() override { cout << "Derived"; } };
void call(Base b) { b.id(); } // by value -> sliced!
Derived d;
call(d);`,
        output: "Base",
      },
      keyTrap:
        "Even with `virtual` methods, passing by value in C++ slices the object and invokes `Base`'s method.",
      mcq: {
        id: "su-cj-q5",
        type: "Comparison",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "Both C++ and Java define `void fn(Base b) { b.id(); }` where `id()` is `virtual` in C++ and overridden in `Derived`. Calling `fn(d)` with a `Derived` instance prints what in C++ and Java respectively?",
        options: [
          "C++: Derived, Java: Derived",
          "C++: Base, Java: Base",
          "C++: Base, Java: Derived",
          "C++: Derived, Java: Base",
        ],
        correctOptionIndex: 2,
        answer: "C++: Base, Java: Derived",
        explanation:
          "C++ passes `b` **by value**, slicing `Derived` down to `Base` so `Base::id()` executes. Java passes a **reference** to the `Derived` object on the heap, so dynamic dispatch calls `Derived.id()`.",
        optionExplanations: [
          "C++ would print `Derived` only if `fn` took `Base&` or `Base*`.",
          "Java uses reference semantics and virtual dispatch by default, so it calls `Derived.id()`.",
          "Correct — C++ slices on pass-by-value; Java keeps the full `Derived` instance via reference.",
          "The behaviors are reversed in this option.",
        ],
      },
    },
    {
      id: "su-cj-6",
      title: "Multiple Inheritance & Diamond Problem (Virtual Base)",
      summary:
        "- C++ allows multiple class inheritance; a diamond (`B` and `C` inherit `A`, `D` inherits `B` and `C`) creates **two `A` subobjects** inside `D`, causing ambiguity.\n" +
        "- Declare `class B : virtual public A` and `class C : virtual public A` so `D` shares a **single `A` subobject**.\n" +
        "- Java avoids the class diamond problem by allowing only **single `extends`** for classes.",
      keyTrap:
        "With virtual inheritance, the **most-derived class (`D`)** initializes the virtual base `A` directly; `A(...)` calls inside `B`'s and `C`'s initializer lists are ignored when creating `D`.",
      mcq: {
        id: "su-cj-q6",
        type: "Output-Based",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What does this C++ virtual inheritance program print?",
        codeSnippet: {
          language: "cpp",
          code: `struct A { int x; A(int v) : x(v) {} };
struct B : virtual public A { B() : A(1) {} };
struct C : virtual public A { C() : A(2) {} };
struct D : public B, public C {
  D() : A(3), B(), C() {}
};
int main() { D d; cout << d.x; }`,
        },
        options: [
          "1",
          "2",
          "Compile-time error: ambiguous member x",
          "3",
        ],
        correctOptionIndex: 3,
        answer: "3",
        explanation:
          "Because `B` and `C` inherit `A` virtually, `D` contains exactly one shared `A`. The **most-derived class (`D`)** constructs the virtual base directly using `A(3)`, ignoring `B`'s `A(1)` and `C`'s `A(2)`.",
        optionExplanations: [
          "`B`'s `A(1)` initializer is skipped when constructing a `D` object.",
          "`C`'s `A(2)` initializer is also skipped when constructing a `D` object.",
          "Virtual inheritance removes the ambiguity because only one `A` subobject exists.",
          "Correct — the most-derived class `D` directly initializes the virtual base `A` with `3`.",
        ],
      },
    },
    {
      id: "su-cj-7",
      title: "Operator Overloading & Java Differences",
      summary:
        "- C++ lets you overload most operators for user-defined types, but **cannot** change precedence, associativity, or arity, and cannot invent new operator symbols.\n" +
        "- Operators that **cannot** be overloaded in C++: `::`, `.`, `.*`, `?:`, `sizeof`, `typeid` (and `alignof`).\n" +
        "- **Java forbids user-defined operator overloading**; only built-in `+` is overloaded for `String` concatenation.",
      keyTrap:
        "You cannot overload operators strictly for built-in types (like redefining `int + int`); at least one operand must be a class or enum type.",
      mcq: {
        id: "su-cj-q7",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which set lists C++ operators that CANNOT be overloaded?",
        options: [
          "`::`, `.`, `.*`, `?:`, `sizeof`",
          "`+`, `==`, `[]`, `()`, `->`",
          "`new`, `delete`, `<<`, `>>`, `=`",
          "`++`, `--`, `&&`, `||`, `,`",
        ],
        correctOptionIndex: 0,
        answer: "`::`, `.`, `.*`, `?:`, `sizeof`",
        explanation:
          "Scope resolution (`::`), member access (`.`), pointer-to-member access (`.*`), ternary (`?:`), and compile-time `sizeof` (plus `typeid`/`alignof`) cannot be overloaded in C++.",
        optionExplanations: [
          "Correct — none of these five operators can be overloaded in C++.",
          "All of these are commonly overloaded (note `[]`, `()`, `->`, and `=` must be member functions).",
          "`new`, `delete`, stream operators `<<`/`>>`, and `=` can all be overloaded.",
          "Increment, decrement, logical, and comma operators can be overloaded (though overloading `&&`/`||`/`,` loses short-circuit/sequencing guarantees).",
        ],
      },
    },
    {
      id: "su-cj-8",
      title: "Java Interfaces, `default` & `static` Methods",
      summary:
        "- Interface fields are implicitly `public static final`; abstract methods are implicitly `public abstract`.\n" +
        "- Since Java 8, interfaces may include `default` methods (inherited and overridable) and `static` methods (called only via `InterfaceName.m()`, **not inherited**).\n" +
        "- Java 9 added `private` helper methods inside interfaces.",
      keyTrap:
        "If a class implements two interfaces with identical `default` method signatures, it fails to compile until the class overrides the method (optionally calling `I1.super.m()`).",
      mcq: {
        id: "su-cj-q8",
        type: "Code-Tracing",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What happens when compiling the following Java 8+ code?",
        codeSnippet: {
          language: "java",
          code: `interface A { default void f() { System.out.print("A"); } }
interface B { default void f() { System.out.print("B"); } }
class C implements A, B {}
public class Main {
  public static void main(String[] args) { new C().f(); }
}`,
        },
        options: [
          "Prints `A` (first listed interface wins).",
          "Compile-time error: `C` inherits unrelated defaults for `f()` from `A` and `B`.",
          "Prints `B` (last listed interface wins).",
          "Runtime `AmbiguousMethodError` is thrown.",
        ],
        correctOptionIndex: 1,
        answer: "Compile-time error: `C` inherits unrelated defaults for `f()` from `A` and `B`.",
        explanation:
          "Java resolves interface default-method diamonds strictly at compile time. Class `C` must explicitly override `f()` and disambiguate (for example using `A.super.f()` or `B.super.f()`).",
        optionExplanations: [
          "Interface declaration order never breaks a default-method tie in Java.",
          "Correct — `javac` rejects the class until `C` overrides `f()` to resolve the conflict.",
          "Java does not pick the last listed interface.",
          "This ambiguity is caught at compile time, never deferred to runtime.",
        ],
      },
    },
    {
      id: "su-cj-9",
      title: "`static` / `final` & Method Hiding vs Overriding",
      summary:
        "- **`static` methods belong to the class**, not an object; declaring the same `static` signature in a subclass is **method hiding**, not overriding.\n" +
        "- Hidden `static` methods bind at compile time using the **reference type**.\n" +
        "- `final` prevents method overriding or class inheritance in both Java and C++11+.",
      codeSnippet: {
        language: "java",
        code: `class Parent {
  static void s() { System.out.print("P-s "); }
  void i() { System.out.print("P-i"); }
}
class Child extends Parent {
  static void s() { System.out.print("C-s "); }
  void i() { System.out.print("C-i"); }
}
Parent p = new Child();
p.s(); p.i();`,
        output: "P-s C-i",
      },
      keyTrap:
        "Calling a `static` method on a polymorphic reference (`Parent p = new Child(); p.s();`) executes `Parent.s()`, NOT `Child.s()`.",
      mcq: {
        id: "su-cj-q9",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What does this Java program print?",
        codeSnippet: {
          language: "java",
          code: `class Base {
  static void greet() { System.out.print("Base"); }
}
class Derived extends Base {
  static void greet() { System.out.print("Derived"); }
}
public class Main {
  public static void main(String[] args) {
    Base ref = new Derived();
    ref.greet();
  }
}`,
        },
        options: [
          "Derived",
          "Compile-time error: cannot override static method",
          "NullPointerException",
          "Base",
        ],
        correctOptionIndex: 3,
        answer: "Base",
        explanation:
          "Redeclaring a `static` method in a subclass performs **method hiding**, resolved at compile time by the **reference type (`Base`)**. Thus `Base.greet()` executes.",
        optionExplanations: [
          "Dynamic dispatch applies only to instance methods, not `static` methods.",
          "Redeclaring a matching `static` signature is legal hiding (only `static` vs non-`static` mismatch is an error).",
          "`ref` points to a valid `Derived` instance (in fact, even `((Base) null).greet()` prints `Base`!).",
          "Correct — `ref` has static type `Base`, so `Base.greet()` is called.",
        ],
      },
    },
    {
      id: "su-cj-10",
      title: "RAII vs Garbage Collection & `super`/`this` Chaining",
      summary:
        "- **C++ uses RAII**: deterministic destruction when objects leave scope (pair with `std::unique_ptr` / `std::shared_ptr`).\n" +
        "- **Java uses GC** based on **reachability from GC roots** (non-deterministic), plus `try-with-resources` for deterministic cleanup of files/sockets.\n" +
        "- In Java constructors, `this(...)` or `super(...)` must be the **first statement**, so one constructor cannot call both directly.",
      keyTrap:
        "Java GC tracks reachability from GC roots — NOT simple reference counting — so isolated cyclic object graphs ARE still garbage collected.",
      mcq: {
        id: "su-cj-q10",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Two Java objects `a` and `b` hold references to each other (`a.next = b; b.next = a;`), and no GC root can reach either object. Can Java's Garbage Collector reclaim them?",
        options: [
          "Yes — Java GC traces reachability from GC roots, so unreachable cycles are collected.",
          "No — Java uses pure reference counting, so cyclic references leak permanently.",
          "Only if `finalize()` breaks the cycle manually.",
          "Only if both fields are marked `final`.",
        ],
        correctOptionIndex: 0,
        answer: "Yes — Java GC traces reachability from GC roots, so unreachable cycles are collected.",
        explanation:
          "Modern JVM collectors (G1, ZGC, Parallel) trace live objects starting from GC roots (stack locals, static fields, active threads). Because neither `a` nor `b` is reachable from any root, the entire cycle is eligible for collection.",
        optionExplanations: [
          "Correct — reachability tracing handles isolated reference cycles automatically.",
          "Pure reference counting leaks cycles (e.g., C++ `shared_ptr` cycles without `weak_ptr`), but Java GC does not rely on it.",
          "`finalize()` is deprecated and unnecessary for reclaiming cyclic heap objects.",
          "`final` prevents reassignment of a field; it does not affect GC cycle collection.",
        ],
      },
    },
  ],

  // =========================================================================
  // 2. Polymorphism & Virtual Table (vtable/vptr) Deep Dive (10 units)
  // =========================================================================
  "dsa-prog-polymorphism-vtable": [
    {
      id: "su-vtab-1",
      title: "Compile-Time vs Runtime Polymorphism",
      summary:
        "- **Compile-time (early/static binding)**: function overloading, operator overloading, and C++ templates.\n" +
        "- **Runtime (late/dynamic binding)**: virtual function overriding via `Base*`/`Base&` (C++) or overridden instance methods (Java).\n" +
        "- Overloading stays in the same scope with different parameters; overriding crosses inheritance with matching signatures.",
      keyTrap:
        "Changing a method's parameter list in a Java subclass overloads it; doing the same in C++ hides the base overload unless `using Base::fn;` is added.",
      mcq: {
        id: "su-vtab-q1",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which pair consists ONLY of compile-time polymorphism mechanisms in C++?",
        options: [
          "Virtual functions and templates",
          "Function overloading and templates",
          "Pure virtual functions and operator overloading",
          "Function overriding and virtual destructors",
        ],
        correctOptionIndex: 1,
        answer: "Function overloading and templates",
        explanation:
          "Both **function overloading** (ad-hoc) and **templates** (parametric) are resolved entirely by the compiler before execution — zero `vtable` lookup overhead.",
        optionExplanations: [
          "Virtual functions are resolved at runtime via `vtable`.",
          "Correct — overloading and templates are both compile-time polymorphism.",
          "Pure virtual functions drive runtime dynamic dispatch.",
          "Overriding and virtual destructors both use runtime dispatch.",
        ],
      },
    },
    {
      id: "su-vtab-2",
      title: "Overloading Rules & Return-Type Trap",
      summary:
        "- Overloaded functions must differ in parameter **count, types, or order** (or member `const`/ref-qualifiers).\n" +
        "- Differing **only** in return type, parameter names, or top-level `const` on pass-by-value parameters is a **compile-time error**.\n" +
        "- Example: `void f(int x)` and `void f(const int x)` have identical C++ signatures.",
      keyTrap:
        "Return type is never part of overload resolution in either C++ or Java.",
      mcq: {
        id: "su-vtab-q2",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which pair of declarations inside the same C++ class compiles as a valid overload?",
        options: [
          "`int f(int x);` and `double f(int x);`",
          "`void f(int x);` and `void f(const int x);`",
          "`void f(int a);` and `void f(int b);`",
          "`void f(int x);` and `void f(int x) const;`",
        ],
        correctOptionIndex: 3,
        answer: "`void f(int x);` and `void f(int x) const;`",
        explanation:
          "A trailing `const` qualifier changes the implicit `this` parameter type from `T*` to `const T*`, creating a genuinely distinct member function signature (called on non-`const` vs `const` objects).",
        optionExplanations: [
          "Differing solely by return type is a compile error.",
          "Top-level `const` on a pass-by-value parameter is ignored in function signatures.",
          "Parameter names do not contribute to the function signature.",
          "Correct — non-`const` vs `const` member functions overload on the qualification of `*this`.",
        ],
      },
    },
    {
      id: "su-vtab-3",
      title: "Default Arguments with Virtual Functions (Compile-Time Trap)",
      summary:
        "- In C++, **default argument values are statically bound** (taken from the pointer/reference's declared type).\n" +
        "- The **function body is dynamically bound** (taken from the actual runtime object's override).\n" +
        "- Result: calling through `Base*` runs `Derived`'s body with `Base`'s default argument!",
      codeSnippet: {
        language: "cpp",
        code: `struct Base {
  virtual void show(int x = 10) { cout << "B:" << x; }
};
struct Derived : Base {
  void show(int x = 20) override { cout << "D:" << x; }
};
Base* p = new Derived();
p->show();`,
        output: "D:10",
      },
      keyTrap:
        "Never redefine default parameter values in an overriding C++ virtual function — default values bind statically while the body binds dynamically.",
      mcq: {
        id: "su-vtab-q3",
        type: "Output-Based",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What is the exact output of this C++ snippet?",
        codeSnippet: {
          language: "cpp",
          code: `struct Base {
  virtual void print(int x = 5) { cout << "Base:" << x; }
};
struct Derived : Base {
  void print(int x = 99) override { cout << "Derived:" << x; }
};
int main() {
  Derived d;
  Base& r = d;
  r.print();
}`,
        },
        options: [
          "Derived:5",
          "Derived:99",
          "Base:5",
          "Base:99",
        ],
        correctOptionIndex: 0,
        answer: "Derived:5",
        explanation:
          "The compiler inserts the default argument `5` from the static type `Base&`, while `vtable` dispatch invokes `Derived::print` at runtime. Together they produce **`Derived:5`**.",
        optionExplanations: [
          "Correct — dynamic body (`Derived::print`) paired with static default argument (`5`).",
          "Default argument `99` is only used when called through a `Derived` expression.",
          "`print` is `virtual`, so `Derived::print` runs, not `Base::print`.",
          "Neither the body nor the default combines this way.",
        ],
      },
    },
    {
      id: "su-vtab-4",
      title: "Calling Virtual Functions in Constructors / Destructors",
      summary:
        "- **C++**: inside `Base::Base()` or `Base::~Base()`, the object's dynamic type IS `Base` (derived part is unbuilt or already destroyed), so virtual calls invoke `Base`'s version.\n" +
        "- **Java**: calling an overridable method from a parent constructor **DOES dispatch to the subclass**, where subclass field initializers have **not executed yet** (fields hold `0`/`false`/`null`).",
      keyTrap:
        "Calling an overridden method inside a Java parent constructor reads uninitialized default values (`0` or `null`) from the subclass.",
      mcq: {
        id: "su-vtab-q4",
        type: "Output-Based",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What does this Java program print?",
        codeSnippet: {
          language: "java",
          code: `class Parent {
  Parent() { show(); }
  void show() { System.out.print("P"); }
}
class Child extends Parent {
  int x = 42;
  void show() { System.out.print(x); }
}
public class Main {
  public static void main(String[] args) { new Child(); }
}`,
        },
        options: [
          "P",
          "42",
          "0",
          "Compile-time error",
        ],
        correctOptionIndex: 2,
        answer: "0",
        explanation:
          "`Child()` calls `super()` (`Parent()`) **before** executing `int x = 42;`. Java dispatches `show()` dynamically to `Child.show()`, which reads `x` at its default zero-initialized value: **`0`**.",
        optionExplanations: [
          "Unlike C++, Java still dispatches dynamically to `Child.show()` during `Parent()`.",
          "Instance initializer `x = 42` has not run yet when `Parent()` invokes `show()`.",
          "Correct — `x` is default-initialized to `0` before `super()` runs.",
          "Calling an overridable method in a constructor is legal Java (just a notorious bug pattern).",
        ],
      },
    },
    {
      id: "su-vtab-5",
      title: "`vtable` per Class vs `vptr` per Object",
      summary:
        "- Each polymorphic class owns **1 `vtable`** in read-only memory; each instance carries **1 `vptr`** (8 bytes on 64-bit).\n" +
        "- Under **multiple inheritance** from *k* polymorphic base classes, a `Derived` object typically contains *k* `vptr`s (one per base subobject).\n" +
        "- Constructors, `static` functions, and `friend` functions **cannot** be `virtual`.",
      keyTrap:
        "Counting `vtable`s per object instead of per class is a classic MCQ error — 1,000 instances share just 1 `vtable`.",
      mcq: {
        id: "su-vtab-q5",
        type: "Scenario",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question:
          "A C++ program instantiates 500 objects of a concrete class `Shape` that declares 4 `virtual` methods and inherits no other class. How many `vtable`s and `vptr`s exist for `Shape`?",
        options: [
          "500 vtables and 500 vptrs",
          "1 vtable and 500 vptrs",
          "4 vtables and 2,000 vptrs",
          "1 vtable and 1 vptr",
        ],
        correctOptionIndex: 1,
        answer: "1 vtable and 500 vptrs",
        explanation:
          "A single `vtable` is generated per polymorphic class (`Shape`) and shared across all instances. Each of the 500 objects contains its own `vptr` pointing to that `vtable`.",
        optionExplanations: [
          "`vtable` is per class, not duplicated per object.",
          "Correct — 1 shared `vtable` for `Shape`, and 1 `vptr` inside each of the 500 objects.",
          "Number of virtual methods changes slot count inside the `vtable`, not `vtable`/`vptr` counts.",
          "Every object instance must carry its own `vptr` so polymorphic pointers can resolve its runtime type.",
        ],
      },
    },
    {
      id: "su-vtab-6",
      title: "Covariant Return Types",
      summary:
        "- Both C++ and Java permit an overriding method to return a **narrower subtype** of the base method's return type (**covariant return type**).\n" +
        "- In **C++**, covariance works ONLY for **pointers or references** (`Derived*` for `Base*`, `Derived&` for `Base&`).\n" +
        "- In **Java**, it works for any reference subtype (`Dog` for `Animal`).",
      keyTrap:
        "Covariant return types never apply to primitive types (e.g., `int` cannot replace `long`) or C++ return-by-value objects.",
      mcq: {
        id: "su-vtab-q6",
        type: "Conceptual",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Given `virtual Base* clone() const;` in C++ class `Base`, which signature inside `Derived : public Base` is a valid covariant override?",
        options: [
          "`Derived* clone() const override;`",
          "`Derived clone() const override;`",
          "`void* clone() const override;`",
          "`int clone() const override;`",
        ],
        correctOptionIndex: 0,
        answer: "`Derived* clone() const override;`",
        explanation:
          "`Derived*` is a pointer to a subtype of `Base`, matching the `const` qualifier and parameter list — a valid covariant override in C++.",
        optionExplanations: [
          "Correct — pointer to derived class (`Derived*`) is a valid covariant return type for `Base*`.",
          "Return-by-value `Derived` is not covariant with `Base*` (error).",
          "`void*` is not derived from `Base*` (invalid covariant return).",
          "Primitive types never qualify as covariant return types.",
        ],
      },
    },
    {
      id: "su-vtab-7",
      title: "`override` & `final` Keywords in C++11+",
      summary:
        "- `override` forces the compiler to verify that the method matches a base `virtual` signature (prevents silent bugs from typos or wrong `const`).\n" +
        "- `final` on a virtual method blocks further overriding; `final` on a class blocks subclassing.\n" +
        "- Both are contextual identifiers placed after the parameter list and qualifiers.",
      keyTrap:
        "Without `override`, accidentally dropping `const` in `Derived` silently creates a brand-new overload instead of overriding `Base`'s virtual method.",
      mcq: {
        id: "su-vtab-q7",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What happens when compiling this C++11+ snippet?",
        codeSnippet: {
          language: "cpp",
          code: `struct Base {
  virtual void run(int x) const {}
};
struct Derived : Base {
  void run(int x) override {}
};`,
        },
        options: [
          "Compiles cleanly and overrides `Base::run`.",
          "Compiles cleanly but hides `Base::run`.",
          "Runtime error when calling `run()` through `Base*`.",
          "Compile-time error: signature does not match `Base::run` because `const` is missing.",
        ],
        correctOptionIndex: 3,
        answer: "Compile-time error: signature does not match `Base::run` because `const` is missing.",
        explanation:
          "Because `Derived::run` omits `const`, its signature does not match `Base::run(int) const`. The `override` specifier catches this mismatch at compile time.",
        optionExplanations: [
          "`const` is part of a member function's signature, so it fails to match.",
          "That would happen only if `override` were omitted.",
          "The compiler rejects the program before producing a binary.",
          "Correct — `override` catches the missing `const` qualifier at compile time.",
        ],
      },
    },
    {
      id: "su-vtab-8",
      title: "Java Bytecode Dispatch Instructions",
      summary:
        "- `invokevirtual`: normal instance methods (class vtable lookup).\n" +
        "- `invokeinterface`: calls via an **interface reference** (itable lookup).\n" +
        "- `invokestatic`: `static` class methods (compile-time binding).\n" +
        "- `invokespecial`: constructors (`<init>`), `super.m()`, and `private` methods; `invokedynamic`: lambdas/dynamic dispatch.",
      keyTrap:
        "`super.method()` uses `invokespecial` (not `invokevirtual`) so the call jumps directly to the superclass instead of looping back to the override.",
      mcq: {
        id: "su-vtab-q8",
        type: "Comparison",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "In Java bytecode, which instruction is emitted for `list.size()` when `list` is declared as `List<String> list = new ArrayList<>();`?",
        options: [
          "`invokevirtual`",
          "`invokestatic`",
          "`invokeinterface`",
          "`invokespecial`",
        ],
        correctOptionIndex: 2,
        answer: "`invokeinterface`",
        explanation:
          "Because the static type of `list` is the interface `java.util.List`, `javac` emits `invokeinterface` to perform interface method dispatch at runtime.",
        optionExplanations: [
          "`invokevirtual` is emitted when the reference's static type is a class (e.g., `ArrayList`), not an interface.",
          "`invokestatic` is only for `static` methods.",
          "Correct — calls through an interface-typed reference use `invokeinterface`.",
          "`invokespecial` is used for constructors, `super` calls, and `private` methods.",
        ],
      },
    },
    {
      id: "su-vtab-9",
      title: "`private`, `static` & `final` Overriding Rules (Java vs C++)",
      summary:
        "- In **Java**, `private` methods are invisible to subclasses (not overridable), `static` methods are hidden, and `final` methods cannot be overridden or hidden.\n" +
        "- In **C++**, a `private virtual` function **CAN** still be overridden in derived classes — access control is checked on the caller's static type, separate from dynamic dispatch (NVI idiom).",
      keyTrap:
        "Assuming `private` prevents virtual overriding in C++ (like it does in Java) is a classic exam trap.",
      mcq: {
        id: "su-vtab-q9",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What does this C++ Non-Virtual Interface (NVI) snippet output?",
        codeSnippet: {
          language: "cpp",
          code: `class Base {
  virtual void work() { cout << "B"; }
public:
  void run() { work(); }
};
class Derived : public Base {
  void work() override { cout << "D"; }
};
int main() { Derived d; d.run(); }`,
        },
        options: [
          "B",
          "D",
          "Compile-time error: cannot override private virtual function",
          "Compile-time error: `Derived::work` is private",
        ],
        correctOptionIndex: 1,
        answer: "D",
        explanation:
          "In C++, access specifiers control **who may name/call** a function, not whether it can be overridden. `Base::run()` has access to call `Base::work()`, and dynamic dispatch invokes `Derived::work()`, printing **`D`**.",
        optionExplanations: [
          "`work()` is `virtual`, so runtime dispatch selects `Derived::work()`.",
          "Correct — C++ allows overriding `private virtual` functions (the NVI idiom).",
          "That rule holds in Java, NOT in C++.",
          "`run()` checks access against `Base::work()`, which is accessible inside `Base`.",
        ],
      },
    },
    {
      id: "su-vtab-10",
      title: "Object Slicing: Value vs Pointer / Reference",
      summary:
        "- Storing polymorphic derived objects directly in a value container like `std::vector<Base>` **slices** every element down to `Base`.\n" +
        "- Fix: store pointers/smart pointers (`std::vector<std::unique_ptr<Base>>`) or pass `Base&` / `const Base&`.\n" +
        "- If `Base` is abstract, value containers fail to compile (abstract types cannot be instantiated).",
      keyTrap:
        "Even with a `virtual` method, `std::vector<Animal>` destroys polymorphism completely when `Dog` is pushed by value.",
      mcq: {
        id: "su-vtab-q10",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What happens when the following C++ code runs?",
        codeSnippet: {
          language: "cpp",
          code: `struct Animal { virtual void speak() { cout << "..."; } };
struct Dog : Animal { void speak() override { cout << "Bark"; } };
std::vector<Animal> zoo;
zoo.push_back(Dog());
zoo[0].speak();`,
        },
        options: [
          "Prints `Bark`.",
          "Compile-time error: cannot push `Dog` into `vector<Animal>`.",
          "Throws `std::bad_cast` at runtime.",
          "Prints `...` because `Dog` is sliced to `Animal` on insertion.",
        ],
        correctOptionIndex: 3,
        answer: "Prints `...` because `Dog` is sliced to `Animal` on insertion.",
        explanation:
          "`std::vector<Animal>` stores `Animal` objects by value. `push_back(Dog())` copy-constructs only the `Animal` subobject, discarding `Dog`'s type and calling `Animal::speak()`.",
        optionExplanations: [
          "Would print `Bark` only with `vector<unique_ptr<Animal>>` or `vector<Animal*>`.",
          "Concrete `Animal` accepts `Dog` via implicit copy-slicing, so it compiles.",
          "No dynamic cast is performed here.",
          "Correct — value storage slices `Dog` to `Animal`, resetting its `vptr` to `Animal`.",
        ],
      },
    },
  ],

  // =========================================================================
  // 3. OOP Pillars & Design (10 units)
  // =========================================================================
  "prog-c-oop": [
    {
      id: "su-oop-1",
      title: "Class vs Object",
      summary:
        "- A **class** is a blueprint defining structure (fields) and behavior (methods); instances occupy memory only when created (`static` fields exist once per class).\n" +
        "- An **object** is a concrete runtime instance having **identity**, **state**, and **behavior**.\n" +
        "- In C++, an empty class still has `sizeof(Empty) == 1` byte.",
      keyTrap:
        "In C++, `sizeof(EmptyClass)` is `1` (never `0`) so distinct objects always get unique memory addresses.",
      mcq: {
        id: "su-oop-q1",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Why is `sizeof(Empty)` equal to `1` byte (and not `0`) for an empty class `class Empty {};` in C++?",
        options: [
          "To store a hidden `vptr`.",
          "To hold a default constructor pointer.",
          "To store the class's ASCII name length.",
          "To guarantee that two distinct `Empty` objects occupy unique memory addresses.",
        ],
        correctOptionIndex: 3,
        answer: "To guarantee that two distinct `Empty` objects occupy unique memory addresses.",
        explanation:
          "In C++, distinct complete objects must have distinct addresses (e.g., inside an array `Empty arr[2];`, `&arr[0] != &arr[1]`). A minimum size of 1 byte enforces this invariant.",
        optionExplanations: [
          "A `vptr` is only added when a class has at least one `virtual` function.",
          "Constructors live in the code segment, not inside object memory.",
          "Class names are not stored per object in C++.",
          "Correct — non-zero size ensures unique addresses for distinct instances.",
        ],
      },
    },
    {
      id: "su-oop-2",
      title: "Encapsulation & Data Hiding",
      summary:
        "- **Encapsulation**: bundling state (data) and behavior (methods) into one unit (class).\n" +
        "- **Data hiding**: marking internal fields `private` and exposing validated operations so class invariants cannot be broken directly.\n" +
        "- Benefits: modularity, maintainability, and safe refactoring of internals.",
      keyTrap:
        "Grouping `public` fields inside a class is encapsulation only loosely — without access restrictions, data hiding is NOT achieved.",
      mcq: {
        id: "su-oop-q2",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "A `BankAccount` class declares `private double balance;` and only allows changes via `deposit(double amt)` validating `amt > 0`. Which OOP principle is primarily demonstrated?",
        options: [
          "Runtime polymorphism",
          "Encapsulation with data hiding",
          "Multiple inheritance",
          "Operator overloading",
        ],
        correctOptionIndex: 1,
        answer: "Encapsulation with data hiding",
        explanation:
          "Combining `balance` with `deposit()` inside one class is **encapsulation**, and restricting direct external mutation with `private` while enforcing `amt > 0` is **data hiding**.",
        optionExplanations: [
          "No inheritance or virtual dispatch is used here.",
          "Correct — bundling data/methods and protecting invariants with `private` access defines encapsulation with data hiding.",
          "No base class is extended.",
          "No operators are redefined.",
        ],
      },
    },
    {
      id: "su-oop-3",
      title: "Abstraction",
      summary:
        "- **Abstraction** exposes **what** an object does while hiding **how** it is implemented.\n" +
        "- Achieved via abstract classes, interfaces, and clear public APIs.\n" +
        "- Abstraction operates at the **design/interface level**; encapsulation operates at the **implementation/access level**.",
      keyTrap:
        "Do not confuse abstraction (hiding complexity via interfaces/abstract classes) with data hiding (restricting field access via `private`).",
      mcq: {
        id: "su-oop-q3",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which statement best contrasts abstraction and encapsulation?",
        options: [
          "Abstraction hides implementation complexity behind an interface; encapsulation bundles data/methods and restricts direct access.",
          "Abstraction requires inheritance; encapsulation is only possible in Java.",
          "Encapsulation eliminates the need for access specifiers; abstraction requires `private` fields.",
          "They are exact synonyms with no conceptual difference.",
        ],
        correctOptionIndex: 0,
        answer: "Abstraction hides implementation complexity behind an interface; encapsulation bundles data/methods and restricts direct access.",
        explanation:
          "A driver uses a car's brake pedal (**abstraction**: essential action without internal hydraulics). The sealed brake module keeping fluid pressure safe inside (**encapsulation**).",
        optionExplanations: [
          "Correct — abstraction focuses on essential behavior; encapsulation wraps and protects internal state.",
          "Encapsulation works in C++, Java, Python, and other OOP languages; abstraction can also use simple public APIs.",
          "Encapsulation relies directly on access specifiers (`private`/`protected`/`public`).",
          "They complement each other, operating at design vs implementation layers.",
        ],
      },
    },
    {
      id: "su-oop-4",
      title: "Inheritance Types",
      summary:
        "- **Single** (`A → B`), **Multilevel** (`A → B → C`), **Hierarchical** (`A → B, C`), **Multiple** (`A, B → C`), **Hybrid** (combined, e.g., diamond).\n" +
        "- Inheritance models an **IS-A** relationship.\n" +
        "- Java classes allow Single, Multilevel, and Hierarchical via `extends`; Multiple only via `implements` interfaces.",
      keyTrap:
        "Using inheritance solely to reuse code when no IS-A relationship holds leads to fragile hierarchies — prefer composition.",
      mcq: {
        id: "su-oop-q4",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which type of inheritance is NOT permitted directly for Java classes using `extends`?",
        options: [
          "Multilevel inheritance",
          "Hierarchical inheritance",
          "Multiple inheritance (extending two superclasses)",
          "Single inheritance",
        ],
        correctOptionIndex: 2,
        answer: "Multiple inheritance (extending two superclasses)",
        explanation:
          "Java restricts classes to **single superclass inheritance** (`class D extends A`) to prevent state/constructor diamond ambiguities. Multiple inheritance of type/behavior contracts uses `implements`.",
        optionExplanations: [
          "Java supports multilevel chains (`C extends B`, `B extends A`).",
          "Multiple subclasses may extend one common superclass (`B extends A`, `C extends A`).",
          "Correct — a Java class cannot list two classes after `extends`.",
          "Single inheritance is the standard Java class inheritance model.",
        ],
      },
    },
    {
      id: "su-oop-5",
      title: "Polymorphism Overview & C++ Name Hiding",
      summary:
        "- Polymorphism allows **one interface, many forms**: static (overloading/templates) and dynamic (overriding).\n" +
        "- In C++, defining a function name in `Derived` **hides ALL overloads** of that same name from `Base` (unless brought in with `using Base::f;`).\n" +
        "- Java does **not** hide inherited overloads across subclass boundaries.",
      keyTrap:
        "In C++, defining `Derived::f(double)` hides `Base::f(int)` completely — `d.f(5)` calls `Derived::f(double)` via implicit conversion!",
      mcq: {
        id: "su-oop-q5",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "In C++, `Base` defines `void f(int)`, and `Derived : public Base` defines `void f(double)` (without `using Base::f;`). Which function runs for `Derived d; d.f(5);`?",
        options: [
          "`Base::f(int)` (exact type match)",
          "`Derived::f(double)` (name hiding in C++)",
          "Compile-time error: ambiguous overload",
          "Both execute in sequence",
        ],
        correctOptionIndex: 1,
        answer: "`Derived::f(double)` (name hiding in C++)",
        explanation:
          "C++ performs **name lookup before overload resolution**. Once `f` is found in `Derived`'s scope, lookup stops and `Base::f(int)` is hidden, so `5` converts to `double` and calls `Derived::f(double)`.",
        optionExplanations: [
          "Exact matching only considers functions visible in the found scope; `Base::f` is hidden.",
          "Correct — add `using Base::f;` in `Derived` if you want `Base::f(int)` to participate in overload resolution.",
          "No ambiguity exists because only `Derived::f(double)` is in scope.",
          "Only one function call is made.",
        ],
      },
    },
    {
      id: "su-oop-6",
      title: "Composition vs Aggregation vs Association",
      summary:
        "- **Association** (`USES-A`): loose link, independent lifetimes (e.g., `Doctor`–`Patient`).\n" +
        "- **Aggregation** (`HAS-A`, weak; UML **hollow diamond**): part can outlive whole (e.g., `Department`–`Professor`).\n" +
        "- **Composition** (`PART-OF`, strong; UML **filled diamond**): whole owns part's lifetime (e.g., `House`–`Room`).",
      keyTrap:
        "In UML diagrams, both diamonds (hollow for aggregation, filled for composition) attach to the **whole/owner** class, not the part class.",
      mcq: {
        id: "su-oop-q6",
        type: "Scenario",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "When an `Order` object is deleted, all of its `OrderLine` objects are immediately deleted as well because they have no independent existence outside that order. Which UML relationship models this?",
        options: [
          "Generalization",
          "Dependency",
          "Aggregation (hollow diamond)",
          "Composition (filled diamond)",
        ],
        correctOptionIndex: 3,
        answer: "Composition (filled diamond)",
        explanation:
          "Strong whole-part ownership where the part's lifetime strictly depends on the whole defines **composition** (drawn with a filled diamond on the `Order` side).",
        optionExplanations: [
          "Generalization models IS-A inheritance, not part-of ownership.",
          "Dependency is a temporary uses-a relationship (e.g., method parameter).",
          "Aggregation allows the part to survive independently after the whole is destroyed.",
          "Correct — exclusive ownership with dependent lifecycle is composition.",
        ],
      },
    },
    {
      id: "su-oop-7",
      title: "Access Specifiers: C++ vs Java",
      summary:
        "- **C++**: `private` (default in `class`), `protected` (class + subclasses), `public` (default in `struct`).\n" +
        "- **Java**: `private`, default/package-private, `protected` (same package **AND** subclasses in any package), `public`.\n" +
        "- C++ inheritance modes (`public`/`protected`/`private`) default to `private` for `class`, `public` for `struct`.",
      keyTrap:
        "Java's `protected` is MORE permissive than C++'s `protected` because it grants access to non-subclass classes in the **same package**.",
      mcq: {
        id: "su-oop-q7",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "In Java, a `protected` member of class `A` in package `p1` is directly accessible from which places?",
        options: [
          "Only inside class `A` itself.",
          "Only inside subclasses of `A` (never non-subclasses in `p1`).",
          "Any class in package `p1` AND subclasses of `A` in any package (via inheritance/subclass reference).",
          "Every class in all packages.",
        ],
        correctOptionIndex: 2,
        answer: "Any class in package `p1` AND subclasses of `A` in any package (via inheritance/subclass reference).",
        explanation:
          "Java `protected` = package-private + cross-package subclass access. Note that from another package `p2`, a subclass `B extends A` accesses the member through `B` (or `this`), not an arbitrary `A` reference.",
        optionExplanations: [
          "That describes `private`, not `protected`.",
          "That describes C++ `protected`, not Java `protected`.",
          "Correct — Java grants access to the entire same package plus subclasses in other packages.",
          "That describes `public`.",
        ],
      },
    },
    {
      id: "su-oop-8",
      title: "`this` Pointer (C++) vs `this` Reference (Java)",
      summary:
        "- In **C++**, `this` is a non-modifiable pointer (`T* const`) holding the current object's address; inside a `const` member function it is `const T* const`.\n" +
        "- In **Java**, `this` is an implicit final reference to the current instance (cannot be reassigned).\n" +
        "- `static` functions have **no `this`** because they do not operate on any object instance.",
      keyTrap:
        "Trying to reassign `this = other;` fails in both C++ and Java because `this` is constant/final.",
      mcq: {
        id: "su-oop-q8",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Inside a `const` member function of C++ class `Box`, what is the exact type of the `this` pointer?",
        options: [
          "`const Box* const`",
          "`Box* const`",
          "`const Box*`",
          "`Box*`",
        ],
        correctOptionIndex: 0,
        answer: "`const Box* const`",
        explanation:
          "You can neither modify the `Box` object pointed to (first `const`) nor redirect `this` to another address (second `const`).",
        optionExplanations: [
          "Correct — constant pointer to a constant `Box`.",
          "That is the type of `this` inside a **non-`const`** member function of `Box`.",
          "Allows reassigning `this`, which C++ forbids.",
          "Allows mutating both `*this` and `this`, both forbidden in a `const` member function.",
        ],
      },
    },
    {
      id: "su-oop-9",
      title: "`friend` Functions & Classes in C++",
      summary:
        "- `friend` grants a non-member function or another class access to `private` and `protected` members.\n" +
        "- Friendship is **granted (not taken)**, **one-way** (not symmetric), **not transitive**, and **not inherited**.\n" +
        "- Placing a `friend` declaration under `private:` vs `public:` makes zero difference.",
      keyTrap:
        "Friendship is neither transitive (`A → B`, `B → C` does NOT imply `A → C`) nor inherited by subclasses.",
      mcq: {
        id: "su-oop-q9",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "If `class A` declares `friend class B;` and `class B` declares `friend class C;`, which private-member access is allowed?",
        options: [
          "`A` can access `B`'s private members, and `C` can access `A`'s.",
          "`B` can access `A`'s private members, and `C` can access `B`'s (NOT `C` into `A`).",
          "All three classes can access each other's private members.",
          "`C` can access `A`'s private members, but `B` cannot.",
        ],
        correctOptionIndex: 1,
        answer: "`B` can access `A`'s private members, and `C` can access `B`'s (NOT `C` into `A`).",
        explanation:
          "C++ friendship is **one-way** and **non-transitive**: `A` trusts `B`, and `B` trusts `C`, so `C` gains no access to `A`, and `A` gains no access to `B`.",
        optionExplanations: [
          "Friendship is asymmetric — `A` declaring `B` as friend does not let `A` inspect `B`.",
          "Correct — friendship is strictly directional and non-transitive.",
          "Neither symmetry nor transitivity holds for `friend`.",
          "Reverses the granted direction.",
        ],
      },
    },
    {
      id: "su-oop-10",
      title: "Cohesion & Coupling",
      summary:
        "- **Cohesion** measures how strongly responsibilities inside **one module/class** belong together → aim for **High** (best: **Functional**; worst: **Coincidental**).\n" +
        "- **Coupling** measures dependency **between modules** → aim for **Low** (best: **Data**; worst: **Content**).\n" +
        "- High cohesion + low coupling yields testable, maintainable OOP designs.",
      keyTrap:
        "Don't swap the two spectrums: **Data coupling** is the *lowest/best* coupling, while **Functional cohesion** is the *highest/best* cohesion.",
      mcq: {
        id: "su-oop-q10",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which pairing represents the BEST software design goal in modular OOP?",
        options: [
          "Low cohesion (Coincidental) and high coupling (Content)",
          "High cohesion (Coincidental) and low coupling (Content)",
          "High cohesion (Functional) and low coupling (Data)",
          "Low cohesion (Functional) and high coupling (Data)",
        ],
        correctOptionIndex: 2,
        answer: "High cohesion (Functional) and low coupling (Data)",
        explanation:
          "Modules should perform one well-defined task (**Functional cohesion**, highest) and communicate only via clean minimal parameters (**Data coupling**, lowest).",
        optionExplanations: [
          "Represents the worst possible spaghetti design.",
          "Inverts the quality ranking of both Coincidental and Content.",
          "Correct — Functional cohesion (best) paired with Data coupling (best).",
          "Inverts the labels (high cohesion and low coupling are desired).",
        ],
      },
    },
  ],

  // =========================================================================
  // 4. Constructors & Destructors (10 units)
  // =========================================================================
  "prog-c-constructors": [
    {
      id: "su-ctor-1",
      title: "Default vs Parameterized Constructors",
      summary:
        "- The compiler synthesizes a default no-arg constructor **only when NO constructor is declared**.\n" +
        "- Defining any parameterized constructor suppresses the implicit default constructor.\n" +
        "- Constructors have no return type (not even `void`) and cannot be `virtual` or `static`.",
      keyTrap:
        "In C++, `Sample s();` declares a **function** returning `Sample` (the most vexing parse), NOT an object — use `Sample s;` or `Sample s{};`.",
      mcq: {
        id: "su-ctor-q1",
        type: "Debugging",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "A C++ or Java class declares ONLY `Sample(int n)`. What happens when code executes `Sample s;` (C++) or `new Sample()` (Java)?",
        options: [
          "Compile-time error: no matching default (no-arg) constructor exists.",
          "Compiler automatically calls `Sample(0)`.",
          "Object is created with uninitialized fields and no error.",
          "Runtime `NoSuchMethodException` is thrown.",
        ],
        correctOptionIndex: 0,
        answer: "Compile-time error: no matching default (no-arg) constructor exists.",
        explanation:
          "Once you declare **any** constructor (such as `Sample(int)`), the compiler stops auto-generating the default no-argument constructor unless you explicitly define it (e.g., `Sample() = default;` in C++).",
        optionExplanations: [
          "Correct — implicit default constructor synthesis is suppressed once any constructor is user-declared.",
          "Compilers never guess a default argument like `0` unless you write `Sample(int n = 0)`.",
          "Missing constructor causes a compile error, not silent creation.",
          "Caught statically at compile time.",
        ],
      },
    },
    {
      id: "su-ctor-2",
      title: "Copy Constructor & Shallow vs Deep Copy",
      summary:
        "- Compiler's default copy constructor performs a **memberwise (shallow) copy** — pointer members share the **same heap address** (risking double-free crashes).\n" +
        "- A **deep copy** allocates fresh heap memory and copies the underlying data.\n" +
        "- C++ copy constructor signature: `T(const T& other)` (always by reference!).",
      keyTrap:
        "A C++ copy constructor cannot take its parameter by value (`Foo(Foo other)`) because passing by value must itself call the copy constructor, causing infinite recursion.",
      mcq: {
        id: "su-ctor-q2",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Why does C++ forbid declaring a copy constructor as `Foo(Foo other)` (pass by value)?",
        options: [
          "Value parameters cannot be copied onto the heap.",
          "Copy constructors must return a reference, not take one.",
          "Calling `Foo(Foo)` requires copying `other`, invoking the copy constructor recursively without termination.",
          "Because `Foo` objects are always immutable in C++.",
        ],
        correctOptionIndex: 2,
        answer: "Calling `Foo(Foo)` requires copying `other`, invoking the copy constructor recursively without termination.",
        explanation:
          "To pass `other` by value, the compiler would have to invoke the very copy constructor being called — an infinite recursion rejected at compile time. Pass by `const Foo&` instead.",
        optionExplanations: [
          "Objects can be passed by value to ordinary functions; the issue is recursion in the copy constructor itself.",
          "Constructors never have return types.",
          "Correct — pass-by-value triggers infinite copy-constructor recursion, so C++ mandates a reference parameter.",
          "C++ objects are mutable unless declared `const`.",
        ],
      },
    },
    {
      id: "su-ctor-3",
      title: "Member Initializer List Execution Order Trap",
      summary:
        "- In C++, non-static data members are initialized in their **declaration order inside the class**, NOT the order written in the member initializer list!\n" +
        "- Initializer lists are mandatory for `const` members, reference members (`int&`), and base/member classes without default constructors.",
      codeSnippet: {
        language: "cpp",
        code: `struct S {
  int x; // declared 1st
  int y; // declared 2nd
  S(int v) : y(v), x(y + 1) {} // x runs FIRST -> reads garbage y!
};`,
        output: "Undefined behavior (uninitialized y read)",
      },
      keyTrap:
        "Reordering entries in the constructor's initializer list does NOT change member initialization order — class declaration order always wins.",
      mcq: {
        id: "su-ctor-q3",
        type: "Output-Based",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What happens when `S s;` is constructed with `struct S { int a; int b; S() : b(2), a(b + 3) {} };`?",
        options: [
          "`a` is guaranteed to be `5` and `b` is `2`.",
          "Compile-time error: initializer list must match declaration order.",
          "`a` is guaranteed to be `3` (zero-initialized `b + 3`) and `b` is `2`.",
          "Undefined behavior: `a` is initialized first using uninitialized `b`.",
        ],
        correctOptionIndex: 3,
        answer: "Undefined behavior: `a` is initialized first using uninitialized `b`.",
        explanation:
          "Because `a` is declared before `b`, C++ evaluates `a(b + 3)` **before** `b(2)`. Reading uninitialized local member `b` produces undefined behavior (compilers emit `-Wreorder` warning, not an error).",
        optionExplanations: [
          "Would hold only if `b` were declared before `a`.",
          "Out-of-order initializer lists are legal C++ (only trigger warnings, not hard errors).",
          "Non-static `int` members of local objects are NOT zero-initialized automatically.",
          "Correct — `a` executes first using indeterminate `b`, causing UB.",
        ],
      },
    },
    {
      id: "su-ctor-4",
      title: "Constructor Chaining (`this()` / `super()`)",
      summary:
        "- In **Java**, `this(...)` calls another constructor in the same class; `super(...)` calls a superclass constructor.\n" +
        "- Whichever is used must be the **very first statement**; omitting both inserts an implicit `super();`.\n" +
        "- C++11+ supports delegating constructors (`A() : A(0) {}`), where no other member initializer may appear alongside the delegation.",
      keyTrap:
        "A Java constructor cannot contain BOTH `this(...)` and `super(...)` directly, and cyclic `this()` chains cause a compile-time error.",
      mcq: {
        id: "su-ctor-q4",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Inside a Java subclass constructor `Child(int x, int y)`, which body compiles validly?",
        options: [
          "`super(x); this(); this.y = y;`",
          "`super(x); this.y = y;`",
          "`this.y = y; super(x);`",
          "`int z = x; this(z);`",
        ],
        correctOptionIndex: 1,
        answer: "`super(x); this.y = y;`",
        explanation:
          "`super(x);` must appear as the very first statement (and cannot coexist directly with `this()`), followed by ordinary field assignments like `this.y = y;`.",
        optionExplanations: [
          "Cannot call both `super(...)` and `this(...)` in the same constructor.",
          "Correct — `super(x);` is statement 1, followed by instance initialization.",
          "`super(x);` cannot appear after another statement.",
          "`this(z);` must be the first statement in the constructor.",
        ],
      },
    },
    {
      id: "su-ctor-5",
      title: "Constructor Execution Order in Inheritance",
      summary:
        "- Construction proceeds **top-down**:\n" +
        "  1. Virtual base classes (depth-first, left-to-right)\n" +
        "  2. Direct non-virtual base classes (left-to-right **inheritance list order**)\n" +
        "  3. Non-static member objects (class declaration order)\n" +
        "  4. Derived constructor body",
      codeSnippet: {
        language: "cpp",
        code: `struct A { A() { cout << "A"; } };
struct B { B() { cout << "B"; } };
struct C : public B, public A {
  C() { cout << "C"; }
};
C obj;`,
        output: "BAC",
      },
      keyTrap:
        "Changing the order of base classes in the constructor initializer list does NOT alter execution order — the class header's inheritance list dictates order.",
      mcq: {
        id: "su-ctor-q5",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What does this C++ program print?",
        codeSnippet: {
          language: "cpp",
          code: `struct X { X() { cout << "X"; } };
struct Y { Y() { cout << "Y"; } };
struct Z : public Y, public X {
  X m;
  Z() : X(), Y(), m() { cout << "Z"; }
};
int main() { Z z; }`,
        },
        options: [
          "YXXZ",
          "XYXZ",
          "ZXYX",
          "XXYZ",
        ],
        correctOptionIndex: 0,
        answer: "YXXZ",
        explanation:
          "Base classes run left-to-right from the class header (`Y`, then `X`), ignoring initializer-list order. Next comes member object `m` (prints `X`), and finally `Z`'s body (prints `Z`): **`YXXZ`**.",
        optionExplanations: [
          "Correct — `Y` base, `X` base, member `m` (`X`), then body `Z`.",
          "Initializer-list order (`X(), Y()`) is ignored in favor of inheritance declaration order (`Y, X`).",
          "Constructors run top-down (bases before derived), not bottom-up.",
          "Member `m` runs after ALL direct base classes finish.",
        ],
      },
    },
    {
      id: "su-ctor-6",
      title: "Destructor Reverse Execution Order",
      summary:
        "- Destruction runs in **exact reverse order** of construction:\n" +
        "  1. Derived destructor body → 2. Members (reverse declaration order) → 3. Direct bases (reverse order) → 4. Virtual bases.\n" +
        "- Local stack objects in the same block are destroyed **LIFO** (last constructed = first destroyed).\n" +
        "- Destructors take **no parameters** and cannot be overloaded.",
      keyTrap:
        "If `A` is constructed before `B`, `~B()` runs completely (including `B`'s bases/members) before `~A()` begins.",
      mcq: {
        id: "su-ctor-q6",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Inside a C++ block, `A a;` is declared first and `B b;` (where `class B : public Base`) is declared second. In what order do destructors run when the block exits?",
        options: [
          "`~A()`, `~Base()`, `~B()`",
          "`~A()`, `~B()`, `~Base()`",
          "`~Base()`, `~B()`, `~A()`",
          "`~B()`, `~Base()`, `~A()`",
        ],
        correctOptionIndex: 3,
        answer: "`~B()`, `~Base()`, `~A()`",
        explanation:
          "Construction order is: `A()`, then `Base()`, then `B()`. Destruction is the **exact mirror reverse**: `~B()`, `~Base()`, `~A()`.",
        optionExplanations: [
          "Destruction is LIFO, not FIFO (`b` must be destroyed before `a`).",
          "Destroys `a` first and runs `~B()`/`~Base()` in construction order instead of reverse.",
          "`~B()` must run before its base destructor `~Base()`.",
          "Correct — exact reverse of construction order (`A`, `Base`, `B`).",
        ],
      },
    },
    {
      id: "su-ctor-7",
      title: "Pure Virtual Destructors",
      summary:
        "- To make a C++ class abstract when no other method fits, declare a **pure virtual destructor**: `virtual ~Base() = 0;`.\n" +
        "- **Crucial difference**: unlike ordinary pure virtual methods, a pure virtual destructor **MUST still have a definition** (`Base::~Base() {}`) outside the class.\n" +
        "- Otherwise the linker fails because derived destructors always invoke `~Base()`.",
      keyTrap:
        "Declaring `virtual ~Base() = 0;` without defining `Base::~Base() {}` causes an `undefined reference` linker error.",
      mcq: {
        id: "su-ctor-q7",
        type: "Conceptual",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Why must a C++ pure virtual destructor (`virtual ~Base() = 0;`) still be given a function definition body?",
        options: [
          "Because destructors cannot be overridden in C++.",
          "Because C++ prohibits abstract classes from having virtual functions.",
          "Because derived class destructors automatically call `~Base()` during teardown, so the linker requires its definition.",
          "So that `Base` objects can still be instantiated directly.",
        ],
        correctOptionIndex: 2,
        answer: "Because derived class destructors automatically call `~Base()` during teardown, so the linker requires its definition.",
        explanation:
          "Unlike normal virtual methods that are replaced by overrides, destructors **chain-call** their base class destructor after finishing their body. Without `Base::~Base() {}`, linking fails.",
        optionExplanations: [
          "Destructors can be overridden/virtual in C++.",
          "Abstract classes routinely contain virtual and pure virtual functions.",
          "Correct — destructor chaining invokes `Base::~Base()`, requiring an actual definition at link time.",
          "A class with a pure virtual destructor remains abstract and cannot be instantiated directly.",
        ],
      },
    },
    {
      id: "su-ctor-8",
      title: "Move Constructor Basics (C++11+)",
      summary:
        "- Move constructor `T(T&& other) noexcept` transfers resource ownership from an rvalue/temporary in **`O(1)` time** (steal pointer, null out `other.ptr`).\n" +
        "- Prevents expensive deep copies when returning or relocating temporaries.\n" +
        "- **Rule of Five**: if you define any of destructor, copy ctor, copy assign, move ctor, or move assign, consider defining/defaulting/deleting all five.",
      keyTrap:
        "Mark move constructors `noexcept` — otherwise `std::vector` falls back to copying during reallocation to keep strong exception safety.",
      mcq: {
        id: "su-ctor-q8",
        type: "Conceptual",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "After `Buffer b = std::move(a);` invokes a properly implemented C++ move constructor, what state must `a`'s heap pointer be left in?",
        options: [
          "Unchanged (still pointing to the same buffer `b` now owns).",
          "`nullptr` (or another valid empty destructible state) so `~a()` does not free `b`'s buffer.",
          "Deleted immediately using `delete[] a.ptr` before assigning to `b`.",
          "Uninitialized garbage to save CPU instructions.",
        ],
        correctOptionIndex: 1,
        answer: "`nullptr` (or another valid empty destructible state) so `~a()` does not free `b`'s buffer.",
        explanation:
          "When `a` later goes out of scope, `~a()` runs. Setting `a.ptr = nullptr` makes `delete[] a.ptr` a safe no-op, ensuring `b` retains sole ownership with no double-free.",
        optionExplanations: [
          "Leaving both pointing to the same buffer causes a double-free crash on destruction.",
          "Correct — moved-from objects must remain valid and safely destructible (`delete[] nullptr` is a no-op).",
          "Deleting the buffer before moving would destroy the very data being transferred to `b`.",
          "Destroying an object with an indeterminate pointer causes undefined behavior.",
        ],
      },
    },
    {
      id: "su-ctor-9",
      title: "Private Constructor & Singleton Pattern",
      summary:
        "- Making a constructor `private` blocks direct external instantiation (`new S()`).\n" +
        "- Common patterns: **Singleton** (one shared instance via `static getInstance()`), **utility classes** (e.g., `java.lang.Math`), and **static factory methods**.\n" +
        "- Meyers' Singleton (`static S inst;` inside `getInstance()`) is guaranteed thread-safe since C++11.",
      keyTrap:
        "In a C++ Singleton, forgetting to delete the copy constructor and copy assignment operator lets callers duplicate the instance via `S copy = S::getInstance();`.",
      mcq: {
        id: "su-ctor-q9",
        type: "Scenario",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "To ensure a C++ Meyers' Singleton cannot be duplicated by callers, what should be done with its copy constructor and copy assignment operator?",
        options: [
          "Declare them `virtual`.",
          "Leave them omitted so the compiler skips generating them.",
          "Declare them `static`.",
          "Declare them `= delete` (or `private` without definition pre-C++11).",
        ],
        correctOptionIndex: 3,
        answer: "Declare them `= delete` (or `private` without definition pre-C++11).",
        explanation:
          "The compiler otherwise auto-generates public copy operations, letting users write `Singleton s2 = Singleton::getInstance();`. Explicitly marking `Singleton(const Singleton&) = delete;` and `operator=(const Singleton&) = delete;` enforces uniqueness.",
        optionExplanations: [
          "Constructors cannot be `virtual`, and making them virtual wouldn't stop copying.",
          "Omitting them lets the compiler implicitly generate public copy operations!",
          "Constructors cannot be `static`.",
          "Correct — `= delete` explicitly blocks copy construction and assignment at compile time.",
        ],
      },
    },
    {
      id: "su-ctor-10",
      title: "Java `finalize()` Deprecated vs `try-with-resources`",
      summary:
        "- Java has no C++-style deterministic destructors.\n" +
        "- `Object.finalize()` was **deprecated in Java 9** (for removal in Java 18) due to unpredictable timing, GC overhead, and accidental object resurrection.\n" +
        "- Preferred replacements: **`try-with-resources`** (`AutoCloseable`) for deterministic cleanup, or `java.lang.ref.Cleaner`.",
      keyTrap:
        "`System.gc()` is only a hint to the JVM — never rely on it or `finalize()` to release sockets, locks, or DB connections.",
      mcq: {
        id: "su-ctor-q10",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Why was `Object.finalize()` deprecated in Java 9 in favor of `try-with-resources`?",
        options: [
          "Its execution timing is non-deterministic, adds GC overhead, risks object resurrection, and cannot guarantee timely resource release.",
          "It could only be invoked manually using `delete obj;`.",
          "It ran synchronously on the calling thread as soon as a variable left scope.",
          "It prevented classes from implementing `AutoCloseable`.",
        ],
        correctOptionIndex: 0,
        answer: "Its execution timing is non-deterministic, adds GC overhead, risks object resurrection, and cannot guarantee timely resource release.",
        explanation:
          "GC might delay or never run `finalize()` before program exit, causing resource exhaustion (open file descriptors/connections) and GC pauses. `try-with-resources` guarantees deterministic `close()` calls.",
        optionExplanations: [
          "Correct — unpredictable timing, overhead, and resurrection flaws led to deprecation.",
          "Java has no `delete` operator.",
          "Synchronous scope-exit cleanup describes C++ RAII / `try-with-resources`, not `finalize()`.",
          "`finalize()` did not block implementing `AutoCloseable`.",
        ],
      },
    },
  ],

  // =========================================================================
  // 5. Exception Handling C++ & Java (10 units)
  // =========================================================================
  "prog-c-exceptions": [
    {
      id: "su-exc-1",
      title: "Checked vs Unchecked Exceptions (Java)",
      summary:
        "- **Checked exceptions** (`Exception` subclasses excluding `RuntimeException`): compiler enforces `try-catch` or `throws` (e.g., `IOException`, `SQLException`, `ClassNotFoundException`).\n" +
        "- **Unchecked exceptions** (`RuntimeException` and `Error` subclasses): not checked at compile time (e.g., `NullPointerException`, `ArithmeticException`).\n" +
        "- **C++ has NO checked exceptions** — dynamic `throw(Type)` specs were removed in C++17.",
      keyTrap:
        "Even though `Error` is a sibling of `Exception` (not a subclass of `RuntimeException`), `Error` IS unchecked in Java.",
      mcq: {
        id: "su-exc-q1",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which of the following is a **checked** exception in Java (must be caught or declared with `throws`)?",
        options: [
          "`NullPointerException`",
          "`ArrayIndexOutOfBoundsException`",
          "`IOException`",
          "`ArithmeticException`",
        ],
        correctOptionIndex: 2,
        answer: "`IOException`",
        explanation:
          "`IOException` extends `Exception` directly (not `RuntimeException`), so Java forces callers to handle it or declare `throws IOException`. All other options extend `RuntimeException` (unchecked).",
        optionExplanations: [
          "`NullPointerException` is a `RuntimeException` (unchecked).",
          "`ArrayIndexOutOfBoundsException` is a `RuntimeException` (unchecked).",
          "Correct — `IOException` is a checked exception enforced by `javac`.",
          "`ArithmeticException` is a `RuntimeException` (unchecked).",
        ],
      },
    },
    {
      id: "su-exc-2",
      title: "`Throwable` Hierarchy (`Error` / `Exception` / `RuntimeException`)",
      summary:
        "- Root of Java's exception tree: `java.lang.Throwable`.\n" +
        "- Two direct children: **`Error`** (serious JVM/environment failures like `OutOfMemoryError`, `StackOverflowError`) and **`Exception`** (app-level conditions, including `RuntimeException`).\n" +
        "- Java can only throw/catch `Throwable` subtypes; C++ can throw **any type** (e.g., `int`, `const char*`).",
      keyTrap:
        "Applications generally should NOT catch `Error` subclasses like `OutOfMemoryError` or `StackOverflowError` because recovery is unreliable.",
      mcq: {
        id: "su-exc-q2",
        type: "Conceptual",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What is the nearest common superclass of `OutOfMemoryError` and `NullPointerException` in Java?",
        options: [
          "`Throwable`",
          "`Exception`",
          "`RuntimeException`",
          "`Error`",
        ],
        correctOptionIndex: 0,
        answer: "`Throwable`",
        explanation:
          "`OutOfMemoryError` extends `VirtualMachineError` → `Error` → `Throwable`. `NullPointerException` extends `RuntimeException` → `Exception` → `Throwable`. Their lowest common ancestor is **`Throwable`**.",
        optionExplanations: [
          "Correct — `Error` and `Exception` branch directly from `java.lang.Throwable`.",
          "`OutOfMemoryError` is NOT a subclass of `Exception`.",
          "Neither `Error` nor checked exceptions extend `RuntimeException`.",
          "`NullPointerException` is an `Exception`, not an `Error`.",
        ],
      },
    },
    {
      id: "su-exc-3",
      title: "`try-catch-finally` & Return Trap",
      summary:
        "- `finally` runs whether an exception occurred or not (skipped only on `System.exit()`, JVM crash, or non-terminating loop).\n" +
        "- A `return` or `throw` **inside `finally`** silently discards any pending return value or exception from `try`/`catch`.\n" +
        "- Modifying a local primitive variable inside `finally` does NOT alter a return value already evaluated in `try`.",
      codeSnippet: {
        language: "java",
        code: `static int f() {
  try { return 1; }
  finally { return 2; }
}`,
        output: "2 (finally's return overrides try's return)",
      },
      keyTrap:
        "Contrast `finally { return 2; }` (returns `2`) with `try { return x; } finally { x = 2; }` (returns the saved original value `1`!).",
      mcq: {
        id: "su-exc-q3",
        type: "Output-Based",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What does `test()` return in Java?",
        codeSnippet: {
          language: "java",
          code: `static int test() {
  int x = 1;
  try {
    return x;
  } finally {
    x = 2;
  }
}`,
        },
        options: [
          "2",
          "0",
          "Compile-time error: unreachable statement in `finally`",
          "1",
        ],
        correctOptionIndex: 3,
        answer: "1",
        explanation:
          "`return x;` evaluates and stores the primitive value **`1`** into the return slot **before** transferring control to `finally`. Reassigning local `x = 2;` does not affect that saved value, and `finally` has no `return` statement, so `1` is returned.",
        optionExplanations: [
          "Would return `2` only if `finally` itself executed `return x;` or `return 2;`.",
          "`x` is initialized to `1`, never `0`.",
          "`finally` always runs before `try`'s `return` completes, so it is reachable.",
          "Correct — `1` is captured before `finally` runs and returned afterward.",
        ],
      },
    },
    {
      id: "su-exc-4",
      title: "Multiple `catch` Ordering Rule",
      summary:
        "- Order `catch` handlers from **most specific (subclass)** to **most general (superclass)**.\n" +
        "- Placing `catch (Exception e)` before `catch (IOException e)` is a **compile-time error** in Java (unreachable catch block).\n" +
        "- In Java 7+ multi-catch (`catch (A | B e)`), `A` and `B` must be disjoint (not parent/child), and `e` is implicitly `final`.",
      keyTrap:
        "In C++, `catch(...)` must always be the **last** handler; placing anything after it fails to compile.",
      mcq: {
        id: "su-exc-q4",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Given `FileNotFoundException extends IOException extends Exception`, which Java `catch` sequence compiles cleanly?",
        options: [
          "`catch (Exception e) {} catch (IOException e) {} catch (FileNotFoundException e) {}`",
          "`catch (FileNotFoundException e) {} catch (IOException e) {} catch (Exception e) {}`",
          "`catch (FileNotFoundException | IOException e) {}`",
          "`catch (IOException e) {} catch (FileNotFoundException e) {}`",
        ],
        correctOptionIndex: 1,
        answer: "`catch (FileNotFoundException e) {} catch (IOException e) {} catch (Exception e) {}`",
        explanation:
          "Specific subclasses must precede their superclasses so every handler remains reachable. Multi-catch alternatives cannot have a subtype relationship.",
        optionExplanations: [
          "`Exception` already catches everything, making both later blocks unreachable (compile error).",
          "Correct — ordered strictly from most specific subclass to most general superclass.",
          "Invalid multi-catch: `FileNotFoundException` is a subclass of `IOException`.",
          "`IOException` swallows `FileNotFoundException`, causing an unreachable catch block error.",
        ],
      },
    },
    {
      id: "su-exc-5",
      title: "`throw` vs `throws` (Java)",
      summary:
        "- **`throw`** (inside a method body) throws **one exception object**: `throw new IllegalArgumentException(\"bad\");`.\n" +
        "- **`throws`** (in a method **signature**) declares comma-separated exception **types** that may propagate to the caller.\n" +
        "- Overriding methods cannot declare **broader** checked exceptions than the overridden superclass method.",
      keyTrap:
        "Remember: `throw` = action + single instance (in body); `throws` = declaration + class list (in header).",
      mcq: {
        id: "su-exc-q5",
        type: "Comparison",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which Java method definition correctly declares propagation of two checked exceptions and raises one inside the body?",
        options: [
          "`void load() throw IOException, SQLException { throws new IOException(); }`",
          "`void load() throws new IOException() { throw IOException; }`",
          "`void load() throws IOException, SQLException { throw new IOException(); }`",
          "`void load() throws IOException { throw new IOException(), new SQLException(); }`",
        ],
        correctOptionIndex: 2,
        answer: "`void load() throws IOException, SQLException { throw new IOException(); }`",
        explanation:
          "The header uses `throws` with a comma-separated list of exception classes, and the body uses `throw` with a single exception instance (`new IOException()`).",
        optionExplanations: [
          "Keywords `throw` and `throws` are swapped.",
          "`throws` takes type names (not `new` instances), and `throw` takes an instance (not a type name).",
          "Correct — proper placement and syntax for both `throws` and `throw`.",
          "`throw` can only throw a single exception instance at a time.",
        ],
      },
    },
    {
      id: "su-exc-6",
      title: "`try-with-resources` & `AutoCloseable`",
      summary:
        "- Java 7+ `try (R1 a = ...; R2 b = ...) { ... }` closes all `AutoCloseable` (or `Closeable`) resources automatically in **reverse declaration order** (`b.close()`, then `a.close()`).\n" +
        "- Closing happens **before** any explicit `catch` or `finally` block.\n" +
        "- If both the `try` body and `close()` throw, the `try` exception is primary and `close()`'s exception is attached via `getSuppressed()`.",
      keyTrap:
        "Automatic `close()` runs **reverse** order AND finishes **before** your `catch` or `finally` block executes.",
      mcq: {
        id: "su-exc-q6",
        type: "Output-Based",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "In `try (R1 a = new R1(); R2 b = new R2()) { body(); } catch (Exception e) {} finally { fin(); }`, assuming no exception occurs, what is the execution order?",
        options: [
          "`body()`, `b.close()`, `a.close()`, `fin()`",
          "`body()`, `a.close()`, `b.close()`, `fin()`",
          "`body()`, `fin()`, `b.close()`, `a.close()`",
          "`body()`, `fin()`, `a.close()`, `b.close()`",
        ],
        correctOptionIndex: 0,
        answer: "`body()`, `b.close()`, `a.close()`, `fin()`",
        explanation:
          "Resources declared in `try-with-resources` close in **LIFO (reverse) order** (`b`, then `a`) immediately upon leaving the `try` block — **before** any `catch` or `finally` runs.",
        optionExplanations: [
          "Correct — reverse close order (`b` then `a`), both before `finally`.",
          "Resources close in reverse declaration order (`b` before `a`), not forward order.",
          "`close()` always finishes before the `finally` block executes.",
          "Wrong on both close order and timing relative to `finally`.",
        ],
      },
    },
    {
      id: "su-exc-7",
      title: "C++ `catch(...)` & Stack Unwinding",
      summary:
        "- When a C++ exception is thrown, **stack unwinding** destroys all fully constructed local automatic objects from the throw site up to the matching `catch` block (powering RAII).\n" +
        "- `catch(...)` catches any exception type and must be the **last** handler.\n" +
        "- Throw by **value**, catch polymorphic exceptions by **`const` reference** (`catch (const std::exception& e)`).",
      keyTrap:
        "If no matching `catch` handler exists, C++ calls `std::terminate()` (whether stack unwinding runs in that case is implementation-defined).",
      mcq: {
        id: "su-exc-q7",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Why is `catch (const std::exception& e)` preferred over `catch (std::exception e)` in C++?",
        options: [
          "Catching by value fails to compile in C++.",
          "Catching by value slices derived exception objects, discarding derived fields and overridden `what()` behavior.",
          "Catching by reference prevents stack unwinding from destroying local objects.",
          "Catching by `const` reference automatically retries the `try` block.",
        ],
        correctOptionIndex: 1,
        answer: "Catching by value slices derived exception objects, discarding derived fields and overridden `what()` behavior.",
        explanation:
          "Catching a polymorphic exception by value copies only the base `std::exception` subobject (**object slicing**) and incurs an unnecessary copy. Catching by `const&` preserves the dynamic type and `what()` override.",
        optionExplanations: [
          "Catching by value compiles cleanly — it is just a slicing/performance bug.",
          "Correct — `const&` avoids object slicing and extra copies.",
          "Stack unwinding always runs before entering the `catch` handler.",
          "Exception handlers never auto-retry `try` blocks.",
        ],
      },
    },
    {
      id: "su-exc-8",
      title: "`noexcept` & Destructor Throwing Trap (C++11+)",
      summary:
        "- `noexcept` promises a function will not emit exceptions; if an exception escapes a `noexcept` function, C++ calls `std::terminate()` directly.\n" +
        "- Since **C++11**, destructors are **implicitly `noexcept(true)`**.\n" +
        "- Throwing during stack unwinding (two active exceptions simultaneously) immediately triggers `std::terminate()`.",
      keyTrap:
        "Always catch and swallow (or log) errors inside destructors — letting an exception escape a destructor in C++11+ calls `std::terminate()`.",
      mcq: {
        id: "su-exc-q8",
        type: "Debugging",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "In C++11 and later, what happens if an exception escapes from a destructor `~Resource()`?",
        options: [
          "The compiler silently ignores the exception and continues cleanup.",
          "The exception is converted into a `nullptr` return code.",
          "Both exceptions are merged into a `std::nested_exception` automatically.",
          "`std::terminate()` is called immediately because destructors are implicitly `noexcept(true)`.",
        ],
        correctOptionIndex: 3,
        answer: "`std::terminate()` is called immediately because destructors are implicitly `noexcept(true)`.",
        explanation:
          "Starting with C++11, destructors default to `noexcept(true)`. Any exception that leaves a destructor violates `noexcept` and immediately calls `std::terminate()` (crashing the process).",
        optionExplanations: [
          "Exceptions are never silently swallowed by the runtime.",
          "Destructors have no return value.",
          "C++ does not automatically merge escaping destructor exceptions.",
          "Correct — implicit `noexcept(true)` causes `std::terminate()` if an exception escapes.",
        ],
      },
    },
    {
      id: "su-exc-9",
      title: "Custom Exceptions (C++ & Java)",
      summary:
        "- **Java checked custom exception**: extend `Exception` (pass message via `super(msg)`).\n" +
        "- **Java unchecked custom exception**: extend `RuntimeException`.\n" +
        "- **C++ custom exception**: inherit publicly from `std::exception` (or `std::runtime_error`) and override `const char* what() const noexcept override`.",
      keyTrap:
        "Extending `Exception` directly creates a **checked** exception in Java — extend `RuntimeException` when you want an unchecked custom exception.",
      mcq: {
        id: "su-exc-q9",
        type: "Conceptual",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which class should a developer extend in Java to create a custom **unchecked** exception?",
        options: [
          "`RuntimeException`",
          "`Exception`",
          "`Throwable`",
          "`IOException`",
        ],
        correctOptionIndex: 0,
        answer: "`RuntimeException`",
        explanation:
          "Only `RuntimeException` (and `Error`, reserved for JVM failures) are unchecked in Java. Extending `Exception` or `Throwable` produces a **checked** exception.",
        optionExplanations: [
          "Correct — subclasses of `RuntimeException` are unchecked.",
          "Extending `Exception` directly creates a **checked** exception.",
          "Extending `Throwable` directly also creates a checked exception (and violates Java convention).",
          "`IOException` is itself a checked exception.",
        ],
      },
    },
    {
      id: "su-exc-10",
      title: "Re-throwing & Exception Chaining",
      summary:
        "- In **C++**, use bare **`throw;`** inside a `catch` block to re-throw the **original dynamic exception** unchanged.\n" +
        "- Writing `throw e;` copies the static type of `e` (slicing derived exception info!).\n" +
        "- In **Java**, chain exceptions via `throw new ServiceException(\"msg\", cause);` so `getCause()` retains the root stack trace.",
      keyTrap:
        "Inside C++ `catch (const Base& e)`, `throw e;` slices off derived data — always use bare `throw;` to re-throw.",
      mcq: {
        id: "su-exc-q10",
        type: "Output-Based",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "A `Derived` exception is caught by `catch (const Base& e)` in C++. How does `throw;` differ from `throw e;`?",
        options: [
          "Both behave identically.",
          "`throw;` slices the exception to `Base`, while `throw e;` preserves `Derived`.",
          "`throw;` re-throws the original `Derived` object intact; `throw e;` copies and slices it to static type `Base`.",
          "`throw;` is a syntax error inside a `catch` block.",
        ],
        correctOptionIndex: 2,
        answer: "`throw;` re-throws the original `Derived` object intact; `throw e;` copies and slices it to static type `Base`.",
        explanation:
          "Bare `throw;` resumes propagation of the currently active exception object with its full dynamic type (`Derived`). `throw e;` constructs a brand-new copy of `e`'s **static type (`Base`)**, slicing off derived state.",
        optionExplanations: [
          "They differ crucially in dynamic type preservation.",
          "This swaps the two behaviors.",
          "Correct — bare `throw;` keeps the active `Derived` exception; `throw e;` slices it to `Base`.",
          "Bare `throw;` is legal specifically when an exception is currently active (inside a `catch` handler; outside one it calls `std::terminate()`).",
        ],
      },
    },
  ],

  // =========================================================================
  // 6. String Manipulation (C / C++ / Java) & Regex (10 units)
  // =========================================================================
  "sebi-string-manipulation": [
    {
      id: "su-str-1",
      title: "C `char[]` & Null Terminator `'\\0'`",
      summary:
        "- C strings are `char` arrays terminated by the null character **`'\\0'`** (ASCII `0`).\n" +
        "- The literal `\"SEBI\"` requires **5 bytes**: `'S','E','B','I','\\0'`.\n" +
        "- Standard string functions (`printf(\"%s\")`, `strlen`, `strcpy`) stop at the **first** `'\\0'`.",
      codeSnippet: {
        language: "c",
        code: `char s[] = "AB\\0CD";
printf("%s %zu", s, strlen(s));`,
        output: "AB 2",
      },
      keyTrap:
        "Even if extra characters follow `'\\0'` inside a `char[]` array, `printf(\"%s\")` and `strlen()` stop immediately at the first `'\\0'`.",
      mcq: {
        id: "su-str-q1",
        type: "Output-Based",
        difficulty: "Beginner",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What does this C code print?",
        codeSnippet: {
          language: "c",
          code: `char s[5] = {'A', 'B', '\\0', 'C', 'D'};
printf("%s", s);`,
        },
        options: [
          "ABCD",
          "AB",
          "AB CD",
          "Compile-time error: embedded null terminator",
        ],
        correctOptionIndex: 1,
        answer: "AB",
        explanation:
          "`printf(\"%s\", s)` prints characters sequentially starting from `s[0]` until it hits the first `'\\0'` at index `2`, outputting **`AB`**.",
        optionExplanations: [
          "Does not skip over `'\\0'`.",
          "Correct — stops immediately at `s[2] == '\\0'`.",
          "Does not render `'\\0'` as a space.",
          "Embedded `'\\0'` inside a char array initializer is completely legal C.",
        ],
      },
    },
    {
      id: "su-str-2",
      title: "`strlen` vs `sizeof` Trap (C)",
      summary:
        "- **`strlen(s)`**: runtime **`O(n)`** library function counting chars **before** the first `'\\0'`.\n" +
        "- **`sizeof(s)`**: compile-time operator returning total allocated bytes — includes `'\\0'` for `char s[]`!\n" +
        "- For a **`char* p`**, `sizeof(p)` returns the **pointer size** (8 bytes on 64-bit), NOT the string length!",
      codeSnippet: {
        language: "c",
        code: `char a[] = "SEBI";
char* p = a;
// 64-bit: strlen(a)=4, sizeof(a)=5, sizeof(p)=8`,
        output: "4, 5, 8",
      },
      keyTrap:
        "When a `char[]` array is passed to a function parameter `void f(char s[])`, it decays to `char*`, so `sizeof(s)` inside `f` gives pointer size (8 bytes on 64-bit), not array size!",
      mcq: {
        id: "su-str-q2",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "On a 64-bit system, `char str[] = \"CODE\"; char *p = str;`. What are `sizeof(str)`, `strlen(str)`, and `sizeof(p)` respectively?",
        options: [
          "4, 4, 4",
          "5, 5, 8",
          "4, 5, 8",
          "5, 4, 8",
        ],
        correctOptionIndex: 3,
        answer: "5, 4, 8",
        explanation:
          "`str` holds 4 chars + `'\\0'` → `sizeof(str) == 5`. `strlen(str)` excludes `'\\0'` → `4`. `p` is a pointer on 64-bit → `sizeof(p) == 8`.",
        optionExplanations: [
          "Misses the null terminator in `sizeof(str)` and confuses pointer size with string length.",
          "`strlen` does NOT count `'\\0'`.",
          "Swaps `sizeof(str)` and `strlen(str)`.",
          "Correct — array size `5` (with `'\\0'`), string length `4`, 64-bit pointer size `8`.",
        ],
      },
    },
    {
      id: "su-str-3",
      title: "`strcpy` / `strcmp` / `strcat` / `strncpy` Pitfalls (C)",
      summary:
        "- `strcpy` / `strcat` perform **no bounds checking** (classic buffer-overflow vulnerability).\n" +
        "- `strcmp(a, b)` returns **`0` if equal**, `< 0` if `a < b`, `> 0` if `a > b` (unsigned char lexicographic order).\n" +
        "- `strncpy(dst, src, n)` copies at most `n` bytes and does **NOT append `'\\0'`** if `strlen(src) >= n`!",
      keyTrap:
        "Writing `if (strcmp(a, b))` triggers when strings are **different** (non-zero is truthy) — always write `if (strcmp(a, b) == 0)` for equality.",
      mcq: {
        id: "su-str-q3",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What is true about `char dst[5]; strncpy(dst, \"HELLO\", 4);` in C?",
        options: [
          "`dst` is guaranteed to hold `\"HELL\\0\"` automatically.",
          "`strncpy` throws a bounds error because `\"HELLO\"` exceeds 4 characters.",
          "`dst` receives `'H','E','L','L'` with NO trailing `'\\0'` written by `strncpy`.",
          "`strncpy` leaves `dst` unchanged if `src` is longer than `n`.",
        ],
        correctOptionIndex: 2,
        answer: "`dst` receives `'H','E','L','L'` with NO trailing `'\\0'` written by `strncpy`.",
        explanation:
          "Because `strlen(\"HELLO\") >= 4`, `strncpy` copies exactly the first 4 bytes and stops without null-terminating `dst`. You must explicitly write `dst[4] = '\\0';`.",
        optionExplanations: [
          "The classic `strncpy` pitfall: it does NOT add `'\\0'` when `n` bytes are exhausted before hitting `'\\0'`.",
          "C has no runtime exception mechanism for `strncpy`.",
          "Correct — explicit manual null-termination (`dst[4] = '\\0';`) is mandatory.",
          "It truncates to `n` bytes rather than skipping the copy.",
        ],
      },
    },
    {
      id: "su-str-4",
      title: "C++ `std::string` Mutability & `c_str()`",
      summary:
        "- Unlike Java `String`, C++ `std::string` is **mutable** (`s[0] = 'X'`, `s.push_back('!')` is amortized `O(1)`), supports `==` content comparison, and tracks length in `O(1)` (`s.size()`).\n" +
        "- `s.c_str()` returns a null-terminated `const char*` view into `s`'s buffer.\n" +
        "- Any mutating operation that reallocates `s` invalidates pointers returned earlier by `c_str()`.",
      keyTrap:
        "Never store `const char* p = s.c_str();` and keep using `p` after modifying `s` (or after `s` goes out of scope) — `p` becomes a dangling pointer.",
      mcq: {
        id: "su-str-q4",
        type: "Debugging",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "A C++ program saves `const char* p = s.c_str();`, appends 1,000 characters to `s`, and then calls `printf(\"%s\", p);`. What happens?",
        options: [
          "Undefined behavior — `append` may reallocate `s`'s buffer, leaving `p` dangling.",
          "`p` automatically updates to point to the new 1,000+ char buffer.",
          "Compile-time error because `c_str()` forbids mutating `s` afterward.",
          "`p` is guaranteed to print the exact original string safely forever.",
        ],
        correctOptionIndex: 0,
        answer: "Undefined behavior — `append` may reallocate `s`'s buffer, leaving `p` dangling.",
        explanation:
          "The C++ standard states that calling any non-`const` mutating member function (like `append`) invalidates pointers previously obtained from `c_str()` or `data()` if reallocation occurs (and even without reallocation, modifying `s` invalidates the pointer contract).",
        optionExplanations: [
          "Correct — `p` becomes a dangling pointer if `s` reallocates its internal heap buffer.",
          "Raw `const char*` pointers never auto-update on buffer reallocation.",
          "C++ allows mutating `s`; the bug appears at runtime.",
          "Reallocation frees the old buffer, so reading `p` is use-after-free (UB).",
        ],
      },
    },
    {
      id: "su-str-5",
      title: "Java `String` Immutability & String Pool",
      summary:
        "- Java `String` objects are **immutable** (safe for hashing, thread-sharing, and security). Methods like `concat()`, `replace()`, and `toLowerCase()` return a **new `String`**.\n" +
        "- String **literals** (`\"abc\"`) are deduplicated in the **String Constant Pool** (stored in the heap since Java 7).\n" +
        "- `new String(\"abc\")` always forces allocation of a separate heap object outside the pool.",
      codeSnippet: {
        language: "java",
        code: `String s = "hi";
s.concat("!"); // return value ignored!
System.out.print(s);`,
        output: "hi",
      },
      keyTrap:
        "Ignoring the return value of `s.toLowerCase()` or `s.replace(...)` leaves `s` completely unchanged because Java `String` is immutable.",
      mcq: {
        id: "su-str-q5",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What does this Java snippet print?",
        codeSnippet: {
          language: "java",
          code: `String a = "SEBI";
a.toLowerCase();
a.replace('S', 'X');
System.out.println(a);`,
        },
        options: [
          "sebi",
          "xebi",
          "XEBI",
          "SEBI",
        ],
        correctOptionIndex: 3,
        answer: "SEBI",
        explanation:
          "Java `String` is **immutable**. Both `toLowerCase()` and `replace()` return brand-new `String` instances that are discarded because nothing assigns them back to `a`. `a` still references `\"SEBI\"`.",
        optionExplanations: [
          "Would print `sebi` only if `a = a.toLowerCase();` were written.",
          "Neither result is reassigned to `a`.",
          "The returned `\"XEBI\"` string is discarded.",
          "Correct — original `\"SEBI\"` remains untouched.",
        ],
      },
    },
    {
      id: "su-str-6",
      title: "`==` vs `.equals()` & `intern()` (Java)",
      summary:
        "- `==` checks **reference identity** (same object address); `.equals()` checks **character content**.\n" +
        "- Compile-time constant expressions (`\"a\" + \"b\"`) fold into the String Pool literal `\"ab\"`.\n" +
        "- Runtime concatenation (`s2 + \"b\"` where `s2` is non-`final`) allocates a **new heap `String`**; calling `.intern()` returns the canonical pooled reference.",
      codeSnippet: {
        language: "java",
        code: `String a = "hi";
String b = new String("hi");
// (a == b) -> false | a.equals(b) -> true | (a == b.intern()) -> true`,
        output: "false, true, true",
      },
      keyTrap:
        "`\"a\" + \"b\"` uses the String Pool (`==` is `true`), whereas `s2 + \"b\"` with a non-`final` variable happens at runtime (`==` is `false`).",
      mcq: {
        id: "su-str-q6",
        type: "Output-Based",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "What do `(s1 == s3)` and `(s1 == s4)` print in Java?",
        codeSnippet: {
          language: "java",
          code: `String s1 = "ab";
String s2 = "a";
String s3 = s2 + "b";
String s4 = "a" + "b";
System.out.println((s1 == s3) + " " + (s1 == s4));`,
        },
        options: [
          "true true",
          "false true",
          "false false",
          "true false",
        ],
        correctOptionIndex: 1,
        answer: "false true",
        explanation:
          "`s2` is a non-`final` variable, so `s2 + \"b\"` runs at runtime and creates a **new heap object** (`s1 == s3` is `false`). `\"a\" + \"b\"` is a compile-time constant expression folded to pooled literal `\"ab\"` (`s1 == s4` is `true`).",
        optionExplanations: [
          "`s2 + \"b\"` is not constant-folded because `s2` is not `final`.",
          "Correct — runtime concat creates a new object (`false`), constant folding reuses the pool (`true`).",
          "Constant concatenation `\"a\" + \"b\"` definitely reuses the String Pool literal.",
          "Reverses the two results.",
        ],
      },
    },
    {
      id: "su-str-7",
      title: "`StringBuilder` vs `StringBuffer` vs `String` Complexity",
      summary:
        "- Appending `n` single chars in a loop:\n" +
        "  - `String` (`s += ch`): copies full buffer every step → **`O(n^2)` time** and `n` intermediate objects.\n" +
        "  - `StringBuilder` / `StringBuffer`: resizable char/byte array → **amortized `O(n)` total**.\n" +
        "- `StringBuilder` is **unsynchronized** (faster, single-threaded); `StringBuffer` is **synchronized** (thread-safe).",
      keyTrap:
        "`StringBuilder` does NOT override `equals()` — calling `new StringBuilder(\"x\").equals(new StringBuilder(\"x\"))` returns `false` (reference equality)!",
      mcq: {
        id: "su-str-q7",
        type: "Comparison",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Inside a single-threaded Java method, you append 100,000 characters one by one in a loop. Which choice gives the best performance and time complexity?",
        options: [
          "`StringBuilder` — amortized `O(n)` total time (unsynchronized)",
          "`String` with `+=` — `O(n)` total time",
          "`StringBuffer` — strictly faster than `StringBuilder` due to synchronization",
          "`StringBuilder` — `O(n^2)` worst-case total time",
        ],
        correctOptionIndex: 0,
        answer: "`StringBuilder` — amortized `O(n)` total time (unsynchronized)",
        explanation:
          "`StringBuilder` uses a doubling resizable backing buffer, yielding amortized **`O(1)` per append (`O(n)` total)** without `StringBuffer`'s lock overhead.",
        optionExplanations: [
          "Correct — mutable doubling buffer with zero synchronization overhead.",
          "`String` is immutable, so `n` single-char appends copy `1+2+...+n = O(n^2)` characters.",
          "Synchronization in `StringBuffer` adds overhead when only one thread accesses it.",
          "Doubling capacity guarantees amortized `O(n)` total time, not `O(n^2)`.",
        ],
      },
    },
    {
      id: "su-str-8",
      title: "Substring, Reverse, Anagram & Palindrome Idioms",
      summary:
        "- **Java** `s.substring(start, end)`: `start` inclusive, **`end` exclusive** (length = `end - start`).\n" +
        "- **C++** `s.substr(pos, len)`: second argument is **character count (length)**, NOT end index!\n" +
        "- **Anagram**: sort (`O(n log n)`) or frequency array (`O(n)` time, `O(1)` space for fixed alphabet). **Palindrome**: two-pointer scan (`O(n)` time, `O(1)` space).",
      keyTrap:
        "Confusing Java's `(start, endIndex)` with C++'s `(start, length)` is one of the most frequent cross-language MCQ traps.",
      mcq: {
        id: "su-str-q8",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "For `s = \"EXAMINER\"`, what do Java `s.substring(2, 5)` and C++ `s.substr(2, 5)` return respectively?",
        options: [
          "`\"AMIN\"` and `\"AMIN\"`",
          "`\"AMINE\"` and `\"AMI\"`",
          "`\"AMI\"` and `\"AMINE\"`",
          "`\"AMI\"` and `\"AMI\"`",
        ],
        correctOptionIndex: 2,
        answer: "`\"AMI\"` and `\"AMINE\"`",
        explanation:
          "Indices of `\"EXAMINER\"`: `0:E, 1:X, 2:A, 3:M, 4:I, 5:N, 6:E, 7:R`. Java `substring(2, 5)` takes indices `2, 3, 4` → **`\"AMI\"`**. C++ `substr(2, 5)` takes `5` chars starting at index `2` (`2..6`) → **`\"AMINE\"`**.",
        optionExplanations: [
          "Java's end index `5` is exclusive, and C++ takes 5 characters, not 4.",
          "Swaps Java's and C++'s second-parameter conventions.",
          "Correct — Java uses `(start, endExclusive)` and C++ uses `(start, count)`.",
          "Misses that C++'s second parameter is length `5`, not end index `5`.",
        ],
      },
    },
    {
      id: "su-str-9",
      title: "Regex Quantifiers, Anchors & Character Classes",
      summary:
        "- **Anchors**: `^` start of string, `$` end (`[^0-9]` inside brackets means **negation**!).\n" +
        "- **Quantifiers**: `*` (0+), `+` (1+), `?` (0 or 1; also turns greedy quantifiers lazy, e.g., `.*?`), `{m,n}` (m to n).\n" +
        "- **Classes**: `\\d` digit, `\\w` word char `[a-zA-Z0-9_]`, `\\s` whitespace; uppercase `\\D`, `\\W`, `\\S` negate them.",
      keyTrap:
        "`.` matches any single character (except newline by default) — to match a literal period, escape it as `\\.` (in a Java string literal: `\"\\\\.\"`).",
      mcq: {
        id: "su-str-q9",
        type: "Code-Tracing",
        difficulty: "Intermediate",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which regex strictly matches a string consisting of **only** one or more ASCII digits from start to end (accepts `\"405\"`, rejects `\"40a5\"` and `\"\"`)?",
        options: [
          "`^\\d*$`",
          "`^\\d+$`",
          "`\\d+`",
          "`^[^\\d]+$`",
        ],
        correctOptionIndex: 1,
        answer: "`^\\d+$`",
        explanation:
          "`^` and `$` anchor the entire string, `\\d` matches `[0-9]`, and `+` requires **at least one** digit (rejecting `\"\"`).",
        optionExplanations: [
          "`*` allows zero digits, so it wrongly accepts the empty string `\"\"`.",
          "Correct — anchored start-to-end, requiring 1 or more digits.",
          "Missing `^` and `$` lets partial matches succeed (e.g., matches `\"40\"` inside `\"40a5\"`).",
          "`[^\\d]` negates digits, matching only non-digits.",
        ],
      },
    },
    {
      id: "su-str-10",
      title: "Pattern Matching: Naive vs KMP vs Rabin-Karp",
      summary:
        "For text length `n` and pattern length `m`:\n" +
        "- **Naive**: worst **`O(n*m)`**, space `O(1)`.\n" +
        "- **KMP** (LPS prefix table): guaranteed worst **`O(n + m)`**, space `O(m)` — text index `i` never moves backward.\n" +
        "- **Rabin-Karp** (rolling hash): average `O(n + m)`, worst **`O(n*m)`** (spurious hash collisions), space `O(1)` — great for multi-pattern search.",
      keyTrap:
        "For KMP pattern `\"ABAB\"`, the LPS (longest proper prefix also a suffix) table is `[0, 0, 1, 2]`, never counting the full string as its own proper prefix.",
      mcq: {
        id: "su-str-q10",
        type: "Comparison",
        difficulty: "Advanced",
        sourceLabel: "Practice (Exam-Pattern)",
        question: "Which string-matching algorithm guarantees **`O(n + m)` worst-case** time complexity using `O(m)` auxiliary space?",
        options: [
          "Naive sliding window search",
          "Rabin-Karp rolling hash search",
          "Brute-force character comparison with early exit",
          "Knuth-Morris-Pratt (KMP)",
        ],
        correctOptionIndex: 3,
        answer: "Knuth-Morris-Pratt (KMP)",
        explanation:
          "KMP precomputes the **LPS (longest proper prefix-suffix)** array of length `m` in `O(m)` time and scans the text in `O(n)` time without ever backtracking the text pointer — guaranteeing **`O(n + m)`** worst-case time.",
        optionExplanations: [
          "Naive search degrades to `O(n*m)` on repetitive text like `\"aaaa...ab\"`.",
          "Rabin-Karp achieves `O(n + m)` on average, but degrades to `O(n*m)` when hash collisions occur.",
          "Early exit only helps on average mismatches; worst case stays `O(n*m)`.",
          "Correct — KMP guarantees linear `O(n + m)` worst-case time with `O(m)` LPS space.",
        ],
      },
    },
  ],
};
