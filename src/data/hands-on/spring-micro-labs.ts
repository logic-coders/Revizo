import { HandsOnLab } from "@/types";

export const SPRING_BOOT_LABS: Record<string, HandsOnLab> = {
  "sb-framework-vs-boot-core": {
    title: "Fix @Configuration Lite Mode & Add BeanPostProcessor Timing",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "After a refactor, two services wired to the same `DataSource` bean are getting two different Hikari pool instances and exhausting Postgres connections. Someone set `proxyBeanMethods = false` on a config class whose `@Bean` methods call each other, and leadership also wants startup init timings logged for every bean via a `BeanPostProcessor`.",
    language: "java",
    starterCode: `@Configuration(proxyBeanMethods = false)
public class PersistenceConfig {

    @Bean
    public HikariDataSource dataSource() {
        HikariDataSource ds = new HikariDataSource();
        ds.setJdbcUrl("jdbc:postgresql://localhost:5432/orders");
        ds.setMaximumPoolSize(10);
        return ds;
    }

    @Bean
    public JdbcTemplate jdbcTemplate() {
        // BUG: in lite mode, direct call creates a brand-new HikariDataSource!
        return new JdbcTemplate(dataSource());
    }

    @Bean
    public NamedParameterJdbcTemplate namedJdbcTemplate() {
        return new NamedParameterJdbcTemplate(dataSource());
    }
}

// TODO: Implement BeanInitTimerProcessor implementing BeanPostProcessor
// to measure and log bean startup duration around initialization.
`,
    tasks: [
      "Enable CGLIB full configuration mode (`proxyBeanMethods = true`) OR inject `HikariDataSource` as `@Bean` method parameters so only one pool instance is created.",
      "Implement `BeanInitTimerProcessor` implementing `BeanPostProcessor` with `postProcessBeforeInitialization` and `postProcessAfterInitialization`.",
      "Track per-bean start timestamps safely (e.g., `ConcurrentHashMap<String, Long>`) and log slow bean initializations using `System.nanoTime()`.",
    ],
    hints: [
      "With `proxyBeanMethods = false` (lite mode), Spring does NOT subclass your `@Configuration` with CGLIB, so calling `dataSource()` directly behaves like a plain Java method call and creates a second pool.",
      "Annotate `BeanInitTimerProcessor` with `@Component`, store `System.nanoTime()` in a `ConcurrentHashMap<String, Long>` keyed by `beanName` in `postProcessBeforeInitialization`, and compute elapsed ms in `postProcessAfterInitialization` before returning `bean`.",
    ],
    checks: [
      {
        label: "Full proxy mode enabled or no lite-mode trap left active",
        forbidPattern: "proxyBeanMethods\\s*=\\s*false",
      },
      {
        label: "Passes DataSource via parameter injection or proxyBeanMethods = true",
        pattern: "(proxyBeanMethods\\s*=\\s*true|jdbcTemplate\\s*\\(\\s*(Hikari)?DataSource\\s+\\w+\\s*\\))",
      },
      {
        label: "Implements BeanPostProcessor interface",
        pattern: "implements\\s+BeanPostProcessor",
      },
      {
        label: "Overrides both before and after initialization hooks",
        pattern: "postProcessBeforeInitialization[\\s\\S]*postProcessAfterInitialization",
      },
    ],
    solutionCode: `@Configuration(proxyBeanMethods = true)
public class PersistenceConfig {

    @Bean
    public HikariDataSource dataSource() {
        HikariDataSource ds = new HikariDataSource();
        ds.setJdbcUrl("jdbc:postgresql://localhost:5432/orders");
        ds.setMaximumPoolSize(10);
        return ds;
    }

    @Bean
    public JdbcTemplate jdbcTemplate(HikariDataSource dataSource) {
        return new JdbcTemplate(dataSource);
    }

    @Bean
    public NamedParameterJdbcTemplate namedJdbcTemplate(HikariDataSource dataSource) {
        return new NamedParameterJdbcTemplate(dataSource);
    }
}

@Component
public class BeanInitTimerProcessor implements BeanPostProcessor {

    private static final Logger log = LoggerFactory.getLogger(BeanInitTimerProcessor.class);
    private final Map<String, Long> startNanos = new ConcurrentHashMap<>();

    @Override
    public Object postProcessBeforeInitialization(Object bean, String beanName) {
        startNanos.put(beanName, System.nanoTime());
        return bean;
    }

    @Override
    public Object postProcessAfterInitialization(Object bean, String beanName) {
        Long started = startNanos.remove(beanName);
        if (started != null) {
            long elapsedMs = (System.nanoTime() - started) / 1_000_000;
            if (elapsedMs > 50) {
                log.warn("Slow bean init: {} took {} ms", beanName, elapsedMs);
            }
        }
        return bean;
    }
}`,
    solutionExplanation:
      "Using parameter injection (`jdbcTemplate(HikariDataSource dataSource)`) guarantees Spring resolves the single singleton bean from the container even in lite mode, while `proxyBeanMethods = true` also intercepts inter-bean method calls via a CGLIB subclass. Combining both patterns makes intent explicit and bug-proof. `BeanPostProcessor` runs around every bean's `@PostConstruct`/`InitializingBean` lifecycle, making it ideal for measuring init cost (and remember: returning `null` suppresses the bean, so always return `bean`!).",
    expectedOutput:
      "INFO  HikariPool-1 - Start completed. (only 1 pool created)\nWARN  BeanInitTimerProcessor - Slow bean init: dataSource took 142 ms",
    runLocally: "./mvnw test -Dtest=PersistenceConfigTest",
  },

  "ioc-dependency-injection": {
    title: "Fix Circular Field Injection & Prototype-in-Singleton Leak",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Startup fails on Spring Boot 3 with `BeanCurrentlyInCreationException` between `OrderService` and `DiscountService`. Worse, `OrderService` (singleton) directly injects a `@Scope(\"prototype\")` `PriceCalculator`, so every concurrent request reuses the exact same stateful calculator instance and corrupts totals.",
    language: "java",
    starterCode: `@Service
public class OrderService {

    @Autowired
    private DiscountService discountService;

    @Autowired
    private PriceCalculator calculator; // BUG: prototype injected once into singleton!

    public BigDecimal checkout(Order order) {
        calculator.reset(order.currency());
        BigDecimal discounted = discountService.apply(order);
        return calculator.addTax(discounted);
    }
}

@Service
public class DiscountService {

    @Autowired
    private OrderService orderService; // BUG: circular dependency!

    public BigDecimal apply(Order order) {
        return order.subtotal().subtract(order.couponValue());
    }
}

@Component
@Scope("prototype")
public class PriceCalculator {
    private Currency currency;
    public void reset(Currency c) { this.currency = c; }
    public BigDecimal addTax(BigDecimal amount) { return amount.multiply(new BigDecimal("1.18")); }
}
`,
    tasks: [
      "Replace field `@Autowired` injection with `private final` constructor injection in `OrderService` and `DiscountService`.",
      "Break the circular dependency cleanly by removing `OrderService` from `DiscountService` (or extracting shared contract / `ApplicationEventPublisher`).",
      "Inject `ObjectProvider<PriceCalculator>` (or `@Lookup`) into `OrderService` and call `getObject()` per checkout so each request gets a fresh prototype instance.",
    ],
    hints: [
      "Field injection hides cycles until runtime and makes unit testing painful. In `DiscountService`, `apply(Order)` does not even need `OrderService` — extract shared logic or publish domain events instead of creating mutual dependencies.",
      "Replacing `PriceCalculator` with `ObjectProvider<PriceCalculator>` lets a singleton lazily pull a fresh prototype bean with `calculatorProvider.getObject()` on every `checkout()` call.",
    ],
    checks: [
      {
        label: "No field @Autowired left in services",
        forbidPattern: "@Autowired\\s+private",
      },
      {
        label: "Uses private final fields with constructor injection",
        pattern: "private\\s+final\\s+DiscountService[\\s\\S]*public\\s+OrderService\\s*\\(",
      },
      {
        label: "Fetches prototype lazily via ObjectProvider or @Lookup",
        pattern: "(ObjectProvider<\\s*PriceCalculator\\s*>|@Lookup)",
      },
      {
        label: "Calls getObject() to obtain a new prototype per invocation",
        pattern: "(getObject\\s*\\(\\s*\\)|@Lookup)",
      },
    ],
    solutionCode: `@Service
public class OrderService {

    private final DiscountService discountService;
    private final ObjectProvider<PriceCalculator> calculatorProvider;

    public OrderService(
            DiscountService discountService,
            ObjectProvider<PriceCalculator> calculatorProvider) {
        this.discountService = discountService;
        this.calculatorProvider = calculatorProvider;
    }

    public BigDecimal checkout(Order order) {
        PriceCalculator calculator = calculatorProvider.getObject();
        calculator.reset(order.currency());
        BigDecimal discounted = discountService.apply(order);
        return calculator.addTax(discounted);
    }
}

@Service
public class DiscountService {

    public BigDecimal apply(Order order) {
        return order.subtotal().subtract(order.couponValue());
    }
}

@Component
@Scope(ConfigurableBeanFactory.SCOPE_PROTOTYPE)
public class PriceCalculator {
    private Currency currency;

    public void reset(Currency currency) {
        this.currency = currency;
    }

    public BigDecimal addTax(BigDecimal amount) {
        return amount.multiply(new BigDecimal("1.18"));
    }
}`,
    solutionExplanation:
      "Constructor injection makes dependencies explicit, immutable (`final`), and enforces fail-fast cycle detection at startup (Spring Boot 2.6+ disables circular references by default). Breaking the cycle by moving shared logic or publishing events removes tight coupling. For prototype-in-singleton scoping, `ObjectProvider<T>.getObject()` asks the `ApplicationContext` for a fresh instance on every call instead of freezing one instance at singleton creation time (and avoids CGLIB scoped-proxy overhead).",
    expectedOutput:
      "OrderServiceTest > checkoutUsesDistinctCalculatorPerCall() PASSED\nApplicationContext started cleanly with zero circular dependency warnings.",
    runLocally: "./mvnw test -Dtest=OrderServiceTest",
  },

  "auto-config-starters": {
    title: "Author a Spring Boot 3 Conditional @AutoConfiguration Starter",
    mode: "code-challenge",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "Your platform team ships an internal `audit-spring-boot-starter`. It broke on Spring Boot 3 because it still relies on `META-INF/spring.factories` and unconditionally registers an `AuditClient` bean, overriding teams' custom mocks and crashing apps that don't include `AuditSdk` on the classpath.",
    language: "java",
    starterCode: `// Legacy file: META-INF/spring.factories (DEPRECATED in Spring Boot 3!)
// org.springframework.boot.autoconfigure.EnableAutoConfiguration=com.acme.audit.AuditAutoConfiguration

package com.acme.audit;

@Configuration
public class AuditAutoConfiguration {

    @Bean
    public AuditClient auditClient(AuditProperties props) {
        return new AuditClient(props.endpoint(), props.apiKey());
    }
}
`,
    tasks: [
      "Declare the new Spring Boot 3 registration path `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` in a comment/header and replace `@Configuration` with `@AutoConfiguration`.",
      "Guard the auto-configuration with `@ConditionalOnClass(AuditSdk.class)` and `@ConditionalOnProperty(prefix = \"acme.audit\", name = \"enabled\", havingValue = \"true\", matchIfMissing = true)`.",
      "Bind `@EnableConfigurationProperties(AuditProperties.class)` and guard `auditClient(...)` with `@ConditionalOnMissingBean` so consumers can override it cleanly.",
    ],
    hints: [
      "Spring Boot 3 removed `EnableAutoConfiguration` discovery from `spring.factories`; every auto-configuration class must be listed one-per-line in `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`.",
      "Put `@ConditionalOnClass` and `@ConditionalOnProperty` at the class level so Spring skips bytecode loading/instantiation when the SDK is absent, and put `@ConditionalOnMissingBean` on the `@Bean` method so user-defined beans always win.",
    ],
    checks: [
      {
        label: "Uses Spring Boot 3 @AutoConfiguration annotation",
        pattern: "@AutoConfiguration",
      },
      {
        label: "References AutoConfiguration.imports registration file",
        pattern: "org\\.springframework\\.boot\\.autoconfigure\\.AutoConfiguration\\.imports",
      },
      {
        label: "Uses @ConditionalOnClass and @ConditionalOnProperty guards",
        pattern: "@ConditionalOnClass[\\s\\S]*@ConditionalOnProperty|@ConditionalOnProperty[\\s\\S]*@ConditionalOnClass",
      },
      {
        label: "Uses @ConditionalOnMissingBean so apps can override the bean",
        pattern: "@ConditionalOnMissingBean",
      },
    ],
    solutionCode: `// File: src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports
// Content: com.acme.audit.AuditAutoConfiguration

package com.acme.audit;

import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;

@AutoConfiguration
@ConditionalOnClass(AuditSdk.class)
@ConditionalOnProperty(
    prefix = "acme.audit",
    name = "enabled",
    havingValue = "true",
    matchIfMissing = true
)
@EnableConfigurationProperties(AuditProperties.class)
public class AuditAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    public AuditClient auditClient(AuditProperties props) {
        return new AuditClient(props.endpoint(), props.apiKey());
    }
}`,
    solutionExplanation:
      "In Spring Boot 3, `@AutoConfiguration` implies `proxyBeanMethods = false` and integrates with `AutoConfiguration.imports` instead of the deprecated `spring.factories` entry. Placing `@ConditionalOnClass` and `@ConditionalOnProperty` on the class prevents `NoClassDefFoundError` and lets operators turn the starter off with a single flag. `@ConditionalOnMissingBean` honors Spring Boot's core contract: user-defined beans always take precedence over auto-configured defaults.",
    expectedOutput:
      "AuditAutoConfiguration matched:\n  - @ConditionalOnClass found required class 'com.acme.audit.AuditSdk'\n  - @ConditionalOnMissingBean (types: com.acme.audit.AuditClient; SearchStrategy: all) did not find any beans",
    runLocally: "./mvnw test -Dtest=AuditAutoConfigurationTest",
  },

  "configuration-properties": {
    title: "Refactor @Value to Validated @ConfigurationProperties & @Cacheable",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Production crashed 20 minutes after deploy because `pricing.tax-rate` was mistakenly configured as `18` instead of `0.18`, and `PricingService` hits the database on every single SKU lookup without caching or eviction on updates.",
    language: "java",
    starterCode: `@Service
public class PricingService {

    @Value("\${pricing.base-url}")
    private String baseUrl;

    @Value("\${pricing.tax-rate}")
    private double taxRate;

    @Value("\${pricing.timeout-ms}")
    private int timeoutMs;

    private final PriceRepository priceRepo;

    public PricingService(PriceRepository priceRepo) {
        this.priceRepo = priceRepo;
    }

    public PriceDto getPrice(String sku) {
        return priceRepo.findDtoBySku(sku);
    }

    public PriceDto updatePrice(String sku, BigDecimal newAmount) {
        return priceRepo.updateAmount(sku, newAmount);
    }
}
`,
    tasks: [
      "Replace scattered `@Value` fields with an immutable `@ConfigurationProperties(prefix = \"pricing\")` Java `record` annotated with `@Validated` and Bean Validation constraints (`@NotBlank`, `@DecimalMax`, `@Min`).",
      "Annotate `getPrice(String sku)` with `@Cacheable(cacheNames = \"prices\", key = \"#sku\")` (avoid caching nulls with `unless = \"#result == null\"`).",
      "Annotate `updatePrice(...)` with `@CacheEvict(cacheNames = \"prices\", key = \"#sku\")` (or `@CachePut`) so stale prices are never served.",
    ],
    hints: [
      "Spring Boot binds constructor-bound Java `record` `@ConfigurationProperties` automatically (no `@ConstructorBinding` needed in Boot 3). Add `@EnableConfigurationProperties(PricingProperties.class)` on an app/config class.",
      "Double check SpEL keys match the parameter name (`#sku`) across both `@Cacheable` and `@CacheEvict`, and ensure `@EnableCaching` is enabled on your configuration.",
    ],
    checks: [
      {
        label: "Replaces @Value fields with @ConfigurationProperties",
        pattern: "@ConfigurationProperties\\s*\\(\\s*prefix\\s*=\\s*\"pricing\"\\s*\\)",
      },
      {
        label: "Adds fail-fast @Validated with validation constraint",
        pattern: "@Validated[\\s\\S]*@(NotBlank|NotNull|DecimalMax|DecimalMin|Min|Max|Positive)",
      },
      {
        label: "Caches SKU reads with @Cacheable",
        pattern: "@Cacheable\\s*\\([\\s\\S]*#sku",
      },
      {
        label: "Evicts or updates cache on write with @CacheEvict or @CachePut",
        pattern: "@(CacheEvict|CachePut)\\s*\\([\\s\\S]*#sku",
      },
    ],
    solutionCode: `@Validated
@ConfigurationProperties(prefix = "pricing")
public record PricingProperties(
        @NotBlank String baseUrl,
        @DecimalMin("0.0") @DecimalMax("0.5") BigDecimal taxRate,
        @Min(100) @Max(10000) int timeoutMs
) {}

@Service
public class PricingService {

    private final PricingProperties props;
    private final PriceRepository priceRepo;

    public PricingService(PricingProperties props, PriceRepository priceRepo) {
        this.props = props;
        this.priceRepo = priceRepo;
    }

    @Cacheable(cacheNames = "prices", key = "#sku", unless = "#result == null")
    public PriceDto getPrice(String sku) {
        return priceRepo.findDtoBySku(sku);
    }

    @CacheEvict(cacheNames = "prices", key = "#sku")
    public PriceDto updatePrice(String sku, BigDecimal newAmount) {
        return priceRepo.updateAmount(sku, newAmount);
    }
}`,
    solutionExplanation:
      "Using `@Validated` on an immutable `@ConfigurationProperties` record makes misconfigured environments fail fast at startup instead of silently corrupting prices at runtime, and gives IDE metadata + strong typing (`BigDecimal` instead of `double` for money/rates). `@Cacheable` + `@CacheEvict` (with matching SpEL `#sku` keys and `unless = \"#result == null\"`) prevents cache poisoning and keeps reads fast without serving stale mutations. Remember: `@Cacheable` also relies on Spring AOP proxies, so avoid self-invocation.",
    expectedOutput:
      "Binding to target PricingProperties failed:\n  Property: pricing.tax-rate\n  Value: 18\n  Reason: must be less than or equal to 0.5",
    runLocally: "./mvnw spring-boot:run -Dspring-boot.run.arguments=--pricing.tax-rate=18",
  },

  "rest-controllers-mvc": {
    title: "Add Correlation-ID MDC Filter & Proper REST Resource Creation",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Support can't trace failed order requests across log lines because requests lack a correlation ID, and previous devs leaked `MDC` values across pooled Tomcat threads. Meanwhile `POST /api/v1/orders` returns `200 OK` without a `Location` header.",
    language: "java",
    starterCode: `@Component
public class CorrelationIdFilter extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(
            HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        // TODO: read X-Correlation-Id or generate UUID, store in MDC, echo header,
        // and ALWAYS clear MDC in finally!
        chain.doFilter(req, res);
    }
}

@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public OrderResponse create(@Valid @RequestBody CreateOrderRequest req) {
        return orderService.create(req); // BUG: returns 200 OK with no Location header
    }
}
`,
    tasks: [
      "In `CorrelationIdFilter`, accept incoming `X-Correlation-Id` (or generate a `UUID`), put it into `MDC`, echo it on the response header, and ALWAYS clear `MDC` in a `finally` block.",
      "Update `POST /api/v1/orders` to return `ResponseEntity<OrderResponse>` with HTTP `201 Created` (`ResponseEntity.created(location)`).",
      "Build the `Location` URI dynamically with `ServletUriComponentsBuilder.fromCurrentRequest()`.",
    ],
    hints: [
      "Tomcat reuses worker threads across requests. Forgetting `MDC.remove(...)` or `MDC.clear()` inside `finally` causes User B's logs to inherit User A's correlation ID.",
      "Use `URI location = ServletUriComponentsBuilder.fromCurrentRequest().path(\"/{id}\").buildAndExpand(created.id()).toUri();` and return `ResponseEntity.created(location).body(created)`.",
    ],
    checks: [
      {
        label: "Sets correlation ID into MDC and echoes response header",
        pattern: "MDC\\.put[\\s\\S]*setHeader\\s*\\(\\s*(HEADER|[\"']X-Correlation-Id[\"'])",
      },
      {
        label: "Clears MDC inside a finally block to avoid thread-pool leakage",
        pattern: "finally\\s*\\{[\\s\\S]*MDC\\.(remove|clear)",
      },
      {
        label: "Returns 201 Created via ResponseEntity.created(...)",
        pattern: "ResponseEntity\\.created\\s*\\(",
      },
      {
        label: "Builds dynamic Location URI via ServletUriComponentsBuilder",
        pattern: "ServletUriComponentsBuilder\\.fromCurrentRequest\\s*\\(",
      },
    ],
    solutionCode: `@Component
public class CorrelationIdFilter extends OncePerRequestFilter {

    public static final String HEADER = "X-Correlation-Id";
    public static final String MDC_KEY = "correlationId";

    @Override
    protected void doFilterInternal(
            HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String incoming = req.getHeader(HEADER);
        String correlationId = (incoming != null && !incoming.isBlank())
                ? incoming.trim()
                : UUID.randomUUID().toString();
        MDC.put(MDC_KEY, correlationId);
        res.setHeader(HEADER, correlationId);
        try {
            chain.doFilter(req, res);
        } finally {
            MDC.remove(MDC_KEY);
        }
    }
}

@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<OrderResponse> create(@Valid @RequestBody CreateOrderRequest req) {
        OrderResponse created = orderService.create(req);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(created.id())
                .toUri();
        return ResponseEntity.created(location).body(created);
    }
}`,
    solutionExplanation:
      "`OncePerRequestFilter` guarantees the filter executes once even across internal servlet forwards/error dispatches. Wrapping `chain.doFilter(...)` in `try/finally` ensures `MDC` is cleared even when controllers throw unchecked exceptions, preventing cross-request log contamination. Returning `201 Created` with a `Location` header obeys REST semantics and lets clients discover the canonical resource URI immediately.",
    expectedOutput:
      "HTTP/1.1 201 Created\nX-Correlation-Id: 8c6f3e19-3a41-4a9b-8f2a-91d0e8b24f11\nLocation: http://localhost:8080/api/v1/orders/ord_1049",
    runLocally: "curl -i -X POST http://localhost:8080/api/v1/orders -H 'Content-Type: application/json' -d '{\"sku\":\"BK-1\",\"qty\":2}'",
  },

  "validation-exception-handling": {
    title: "Implement @RestControllerAdvice with Bean Validation & ProblemDetail",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Invalid checkout payloads currently leak ugly Spring Whitelabel stack traces or generic `500 Internal Server Error` JSON. Standardize validation and domain errors using Jakarta Bean Validation and Spring 6 RFC 9457 `ProblemDetail`.",
    language: "java",
    starterCode: `public record TransferRequest(
        String fromAccount,
        String toAccount,
        BigDecimal amount
) {}

@RestController
@RequestMapping("/api/v1/transfers")
public class TransferController {
    @PostMapping
    public ResponseEntity<Void> transfer(@RequestBody TransferRequest req) {
        // TODO: validate request body with @Valid
        return ResponseEntity.accepted().build();
    }
}

// TODO: Add a global exception handler returning ProblemDetail for:
// 1. MethodArgumentNotValidException -> 400 Bad Request with field errors
// 2. InsufficientBalanceException -> 422 Unprocessable Entity (no stack traces!)
`,
    tasks: [
      "Add Jakarta Bean Validation annotations (`@NotBlank`, `@Positive`/`@DecimalMin`, `@NotNull`) to `TransferRequest` and `@Valid` to the controller parameter.",
      "Create a `@RestControllerAdvice` class with `@ExceptionHandler(MethodArgumentNotValidException.class)` returning HTTP `400` `ProblemDetail` containing a `errors` map of field -> message.",
      "Handle `InsufficientBalanceException` returning HTTP `422` `ProblemDetail` without exposing internal stack traces.",
    ],
    hints: [
      "`ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, \"Validation failed\")` builds a compliant RFC 9457 response, and `problem.setProperty(\"errors\", fieldErrors)` attaches structured per-field feedback.",
      "Iterate `ex.getBindingResult().getFieldErrors()` to populate a `Map<String, String>` (handling duplicate field keys cleanly), and return `ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY).body(problem)` for domain rule violations.",
    ],
    checks: [
      {
        label: "Adds Bean Validation constraints and @Valid on request body",
        pattern: "@(NotBlank|NotNull)[\\s\\S]*@(Positive|DecimalMin)[\\s\\S]*@Valid\\s+@RequestBody",
      },
      {
        label: "Uses @RestControllerAdvice for centralized error handling",
        pattern: "@RestControllerAdvice",
      },
      {
        label: "Handles MethodArgumentNotValidException and maps field errors",
        pattern: "@ExceptionHandler\\s*\\(\\s*MethodArgumentNotValidException\\.class\\s*\\)[\\s\\S]*getFieldErrors",
      },
      {
        label: "Returns Spring 6 RFC 9457 ProblemDetail with 422/400 status",
        pattern: "ProblemDetail\\.forStatusAndDetail",
      },
    ],
    solutionCode: `public record TransferRequest(
        @NotBlank(message = "fromAccount is required") String fromAccount,
        @NotBlank(message = "toAccount is required") String toAccount,
        @NotNull @Positive(message = "amount must be greater than zero") BigDecimal amount
) {}

@RestController
@RequestMapping("/api/v1/transfers")
public class TransferController {
    @PostMapping
    public ResponseEntity<Void> transfer(@Valid @RequestBody TransferRequest req) {
        return ResponseEntity.accepted().build();
    }
}

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail handleValidation(MethodArgumentNotValidException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                HttpStatus.BAD_REQUEST, "Request validation failed");
        problem.setTitle("Invalid Request");
        Map<String, String> fieldErrors = new LinkedHashMap<>();
        for (FieldError err : ex.getBindingResult().getFieldErrors()) {
            fieldErrors.putIfAbsent(err.getField(), err.getDefaultMessage());
        }
        problem.setProperty("errors", fieldErrors);
        return problem;
    }

    @ExceptionHandler(InsufficientBalanceException.class)
    public ProblemDetail handleBalance(InsufficientBalanceException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                HttpStatus.UNPROCESSABLE_ENTITY, ex.getMessage());
        problem.setTitle("Insufficient Funds");
        problem.setProperty("code", "INSUFFICIENT_BALANCE");
        return problem;
    }
}`,
    solutionExplanation:
      "Returning `ProblemDetail` natively produces `application/problem+json` with standardized `type`, `title`, `status`, `detail`, and extension fields (`errors`, `code`). Centralizing handlers in `@RestControllerAdvice` eliminates duplicate try/catch blocks in controllers, keeps HTTP status semantics accurate (400 syntax/validation vs 422 business rule), and prevents leaking stack traces or internal class names to clients.",
    expectedOutput:
      "HTTP/1.1 400 Bad Request\nContent-Type: application/problem+json\n{\"title\":\"Invalid Request\",\"status\":400,\"detail\":\"Request validation failed\",\"errors\":{\"amount\":\"amount must be greater than zero\"}}",
    runLocally: "./mvnw test -Dtest=TransferControllerValidationTest",
  },

  "async-reactive-web": {
    title: "Configure Virtual Threads, Bounded @Async Pool & MDC TaskDecorator",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "Background notifications run via `@Async` without a custom executor — Spring silently spawned an unbounded `SimpleAsyncTaskExecutor` that OOM'd the pod during a spike. On top of that, logs inside `@Async` methods lose `MDC` trace IDs, and one legacy `synchronized` block pins Java 21 virtual threads during I/O.",
    language: "java",
    starterCode: `// application.yml currently missing virtual threads setting

@Configuration
@EnableAsync
public class AsyncConfig {
    // BUG: no bounded Executor bean, no TaskDecorator for MDC propagation!
}

@Service
public class NotificationService {
    private final Object lock = new Object();

    @Async
    public void sendEmail(String userId) {
        synchronized (lock) {
            // BUG: synchronized pins carrier OS thread during blocking HTTP call on Virtual Threads!
            callSmtpGateway(userId);
        }
    }
}
`,
    tasks: [
      "Enable virtual threads (`spring.threads.virtual.enabled: true` in config comment) and replace `synchronized` around blocking I/O with `ReentrantLock` to avoid carrier-thread pinning (pre-JDK 24).",
      "Configure a bounded `ThreadPoolTaskExecutor` `@Bean(name = \"notificationExecutor\")` with explicit `corePoolSize`, `maxPoolSize`, `queueCapacity`, and `CallerRunsPolicy` (or explicit rejection handler).",
      "Attach a `TaskDecorator` that captures `MDC.getCopyOfContextMap()` on the caller thread, restores it on the worker thread, and clears `MDC` in `finally`.",
    ],
    hints: [
      "Capture `Map<String, String> contextMap = MDC.getCopyOfContextMap();` OUTSIDE the returned lambda so it executes on the submitting HTTP thread, then call `MDC.setContextMap(contextMap)` inside the lambda and `MDC.clear()` in `finally`.",
      "Name the executor bean (e.g. `notificationExecutor`) and reference it in `@Async(\"notificationExecutor\")`. Also set `setWaitForTasksToCompleteOnShutdown(true)` so graceful shutdown drains in-flight emails.",
    ],
    checks: [
      {
        label: "Configures bounded ThreadPoolTaskExecutor with queueCapacity",
        pattern: "ThreadPoolTaskExecutor[\\s\\S]*setQueueCapacity",
      },
      {
        label: "Uses TaskDecorator with MDC.getCopyOfContextMap() and finally clear",
        pattern: "MDC\\.getCopyOfContextMap[\\s\\S]*finally\\s*\\{[\\s\\S]*MDC\\.clear",
      },
      {
        label: "Enables Spring Boot virtual threads",
        pattern: "spring\\.threads\\.virtual\\.enabled\\s*[:=]\\s*true",
      },
      {
        label: "Replaces synchronized around blocking I/O with ReentrantLock",
        forbidPattern: "synchronized\\s*\\(",
        pattern: "ReentrantLock",
      },
    ],
    solutionCode: `// application.yml:
// spring.threads.virtual.enabled=true

@Configuration
@EnableAsync
public class AsyncConfig {

    @Bean(name = "notificationExecutor")
    public Executor notificationExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(8);
        executor.setMaxPoolSize(32);
        executor.setQueueCapacity(200);
        executor.setThreadNamePrefix("notify-");
        executor.setRejectedExecutionHandler(new ThreadPoolExecutor.CallerRunsPolicy());
        executor.setWaitForTasksToCompleteOnShutdown(true);
        executor.setAwaitTerminationSeconds(20);
        executor.setTaskDecorator(mdcTaskDecorator());
        executor.initialize();
        return executor;
    }

    private TaskDecorator mdcTaskDecorator() {
        return runnable -> {
            Map<String, String> callerContext = MDC.getCopyOfContextMap();
            return () -> {
                if (callerContext != null) {
                    MDC.setContextMap(callerContext);
                }
                try {
                    runnable.run();
                } finally {
                    MDC.clear();
                }
            };
        };
    }
}

@Service
public class NotificationService {

    private final ReentrantLock lock = new ReentrantLock();

    @Async("notificationExecutor")
    public void sendEmail(String userId) {
        lock.lock();
        try {
            callSmtpGateway(userId);
        } finally {
            lock.unlock();
        }
    }
}`,
    solutionExplanation:
      "Without an explicit `Executor` bean (or with Boot's default unbounded task executor for virtual threads), downstream SMTP spikes can saturate memory or overwhelm external providers. A bounded `ThreadPoolTaskExecutor` + `CallerRunsPolicy` provides explicit backpressure, `TaskDecorator` safely bridges `ThreadLocal` `MDC` correlation IDs across threads without leaking them, and `ReentrantLock` prevents carrier-thread pinning on Java 21 virtual threads during blocking I/O.",
    expectedOutput:
      "[notify-3] correlationId=8c6f3e19 INFO  NotificationService - SMTP accepted email for user=u_42\nVirtual threads enabled: Tomcat handler pool running on virtual threads.",
    runLocally: "./mvnw test -Dtest=AsyncMdcPropagationTest",
  },

  "spring-data-jpa-repositories": {
    title: "Fix Unbounded findAll() with Slice Projection & Optimistic Locking",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "The `/api/v1/orders` feed executes `SELECT *` for 250k orders with `findAll()`, runs a slow `COUNT(*)` query on every page scroll, and concurrent admins overwrite each other's order status updates silently.",
    language: "java",
    starterCode: `@Entity
@Table(name = "orders")
public class OrderEntity {
    @Id
    private UUID id;
    private String customerEmail;
    private String status;
    private BigDecimal total;
    // TODO: add @Version field for optimistic locking
}

public interface OrderRepository extends JpaRepository<OrderEntity, UUID> {
    // BUG: returns full entities with no pagination or projection!
    List<OrderEntity> findByStatus(String status);
}

public record OrderSummaryView(UUID id, String status, BigDecimal total) {}
`,
    tasks: [
      "Add a `@Version private Long version;` column to `OrderEntity` to prevent silent lost updates.",
      "Replace `List<OrderEntity>` with a paginated `Slice<OrderSummaryView>` (or `Page<OrderSummaryView>`) using a constructor projection JPQL `@Query` that selects only needed columns.",
      "Pass `Pageable` sorted deterministically (e.g., `createdAt DESC, id DESC`) and avoid exposing raw `@Entity` types from the API layer.",
    ],
    hints: [
      "A `Slice<T>` fetches `pageSize + 1` rows to compute `hasNext()` without running an expensive `SELECT COUNT(*)` scan over millions of rows — ideal for infinite scroll feeds.",
      "Use `SELECT new com.acme.OrderSummaryView(o.id, o.status, o.total) FROM OrderEntity o WHERE o.status = :status` so Hibernate skips entity dirty-checking snapshots and extra columns.",
    ],
    checks: [
      {
        label: "Adds @Version field for optimistic locking",
        pattern: "@Version\\s+private\\s+(Long|Integer|long|int)\\s+version",
      },
      {
        label: "Uses Slice or Page with Pageable parameter",
        pattern: "(Slice|Page)<\\s*OrderSummaryView\\s*>[\\s\\S]*Pageable\\s+\\w+",
      },
      {
        label: "Uses explicit constructor/DTO projection query (no raw SELECT *)",
        pattern: "SELECT\\s+new\\s+[\\w.]+OrderSummaryView\\s*\\(",
        forbidPattern: "SELECT\\s+\\*",
      },
      {
        label: "Uses named parameterized binding :status",
        pattern: "WHERE\\s+o\\.status\\s*=\\s*:status",
      },
    ],
    solutionCode: `@Entity
@Table(name = "orders")
public class OrderEntity {
    @Id
    private UUID id;

    private String customerEmail;
    private String status;
    private BigDecimal total;

    @Version
    private Long version;

    private Instant createdAt;
}

public interface OrderRepository extends JpaRepository<OrderEntity, UUID> {

    @Query("""
            SELECT new com.acme.orders.OrderSummaryView(o.id, o.status, o.total)
            FROM OrderEntity o
            WHERE o.status = :status
            ORDER BY o.createdAt DESC, o.id DESC
            """)
    Slice<OrderSummaryView> findSummariesByStatus(
            @Param("status") String status,
            Pageable pageable);
}

public record OrderSummaryView(UUID id, String status, BigDecimal total) {}`,
    solutionExplanation:
      "Combining `@Version` optimistic locking turns concurrent conflicting updates into `OptimisticLockingFailureException` (mapped to `409 Conflict`) instead of silent data loss. Returning `Slice<OrderSummaryView>` avoids expensive full-table `COUNT(*)` queries, skips JPA persistence-context dirty-checking overhead via DTO projection, and prevents lazy-loading / mass-exposure bugs from leaking entities over HTTP.",
    expectedOutput:
      "Hibernate: select o1_0.id,o1_0.status,o1_0.total from orders o1_0 where o1_0.status=? order by o1_0.created_at desc,o1_0.id desc fetch first ? rows only\nReturned 20 rows, hasNext=true (0 COUNT queries executed).",
    runLocally: "./mvnw test -Dtest=OrderRepositorySliceTest",
  },

  "transaction-management": {
    title: "Fix @Transactional Self-Invocation & Checked-Exception Rollback Bug",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "Users are being debited without an order record! `placeOrder()` calls `this.debitAndSave()` internally — completely bypassing Spring's `@Transactional` AOP proxy. Worse, `PaymentDeclinedException` is a checked `Exception`, so Spring commits the partial insert instead of rolling back.",
    language: "java",
    starterCode: `@Service
public class CheckoutService {

    private final OrderRepository orderRepo;
    private final LedgerService ledger;

    public CheckoutService(OrderRepository orderRepo, LedgerService ledger) {
        this.orderRepo = orderRepo;
        this.ledger = ledger;
    }

    public Order placeOrder(OrderRequest req) throws PaymentDeclinedException {
        // BUG 1: self-invocation bypasses Spring proxy -> NO transaction starts!
        return this.debitAndSave(req);
    }

    @Transactional // BUG 2: default rollbackFor ignores checked Exception!
    public Order debitAndSave(OrderRequest req) throws PaymentDeclinedException {
        Order saved = orderRepo.save(Order.pending(req));
        ledger.debitOrThrowChecked(req.accountId(), req.total());
        return saved;
    }

    public Order getOrder(UUID id) {
        return orderRepo.findById(id).orElseThrow();
    }
}
`,
    tasks: [
      "Eliminate the `this.debitAndSave(...)` self-invocation by extracting the transactional method into a dedicated Spring bean (`OrderTxService`) OR wrapping it via `TransactionTemplate`.",
      "Specify `@Transactional(rollbackFor = Exception.class)` (or `PaymentDeclinedException.class`) so checked exceptions trigger rollback.",
      "Annotate `getOrder(UUID id)` with `@Transactional(readOnly = true)` to skip Hibernate dirty checking on reads.",
    ],
    hints: [
      "Spring AOP wraps beans in a dynamic proxy. Calling `this.method()` stays inside the target object and never passes through the proxy interceptor where transactions begin/commit/rollback.",
      "By default, Spring's `@Transactional` only rolls back on unchecked `RuntimeException` and `Error` — checked exceptions commit unless you declare `rollbackFor = ...`.",
    ],
    checks: [
      {
        label: "Removes self-invocation this.debitAndSave(...)",
        forbidPattern: "this\\.debitAndSave\\s*\\(",
      },
      {
        label: "Extracts separate transactional bean or uses TransactionTemplate",
        pattern: "(class\\s+OrderTxService|TransactionTemplate)",
      },
      {
        label: "Configures rollbackFor for checked exceptions",
        pattern: "rollbackFor\\s*=\\s*(Exception|PaymentDeclinedException)\\.class",
      },
      {
        label: "Marks read query method readOnly = true",
        pattern: "@Transactional\\s*\\(\\s*readOnly\\s*=\\s*true\\s*\\)",
      },
    ],
    solutionCode: `@Service
public class CheckoutService {

    private final OrderTxService orderTxService;
    private final OrderRepository orderRepo;

    public CheckoutService(OrderTxService orderTxService, OrderRepository orderRepo) {
        this.orderTxService = orderTxService;
        this.orderRepo = orderRepo;
    }

    public Order placeOrder(OrderRequest req) throws PaymentDeclinedException {
        // Calls through Spring AOP proxy of OrderTxService!
        return orderTxService.debitAndSave(req);
    }

    @Transactional(readOnly = true)
    public Order getOrder(UUID id) {
        return orderRepo.findById(id).orElseThrow();
    }
}

@Service
public class OrderTxService {

    private final OrderRepository orderRepo;
    private final LedgerService ledger;

    public OrderTxService(OrderRepository orderRepo, LedgerService ledger) {
        this.orderRepo = orderRepo;
        this.ledger = ledger;
    }

    @Transactional(rollbackFor = PaymentDeclinedException.class)
    public Order debitAndSave(OrderRequest req) throws PaymentDeclinedException {
        Order saved = orderRepo.save(Order.pending(req));
        ledger.debitOrThrowChecked(req.accountId(), req.total());
        return saved;
    }
}`,
    solutionExplanation:
      "Extracting `debitAndSave` into `OrderTxService` guarantees the call passes through Spring's `TransactionInterceptor` proxy so a real DB transaction wraps both writes. Adding `rollbackFor = PaymentDeclinedException.class` forces rollback on the checked failure instead of committing a dangling pending order. Adding `readOnly = true` on `getOrder` lets Hibernate skip flush/dirty-checking snapshots and allows read-replica routing where supported.",
    expectedOutput:
      "PaymentDeclinedException thrown -> Rolling back JPA transaction on EntityManager\norders table count: 0 (no orphaned order row committed).",
    runLocally: "./mvnw test -Dtest=CheckoutTransactionTest",
  },

  "hibernate-performance-tuning": {
    title: "Eliminate Hibernate N+1 Queries with Pagination-Safe JOIN FETCH",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "Fetching 50 orders on `/api/v1/orders` runs **51 SQL queries** (`1` for orders + `50` lazy fetches for `order.items`), spiking p99 latency to 1.8s. A junior engineer tried adding `JOIN FETCH o.items` WITH `Pageable`, causing Hibernate warning `HHH90003004: firstResult/maxResults specified with collection fetch; applying in memory!`",
    language: "java",
    starterCode: `public interface OrderRepository extends JpaRepository<Order, UUID> {

    // BUG 1: triggers N+1 when service reads order.getItems() for each order!
    Page<Order> findByCustomerId(UUID customerId, Pageable pageable);

    // BUG 2 (junior attempt): JOIN FETCH + Pageable loads ALL rows into JVM memory!
    // @Query("SELECT o FROM Order o JOIN FETCH o.items WHERE o.customerId = :cid")
    // Page<Order> findWithItems(UUID cid, Pageable pageable);
}

// Service currently calls findByCustomerId(...) and accesses o.getItems().size()
// Also in application.yml: spring.jpa.open-in-view is still true (default!)
`,
    tasks: [
      "Split paginated collection loading into a two-step pattern: (1) fetch only paged order IDs via `Pageable`, (2) load those orders with `LEFT JOIN FETCH o.items` (or `@EntityGraph(attributePaths = \"items\")`) in one query.",
      "Use `DISTINCT` (or dedupe safely) in the `JOIN FETCH` query and filter by `WHERE o.id IN :ids`.",
      "Disable OSIV (`spring.jpa.open-in-view=false`) and set `default_batch_fetch_size` as a safety net for secondary lazy collections.",
    ],
    hints: [
      "Why does `JOIN FETCH` on a `@OneToMany` break SQL `LIMIT/OFFSET`? Because the SQL join multiplies rows per child item; Hibernate refuses to truncate children mid-order, so it pulls the entire result set into heap memory!",
      "First run `Page<UUID> findIdsByCustomerId(@Param(\"cid\") UUID cid, Pageable pageable);`, then run `SELECT DISTINCT o FROM Order o LEFT JOIN FETCH o.items WHERE o.id IN :ids`.",
    ],
    checks: [
      {
        label: "Fetches paginated IDs first before fetching collections",
        pattern: "Page<\\s*UUID\\s*>\\s+findIds",
      },
      {
        label: "Uses JOIN FETCH (or @EntityGraph) over IN :ids without Pageable",
        pattern: "(JOIN\\s+FETCH\\s+o\\.items|@EntityGraph)[\\s\\S]*WHERE\\s+o\\.id\\s+IN\\s*:ids",
      },
      {
        label: "Uses DISTINCT to avoid duplicate parent references",
        pattern: "SELECT\\s+DISTINCT\\s+o\\s+FROM\\s+Order",
      },
      {
        label: "Disables Open Session in View (open-in-view: false)",
        pattern: "open-in-view\\s*[:=]\\s*false",
      },
    ],
    solutionCode: `// application.yml:
// spring.jpa.open-in-view: false
// spring.jpa.properties.hibernate.default_batch_fetch_size: 50

public interface OrderRepository extends JpaRepository<Order, UUID> {

    @Query("SELECT o.id FROM Order o WHERE o.customerId = :cid ORDER BY o.createdAt DESC")
    Page<UUID> findIdsByCustomerId(@Param("cid") UUID customerId, Pageable pageable);

    @Query("""
            SELECT DISTINCT o
            FROM Order o
            LEFT JOIN FETCH o.items
            WHERE o.id IN :ids
            ORDER BY o.createdAt DESC
            """)
    List<Order> findAllWithItemsByIds(@Param("ids") List<UUID> ids);
}

@Service
public class OrderQueryService {

    private final OrderRepository orderRepo;

    public OrderQueryService(OrderRepository orderRepo) {
        this.orderRepo = orderRepo;
    }

    @Transactional(readOnly = true)
    public Page<Order> findCustomerOrders(UUID customerId, Pageable pageable) {
        Page<UUID> idPage = orderRepo.findIdsByCustomerId(customerId, pageable);
        if (idPage.isEmpty()) {
            return Page.empty(pageable);
        }
        List<Order> orders = orderRepo.findAllWithItemsByIds(idPage.getContent());
        return new PageImpl<>(orders, pageable, idPage.getTotalElements());
    }
}`,
    solutionExplanation:
      "The two-step ID query keeps SQL `LIMIT/OFFSET` accurate at the database layer while fetching all items in exactly **2 SQL queries** total (plus 1 count) instead of `1 + N`, with zero `HHH90003004` in-memory pagination risk. Turning off `open-in-view` ensures database connections aren't held open during JSON serialization or slow downstream HTTP calls, and `default_batch_fetch_size` guards any remaining lazy associations with batched `IN (...)` loads.",
    expectedOutput:
      "Total SQL statements: 2 (was 51)\nHHH90003004 warnings: 0\nEndpoint p99 latency: 1800ms -> 24ms",
    runLocally: "./mvnw test -Dtest=OrderQueryNPlusOneTest",
  },

  "security-architecture-filters": {
    title: "Migrate Deprecated Security Adapter to Spring Security 6 SecurityFilterChain",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "After upgrading to Spring Boot 3 / Spring Security 6, the project fails to compile because `WebSecurityConfigurerAdapter`, `antMatchers()`, and chained `.and()` DSL were removed. Migrate to a stateless `SecurityFilterChain` `@Bean` with Lambda DSL.",
    language: "java",
    starterCode: `@Configuration
@EnableWebSecurity
public class SecurityConfig extends WebSecurityConfigurerAdapter {

    @Override
    protected void configure(HttpSecurity http) throws Exception {
        http.csrf().disable()
            .authorizeRequests()
                .antMatchers("/actuator/health/**").permitAll()
                .antMatchers("/api/v1/admin/**").hasRole("ADMIN")
                .anyRequest().authenticated()
            .and()
            .sessionManagement()
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS);
    }
}
`,
    tasks: [
      "Remove `extends WebSecurityConfigurerAdapter` and declare a `@Bean public SecurityFilterChain securityFilterChain(HttpSecurity http)` method.",
      "Replace deprecated `authorizeRequests()` / `antMatchers()` / `.and()` with Spring Security 6 Lambda DSL: `csrf(AbstractHttpConfigurer::disable)`, `authorizeHttpRequests(...)`, and `requestMatchers(...)`.",
      "Configure `SessionCreationPolicy.STATELESS` via `sessionManagement(...)` and add explicit `httpBasic`/`oauth2ResourceServer` or exception handling without permissive defaults.",
    ],
    hints: [
      "In Spring Security 6, `.authorizeRequests()` -> `.authorizeHttpRequests(auth -> ...)` and `.antMatchers(...)` -> `.requestMatchers(...)`.",
      "Never leave `anyRequest().permitAll()` — lock down unknown routes with `.anyRequest().authenticated()`, and expose explicit `401` handling if unauthenticated API requests hit protected endpoints.",
    ],
    checks: [
      {
        label: "Removes deprecated WebSecurityConfigurerAdapter and antMatchers",
        forbidPattern: "(WebSecurityConfigurerAdapter|antMatchers|authorizeRequests)",
      },
      {
        label: "Declares SecurityFilterChain @Bean",
        pattern: "@Bean[\\s\\S]*SecurityFilterChain\\s+\\w+\\s*\\(\\s*HttpSecurity",
      },
      {
        label: "Uses authorizeHttpRequests with requestMatchers Lambda DSL",
        pattern: "authorizeHttpRequests\\s*\\([\\s\\S]*requestMatchers[\\s\\S]*anyRequest\\s*\\(\\)\\.authenticated",
      },
      {
        label: "Configures STATELESS session policy",
        pattern: "SessionCreationPolicy\\.STATELESS",
      },
    ],
    solutionCode: `@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/actuator/health/**", "/api/v1/auth/**").permitAll()
                        .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")
                        .anyRequest().authenticated()
                )
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED))
                )
                .build();
    }
}`,
    solutionExplanation:
      "Spring Security 6 replaced inheritance (`WebSecurityConfigurerAdapter`) with composable `SecurityFilterChain` beans (allowing multiple ordered filter chains via `@Order`) and removed ambiguous `.and()` chaining in favor of Lambda DSL. Using `SessionCreationPolicy.STATELESS` ensures no `HttpSession` is ever created on REST pods, and disabling CSRF is safe strictly for non-cookie bearer-token APIs. Always keep `.anyRequest().authenticated()` as the catch-all fail-closed rule.",
    expectedOutput:
      "GET /actuator/health/readiness -> 200 OK\nGET /api/v1/orders (no token) -> 401 Unauthorized\nGET /api/v1/admin/users (ROLE_USER) -> 403 Forbidden",
    runLocally: "./mvnw test -Dtest=SecurityFilterChainTest",
  },

  "jwt-oauth2-microservices": {
    title: "Build Stateless JWT Resource Server Filter & Role Converter",
    mode: "code-challenge",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "Your API gateway forwards RS256-signed JWTs containing a custom `roles: [\"ADMIN\", \"BILLING\"]` claim. Spring Security ignores `roles` by default (it only maps `scope`/`scp` to `SCOPE_*`), so `@PreAuthorize(\"hasRole('ADMIN')\")` returns `403 Forbidden` for valid admins.",
    language: "java",
    starterCode: `@Configuration
@EnableMethodSecurity
public class JwtSecurityConfig {

    @Bean
    public SecurityFilterChain apiSecurity(HttpSecurity http) throws Exception {
        return http
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/actuator/health").permitAll()
                        .anyRequest().authenticated())
                // TODO: wire JWT resource server with a custom authority converter
                .build();
    }

    // TODO: Convert the custom roles claim list into ROLE_-prefixed authorities
}
`,
    tasks: [
      "Wire `.oauth2ResourceServer(oauth2 -> oauth2.jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthConverter())))` inside `SecurityFilterChain`.",
      "Implement `JwtAuthenticationConverter` mapping the `roles` claim list to `SimpleGrantedAuthority(\"ROLE_\" + role)` safely (handling null/empty claim lists).",
      "Include a `JwtDecoder` or issuer/audience validator note verifying signature + `exp` + `iss` (never parsing unsigned tokens with Base64 alone!).",
    ],
    hints: [
      "Spring Security's `hasRole(\"ADMIN\")` automatically checks for authority `ROLE_ADMIN`. If you emit `\"ADMIN\"` without the `ROLE_` prefix, authorization silently fails!",
      "Normalize with `role.startsWith(\"ROLE_\") ? role : \"ROLE_\" + role` and return `new JwtAuthenticationConverter()` configured via `setJwtGrantedAuthoritiesConverter(...)`.",
    ],
    checks: [
      {
        label: "Configures oauth2ResourceServer JWT support",
        pattern: "oauth2ResourceServer[\\s\\S]*jwtAuthenticationConverter",
      },
      {
        label: "Reads roles claim from JWT safely",
        pattern: "getClaimAsStringList\\s*\\(\\s*\"roles\"\\s*\\)",
      },
      {
        label: "Maps roles to ROLE_ prefixed SimpleGrantedAuthority",
        pattern: "ROLE_[\\s\\S]*SimpleGrantedAuthority|SimpleGrantedAuthority\\s*\\([\\s\\S]*ROLE_",
      },
      {
        label: "Does not manually disable signature check via unsigned parsing",
        forbidPattern: "parseClaimsJwt\\s*\\(",
      },
    ],
    solutionCode: `@Configuration
@EnableMethodSecurity
public class JwtSecurityConfig {

    @Bean
    public SecurityFilterChain apiSecurity(HttpSecurity http) throws Exception {
        return http
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/actuator/health").permitAll()
                        .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")
                        .anyRequest().authenticated())
                .oauth2ResourceServer(oauth2 -> oauth2
                        .jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthConverter())))
                .build();
    }

    @Bean
    public JwtAuthenticationConverter jwtAuthConverter() {
        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(jwt -> {
            List<String> roles = jwt.getClaimAsStringList("roles");
            if (roles == null || roles.isEmpty()) {
                return List.of();
            }
            return roles.stream()
                    .map(String::trim)
                    .filter(r -> !r.isEmpty())
                    .map(r -> r.startsWith("ROLE_") ? r : "ROLE_" + r.toUpperCase())
                    .map(SimpleGrantedAuthority::new)
                    .collect(Collectors.toUnmodifiableList());
        });
        return converter;
    }

    @Bean
    public JwtDecoder jwtDecoder(@Value("\${spring.security.oauth2.resourceserver.jwt.issuer-uri}") String issuer) {
        NimbusJwtDecoder decoder = JwtDecoders.fromIssuerLocation(issuer);
        OAuth2TokenValidator<Jwt> withIssuer = JwtValidators.createDefaultWithIssuer(issuer);
        decoder.setJwtValidator(withIssuer);
        return decoder;
    }
}`,
    solutionExplanation:
      "Spring's `oauth2ResourceServer().jwt()` delegates cryptographic RS256/ES256 verification and JWKS key rotation to `NimbusJwtDecoder`, plus enforces `exp`, `nbf`, and `iss` claims via `JwtValidators.createDefaultWithIssuer`. Converting custom `roles` claims into `ROLE_*` `SimpleGrantedAuthority` instances aligns JWTs cleanly with `hasRole(...)` and `@PreAuthorize` without writing fragile hand-rolled servlet JWT parsing.",
    expectedOutput:
      "Valid RS256 JWT {sub:'u_9', roles:['admin']} -> GrantedAuthorities=[ROLE_ADMIN]\nGET /api/v1/admin/reports -> 200 OK\nExpired or forged JWT -> 401 Unauthorized",
    runLocally: "./mvnw test -Dtest=JwtSecurityConfigTest",
  },

  "security-best-practices": {
    title: "Remediate SQL Injection, CORS Wildcard+Credentials & Hardcoded Secret",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "A pre-release security scan flagged 3 critical vulnerabilities in `UserSearchController` and `WebSecurity`: string-concatenated native SQL, a hardcoded HMAC signing secret in Java source, and CORS allowing `*` origins with `allowCredentials(true)`.",
    language: "java",
    starterCode: `@Repository
public class UserSearchDao {
    private final EntityManager em;
    public UserSearchDao(EntityManager em) { this.em = em; }

    public List<UserDto> findByEmail(String email) {
        // VULN 1: SQL Injection!
        String sql = "SELECT id, email, role FROM users WHERE email = '" + email + "'";
        return em.createNativeQuery(sql, UserDto.class).getResultList();
    }
}

@Configuration
public class CorsAndSecretConfig implements WebMvcConfigurer {
    // VULN 2: hardcoded secret committed to git!
    private static final String JWT_SECRET = "super-secret-prod-key-12345";

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        // VULN 3: wildcard origin with credentials leaks authenticated responses!
        registry.addMapping("/api/**")
                .allowedOrigins("*")
                .allowCredentials(true);
    }
}
`,
    tasks: [
      "Replace string concatenation in `findByEmail` with a parameterized query using `:email` and `.setParameter(\"email\", email)`.",
      "Remove the hardcoded `JWT_SECRET` constant and inject it from an externalized environment/property placeholder via `@Value` (or `Environment` / Secrets Manager).",
      "Replace `allowedOrigins(\"*\")` with an explicit allowlist of trusted origins (e.g., `https://app.acme.com`) and narrow allowed HTTP methods.",
    ],
    hints: [
      "Never concatenate user input into SQL or JPQL strings — parameterized queries send SQL syntax and user data separately so payloads like `' OR '1'='1` are treated strictly as literal strings.",
      "Inject `@Value(\"${security.jwt.secret}\") String jwtSecret` via constructor or config properties, and read allowed CORS origins from configuration with explicit HTTPS domain entries.",
    ],
    checks: [
      {
        label: "Uses parameterized SQL binding instead of string concatenation",
        pattern: ":email[\\s\\S]*setParameter\\s*\\(\\s*\"email\"",
        forbidPattern: "WHERE\\s+email\\s*=\\s*'\"\\s*\\+",
      },
      {
        label: "Removes hardcoded JWT secret literal",
        forbidPattern: "super-secret-prod-key-12345",
      },
      {
        label: "Externalizes secret via @Value or @ConfigurationProperties",
        pattern: "(@Value|@ConfigurationProperties)",
      },
      {
        label: "Replaces wildcard CORS origin with explicit HTTPS origin allowlist",
        forbidPattern: "allowedOrigins\\s*\\(\\s*\"\\*\"\\s*\\)",
        pattern: "allowedOrigins\\s*\\(\\s*\"https://",
      },
    ],
    solutionCode: `@Repository
public class UserSearchDao {
    private final EntityManager em;

    public UserSearchDao(EntityManager em) {
        this.em = em;
    }

    @SuppressWarnings("unchecked")
    public List<UserDto> findByEmail(String email) {
        String sql = "SELECT id, email, role FROM users WHERE email = :email";
        return em.createNativeQuery(sql, UserDto.class)
                .setParameter("email", email)
                .getResultList();
    }
}

@Configuration
public class CorsAndSecretConfig implements WebMvcConfigurer {

    private final String jwtSecret;
    private final String[] allowedOrigins;

    public CorsAndSecretConfig(
            @Value("\${security.jwt.secret}") String jwtSecret,
            @Value("\${security.cors.allowed-origins:https://app.acme.com}") String[] allowedOrigins) {
        this.jwtSecret = jwtSecret;
        this.allowedOrigins = allowedOrigins;
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("https://app.acme.com")
                .allowedMethods("GET", "POST", "PUT", "DELETE")
                .allowCredentials(true)
                .maxAge(3600);
    }
}`,
    solutionExplanation:
      "Parameterized queries bind user input at the JDBC driver protocol level, eliminating SQL injection completely. Externalizing secrets removes credentials from VCS history and allows zero-downtime key rotation via Vault/AWS Secrets Manager. Restricting CORS origins to exact trusted HTTPS origins stops cross-origin credentialed exfiltration (Spring itself also rejects `allowedOrigins(\"*\")` combined with `allowCredentials(true)` at runtime).",
    expectedOutput:
      "Security scan result: 0 CRITICAL, 0 HIGH\nPayload \"' OR '1'='1\" returned 0 rows (treated as literal email string).",
    runLocally: "./mvnw test -Dtest=UserSearchDaoSecurityTest",
  },

  "actuator-metrics-observability": {
    title: "Harden Spring Boot Actuator Probes, Port Isolation & Prometheus Metrics",
    mode: "cli-lab",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "An audit revealed `/actuator/env` and `/actuator/heapdump` are publicly reachable on port 8080, exposing environment credentials to the internet. Meanwhile Kubernetes lacks dedicated `liveness` and `readiness` health probe groups, and Micrometer lacks p95/p99 latency histograms.",
    language: "yaml",
    starterCode: `management:
  endpoints:
    web:
      exposure:
        include: "*" # VULN: exposes env, heapdump, beans, mappings on public port!
  endpoint:
    health:
      show-details: always
`,
    tasks: [
      "Isolate Actuator onto an internal port (`management.server.port: 8081`) and restrict web exposure strictly to `health,info,prometheus` (no `*`!).",
      "Enable Kubernetes probe groups (`probes.enabled: true`) and lock health details to `when_authorized`.",
      "Enable HTTP server latency percentile histograms (`0.95`, `0.99`) so Prometheus/Grafana can alert on p99 regressions.",
    ],
    hints: [
      "Never expose `*` on production pods — `env`, `configprops`, `heapdump`, and `mappings` leak secrets, JVM memory contents, and internal attack surface.",
      "Under `management.metrics.distribution.percentiles-histogram`, set `http.server.requests: true` and list `percentiles: [0.5, 0.95, 0.99]` or configure SLO buckets.",
    ],
    checks: [
      {
        label: "Removes wildcard exposure include: '*'",
        forbidPattern: "include:\\s*[\"']?\\*[\"']?",
      },
      {
        label: "Exposes only minimal safe endpoints on a separate management port",
        pattern: "server:[\\s\\S]*port:\\s*8081[\\s\\S]*include:\\s*health,\\s*info,\\s*prometheus|include:\\s*health,\\s*info,\\s*prometheus[\\s\\S]*port:\\s*8081",
      },
      {
        label: "Enables Kubernetes liveness/readiness probes & restricts health details",
        pattern: "probes:[\\s\\S]*enabled:\\s*true[\\s\\S]*show-details:\\s*when[-_]authorized|show-details:\\s*when[-_]authorized[\\s\\S]*probes:[\\s\\S]*enabled:\\s*true",
      },
      {
        label: "Enables Micrometer percentile histograms for HTTP requests",
        pattern: "percentiles-histogram:[\\s\\S]*http\\.server\\.requests:\\s*true",
      },
    ],
    solutionCode: `management:
  server:
    port: 8081
  endpoints:
    web:
      exposure:
        include: health,info,prometheus
  endpoint:
    health:
      show-details: when_authorized
      probes:
        enabled: true
      group:
        liveness:
          include: livenessState
        readiness:
          include: readinessState,db,redis
  metrics:
    tags:
      application: \${spring.application.name}
    distribution:
      percentiles-histogram:
        http.server.requests: true
      sla:
        http.server.requests: 50ms,100ms,250ms,500ms,1s`,
    solutionExplanation:
      "Separating Actuator to port `8081` lets Kubernetes NetworkPolicies/Ingress block public access while allowing Prometheus and kubelet to scrape internally. Keeping `liveness` strictly bound to `livenessState` prevents cascading pod-restart storms when Postgres briefly blips — only `readiness` pulls traffic out of the load balancer when `db`/`redis` go down. SLO histogram buckets (`sla`) let Prometheus compute accurate aggregate p95/p99 across pods via `histogram_quantile`.",
    expectedOutput:
      "GET :8080/actuator/env -> 404 Not Found\nGET :8081/actuator/health/liveness -> {\"status\":\"UP\"}\nGET :8081/actuator/health/readiness -> {\"status\":\"UP\"}\nGET :8081/actuator/prometheus -> http_server_requests_seconds_bucket{...}",
    runLocally: "curl -s http://localhost:8081/actuator/health/readiness | jq .",
  },

  "testing-strategies": {
    title: "Write @WebMvcTest Slice & @Testcontainers Postgres Integration Test",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 15,
    scenario:
      "The team's integration suite passes on H2 in-memory DB, yet production fails on Postgres-specific `JSONB` queries and `ON CONFLICT` syntax. Build BOTH a fast `@WebMvcTest` controller slice test and a real PostgreSQL `@Testcontainers` test using Spring Boot 3.1+ `@ServiceConnection`.",
    language: "java",
    starterCode: `// Test 1: Slow full context + H2 anti-pattern!
@SpringBootTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.ANY)
class OrderControllerTest {
    // TODO: convert to a web slice test with MockMvc + mocked service bean
}

// Test 2: Real Postgres integration test
@SpringBootTest
class OrderRepositoryIT {
    // TODO: spin up a real PostgreSQL container wired as a service connection
    // and assert repository persistence against real Postgres
}
`,
    tasks: [
      "Convert `OrderControllerTest` to `@WebMvcTest(OrderController.class)` injecting `MockMvc` and mocking `OrderService` with `@MockitoBean` (Boot 3.4+) or `@MockBean`.",
      "Assert HTTP status `201 Created` and a JSON field (`jsonPath(\"$.id\")`) via `MockMvc`.",
      "Annotate `OrderRepositoryIT` with `@Testcontainers` and declare a `static` `@Container` `@ServiceConnection` `PostgreSQLContainer<?>` (no H2 replacement!).",
    ],
    hints: [
      "Use `@WebMvcTest(OrderController.class)` so Spring only loads MVC filters, advice, converters, and validation — booting in ~1s instead of spinning up JPA/Kafka.",
      "`@ServiceConnection` (Spring Boot 3.1+) automatically injects JDBC URL/username/password from the Testcontainers `PostgreSQLContainer` without boilerplate `@DynamicPropertySource`.",
    ],
    checks: [
      {
        label: "Uses @WebMvcTest slice with MockMvc and MockitoBean/MockBean",
        pattern: "@WebMvcTest[\\s\\S]*MockMvc[\\s\\S]*@(MockitoBean|MockBean)",
      },
      {
        label: "Asserts HTTP status and JSON body via jsonPath",
        pattern: "status\\s*\\(\\)\\.isCreated\\s*\\(\\)[\\s\\S]*jsonPath",
      },
      {
        label: "Removes H2 AutoConfigureTestDatabase Replace.ANY",
        forbidPattern: "Replace\\.ANY",
      },
      {
        label: "Uses @Testcontainers with @Container @ServiceConnection PostgreSQLContainer",
        pattern: "@Testcontainers[\\s\\S]*@Container[\\s\\S]*@ServiceConnection[\\s\\S]*PostgreSQLContainer",
      },
    ],
    solutionCode: `@WebMvcTest(OrderController.class)
class OrderControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private OrderService orderService;

    @Test
    void createOrderReturns201WithId() throws Exception {
        when(orderService.create(any()))
                .thenReturn(new OrderResponse("ord_42", "CREATED"));

        mockMvc.perform(post("/api/v1/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\\"sku\\":\\"KB-9\\",\\"qty\\":1}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value("ord_42"));
    }
}

@SpringBootTest
@Testcontainers
class OrderRepositoryIT {

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres =
            new PostgreSQLContainer<>("postgres:16-alpine");

    @Autowired
    private OrderRepository orderRepository;

    @Test
    void persistsAndQueriesOrderOnRealPostgres() {
        Order saved = orderRepository.save(Order.pending("KB-9", 1));
        assertThat(orderRepository.findById(saved.getId())).isPresent();
    }
}`,
    solutionExplanation:
      "Fast `@WebMvcTest` slices verify routing, `@Valid` rules, JSON serialization, and `@RestControllerAdvice` error payloads in ~1 second without starting Docker. Pairing them with a focused `@Testcontainers` + `@ServiceConnection` `PostgreSQLContainer` guarantees SQL dialects, Flyway migrations, indexes, and constraints execute against the exact Postgres engine used in production — eliminating false-green H2 tests.",
    expectedOutput:
      "[INFO] Running OrderControllerTest -> Tests run: 1, Failures: 0 (0.9s)\n[INFO] Running OrderRepositoryIT -> Started postgres:16-alpine in 2.4s -> Tests run: 1, Failures: 0",
    runLocally: "./mvnw test -Dtest=OrderControllerTest,OrderRepositoryIT",
  },

  "spring-boot-3-cloud-native": {
    title: "Configure Spring Boot 3 Graceful Shutdown & Native-Ready Runtime",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 12,
    scenario:
      "During rolling Kubernetes deploys, 3% of checkout requests return HTTP `502` because the JVM exits immediately on `SIGTERM` before finishing in-flight requests. Separately, a GraalVM native-image pilot throws `ClassNotFoundException` reflecting on `PaymentPayload` DTOs.",
    language: "yaml",
    starterCode: `server:
  port: 8080
  # BUG: default shutdown is immediate — kills in-flight checkout requests!

spring:
  application:
    name: checkout-service
  # TODO: configure timeout-per-shutdown-phase and virtual threads

management:
  endpoint:
    health:
      probes:
        enabled: false

# TODO: Add GraalVM RuntimeHintsRegistrar snippet (commented Java block)
# registering MemberCategory.INVOKE_DECLARED_CONSTRUCTORS for PaymentPayload.class
`,
    tasks: [
      "Set `server.shutdown: graceful` and `spring.lifecycle.timeout-per-shutdown-phase: 30s` (aligned below K8s `terminationGracePeriodSeconds`).",
      "Enable Kubernetes health probes (`management.endpoint.health.probes.enabled: true`) and confirm `jakarta.*` readiness note.",
      "Register reflection hints for `PaymentPayload.class` via `RuntimeHintsRegistrar` so GraalVM native-image builds keep constructors/fields.",
    ],
    hints: [
      "When Kubernetes sends `SIGTERM`, Spring Boot stops accepting new connections, marks `readinessState` `REFUSING_TRAFFIC`, and waits up to `timeout-per-shutdown-phase` for active requests to complete.",
      "Implement `RuntimeHintsRegistrar` and call `hints.reflection().registerType(PaymentPayload.class, MemberCategory.INVOKE_DECLARED_CONSTRUCTORS, MemberCategory.DECLARED_FIELDS)`.",
    ],
    checks: [
      {
        label: "Enables graceful server shutdown",
        pattern: "shutdown:\\s*graceful",
      },
      {
        label: "Sets bounded timeout-per-shutdown-phase",
        pattern: "timeout-per-shutdown-phase:\\s*\\d+s",
      },
      {
        label: "Enables Actuator health probes",
        pattern: "probes:[\\s\\S]*enabled:\\s*true",
      },
      {
        label: "Registers GraalVM native reflection hint with RuntimeHintsRegistrar",
        pattern: "RuntimeHintsRegistrar[\\s\\S]*registerType\\s*\\([\\s\\S]*PaymentPayload\\.class",
      },
    ],
    solutionCode: `server:
  port: 8080
  shutdown: graceful

spring:
  application:
    name: checkout-service
  lifecycle:
    timeout-per-shutdown-phase: 30s
  threads:
    virtual:
      enabled: true

management:
  endpoint:
    health:
      probes:
        enabled: true

# GraalVM Native Hint (src/main/java/com/acme/checkout/NativeHints.java):
# @ImportRuntimeHints(NativeHints.class)
# public class NativeHints implements RuntimeHintsRegistrar {
#     @Override
#     public void registerHints(RuntimeHints hints, ClassLoader classLoader) {
#         hints.reflection().registerType(
#             PaymentPayload.class,
#             MemberCategory.INVOKE_DECLARED_CONSTRUCTORS,
#             MemberCategory.DECLARED_FIELDS
#         );
#     }
# }`,
    solutionExplanation:
      "`server.shutdown: graceful` stops accepting new traffic on `SIGTERM` while allowing existing HTTP requests up to `30s` to complete cleanly (always keep this strictly smaller than Kubernetes `terminationGracePeriodSeconds`, e.g., `45s`, minus any `preStop` sleep). In Spring Boot 3, Ahead-of-Time (AOT) processing removes runtime reflection unless explicitly declared with `RuntimeHintsRegistrar` (and `javax.*` packages must be migrated to `jakarta.*`).",
    expectedOutput:
      "Commencing graceful shutdown. Waiting for active requests to complete\nGraceful shutdown complete (0 dropped requests, native image startup: 82ms).",
    runLocally: "./mvnw -Pnative native:compile",
  },

  "service-discovery-gateway": {
    title: "Configure Spring Cloud Gateway Route with Discovery lb:// & Timeouts",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Legacy services hardcoded internal pod IPs and still reference deprecated Netflix Zuul/Ribbon properties. Migrate the edge gateway route YAML to Spring Cloud Gateway using `lb://order-service`, `RewritePath`, strict connect/response timeouts, and Redis rate limiting.",
    language: "yaml",
    starterCode: `zuul: # DEPRECATED! Replace with spring.cloud.gateway
  routes:
    orders:
      path: /orders/**
      url: http://10.0.14.22:8080 # BUG: hardcoded IP, no discovery or timeouts!
`,
    tasks: [
      "Replace deprecated `zuul` / hardcoded IP routing with `spring.cloud.gateway.routes` targeting `uri: lb://order-service`.",
      "Add path rewriting (`RewritePath`) or `StripPrefix` plus explicit `httpclient` `connect-timeout` and `response-timeout`.",
      "Attach a `CircuitBreaker` or `RequestRateLimiter` filter on the route so slow downstream pods fail fast with fallback/429.",
    ],
    hints: [
      "The `lb://` scheme invokes Spring Cloud LoadBalancer backed by service discovery (Eureka/Consul/K8s DNS) rather than a single static IP.",
      "Set global `httpclient.connect-timeout` (ms) and `response-timeout` (duration like `3s`) so hanging pods don't starve Netty event-loop resources.",
    ],
    checks: [
      {
        label: "Removes deprecated Zuul / Ribbon config",
        forbidPattern: "(^|\\n)\\s*(zuul|ribbon):",
      },
      {
        label: "Routes via Spring Cloud LoadBalancer lb:// URI",
        pattern: "uri:\\s*lb://order-service",
      },
      {
        label: "Configures connect-timeout and response-timeout",
        pattern: "connect-timeout:\\s*\\d+[\\s\\S]*response-timeout:\\s*\\d+(s|ms)",
      },
      {
        label: "Adds path rewrite and resilience/rate-limit filter",
        pattern: "(RewritePath|StripPrefix)[\\s\\S]*(CircuitBreaker|RequestRateLimiter)",
      },
    ],
    solutionCode: `spring:
  cloud:
    gateway:
      httpclient:
        connect-timeout: 1500
        response-timeout: 3s
      routes:
        - id: order-service
          uri: lb://order-service
          predicates:
            - Path=/api/v1/orders/**
          filters:
            - RewritePath=/api/v1/orders/(?<segment>.*), /orders/\${segment}
            - name: CircuitBreaker
              args:
                name: orderServiceCb
                fallbackUri: forward:/fallback/orders
            - name: RequestRateLimiter
              args:
                redis-rate-limiter.replenishRate: 50
                redis-rate-limiter.burstCapacity: 100
                key-resolver: "#{@userKeyResolver}"`,
    solutionExplanation:
      "Using `lb://order-service` decouples the gateway from ephemeral pod IPs via Spring Cloud LoadBalancer (replacing retired Ribbon/Zuul). Bounding `connect-timeout` and `response-timeout` prevents slow upstream calls from tying up gateway resources, while `CircuitBreaker` + `RequestRateLimiter` shed excess traffic and return controlled `429`/`503` responses instead of cascading failures.",
    expectedOutput:
      "Route [order-service] registered -> uri=lb://order-service, filters=[RewritePath, CircuitBreaker, RequestRateLimiter]\nBurst > 100 req/s -> HTTP 429 Too Many Requests",
    runLocally: "./mvnw test -Dtest=GatewayRouteConfigTest",
  },

  "resilience-fault-tolerance": {
    title: "Add Resilience4j @CircuitBreaker, @Retry & Signature-Matched Fallback",
    mode: "code-challenge",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "When `ShippingClient` stalls, retries pile up on top of failed calls and crash checkout threads. Also the fallback method never triggers because its signature omits the `Throwable` parameter and doesn't match the guarded method's return type.",
    language: "java",
    starterCode: `@Service
public class ShippingFacade {

    private final ShippingClient client;

    public ShippingFacade(ShippingClient client) {
        this.client = client;
    }

    public ShippingQuote quote(String zipCode) {
        // BUG: no circuit breaker, no bulkhead/time limiter, broken fallback signature!
        return client.fetchQuote(zipCode);
    }

    public String quoteFallback(String zipCode) {
        return "fallback"; // BUG: wrong return type and missing Throwable parameter!
    }
}
`,
    tasks: [
      "Annotate `quote(String zipCode)` with `@CircuitBreaker(name = \"shipping\", fallbackMethod = \"quoteFallback\")` and `@Bulkhead(name = \"shipping\")` (or `@Retry`).",
      "Fix `quoteFallback(String zipCode, Throwable ex)` so it matches the exact parameter list + return type `ShippingQuote` plus trailing `Throwable`.",
      "Document why `@Retry` should wrap idempotent reads only and avoid swallowing `IllegalArgumentException` (4xx client mistakes) as circuit failures.",
    ],
    hints: [
      "Resilience4j resolves `fallbackMethod` via reflection: it requires identical parameter types, identical return type (`ShippingQuote`), and a trailing `Throwable` (or specific subclass like `CallNotPermittedException`).",
      "When combining `@CircuitBreaker` + `@Retry`, verify aspect execution order — in Resilience4j default order, Retry is outer (`CircuitBreaker` runs inside each attempt) so open-circuit errors count cleanly without hammering downstreams.",
    ],
    checks: [
      {
        label: "Guards call with @CircuitBreaker referencing fallbackMethod",
        pattern: "@CircuitBreaker\\s*\\([\\s\\S]*fallbackMethod\\s*=\\s*\"quoteFallback\"",
      },
      {
        label: "Adds @Bulkhead or @Retry protection",
        pattern: "@(Bulkhead|Retry)\\s*\\(\\s*name\\s*=\\s*\"shipping\"",
      },
      {
        label: "Matches fallback return type and trailing Throwable parameter",
        pattern: "public\\s+ShippingQuote\\s+quoteFallback\\s*\\(\\s*String\\s+\\w+\\s*,\\s*Throwable\\s+\\w+\\s*\\)",
      },
    ],
    solutionCode: `@Service
public class ShippingFacade {

    private static final Logger log = LoggerFactory.getLogger(ShippingFacade.class);
    private final ShippingClient client;

    public ShippingFacade(ShippingClient client) {
        this.client = client;
    }

    // Read-only idempotent quote: Retry wraps CircuitBreaker (Resilience4j default order)
    @Retry(name = "shipping")
    @Bulkhead(name = "shipping", type = Bulkhead.Type.SEMAPHORE)
    @CircuitBreaker(name = "shipping", fallbackMethod = "quoteFallback")
    public ShippingQuote quote(String zipCode) {
        return client.fetchQuote(zipCode);
    }

    public ShippingQuote quoteFallback(String zipCode, Throwable ex) {
        log.warn("Shipping fallback for zip={} reason={}", zipCode, ex.toString());
        return ShippingQuote.estimatedStandard(zipCode);
    }
}`,
    solutionExplanation:
      "Combining `@CircuitBreaker`, `@Bulkhead`, and bounded `@Retry` prevents a degraded dependency from exhausting caller thread pools. Resilience4j matches `fallbackMethod` strictly on name + return type + parameter types + `Throwable`. Keep 4xx client errors in `ignoreExceptions` so user typos never trip the breaker for everyone, and never auto-retry non-idempotent POST writes unless an idempotency key is sent.",
    expectedOutput:
      "CircuitBreaker 'shipping' transitioned from CLOSED to OPEN (failureRate=62%)\nShipping fallback for zip=560001 reason=CallNotPermittedException: CircuitBreaker 'shipping' is OPEN",
    runLocally: "./mvnw test -Dtest=ShippingFacadeResilienceTest",
  },

  "messaging-async-events": {
    title: "Configure Manual-Ack Kafka Consumer with DLT & Idempotent Producer",
    mode: "code-challenge",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "A poison-pill Kafka event is causing infinite consumer rebalance/retry loops while auto-commit silently marks failed payments as processed! Fix the Spring Kafka consumer factory/listener for manual immediate acks, bounded retries to a Dead Letter Topic (`.DLT`), and idempotent production.",
    language: "java",
    starterCode: `@Component
public class OrderEventConsumer {

    private final PaymentService paymentService;

    public OrderEventConsumer(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @KafkaListener(topics = "orders.created", groupId = "payment-group")
    public void onOrder(OrderCreatedEvent event) {
        // BUG: auto-commit can lose events on crash; poison pill loops forever!
        paymentService.charge(event);
    }
}
`,
    tasks: [
      "Update `@KafkaListener` to accept `Acknowledgment ack` and call `ack.acknowledge()` ONLY after `paymentService.charge(event)` succeeds.",
      "Configure a `DefaultErrorHandler` with `DeadLetterPublishingRecoverer` and bounded `FixedBackOff` (e.g., 3 retries, 1s apart) plus `AckMode.MANUAL_IMMEDIATE`.",
      "Include an idempotent `ProducerFactory` note/config setting `acks=all` and `enable.idempotence=true` and key-based `kafkaTemplate.send(topic, event.orderId(), event)`.",
    ],
    hints: [
      "Set `factory.getContainerProperties().setAckMode(ContainerProperties.AckMode.MANUAL_IMMEDIATE)` and attach `factory.setCommonErrorHandler(new DefaultErrorHandler(recoverer, new FixedBackOff(1000L, 3L)))`.",
      "Use `DefaultErrorHandler.addNotRetryableExceptions(IllegalArgumentException.class)` so schema/validation poison pills route straight to `.DLT` without wasting retry cycles.",
    ],
    checks: [
      {
        label: "Uses manual Acknowledgment and calls acknowledge() after work",
        pattern: "Acknowledgment\\s+\\w+[\\s\\S]*acknowledge\\s*\\(\\s*\\)",
      },
      {
        label: "Configures AckMode.MANUAL_IMMEDIATE",
        pattern: "AckMode\\.MANUAL_IMMEDIATE",
      },
      {
        label: "Uses DefaultErrorHandler with DeadLetterPublishingRecoverer and FixedBackOff",
        pattern: "(DeadLetterPublishingRecoverer[\\s\\S]*DefaultErrorHandler|DefaultErrorHandler[\\s\\S]*DeadLetterPublishingRecoverer)[\\s\\S]*FixedBackOff",
      },
      {
        label: "Enables idempotent Kafka producer (enable.idempotence & acks=all)",
        pattern: "ENABLE_IDEMPOTENCE_CONFIG[\\s\\S]*true|enable\\.idempotence[\"']?\\s*[:=,]\\s*[\"']?true",
      },
    ],
    solutionCode: `@Configuration
public class KafkaReliabilityConfig {

    @Bean
    public ProducerFactory<String, Object> producerFactory(KafkaProperties props) {
        Map<String, Object> cfg = props.buildProducerProperties();
        cfg.put(ProducerConfig.ACKS_CONFIG, "all");
        cfg.put(ProducerConfig.ENABLE_IDEMPOTENCE_CONFIG, true);
        return new DefaultKafkaProducerFactory<>(cfg);
    }

    @Bean
    public ConcurrentKafkaListenerContainerFactory<String, Object> kafkaListenerContainerFactory(
            ConsumerFactory<String, Object> consumerFactory,
            KafkaTemplate<String, Object> kafkaTemplate) {
        ConcurrentKafkaListenerContainerFactory<String, Object> factory =
                new ConcurrentKafkaListenerContainerFactory<>();
        factory.setConsumerFactory(consumerFactory);
        factory.getContainerProperties().setAckMode(ContainerProperties.AckMode.MANUAL_IMMEDIATE);

        DeadLetterPublishingRecoverer recoverer = new DeadLetterPublishingRecoverer(kafkaTemplate);
        DefaultErrorHandler errorHandler =
                new DefaultErrorHandler(recoverer, new FixedBackOff(1000L, 3L));
        errorHandler.addNotRetryableExceptions(IllegalArgumentException.class);
        factory.setCommonErrorHandler(errorHandler);
        return factory;
    }
}

@Component
public class OrderEventConsumer {

    private final PaymentService paymentService;

    public OrderEventConsumer(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @KafkaListener(topics = "orders.created", groupId = "payment-group")
    public void onOrder(OrderCreatedEvent event, Acknowledgment ack) {
        paymentService.chargeIdempotently(event);
        ack.acknowledge();
    }
}`,
    solutionExplanation:
      "`AckMode.MANUAL_IMMEDIATE` guarantees offsets advance only after downstream DB/payment work succeeds (giving at-least-once delivery, which pairs with idempotent consumer logic). `DefaultErrorHandler` + `DeadLetterPublishingRecoverer` prevents a single malformed poison-pill record from stalling an entire partition forever. On the producer side, `acks=all` + `enable.idempotence=true` prevents broker-retry duplicates and ensures durable writes across in-sync replicas.",
    expectedOutput:
      "Attempt 1..3 failed for orders.created-0@482 -> Publishing failed record to orders.created.DLT-0\nPartition 0 resumed processing offset 483 with zero consumer lag.",
    runLocally: "./mvnw test -Dtest=OrderEventConsumerDltTest",
  },

  "production-troubleshooting": {
    title: "Diagnose Slow Startup & Tune HikariCP Connection Pool Exhaustion",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 12,
    scenario:
      "Checkout startup jumped from 15s to 2m and peak traffic crashes with `HikariPool-1 - Connection is not available, request timed out after 30000ms`. Logs show Hibernate running `ddl-auto: update` schema introspection and a pool sized blindly at `maximum-pool-size: 200` on a 4-vCPU database!",
    language: "yaml",
    starterCode: `spring:
  jpa:
    hibernate:
      ddl-auto: update # BUG: slow lock-prone startup introspection in prod!
    open-in-view: true
  datasource:
    hikari:
      maximum-pool-size: 200 # BUG: thrashes Postgres CPU and locks!
      connection-timeout: 30000
      # Missing: minimum-idle, max-lifetime, leak-detection-threshold
`,
    tasks: [
      "Switch `spring.jpa.hibernate.ddl-auto` to `validate` (let Flyway/Liquibase run migrations) and set `open-in-view: false`.",
      "Right-size HikariCP (`maximum-pool-size: 20` or formula `(core_count * 2) + effective_spindle_count`, `minimum-idle: 10`), lower `connection-timeout` to fail fast (e.g., `3000` ms), and set `max-lifetime` slightly below Postgres/LB idle timeout (e.g., `1500000` ms).",
      "Enable `leak-detection-threshold: 10000` (10s) to catch unclosed connections in logs, and disable JMX overhead (`spring.jmx.enabled: false`).",
    ],
    hints: [
      "Huge connection pools (`200+`) destroy Postgres throughput due to context switching and lock contention — a pool of 10–30 per app pod (kept within DB `max_connections`) almost always runs faster!",
      "Always set `max-lifetime` 30–60 seconds shorter than any firewall/PgBouncer/RDS idle close timeout to prevent stale-socket exceptions. Use `BufferingApplicationStartup` + `/actuator/startup` to pinpoint slow beans.",
    ],
    checks: [
      {
        label: "Replaces ddl-auto: update with validate and disables OSIV",
        forbidPattern: "ddl-auto:\\s*(update|create|create-drop)",
        pattern: "ddl-auto:\\s*validate[\\s\\S]*open-in-view:\\s*false",
      },
      {
        label: "Right-sizes Hikari maximum-pool-size (<= 40) and sets fail-fast connection-timeout",
        pattern: "maximum-pool-size:\\s*(1\\d|2\\d|30|32|40)\\b[\\s\\S]*connection-timeout:\\s*[1-5]000",
      },
      {
        label: "Sets max-lifetime and leak-detection-threshold",
        pattern: "max-lifetime:\\s*\\d+[\\s\\S]*leak-detection-threshold:\\s*\\d+",
      },
      {
        label: "Disables unused JMX overhead for faster startup",
        pattern: "jmx:[\\s\\S]*enabled:\\s*false",
      },
    ],
    solutionCode: `spring:
  jmx:
    enabled: false
  jpa:
    hibernate:
      ddl-auto: validate
    open-in-view: false
    properties:
      hibernate.jdbc.batch_size: 50
  datasource:
    hikari:
      pool-name: CheckoutHikariPool
      maximum-pool-size: 20
      minimum-idle: 10
      connection-timeout: 3000
      idle-timeout: 300000
      max-lifetime: 1500000
      leak-detection-threshold: 10000

# Slow-startup diagnosis note:
# Enable SpringApplication.setApplicationStartup(new BufferingApplicationStartup(2048))
# and inspect POST /actuator/startup to spot slow BeanPostProcessor / reflection scans.`,
    solutionExplanation:
      "`ddl-auto: update` acquires metadata locks and scans every table at startup; `validate` paired with Flyway is fast and deterministic. Right-sizing HikariCP (`~20` connections instead of `200`) eliminates Postgres CPU thrashing while `connection-timeout: 3000` fails fast instead of piling up Tomcat threads for 30s. `leak-detection-threshold` prints the exact caller stack trace whenever a connection stays checked out longer than 10s, exposing hidden remote HTTP calls inside `@Transactional` blocks.",
    expectedOutput:
      "Startup time: 122s -> 11s\nWARN  ProxyLeakTask - Connection leak detection triggered for CheckoutHikariPool (stack trace -> LegacyReportService.java:84)",
    runLocally: "curl -s -X POST http://localhost:8081/actuator/startup | jq '.timeline.events | sort_by(-.duration) | .[0:5]'",
  },

  "api-design-security-deep-dives": {
    title: "Build Idempotent, Ownership-Checked Order API with ETag Optimistic Control",
    mode: "code-challenge",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "A security review uncovered an IDOR bug: any authenticated user can `GET` or `CANCEL` another customer's order just by guessing `/api/v1/orders/{id}`. Retried `POST` requests also double-charge orders because `Idempotency-Key` is ignored, and concurrent updates overwrite each other without `If-Match`/`ETag` checks.",
    language: "java",
    starterCode: `@RestController
@RequestMapping("/api/v1/orders")
public class SecureOrderController {

    private final OrderService orderService;

    public SecureOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<OrderResponse> create(@Valid @RequestBody CreateOrderRequest req) {
        // TODO: accept required Idempotency-Key header & return 201 Created + Location + ETag
        return ResponseEntity.ok(orderService.create(req));
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderResponse> get(@PathVariable UUID id) {
        // BUG: IDOR! Missing @PreAuthorize ownership check & ETag header
        return ResponseEntity.ok(orderService.findById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<OrderResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateOrderRequest req) {
        // TODO: require If-Match header and return 409/412 on stale version
        return ResponseEntity.ok(orderService.update(id, req));
    }
}
`,
    tasks: [
      "Require `@RequestHeader(\"Idempotency-Key\")` on `POST /api/v1/orders`, forward it to `orderService.createIdempotent(...)`, and return `201 Created` with `ETag`.",
      "Protect `GET /api/v1/orders/{id}` and `PUT` with `@PreAuthorize` verifying ownership (`@orderAuth.isOwner(#id, authentication.name)`) or `hasRole('ADMIN')` to eliminate IDOR.",
      "Require `@RequestHeader(\"If-Match\")` on `PUT /{id}` so stale concurrent updates fail safely with `412 Precondition Failed` / `409 Conflict`.",
    ],
    hints: [
      "Never trust a `customerId` inside the JSON request body — derive the caller from Spring Security's `Authentication` (`JWT sub` claim) inside `@PreAuthorize`.",
      "Quote ETag values per HTTP spec (`.eTag(\"\\\"\" + order.version() + \"\\\"\")`) and pass `ifMatch` into the service so mismatches throw `OptimisticLockingFailureException` / `PreconditionFailedException`.",
    ],
    checks: [
      {
        label: "Requires Idempotency-Key header on POST creation",
        pattern: "@RequestHeader\\s*\\([\\s\\S]*Idempotency-Key",
      },
      {
        label: "Enforces ownership check with @PreAuthorize to fix IDOR",
        pattern: "@PreAuthorize\\s*\\([\\s\\S]*(isOwner|authentication\\.name)",
      },
      {
        label: "Returns ETag header and enforces If-Match on PUT",
        pattern: "eTag\\s*\\([\\s\\S]*If-Match|If-Match[\\s\\S]*eTag\\s*\\(",
      },
      {
        label: "Returns 201 Created with Location URI on POST",
        pattern: "ResponseEntity\\.created\\s*\\(",
      },
    ],
    solutionCode: `@RestController
@RequestMapping("/api/v1/orders")
public class SecureOrderController {

    private final OrderService orderService;

    public SecureOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<OrderResponse> create(
            @RequestHeader("Idempotency-Key") @NotBlank String idempotencyKey,
            @Valid @RequestBody CreateOrderRequest req,
            Authentication auth) {
        OrderResponse created = orderService.createIdempotent(auth.getName(), idempotencyKey, req);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(created.id())
                .toUri();
        return ResponseEntity.created(location)
                .eTag("\\"" + created.version() + "\\"")
                .body(created);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or @orderAuth.isOwner(#id, authentication.name)")
    public ResponseEntity<OrderResponse> get(@PathVariable UUID id) {
        OrderResponse order = orderService.findById(id);
        return ResponseEntity.ok()
                .eTag("\\"" + order.version() + "\\"")
                .body(order);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or @orderAuth.isOwner(#id, authentication.name)")
    public ResponseEntity<OrderResponse> update(
            @PathVariable UUID id,
            @RequestHeader("If-Match") @NotBlank String ifMatch,
            @Valid @RequestBody UpdateOrderRequest req) {
        OrderResponse updated = orderService.updateWithVersion(id, ifMatch, req);
        return ResponseEntity.ok()
                .eTag("\\"" + updated.version() + "\\"")
                .body(updated);
    }
}`,
    solutionExplanation:
      "Three production API invariants work together here: (1) `Idempotency-Key` scoped to `auth.getName()` makes mobile/network retries safe from duplicate orders, (2) `@PreAuthorize` ownership checks kill IDOR vulnerabilities at the boundary before any data leaves the service, and (3) `ETag` + `If-Match` gives HTTP clients optimistic concurrency control (`412 Precondition Failed` on stale edits) instead of silent last-write-wins overwrites.",
    expectedOutput:
      "POST /api/v1/orders (repeated Idempotency-Key) -> 201 Created, same order id ord_901\nGET /api/v1/orders/ord_901 (different user) -> 403 Forbidden\nPUT /api/v1/orders/ord_901 (If-Match: \"0\" when version is 1) -> 412 Precondition Failed",
    runLocally: "./mvnw test -Dtest=SecureOrderControllerTest",
  },
};

export const MICROSERVICES_LABS: Record<string, HandsOnLab> = {
  "microservices-fundamentals": {
    title: "Draft a Strangler Fig Migration Plan for Legacy Billing Extraction",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Leadership wants to extract `Billing` from a 12-year-old Java monolith serving 5,000 RPS without downtime. A proposal suggests a 9-month 'big-bang rewrite' with both apps writing directly to the legacy `billing_tables` simultaneously. Reject the risky plan and write a Strangler Fig migration spec.",
    language: "text",
    starterCode: `MIGRATION PLAN: Billing Extraction
Strategy: Big-Bang Rewrite (cutover all 100% traffic on Sunday midnight)
Database: Legacy monolith and new billing-service both write directly to shared_prod_db
Routing: Direct DNS switch
Rollback: Restore DB backup
`,
    tasks: [
      "Replace the big-bang rewrite with **Strangler Fig** routing through an API Gateway / edge proxy one endpoint at a time.",
      "Eliminate dual-app direct writes to the shared DB by introducing an **Anti-Corruption Layer (ACL)** plus CDC/Outbox shadow sync into `billing_db`.",
      "Define phased canary rollout (shadow -> 5% -> 25% -> 100%) with concrete rollback triggers (error rate / p99 latency) and decommission step.",
    ],
    hints: [
      "During Strangler Fig migration, a reverse proxy/gateway routes specific paths (e.g., `/api/v1/invoices/**`) to the new service while leaving everything else on the monolith.",
      "Use shadow/dark reads (comparing outputs) and Debezium CDC to backfill `billing_db` cleanly — never let two independent codebases mutate the same table schema.",
    ],
    checks: [
      {
        label: "Uses Strangler Fig strategy instead of big-bang rewrite",
        forbidPattern: "Strategy:\\s*Big-Bang",
        pattern: "Strangler\\s+Fig",
      },
      {
        label: "Includes API Gateway / proxy incremental path routing",
        pattern: "(API\\s+Gateway|reverse\\s+proxy)[\\s\\S]*/api/v1/",
      },
      {
        label: "Uses Anti-Corruption Layer and CDC/Outbox sync (no shared DB writes)",
        pattern: "(Anti-Corruption\\s+Layer|ACL)[\\s\\S]*(CDC|Debezium|Outbox)",
      },
      {
        label: "Defines canary traffic ramp and rollback trigger",
        pattern: "(canary|shadow)[\\s\\S]*rollback[\\s\\S]*(error|latency|p99)",
      },
    ],
    solutionCode: `MIGRATION PLAN: Billing Extraction (Strangler Fig)
1. Edge Routing:
   - Place API Gateway in front of monolith; initially route 100% traffic to monolith.
   - Migrate slice-by-slice starting with read-only GET /api/v1/invoices/{id}, then writes.
2. Data Isolation & Anti-Corruption Layer (ACL):
   - Provision dedicated billing_db (NO shared writes to legacy monolith tables).
   - Stand up an Anti-Corruption Layer (ACL) translating legacy monolith schema -> clean Billing domain events.
   - Backfill billing_db via Debezium CDC / Outbox replication until lag < 500ms.
3. Canary Rollout & Shadow Validation:
   - Phase 1: Shadow traffic (mirror 10% reads, diff responses, 0 user impact).
   - Phase 2: Canary write ramp 5% -> 25% -> 50% -> 100% by tenant/account hash.
4. Rollback & Decommission:
   - Instant rollback trigger: flip gateway route flag to 0% if 5xx error rate > 0.5% or p99 latency > 400ms for 2m.
   - After 14 clean days at 100%, delete legacy billing code and archive old tables.`,
    solutionExplanation:
      "Strangler Fig eliminates 'big-bang' weekend outage risk by carving out one bounded context behind a gateway proxy while keeping the monolith serving unaffected flows. Putting an Anti-Corruption Layer + CDC sync between old and new models prevents legacy schema quirks from leaking into the new microservice and guarantees instant route-level rollback without corrupting a shared database.",
    expectedOutput:
      "Architecture Review Board: APPROVED\nPhase 1 Shadow Diff Mismatches: 0.00%\nCutover Downtime: 0s",
  },

  "design-principles": {
    title: "Fix 12-Factor Violations in a Cloud-Native Microservice Manifest",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 10,
    scenario:
      "Auto-scaling `invoice-service` from 1 pod to 6 pods broke production: generated PDFs vanished between replicas (written to local disk!), DB passwords sit in plaintext inside Git, logs write to `/var/log/app.log`, and the app crashes if port `8080` isn't hardcoded.",
    language: "yaml",
    starterCode: `service: invoice-service
env:
  DB_PASSWORD: "ProdPassword123!" # VIOLATION III: secret hardcoded in manifest!
  API_KEY: "sk-live-987654"
  PORT: "8080"
storage:
  invoice_dir: "/tmp/invoices" # VIOLATION VI: stateful local disk!
logging:
  destination: "/var/log/invoice.log" # VIOLATION XI: local file logs!
shutdown:
  mode: "immediate" # VIOLATION IX: ignores SIGTERM!
`,
    tasks: [
      "Externalize secrets (`DB_PASSWORD`, `API_KEY`) using `secretKeyRef` / env injection — remove all hardcoded secret values.",
      "Make processes stateless by replacing `/tmp/invoices` with object storage (`s3://...` / GCS bucket) and binding `PORT` dynamically.",
      "Stream structured JSON logs to `stdout` and handle `SIGTERM` gracefully with bounded drain time (`graceful`).",
    ],
    hints: [
      "In 12-Factor apps: Config (III) lives in env/secret refs, Backing Services (IV) are attached URLs/buckets, Processes (VI) are share-nothing stateless, Logs (XI) are unbuffered event streams to `stdout`, and Disposability (IX) means fast start + graceful `SIGTERM` shutdown.",
      "Use Kubernetes-style `valueFrom.secretKeyRef` for credentials and set `destination: stdout` with `format: json`.",
    ],
    checks: [
      {
        label: "Removes hardcoded DB password and API key",
        forbidPattern: "(ProdPassword123!|sk-live-987654)",
      },
      {
        label: "Injects secrets via secretKeyRef or external secret manager",
        pattern: "secretKeyRef|secret_ref|secretsmanager",
      },
      {
        label: "Moves file storage off local /tmp disk to object storage (S3/GCS)",
        forbidPattern: "/tmp/invoices",
        pattern: "(s3://|gs://|object[-_]?store)",
      },
      {
        label: "Logs to stdout as JSON and shuts down gracefully on SIGTERM",
        pattern: "stdout[\\s\\S]*(SIGTERM|graceful)",
      },
    ],
    solutionCode: `service: invoice-service
env:
  - name: PORT
    value: "\${SERVER_PORT:-8080}"
  - name: DB_PASSWORD
    valueFrom:
      secretKeyRef:
        name: invoice-db-credentials
        key: password
  - name: API_KEY
    valueFrom:
      secretKeyRef:
        name: invoice-provider-keys
        key: api-key
storage:
  provider: object-store
  bucket: "s3://acme-prod-invoices"
logging:
  destination: stdout
  format: json
shutdown:
  signal: SIGTERM
  mode: graceful
  grace_period_seconds: 30`,
    solutionExplanation:
      "Removing local disk state, file-based logging, and hardcoded credentials makes every `invoice-service` pod ephemeral, horizontally scalable, and safe to restart at any moment during autoscaling or node drains. Object storage (`S3`/GCS) shares artifacts across all replicas, `stdout` JSON lets Fluent Bit/Vector ship logs uniformly, and graceful `SIGTERM` handling satisfies 12-Factor Factor IX Disposability.",
    expectedOutput:
      "Scaled invoice-service: 1 -> 6 replicas\nAll 6 pods serving invoices from s3://acme-prod-invoices\nLog collector ingesting JSON events from stdout with 0 lost lines.",
  },

  "service-communication": {
    title: "Decouple Sync REST Chain & Define Contract Testing Spec",
    mode: "architecture-drill",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "`POST /orders` synchronously chains `Orders -> Inventory -> Payment -> Notification -> Analytics`. When `Analytics` goes down, customers cannot buy products! Redesign the communication matrix, timeouts, and consumer-driven contract check.",
    language: "text",
    starterCode: `CHECKOUT FLOW (CURRENT - FRAGILE!)
POST /orders ->
  1. sync REST -> Inventory (unbounded wait)
  2. sync REST -> Payment (unbounded wait)
  3. sync REST -> Notification (blocks checkout!)
  4. sync REST -> Analytics (blocks checkout!)
Contract Testing: None (teams discover breaking JSON renames in prod)
`,
    tasks: [
      "Keep ONLY hard-consistency user-facing checks synchronous (`gRPC` or `REST` with strict deadlines/timeouts) and move `Notification` + `Analytics` to async `Kafka` events.",
      "Specify event schema versioning / backward compatibility (`Schema Registry` / `BACKWARD`) and a Dead Letter Topic (`.DLT`).",
      "Define a consumer-driven contract test (`Pact` or `OpenAPI` + `AsyncAPI` schema validation) in CI so breaking field renames fail before merge.",
    ],
    hints: [
      "Ask: 'Does the user need this result RIGHT NOW before seeing HTTP 201/202?' Inventory reservation and payment auth = yes (sync with tight timeout, or Saga); emails & analytics = no (async Kafka event).",
      "In Pact consumer-driven contract testing, the consumer publishes expected request/response examples to the Pact Broker, and the provider verifies them automatically on every PR.",
    ],
    checks: [
      {
        label: "Uses bounded sync protocol (gRPC/REST with timeout) only for critical path",
        pattern: "(gRPC|REST)[\\s\\S]*(timeout|deadline)",
      },
      {
        label: "Moves Notification and Analytics to asynchronous Kafka topic + DLQ/DLT",
        pattern: "Kafka[\\s\\S]*(Notification|Analytics)[\\s\\S]*(DLT|DLQ|dead[-\\s]?letter)",
      },
      {
        label: "Includes contract testing via Pact or OpenAPI/AsyncAPI schema check",
        pattern: "(Pact|OpenAPI|AsyncAPI)[\\s\\S]*(contract|CI|verify)",
      },
      {
        label: "Requires backward-compatible schema evolution",
        pattern: "(BACKWARD|Schema\\s+Registry)",
      },
    ],
    solutionCode: `CHECKOUT FLOW (REDESIGNED)
Critical Sync Path (bounded gRPC/REST with deadlines):
  1. Orders -> Inventory (gRPC reserveStock, deadline=300ms, retry=1 on transient)
  2. Orders -> Payment (REST POST /charges + Idempotency-Key, timeout=2000ms)
     -> Persist order + outbox event in single DB transaction, return HTTP 201.

Async Event-Driven Path (Kafka topic: orders.events.v1):
  3. Notification consumer (group: email-notify) sends receipt asynchronously.
  4. Analytics consumer (group: warehouse-sink) updates BI asynchronously.
  - Failure handling: 3 retries -> Dead Letter Topic (orders.events.v1.DLT) + alert.
  - Schema Registry compatibility: BACKWARD (add optional fields only; never rename/remove).

Contract Verification in CI:
  - Sync HTTP/gRPC: Pact consumer-driven contracts + buf breaking / OpenAPI diff gate.
  - Async Kafka: AsyncAPI JSON/Avro schema check verified in provider CI before deploy.`,
    solutionExplanation:
      "Separating hard-consistency steps from side effects immediately boosts availability: `Analytics` or `SMTP` outages can never block revenue-generating checkouts. Using strict deadlines prevents cascading thread exhaustion, while Pact + Schema Registry `BACKWARD` compatibility gates catch breaking payload changes in CI before services ever deploy to production.",
    expectedOutput:
      "Chaos test: Analytics service 100% down -> Checkout success rate: 100.0%, p99: 185ms (events safely queued in Kafka).",
  },

  "grpc-pod-patterns": {
    title: "Fix Breaking Protobuf Evolution, Add Server Streaming & Deadlines",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "A PR deleted field `legacy_discount = 3` and reused tag `3` for `promo_code`, corrupting deserialized messages across old pods! Also clients call `GetOrderStatus` without deadlines and poll every 500ms instead of using server streaming.",
    language: "text",
    starterCode: `syntax = "proto3";
package orders.v1;

message Order {
  string order_id = 1;
  int64 total_cents = 2;
  // BUG: tag 3 was legacy_discount (double)! Reusing it corrupts wire data!
  string promo_code = 3;
}

service OrderService {
  rpc GetOrderStatus (OrderStatusRequest) returns (OrderStatusResponse);
  // TODO: add server-streaming RPC WatchOrderStatus
}
`,
    tasks: [
      "Reserve BOTH the removed tag number (`reserved 3;`) AND field name (`reserved \"legacy_discount\";`), then move `promo_code` to an unused tag (e.g., `= 4`).",
      "Add a server-streaming RPC `rpc WatchOrderStatus (OrderStatusRequest) returns (stream OrderStatusResponse);` to eliminate 500ms polling.",
      "Document client deadline enforcement (`withDeadlineAfter(...)`) and trace propagation metadata (`traceparent`).",
    ],
    hints: [
      "Protobuf sends integer field tags on the wire, NOT field names. Reusing tag `3` with a `string` while old pods decode tag `3` as `double` causes silent wire corruption!",
      "Include `reserved 3;` and `reserved \"legacy_discount\";` in `message Order`, and mark streaming response with the `stream` keyword.",
    ],
    checks: [
      {
        label: "Reserves deleted tag number 3 and field name legacy_discount",
        pattern: "reserved\\s+3;[\\s\\S]*reserved\\s+\"legacy_discount\";|reserved\\s+\"legacy_discount\";[\\s\\S]*reserved\\s+3;",
      },
      {
        label: "Assigns promo_code to a fresh tag >= 4",
        pattern: "string\\s+promo_code\\s*=\\s*[4-9]\\d*;",
      },
      {
        label: "Defines server-streaming RPC using stream keyword",
        pattern: "rpc\\s+WatchOrderStatus[\\s\\S]*returns\\s*\\(\\s*stream\\s+OrderStatusResponse\\s*\\)",
      },
      {
        label: "Enforces gRPC client deadline",
        pattern: "withDeadlineAfter|deadline",
      },
    ],
    solutionCode: `syntax = "proto3";
package orders.v1;

message Order {
  reserved 3;
  reserved "legacy_discount";

  string order_id = 1;
  int64 total_cents = 2;
  string promo_code = 4;
}

message OrderStatusRequest {
  string order_id = 1;
}

message OrderStatusResponse {
  string order_id = 1;
  string status = 2;
  int64 updated_at_epoch_ms = 3;
}

service OrderService {
  rpc GetOrderStatus (OrderStatusRequest) returns (OrderStatusResponse);
  rpc WatchOrderStatus (OrderStatusRequest) returns (stream OrderStatusResponse);
}

// Client call policy (Java gRPC stub):
// stub.withDeadlineAfter(500, TimeUnit.MILLISECONDS).getOrderStatus(req);
// Always propagate W3C traceparent metadata header across hops.`,
    solutionExplanation:
      "Because Protobuf identifies fields on the wire purely by numeric tag, deleting and reusing tag `3` breaks forward/backward compatibility during rolling deploys. `reserved` turns accidental reuse into a compile-time error in `protoc` and `buf breaking`. Server-side streaming cuts polling load over a single multiplexed HTTP/2 connection, while mandatory `withDeadlineAfter` prevents unbounded waiting when downstream pods hang.",
    expectedOutput:
      "buf breaking --against '.git#branch=main' -> PASS (0 breaking changes)\nWatchOrderStatus streamed 4 status updates over 1 HTTP/2 connection.",
    runLocally: "buf lint && buf breaking --against '.git#branch=main'",
  },

  "discovery-routing": {
    title: "Configure API Gateway Token-Bucket Rate Limiting, Versioning & Routing",
    mode: "code-challenge",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "A single aggressive tenant bot is sending 4,000 req/s through the edge gateway, starving all other customers on `catalog-service`. Configure Redis-backed token-bucket rate limiting keyed per client/API key, path versioning (`/api/v2/catalog/**`), and response timeouts.",
    language: "yaml",
    starterCode: `spring:
  cloud:
    gateway:
      routes:
        - id: catalog-v2
          uri: lb://catalog-service
          predicates:
            - Path=/api/v2/catalog/**
          filters:
            # TODO: add StripPrefix/RewritePath + Redis RequestRateLimiter
`,
    tasks: [
      "Add a `RequestRateLimiter` filter configured with `replenishRate`, `burstCapacity`, `requestedTokens`, and a per-client `key-resolver` bean expression (e.g., API key / user ID / IP fallback).",
      "Add `StripPrefix=2` (or `RewritePath`) and gateway `httpclient` `connect-timeout` + `response-timeout`.",
      "Configure explicit CORS allowlist (`allowedOrigins`) — never wildcard `*` with credentials.",
    ],
    hints: [
      "In Spring Cloud Gateway, `replenishRate` is steady-state tokens added per second, and `burstCapacity` is the max bucket size allowed during sudden spikes.",
      "Bind the `KeyResolver` bean with SpEL `key-resolver: \"#{@tenantKeyResolver}\"` so one noisy tenant gets `429 Too Many Requests` without affecting other tenants.",
    ],
    checks: [
      {
        label: "Configures RequestRateLimiter with replenishRate and burstCapacity",
        pattern: "RequestRateLimiter[\\s\\S]*replenishRate:\\s*\\d+[\\s\\S]*burstCapacity:\\s*\\d+",
      },
      {
        label: "Keys rate limits per tenant/user/IP via key-resolver",
        pattern: "key-resolver:\\s*[\"']#\\{@\\w+\\}[\"']",
      },
      {
        label: "Rewrites or strips version prefix cleanly",
        pattern: "(StripPrefix[=:]\\s*\\d+|RewritePath=)",
      },
      {
        label: "Sets bounded gateway timeouts (no wildcard CORS)",
        pattern: "response-timeout:\\s*\\d+(ms|s)",
        forbidPattern: "allowedOrigins:\\s*[\"']?\\*[\"']?",
      },
    ],
    solutionCode: `spring:
  cloud:
    gateway:
      httpclient:
        connect-timeout: 1000
        response-timeout: 2s
      globalcors:
        cors-configurations:
          '[/**]':
            allowedOrigins:
              - "https://app.acme.com"
            allowedMethods: [GET, POST, PUT, DELETE]
      routes:
        - id: catalog-v2
          uri: lb://catalog-service
          predicates:
            - Path=/api/v2/catalog/**
          filters:
            - StripPrefix=2
            - name: RequestRateLimiter
              args:
                redis-rate-limiter.replenishRate: 20
                redis-rate-limiter.burstCapacity: 40
                redis-rate-limiter.requestedTokens: 1
                key-resolver: "#{@tenantKeyResolver}"`,
    solutionExplanation:
      "Redis-backed token-bucket rate limiting executes atomically via a Lua script across all gateway pods, giving accurate cluster-wide limits rather than per-pod guesswork. Keying by tenant/API key isolates noisy neighbors with `429 Too Many Requests` + `X-RateLimit-Remaining` headers, while keeping healthy tenants below latency SLOs.",
    expectedOutput:
      "Tenant A (4,000 req/s) -> 40 accepted, 3,960 rejected with HTTP 429\nTenant B (5 req/s) -> 100% HTTP 200 OK (p99=18ms)",
    runLocally: "./mvnw test -Dtest=GatewayRateLimiterIT",
  },

  "resilience-patterns": {
    title: "Tune Resilience4j Circuit Breaker & Kill a Retry Storm",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 12,
    scenario:
      "During a brief Stripe outage, retry traffic multiplied 5x (`maxAttempts: 5`, zero backoff!) and tripped downstream gateways for 20 minutes even after Stripe recovered. Meanwhile the circuit breaker stayed `CLOSED` because 4xx validation errors and slow 8s calls weren't classified properly.",
    language: "yaml",
    starterCode: `resilience4j:
  circuitbreaker:
    instances:
      stripe:
        slidingWindowSize: 100
        # BUG: no slow-call threshold, no waitDurationInOpenState, no ignoreExceptions!
  retry:
    instances:
      stripe:
        maxAttempts: 5 # BUG: retry storm with no backoff or jitter!
        waitDuration: 10ms
`,
    tasks: [
      "Tune Circuit Breaker `stripe` with `slidingWindowType: COUNT_BASED` (or `TIME_BASED`), `failureRateThreshold`, `slowCallDurationThreshold`, `slowCallRateThreshold`, `waitDurationInOpenState`, and `permittedNumberOfCallsInHalfOpenState`.",
      "Ignore client `4xx` errors (`ignoreExceptions`) so bad card numbers never open the circuit breaker for healthy shoppers.",
      "Stop the retry storm: lower `maxAttempts` (2–3), set `enableExponentialBackoff: true`, `exponentialBackoffMultiplier`, and `enableRandomizedWait: true` (jitter!).",
    ],
    hints: [
      "Without jitter (`enableRandomizedWait: true`), 1,000 pods that fail at the same second will retry at the exact same millisecond — causing thundering-herd recovery crashes.",
      "Configure `slowCallDurationThreshold: 2s` and `slowCallRateThreshold: 50` so latency brownouts trip the breaker just like outright 5xx errors.",
    ],
    checks: [
      {
        label: "Sets failureRateThreshold, slowCallDurationThreshold & waitDurationInOpenState",
        pattern: "failureRateThreshold:\\s*\\d+[\\s\\S]*slowCallDurationThreshold:\\s*\\d+[ms|s][\\s\\S]*waitDurationInOpenState:\\s*\\d+(s|ms)",
      },
      {
        label: "Configures half-open probe calls and ignores 4xx/validation exceptions",
        pattern: "permittedNumberOfCallsInHalfOpenState:\\s*\\d+[\\s\\S]*ignoreExceptions",
      },
      {
        label: "Reduces maxAttempts (<= 3) and adds exponential backoff + jitter",
        pattern: "maxAttempts:\\s*[23]\\b[\\s\\S]*enableExponentialBackoff:\\s*true[\\s\\S]*enableRandomizedWait:\\s*true",
      },
      {
        label: "Eliminates aggressive 5-attempt retry storm",
        forbidPattern: "maxAttempts:\\s*[5-9]",
      },
    ],
    solutionCode: `resilience4j:
  circuitbreaker:
    instances:
      stripe:
        registerHealthIndicator: true
        slidingWindowType: COUNT_BASED
        slidingWindowSize: 50
        minimumNumberOfCalls: 20
        failureRateThreshold: 50
        slowCallDurationThreshold: 2s
        slowCallRateThreshold: 60
        waitDurationInOpenState: 30s
        permittedNumberOfCallsInHalfOpenState: 5
        ignoreExceptions:
          - java.lang.IllegalArgumentException
          - org.springframework.web.client.HttpClientErrorException$BadRequest
  retry:
    instances:
      stripe:
        maxAttempts: 2
        waitDuration: 300ms
        enableExponentialBackoff: true
        exponentialBackoffMultiplier: 2
        enableRandomizedWait: true
        randomizedWaitFactor: 0.5
        retryExceptions:
          - java.io.IOException
          - java.util.concurrent.TimeoutException`,
    solutionExplanation:
      "Circuit breakers protect against BOTH hard failures and slow-call brownouts (`slowCallDurationThreshold`), preventing Tomcat worker exhaustion before timeouts even fire. Adding `ignoreExceptions` avoids falsely tripping the breaker on user mistakes (4xx). Cutting retries to `maxAttempts: 2` with exponential backoff + jitter eliminates synchronized retry amplification storms while preserving recovery for transient network blips.",
    expectedOutput:
      "Stripe outage detected -> CLOSED -> OPEN (after 20 calls, 55% slow/failed)\nAfter 30s -> HALF_OPEN (5 probe calls succeeded) -> CLOSED\nPeak retry multiplier dropped from 5.0x to 1.2x.",
    runLocally: "./mvnw test -Dtest=StripeCircuitBreakerConfigTest",
  },

  "failure-handling": {
    title: "Implement Atomic Redis Idempotency-Key Filter for Double-Charge Protection",
    mode: "code-challenge",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "When a mobile client times out waiting for `POST /api/v1/payments`, it auto-retries with the same `Idempotency-Key`. Because the check-then-set logic uses `GET` followed by `SET` without atomicity, two concurrent retries slip through simultaneously and charge the card twice!",
    language: "java",
    starterCode: `@Component
public class IdempotencyInterceptor implements HandlerInterceptor {

    private final StringRedisTemplate redis;

    public IdempotencyInterceptor(StringRedisTemplate redis) {
        this.redis = redis;
    }

    @Override
    public boolean preHandle(HttpServletRequest req, HttpServletResponse res, Object handler) {
        String key = req.getHeader("Idempotency-Key");
        // BUG: non-atomic GET then SET race condition!
        if (redis.opsForValue().get("idem:" + key) != null) {
            res.setStatus(409);
            return false;
        }
        redis.opsForValue().set("idem:" + key, "IN_PROGRESS"); // BUG: no TTL!
        return true;
    }
}
`,
    tasks: [
      "Replace the racy `GET` + `SET` with a single atomic `setIfAbsent(redisKey, \"IN_PROGRESS\", Duration.ofHours(24))` (`SET key val NX EX`).",
      "Differentiate outcomes when `setIfAbsent` returns `false`: if value is `IN_PROGRESS` return `409 Conflict`, otherwise replay the stored JSON response with `200 OK` (and `X-Idempotent-Replay: true`).",
      "Provide a completion helper saving the serialized response with TTL and delete the lock key if an unhandled exception aborts before committing payment.",
    ],
    hints: [
      "In Spring Data Redis, `redis.opsForValue().setIfAbsent(key, value, ttl)` compiles to Redis atomic `SET key value NX PX <ms>` — exactly one concurrent caller wins.",
      "Always namespace the key with tenant/user or endpoint (`\"idem:\" + req.getMethod() + \":\" + req.getRequestURI() + \":\" + key`) and enforce a 24h TTL so Redis memory stays bounded.",
    ],
    checks: [
      {
        label: "Uses atomic setIfAbsent with explicit TTL (SET NX EX)",
        pattern: "(Duration\\.of[\\s\\S]*setIfAbsent\\s*\\(|setIfAbsent\\s*\\([\\s\\S]*Duration\\.of)",
      },
      {
        label: "Returns 409 Conflict for in-flight duplicate request",
        pattern: "IN_PROGRESS[\\s\\S]*(409|SC_CONFLICT|CONFLICT)",
      },
      {
        label: "Replays cached response with X-Idempotent-Replay header",
        pattern: "X-Idempotent-Replay",
      },
      {
        label: "Releases key on failure to avoid permanent lockout",
        pattern: "redis\\.delete\\s*\\(",
      },
    ],
    solutionCode: `@Component
public class IdempotencyInterceptor implements HandlerInterceptor {

    private static final Duration TTL = Duration.ofHours(24);
    private static final String IN_PROGRESS = "IN_PROGRESS";
    private final StringRedisTemplate redis;

    public IdempotencyInterceptor(StringRedisTemplate redis) {
        this.redis = redis;
    }

    @Override
    public boolean preHandle(HttpServletRequest req, HttpServletResponse res, Object handler)
            throws IOException {
        if (!"POST".equalsIgnoreCase(req.getMethod())) {
            return true;
        }
        String rawKey = req.getHeader("Idempotency-Key");
        if (rawKey == null || rawKey.isBlank()) {
            res.sendError(HttpServletResponse.SC_BAD_REQUEST, "Missing Idempotency-Key");
            return false;
        }
        String redisKey = "idem:" + req.getRequestURI() + ":" + rawKey.trim();
        Boolean acquired = redis.opsForValue().setIfAbsent(redisKey, IN_PROGRESS, TTL);
        if (Boolean.TRUE.equals(acquired)) {
            req.setAttribute("idempotencyRedisKey", redisKey);
            return true;
        }
        String existing = redis.opsForValue().get(redisKey);
        if (IN_PROGRESS.equals(existing)) {
            res.setStatus(HttpServletResponse.SC_CONFLICT);
            return false;
        }
        if (existing != null) {
            res.setStatus(HttpServletResponse.SC_OK);
            res.setHeader("X-Idempotent-Replay", "true");
            res.setContentType("application/json");
            res.getWriter().write(existing);
            return false;
        }
        res.setStatus(HttpServletResponse.SC_CONFLICT);
        return false;
    }

    public void recordSuccess(String redisKey, String responseJson) {
        redis.opsForValue().set(redisKey, responseJson, TTL);
    }

    public void releaseOnFailure(String redisKey) {
        redis.delete(redisKey);
    }
}`,
    solutionExplanation:
      "Redis executes `SET key value NX EX` atomically on a single thread, eliminating the TOCTOU race between parallel retries. In-flight duplicates receive `409 Conflict` while completed retries replay the exact stored response (`X-Idempotent-Replay: true`). Always combine HTTP idempotency with a DB `UNIQUE` constraint on `(account_id, idempotency_key)` in case Redis fails over mid-request, and pair with Bulkheads so slow payment providers cannot starve unrelated endpoints.",
    expectedOutput:
      "Concurrent Request #1 -> acquired lock, charged card once -> 201 Created\nConcurrent Request #2 (same key, in-flight) -> 409 Conflict\nRetry Request #3 (after completion) -> 200 OK, X-Idempotent-Replay: true",
    runLocally: "./mvnw test -Dtest=IdempotencyInterceptorIT",
  },

  "resilience-scenarios": {
    title: "Author a Safe Chaos Mesh Latency Fault-Injection Game Day Spec",
    mode: "cli-lab",
    difficulty: "Advanced",
    estimatedMins: 12,
    scenario:
      "Before Black Friday, you must verify that `checkout-service` degrades gracefully when `pricing-service` experiences 800ms latency spikes with jitter. Write a scoped Chaos Mesh `NetworkChaos` YAML targeting ONLY staging/canary pods with explicit steady-state hypothesis and abort conditions.",
    language: "yaml",
    starterCode: `apiVersion: chaos-mesh.org/v1alpha1
kind: NetworkChaos
metadata:
  name: pricing-latency-test
  namespace: default # BUG: too broad, no blast-radius scoping or abort criteria!
spec:
  action: delay
  mode: all # BUG: hits 100% of pods!
  selector: {}
`,
    tasks: [
      "Scope the blast radius strictly to `namespace: staging` (or canary label `track: canary`) and `mode: fixed-percent` (e.g., `25%` or `one`), never `all` production pods.",
      "Configure realistic `delay` parameters (`latency: 800ms`, `jitter: 150ms`, `correlation: \"50\"`) and a bounded `duration: 3m`.",
      "Add documented steady-state hypothesis & automated abort threshold (e.g., abort immediately if checkout 5xx > 1% or p99 > 2s).",
    ],
    hints: [
      "Good chaos engineering always follows 4 steps: (1) define steady state (SLO), (2) minimize blast radius (`mode: fixed-percent` / `one` + label selector), (3) run time-boxed experiment (`duration`), (4) verify automated abort/rollback.",
      "Never apply `selector: {}` or `mode: all` in a shared cluster — match `app: pricing-service` and `track: canary`.",
    ],
    checks: [
      {
        label: "Scopes blast radius away from empty selector and mode: all",
        forbidPattern: "(selector:\\s*\\{\\}|mode:\\s*all)",
      },
      {
        label: "Targets specific service labels in bounded namespace",
        pattern: "labelSelectors:[\\s\\S]*app:\\s*pricing-service",
      },
      {
        label: "Configures latency delay, jitter, and bounded duration",
        pattern: "latency:\\s*[\"']?\\d+ms[\"']?[\\s\\S]*jitter:\\s*[\"']?\\d+ms[\"']?[\\s\\S]*duration:\\s*[\"']?\\d+[ms][\"']?",
      },
      {
        label: "Documents steady-state hypothesis and abort threshold",
        pattern: "steady[-\\s]?state[\\s\\S]*abort[\\s\\S]*(error|5xx|p99)",
      },
    ],
    solutionCode: `# Game Day Hypothesis & Abort Criteria:
# Steady-State: checkout success rate >= 99.9%, p99 <= 400ms (fallback engaged).
# Abort Trigger: stop experiment immediately if checkout 5xx > 1.0% or p99 > 2000ms for 30s.

apiVersion: chaos-mesh.org/v1alpha1
kind: NetworkChaos
metadata:
  name: pricing-canary-latency-drill
  namespace: staging
spec:
  action: delay
  mode: fixed-percent
  value: "25"
  selector:
    namespaces:
      - staging
    labelSelectors:
      app: pricing-service
      track: canary
  delay:
    latency: "800ms"
    jitter: "150ms"
    correlation: "50"
  duration: "3m"`,
    solutionExplanation:
      "Chaos experiments validate that Resilience4j timeouts, circuit breakers, and fallbacks actually work under real kernel-level network latency (unlike optimistic unit mocks). Bounding `namespace`, `labelSelectors`, `fixed-percent`, and `duration` keeps blast radius tiny, while written steady-state metrics + abort thresholds give on-call engineers an objective stop condition.",
    expectedOutput:
      "networkchaos.chaos-mesh.org/pricing-canary-latency-drill created\nDuring 3m fault window: circuit breaker opened on 1 canary, checkout 5xx stayed 0.08%, auto-reverted cleanly.",
    runLocally: "kubectl apply -f pricing-chaos.yaml && kubectl get networkchaos -n staging -w",
  },

  "database-patterns": {
    title: "Refactor Shared-Database Join into Database-per-Service Schema",
    mode: "sql-query",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "`orders` currently enforces a hard PostgreSQL `FOREIGN KEY` to `customers.id` inside a shared database, coupling deployments and preventing `order-service` and `customer-service` from scaling independently. Refactor `order_db` to own its data cleanly with immutable snapshots.",
    language: "sql",
    starterCode: `-- ANTI-PATTERN: cross-service foreign key + direct JOIN across bounded contexts!
CREATE TABLE orders (
    id UUID PRIMARY KEY,
    customer_id UUID NOT NULL REFERENCES customers(id),
    total_cents BIGINT NOT NULL,
    status VARCHAR(32) NOT NULL
);

SELECT o.id, o.total_cents, c.email, c.shipping_city
FROM orders o
JOIN customers c ON o.customer_id = c.id
WHERE o.status = 'PAID';
`,
    tasks: [
      "Remove the cross-service `REFERENCES customers(id)` foreign key so `order_db` can live on its own Postgres instance.",
      "Denormalize immutable order-time read snapshot columns (`customer_email_snapshot`, `shipping_city_snapshot`) into `orders` to eliminate cross-service SQL joins.",
      "Add a composite index on `(status, created_at DESC)` and rewrite the `SELECT` query without joining `customers` or using `SELECT *`.",
    ],
    hints: [
      "Keeping `customer_id UUID NOT NULL` as a logical reference preserves traceability, while snapshotting email/shipping city at purchase time is actually MORE correct for invoices (later address edits shouldn't mutate past receipts!).",
      "For live cross-service dashboards that span many domains, use an event-fed read model (CQRS) or API Composition at the BFF — never a cross-DB SQL join.",
    ],
    checks: [
      {
        label: "Removes cross-service FOREIGN KEY constraint to customers",
        forbidPattern: "REFERENCES\\s+customers\\s*\\(",
      },
      {
        label: "Adds snapshot columns to preserve order-time customer attributes",
        pattern: "customer_email_snapshot[\\s\\S]*shipping_city_snapshot",
      },
      {
        label: "Creates composite index for the status lookup query",
        pattern: "CREATE\\s+INDEX[\\s\\S]*ON\\s+orders\\s*\\(\\s*status\\s*,\\s*created_at",
      },
      {
        label: "Selects explicit columns from orders without joining customers",
        pattern: "SELECT\\s+id,\\s*total_cents,\\s*customer_email_snapshot",
        forbidPattern: "(JOIN\\s+customers|SELECT\\s+\\*)",
      },
    ],
    solutionCode: `-- Owned exclusively by order-service (order_db)
CREATE TABLE orders (
    id UUID PRIMARY KEY,
    customer_id UUID NOT NULL, -- logical ID reference only (no cross-service FK)
    customer_email_snapshot TEXT NOT NULL,
    shipping_city_snapshot TEXT NOT NULL,
    total_cents BIGINT NOT NULL CHECK (total_cents >= 0),
    status VARCHAR(32) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_status_created
    ON orders (status, created_at DESC);

-- Self-contained query with zero cross-service DB coupling
SELECT id, total_cents, customer_email_snapshot, shipping_city_snapshot
FROM orders
WHERE status = 'PAID'
ORDER BY created_at DESC
LIMIT 50;`,
    solutionExplanation:
      "Removing the cross-service FK breaks deployment and scaling coupling between `order-service` and `customer-service`. Storing `customer_email_snapshot` and `shipping_city_snapshot` solves both read latency (zero synchronous RPC fans) and domain correctness (historical invoices must reflect where an order actually shipped). Add a CQRS read replica fed by Kafka if complex cross-domain analytics are later needed.",
    expectedOutput:
      "CREATE TABLE\nCREATE INDEX\nIndex Scan using idx_orders_status_created on orders (cost=0.42..18.50 rows=50 width=64)",
    runLocally: "psql \"$ORDER_DB_URL\" -f order_schema.sql",
  },

  "sagas-consistency": {
    title: "Build Transactional Outbox Relay & Idempotent Saga Compensation SQL",
    mode: "sql-query",
    difficulty: "Advanced",
    estimatedMins: 18,
    scenario:
      "Publishing `OrderCreated` directly to Kafka after `COMMIT` caused lost events whenever the pod crashed between DB commit and Kafka ack (the classic dual-write bug). Build the PostgreSQL Transactional Outbox schema, atomic write, `FOR UPDATE SKIP LOCKED` relay poll, and Saga compensation update.",
    language: "sql",
    starterCode: `-- TODO 1: Create outbox_events table + partial index on unpublished rows

-- TODO 2: Insert order + outbox event atomically inside ONE transaction (BEGIN..COMMIT)

-- TODO 3: Relay worker query so multiple workers never double-claim pending rows

-- TODO 4: Saga compensation update when PAYMENT_FAILED arrives (mark CANCELLED + emit refund/release outbox event)
`,
    tasks: [
      "Create `outbox_events` (`id`, `aggregate_type`, `aggregate_id`, `event_type`, `payload JSONB`, `published_at`, `created_at`) plus a partial index `WHERE published_at IS NULL`.",
      "Insert both the `orders` row and `outbox_events` row inside a single `BEGIN; ... COMMIT;` transaction.",
      "Write a safe multi-worker relay `SELECT` with `FOR UPDATE SKIP LOCKED` AND an idempotent Saga compensation `UPDATE` setting `status = 'CANCELLED'` guarded by `WHERE status = 'PENDING_PAYMENT'`.",
    ],
    hints: [
      "A partial index `ON outbox_events (created_at) WHERE published_at IS NULL` stays tiny (only unpublished rows) even after millions of historical events accumulate.",
      "`FOR UPDATE SKIP LOCKED` lets 5 parallel relay pods claim disjoint batches without blocking each other. Guard Saga compensation with `AND status = 'PENDING_PAYMENT'` so duplicate failure events are safe no-ops!",
    ],
    checks: [
      {
        label: "Creates outbox_events with JSONB payload and partial index",
        pattern: "CREATE\\s+TABLE\\s+outbox_events[\\s\\S]*JSONB[\\s\\S]*WHERE\\s+published_at\\s+IS\\s+NULL",
      },
      {
        label: "Writes order and outbox event atomically inside BEGIN..COMMIT",
        pattern: "BEGIN;[\\s\\S]*INSERT\\s+INTO\\s+orders[\\s\\S]*INSERT\\s+INTO\\s+outbox_events[\\s\\S]*COMMIT;",
      },
      {
        label: "Polls unpublished events safely with FOR UPDATE SKIP LOCKED",
        pattern: "FOR\\s+UPDATE\\s+SKIP\\s+LOCKED",
      },
      {
        label: "Performs idempotent Saga compensation update on PAYMENT_FAILED",
        pattern: "UPDATE\\s+orders[\\s\\S]*CANCELLED[\\s\\S]*WHERE[\\s\\S]*status\\s*=\\s*'PENDING_PAYMENT'",
      },
    ],
    solutionCode: `-- 1. Outbox schema + compact partial index for fast relay scans
CREATE TABLE outbox_events (
    id UUID PRIMARY KEY,
    aggregate_type VARCHAR(64) NOT NULL,
    aggregate_id UUID NOT NULL,
    event_type VARCHAR(64) NOT NULL,
    payload JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    published_at TIMESTAMPTZ
);

CREATE INDEX idx_outbox_unpublished
    ON outbox_events (created_at)
    WHERE published_at IS NULL;

-- 2. Atomic DB write (eliminates DB-vs-Kafka dual-write bug)
BEGIN;
INSERT INTO orders (id, customer_id, status, total_cents)
VALUES ('a1b2c3d4-0000-0000-0000-000000000001', 'c9999999-0000-0000-0000-000000000001', 'PENDING_PAYMENT', 4999);

INSERT INTO outbox_events (id, aggregate_type, aggregate_id, event_type, payload)
VALUES (
    'e1b2c3d4-0000-0000-0000-000000000001',
    'ORDER',
    'a1b2c3d4-0000-0000-0000-000000000001',
    'ORDER_CREATED',
    '{"orderId":"a1b2c3d4-0000-0000-0000-000000000001","totalCents":4999}'::jsonb
);
COMMIT;

-- 3. Multi-worker outbox relay claim (Debezium CDC is an even lower-latency alternative)
SELECT id, aggregate_id, event_type, payload
FROM outbox_events
WHERE published_at IS NULL
ORDER BY created_at
LIMIT 100
FOR UPDATE SKIP LOCKED;

-- 4. Idempotent Saga compensation on PAYMENT_FAILED (release reserved inventory!)
BEGIN;
UPDATE orders
SET status = 'CANCELLED'
WHERE id = 'a1b2c3d4-0000-0000-0000-000000000001'
  AND status = 'PENDING_PAYMENT';

INSERT INTO outbox_events (id, aggregate_type, aggregate_id, event_type, payload)
VALUES (
    'e2b2c3d4-0000-0000-0000-000000000002',
    'ORDER',
    'a1b2c3d4-0000-0000-0000-000000000001',
    'INVENTORY_RELEASE_REQUESTED',
    '{"orderId":"a1b2c3d4-0000-0000-0000-000000000001","reason":"PAYMENT_FAILED"}'::jsonb
);
COMMIT;`,
    solutionExplanation:
      "Writing both domain state and the outbox event in a single ACID transaction makes event loss impossible — either both commit or both roll back. `FOR UPDATE SKIP LOCKED` lets multiple relay workers publish concurrently without blocking (and pairs with idempotent consumers because delivery is at-least-once). Guarding Saga compensation (`WHERE status = 'PENDING_PAYMENT'`) ensures duplicate `PAYMENT_FAILED` messages never trigger double refunds or double inventory releases.",
    expectedOutput:
      "COMMIT (orders + ORDER_CREATED persisted atomically)\nRelay claimed 1 unpublished row without lock contention\nCompensation UPDATE 1 -> status=CANCELLED + INVENTORY_RELEASE_REQUESTED queued",
    runLocally: "psql \"$ORDER_DB_URL\" -f outbox_saga.sql",
  },

  "event-patterns": {
    title: "Fix Kafka Ordering, Rebalance Storms & Consumer Deduplication",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "`ORDER_CANCELLED` occasionally executes BEFORE `ORDER_CREATED`, consumer restarts freeze the whole group for 45s in stop-the-world rebalances, and redelivered events send duplicate shipment emails. Fix producer keying, consumer assignor config, and consumer idempotency.",
    language: "java",
    starterCode: `public class OrderEventPipeline {

    public void publish(KafkaTemplate<String, OrderEvent> kafka, OrderEvent event) {
        // BUG 1: null key round-robins across partitions -> breaks per-order ordering!
        kafka.send("orders.lifecycle", null, event);
    }

    public Properties consumerProps() {
        Properties p = new Properties();
        // BUG 2: default eager RangeAssignor causes stop-the-world rebalance pauses!
        // TODO: switch to cooperative sticky assignor, bound poll batch size, disable auto-commit
        return p;
    }

    public void handle(OrderEvent event) {
        // BUG 3: no eventId deduplication check -> duplicate shipment triggers!
        shipmentService.dispatch(event);
    }
}
`,
    tasks: [
      "Pass `event.orderId()` as the Kafka partition key so all lifecycle events for an order hash to the same partition (preserving strict ordering) and configure `acks=all` + `enable.idempotence=true`.",
      "Configure `CooperativeStickyAssignor`, `enable.auto.commit = false`, and bounded `max.poll.records` to eliminate stop-the-world rebalance storms.",
      "Deduplicate incoming events by `event.eventId()` (e.g., atomic DB insert into `processed_events` with `UNIQUE(event_id)` / `Set` dedupe) before running side effects.",
    ],
    hints: [
      "Kafka guarantees ordering ONLY within a single partition — never across partitions. Keying by `orderId` forces `ORDER_CREATED`, `ORDER_PAID`, and `ORDER_CANCELLED` onto the exact same partition.",
      "`CooperativeStickyAssignor` only revokes/reassigns partitions that actually move instead of stopping every consumer in the group during deploys.",
    ],
    checks: [
      {
        label: "Keys Kafka message by orderId instead of null",
        forbidPattern: "send\\s*\\(\\s*\"orders\\.lifecycle\"\\s*,\\s*null",
        pattern: "send\\s*\\(\\s*\"orders\\.lifecycle\"\\s*,\\s*event\\.orderId\\s*\\(\\)",
      },
      {
        label: "Enables CooperativeStickyAssignor and disables auto-commit",
        pattern: "CooperativeStickyAssignor[\\s\\S]*enable\\.auto\\.commit[\"']?,\\s*\"?false",
      },
      {
        label: "Bounds max.poll.records to protect heartbeat/poll interval",
        pattern: "max\\.poll\\.records",
      },
      {
        label: "Checks/records eventId for idempotent deduplication before side effect",
        pattern: "(processed_events|tryRecordEvent|markProcessed)[\\s\\S]*event\\.eventId",
      },
    ],
    solutionCode: `public class OrderEventPipeline {

    private final ProcessedEventRepository dedupeRepo;
    private final ShipmentService shipmentService;

    public OrderEventPipeline(ProcessedEventRepository dedupeRepo, ShipmentService shipmentService) {
        this.dedupeRepo = dedupeRepo;
        this.shipmentService = shipmentService;
    }

    public Properties producerProps() {
        Properties p = new Properties();
        p.put("acks", "all");
        p.put("enable.idempotence", true);
        p.put("max.in.flight.requests.per.connection", 5);
        p.put("schema.registry.compatibility", "BACKWARD");
        return p;
    }

    public void publish(KafkaTemplate<String, OrderEvent> kafka, OrderEvent event) {
        // Key = orderId guarantees all events for one order land on the same partition in order
        kafka.send("orders.lifecycle", event.orderId(), event);
    }

    public Properties consumerProps() {
        Properties p = new Properties();
        p.put("partition.assignment.strategy", CooperativeStickyAssignor.class.getName());
        p.put("enable.auto.commit", "false");
        p.put("max.poll.records", 50);
        return p;
    }

    @Transactional
    public void handle(OrderEvent event) {
        // INSERT INTO processed_events(event_id) VALUES (?) ON CONFLICT DO NOTHING
        if (!dedupeRepo.tryRecordEvent(event.eventId())) {
            return; // duplicate redelivery safely ignored
        }
        shipmentService.dispatch(event);
    }
}`,
    solutionExplanation:
      "Keying by `orderId` preserves strict per-order ordering within a partition, while `enable.idempotence=true` + `acks=all` + `max.in.flight <= 5` prevents broker-retry reordering/duplication. `CooperativeStickyAssignor` turns disruptive stop-the-world rebalances into incremental partition moves. Finally, atomic DB deduplication (`processed_events` `ON CONFLICT DO NOTHING`) inside the same transaction as business state achieves effectively-once side effects.",
    expectedOutput:
      "Partition 2 received: ORDER_CREATED -> ORDER_PAID -> ORDER_CANCELLED (strict order)\nRedelivered event evt_901 skipped by processed_events unique constraint.",
    runLocally: "./mvnw test -Dtest=OrderEventPipelineTest",
  },

  "microservices-security": {
    title: "Enforce Zero-Trust mTLS with Istio PeerAuthentication & AuthorizationPolicy",
    mode: "code-challenge",
    difficulty: "Advanced",
    estimatedMins: 12,
    scenario:
      "A compromised `recommendation-service` pod can currently call plaintext HTTP endpoints on `payment-service` directly, bypassing the API gateway and JWT checks! Enforce strict cluster-wide mTLS and deny-by-default service-to-service authorization.",
    language: "yaml",
    starterCode: `apiVersion: security.istio.io/v1beta1
kind: PeerAuthentication
metadata:
  name: payments-mtls
  namespace: payments
spec:
  mtls:
    mode: PERMISSIVE # BUG: allows plaintext HTTP lateral movement!
---
# TODO: Add AuthorizationPolicy that:
# 1. Allows ONLY cluster.local/ns/checkout/sa/checkout-sa
# 2. Allows ONLY POST on /internal/v1/charges
# 3. Denies every other caller (including recommendation-service!)
`,
    tasks: [
      "Switch `PeerAuthentication` from `PERMISSIVE` to `STRICT` so plaintext internal calls are rejected at the Envoy sidecar.",
      "Create an Istio `AuthorizationPolicy` targeting `app: payment-service` with `action: ALLOW` restricted strictly to the SPIFFE principal `cluster.local/ns/checkout/sa/checkout-sa`.",
      "Restrict `operation` to `methods: [\"POST\"]` and `paths: [\"/internal/v1/charges\"]` so least privilege is enforced.",
    ],
    hints: [
      "In Istio, as soon as any `ALLOW` `AuthorizationPolicy` selects a workload (`selector.matchLabels`), everything NOT explicitly matched is denied automatically (zero-trust deny-by-default).",
      "Principals use Kubernetes ServiceAccount identities attested in the X.509 mTLS certificate: `cluster.local/ns/<namespace>/sa/<service-account>`.",
    ],
    checks: [
      {
        label: "Enforces STRICT mTLS mode (no PERMISSIVE plaintext bypass)",
        forbidPattern: "mode:\\s*PERMISSIVE",
        pattern: "kind:\\s*PeerAuthentication[\\s\\S]*mode:\\s*STRICT",
      },
      {
        label: "Creates AuthorizationPolicy selecting payment-service",
        pattern: "kind:\\s*AuthorizationPolicy[\\s\\S]*app:\\s*payment-service",
      },
      {
        label: "Allowlists exact SPIFFE ServiceAccount principal",
        pattern: "principals:[\\s\\S]*cluster\\.local/ns/checkout/sa/checkout-sa",
      },
      {
        label: "Restricts allowed HTTP method and path (least privilege)",
        pattern: "methods:\\s*\\[\\s*\"POST\"\\s*\\][\\s\\S]*paths:\\s*\\[\\s*\"/internal/v1/charges\"\\s*\\]",
      },
    ],
    solutionCode: `apiVersion: security.istio.io/v1beta1
kind: PeerAuthentication
metadata:
  name: payments-mtls
  namespace: payments
spec:
  selector:
    matchLabels:
      app: payment-service
  mtls:
    mode: STRICT
---
apiVersion: security.istio.io/v1beta1
kind: AuthorizationPolicy
metadata:
  name: allow-checkout-only
  namespace: payments
spec:
  selector:
    matchLabels:
      app: payment-service
  action: ALLOW
  rules:
    - from:
        - source:
            principals:
              - "cluster.local/ns/checkout/sa/checkout-sa"
      to:
        - operation:
            methods: ["POST"]
            paths: ["/internal/v1/charges"]`,
    solutionExplanation:
      "`PeerAuthentication` `STRICT` forces mutually authenticated TLS with automatically rotated short-lived X.509 SPIFFE certificates (stopping sniffing and unauthenticated plaintext calls). Adding a scoped `ALLOW` `AuthorizationPolicy` gives true zero-trust least privilege: even if `recommendation-service` is compromised, it receives `403 RBAC: access denied` when attempting to call `payment-service`.",
    expectedOutput:
      "recommendation-service -> POST http://payment-service/internal/v1/charges -> 403 RBAC: access denied\ncheckout-service (mTLS STRICT) -> POST /internal/v1/charges -> 201 Created",
    runLocally: "kubectl apply -f payments-zero-trust.yaml && istioctl authz check deploy/payment-service -n payments",
  },

  "distributed-tracing": {
    title: "Fix Broken OpenTelemetry W3C Trace Propagation & Span Lifecycle",
    mode: "debug-incident",
    difficulty: "Advanced",
    estimatedMins: 15,
    scenario:
      "Jaeger/Tempo shows orphaned single-span traces every time `order-service` calls `inventory-service` over HTTP or emits a Kafka record. Worse, failed spans still show `OK` status and memory leaks because `span.end()` isn't in `finally`!",
    language: "java",
    starterCode: `public void reserveStock(String orderId, HttpRequest.Builder reqBuilder) {
    Span span = tracer.spanBuilder("inventory.reserve").startSpan();
    // BUG 1: span never made current!
    // BUG 2: W3C traceparent header never injected into outgoing HTTP request!
    // BUG 3: exceptions never recorded, span.end() not inside finally (span leak!)
    inventoryHttpClient.send(reqBuilder.build());
    span.end();
}
`,
    tasks: [
      "Wrap execution inside `try (Scope scope = span.makeCurrent())` so logs, MDC (`trace_id`, `span_id`), and child spans share the active trace.",
      "Inject W3C context (`traceparent`) into the outbound `HttpRequest.Builder` using `openTelemetry.getPropagators().getTextMapPropagator().inject(...)`.",
      "Catch exceptions to call `span.recordException(ex)` + `span.setStatus(StatusCode.ERROR)`, and ALWAYS call `span.end()` in a `finally` block.",
    ],
    hints: [
      "`Context.current()` won't include `span` until `span.makeCurrent()` is invoked. Always call `inject(Context.current(), carrier, setter)` INSIDE the `try (Scope ...)` block!",
      "In Kafka producers/consumers, use the exact same `TextMapPropagator` with `record.headers()` as carrier so traces remain unbroken across async topics.",
    ],
    checks: [
      {
        label: "Makes span active via try-with-resources span.makeCurrent()",
        pattern: "try\\s*\\(\\s*Scope\\s+\\w+\\s*=\\s*span\\.makeCurrent\\s*\\(\\s*\\)\\s*\\)",
      },
      {
        label: "Injects W3C trace context via TextMapPropagator.inject",
        pattern: "getTextMapPropagator\\s*\\(\\)\\s*\\.inject\\s*\\(",
      },
      {
        label: "Records exception and sets StatusCode.ERROR on failure",
        pattern: "recordException\\s*\\([\\s\\S]*StatusCode\\.ERROR",
      },
      {
        label: "Always closes span inside finally block",
        pattern: "finally\\s*\\{[\\s\\S]*span\\.end\\s*\\(\\s*\\)",
      },
    ],
    solutionCode: `public void reserveStock(String orderId, HttpRequest.Builder reqBuilder) {
    Span span = tracer.spanBuilder("inventory.reserve")
            .setSpanKind(SpanKind.CLIENT)
            .setAttribute("order.id", orderId)
            .startSpan();

    try (Scope scope = span.makeCurrent()) {
        MDC.put("trace_id", span.getSpanContext().getTraceId());
        MDC.put("span_id", span.getSpanContext().getSpanId());

        // Inject W3C traceparent/tracestate headers so downstream joins the same trace
        openTelemetry.getPropagators()
                .getTextMapPropagator()
                .inject(Context.current(), reqBuilder, (builder, key, value) -> {
                    if (builder != null) {
                        builder.header(key, value);
                    }
                });

        inventoryHttpClient.send(reqBuilder.build());
    } catch (Exception ex) {
        span.recordException(ex);
        span.setStatus(StatusCode.ERROR, ex.getMessage());
        throw ex;
    } finally {
        MDC.remove("trace_id");
        MDC.remove("span_id");
        span.end();
    }
}`,
    solutionExplanation:
      "Making the span current inside `try-with-resources` binds the OpenTelemetry `Context` cleanly to the thread (and restores the parent context on exit). Injecting W3C `traceparent` headers propagates the exact `trace_id` + parent `span_id` across HTTP and Kafka boundaries, stitching distributed hops into one flamegraph. Recording exceptions, marking `StatusCode.ERROR`, and closing spans in `finally` eliminates silent errors and unclosed-span heap leaks.",
    expectedOutput:
      "Trace 4bf92f3577b34da6a3ce929d0e0e4736:\n  |- order-service POST /orders (142ms)\n     |- inventory.reserve [CLIENT] (38ms) -> inventory-service /reserve [SERVER] (34ms)",
    runLocally: "./mvnw test -Dtest=InventoryTracingPropagationTest",
  },

  "config-deployments": {
    title: "Harden Kubernetes Deployment for Zero-Downtime Rollouts & Graceful Shutdown",
    mode: "debug-incident",
    difficulty: "Intermediate",
    estimatedMins: 12,
    scenario:
      "Every deploy triggers a brief outage AND a Redis blip once caused Kubernetes to restart ALL 10 pods in a crash loop simultaneously because `livenessProbe` pointed at `/actuator/health` (checking Redis/DB). Harden the Deployment manifest for true zero-downtime rollouts.",
    language: "yaml",
    starterCode: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: order-service
spec:
  replicas: 4
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 2 # BUG: kills 50% capacity during deploy!
  template:
    spec:
      containers:
        - name: order-service
          image: ghcr.io/acme/order-service:1.4.0
          livenessProbe:
            httpGet:
              path: /actuator/health # BUG: checks DB/Redis -> restart storm!
              port: 8081
          readinessProbe:
            httpGet:
              path: /actuator/health
              port: 8081
`,
    tasks: [
      "Set `maxUnavailable: 0` and `maxSurge: 1` (or `25%`) so capacity never drops during rolling updates.",
      "Split probes properly: `livenessProbe` -> `/actuator/health/liveness`, `readinessProbe` -> `/actuator/health/readiness`, plus a `startupProbe` for slower JVM boots.",
      "Add `terminationGracePeriodSeconds: 45`, `lifecycle.preStop` sleep (`10`s) so kube-proxy/Ingress finishes removing the pod endpoint before `SIGTERM`, non-root `securityContext`, and `resources.requests`/`limits`.",
    ],
    hints: [
      "Why `preStop: sleep 10`? Endpoint removal from Service/Ingress propagates asynchronously in parallel with `SIGTERM`. Sleeping briefly lets load balancers stop sending new requests BEFORE Spring Boot closes its listener.",
      "Make sure `terminationGracePeriodSeconds` (45s) > `preStop sleep` (10s) + Spring `timeout-per-shutdown-phase` (30s).",
    ],
    checks: [
      {
        label: "Uses zero-capacity-drop rollingUpdate (maxUnavailable: 0, maxSurge >= 1)",
        pattern: "maxUnavailable:\\s*0[\\s\\S]*maxSurge:\\s*(1|25%)",
      },
      {
        label: "Separates liveness and readiness probe paths cleanly",
        pattern: "livenessProbe:[\\s\\S]*/actuator/health/liveness[\\s\\S]*readinessProbe:[\\s\\S]*/actuator/health/readiness",
      },
      {
        label: "Adds preStop drain sleep and terminationGracePeriodSeconds >= 40",
        pattern: "terminationGracePeriodSeconds:\\s*(4[0-9]|5[0-9]|60)[\\s\\S]*preStop:[\\s\\S]*sleep",
      },
      {
        label: "Adds startupProbe, non-root securityContext & resource limits",
        pattern: "(startupProbe:[\\s\\S]*runAsNonRoot:\\s*true|runAsNonRoot:\\s*true[\\s\\S]*startupProbe:)[\\s\\S]*limits:",
      },
    ],
    solutionCode: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: order-service
spec:
  replicas: 4
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 0
      maxSurge: 1
  template:
    metadata:
      labels:
        app: order-service
    spec:
      terminationGracePeriodSeconds: 45
      securityContext:
        runAsNonRoot: true
        runAsUser: 1000
      containers:
        - name: order-service
          image: ghcr.io/acme/order-service:1.4.0
          ports:
            - containerPort: 8080
            - containerPort: 8081
          lifecycle:
            preStop:
              exec:
                command: ["sh", "-c", "sleep 10"]
          startupProbe:
            httpGet:
              path: /actuator/health/liveness
              port: 8081
            failureThreshold: 12
            periodSeconds: 5
          livenessProbe:
            httpGet:
              path: /actuator/health/liveness
              port: 8081
            periodSeconds: 10
            failureThreshold: 3
          readinessProbe:
            httpGet:
              path: /actuator/health/readiness
              port: 8081
            periodSeconds: 5
            failureThreshold: 2
          resources:
            requests:
              cpu: "500m"
              memory: "512Mi"
            limits:
              cpu: "1000m"
              memory: "1Gi"`,
    solutionExplanation:
      "`maxUnavailable: 0` + `maxSurge: 1` ensures Kubernetes boots and verifies a new ready pod before draining an old one. Splitting `liveness` (JVM deadlock only) from `readiness` (DB/Redis dependency health) stops transient dependency hiccups from turning into cluster-wide restart storms. `preStop` sleep (`10s`) + Spring graceful shutdown (`30s`) inside `terminationGracePeriodSeconds: 45` prevents 502 races during endpoint propagation, while `runAsNonRoot` and explicit CPU/memory requests/limits harden scheduling and security.",
    expectedOutput:
      "deployment.apps/order-service configured\nWaiting for deployment \"order-service\" rollout to finish: 1 out of 4 new replicas updated...\nLoad test during rollout (1,000 RPS): 0 HTTP 5xx errors.",
    runLocally: "kubectl apply --dry-run=server -f deployment.yaml",
  },
};
