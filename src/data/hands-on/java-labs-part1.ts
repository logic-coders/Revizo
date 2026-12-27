import type { HandsOnLab } from "@/types";

export const JAVA_LABS_PART1: Record<string, HandsOnLab> = {
  "jdk-jre-jvm-bytecode": {
    title: "Diagnose UnsupportedClassVersionError & Inspect Bytecode",
    mode: "cli-lab",
    difficulty: "Beginner",
    estimatedMins: 8,
    scenario:
      "After a CI upgrade, your service crashes at startup with `java.lang.UnsupportedClassVersionError: com/revizo/OrderService has been compiled by a more recent version of the Java Runtime (class file version 65.0), this version of the Java Runtime only recognizes class file versions up to 61.0`. You need to inspect the compiled `.class` file, verify bytecode instructions, and rebuild targeting JDK 17 (`61.0`).",
    language: "bash",
    starterCode: `# 1. Check active runtime and compiler versions
java -version
# TODO: check javac version too

# 2. Inspect OrderService.class major version & bytecode
# TODO: run javap with verbose + bytecode + private member flags

# 3. Recompile cleanly targeting Java 17 bytecode (major version 61)
javac OrderService.java

# 4. Run JVM with explicit heap ceiling and classloading trace disabled
java OrderService`,
    tasks: [
      "Verify both `java` and `javac` versions and inspect `OrderService.class` bytecode and major version using `javap -v -c -p`.",
      "Recompile `OrderService.java` targeting JDK 17 API + bytecode using `--release 17` (not just `-source/-target`).",
      "Launch `OrderService` with an explicit heap cap (`-Xmx256m`) and print class/GC diagnostics if needed (e.g., `-Xlog:class+load=info`).",
    ],
    hints: [
      "Class file major version `65` is JDK 21 and `61` is JDK 17. `javap -v -c -p` prints the major version, constant pool, and disassembled opcodes.",
      "Prefer `javac --release 17` over `-target 17` alone because `--release` also restricts you from linking against JDK 21-only stdlib APIs.",
    ],
    checks: [
      {
        label: "Uses `javap` with bytecode/verbose inspection (`-c`, `-v`, or `-p`)",
        pattern: "javap\\s+[^\\n]*-(?=[^\\n]*[cv])",
      },
      {
        label: "Compiles using `--release 17` for cross-JDK API + bytecode safety",
        pattern: "javac\\s+[^\\n]*--release\\s+17",
      },
      {
        label: "Checks `javac -version` and launches JVM with `-Xmx` memory limit",
        pattern: "javac\\s+-version[\\s\\S]*java\\s+[^\\n]*-Xmx\\d+[mMgG]",
      },
    ],
    solutionCode: `# 1. Confirm both JRE/runtime and JDK compiler versions
java -version
javac -version

# 2. Inspect class file major version (61 = JDK 17, 65 = JDK 21) and opcodes
javap -v -c -p OrderService.class | grep -E "major version|public|invoke"

# 3. Recompile targeting JDK 17 APIs and bytecode format (major version 61)
javac --release 17 OrderService.java

# 4. Run on JDK 17 JVM with explicit heap limit and class verification
java -Xmx256m -Xlog:class+load=info OrderService`,
    solutionExplanation:
      "The JVM executes platform-independent `.class` bytecode, not source code. Each JDK defines a class file major version (`44 + JDK_version`: JDK 17 = `61`, JDK 21 = `65`). Using `javac --release 17` locks both bytecode version and standard-library APIs, preventing `UnsupportedClassVersionError` and `NoSuchMethodError` in production. `javap -v -c -p` reveals the exact major version, constant pool, and JVM instructions (`invokevirtual`, `invokedynamic`, etc.).",
    expectedOutput: `openjdk version "17.0.16"
javac 17.0.16
  major version: 61
  public class OrderService
    Code:
      0: invokevirtual #7 // Method computeTotal:()I
OrderService started on JVM 17`,
    runLocally: "javac --release 17 Main.java && javap -c -p Main.class && java -Xmx256m Main",
  },

  "primitives-wrappers-casting": {
    title: "Fix Integer Cache Trap, Unboxing NPE & Overflow Bug",
    mode: "debug-incident",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "Your checkout validator works in unit tests with `userId = 42` and small quantities, but fails in staging: two equal `userId = 1000` values fail to match, a missing discount coupon throws `NullPointerException`, and calculating bytes for a 3 GiB upload wraps to a negative number.",
    language: "java",
    starterCode: `public class Main {
    static boolean isSameUser(Integer a, Integer b) {
        // BUG 1: passes for -128..127, fails for 1000!
        return a == b;
    }

    static int applyDiscount(int priceCents, Integer couponCents) {
        // BUG 2: unboxing null throws NullPointerException
        return priceCents - couponCents;
    }

    static long bytesForUpload(int gigabytes) {
        // BUG 3: int * int overflows BEFORE widening to long
        return gigabytes * 1024 * 1024 * 1024;
    }

    public static void main(String[] args) {
        Integer u1 = 1000;
        Integer u2 = 1000;
        System.out.println("Same user (1000): " + isSameUser(u1, u2));
        System.out.println("Discounted: " + applyDiscount(5000, null));
        System.out.println("3 GiB bytes: " + bytesForUpload(3));
    }
}`,
    tasks: [
      "Fix `isSameUser` to compare boxed `Integer` values safely with `Objects.equals` (never `==`).",
      "Guard `couponCents` against `null` before unboxing in `applyDiscount`.",
      "Promote the multiplication in `bytesForUpload` to `long` (`1024L`) before multiplying so 3 GiB does not overflow `int`.",
    ],
    hints: [
      "`Integer.valueOf(int)` caches instances from `-128` to `127`. Outside that range, autoboxing creates distinct objects so `==` compares references instead of values.",
      "Use `1024L` (or cast `(long) gigabytes`) on the leftmost operand so Java performs 64-bit multiplication.",
    ],
    checks: [
      {
        label: "Uses `Objects.equals` or `.equals(` for wrapper comparison (not `a == b`)",
        pattern: "(Objects\\.equals\\s*\\(\\s*a\\s*,\\s*b\\s*\\)|a\\.equals\\s*\\(\\s*b\\s*\\))",
        forbidPattern: "return\\s+a\\s*==\\s*b",
      },
      {
        label: "Handles `null` before unboxing `couponCents`",
        pattern: "couponCents\\s*==\\s*null|couponCents\\s*!=\\s*null|Objects\\.requireNonNullElse|Optional\\.ofNullable",
      },
      {
        label: "Prevents `int` overflow using `long` literal/cast in `bytesForUpload`",
        pattern: "(1024L|\\(long\\)\\s*gigabytes|gigabytes\\s*\\*\\s*1024L)",
      },
    ],
    solutionCode: `import java.util.Objects;

public class Main {
    static boolean isSameUser(Integer a, Integer b) {
        return Objects.equals(a, b);
    }

    static int applyDiscount(int priceCents, Integer couponCents) {
        int discount = (couponCents != null) ? couponCents : 0;
        return Math.max(0, priceCents - discount);
    }

    static long bytesForUpload(int gigabytes) {
        return (long) gigabytes * 1024L * 1024L * 1024L;
    }

    public static void main(String[] args) {
        Integer u1 = 1000;
        Integer u2 = 1000;
        System.out.println("Same user (1000): " + isSameUser(u1, u2));
        System.out.println("Discounted: " + applyDiscount(5000, null));
        System.out.println("3 GiB bytes: " + bytesForUpload(3));
    }
}`,
    solutionExplanation:
      "`==` on wrapper objects compares references; it only appears to work between `-128` and `127` due to the JVM's `IntegerCache`. `Objects.equals(a, b)` is null-safe and checks numeric equality. Unboxing a `null` wrapper calls `.intValue()` implicitly, throwing NPE—guard it explicitly. Finally, arithmetic happens in the operands' type before widening assignment, so casting to `long` or using `1024L` avoids silent 32-bit wraparound.",
    expectedOutput: `Same user (1000): true
Discounted: 5000
3 GiB bytes: 3221225472`,
    runLocally: "javac Main.java && java Main",
  },

  "objects-constructors-keywords": {
    title: "Refactor Constructors with this()/super() Chaining & final Fields",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "A `ServiceEndpoint` class and its base class `BaseConfig` suffer from duplicated constructor validation, mutable configuration fields that allow inconsistent state after construction, and a missing `super(...)` call.",
    language: "java",
    starterCode: `class BaseConfig {
    protected final String env;

    BaseConfig(String env) {
        this.env = env;
    }
}

class ServiceEndpoint extends BaseConfig {
    // TODO: make fields final to guarantee valid state after construction
    String host;
    int port;
    boolean tls;

    ServiceEndpoint(String host) {
        // BUG: duplicates logic instead of chaining via this(...)
        super("prod");
        this.host = host;
        this.port = 443;
        this.tls = true;
    }

    ServiceEndpoint(String host, int port) {
        super("prod");
        this.host = host;
        this.port = port;
        this.tls = (port == 443);
    }

    // TODO: add canonical constructor (env, host, port, tls) with validation
}

public class Main {
    public static void main(String[] args) {
        ServiceEndpoint ep = new ServiceEndpoint("api.revizo.dev");
        System.out.println(ep.env + " -> " + (ep.tls ? "https://" : "http://") + ep.host + ":" + ep.port);
    }
}`,
    tasks: [
      "Declare `host`, `port`, and `tls` as `private final` (with getters or `toString()`).",
      "Create a single canonical constructor calling `super(env)` and validating `host` and `port`.",
      "Chain the shorter overloaded constructors to the canonical one using `this(...)` to eliminate duplication.",
    ],
    hints: [
      "In Java, either `this(...)` or `super(...)` must be the very first statement of a constructor—never both in the same constructor.",
      "Validate `Objects.requireNonNull(host)` and port range (`port < 1 || port > 65535`) inside the canonical constructor so every overload inherits the checks.",
    ],
    checks: [
      {
        label: "Uses `private final` for `host`, `port`, and `tls` fields",
        pattern: "private\\s+final\\s+String\\s+host;[\\s\\S]*private\\s+final\\s+int\\s+port;[\\s\\S]*private\\s+final\\s+boolean\\s+tls;",
      },
      {
        label: "Chains overloaded constructors with `this(...)`",
        pattern: "this\\s*\\(\\s*\"prod\"\\s*,\\s*host\\s*,",
      },
      {
        label: "Calls `super(env)` in the canonical constructor and validates arguments",
        pattern: "super\\s*\\(\\s*env\\s*\\)[\\s\\S]*(requireNonNull|IllegalArgumentException)",
      },
    ],
    solutionCode: `import java.util.Objects;

class BaseConfig {
    protected final String env;

    BaseConfig(String env) {
        this.env = Objects.requireNonNull(env, "env must not be null");
    }
}

class ServiceEndpoint extends BaseConfig {
    private final String host;
    private final int port;
    private final boolean tls;

    ServiceEndpoint(String host) {
        this(host, 443);
    }

    ServiceEndpoint(String host, int port) {
        this("prod", host, port, port == 443);
    }

    ServiceEndpoint(String env, String host, int port, boolean tls) {
        super(env);
        if (port < 1 || port > 65535) {
            throw new IllegalArgumentException("Invalid port: " + port);
        }
        this.host = Objects.requireNonNull(host, "host must not be null");
        this.port = port;
        this.tls = tls;
    }

    String toUrl() {
        return env + " -> " + (tls ? "https://" : "http://") + host + ":" + port;
    }
}

public class Main {
    public static void main(String[] args) {
        ServiceEndpoint ep = new ServiceEndpoint("api.revizo.dev");
        System.out.println(ep.toUrl());
    }
}`,
    solutionExplanation:
      "Telescoping constructors chained through `this(...)` into a single canonical constructor centralize validation and ensure `super(env)` initializes parent state once. Marking fields `private final` enforces immutability and guarantees safe publication across threads once the constructor finishes.",
    expectedOutput: "prod -> https://api.revizo.dev:443",
    runLocally: "javac Main.java && java Main",
  },

  "pass-by-value-semantics": {
    title: "Fix Pass-by-Value Swap & Unintended Reference Aliasing",
    mode: "debug-incident",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "A junior engineer expected `swapRefs(primary, fallback)` to swap caller variables and assumed passing `List<String> roles` to a permission checker wouldn't mutate the caller's session list. Fix both bugs respecting Java's strict pass-by-value semantics.",
    language: "java",
    starterCode: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

record Pair<T>(T first, T second) {}

public class Main {
    // BUG 1: reassigning parameter references never affects the caller
    static void swapRefs(String a, String b) {
        String tmp = a;
        a = b;
        b = tmp;
    }

    // BUG 2: mutating the passed List aliases & corrupts the caller's session roles
    static List<String> withTempAdmin(List<String> sessionRoles) {
        sessionRoles.add("TEMP_ADMIN");
        return sessionRoles;
    }

    public static void main(String[] args) {
        String primary = "us-east-1";
        String fallback = "eu-west-1";
        swapRefs(primary, fallback);
        System.out.println("primary=" + primary + ", fallback=" + fallback);

        List<String> callerRoles = new ArrayList<>(Arrays.asList("USER"));
        List<String> elevated = withTempAdmin(callerRoles);
        System.out.println("callerRoles=" + callerRoles);
        System.out.println("elevated=" + elevated);
    }
}`,
    tasks: [
      "Return a new `Pair<T>` from `swap` instead of trying to reassign local reference parameters.",
      "Defensively copy `sessionRoles` in `withTempAdmin` before adding `\"TEMP_ADMIN\"` so the caller's list stays untouched.",
      "Return an unmodifiable snapshot (`List.copyOf`) from `withTempAdmin`.",
    ],
    hints: [
      "Java always passes a COPY of the value—for objects, that value is the reference address. Reassigning the parameter changes only the local stack slot; mutating the pointed-to object hits the shared heap object.",
      "Create `List<String> copy = new ArrayList<>(sessionRoles);`, add `\"TEMP_ADMIN\"`, and return `List.copyOf(copy)`.",
    ],
    checks: [
      {
        label: "Returns a new `Pair` instead of reassigning parameter references",
        pattern: "new\\s+Pair(?:<[^>]*>)?\\s*\\(\\s*b\\s*,\\s*a\\s*\\)",
      },
      {
        label: "Copies `sessionRoles` before mutating (`new ArrayList<>(sessionRoles)`)",
        pattern: "new\\s+ArrayList(?:<[^>]*>)?\\s*\\(\\s*sessionRoles\\s*\\)",
      },
      {
        label: "Does not directly mutate `sessionRoles.add(...)` and returns immutable copy",
        pattern: "List\\.copyOf\\s*\\(",
        forbidPattern: "sessionRoles\\.add\\s*\\(",
      },
    ],
    solutionCode: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

record Pair<T>(T first, T second) {}

public class Main {
    static <T> Pair<T> swap(T a, T b) {
        return new Pair<>(b, a);
    }

    static List<String> withTempAdmin(List<String> sessionRoles) {
        List<String> copy = new ArrayList<>(sessionRoles);
        copy.add("TEMP_ADMIN");
        return List.copyOf(copy);
    }

    public static void main(String[] args) {
        Pair<String> swapped = swap("us-east-1", "eu-west-1");
        System.out.println("primary=" + swapped.first() + ", fallback=" + swapped.second());

        List<String> callerRoles = new ArrayList<>(Arrays.asList("USER"));
        List<String> elevated = withTempAdmin(callerRoles);
        System.out.println("callerRoles=" + callerRoles);
        System.out.println("elevated=" + elevated);
    }
}`,
    solutionExplanation:
      "Java is strictly pass-by-value for both primitives and object references. Swapping parameter variables only swaps local copies on the callee's stack frame, so returning a `Pair` is required. Calling `.add()` on the passed reference mutates the shared heap `ArrayList`—copying into a new list and returning `List.copyOf` eliminates unintended aliasing.",
    expectedOutput: `primary=eu-west-1, fallback=us-east-1
callerRoles=[USER]
elevated=[USER, TEMP_ADMIN]`,
    runLocally: "javac Main.java && java Main",
  },

  "oops-core-fundamentals": {
    title: "Refactor Procedural Billing Script into Cohesive OOP Domain",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 12,
    scenario:
      "Your team's checkout calculator is a procedural `if/else` chain operating on raw parallel arrays and string flags. Every new discount tier breaks unrelated billing logic. Refactor it into cohesive domain objects with a `DiscountPolicy` contract.",
    language: "java",
    starterCode: `public class Main {
    // Procedural style: raw strings, parallel data, branching everywhere
    static double computeTotal(double subtotal, String tier) {
        if ("GOLD".equals(tier)) {
            return subtotal * 0.85;
        } else if ("SILVER".equals(tier)) {
            return subtotal * 0.92;
        } else if ("NONE".equals(tier)) {
            return subtotal;
        }
        throw new IllegalArgumentException("Unknown tier: " + tier);
    }

    public static void main(String[] args) {
        System.out.println("GOLD total: " + computeTotal(1000, "GOLD"));
        System.out.println("SILVER total: " + computeTotal(1000, "SILVER"));
    }
}`,
    tasks: [
      "Define a `DiscountPolicy` interface with `double apply(double subtotal)` (Open/Closed Principle).",
      "Implement cohesive policy classes (e.g., `GoldDiscount`, `SilverDiscount`, `NoDiscount`) instead of string-based `if/else` branches.",
      "Encapsulate order state and billing behavior inside an `Order` class accepting a `DiscountPolicy`.",
    ],
    hints: [
      "Replace the `String tier` branch with polymorphism: `order.finalTotal()` delegates directly to `discountPolicy.apply(subtotal)`.",
      "Adding a new `PlatinumDiscount` should only add a new class—zero edits to `Order`.",
    ],
    checks: [
      {
        label: "Defines a `DiscountPolicy` interface with `apply` method",
        pattern: "interface\\s+DiscountPolicy[\\s\\S]*apply\\s*\\(\\s*double",
      },
      {
        label: "Provides concrete policy implementations without `if (\"GOLD\".equals` branching",
        pattern: "implements\\s+DiscountPolicy",
        forbidPattern: "if\\s*\\(\\s*\"GOLD\"\\.equals",
      },
      {
        label: "Encapsulates subtotal + policy inside an `Order` class",
        pattern: "class\\s+Order[\\s\\S]*private\\s+final\\s+DiscountPolicy",
      },
    ],
    solutionCode: `interface DiscountPolicy {
    double apply(double subtotal);
}

class GoldDiscount implements DiscountPolicy {
    @Override
    public double apply(double subtotal) {
        return subtotal * 0.85;
    }
}

class SilverDiscount implements DiscountPolicy {
    @Override
    public double apply(double subtotal) {
        return subtotal * 0.92;
    }
}

class NoDiscount implements DiscountPolicy {
    @Override
    public double apply(double subtotal) {
        return subtotal;
    }
}

class Order {
    private final double subtotal;
    private final DiscountPolicy discountPolicy;

    Order(double subtotal, DiscountPolicy discountPolicy) {
        if (subtotal < 0) throw new IllegalArgumentException("Negative subtotal");
        this.subtotal = subtotal;
        this.discountPolicy = discountPolicy;
    }

    double finalTotal() {
        return discountPolicy.apply(subtotal);
    }
}

public class Main {
    public static void main(String[] args) {
        Order goldOrder = new Order(1000, new GoldDiscount());
        Order silverOrder = new Order(1000, new SilverDiscount());
        System.out.println("GOLD total: " + goldOrder.finalTotal());
        System.out.println("SILVER total: " + silverOrder.finalTotal());
    }
}`,
    solutionExplanation:
      "Moving data and behavior together into `Order` and extracting varying business rules behind `DiscountPolicy` eliminates brittle string conditionals. Enterprise systems stay maintainable because adding `PlatinumDiscount` requires zero modifications to `Order`.",
    expectedOutput: `GOLD total: 850.0
SILVER total: 920.0`,
    runLocally: "javac Main.java && java Main",
  },

  "oops-encapsulation-internals": {
    title: "Plug Encapsulation Leaks in BankAccount",
    mode: "debug-incident",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "During a security audit, reviewers found that callers can set `account.balance = -5000` directly and forge audit history by calling `account.getLedger().clear()`. Naive getters and setters broke every invariant of `BankAccount`.",
    language: "java",
    starterCode: `import java.util.ArrayList;
import java.util.List;

class BankAccount {
    // LEAK 1: public mutable state bypasses all invariants
    public double balance;
    // LEAK 2: returning internal mutable list lets callers forge ledger
    private List<String> ledger = new ArrayList<>();

    public BankAccount(double initialBalance) {
        this.balance = initialBalance;
    }

    public void setBalance(double balance) {
        this.balance = balance;
    }

    public List<String> getLedger() {
        return ledger;
    }
}

public class Main {
    public static void main(String[] args) {
        BankAccount acc = new BankAccount(1000);
        acc.balance = -5000;
        acc.getLedger().clear();
        System.out.println("Balance: " + acc.balance);
    }
}`,
    tasks: [
      "Make `balance` `private` and remove the blind `setBalance` setter.",
      "Expose behavior-driven methods `deposit(double amount)` and `withdraw(double amount)` that enforce invariants (positive amount, sufficient funds) and append to `ledger`.",
      "Return an unmodifiable snapshot (`List.copyOf(ledger)`) from `getLedger()`.",
    ],
    hints: [
      "Data hiding (`private` fields) alone isn't encapsulation if you immediately add public `setBalance()` and return a live `ArrayList`.",
      "Use `List.copyOf(ledger)` or `Collections.unmodifiableList(new ArrayList<>(ledger))` so callers cannot mutate the internal audit log.",
    ],
    checks: [
      {
        label: "Makes `balance` private and removes raw `setBalance` setter",
        pattern: "private\\s+double\\s+balance;",
        forbidPattern: "public\\s+void\\s+setBalance",
      },
      {
        label: "Enforces invariants via `deposit` and `withdraw` domain methods",
        pattern: "void\\s+deposit\\s*\\(\\s*double[\\s\\S]*void\\s+withdraw\\s*\\(\\s*double",
      },
      {
        label: "Returns defensive/unmodifiable copy from `getLedger()`",
        pattern: "List\\.copyOf\\s*\\(\\s*ledger\\s*\\)|unmodifiableList\\s*\\(",
      },
    ],
    solutionCode: `import java.util.ArrayList;
import java.util.List;

class BankAccount {
    private double balance;
    private final List<String> ledger = new ArrayList<>();

    public BankAccount(double initialBalance) {
        if (initialBalance < 0) {
            throw new IllegalArgumentException("Initial balance cannot be negative");
        }
        this.balance = initialBalance;
        this.ledger.add("OPEN:" + initialBalance);
    }

    public void deposit(double amount) {
        if (amount <= 0) throw new IllegalArgumentException("Deposit must be positive");
        balance += amount;
        ledger.add("DEPOSIT:" + amount);
    }

    public void withdraw(double amount) {
        if (amount <= 0) throw new IllegalArgumentException("Withdrawal must be positive");
        if (amount > balance) throw new IllegalStateException("Insufficient funds");
        balance -= amount;
        ledger.add("WITHDRAW:" + amount);
    }

    public double getBalance() {
        return balance;
    }

    public List<String> getLedger() {
        return List.copyOf(ledger);
    }
}

public class Main {
    public static void main(String[] args) {
        BankAccount acc = new BankAccount(1000);
        acc.deposit(250);
        acc.withdraw(400);
        System.out.println("Balance: " + acc.getBalance());
        System.out.println("Ledger: " + acc.getLedger());
    }
}`,
    solutionExplanation:
      "True encapsulation protects invariants rather than blindly exposing fields via getters/setters. Removing `setBalance`, forcing state transitions through `deposit`/`withdraw`, and returning `List.copyOf(ledger)` prevents both negative balances and unauthorized ledger tampering.",
    expectedOutput: `Balance: 850.0
Ledger: [OPEN:1000.0, DEPOSIT:250.0, WITHDRAW:400.0]`,
    runLocally: "javac Main.java && java Main",
  },

  "oops-inheritance-types-diamond": {
    title: "Resolve the Java 8+ Interface Diamond Problem",
    mode: "code-challenge",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "Your observability SDK defines two interfaces—`ConsoleSink` and `FileSink`—that both inherit from `LogSink` and override `default void write(String msg)`. A new `DualLogger` class implements both, causing a compile error (`inherits unrelated defaults for write`). Fix it cleanly.",
    language: "java",
    starterCode: `interface LogSink {
    default void write(String msg) {
        System.out.println("[BASE] " + msg);
    }
}

interface ConsoleSink extends LogSink {
    @Override
    default void write(String msg) {
        System.out.println("[CONSOLE] " + msg);
    }
}

interface FileSink extends LogSink {
    @Override
    default void write(String msg) {
        System.out.println("[FILE] " + msg);
    }
}

// COMPILE ERROR: inherits unrelated defaults for write(String)
class DualLogger implements ConsoleSink, FileSink {
    // TODO: explicitly disambiguate write(String) using InterfaceName.super.write(msg)
}

public class Main {
    public static void main(String[] args) {
        new DualLogger().write("payment-settled");
    }
}`,
    tasks: [
      "Override `public void write(String msg)` in `DualLogger` to resolve the Diamond conflict.",
      "Invoke both `ConsoleSink.super.write(msg)` and `FileSink.super.write(msg)` explicitly.",
      "Keep `LogSink` as the single shared super-interface without adding ambiguous mutable state.",
    ],
    hints: [
      "Java disallows multiple class inheritance to avoid duplicated state and ambiguous dispatch, and forces explicit disambiguation when two interfaces provide conflicting `default` methods.",
      "Use the exact syntax `ConsoleSink.super.write(msg);` and `FileSink.super.write(msg);` inside the overriding method.",
    ],
    checks: [
      {
        label: "Overrides `public void write(String` inside `DualLogger`",
        pattern: "class\\s+DualLogger[\\s\\S]*@Override[\\s\\S]*public\\s+void\\s+write\\s*\\(\\s*String",
      },
      {
        label: "Disambiguates `ConsoleSink.super.write(...)`",
        pattern: "ConsoleSink\\.super\\.write\\s*\\(",
      },
      {
        label: "Disambiguates `FileSink.super.write(...)`",
        pattern: "FileSink\\.super\\.write\\s*\\(",
      },
    ],
    solutionCode: `interface LogSink {
    default void write(String msg) {
        System.out.println("[BASE] " + msg);
    }
}

interface ConsoleSink extends LogSink {
    @Override
    default void write(String msg) {
        System.out.println("[CONSOLE] " + msg);
    }
}

interface FileSink extends LogSink {
    @Override
    default void write(String msg) {
        System.out.println("[FILE] " + msg);
    }
}

class DualLogger implements ConsoleSink, FileSink {
    @Override
    public void write(String msg) {
        ConsoleSink.super.write(msg);
        FileSink.super.write(msg);
    }
}

public class Main {
    public static void main(String[] args) {
        new DualLogger().write("payment-settled");
    }
}`,
    solutionExplanation:
      "Interfaces carry no instance fields, avoiding the C++ virtual-base state duplication problem. When two interfaces contribute conflicting `default` implementations, the compiler forces the implementing class to override the method and resolve the conflict explicitly via `InterfaceName.super.method(...)`.",
    expectedOutput: `[CONSOLE] payment-settled
[FILE] payment-settled`,
    runLocally: "javac Main.java && java Main",
  },

  "oops-inheritance-execution": {
    title: "Fix Overridable Call During Superclass Constructor Chaining",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Every time `new AuthService(\"oauth2\")` boots, its audit log prints `Initialized provider: null` even though the subclass field is assigned in the constructor! Because Java runs parent constructors *before* subclass instance initializers and constructor bodies, calling an overridable method in a constructor exposes half-initialized state.",
    language: "java",
    starterCode: `abstract class BaseService {
    static { System.out.println("1. Base static init"); }
    { System.out.println("3. Base instance init"); }

    BaseService() {
        System.out.println("4. Base constructor");
        // BUG: calling overridable method before subclass fields are set!
        System.out.println("Initialized provider: " + providerName());
    }

    protected abstract String providerName();
}

class AuthService extends BaseService {
    static { System.out.println("2. Auth static init"); }
    private final String provider;

    AuthService(String provider) {
        super();
        this.provider = provider;
        System.out.println("5. Auth constructor");
    }

    @Override
    protected String providerName() {
        return provider;
    }
}

public class Main {
    public static void main(String[] args) {
        new AuthService("oauth2");
    }
}`,
    tasks: [
      "Remove the overridable `providerName()` call from `BaseService()` constructor.",
      "Pass the immutable `provider` value up to `BaseService(String provider)` via `super(provider)` so it is initialized before logging.",
      "Keep the method `final` or private if called inside a constructor.",
    ],
    hints: [
      "Initialization order: parent `static` -> child `static` -> parent instance init -> parent ctor -> child instance init -> child ctor.",
      "Accept `protected BaseService(String provider)` in the base class and call `super(provider)` from `AuthService`.",
    ],
    checks: [
      {
        label: "Passes `provider` to `BaseService` via `super(provider)`",
        pattern: "super\\s*\\(\\s*provider\\s*\\)",
      },
      {
        label: "Stores `private final String provider` in `BaseService`",
        pattern: "class\\s+BaseService[\\s\\S]*private\\s+final\\s+String\\s+provider",
      },
      {
        label: "Does not invoke abstract/overridable `providerName()` inside `BaseService` ctor",
        forbidPattern: "BaseService\\s*\\([^)]*\\)\\s*\\{[^}]*providerName\\s*\\(",
      },
    ],
    solutionCode: `abstract class BaseService {
    static { System.out.println("1. Base static init"); }
    { System.out.println("3. Base instance init"); }

    private final String provider;

    protected BaseService(String provider) {
        this.provider = provider;
        System.out.println("4. Base constructor");
        System.out.println("Initialized provider: " + this.provider);
    }

    protected final String providerName() {
        return provider;
    }
}

class AuthService extends BaseService {
    static { System.out.println("2. Auth static init"); }

    AuthService(String provider) {
        super(provider);
        System.out.println("5. Auth constructor");
    }
}

public class Main {
    public static void main(String[] args) {
        AuthService svc = new AuthService("oauth2");
        System.out.println("Active: " + svc.providerName());
    }
}`,
    solutionExplanation:
      "During object construction, the superclass constructor runs before any subclass field assignments or instance initializers. Invoking an overridable method from a constructor lets the subclass observe uninitialized `null`/`0` defaults. Passing required data through `super(provider)` and marking helper getters `final` guarantees fully initialized state.",
    expectedOutput: `1. Base static init
2. Auth static init
3. Base instance init
4. Base constructor
Initialized provider: oauth2
5. Auth constructor
Active: oauth2`,
    runLocally: "javac Main.java && java Main",
  },

  "oops-compile-time-poly": {
    title: "Fix Ambiguous Overload Resolution (Widening vs Boxing vs Varargs)",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "A `MetricsClient` fails to compile on `client.record(null)` with `reference to record is ambiguous`, and callers passing an `int` wonder whether `long`, `Integer`, or `int...` runs. Clean up the overload resolution trap.",
    language: "java",
    starterCode: `class MetricsClient {
    void record(long value) {
        System.out.println("widened-long: " + value);
    }

    void record(Integer value) {
        System.out.println("boxed-Integer: " + value);
    }

    void record(int... values) {
        System.out.println("varargs: " + values.length);
    }

    // COMPILE CONFLICT with record(Integer) when passing null
    void record(String label) {
        System.out.println("string-label: " + label);
    }
}

public class Main {
    public static void main(String[] args) {
        MetricsClient client = new MetricsClient();
        int count = 7;
        client.record(count);       // widens to long before boxing or varargs!
        // TODO: eliminate ambiguous null overload by renaming label API & adding explicit int overload
        client.record(null);
    }
}`,
    tasks: [
      "Rename `record(String label)` to `recordLabel(String label)` to remove the ambiguous `null` call conflict with `record(Integer)`.",
      "Add an explicit `void record(int value)` overload (or remove misleading boxing/varargs overloads) so primitive `int` callers avoid implicit widening surprises.",
      "Verify `record(count)` hits exact match `int`, `record((Integer) null)` or explicit call compiles cleanly.",
    ],
    hints: [
      "Java's compile-time overload precedence for a primitive argument is: 1) Exact match -> 2) Widening (`int` -> `long`) -> 3) Autoboxing (`int` -> `Integer`) -> 4) Varargs (`int...`).",
      "Never overload two unrelated reference types (`String` and `Integer`) with the same method name when callers may pass `null`.",
    ],
    checks: [
      {
        label: "Adds explicit `record(int value)` overload for exact primitive matching",
        pattern: "void\\s+record\\s*\\(\\s*int\\s+\\w+\\s*\\)",
      },
      {
        label: "Renames `record(String ...)` to `recordLabel(String ...)` to remove ambiguity",
        pattern: "void\\s+recordLabel\\s*\\(\\s*String",
        forbidPattern: "void\\s+record\\s*\\(\\s*String",
      },
      {
        label: "Calls `recordLabel(null)` cleanly instead of ambiguous `record(null)`",
        pattern: "recordLabel\\s*\\(\\s*null\\s*\\)",
      },
    ],
    solutionCode: `class MetricsClient {
    void record(int value) {
        System.out.println("exact-int: " + value);
    }

    void record(long value) {
        System.out.println("widened-long: " + value);
    }

    void record(Integer value) {
        System.out.println("boxed-Integer: " + value);
    }

    void record(int... values) {
        System.out.println("varargs: " + values.length);
    }

    void recordLabel(String label) {
        System.out.println("string-label: " + label);
    }
}

public class Main {
    public static void main(String[] args) {
        MetricsClient client = new MetricsClient();
        int count = 7;
        client.record(count);
        client.record(100L);
        client.record(1, 2, 3);
        client.recordLabel(null);
    }
}`,
    solutionExplanation:
      "Overload resolution happens strictly at compile time based on declared parameter types: exact match beats widening, which beats autoboxing, which beats varargs. When two unrelated reference overloads (`String` and `Integer`) share a name, `record(null)` becomes ambiguous. Naming distinct operations clearly (`recordLabel`) eliminates compile-time surprises.",
    expectedOutput: `exact-int: 7
widened-long: 100
varargs: 3
string-label: null`,
    runLocally: "javac Main.java && java Main",
  },

  "oops-runtime-poly": {
    title: "Fix Method Hiding Bug & Replace instanceof Chains with Dispatch",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Every payment held behind a `PaymentMethod` reference reports `fee=0.0`—even `CardPayment`—because `feeRate()` was accidentally declared `static` (method hiding instead of overriding). Worse, `describe()` uses a fragile `instanceof` chain.",
    language: "java",
    starterCode: `class PaymentMethod {
    // BUG: static methods are hidden (resolved by reference type), NOT overridden!
    static double feeRate() {
        return 0.0;
    }

    double calculateFee(double amount) {
        return amount * feeRate();
    }
}

class CardPayment extends PaymentMethod {
    static double feeRate() {
        return 0.029;
    }
}

class UpiPayment extends PaymentMethod {
    static double feeRate() {
        return 0.005;
    }
}

public class Main {
    static String describe(PaymentMethod p) {
        // ANTI-PATTERN: manual type switch breaks OCP
        if (p instanceof CardPayment) return "CARD";
        if (p instanceof UpiPayment) return "UPI";
        return "UNKNOWN";
    }

    public static void main(String[] args) {
        PaymentMethod p1 = new CardPayment();
        PaymentMethod p2 = new UpiPayment();
        System.out.println(describe(p1) + " fee=" + p1.calculateFee(1000));
        System.out.println(describe(p2) + " fee=" + p2.calculateFee(1000));
    }
}`,
    tasks: [
      "Convert `feeRate()` from `static` to an instance method annotated with `@Override` in subclasses so dynamic dispatch (vtable) selects the right rate.",
      "Move `label()` onto `PaymentMethod` and override it in `CardPayment` and `UpiPayment`.",
      "Remove the `instanceof` chain in `describe()` and delegate to `p.label()`.",
    ],
    hints: [
      "`static` methods bind at compile time to the declared reference type (`PaymentMethod`), completely bypassing runtime vtable dispatch.",
      "Always annotate overridden methods with `@Override`—the compiler will immediately catch signature mismatches or accidental hiding.",
    ],
    checks: [
      {
        label: "Removes `static` from `feeRate()` and uses `@Override` in subclasses",
        pattern: "@Override[\\s\\S]*double\\s+feeRate\\s*\\(\\s*\\)",
        forbidPattern: "static\\s+double\\s+feeRate",
      },
      {
        label: "Adds polymorphic `label()` method with `@Override`",
        pattern: "@Override[\\s\\S]*String\\s+label\\s*\\(\\s*\\)",
      },
      {
        label: "Eliminates `instanceof` type-checking chain in `describe`",
        forbidPattern: "instanceof\\s+CardPayment",
      },
    ],
    solutionCode: `abstract class PaymentMethod {
    abstract double feeRate();
    abstract String label();

    double calculateFee(double amount) {
        return amount * feeRate();
    }
}

class CardPayment extends PaymentMethod {
    @Override
    double feeRate() {
        return 0.029;
    }

    @Override
    String label() {
        return "CARD";
    }
}

class UpiPayment extends PaymentMethod {
    @Override
    double feeRate() {
        return 0.005;
    }

    @Override
    String label() {
        return "UPI";
    }
}

public class Main {
    static String describe(PaymentMethod p) {
        return p.label();
    }

    public static void main(String[] args) {
        PaymentMethod p1 = new CardPayment();
        PaymentMethod p2 = new UpiPayment();
        System.out.println(describe(p1) + " fee=" + p1.calculateFee(1000));
        System.out.println(describe(p2) + " fee=" + p2.calculateFee(1000));
    }
}`,
    solutionExplanation:
      "Instance methods dispatch dynamically at runtime via the object's class vtable (`invokevirtual`), whereas `static` methods bind statically (`invokestatic`) to the variable's compile-time type. Replacing both static hiding and `instanceof` chains with abstract/overridden instance methods ensures new payment rails plug in cleanly.",
    expectedOutput: `CARD fee=29.0
UPI fee=5.0`,
    runLocally: "javac Main.java && java Main",
  },

  "oops-abstraction-mechanisms": {
    title: "Combine Abstract Template Class & Java 9+ Private Interface Helper",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Design an export framework where all exporters share an audit timestamp formatter (contract interface with Java 9+ `private` helper + `default` method) and common lifecycle state (`abstract class ReportExporter` with a constructor initializing `final` `tenantId`).",
    language: "java",
    starterCode: `interface AuditSink {
    void emit(String event);

    // TODO: add default logFormatted(String msg) using a private helper method formatLine(...)
}

abstract class ReportExporter {
    // TODO: add protected final String tenantId initialized via constructor
    // TODO: add final template method export(String payload) calling render(payload) + audit
    abstract String render(String payload);
}

class CsvExporter extends ReportExporter implements AuditSink {
    // TODO: call super(tenantId), implement render() and emit()
}

public class Main {
    public static void main(String[] args) {
        CsvExporter exp = new CsvExporter("acme");
        System.out.println(exp.export("id,amount\\n1,42"));
        exp.logFormatted("exported");
    }
}`,
    tasks: [
      "Add a `default void logFormatted(String msg)` and a Java 9+ `private String formatLine(String msg)` helper inside `AuditSink`.",
      "Give `ReportExporter` a constructor initializing `protected final String tenantId` and a `final String export(String payload)` template method.",
      "Implement `CsvExporter` extending `ReportExporter` and implementing `AuditSink`.",
    ],
    hints: [
      "An abstract class *can* have a constructor—you cannot `new` it directly, but subclasses invoke `super(...)` to initialize shared immutable state.",
      "Java 9 introduced `private` methods inside interfaces solely so multiple `default` methods can share logic without leaking helper methods into the public API.",
    ],
    checks: [
      {
        label: "Uses Java 9+ `private` helper inside `AuditSink` interface",
        pattern: "interface\\s+AuditSink[\\s\\S]*default\\s+void\\s+logFormatted[\\s\\S]*private\\s+String\\s+formatLine",
      },
      {
        label: "Defines constructor initializing `final tenantId` in `ReportExporter`",
        pattern: "abstract\\s+class\\s+ReportExporter[\\s\\S]*final\\s+String\\s+tenantId[\\s\\S]*ReportExporter\\s*\\(\\s*String\\s+tenantId\\s*\\)",
      },
      {
        label: "Defines `final String export(...)` template method and `super(tenantId)`",
        pattern: "final\\s+String\\s+export\\s*\\([\\s\\S]*super\\s*\\(\\s*tenantId\\s*\\)",
      },
    ],
    solutionCode: `interface AuditSink {
    void emit(String event);

    default void logFormatted(String msg) {
        emit(formatLine(msg));
    }

    private String formatLine(String msg) {
        return "[AUDIT] " + msg;
    }
}

abstract class ReportExporter {
    protected final String tenantId;

    protected ReportExporter(String tenantId) {
        this.tenantId = tenantId;
    }

    public final String export(String payload) {
        return tenantId + "::" + render(payload);
    }

    protected abstract String render(String payload);
}

class CsvExporter extends ReportExporter implements AuditSink {
    CsvExporter(String tenantId) {
        super(tenantId);
    }

    @Override
    protected String render(String payload) {
        return payload.replace("\\n", " | ");
    }

    @Override
    public void emit(String event) {
        System.out.println(event + " (tenant=" + tenantId + ")");
    }
}

public class Main {
    public static void main(String[] args) {
        CsvExporter exp = new CsvExporter("acme");
        System.out.println(exp.export("id,amount\\n1,42"));
        exp.logFormatted("exported");
    }
}`,
    solutionExplanation:
      "Use an `abstract class` when subclasses share identity, immutable constructor-initialized state, and a fixed template skeleton (`final export`). Use an `interface` for mix-in capabilities (`AuditSink`)—Java 8 `default` methods evolve contracts and Java 9 `private` methods share internal formatting logic cleanly.",
    expectedOutput: `acme::id,amount | 1,42
[AUDIT] exported (tenant=acme)`,
    runLocally: "javac Main.java && java Main",
  },

  "oops-relationships-architecture": {
    title: "Fix Shallow Clone Aliasing with Deep Copy Constructor",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Cloned `Invoice` drafts silently overwrite the original customer's `Address` city and `tags` list because `Object.clone()` performs a shallow field-by-field copy! Replace brittle `Cloneable` with a clean composition copy constructor.",
    language: "java",
    starterCode: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class Address {
    String city;
    Address(String city) { this.city = city; }
}

class Invoice implements Cloneable {
    final String id;
    Address shipping;          // Composition: owned per Invoice!
    List<String> tags;         // Mutable list!

    Invoice(String id, Address shipping, List<String> tags) {
        this.id = id;
        this.shipping = shipping;
        this.tags = tags;
    }

    // BUG: super.clone() shares shipping Address and tags List references!
    @Override
    public Invoice clone() {
        try {
            return (Invoice) super.clone();
        } catch (CloneNotSupportedException e) {
            throw new AssertionError(e);
        }
    }
}

public class Main {
    public static void main(String[] args) {
        Invoice orig = new Invoice("INV-1", new Address("Bengaluru"), new ArrayList<>(Arrays.asList("taxed")));
        Invoice draft = orig.clone();
        draft.shipping.city = "Mumbai";
        draft.tags.add("draft");
        System.out.println("orig=" + orig.shipping.city + " " + orig.tags);
        System.out.println("draft=" + draft.shipping.city + " " + draft.tags);
    }
}`,
    tasks: [
      "Add a copy constructor `Address(Address other)` on `Address`.",
      "Add a deep copy constructor `Invoice(Invoice other)` that clones both `new Address(other.shipping)` and `new ArrayList<>(other.tags)`.",
      "Replace `orig.clone()` in `main` with `new Invoice(orig)` and remove the fragile `Cloneable` dependency.",
    ],
    hints: [
      "Effective Java advises avoiding `Cloneable`: copy constructors preserve `final` fields, avoid checked exceptions, and make deep-copy semantics explicit.",
      "Deep-copy every owned mutable component (composition): `this.shipping = new Address(other.shipping);` and `this.tags = new ArrayList<>(other.tags);`.",
    ],
    checks: [
      {
        label: "Adds copy constructor `Address(Address`",
        pattern: "Address\\s*\\(\\s*Address\\s+\\w+\\s*\\)",
      },
      {
        label: "Adds deep copy constructor `Invoice(Invoice` copying `Address` and `List`",
        pattern: "new\\s+Address\\s*\\(\\s*(other\\.)?shipping\\s*\\)[\\s\\S]*new\\s+ArrayList(?:<[^>]*>)?\\s*\\(\\s*(other\\.)?tags\\s*\\)[\\s\\S]*Invoice\\s*\\(\\s*Invoice\\s+other\\s*\\)",
      },
      {
        label: "Removes `Cloneable` / `super.clone()`",
        forbidPattern: "super\\.clone\\s*\\(",
      },
    ],
    solutionCode: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class Address {
    String city;

    Address(String city) {
        this.city = city;
    }

    Address(Address other) {
        this.city = other.city;
    }
}

class Invoice {
    final String id;
    final Address shipping;
    final List<String> tags;

    Invoice(String id, Address shipping, List<String> tags) {
        this.id = id;
        this.shipping = new Address(shipping);
        this.tags = new ArrayList<>(tags);
    }

    Invoice(Invoice other) {
        this(other.id, other.shipping, other.tags);
    }
}

public class Main {
    public static void main(String[] args) {
        Invoice orig = new Invoice("INV-1", new Address("Bengaluru"), new ArrayList<>(Arrays.asList("taxed")));
        Invoice draft = new Invoice(orig);
        draft.shipping.city = "Mumbai";
        draft.tags.add("draft");
        System.out.println("orig=" + orig.shipping.city + " " + orig.tags);
        System.out.println("draft=" + draft.shipping.city + " " + draft.tags);
    }
}`,
    solutionExplanation:
      "In composition, the owning object (`Invoice`) controls the lifecycle of its parts (`Address`, `tags`). `Object.clone()` copies only references, coupling the original and clone together. Copy constructors allow `final` fields, deep-copy owned mutable collaborators, and avoid `CloneNotSupportedException`.",
    expectedOutput: `orig=Bengaluru [taxed]
draft=Mumbai [taxed, draft]`,
    runLocally: "javac Main.java && java Main",
  },

  "oops-interview-scenarios": {
    title: "Fix Missing hashCode() Bug Breaking HashMap Lookups",
    mode: "debug-incident",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "A billing cache stores `OrderKey(tenantId, orderId)` in a `HashMap<OrderKey, String>`, yet looking up a freshly constructed `new OrderKey(\"t1\", 42)` always returns `null` and a `HashSet` accumulates duplicate keys. Fix the `Object` contract violation.",
    language: "java",
    starterCode: `import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

class OrderKey {
    private final String tenantId;
    private final long orderId;

    OrderKey(String tenantId, long orderId) {
        this.tenantId = tenantId;
        this.orderId = orderId;
    }

    // BUG: overrides equals() without overriding hashCode()!
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof OrderKey other)) return false;
        return this.orderId == other.orderId && this.tenantId.equals(other.tenantId);
    }
}

public class Main {
    public static void main(String[] args) {
        Map<OrderKey, String> cache = new HashMap<>();
        cache.put(new OrderKey("t1", 42), "PAID");
        System.out.println("Lookup: " + cache.get(new OrderKey("t1", 42)));

        Set<OrderKey> seen = new HashSet<>();
        seen.add(new OrderKey("t1", 42));
        seen.add(new OrderKey("t1", 42));
        System.out.println("Unique keys: " + seen.size());
    }
}`,
    tasks: [
      "Override `hashCode()` using `Objects.hash(tenantId, orderId)` consistent with `equals()`.",
      "Use null-safe `Objects.equals(tenantId, other.tenantId)` inside `equals()`.",
      "Also add a readable `toString()` override for production logs.",
    ],
    hints: [
      "The `Object` contract states: if `a.equals(b)` is `true`, then `a.hashCode() == b.hashCode()` MUST hold. Without overriding `hashCode()`, `HashMap` probes the wrong bucket based on identity hash.",
      "Using `java.util.Objects.equals` prevents NPE if `tenantId` is ever `null`.",
    ],
    checks: [
      {
        label: "Overrides `public int hashCode()` using `Objects.hash(...)`",
        pattern: "@Override[\\s\\S]*public\\s+int\\s+hashCode\\s*\\(\\s*\\)[\\s\\S]*Objects\\.hash\\s*\\(\\s*tenantId\\s*,\\s*orderId\\s*\\)",
      },
      {
        label: "Uses null-safe `Objects.equals` inside `equals()`",
        pattern: "Objects\\.equals\\s*\\(\\s*(?:this\\.)?tenantId\\s*,\\s*other\\.tenantId\\s*\\)",
      },
      {
        label: "Overrides `toString()` for debuggable logs",
        pattern: "@Override[\\s\\S]*public\\s+String\\s+toString\\s*\\(\\s*\\)",
      },
    ],
    solutionCode: `import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

class OrderKey {
    private final String tenantId;
    private final long orderId;

    OrderKey(String tenantId, long orderId) {
        this.tenantId = tenantId;
        this.orderId = orderId;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof OrderKey other)) return false;
        return this.orderId == other.orderId
                && Objects.equals(this.tenantId, other.tenantId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(tenantId, orderId);
    }

    @Override
    public String toString() {
        return "OrderKey{tenantId='" + tenantId + "', orderId=" + orderId + "}";
    }
}

public class Main {
    public static void main(String[] args) {
        Map<OrderKey, String> cache = new HashMap<>();
        cache.put(new OrderKey("t1", 42), "PAID");
        System.out.println("Lookup: " + cache.get(new OrderKey("t1", 42)));

        Set<OrderKey> seen = new HashSet<>();
        seen.add(new OrderKey("t1", 42));
        seen.add(new OrderKey("t1", 42));
        System.out.println("Unique keys: " + seen.size());
    }
}`,
    solutionExplanation:
      "`HashMap` and `HashSet` locate the bucket with `hashCode()` first and only call `equals()` inside that bucket. Leaving `Object.hashCode()` un-overridden hashes object identity, so two equal keys land in different buckets and break lookups/deduplication.",
    expectedOutput: `Lookup: PAID
Unique keys: 1`,
    runLocally: "javac Main.java && java Main",
  },

  "strings-memory-pool": {
    title: "Fix String == Auth Bug & BigDecimal Floating-Point Drift",
    mode: "debug-incident",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "Two fintech bugs hit production: (1) bearer token validation fails intermittently because `token == \"ok-token\"` compares references across heap vs String Constant Pool, and (2) checkout totals produce `0.30000000000000004` and fail an exact balance check.",
    language: "java",
    starterCode: `import java.math.BigDecimal;

public class Main {
    static boolean isValidToken(String incoming) {
        // BUG 1: fails for new String("ok-token") allocated on heap outside SCP
        return incoming == "ok-token";
    }

    static BigDecimal addMoney(String a, String b) {
        // BUG 2: binary double loses decimal precision (even inside new BigDecimal(double)!)
        return new BigDecimal(Double.parseDouble(a) + Double.parseDouble(b));
    }

    static boolean isExactThirtyCents(BigDecimal total) {
        // BUG 3: equals() checks scale ("0.30".equals("0.3") is false!)
        return total.equals(new BigDecimal("0.3"));
    }

    public static void main(String[] args) {
        String headerToken = new String("ok-token");
        System.out.println("Token valid: " + isValidToken(headerToken));
        BigDecimal sum = addMoney("0.10", "0.20");
        System.out.println("Sum: " + sum);
        System.out.println("Is 0.30: " + isExactThirtyCents(sum));
    }
}`,
    tasks: [
      "Fix `isValidToken` to compare content safely using `\"ok-token\".equals(incoming)` (null-safe!).",
      "Construct `BigDecimal` directly from `String` inputs (never `double`) and apply `setScale(2, RoundingMode.HALF_EVEN)`.",
      "Compare `BigDecimal` numeric equality with `compareTo(...) == 0` instead of `equals(...)`.",
    ],
    hints: [
      "`new String(\"ok-token\")` forces a distinct heap object even when `\"ok-token\"` already sits in the String Constant Pool—always compare String contents with `.equals`.",
      "`new BigDecimal(0.1)` captures `0.10000000000000000555...`. Use `new BigDecimal(String)` and compare values with `compareTo` so `0.30` equals `0.3`.",
    ],
    checks: [
      {
        label: "Uses null-safe `.equals` for String token check (not `==`)",
        pattern: "\"ok-token\"\\.equals\\s*\\(\\s*incoming\\s*\\)|Objects\\.equals\\s*\\(",
        forbidPattern: "incoming\\s*==\\s*\"ok-token\"",
      },
      {
        label: "Constructs `BigDecimal` from `String` and rounds with `RoundingMode`",
        pattern: "new\\s+BigDecimal\\s*\\(\\s*a\\s*\\)\\s*\\.add\\s*\\(\\s*new\\s+BigDecimal\\s*\\(\\s*b\\s*\\)\\s*\\)[\\s\\S]*RoundingMode",
        forbidPattern: "Double\\.parseDouble",
      },
      {
        label: "Compares `BigDecimal` using `compareTo(...) == 0`",
        pattern: "compareTo\\s*\\([\\s\\S]{1,40}\\)\\s*==\\s*0",
      },
    ],
    solutionCode: `import java.math.BigDecimal;
import java.math.RoundingMode;

public class Main {
    static boolean isValidToken(String incoming) {
        return "ok-token".equals(incoming);
    }

    static BigDecimal addMoney(String a, String b) {
        return new BigDecimal(a)
                .add(new BigDecimal(b))
                .setScale(2, RoundingMode.HALF_EVEN);
    }

    static boolean isExactThirtyCents(BigDecimal total) {
        return total != null && total.compareTo(new BigDecimal("0.3")) == 0;
    }

    public static void main(String[] args) {
        String headerToken = new String("ok-token");
        System.out.println("Token valid: " + isValidToken(headerToken));
        BigDecimal sum = addMoney("0.10", "0.20");
        System.out.println("Sum: " + sum);
        System.out.println("Is 0.30: " + isExactThirtyCents(sum));
    }
}`,
    solutionExplanation:
      "String literals reside in the String Constant Pool (SCP), whereas `new String(...)` or runtime deserialization allocates a fresh heap instance—making `==` unreliable. For money, IEEE-754 `double` cannot represent `0.1` or `0.2` exactly; always construct `BigDecimal` from `String` and compare numeric value using `compareTo() == 0` because `BigDecimal.equals()` includes scale (`0.30` != `0.3`).",
    expectedOutput: `Token valid: true
Sum: 0.30
Is 0.30: true`,
    runLocally: "javac Main.java && java Main",
  },

  "string-internals-pool-coding": {
    title: "Eliminate O(n²) String Concatenation & Verify intern() Behavior",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Exporting 50,000 CSV rows triggers heavy Young Gen GC churn because a loop repeatedly runs `csv += row + \"\\n\"`—copying the entire growing `String` buffer on every iteration (`O(n²)` bytes allocated). Refactor it to a pre-sized `StringBuilder` and demonstrate `String.intern()` pool behavior.",
    language: "java",
    starterCode: `import java.util.List;

public class Main {
    // BUG: O(n^2) allocations due to immutable String concatenation inside loop
    static String buildCsv(List<String> rows) {
        String csv = "id,value\\n";
        for (String row : rows) {
            csv += row + "\\n";
        }
        return csv;
    }

    static boolean samePooledRef(String a, String b) {
        // TODO: return true when both canonical pooled references match via intern()
        return a == b;
    }

    public static void main(String[] args) {
        List<String> rows = List.of("1,alpha", "2,beta", "3,gamma");
        System.out.print(buildCsv(rows));
        String heapCopy = new String("USD");
        System.out.println("Pooled match: " + samePooledRef("USD", heapCopy));
    }
}`,
    tasks: [
      "Replace `csv +=` inside the loop with a pre-sized `StringBuilder` (`rows.size() * 16 + 16`).",
      "Append each row and newline cleanly using chained `.append(...)`.",
      "Use `.intern()` in `samePooledRef` to illustrate how SCP canonicalization works (noting in production to avoid interning unbounded user strings).",
    ],
    hints: [
      "Java's compiler turns single-line `a + b` into `invokedynamic` (`StringConcatFactory`), but inside a loop it still creates a brand-new `String` every iteration unless you hoist a `StringBuilder` outside the loop.",
      "Pre-sizing `new StringBuilder(estimated)` avoids intermediate `Arrays.copyOf` resizing doubles.",
    ],
    checks: [
      {
        label: "Uses a pre-sized `StringBuilder` outside the loop",
        pattern: "new\\s+StringBuilder\\s*\\([^)]+\\)",
      },
      {
        label: "Appends via `.append(` and removes `+=` string concatenation",
        pattern: "\\.append\\s*\\(",
        forbidPattern: "csv\\s*\\+=",
      },
      {
        label: "Canonicalizes via `.intern()` in `samePooledRef`",
        pattern: "\\.intern\\s*\\(\\s*\\)",
      },
    ],
    solutionCode: `import java.util.List;

public class Main {
    static String buildCsv(List<String> rows) {
        StringBuilder sb = new StringBuilder(rows.size() * 16 + 16);
        sb.append("id,value\\n");
        for (String row : rows) {
            sb.append(row).append('\\n');
        }
        return sb.toString();
    }

    static boolean samePooledRef(String a, String b) {
        if (a == null || b == null) return a == b;
        return a.intern() == b.intern();
    }

    public static void main(String[] args) {
        List<String> rows = List.of("1,alpha", "2,beta", "3,gamma");
        System.out.print(buildCsv(rows));
        String heapCopy = new String("USD");
        System.out.println("Pooled match: " + samePooledRef("USD", heapCopy));
    }
}`,
    solutionExplanation:
      "Because `String` is immutable, `csv += ...` inside a loop copies `1 + 2 + ... + n` characters (`O(n²)`). A hoisted, pre-sized `StringBuilder` mutates a single `byte[]` (Compact Strings in Java 9+) in `O(n)` total time. `intern()` returns the canonical SCP reference for bounded literals like currency codes—never call it on unbounded request data or the string table grows rapidly.",
    expectedOutput: `id,value
1,alpha
2,beta
3,gamma
Pooled match: true`,
    runLocally: "javac Main.java && java Main",
  },

  "collections-architecture-complexity": {
    title: "Fix O(n²) List Membership Scan & Return Unmodifiable View",
    mode: "debug-incident",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "A fraud check matches 50,000 transaction IDs against a blocked list using `ArrayList.contains()`, causing request timeouts (`O(n * m)`). It also returns the live internal collection, allowing callers to clear the blocklist!",
    language: "java",
    starterCode: `import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

class FraudFilter {
    private final List<String> blockedIds;

    FraudFilter(Collection<String> blockedIds) {
        this.blockedIds = new ArrayList<>(blockedIds);
    }

    // BUG 1: O(n * m) linear scan on ArrayList.contains inside loop!
    List<String> findFlagged(Iterable<String> incomingTxns) {
        List<String> flagged = new ArrayList<>();
        for (String tx : incomingTxns) {
            if (blockedIds.contains(tx)) {
                flagged.add(tx);
            }
        }
        return flagged;
    }

    // BUG 2: exposes live mutable internal collection!
    Collection<String> getBlockedIds() {
        return blockedIds;
    }
}

public class Main {
    public static void main(String[] args) {
        FraudFilter filter = new FraudFilter(List.of("tx-2", "tx-5", "tx-9"));
        System.out.println("Flagged: " + filter.findFlagged(List.of("tx-1", "tx-5", "tx-9")));
    }
}`,
    tasks: [
      "Store `blockedIds` in a `Set<String>` (`HashSet` / `Set.copyOf`) for `O(1)` average `contains()` lookup.",
      "Accept `Iterable<String>` in `findFlagged` so callers can pass any `Collection`, `List`, or `Set`.",
      "Return an unmodifiable view (`Set.copyOf(blockedIds)` or `Collections.unmodifiableSet(blockedIds)`) from `getBlockedIds()`.",
    ],
    hints: [
      "`ArrayList.contains()` is `O(m)` linear scan; `HashSet.contains()` is `O(1)` average. Total drops from `O(n*m)` to `O(n + m)`.",
      "`Map` does NOT extend `Collection` because maps hold key-value pairs rather than single elements, whereas `Set` and `List` both extend `Collection` (which extends `Iterable`).",
    ],
    checks: [
      {
        label: "Uses `Set<String>` (`HashSet` or `Set.copyOf`) for `O(1)` lookup",
        pattern: "Set<String>\\s+blockedIds",
      },
      {
        label: "Populates `blockedIds` via `new HashSet<>(...)` or `Set.copyOf(...)`",
        pattern: "(new\\s+HashSet(?:<[^>]*>)?\\s*\\(\\s*blockedIds\\s*\\)|Set\\.copyOf\\s*\\(\\s*blockedIds\\s*\\))",
      },
      {
        label: "Returns unmodifiable view from `getBlockedIds()`",
        pattern: "(Collections\\.unmodifiableSet|Set\\.copyOf)\\s*\\(",
      },
    ],
    solutionCode: `import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

class FraudFilter {
    private final Set<String> blockedIds;

    FraudFilter(Collection<String> blockedIds) {
        this.blockedIds = new HashSet<>(blockedIds);
    }

    List<String> findFlagged(Iterable<String> incomingTxns) {
        List<String> flagged = new ArrayList<>();
        for (String tx : incomingTxns) {
            if (blockedIds.contains(tx)) {
                flagged.add(tx);
            }
        }
        return flagged;
    }

    Set<String> getBlockedIds() {
        return Collections.unmodifiableSet(blockedIds);
    }
}

public class Main {
    public static void main(String[] args) {
        FraudFilter filter = new FraudFilter(List.of("tx-2", "tx-5", "tx-9"));
        System.out.println("Flagged: " + filter.findFlagged(List.of("tx-1", "tx-5", "tx-9")));
        System.out.println("Blocked count: " + filter.getBlockedIds().size());
    }
}`,
    solutionExplanation:
      "Choosing the right `Collection` subtype changes complexity from quadratic to linear. `HashSet.contains()` hashes directly to a bucket (`O(1)` avg) instead of scanning an `ArrayList` (`O(m)`). Returning `Collections.unmodifiableSet` (or `Set.copyOf`) prevents external callers from corrupting internal state.",
    expectedOutput: `Flagged: [tx-5, tx-9]
Blocked count: 3`,
    runLocally: "javac Main.java && java Main",
  },

  "collections-lists-queues": {
    title: "Replace Legacy Stack with ArrayDeque & Build Top-K PriorityQueue",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "A text editor's undo buffer still uses legacy synchronized `java.util.Stack` (inheriting `Vector` lock overhead), and your observability service sorts all 1M latencies just to print the top 3 slowest calls. Modernize both with `ArrayDeque` and a bounded min-heap `PriorityQueue`.",
    language: "java",
    starterCode: `import java.util.List;
import java.util.Stack;

public class Main {
    // LEGACY: Stack extends Vector (synchronized on every push/pop!)
    static String lastUndo(List<String> actions) {
        Stack<String> undo = new Stack<>();
        for (String a : actions) undo.push(a);
        return undo.isEmpty() ? "" : undo.pop();
    }

    // TODO: return top K largest latencies in O(n log k) using bounded min-heap PriorityQueue
    static List<Integer> topKLatencies(List<Integer> latencies, int k) {
        return List.of();
    }

    public static void main(String[] args) {
        System.out.println("Undo: " + lastUndo(List.of("type-A", "bold", "delete")));
        System.out.println("Top 3: " + topKLatencies(List.of(12, 450, 38, 910, 75, 220), 3));
    }
}`,
    tasks: [
      "Replace `Stack<String>` with `Deque<String>` backed by `ArrayDeque<>` in `lastUndo`.",
      "Implement `topKLatencies` with a min-heap `PriorityQueue<Integer>` capped at size `k` (`poll()` whenever `size() > k`).",
      "Return the top `k` latencies sorted descending (e.g., `[910, 450, 220]`).",
    ],
    hints: [
      "`ArrayDeque` has no synchronization overhead, better CPU cache locality than `LinkedList`, and supports `push()`/`pop()` for LIFO stacks.",
      "To keep the *largest* `k` elements in `O(n log k)` time and `O(k)` memory, maintain a *min*-heap of size `k`—evicting the smallest whenever the heap exceeds `k`.",
    ],
    checks: [
      {
        label: "Replaces legacy `Stack` with `ArrayDeque`",
        pattern: "new\\s+ArrayDeque(?:<[^>]*>)?\\s*\\(",
        forbidPattern: "new\\s+Stack(?:<[^>]*>)?\\s*\\(",
      },
      {
        label: "Uses a `PriorityQueue` bounded to size `k`",
        pattern: "new\\s+PriorityQueue(?:<[^>]*>)?\\s*\\([\\s\\S]*\\.size\\s*\\(\\s*\\)\\s*>\\s*k[\\s\\S]*\\.poll\\s*\\(",
      },
      {
        label: "Sorts final top-K result descending",
        pattern: "reverseOrder\\s*\\(\\s*\\)|Comparator\\.comparing|Collections\\.reverse",
      },
    ],
    solutionCode: `import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Deque;
import java.util.List;
import java.util.PriorityQueue;

public class Main {
    static String lastUndo(List<String> actions) {
        Deque<String> undo = new ArrayDeque<>(actions.size());
        for (String a : actions) {
            undo.push(a);
        }
        return undo.isEmpty() ? "" : undo.pop();
    }

    static List<Integer> topKLatencies(List<Integer> latencies, int k) {
        if (k <= 0) return List.of();
        PriorityQueue<Integer> minHeap = new PriorityQueue<>(k + 1);
        for (int ms : latencies) {
            minHeap.offer(ms);
            if (minHeap.size() > k) {
                minHeap.poll();
            }
        }
        List<Integer> result = new ArrayList<>(minHeap);
        result.sort(Comparator.reverseOrder());
        return result;
    }

    public static void main(String[] args) {
        System.out.println("Undo: " + lastUndo(List.of("type-A", "bold", "delete")));
        System.out.println("Top 3: " + topKLatencies(List.of(12, 450, 38, 910, 75, 220), 3));
    }
}`,
    solutionExplanation:
      "`ArrayDeque` is Java's recommended single-threaded stack and queue—backed by a resizable circular array without `Vector`'s synchronized lock overhead. For top-K largest elements, a min-heap of size `k` discards small values immediately in `O(n log k)` time and `O(k)` memory instead of sorting all `n` values.",
    expectedOutput: `Undo: delete
Top 3: [910, 450, 220]`,
    runLocally: "javac Main.java && java Main",
  },

  "collections-specialized-maps-iterators": {
    title: "Fix ConcurrentModificationException & Migrate Hashtable to EnumMap",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "A session reaper crashes with `ConcurrentModificationException` when removing expired tokens inside a `for-each` loop. Meanwhile, a hot routing counter still uses legacy `Hashtable<Stage, Integer>` despite keys belonging to a fixed enum.",
    language: "java",
    starterCode: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.Hashtable;
import java.util.List;
import java.util.Map;

enum Stage { AUTH, VALIDATE, CHARGE }

public class Main {
    // BUG 1: mutating a List inside enhanced for-loop throws ConcurrentModificationException!
    static List<String> purgeExpired(List<String> tokens) {
        for (String t : tokens) {
            if (t.startsWith("exp:")) {
                tokens.remove(t);
            }
        }
        return tokens;
    }

    // LEGACY: Hashtable synchronizes every method and hashes enum keys unnecessarily
    static Map<Stage, Integer> buildCounters() {
        Map<Stage, Integer> counts = new Hashtable<>();
        counts.put(Stage.AUTH, 10);
        counts.put(Stage.VALIDATE, 8);
        counts.put(Stage.CHARGE, 7);
        return counts;
    }

    public static void main(String[] args) {
        List<String> tokens = new ArrayList<>(Arrays.asList("ok:1", "exp:2", "ok:3", "exp:4"));
        System.out.println("Active: " + purgeExpired(tokens));
        System.out.println("Counters: " + buildCounters());
    }
}`,
    tasks: [
      "Fix `purgeExpired` using `Iterator.remove()` or `tokens.removeIf(...)` so `modCount` stays consistent.",
      "Replace `Hashtable<Stage, Integer>` with `EnumMap<Stage, Integer>(Stage.class)` for array-backed `O(1)` enum lookup with zero hashing.",
      "Avoid calling `tokens.remove(...)` directly inside a `for-each` loop.",
    ],
    hints: [
      "`for-each` uses a fail-fast `Iterator` that checks `modCount == expectedModCount`. Removing via `tokens.remove(t)` changes `modCount` behind the iterator's back.",
      "`new EnumMap<>(Stage.class)` stores values in a compact `Object[]` indexed by `enum.ordinal()`—faster and far lighter than `Hashtable` or `HashMap`.",
    ],
    checks: [
      {
        label: "Uses `removeIf(...)` or `Iterator.remove()` instead of `for-each` removal",
        pattern: "(tokens\\.removeIf\\s*\\(|iterator\\.remove\\s*\\()",
        forbidPattern: "tokens\\.remove\\s*\\(\\s*t\\s*\\)",
      },
      {
        label: "Replaces legacy `Hashtable` with `EnumMap<Stage, Integer>`",
        pattern: "new\\s+EnumMap(?:<[^>]*>)?\\s*\\(\\s*Stage\\.class\\s*\\)",
        forbidPattern: "new\\s+Hashtable",
      },
      {
        label: "Removes expired prefix cleanly with `startsWith(\"exp:\")`",
        pattern: "startsWith\\s*\\(\\s*\"exp:\"\\s*\\)",
      },
    ],
    solutionCode: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

enum Stage { AUTH, VALIDATE, CHARGE }

public class Main {
    static List<String> purgeExpired(List<String> tokens) {
        tokens.removeIf(t -> t.startsWith("exp:"));
        return tokens;
    }

    static Map<Stage, Integer> buildCounters() {
        Map<Stage, Integer> counts = new EnumMap<>(Stage.class);
        counts.put(Stage.AUTH, 10);
        counts.put(Stage.VALIDATE, 8);
        counts.put(Stage.CHARGE, 7);
        return counts;
    }

    public static void main(String[] args) {
        List<String> tokens = new ArrayList<>(Arrays.asList("ok:1", "exp:2", "ok:3", "exp:4"));
        System.out.println("Active: " + purgeExpired(tokens));
        System.out.println("Counters: " + buildCounters());
    }
}`,
    solutionExplanation:
      "Enhanced `for` loops hide a fail-fast `Iterator` whose `expectedModCount` throws `ConcurrentModificationException` on structural mutation. `removeIf` (preferred on `ArrayList` because it shifts elements once in `O(n)` instead of `O(n²)`) and `Iterator.remove()` keep state consistent. `EnumMap` uses an internal array indexed by `ordinal()`, beating `Hashtable` in speed, memory, and clarity.",
    expectedOutput: `Active: [ok:1, ok:3]
Counters: {AUTH=10, VALIDATE=8, CHARGE=7}`,
    runLocally: "javac Main.java && java Main",
  },

  "hashmap-internals": {
    title: "Fix Mutable HashMap Key Corruption & Resize Overhead",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "A tenant quota lookup inserts `UserKey(email)` into a `HashMap`, updates `key.email` after a profile change, and suddenly the entry vanishes—`map.get(key)` returns `null` even though it still consumes memory inside the map! Also, loading 10,000 entries triggers repeated `resize()` rehashes.",
    language: "java",
    starterCode: `import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

class UserKey {
    // BUG 1: mutable field used inside hashCode() & equals()!
    String email;

    UserKey(String email) { this.email = email; }

    @Override
    public boolean equals(Object o) {
        return (o instanceof UserKey other) && Objects.equals(email, other.email);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(email);
    }
}

public class Main {
    public static void main(String[] args) {
        int expectedEntries = 1000;
        // BUG 2: default capacity 16 triggers repeated 2x resize & rehash cycles!
        Map<UserKey, Integer> quotas = new HashMap<>();

        UserKey key = new UserKey("old@revizo.dev");
        quotas.put(key, 500);

        // Mutating the key orphans the entry in the OLD hash bucket!
        key.email = "new@revizo.dev";
        System.out.println("After mutation: " + quotas.get(key));
        System.out.println("Map size still: " + quotas.size());
    }
}`,
    tasks: [
      "Make `UserKey.email` `private final` (immutable) so its hash bucket never drifts after insertion.",
      "To change a key's email, `remove(oldKey)` and `put(new UserKey(...), quota)` instead of mutating in place.",
      "Pre-size `HashMap` capacity to `(int) (expectedEntries / 0.75f) + 1` to avoid rehashing during bulk load.",
    ],
    hints: [
      "Once a key is placed into bucket `hash(key) & (n - 1)`, changing its hash-contributing field leaves the node stranded in the old bucket forever—`get()` hashes to the new bucket and misses it.",
      "Because default load factor is `0.75`, storing `1000` entries without resizing requires capacity `ceil(1000 / 0.75) = 1334` (Java rounds up to power of two `2048`).",
    ],
    checks: [
      {
        label: "Makes `UserKey` immutable with `private final String email`",
        pattern: "private\\s+final\\s+String\\s+email;",
      },
      {
        label: "Pre-sizes `HashMap` accounting for `0.75` load factor",
        pattern: "expectedEntries\\s*/\\s*0\\.75[\\s\\S]*new\\s+HashMap(?:<[^>]*>)?\\s*\\(\\s*(?:initialCapacity|\\(?int\\)?)",
      },
      {
        label: "Re-keys cleanly using `remove(...)` + `put(new UserKey(...), ...)`",
        pattern: "quotas\\.remove\\s*\\([\\s\\S]*quotas\\.put\\s*\\(",
      },
    ],
    solutionCode: `import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

class UserKey {
    private final String email;

    UserKey(String email) {
        this.email = Objects.requireNonNull(email);
    }

    String email() {
        return email;
    }

    @Override
    public boolean equals(Object o) {
        return (o instanceof UserKey other) && Objects.equals(email, other.email);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(email);
    }
}

public class Main {
    public static void main(String[] args) {
        int expectedEntries = 1000;
        int initialCapacity = (int) (expectedEntries / 0.75f) + 1;
        Map<UserKey, Integer> quotas = new HashMap<>(initialCapacity);

        UserKey oldKey = new UserKey("old@revizo.dev");
        quotas.put(oldKey, 500);

        Integer quota = quotas.remove(oldKey);
        UserKey newKey = new UserKey("new@revizo.dev");
        quotas.put(newKey, quota);

        System.out.println("Lookup new key: " + quotas.get(newKey));
        System.out.println("Map size: " + quotas.size());
    }
}`,
    solutionExplanation:
      "`HashMap` computes the bucket slot once on `put()`. Mutating a key's `hashCode()` field orphans the node in the original bucket—creating both lookup failures and memory leaks. Immutable keys (like `String`, `UUID`, or Java `record`s) prevent this entirely. Pre-sizing by `expected / 0.75f + 1` avoids repeated power-of-two array reallocations and rehashes.",
    expectedOutput: `Lookup new key: 500
Map size: 1`,
    runLocally: "javac Main.java && java Main",
  },

  "other-collections": {
    title: "Implement a Bounded LRU Cache with LinkedHashMap",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Your API gateway needs a tiny, zero-dependency in-process LRU cache capped at `3` entries: accessing an entry refreshes its recency, and inserting a 4th entry automatically evicts the least recently used key. Build it using `LinkedHashMap`.",
    language: "java",
    starterCode: `import java.util.LinkedHashMap;
import java.util.Map;

class LruCache<K, V> extends LinkedHashMap<K, V> {
    private final int maxEntries;

    LruCache(int maxEntries) {
        // BUG: accessOrder=false tracks INSERTION order, not LRU access order!
        super(maxEntries, 0.75f, false);
        this.maxEntries = maxEntries;
    }

    // TODO: override removeEldestEntry(Map.Entry<K, V> eldest) to evict when size() > maxEntries
}

public class Main {
    public static void main(String[] args) {
        LruCache<String, String> cache = new LruCache<>(3);
        cache.put("A", "1");
        cache.put("B", "2");
        cache.put("C", "3");
        cache.get("A");        // refreshes A as most recently used
        cache.put("D", "4");   // must evict B!
        System.out.println("Remaining keys: " + cache.keySet());
    }
}`,
    tasks: [
      "Pass `accessOrder = true` to `super(maxEntries, 0.75f, true)` so every `get()` and `put()` moves the node to the doubly-linked tail.",
      "Override `removeEldestEntry(Map.Entry<K, V> eldest)` returning `size() > maxEntries`.",
      "Verify `B` is evicted (not `A`) after `cache.get(\"A\")` followed by `cache.put(\"D\", \"4\")`.",
    ],
    hints: [
      "`LinkedHashMap` maintains a doubly-linked list across all `HashMap` entries. With `accessOrder = true`, `get()` moves the hit entry to the tail so the head is always the least-recently-used entry.",
      "Note: `LinkedHashMap` is NOT thread-safe—wrap with `Collections.synchronizedMap` or guard with a lock if shared across threads.",
    ],
    checks: [
      {
        label: "Enables `accessOrder = true` in `super(..., 0.75f, true)`",
        pattern: "super\\s*\\([^,]+,\\s*0\\.75f\\s*,\\s*true\\s*\\)",
      },
      {
        label: "Overrides `removeEldestEntry` returning `size() > maxEntries`",
        pattern: "boolean\\s+removeEldestEntry\\s*\\(\\s*Map\\.Entry<[^>]+>\\s+\\w+\\s*\\)[\\s\\S]*return\\s+size\\s*\\(\\s*\\)\\s*>\\s*maxEntries",
      },
      {
        label: "Uses `@Override` on `removeEldestEntry`",
        pattern: "@Override[\\s\\S]*removeEldestEntry",
      },
    ],
    solutionCode: `import java.util.LinkedHashMap;
import java.util.Map;

class LruCache<K, V> extends LinkedHashMap<K, V> {
    private final int maxEntries;

    LruCache(int maxEntries) {
        super(maxEntries, 0.75f, true);
        this.maxEntries = maxEntries;
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > maxEntries;
    }
}

public class Main {
    public static void main(String[] args) {
        LruCache<String, String> cache = new LruCache<>(3);
        cache.put("A", "1");
        cache.put("B", "2");
        cache.put("C", "3");
        cache.get("A");
        cache.put("D", "4");
        System.out.println("Remaining keys: " + cache.keySet());
    }
}`,
    solutionExplanation:
      "`LinkedHashMap` combines `HashMap` `O(1)` lookup with a doubly-linked list tracking insertion order (default) or access order (`accessOrder = true`). Overriding `removeEldestEntry` triggers automatic `O(1)` eviction right after `put()` whenever the map grows past `maxEntries`.",
    expectedOutput: "Remaining keys: [C, A, D]",
    runLocally: "javac Main.java && java Main",
  },

  "arraylist-linkedlist": {
    title: "Fix O(n²) LinkedList Random Access & Use ArrayDeque for Queues",
    mode: "debug-incident",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "A batch scoring job slows from 4 ms to 18 seconds at 100k rows because it populates a `LinkedList<Integer>` and loops with `list.get(i)`—turning a linear pass into `O(n²)` pointer chasing with terrible CPU cache locality! It also uses `LinkedList` as a FIFO queue.",
    language: "java",
    starterCode: `import java.util.LinkedList;
import java.util.List;

public class Main {
    // BUG: LinkedList.get(i) walks from head/tail every call -> O(n^2)!
    static long sumByIndex(int count) {
        List<Integer> values = new LinkedList<>();
        for (int i = 0; i < count; i++) {
            values.add(i);
        }
        long sum = 0;
        for (int i = 0; i < values.size(); i++) {
            sum += values.get(i);
        }
        return sum;
    }

    // TODO: replace LinkedList queue with ArrayDeque (contiguous ring buffer)
    static String processFifo(List<String> items) {
        LinkedList<String> queue = new LinkedList<>(items);
        return queue.pollFirst();
    }

    public static void main(String[] args) {
        System.out.println("Sum: " + sumByIndex(1000));
        System.out.println("First job: " + processFifo(List.of("job-1", "job-2")));
    }
}`,
    tasks: [
      "Replace `LinkedList<Integer>` with a pre-sized `ArrayList<Integer>(count)` for `O(1)` contiguous array indexing and CPU cache locality.",
      "Replace `LinkedList<String>` queue with `ArrayDeque<String>`.",
      "Verify both `sumByIndex` and `processFifo` return identical results without pointer-chasing node overhead.",
    ],
    hints: [
      "Each `LinkedList` node allocates a separate heap object with `prev`, `next`, and `item` pointers (~24 bytes extra per entry) and misses L1/L2 cache lines on traversal.",
      "`ArrayList` stores references contiguously (`O(1)` random access), and `ArrayDeque` handles FIFO/LIFO in a contiguous circular array with zero node allocations.",
    ],
    checks: [
      {
        label: "Uses pre-sized `ArrayList<Integer>(count)` for indexed reads",
        pattern: "new\\s+ArrayList(?:<[^>]*>)?\\s*\\(\\s*count\\s*\\)",
      },
      {
        label: "Uses `ArrayDeque` instead of `LinkedList` for FIFO queue",
        pattern: "new\\s+ArrayDeque(?:<[^>]*>)?\\s*\\(",
        forbidPattern: "new\\s+LinkedList",
      },
      {
        label: "Keeps indexed loop / enhanced loop cleanly on `ArrayList`",
        pattern: "values\\.get\\s*\\(\\s*i\\s*\\)|for\\s*\\(\\s*int\\s+\\w+\\s*:\\s*values\\s*\\)",
      },
    ],
    solutionCode: `import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;

public class Main {
    static long sumByIndex(int count) {
        List<Integer> values = new ArrayList<>(count);
        for (int i = 0; i < count; i++) {
            values.add(i);
        }
        long sum = 0;
        for (int i = 0; i < values.size(); i++) {
            sum += values.get(i);
        }
        return sum;
    }

    static String processFifo(List<String> items) {
        Deque<String> queue = new ArrayDeque<>(items);
        return queue.pollFirst();
    }

    public static void main(String[] args) {
        System.out.println("Sum: " + sumByIndex(1000));
        System.out.println("First job: " + processFifo(List.of("job-1", "job-2")));
    }
}`,
    solutionExplanation:
      "`LinkedList` is almost never the right choice in modern Java: `get(i)` is `O(n)` making loops `O(n²)`, and every element allocates a wrapper node scattered across heap memory. Pre-sized `ArrayList` gives `O(1)` access and strong cache locality; `ArrayDeque` gives amortized `O(1)` head/tail operations without node overhead.",
    expectedOutput: `Sum: 499500
First job: job-1`,
    runLocally: "javac Main.java && java Main",
  },

  "comparable-comparator": {
    title: "Fix Integer-Overflow compareTo & Null-Safe Multi-Field Sorting",
    mode: "debug-incident",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "A support ticket queue mis-sorts extreme priority values because `compareTo` subtracts `this.priority - other.priority` (signed integer overflow!). On top of that, sorting by `assignee` crashes with `NullPointerException` on unassigned tickets.",
    language: "java",
    starterCode: `import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

record Ticket(int priority, String assignee, String id) implements Comparable<Ticket> {
    // BUG 1: subtraction overflows for Integer.MIN_VALUE / Integer.MAX_VALUE!
    @Override
    public int compareTo(Ticket other) {
        return this.priority - other.priority;
    }
}

public class Main {
    public static void main(String[] args) {
        List<Ticket> tickets = new ArrayList<>(List.of(
                new Ticket(Integer.MIN_VALUE, "asha", "T-1"),
                new Ticket(Integer.MAX_VALUE, null, "T-2"),
                new Ticket(1, "vikram", "T-3"),
                new Ticket(1, null, "T-4")
        ));

        // BUG 2: crashes when assignee is null!
        tickets.sort(Comparator.comparing(Ticket::assignee));
        System.out.println(tickets);
    }
}`,
    tasks: [
      "Fix `Ticket.compareTo` using `Integer.compare(this.priority, other.priority)` (no subtraction overflow).",
      "Sort `tickets` by priority ascending, then by `assignee` ascending placing `null` assignees last (`Comparator.nullsLast(String::compareTo)`), then by `id`.",
      "Eliminate `this.priority - other.priority`.",
    ],
    hints: [
      "`Integer.MIN_VALUE - 1` wraps around to `Integer.MAX_VALUE`, completely flipping sort order and violating TimSort's transitivity contract (`IllegalArgumentException: Comparison method violates its general contract!`).",
      "Chain `Comparator.comparingInt(Ticket::priority).thenComparing(Ticket::assignee, Comparator.nullsLast(Comparator.naturalOrder())).thenComparing(Ticket::id)`.",
    ],
    checks: [
      {
        label: "Uses `Integer.compare` in `compareTo` (no subtraction overflow)",
        pattern: "Integer\\.compare\\s*\\(\\s*this\\.priority\\s*,\\s*other\\.priority\\s*\\)",
        forbidPattern: "this\\.priority\\s*-\\s*other\\.priority",
      },
      {
        label: "Uses `Comparator.comparingInt` with `.thenComparing` chaining",
        pattern: "Comparator\\.comparingInt\\s*\\(\\s*Ticket::priority\\s*\\)[\\s\\S]*\\.thenComparing\\s*\\(",
      },
      {
        label: "Handles null assignees safely with `Comparator.nullsLast`",
        pattern: "Comparator\\.nullsLast\\s*\\(",
      },
    ],
    solutionCode: `import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

record Ticket(int priority, String assignee, String id) implements Comparable<Ticket> {
    @Override
    public int compareTo(Ticket other) {
        return Integer.compare(this.priority, other.priority);
    }
}

public class Main {
    public static void main(String[] args) {
        List<Ticket> tickets = new ArrayList<>(List.of(
                new Ticket(Integer.MIN_VALUE, "asha", "T-1"),
                new Ticket(Integer.MAX_VALUE, null, "T-2"),
                new Ticket(1, "vikram", "T-3"),
                new Ticket(1, null, "T-4")
        ));

        tickets.sort(
                Comparator.comparingInt(Ticket::priority)
                        .thenComparing(Ticket::assignee, Comparator.nullsLast(String::compareTo))
                        .thenComparing(Ticket::id)
        );
        System.out.println(tickets);
    }
}`,
    solutionExplanation:
      "`Comparable` defines a single natural ordering inside the class, while `Comparator` composes arbitrary external orderings without modifying the domain type. Using `Integer.compare` prevents silent overflow on extreme ints, and `Comparator.nullsLast` keeps TimSort safe against nullable fields.",
    expectedOutput: `[Ticket[priority=-2147483648, assignee=asha, id=T-1], Ticket[priority=1, assignee=vikram, id=T-3], Ticket[priority=1, assignee=null, id=T-4], Ticket[priority=2147483647, assignee=null, id=T-2]]`,
    runLocally: "javac Main.java && java Main",
  },

  "concurrent-collections": {
    title: "Fix Non-Atomic Check-Then-Act Race on ConcurrentHashMap",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Even though `rateCounts` is a `ConcurrentHashMap`, production still drops increments and initializes duplicate per-tenant buckets under load! Why? Compound check-then-act (`if (!containsKey) put`) and `get + 1 + put` are NOT atomic across two separate calls.",
    language: "java",
    starterCode: `import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

public class Main {
    private final Map<String, Integer> hitCounts = new ConcurrentHashMap<>();
    private final Map<String, List<String>> tenantTags = new ConcurrentHashMap<>();

    // BUG 1: get + put race loses increments under concurrent threads!
    void recordHit(String tenant) {
        Integer current = hitCounts.get(tenant);
        hitCounts.put(tenant, (current == null ? 0 : current) + 1);
    }

    // BUG 2: containsKey + put race overwrites another thread's list!
    void addTag(String tenant, String tag) {
        if (!tenantTags.containsKey(tenant)) {
            tenantTags.put(tenant, new ArrayList<>());
        }
        tenantTags.get(tenant).add(tag);
    }

    public static void main(String[] args) {
        Main m = new Main();
        m.recordHit("t1");
        m.recordHit("t1");
        m.addTag("t1", "vip");
        System.out.println("hits=" + m.hitCounts + " tags=" + m.tenantTags);
    }
}`,
    tasks: [
      "Replace `get`/`put` in `recordHit` with atomic `hitCounts.merge(tenant, 1, Integer::sum)`.",
      "Replace `containsKey`/`put` in `addTag` with atomic `computeIfAbsent` backed by a thread-safe collection (`ConcurrentHashMap.newKeySet()` or `CopyOnWriteArrayList`).",
      "Remove the non-atomic `containsKey` check and `new ArrayList<>()` value.",
    ],
    hints: [
      "`ConcurrentHashMap` uses lock-free CAS on empty bins and per-bin `synchronized` locking on updates—so single compound operations like `merge()` and `computeIfAbsent()` execute atomically per key.",
      "Even after `computeIfAbsent` safely creates a bucket, mutating an `ArrayList` concurrently is unsafe—use `CopyOnWriteArrayList` or `ConcurrentHashMap.newKeySet()` (for unique tags).",
    ],
    checks: [
      {
        label: "Uses atomic `merge(tenant, 1, Integer::sum)` in `recordHit`",
        pattern: "hitCounts\\.merge\\s*\\(\\s*tenant\\s*,\\s*1\\s*,\\s*Integer::sum\\s*\\)",
      },
      {
        label: "Uses atomic `computeIfAbsent` in `addTag` (no `containsKey` race)",
        pattern: "tenantTags\\.computeIfAbsent\\s*\\(",
        forbidPattern: "containsKey\\s*\\(\\s*tenant\\s*\\)",
      },
      {
        label: "Uses thread-safe bucket (`CopyOnWriteArrayList` or `ConcurrentHashMap.newKeySet()`)",
        pattern: "(CopyOnWriteArrayList|ConcurrentHashMap\\.newKeySet\\s*\\(\\s*\\))",
      },
    ],
    solutionCode: `import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

public class Main {
    private final Map<String, Integer> hitCounts = new ConcurrentHashMap<>();
    private final Map<String, Set<String>> tenantTags = new ConcurrentHashMap<>();

    void recordHit(String tenant) {
        hitCounts.merge(tenant, 1, Integer::sum);
    }

    void addTag(String tenant, String tag) {
        tenantTags.computeIfAbsent(tenant, k -> ConcurrentHashMap.newKeySet()).add(tag);
    }

    public static void main(String[] args) {
        Main m = new Main();
        m.recordHit("t1");
        m.recordHit("t1");
        m.addTag("t1", "vip");
        System.out.println("hits=" + m.hitCounts + " tags=" + m.tenantTags);
    }
}`,
    solutionExplanation:
      "Individual calls on `ConcurrentHashMap` are thread-safe, but sequences like `get` followed by `put` or `containsKey` followed by `put` create classic TOCTOU races. `merge()` and `computeIfAbsent()` run atomically under the bin lock (or CAS), and pairing them with `ConcurrentHashMap.newKeySet()` guarantees the inner collection is also thread-safe.",
    expectedOutput: "hits={t1=2} tags={t1=[vip]}",
    runLocally: "javac Main.java && java Main",
  },

  "exception-hierarchy-twr": {
    title: "Fix Resource Leak & Swallowed Error with try-with-resources",
    mode: "debug-incident",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "Your DB batch reader leaks connections whenever `read()` throws an exception, AND a broad `catch (Throwable t)` swallows fatal `OutOfMemoryError`s while masking the primary exception when `close()` also fails!",
    language: "java",
    starterCode: `import java.io.IOException;

class FakeConnection implements AutoCloseable {
    String read() throws IOException {
        throw new IOException("Query timed out");
    }

    @Override
    public void close() throws IOException {
        throw new IOException("Socket already reset during close");
    }
}

public class Main {
    static String fetch() {
        FakeConnection conn = new FakeConnection();
        try {
            String data = conn.read();
            conn.close(); // BUG 1: leaked when read() throws!
            return data;
        } catch (Throwable t) { // BUG 2: catches fatal JVM Error (OutOfMemoryError)!
            return "fallback";
        }
    }

    public static void main(String[] args) {
        System.out.println(fetch());
    }
}`,
    tasks: [
      "Refactor `fetch()` to open `FakeConnection` inside a `try-with-resources` header (`try (FakeConnection conn = new FakeConnection())`).",
      "Replace `catch (Throwable t)` with `catch (IOException e)` so JVM `Error`s propagate untouched.",
      "Inspect and log suppressed exceptions via `e.getSuppressed()` so the close failure isn't silently lost.",
    ],
    hints: [
      "With `try-with-resources`, the compiler emits bytecode guaranteeing `close()` runs in reverse declaration order, keeps the PRIMARY exception from the `try` block, and attaches any `close()` exception via `addSuppressed()`.",
      "Never catch `Throwable` or `Error` in business code—only catch specific `Exception` subtypes you can actually recover from.",
    ],
    checks: [
      {
        label: "Uses `try-with-resources` to manage `FakeConnection`",
        pattern: "try\\s*\\(\\s*FakeConnection\\s+\\w+\\s*=\\s*new\\s+FakeConnection\\s*\\(\\s*\\)\\s*\\)",
      },
      {
        label: "Catches `IOException` specifically (never `Throwable`)",
        pattern: "catch\\s*\\(\\s*IOException\\s+",
        forbidPattern: "catch\\s*\\(\\s*Throwable",
      },
      {
        label: "Inspects suppressed exceptions with `getSuppressed()`",
        pattern: "\\.getSuppressed\\s*\\(\\s*\\)",
      },
    ],
    solutionCode: `import java.io.IOException;
import java.util.Arrays;

class FakeConnection implements AutoCloseable {
    String read() throws IOException {
        throw new IOException("Query timed out");
    }

    @Override
    public void close() throws IOException {
        throw new IOException("Socket already reset during close");
    }
}

public class Main {
    static String fetch() {
        try (FakeConnection conn = new FakeConnection()) {
            return conn.read();
        } catch (IOException e) {
            System.out.println("Primary: " + e.getMessage());
            System.out.println("Suppressed: " + Arrays.toString(e.getSuppressed()));
            return "fallback";
        }
    }

    public static void main(String[] args) {
        System.out.println("Result: " + fetch());
    }
}`,
    solutionExplanation:
      "`try-with-resources` guarantees deterministic cleanup for any `AutoCloseable` without manual `finally` boilerplate. Unlike a naive `try/finally` where an exception in `close()` overwrites the original exception, TWR preserves the primary `read()` failure and attaches the `close()` failure in `e.getSuppressed()`. Catching `IOException` instead of `Throwable` ensures fatal JVM `Error`s are never hidden.",
    expectedOutput: `Primary: Query timed out
Suppressed: [java.io.IOException: Socket already reset during close]
Result: fallback`,
    runLocally: "javac Main.java && java Main",
  },

  "exception-mechanics-rules": {
    title: "Fix finally Return Swallowing & Preserve Exception Cause Chain",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Production payment failures mysteriously return `\"OK\"` with zero stack traces in logs! Why? A `return \"OK\"` inside `finally` silently discards the thrown `RuntimeException`, and a wrapper exception drops the original root cause.",
    language: "java",
    starterCode: `class PaymentException extends RuntimeException {
    PaymentException(String message, Throwable cause) {
        super(message, cause);
    }
}

public class Main {
    static String chargeCard(boolean failGateway) {
        try {
            if (failGateway) {
                throw new IllegalStateException("Gateway 503");
            }
            return "CHARGED";
        } catch (IllegalStateException e) {
            // BUG 1: drops original cause 'e' — impossible to debug root cause!
            throw new PaymentException("Charge failed", null);
        } finally {
            // BUG 2: return inside finally SWALLOWS both return values AND thrown exceptions!
            return "OK";
        }
    }

    public static void main(String[] args) {
        System.out.println("Status: " + chargeCard(true));
    }
}`,
    tasks: [
      "Remove `return \"OK\";` from the `finally` block—reserve `finally` strictly for cleanup/logging side effects.",
      "Pass the original exception `e` as the cause: `throw new PaymentException(\"Charge failed\", e);`.",
      "Catch `PaymentException` in `main` and print both `e.getMessage()` and `e.getCause().getMessage()`.",
    ],
    hints: [
      "In Java, executing `return` or `throw` inside `finally` abruptly overrides any pending `return` or exception from `try`/`catch`—never return from `finally`.",
      "Always preserve cause chaining (`new PaymentException(msg, e)`) when translating low-level exceptions across architectural layers.",
    ],
    checks: [
      {
        label: "Preserves root cause `e` inside `new PaymentException(..., e)`",
        pattern: "new\\s+PaymentException\\s*\\([^,]+,\\s*e\\s*\\)",
      },
      {
        label: "Removes `return` statement from `finally` block",
        forbidPattern: "finally\\s*\\{[^}]*return\\s+",
      },
      {
        label: "Catches `PaymentException` and inspects `getCause()` in `main`",
        pattern: "catch\\s*\\(\\s*PaymentException\\s+[a-zA-Z_]\\w*\\s*\\)[\\s\\S]*\\.getCause\\s*\\(\\s*\\)",
      },
    ],
    solutionCode: `class PaymentException extends RuntimeException {
    PaymentException(String message, Throwable cause) {
        super(message, cause);
    }
}

public class Main {
    static String chargeCard(boolean failGateway) {
        try {
            if (failGateway) {
                throw new IllegalStateException("Gateway 503");
            }
            return "CHARGED";
        } catch (IllegalStateException e) {
            throw new PaymentException("Charge failed", e);
        } finally {
            System.out.println("Audit cleanup complete");
        }
    }

    public static void main(String[] args) {
        try {
            System.out.println("Status: " + chargeCard(true));
        } catch (PaymentException e) {
            System.out.println("Error: " + e.getMessage() + " | Cause: " + e.getCause().getMessage());
        }
    }
}`,
    solutionExplanation:
      "A `finally` block executes for cleanup even when an exception propagates, unless the JVM exits (`System.exit`) or halts. Placing `return` inside `finally` silently swallows pending exceptions and return values. Forwarding `e` to `super(message, cause)` retains the full stack trace chain for incident triage.",
    expectedOutput: `Audit cleanup complete
Error: Charge failed | Cause: Gateway 503`,
    runLocally: "javac Main.java && java Main",
  },

  "thread-lifecycle-lock-scopes": {
    title: "Fix thread.run() Bug, Daemon Flag & Private Final Lock",
    mode: "debug-incident",
    difficulty: "Beginner",
    estimatedMins: 10,
    scenario:
      "A background heartbeat worker blocks the `main` thread forever (because someone called `.run()` instead of `.start()`), prevents clean JVM shutdown (non-daemon), and synchronizes on a non-final boxed `Integer` lock—completely breaking mutual exclusion!",
    language: "java",
    starterCode: `public class Main {
    // BUG 1: boxed Integer can be reassigned & cached (-128..127) across unrelated classes!
    private Integer lock = 0;
    private int count = 0;

    void increment() {
        synchronized (lock) {
            count++;
            lock = count; // reassigns lock reference on every call!
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Main app = new Main();
        Thread worker = new Thread(() -> {
            app.increment();
            System.out.println("Worker thread: " + Thread.currentThread().getName());
        }, "metrics-daemon");

        // BUG 2: daemon flag must be set BEFORE start()
        // BUG 3: calling run() executes synchronously on 'main' instead of spawning a thread!
        worker.run();
        System.out.println("Count: " + app.count);
    }
}`,
    tasks: [
      "Replace `private Integer lock` with `private final Object lock = new Object();` and remove `lock = count;`.",
      "Call `worker.setDaemon(true)` BEFORE `worker.start()` so a background worker won't block JVM exit.",
      "Replace `worker.run()` with `worker.start()` and `worker.join()` to verify execution runs on `metrics-daemon`.",
    ],
    hints: [
      "Calling `worker.run()` directly is just an ordinary method call on the caller's thread (`main`). Only `worker.start()` registers a new OS/JVM thread and transitions state from `NEW` -> `RUNNABLE`.",
      "Never synchronize on boxed primitives (`Integer`), `String` literals, or reassigned fields—two threads will end up locking completely different monitors.",
    ],
    checks: [
      {
        label: "Uses a `private final Object lock = new Object()` monitor",
        pattern: "private\\s+final\\s+Object\\s+lock\\s*=\\s*new\\s+Object\\s*\\(\\s*\\)",
      },
      {
        label: "Marks thread daemon BEFORE calling `worker.start()`",
        pattern: "worker\\.setDaemon\\s*\\(\\s*true\\s*\\)[\\s\\S]*worker\\.start\\s*\\(\\s*\\)",
      },
      {
        label: "Calls `start()` + `join()` and removes `worker.run()`",
        pattern: "worker\\.join\\s*\\(\\s*\\)",
        forbidPattern: "worker\\.run\\s*\\(\\s*\\)",
      },
    ],
    solutionCode: `public class Main {
    private final Object lock = new Object();
    private int count = 0;

    void increment() {
        synchronized (lock) {
            count++;
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Main app = new Main();
        Thread worker = new Thread(() -> {
            app.increment();
            System.out.println("Worker thread: " + Thread.currentThread().getName());
        }, "metrics-daemon");

        worker.setDaemon(true);
        worker.start();
        worker.join();
        System.out.println("Count: " + app.count);
    }
}`,
    solutionExplanation:
      "`start()` allocates a thread stack and schedules `run()` concurrently (`NEW` -> `RUNNABLE`); calling `run()` directly executes inline on `main`. Setting `setDaemon(true)` before `start()` allows the JVM to exit once non-daemon user threads finish. Locking on a `private final Object` ensures every thread contests the exact same unexposed monitor.",
    expectedOutput: `Worker thread: metrics-daemon
Count: 1`,
    runLocally: "javac Main.java && java Main",
  },

  "synchronization-primitives": {
    title: "Break an AB-BA Deadlock with Deterministic Lock Ordering",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Concurrent bank transfers deadlock permanently in production: Thread 1 calls `transfer(accA, accB, 100)` locking `A` then waiting for `B`, while Thread 2 calls `transfer(accB, accA, 50)` locking `B` then waiting for `A`. Fix the cycle using global lock ordering and make the stop flag `volatile`.",
    language: "java",
    starterCode: `class Account {
    final int id;
    long balance;

    Account(int id, long balance) {
        this.id = id;
        this.balance = balance;
    }
}

public class Main {
    // BUG 1: non-volatile stop flag may never become visible to worker threads
    static boolean running = true;

    // BUG 2: AB-BA lock inversion deadlock when two threads transfer in opposite directions!
    static void transfer(Account from, Account to, long amount) {
        synchronized (from) {
            synchronized (to) {
                if (from.balance >= amount) {
                    from.balance -= amount;
                    to.balance += amount;
                }
            }
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Account a = new Account(1, 1000);
        Account b = new Account(2, 1000);
        Thread t1 = new Thread(() -> { for (int i = 0; i < 1000; i++) transfer(a, b, 1); });
        Thread t2 = new Thread(() -> { for (int i = 0; i < 1000; i++) transfer(b, a, 1); });
        t1.start(); t2.start();
        t1.join(); t2.join();
        running = false;
        System.out.println("Total invariant: " + (a.balance + b.balance));
    }
}`,
    tasks: [
      "Mark `static volatile boolean running = true;` to guarantee cross-thread visibility.",
      "Order lock acquisition deterministically by `id`: assign `first = from.id < to.id ? from : to` and `second = from.id < to.id ? to : from` (guard `from.id == to.id` as a no-op or tie-breaker).",
      "Acquire `synchronized (first)` then `synchronized (second)` so circular wait is mathematically impossible.",
    ],
    hints: [
      "Deadlock requires 4 Coffman conditions: mutual exclusion, hold-and-wait, no preemption, and circular wait. Ordering locks globally breaks circular wait.",
      "Both `transfer(a, b)` and `transfer(b, a)` will now always lock account `1` before account `2`.",
    ],
    checks: [
      {
        label: "Marks `running` flag as `volatile`",
        pattern: "volatile\\s+boolean\\s+running",
      },
      {
        label: "Orders locks deterministically by `id` (`first` and `second`)",
        pattern: "Account\\s+first\\s*=\\s*from\\.id\\s*<\\s*to\\.id",
      },
      {
        label: "Synchronizes strictly on `first` then `second` (not `from` then `to`)",
        pattern: "synchronized\\s*\\(\\s*first\\s*\\)[\\s\\S]*synchronized\\s*\\(\\s*second\\s*\\)",
        forbidPattern: "synchronized\\s*\\(\\s*from\\s*\\)",
      },
    ],
    solutionCode: `class Account {
    final int id;
    long balance;

    Account(int id, long balance) {
        this.id = id;
        this.balance = balance;
    }
}

public class Main {
    static volatile boolean running = true;

    static void transfer(Account from, Account to, long amount) {
        if (from.id == to.id) return;
        Account first = from.id < to.id ? from : to;
        Account second = from.id < to.id ? to : from;

        synchronized (first) {
            synchronized (second) {
                if (from.balance >= amount) {
                    from.balance -= amount;
                    to.balance += amount;
                }
            }
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Account a = new Account(1, 1000);
        Account b = new Account(2, 1000);
        Thread t1 = new Thread(() -> { for (int i = 0; i < 1000; i++) transfer(a, b, 1); });
        Thread t2 = new Thread(() -> { for (int i = 0; i < 1000; i++) transfer(b, a, 1); });
        t1.start(); t2.start();
        t1.join(); t2.join();
        running = false;
        System.out.println("Total invariant: " + (a.balance + b.balance) + " running=" + running);
    }
}`,
    solutionExplanation:
      "Every transfer acquires locks in strictly ascending `account.id` order, eliminating the circular-wait condition required for deadlock. If IDs could collide in a real system, break ties with `System.identityHashCode` and a global tie-breaker lock. `volatile` ensures writes to `running` flush straight to main memory and are never cached stale in a CPU register.",
    expectedOutput: "Total invariant: 2000 running=false",
    runLocally: "javac Main.java && java Main",
  },

  "thread-executors": {
    title: "Build a Bounded ExecutorService with Callable Timeout & Graceful Shutdown",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "An order aggregator spawns raw `new Thread(...)` instances per item, waits indefinitely for slow downstream replies, and forgets to shut down its threads—causing memory leaks on deploy! Replace it with a bounded `ExecutorService`, `Callable<Integer>`, timed `Future.get()`, and graceful shutdown.",
    language: "java",
    starterCode: `import java.util.List;
import java.util.concurrent.Callable;

public class Main {
    static int aggregateScores(List<Callable<Integer>> tasks) {
        // TODO 1: create bounded ExecutorService (e.g. Executors.newFixedThreadPool(4))
        // TODO 2: submit all tasks and collect List<Future<Integer>>
        // TODO 3: read each result with future.get(200, TimeUnit.MILLISECONDS), handling TimeoutException
        // TODO 4: shutdown() + awaitTermination(...) + shutdownNow() inside finally
        return 0;
    }

    public static void main(String[] args) {
        List<Callable<Integer>> tasks = List.of(
                () -> 40,
                () -> 60,
                () -> { Thread.sleep(500); return 999; } // should time out!
        );
        System.out.println("Total score: " + aggregateScores(tasks));
    }
}`,
    tasks: [
      "Create a bounded `ExecutorService` with `Executors.newFixedThreadPool(4)` (never unbounded raw threads).",
      "Submit every `Callable<Integer>` and fetch results with `future.get(200, TimeUnit.MILLISECONDS)`, cancelling timed-out futures (`future.cancel(true)`).",
      "Execute `pool.shutdown()`, `pool.awaitTermination(...)`, and fallback `pool.shutdownNow()` inside a `finally` block.",
    ],
    hints: [
      "`Runnable` cannot return a value or throw checked exceptions; `Callable<V>` returns `V` wrapped in a `Future<V>`.",
      "Always call `future.cancel(true)` on `TimeoutException` and follow the JDK's two-phase shutdown (`shutdown()` -> `awaitTermination()` -> `shutdownNow()`).",
    ],
    checks: [
      {
        label: "Uses bounded `ExecutorService` (`newFixedThreadPool` or `ThreadPoolExecutor`)",
        pattern: "(Executors\\.newFixedThreadPool|new\\s+ThreadPoolExecutor)\\s*\\(",
      },
      {
        label: "Reads `Future` with explicit timeout and handles `TimeoutException`",
        pattern: "\\.get\\s*\\(\\s*\\d+\\s*,\\s*TimeUnit\\.[A-Z]+\\s*\\)[\\s\\S]*TimeoutException",
      },
      {
        label: "Performs graceful `shutdown()` + `awaitTermination(...)` in `finally`",
        pattern: "finally\\s*\\{[\\s\\S]*\\.shutdown\\s*\\(\\s*\\)[\\s\\S]*awaitTermination\\s*\\(",
      },
    ],
    solutionCode: `import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;

public class Main {
    static int aggregateScores(List<Callable<Integer>> tasks) {
        ExecutorService pool = Executors.newFixedThreadPool(4);
        List<Future<Integer>> futures = new ArrayList<>(tasks.size());
        int sum = 0;
        try {
            for (Callable<Integer> task : tasks) {
                futures.add(pool.submit(task));
            }
            for (Future<Integer> future : futures) {
                try {
                    sum += future.get(200, TimeUnit.MILLISECONDS);
                } catch (TimeoutException e) {
                    future.cancel(true);
                } catch (ExecutionException e) {
                    System.out.println("Task failed: " + e.getCause());
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    break;
                }
            }
        } finally {
            pool.shutdown();
            try {
                if (!pool.awaitTermination(1, TimeUnit.SECONDS)) {
                    pool.shutdownNow();
                }
            } catch (InterruptedException e) {
                pool.shutdownNow();
                Thread.currentThread().interrupt();
            }
        }
        return sum;
    }

    public static void main(String[] args) {
        List<Callable<Integer>> tasks = List.of(
                () -> 40,
                () -> 60,
                () -> { Thread.sleep(500); return 999; }
        );
        System.out.println("Total score: " + aggregateScores(tasks));
    }
}`,
    solutionExplanation:
      "`ExecutorService` reuses worker threads and caps concurrency, while `Callable<V>` + `Future<V>` carry typed results and exceptions. Bounded `get(timeout, unit)` protects p99 latency, and `shutdown()` + `awaitTermination()` + `shutdownNow()` inside `finally` ensures worker threads never leak or block JVM exit.",
    expectedOutput: "Total score: 100",
    runLocally: "javac Main.java && java Main",
  },

  "concurrency-fundamentals": {
    title: "Upgrade synchronized to ReentrantLock with tryLock Timeout & Condition",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 14,
    scenario:
      "A bounded job buffer uses `synchronized` with `if (queue.isEmpty()) wait()`, causing spurious-wakeup bugs (`NoSuchElementException`) and indefinite hangs when a writer stalls holding the monitor. Migrate to `ReentrantLock` + `Condition` + timed `tryLock()`.",
    language: "java",
    starterCode: `import java.util.ArrayDeque;
import java.util.Deque;

class BoundedBuffer<T> {
    private final Deque<T> queue = new ArrayDeque<>();
    private final int capacity;

    BoundedBuffer(int capacity) {
        this.capacity = capacity;
    }

    // BUG 1: 'if' breaks on spurious wakeup (must loop with 'while'!)
    // BUG 2: intrinsic synchronized cannot time out or separate notFull / notEmpty wait sets
    synchronized void put(T item) throws InterruptedException {
        if (queue.size() == capacity) {
            wait();
        }
        queue.addLast(item);
        notify();
    }

    synchronized T take() throws InterruptedException {
        if (queue.isEmpty()) {
            wait();
        }
        T val = queue.removeFirst();
        notify();
        return val;
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        BoundedBuffer<String> buf = new BoundedBuffer<>(2);
        buf.put("job-1");
        System.out.println("Took: " + buf.take());
    }
}`,
    tasks: [
      "Replace `synchronized` with `private final ReentrantLock lock = new ReentrantLock();` and two dedicated `Condition` objects (`notFull`, `notEmpty`).",
      "Replace `if (...) wait()` with `while (...) await()` and wake waiters with `signal()` (avoiding lost wakeups).",
      "Acquire with `lock.tryLock(500, TimeUnit.MILLISECONDS)` (or `lock.lock()`) and always call `lock.unlock()` strictly inside `finally`.",
    ],
    hints: [
      "Always pair `lock.lock()` / `if (lock.tryLock(...))` with `try { ... } finally { lock.unlock(); }`—an uncaught exception without `finally` permanently strands the lock.",
      "Two separate `Condition` queues let producers wake ONLY consumers (`notEmpty.signal()`) instead of waking other producers.",
    ],
    checks: [
      {
        label: "Uses `ReentrantLock` with separate `notFull` and `notEmpty` `Condition`s",
        pattern: "new\\s+ReentrantLock\\s*\\(\\s*\\)[\\s\\S]*lock\\.newCondition\\s*\\(\\s*\\)",
      },
      {
        label: "Loops with `while` around `await()` (prevents spurious-wakeup bug)",
        pattern: "while\\s*\\([^)]*(size\\s*\\(\\s*\\)\\s*==\\s*capacity|isEmpty\\s*\\(\\s*\\))[^)]*\\)[\\s\\S]*\\.await\\s*\\(\\s*\\)",
      },
      {
        label: "Uses `tryLock` timeout and unlocks strictly inside `finally`",
        pattern: "tryLock\\s*\\([\\s\\S]*finally\\s*\\{\\s*lock\\.unlock\\s*\\(\\s*\\);",
      },
    ],
    solutionCode: `import java.util.ArrayDeque;
import java.util.Deque;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.Condition;
import java.util.concurrent.locks.ReentrantLock;

class BoundedBuffer<T> {
    private final Deque<T> queue = new ArrayDeque<>();
    private final int capacity;
    private final ReentrantLock lock = new ReentrantLock();
    private final Condition notFull = lock.newCondition();
    private final Condition notEmpty = lock.newCondition();

    BoundedBuffer(int capacity) {
        this.capacity = capacity;
    }

    boolean put(T item) throws InterruptedException {
        if (!lock.tryLock(500, TimeUnit.MILLISECONDS)) {
            return false;
        }
        try {
            while (queue.size() == capacity) {
                notFull.await();
            }
            queue.addLast(item);
            notEmpty.signal();
            return true;
        } finally {
            lock.unlock();
        }
    }

    T take() throws InterruptedException {
        if (!lock.tryLock(500, TimeUnit.MILLISECONDS)) {
            throw new IllegalStateException("Timed out acquiring buffer lock");
        }
        try {
            while (queue.isEmpty()) {
                notEmpty.await();
            }
            T val = queue.removeFirst();
            notFull.signal();
            return val;
        } finally {
            lock.unlock();
        }
    }
}

public class Main {
    public static void main(String[] args) throws InterruptedException {
        BoundedBuffer<String> buf = new BoundedBuffer<>(2);
        buf.put("job-1");
        System.out.println("Took: " + buf.take());
    }
}`,
    solutionExplanation:
      "`ReentrantLock` adds capabilities intrinsic `synchronized` lacks: timed `tryLock()`, interruptible locking, optional fairness, and multiple `Condition` wait queues (`notFull`/`notEmpty`). Always re-check conditions inside a `while` loop to survive spurious wakeups, and always unlock inside `finally`.",
    expectedOutput: "Took: job-1",
    runLocally: "javac Main.java && java Main",
  },

  "memory-model-atomics": {
    title: "Fix JMM Visibility Hang & Lost Updates with volatile + CAS Atomics",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 12,
    scenario:
      "Under JDK's C2 JIT compiler, a worker loop checking `while (running)` hangs forever because the compiler hoists the non-volatile read out of the loop! Worse, `counter++` drops thousands of increments across 4 threads, and `updateMax()` suffers a read-modify-write race.",
    language: "java",
    starterCode: `public class Main {
    // BUG 1: non-volatile flag -> JIT may hoist read; no happens-before edge!
    private static boolean running = true;
    // BUG 2: counter++ is 3 non-atomic steps (read -> add -> write)!
    private static long counter = 0;
    private static long maxLatency = 0;

    static void recordLatency(long ms) {
        counter++;
        // BUG 3: non-atomic conditional max update
        if (ms > maxLatency) {
            maxLatency = ms;
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Thread worker = new Thread(() -> {
            while (running) {
                recordLatency(12);
            }
        });
        worker.start();
        Thread.sleep(50);
        running = false;
        worker.join();
        System.out.println("count=" + counter + " max=" + maxLatency);
    }
}`,
    tasks: [
      "Declare `running` as `volatile boolean` to establish a Java Memory Model happens-before edge.",
      "Replace `long counter` with `AtomicLong` (or `LongAdder`) and call `incrementAndGet()` / `increment()`.",
      "Implement `recordLatency` max tracking lock-free using a `compareAndSet` loop (or `accumulateAndGet(ms, Math::max)`).",
    ],
    hints: [
      "`volatile` provides *visibility* and *ordering* (prevents instruction reordering across the write/read), NOT atomicity for compound read-modify-write operations like `counter++`.",
      "`AtomicLong.accumulateAndGet(ms, Math::max)` performs a clean hardware CAS retry loop internally with zero locks.",
    ],
    checks: [
      {
        label: "Marks `running` flag `volatile` for JMM happens-before visibility",
        pattern: "volatile\\s+boolean\\s+running",
      },
      {
        label: "Uses `AtomicLong` or `LongAdder` for lock-free counter updates",
        pattern: "new\\s+(AtomicLong|LongAdder)\\s*\\(",
        forbidPattern: "counter\\+\\+",
      },
      {
        label: "Updates `maxLatency` atomically via `compareAndSet` or `accumulateAndGet`",
        pattern: "(compareAndSet|accumulateAndGet|updateAndGet)\\s*\\(",
      },
    ],
    solutionCode: `import java.util.concurrent.atomic.AtomicLong;

public class Main {
    private static volatile boolean running = true;
    private static final AtomicLong counter = new AtomicLong(0);
    private static final AtomicLong maxLatency = new AtomicLong(0);

    static void recordLatency(long ms) {
        counter.incrementAndGet();
        maxLatency.accumulateAndGet(ms, Math::max);
    }

    public static void main(String[] args) throws InterruptedException {
        Thread worker = new Thread(() -> {
            while (running) {
                recordLatency(12);
            }
        });
        worker.start();
        Thread.sleep(50);
        running = false;
        worker.join();
        System.out.println("count>0: " + (counter.get() > 0) + " max=" + maxLatency.get());
    }
}`,
    solutionExplanation:
      "Under the Java Memory Model, writing a `volatile` variable *happens-before* every subsequent read of that variable—forbidding JIT register hoisting and stale CPU cache reads. For compound updates (`counter++`, conditional max), `AtomicLong` uses CPU Compare-And-Swap (`CAS`) instructions so updates are both visible and atomic without mutex blocking.",
    expectedOutput: "count>0: true max=12",
    runLocally: "javac Main.java && java Main",
  },

  "virtual-threads-loom": {
    title: "Migrate Blocking Fan-Out to JDK 21 Virtual Threads Without Pinning",
    mode: "code-challenge",
    difficulty: "Advanced",
    estimatedMins: 14,
    scenario:
      "A gateway fanning out 10,000 blocking HTTP calls stalls on a 16-thread platform pool. Migrate it to JDK 21 Virtual Threads (`Project Loom`), remove a `synchronized` block wrapping blocking I/O (which pins the carrier OS thread on JDK 21!), and cap downstream DB concurrency with a `Semaphore`.",
    language: "java",
    starterCode: `import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.stream.IntStream;

public class Main {
    private final Object ioLock = new Object();

    String callDownstream(int id) {
        // BUG 1: synchronized around blocking I/O PINS the carrier OS thread in JDK 21!
        synchronized (ioLock) {
            try {
                Thread.sleep(50); // simulates blocking socket read
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            return "ok-" + id;
        }
    }

    int runFanOut(int count) {
        // BUG 2: fixed platform thread pool serializes blocking calls!
        ExecutorService pool = Executors.newFixedThreadPool(8);
        try {
            var futures = IntStream.range(0, count)
                    .mapToObj(i -> pool.submit(() -> callDownstream(i)))
                    .toList();
            return futures.size();
        } finally {
            pool.shutdown();
        }
    }

    public static void main(String[] args) {
        System.out.println("Submitted: " + new Main().runFanOut(50));
    }
}`,
    tasks: [
      "Switch `Executors.newFixedThreadPool(8)` to `try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor())` (JDK 21+).",
      "Replace `synchronized (ioLock)` around blocking I/O with `ReentrantLock` (`lock()`/`finally unlock()`) so virtual threads unmount cleanly without pinning carrier threads.",
      "Guard downstream concurrency with a `Semaphore` (e.g., `new Semaphore(10)`) to avoid overwhelming the target database.",
    ],
    hints: [
      "Virtual threads are cheap (~1 KB stack), so *never* pool them—use one virtual thread per task via `Executors.newVirtualThreadPerTaskExecutor()` and throttle downstream load with `Semaphore`.",
      "On JDK 21 (before JDK 24's JEP 491), blocking inside `synchronized` pins the virtual thread to its carrier platform thread. Replace with `ReentrantLock`.",
    ],
    checks: [
      {
        label: "Uses `Executors.newVirtualThreadPerTaskExecutor()` inside try-with-resources",
        pattern: "try\\s*\\([^)]*Executors\\.newVirtualThreadPerTaskExecutor\\s*\\(\\s*\\)",
      },
      {
        label: "Replaces `synchronized` around I/O with `ReentrantLock` to avoid pinning",
        pattern: "new\\s+ReentrantLock\\s*\\(\\s*\\)[\\s\\S]*finally\\s*\\{\\s*ioLock\\.unlock\\s*\\(\\s*\\);",
        forbidPattern: "synchronized\\s*\\(\\s*ioLock\\s*\\)",
      },
      {
        label: "Throttles downstream concurrency using a `Semaphore`",
        pattern: "new\\s+Semaphore\\s*\\(\\s*\\d+\\s*\\)[\\s\\S]*acquire\\s*\\(\\s*\\)[\\s\\S]*release\\s*\\(\\s*\\)",
      },
    ],
    solutionCode: `import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.Semaphore;
import java.util.concurrent.locks.ReentrantLock;
import java.util.stream.IntStream;

public class Main {
    private final ReentrantLock ioLock = new ReentrantLock();
    private final Semaphore downstreamLimit = new Semaphore(10);

    String callDownstream(int id) {
        try {
            downstreamLimit.acquire();
            ioLock.lock();
            try {
                Thread.sleep(50);
                return "ok-" + id;
            } finally {
                ioLock.unlock();
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return "interrupted-" + id;
        } finally {
            downstreamLimit.release();
        }
    }

    int runFanOut(int count) throws Exception {
        try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
            var futures = IntStream.range(0, count)
                    .mapToObj(i -> pool.submit(() -> callDownstream(i)))
                    .toList();
            int ok = 0;
            for (Future<String> f : futures) {
                if (f.get().startsWith("ok-")) ok++;
            }
            return ok;
        }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("Completed: " + new Main().runFanOut(50));
    }
}`,
    solutionExplanation:
      "Virtual threads map thousands of lightweight blocking tasks onto a handful of OS carrier threads managed by a `ForkJoinPool`. Whenever a virtual thread blocks on I/O or `Semaphore`, the JVM unmounts its stack frame to the heap so the carrier serves another request. Using `ReentrantLock` instead of `synchronized` prevents carrier-thread pinning on JDK 21, and `Semaphore` provides essential backpressure so you don't DDoS your own database.",
    expectedOutput: "Completed: 50",
    runLocally: "javac Main.java && java Main  # requires JDK 21+",
  },

  "parallel-streams": {
    title: "Fix Shared Mutable List & Bad Reduce Identity in parallelStream()",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "An analytics job using `parallelStream()` randomly loses rows, throws `ArrayIndexOutOfBoundsException`, and produces inflated totals depending on CPU core count! Fix the unsynchronized side effect, the broken `reduce` identity (`10` instead of `0`), and isolate execution inside a custom `ForkJoinPool`.",
    language: "java",
    starterCode: `import java.util.ArrayList;
import java.util.List;
import java.util.stream.IntStream;

public class Main {
    public static void main(String[] args) {
        List<Integer> nums = IntStream.rangeClosed(1, 1000).boxed().toList();

        // BUG 1: mutating non-thread-safe ArrayList inside parallel forEach!
        List<Integer> evens = new ArrayList<>();
        nums.parallelStream()
                .filter(n -> n % 2 == 0)
                .forEach(evens::add);

        // BUG 2: non-identity value (10) gets applied once per parallel split!
        int sum = nums.parallelStream().reduce(10, Integer::sum);

        System.out.println("evens=" + evens.size() + " sum=" + sum);
    }
}`,
    tasks: [
      "Replace `.forEach(evens::add)` mutation with a pure functional collector (`.toList()` or `.collect(Collectors.toList())`).",
      "Fix the `reduce` identity from `10` to `0` (`sum = 10 + nums.parallelStream().reduce(0, Integer::sum)` or `mapToInt(...).sum()`).",
      "Submit the parallel pipeline to a dedicated `ForkJoinPool` (and close/shutdown it) to avoid starving `ForkJoinPool.commonPool()`.",
    ],
    hints: [
      "Never mutate shared non-thread-safe state (`ArrayList`) inside `parallelStream().forEach(...)`. Collectors safely merge per-thread partial containers.",
      "In parallel `reduce(identity, op)`, `identity` MUST satisfy `op(identity, x) == x`. Using `10` adds `10` to *every* forked chunk!",
    ],
    checks: [
      {
        label: "Eliminates unsafe `.forEach(evens::add)` mutation using `.toList()` / `.collect`",
        pattern: "(\\.toList\\s*\\(\\s*\\)|\\.collect\\s*\\()",
        forbidPattern: "forEach\\s*\\(\\s*evens::add\\s*\\)",
      },
      {
        label: "Fixes `reduce` identity to `0` (or uses `mapToInt(...).sum()`)",
        pattern: "(reduce\\s*\\(\\s*0\\s*,\\s*Integer::sum\\s*\\)|\\.mapToInt\\s*\\([^)]+\\)\\.sum\\s*\\(\\s*\\))",
      },
      {
        label: "Isolates parallel work in a custom `ForkJoinPool`",
        pattern: "new\\s+ForkJoinPool\\s*\\(\\s*\\d+\\s*\\)",
      },
    ],
    solutionCode: `import java.util.List;
import java.util.concurrent.ForkJoinPool;
import java.util.stream.IntStream;

public class Main {
    public static void main(String[] args) throws Exception {
        List<Integer> nums = IntStream.rangeClosed(1, 1000).boxed().toList();

        ForkJoinPool customPool = new ForkJoinPool(4);
        try {
            List<Integer> evens = customPool.submit(() ->
                    nums.parallelStream()
                            .filter(n -> n % 2 == 0)
                            .toList()
            ).get();

            int sum = 10 + customPool.submit(() ->
                    nums.parallelStream().reduce(0, Integer::sum)
            ).get();

            System.out.println("evens=" + evens.size() + " sum=" + sum);
        } finally {
            customPool.shutdown();
        }
    }
}`,
    solutionExplanation:
      "`parallelStream()` splits work across worker threads—mutating an external `ArrayList` corrupts internal size/array pointers. Returning a new list via `.toList()` keeps the pipeline stateless. In `reduce(identity, op)`, `0` is the additive identity (`0 + x == x`); adding any constant offset must happen *after* reduction. Running inside a custom `ForkJoinPool` keeps heavy jobs from starving the JVM-wide `commonPool()`.",
    expectedOutput: "evens=500 sum=500510",
    runLocally: "javac Main.java && java Main",
  },

  "completable-future": {
    title: "Compose Parallel Microservice Calls with CompletableFuture & Fallbacks",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 14,
    scenario:
      "A product-detail aggregator currently calls `fetchProfile()` (150ms) and `fetchRecommendations()` (200ms) sequentially (~350ms). Run both in parallel on a dedicated I/O executor, combine results with `thenCombine`, enforce a 300ms timeout, and degrade recommendations gracefully if that service fails.",
    language: "java",
    starterCode: `import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class Main {
    static String fetchProfile() {
        sleep(120);
        return "user:asha";
    }

    static String fetchRecommendations() {
        sleep(500); // slow downstream -> should hit timeout & fallback!
        return "rec:[phone,case]";
    }

    static void sleep(long ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }

    static String loadDashboard() {
        ExecutorService ioPool = Executors.newFixedThreadPool(4);
        try {
            // TODO: launch fetchProfile() and fetchRecommendations() in parallel with supplyAsync(..., ioPool)
            // TODO: attach .orTimeout(250, TimeUnit.MILLISECONDS) + .exceptionally(...) fallback on recommendations
            // TODO: merge both via thenCombine(...) and return joined summary
            return fetchProfile() + " | " + fetchRecommendations();
        } finally {
            ioPool.shutdown();
        }
    }

    public static void main(String[] args) {
        System.out.println(loadDashboard());
    }
}`,
    tasks: [
      "Kick off both downstream calls concurrently using `CompletableFuture.supplyAsync(..., ioPool)` (passing your custom executor instead of `commonPool()`).",
      "Apply `.orTimeout(250, TimeUnit.MILLISECONDS)` and `.exceptionally(ex -> \"rec:[]\")` to degrade cleanly when recommendations time out.",
      "Merge both futures via `.thenCombine(...)` without blocking between the two calls.",
    ],
    hints: [
      "`thenCombine(otherFuture, (a, b) -> ...)` runs as soon as BOTH independent futures complete—never call `.join()` on the first future before launching the second!",
      "Always supply a custom `Executor` to `supplyAsync` for blocking I/O so you don't exhaust `ForkJoinPool.commonPool()`.",
    ],
    checks: [
      {
        label: "Launches both calls asynchronously with `supplyAsync(..., ioPool)`",
        pattern: "CompletableFuture\\.supplyAsync\\s*\\([^,]+,\\s*ioPool\\s*\\)",
      },
      {
        label: "Applies timeout + graceful fallback via `.orTimeout` and `.exceptionally`",
        pattern: "\\.orTimeout\\s*\\(\\s*\\d+\\s*,\\s*TimeUnit\\.[A-Z]+\\s*\\)[\\s\\S]*\\.exceptionally\\s*\\(",
      },
      {
        label: "Combines both futures non-blockingly using `.thenCombine`",
        pattern: "\\.thenCombine\\s*\\(",
      },
    ],
    solutionCode: `import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

public class Main {
    static String fetchProfile() {
        sleep(120);
        return "user:asha";
    }

    static String fetchRecommendations() {
        sleep(500);
        return "rec:[phone,case]";
    }

    static void sleep(long ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }

    static String loadDashboard() {
        ExecutorService ioPool = Executors.newFixedThreadPool(4);
        try {
            CompletableFuture<String> profileFuture =
                    CompletableFuture.supplyAsync(Main::fetchProfile, ioPool);

            CompletableFuture<String> recFuture =
                    CompletableFuture.supplyAsync(Main::fetchRecommendations, ioPool)
                            .orTimeout(250, TimeUnit.MILLISECONDS)
                            .exceptionally(ex -> "rec:[]");

            return profileFuture
                    .thenCombine(recFuture, (profile, recs) -> profile + " | " + recs)
                    .join();
        } finally {
            ioPool.shutdown();
        }
    }

    public static void main(String[] args) {
        System.out.println(loadDashboard());
    }
}`,
    solutionExplanation:
      "`supplyAsync(fn, ioPool)` schedules blocking I/O off the shared `commonPool()`. Calling `.orTimeout()` (Java 9+) bounds tail latency while `.exceptionally()` provides partial degradation instead of failing the entire page. `thenCombine()` joins two independent pipelines once both finish, cutting total latency to `max(t1, t2)` rather than `t1 + t2`.",
    expectedOutput: "user:asha | rec:[]",
    runLocally: "javac Main.java && java Main",
  },

  "spliterator": {
    title: "Implement a Parallelizable Custom Spliterator over an int[] Range",
    mode: "code-challenge",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "Unlike a sequential `Iterator`, a `Spliterator` can partition work across `ForkJoinPool` threads. Implement a balanced `IntRangeSpliterator` over an `int[]` array that splits ranges in half until `size <= 250`, declares accurate characteristics, and sums values in parallel via `StreamSupport.stream`.",
    language: "java",
    starterCode: `import java.util.Spliterator;
import java.util.function.Consumer;
import java.util.stream.StreamSupport;

class IntRangeSpliterator implements Spliterator<Integer> {
    private final int[] data;
    private int current;
    private final int end;
    private static final int SPLIT_THRESHOLD = 250;

    IntRangeSpliterator(int[] data, int start, int end) {
        this.data = data;
        this.current = start;
        this.end = end;
    }

    @Override
    public boolean tryAdvance(Consumer<? super Integer> action) {
        // TODO: emit next element when current < end and return true
        return false;
    }

    @Override
    public Spliterator<Integer> trySplit() {
        // TODO: bisect remaining range into a prefix Spliterator when size > threshold
        return null;
    }

    @Override
    public long estimateSize() {
        return end - current;
    }

    @Override
    public int characteristics() {
        return 0; // TODO: declare ordered, sized, subsized, nonnull, immutable flags
    }
}

public class Main {
    public static void main(String[] args) {
        int[] data = new int[1000];
        for (int i = 0; i < data.length; i++) data[i] = i + 1;
        int sum = StreamSupport.stream(new IntRangeSpliterator(data, 0, data.length), true)
                .mapToInt(Integer::intValue)
                .sum();
        System.out.println("Parallel sum: " + sum);
    }
}`,
    tasks: [
      "Implement `tryAdvance` to emit `data[current++]` and return `true` while `current < end`.",
      "Implement `trySplit` to split `[current, end)` at `mid = current + (remaining >>> 1)` returning the prefix slice when `remaining > SPLIT_THRESHOLD`.",
      "Return `ORDERED | SIZED | SUBSIZED | NONNULL | IMMUTABLE` from `characteristics()`.",
    ],
    hints: [
      "If `trySplit()` always returns `null`, `StreamSupport.stream(..., true)` silently falls back to single-threaded execution.",
      "Declaring `SIZED | SUBSIZED` tells `ForkJoinPool` every split knows its exact size—enabling optimal array/list pre-allocation.",
    ],
    checks: [
      {
        label: "Implements `tryAdvance` advancing `current` and invoking `action.accept`",
        pattern: "action\\.accept\\s*\\(\\s*data\\[current\\+\\+\\]\\s*\\)",
      },
      {
        label: "Bisects range in `trySplit()` when remaining exceeds `SPLIT_THRESHOLD`",
        pattern: "trySplit\\s*\\(\\s*\\)[\\s\\S]*SPLIT_THRESHOLD[\\s\\S]*new\\s+IntRangeSpliterator\\s*\\(",
      },
      {
        label: "Declares accurate `ORDERED | SIZED | SUBSIZED` characteristics",
        pattern: "ORDERED\\s*\\|\\s*SIZED\\s*\\|\\s*SUBSIZED",
      },
    ],
    solutionCode: `import java.util.Spliterator;
import java.util.function.Consumer;
import java.util.stream.StreamSupport;

class IntRangeSpliterator implements Spliterator<Integer> {
    private final int[] data;
    private int current;
    private final int end;
    private static final int SPLIT_THRESHOLD = 250;

    IntRangeSpliterator(int[] data, int start, int end) {
        this.data = data;
        this.current = start;
        this.end = end;
    }

    @Override
    public boolean tryAdvance(Consumer<? super Integer> action) {
        if (current < end) {
            action.accept(data[current++]);
            return true;
        }
        return false;
    }

    @Override
    public Spliterator<Integer> trySplit() {
        int remaining = end - current;
        if (remaining <= SPLIT_THRESHOLD) {
            return null;
        }
        int mid = current + (remaining >>> 1);
        int oldStart = current;
        current = mid;
        return new IntRangeSpliterator(data, oldStart, mid);
    }

    @Override
    public long estimateSize() {
        return end - current;
    }

    @Override
    public int characteristics() {
        return ORDERED | SIZED | SUBSIZED | NONNULL | IMMUTABLE;
    }
}

public class Main {
    public static void main(String[] args) {
        int[] data = new int[1000];
        for (int i = 0; i < data.length; i++) data[i] = i + 1;
        int sum = StreamSupport.stream(new IntRangeSpliterator(data, 0, data.length), true)
                .mapToInt(Integer::intValue)
                .sum();
        System.out.println("Parallel sum: " + sum);
    }
}`,
    solutionExplanation:
      "`Spliterator` powers Java parallel streams by pairing element traversal (`tryAdvance`) with recursive divide-and-conquer splitting (`trySplit`). Returning a left half `[oldStart, mid)` while advancing `this.current = mid` balances the work tree evenly (`O(log n)` splits), and `SIZED | SUBSIZED` lets the stream engine avoid wasted resizing.",
    expectedOutput: "Parallel sum: 500500",
    runLocally: "javac Main.java && java Main",
  },

  "thread-safety-issues": {
    title: "Harden a Shared HashMap Session Store Against Race Conditions",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "A multi-threaded auth service shares a plain `HashMap<String, Session>` across HTTP worker threads. Under load it loses request counts, throws `ConcurrentModificationException` during cleanup sweeps, and exposes mutable `Session` fields without synchronization. Harden it cleanly.",
    language: "java",
    starterCode: `import java.util.HashMap;
import java.util.Map;

// BUG 1: mutable value object shared across threads without synchronization
class Session {
    int requests;
    Session(int requests) { this.requests = requests; }
}

public class Main {
    // BUG 2: plain HashMap is NOT thread-safe (lost writes, CME, stale reads)
    private final Map<String, Session> sessions = new HashMap<>();

    void touch(String id) {
        Session s = sessions.get(id);
        if (s == null) {
            sessions.put(id, new Session(1));
        } else {
            s.requests++; // BUG 3: non-atomic read-modify-write!
        }
    }

    int countActive() {
        return sessions.size();
    }

    public static void main(String[] args) throws InterruptedException {
        Main store = new Main();
        Thread t1 = new Thread(() -> { for (int i = 0; i < 10_000; i++) store.touch("s1"); });
        Thread t2 = new Thread(() -> { for (int i = 0; i < 10_000; i++) store.touch("s1"); });
        t1.start(); t2.start();
        t1.join(); t2.join();
        System.out.println("Requests: " + store.sessions.get("s1").requests);
    }
}`,
    tasks: [
      "Make `Session` immutable using a Java `record Session(int requests) {}`.",
      "Replace `new HashMap<>()` with `new ConcurrentHashMap<>()` so concurrent reads/writes and iteration are thread-safe.",
      "Replace the `get`/`put`/mutate block in `touch(id)` with atomic `sessions.compute(id, ...)` returning a new immutable `Session`.",
    ],
    hints: [
      "Immutable snapshots (`record Session(int requests)`) are inherently thread-safe and eliminate stale/torn field reads.",
      "`ConcurrentHashMap.compute(key, (k, existing) -> ...)` executes the entire lookup-create-increment-replace step atomically under a per-bin lock.",
    ],
    checks: [
      {
        label: "Makes `Session` immutable via `record Session(int requests)`",
        pattern: "record\\s+Session\\s*\\(\\s*int\\s+requests\\s*\\)",
      },
      {
        label: "Replaces `HashMap` with `ConcurrentHashMap`",
        pattern: "new\\s+ConcurrentHashMap(?:<[^>]*>)?\\s*\\(\\s*\\)",
        forbidPattern: "new\\s+HashMap",
      },
      {
        label: "Uses atomic `sessions.compute(...)` for update",
        pattern: "sessions\\.compute\\s*\\(\\s*id\\s*,",
      },
    ],
    solutionCode: `import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

record Session(int requests) {}

public class Main {
    private final Map<String, Session> sessions = new ConcurrentHashMap<>();

    void touch(String id) {
        sessions.compute(id, (k, existing) ->
                existing == null ? new Session(1) : new Session(existing.requests() + 1)
        );
    }

    int countActive() {
        return sessions.size();
    }

    public static void main(String[] args) throws InterruptedException {
        Main store = new Main();
        Thread t1 = new Thread(() -> { for (int i = 0; i < 10_000; i++) store.touch("s1"); });
        Thread t2 = new Thread(() -> { for (int i = 0; i < 10_000; i++) store.touch("s1"); });
        t1.start(); t2.start();
        t1.join(); t2.join();
        System.out.println("Requests: " + store.sessions.get("s1").requests() + " active=" + store.countActive());
    }
}`,
    solutionExplanation:
      "Plain `HashMap` breaks under concurrent writes (lost updates, `ConcurrentModificationException`, and infinite loops in pre-Java-8 resizing). Combining `ConcurrentHashMap`, an immutable `record Session`, and atomic `compute()` guarantees every single increment is accounted for (`20000`) with zero shared mutable state.",
    expectedOutput: "Requests: 20000 active=1",
    runLocally: "javac Main.java && java Main",
  },

  "performance-optimization": {
    title: "Stop Thread Explosion with Bounded ThreadPoolExecutor & Backpressure",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "During a flash sale, CPU usage pins at 100% and memory explodes with `OutOfMemoryError: unable to create native thread`: the service uses `Executors.newCachedThreadPool()` (unbounded threads!) and concatenates metric tags in a hot loop with `String.format`.",
    language: "java",
    starterCode: `import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class Main {
    // BUG 1: newCachedThreadPool creates UNBOUNDED OS threads under traffic spikes!
    static ExecutorService createWorkerPool() {
        return Executors.newCachedThreadPool();
    }

    // BUG 2: String.format parses regex/format tokens on every hot-path call!
    static String buildMetricKey(String service, String region, int code) {
        return String.format("%s.%s.%d", service, region, code);
    }

    public static void main(String[] args) {
        ExecutorService pool = createWorkerPool();
        pool.submit(() -> System.out.println(buildMetricKey("orders", "ap-south-1", 200)));
        pool.shutdown();
    }
}`,
    tasks: [
      "Replace `Executors.newCachedThreadPool()` with an explicit `ThreadPoolExecutor` specifying `corePoolSize`, `maximumPoolSize`, `keepAliveTime`, a **bounded** `ArrayBlockingQueue<>(100)`, and `CallerRunsPolicy` backpressure.",
      "Replace `String.format(...)` in `buildMetricKey` with direct `StringBuilder` concatenation to slash CPU + allocation overhead on the hot path.",
      "Always call `shutdown()` cleanly.",
    ],
    hints: [
      "Even `Executors.newFixedThreadPool()` hides an *unbounded* `LinkedBlockingQueue` that can cause heap OOM under burst load—always bound BOTH threads and queue capacity with `new ThreadPoolExecutor(...)`.",
      "`CallerRunsPolicy` provides natural backpressure by forcing the submitting thread to execute the task once threads and queue are saturated.",
    ],
    checks: [
      {
        label: "Uses explicit `ThreadPoolExecutor` (removes `newCachedThreadPool`)",
        pattern: "new\\s+ThreadPoolExecutor\\s*\\(",
        forbidPattern: "newCachedThreadPool",
      },
      {
        label: "Bounds queue with `ArrayBlockingQueue` and applies `CallerRunsPolicy`",
        pattern: "new\\s+ArrayBlockingQueue(?:<[^>]*>)?\\s*\\(\\s*\\d+\\s*\\)[\\s\\S]*CallerRunsPolicy",
      },
      {
        label: "Replaces `String.format` with `StringBuilder` on the hot path",
        pattern: "new\\s+StringBuilder\\s*\\(",
        forbidPattern: "String\\.format\\s*\\(",
      },
    ],
    solutionCode: `import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

public class Main {
    static ExecutorService createWorkerPool() {
        int cores = Math.max(2, Runtime.getRuntime().availableProcessors());
        return new ThreadPoolExecutor(
                cores,
                cores * 2,
                60L,
                TimeUnit.SECONDS,
                new ArrayBlockingQueue<>(100),
                new ThreadPoolExecutor.CallerRunsPolicy()
        );
    }

    static String buildMetricKey(String service, String region, int code) {
        return new StringBuilder(service.length() + region.length() + 8)
                .append(service)
                .append('.')
                .append(region)
                .append('.')
                .append(code)
                .toString();
    }

    public static void main(String[] args) throws InterruptedException {
        ExecutorService pool = createWorkerPool();
        pool.submit(() -> System.out.println(buildMetricKey("orders", "ap-south-1", 200)));
        pool.shutdown();
        pool.awaitTermination(2, TimeUnit.SECONDS);
    }
}`,
    solutionExplanation:
      "Unbounded thread pools (`newCachedThreadPool`) spawn thousands of OS threads (each consuming ~1 MB stack + heavy context-switch overhead), starving CPU. An explicit `ThreadPoolExecutor` with a bounded `ArrayBlockingQueue` caps both memory and threads while `CallerRunsPolicy` applies backpressure. Replacing `String.format` with a pre-sized `StringBuilder` removes regex format parsing on hot telemetry paths.",
    expectedOutput: "orders.ap-south-1.200",
    runLocally: "javac Main.java && java Main",
  },

  "jvm-memory-classloading": {
    title: "Plug ThreadLocal Memory Leak & Add WeakReference Cache",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 12,
    scenario:
      "In a Tomcat/Spring worker pool, heap usage climbs steadily until `OutOfMemoryError`—even after requests finish! Each request binds a 2 MB `TenantContext` payload to a `static ThreadLocal`, but never calls `remove()`, pinning the object (and in hot-reload servers, its entire `ClassLoader`) onto long-lived pool threads forever.",
    language: "java",
    starterCode: `import java.util.HashMap;
import java.util.Map;

public class Main {
    private static final ThreadLocal<byte[]> TENANT_BUFFER = new ThreadLocal<>();
    // BUG 1: strong-reference static cache keeps metadata pinned forever until OOM
    private static final Map<String, byte[]> METADATA_CACHE = new HashMap<>();

    static void handleRequest(String tenantId) {
        TENANT_BUFFER.set(new byte[1024 * 64]); // leaked on pooled thread!
        METADATA_CACHE.put(tenantId, new byte[1024 * 32]);
        // TODO: always call TENANT_BUFFER.remove() inside finally!
        System.out.println("Handled " + tenantId + ", buf=" + TENANT_BUFFER.get().length);
    }

    public static void main(String[] args) {
        handleRequest("tenant-a");
        System.out.println("Leaked buffer still attached? " + (TENANT_BUFFER.get() != null));
    }
}`,
    tasks: [
      "Wrap request execution in `try { ... } finally { TENANT_BUFFER.remove(); }` so pooled threads release references immediately.",
      "Replace `HashMap<String, byte[]>` metadata cache with `WeakHashMap` or `Map<String, WeakReference<byte[]>>` so the GC can reclaim entries under heap pressure.",
      "Verify `TENANT_BUFFER.get()` returns `null` after `handleRequest` finishes.",
    ],
    hints: [
      "A `ThreadLocalMap` key is a `WeakReference<ThreadLocal<?>>`, **NOT** the value! Once a static `ThreadLocal` lives on, its entry value stays strongly reachable from the pooled worker `Thread` until `remove()` runs.",
      "`WeakReference<byte[]>` allows GC to clear the cached blob at the next collection cycle when no strong reference remains.",
    ],
    checks: [
      {
        label: "Always cleans up `ThreadLocal` via `TENANT_BUFFER.remove()` inside `finally`",
        pattern: "finally\\s*\\{[\\s\\S]*TENANT_BUFFER\\.remove\\s*\\(\\s*\\);",
      },
      {
        label: "Avoids pinning cache strongly using `WeakReference` or `WeakHashMap`",
        pattern: "(WeakReference<|new\\s+WeakHashMap)",
      },
      {
        label: "Verifies buffer is released (`null`) after request completion",
        pattern: "TENANT_BUFFER\\.get\\s*\\(\\s*\\)\\s*!=\\s*null|TENANT_BUFFER\\.get\\s*\\(\\s*\\)\\s*==\\s*null",
      },
    ],
    solutionCode: `import java.lang.ref.WeakReference;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

public class Main {
    private static final ThreadLocal<byte[]> TENANT_BUFFER = new ThreadLocal<>();
    private static final Map<String, WeakReference<byte[]>> METADATA_CACHE = new ConcurrentHashMap<>();

    static void handleRequest(String tenantId) {
        TENANT_BUFFER.set(new byte[1024 * 64]);
        try {
            METADATA_CACHE.put(tenantId, new WeakReference<>(new byte[1024 * 32]));
            System.out.println("Handled " + tenantId + ", buf=" + TENANT_BUFFER.get().length);
        } finally {
            TENANT_BUFFER.remove();
        }
    }

    public static void main(String[] args) {
        handleRequest("tenant-a");
        System.out.println("Leaked buffer still attached? " + (TENANT_BUFFER.get() != null));
    }
}`,
    solutionExplanation:
      "Worker threads in application servers survive indefinitely, so any `ThreadLocal` value left unset holds a strong reference until the thread dies—leaking both heap payloads and custom `ClassLoader` classes across redeploys. Always call `remove()` in `finally`. Storing GC-reclaimable metadata behind `WeakReference` (or a bounded cache like Caffeine in production) prevents unbounded static-map retention.",
    expectedOutput: `Handled tenant-a, buf=65536
Leaked buffer still attached? false`,
    runLocally: "javac Main.java && java Main",
  },
};

