import { Category } from "@/types";

export const springBootWebCategory: Category = {
  id: "sb-web",
  title: "Web MVC, REST APIs & Reactive",
  icon: "🌐",
  subTopics: [
    {
      id: "rest-controllers-mvc",
      title: "DispatcherServlet, Filters & REST Controllers",
      questions: [
        {
          id: "sb-dispatcherservlet-flow",
          question: "How does DispatcherServlet handle an HTTP request end-to-end in Spring Boot?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`DispatcherServlet` is the single Front Controller in Spring MVC that receives every HTTP request, asks `HandlerMapping` which controller method matches the URL, runs interceptors, converts JSON via `HttpMessageConverter`, executes the controller, and handles any thrown exceptions.",
            mentalModel: "Think of a hospital reception manager (`DispatcherServlet`):\n• A patient (`HTTP Request`) enters through security checkpoints (`Servlet Filters`).\n• The receptionist checks a directory (`HandlerMapping`) to find the right doctor (`@RestController`).\n• The translator (`HttpMessageConverter`) converts forms into JSON on the way in and out.",
            whatItIs: "**Step-by-Step Request Lifecycle:**\n1. **Servlet Filters Run First**: Tomcat passes the request through Servlet Filters (CORS, Spring Security JWT filter, Logging).\n2. **`DispatcherServlet` Receives Request**: The central Front Controller catches the request (`/`).\n3. **`HandlerMapping` Lookup**: Finds the exact `@RestController` method matching the URL + HTTP method (e.g., `GET /api/v1/orders/5`).\n4. **`HandlerInterceptor.preHandle()`**: Runs Spring MVC interceptors before your controller code executes.\n5. **`HandlerAdapter` + JSON Parsing**: Uses `Jackson` (`HttpMessageConverter`) to convert JSON `@RequestBody` into Java DTOs and runs `@Valid` validation.\n6. **Controller Method Executes**: Calls your `@Service` -> `@Repository` -> returns response DTO / `ResponseEntity`.\n7. **JSON Response Serialization**: Converts Java return object back to JSON and fires `HandlerInterceptor.afterCompletion()`.",
            whyItExists: "• Without a Front Controller, developers had to write a separate `HttpServlet` and `web.xml` mapping for every single URL endpoint.",
            flowDiagram: {
              title: "Spring MVC DispatcherServlet Request Flow",
              subtitle: "Every component touched from Tomcat HTTP socket to JSON response",
              phase1Label: "HTTP REQUEST PROCESSING PIPELINE",
              terminalTitle: "HTTP JSON RESPONSE SENT",
              terminalDesc: "Response serialized via Jackson and flushed to client",
              steps: [
                { step: 1, title: "Tomcat -> Servlet Filters", desc: "SecurityFilterChain, CORS Filter, Logging Filter execute first", icon: "🛡️" },
                { step: 2, title: "DispatcherServlet Receives Request", desc: "Front Controller routes every MVC endpoint", icon: "🚦", highlight: true },
                { step: 3, title: "HandlerMapping Picks Controller", desc: "Matches URL + HTTP Verb to @RestController method", icon: "🗺️" },
                { step: 4, title: "Interceptor preHandle() & @Valid DTO", desc: "Jackson parses JSON and validates constraints", icon: "📦" },
                { step: 5, title: "Controller -> Service -> Repository", desc: "Runs business logic and fetches/saves database rows", icon: "⚙️" }
              ],
              branches: {
                condition: "Did Controller Succeed or Throw an Exception?",
                options: [
                  {
                    label: "Normal Return (200 / 201)",
                    badgeText: "✓ SERIALIZE JSON",
                    description: "HttpMessageConverter writes response body",
                    color: "green",
                    steps: [
                      { step: "6a", title: "Jackson Converts DTO -> JSON", desc: "Interceptor postHandle() & afterCompletion() fire", icon: "✅" }
                    ]
                  },
                  {
                    label: "Exception Thrown (4xx / 5xx)",
                    badgeText: "⚡ EXCEPTION RESOLVER",
                    description: "@RestControllerAdvice catches error cleanly",
                    color: "amber",
                    steps: [
                      { step: "6b", title: "@RestControllerAdvice Formats ProblemDetail", desc: "Returns clean RFC 7807 JSON error without stack trace", icon: "🚑" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "// Spring Boot auto-registers DispatcherServlet for all \"/\" URLs.\n// A typical controller handled by DispatcherServlet:\n@RestController\n@RequestMapping(\"/api/v1/orders\")\npublic class OrderController {\n    private final OrderService orderService;\n    public OrderController(OrderService orderService) { this.orderService = orderService; }\n\n    @GetMapping(\"/{id}\")\n    public ResponseEntity<OrderDto> getOrder(@PathVariable Long id) {\n        return ResponseEntity.ok(orderService.findById(id));\n    }\n}",
              explanation: "`DispatcherServlet` automatically parses `{id}` into `Long` and uses Jackson to serialize `OrderDto` into HTTP `application/json`."
            },
            tradeoffs: "• **Filter vs ControllerAdvice Trap**: Because Servlet Filters run *before* `DispatcherServlet`, exceptions thrown inside a Security/JWT Filter will **NOT** reach `@RestControllerAdvice`.\n• **Blocking model**: Standard `DispatcherServlet` holds one thread per request (upgrade to Java 21 Virtual Threads or WebFlux if handling huge concurrent I/O wait).",
            followUpQuestions: [
              {
                "question": "Why can't @RestControllerAdvice catch exceptions thrown inside a Filter?",
                "answer": "• `@RestControllerAdvice` is wired inside `DispatcherServlet`.\n• Filters execute in an outer ring *before* the request even enters `DispatcherServlet`."
              },
              {
                "question": "What triggers `NoHandlerFoundException` (`404`) vs `HttpRequestMethodNotSupportedException` (`405`) cleanly inside `DispatcherServlet`?",
                "answer": "`HandlerMapping` matches URL path FIRST: zero route match -> `404` (`thrown when throw-exception-if-no-handler-found=true`); matching URL path with wrong HTTP verb (`POST` on `@GetMapping`) -> `405 Method Not Allowed`!"
              }
            ],
            usedInProduction: "• Handles billions of HTTP API requests across enterprise Spring MVC microservices behind Kubernetes Ingress / Nginx.",
            relatedTopics: ["sb-filter-vs-interceptor", "sb-rest-1", "sb-global-exception-handling"]
          }
        },
        {
          id: "sb-filter-vs-interceptor",
          question: "Servlet Filter vs OncePerRequestFilter vs HandlerInterceptor — what is the difference and execution order?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "**Servlet `Filter`** runs first inside Tomcat before `DispatcherServlet` (best for Security, Auth, CORS, Request logging). **`OncePerRequestFilter`** is Spring's safe wrapper ensuring a Filter runs strictly once per request. **`HandlerInterceptor`** runs inside Spring MVC just before/after controller methods and has access to `HandlerMethod` annotations.",
            mentalModel: "Think of airport security vs boarding gate:\n• **Servlet `Filter`** is main Airport Security at the terminal entrance (runs before Spring MVC even sees the passenger).\n• **`HandlerInterceptor`** is the Gate Agent right in front of the specific plane door (knows exactly which Controller & Method you're boarding).",
            whatItIs: "**Exact Execution Order (Onion Model):**\n1. **Servlet `Filter` (`doFilter`)** -> Outer Tomcat layer.\n2. **`DispatcherServlet`** -> Routes to Spring MVC.\n3. **`HandlerInterceptor.preHandle()`** -> Right before controller runs.\n4. **`@RestController` Method** -> Runs your endpoint.\n5. **`HandlerInterceptor.postHandle()`** -> Right after controller runs.\n6. **`HandlerInterceptor.afterCompletion()`** -> After response renders (even on error).\n7. **Servlet `Filter` (Exit)** -> Runs on the way back out.\n\n**Why `OncePerRequestFilter` Exists:**\n• In Servlet spec, internal forwards or error dispatches (`/error`) can trigger a normal `Filter` **twice** for the same HTTP request.\n• Extending `OncePerRequestFilter` guarantees your JWT/Correlation ID logic executes strictly **once** per HTTP call.",
            whyItExists: "• Keeps authentication, correlation ID tracing, timing, and permission checks out of individual controller methods.",
            comparisonTable: {
              title: "Servlet Filter vs OncePerRequestFilter vs HandlerInterceptor",
              headers: ["Feature", "Servlet `Filter` / `OncePerRequestFilter`", "`HandlerInterceptor`"],
              rows: [
                ["Belongs To", "Jakarta Servlet Spec (Tomcat) / Spring Web", "Spring MVC (`DispatcherServlet`)"],
                ["When It Runs", "Before & after `DispatcherServlet`", "Right before & after Controller method"],
                ["Knows Target Controller?", "❌ Sees raw URL only", "✅ Yes (`HandlerMethod` object)"],
                ["Use `@RestControllerAdvice`?", "❌ No (runs outside Spring MVC)", "✅ Yes (exceptions caught cleanly)"],
                ["Best For", "JWT Auth, CORS, Rate Limiting, MDC Logging", "Controller metrics, role checks, audit tags"]
              ]
            },
            flowDiagram: {
              title: "Execution Order: Filter -> DispatcherServlet -> Interceptor -> Controller",
              subtitle: "Understanding where security filters run vs MVC interceptors",
              steps: [
                { step: 1, title: "OncePerRequestFilter (Security / Logging)", desc: "Validates JWT token, sets MDC Trace ID before Spring MVC", icon: "🛡️", highlight: true },
                { step: 2, title: "DispatcherServlet", desc: "Resolves which Controller matches the path", icon: "🚦" },
                { step: 3, title: "HandlerInterceptor.preHandle()", desc: "Inspects Controller annotations / HandlerMethod", icon: "🔍" },
                { step: 4, title: "@RestController Method Executes", desc: "Business endpoint runs and builds response DTO", icon: "⚙️" },
                { step: 5, title: "Interceptor afterCompletion() -> Filter Exit", desc: "Logs request duration & clears MDC ThreadLocal cleanly", icon: "✅" }
              ]
            },
            codeDemo: {
              language: "java",
              code: "// 1. Filter: Use OncePerRequestFilter for JWT, Trace ID, Rate Limits\n@Component\npublic class TraceIdFilter extends OncePerRequestFilter {\n    @Override\n    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)\n            throws ServletException, IOException {\n        try {\n            MDC.put(\"traceId\", UUID.randomUUID().toString());\n            chain.doFilter(req, res); // Continue down chain\n        } finally {\n            MDC.clear(); // Always clean ThreadLocal!\n        }\n    }\n}\n\n// 2. Interceptor: Has access to the target Controller method\npublic class AuditInterceptor implements HandlerInterceptor {\n    @Override\n    public boolean preHandle(HttpServletRequest req, HttpServletResponse res, Object handler) {\n        return true; // false aborts controller call\n    }\n}",
              explanation: "Remember `finally { MDC.clear(); }` inside Filters — Tomcat reuses worker threads, so forgetting cleanup leaks trace IDs across users!"
            },
            tradeoffs: "• **Rule of thumb**: Use **`OncePerRequestFilter`** for security, CORS, compression, and request-wide MDC logging.\n• **Use `HandlerInterceptor`** only when you need Spring MVC `HandlerMethod` metadata or want exceptions caught by `@RestControllerAdvice`.",
            followUpQuestions: [
              {
                "question": "How do you control execution order when you have multiple Filters?",
                "answer": "• Register filters with `FilterRegistrationBean` and call `.setOrder(1)`, or add `@Order(1)`.\n• Inside Spring Security, use `http.addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)`."
              },
              {
                "question": "Why should Request Body Caching (`ContentCachingRequestWrapper`) happen inside a **Servlet Filter** rather than a `HandlerInterceptor`?",
                "answer": "Filters run *before* `@RequestBody` Jackson deserialization consumes the raw ServletInputStream once (`streams cannot rewind!`)-wrapping inside a Filter preserves raw request payload cleanly for audit logs & HMAC verification!"
              }
            ],
            usedInProduction: "• Spring Security itself is a `FilterChainProxy` (Servlet Filter), while OpenAPI/custom audit annotations often use `HandlerInterceptor`.",
            relatedTopics: ["sb-dispatcherservlet-flow", "sb-security-architecture", "sb-jwt-authentication-flow"]
          }
        },
        {
          id: "sb-rest-1",
          question: "How do you create REST APIs in Spring Boot using best practices?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Annotate your controller with `@RestController` and a versioned `@RequestMapping(\"/api/v1/...\")`, accept validated Java Record DTOs (`@Valid @RequestBody`), delegate all logic to a `@Service`, and return `ResponseEntity<T>` with proper HTTP status codes (`200`, `201`, `204`, `404`).",
            mentalModel: "Think of a restaurant host:\n• The Controller is the front-desk host: greets the guest (`HTTP request`), validates reservation details (`@Valid DTO`), hands the order to the kitchen (`@Service`), and delivers the plated meal (`ResponseEntity` JSON) with the right status.",
            whatItIs: "**5 Rules for Clean Production REST Controllers:**\n1. **Use `@RestController`**: Combines `@Controller` + `@ResponseBody` so Java objects serialize automatically to JSON.\n2. **Never Expose JPA Entities**: Always take/return immutable **DTOs / Records** (hides internal DB columns & stops `LazyInitializationException`).\n3. **Use Proper HTTP Verbs & Statuses**:\n   - `GET` -> `200 OK` (or `404 Not Found`)\n   - `POST` -> `201 Created` + `Location` header\n   - `PUT`/`PATCH` -> `200 OK` (`PUT` replaces whole object, `PATCH` updates partial fields)\n   - `DELETE` -> `204 No Content`\n4. **Validate Inputs with `@Valid`**: Reject bad payloads early before calling the service.\n5. **Zero Business Logic in Controllers**: Keep controllers thin — handle HTTP mapping and status codes only.",
            whyItExists: "• Exposing raw database entities or keeping `if/else` SQL logic inside controllers creates tight coupling, security leaks, and brittle endpoints.",
            codeDemo: {
              language: "java",
              code: "@RestController\n@RequestMapping(\"/api/v1/users\")\npublic class UserController {\n    private final UserService userService;\n    public UserController(UserService userService) { this.userService = userService; }\n\n    @GetMapping(\"/{id}\")\n    public ResponseEntity<UserDto> getById(@PathVariable Long id) {\n        return userService.findById(id)\n            .map(ResponseEntity::ok)\n            .orElse(ResponseEntity.notFound().build());\n    }\n\n    @PostMapping\n    public ResponseEntity<UserDto> create(@Valid @RequestBody CreateUserRequest req) {\n        UserDto created = userService.create(req);\n        URI location = URI.create(\"/api/v1/users/\" + created.id());\n        return ResponseEntity.created(location).body(created); // 201 + Location header\n    }\n\n    @DeleteMapping(\"/{id}\")\n    @ResponseStatus(HttpStatus.NO_CONTENT) // 204 No Content\n    public void delete(@PathVariable Long id) {\n        userService.delete(id);\n    }\n}",
              explanation: "`ResponseEntity.created(location).body(created)` follows REST RFC semantics by returning both HTTP `201 Created` and the `Location` header pointing to the new resource."
            },
            tradeoffs: "• **Watch out**: Always pair `@Valid` with a global `@RestControllerAdvice` handler so invalid inputs return structured `400 Bad Request` JSON instead of raw stack traces.\n• **Versioning**: Include `/v1/` in your route URLs early so you can evolve APIs without breaking mobile clients.",
            followUpQuestions: [
              {
                question: "What is the difference between PUT and PATCH?",
                answer: "• **`PUT`**: Replaces the **entire** resource (missing fields are reset/nullified; must be idempotent).\n• **`PATCH`**: Updates only the specific fields sent in the request payload."
              },
              {
                question: "Why should you never return a JPA @Entity directly from a controller?",
                answer: "• Risks `LazyInitializationException`, infinite JSON recursion on bidirectional relations, over-exposing private columns (like `passwordHash`), and breaks API contracts when DB tables change."
              }
            ],
            usedInProduction: "• At Stripe and Shopify, thin REST controllers paired with strict DTO Records, OpenAPI docs, and `@RestControllerAdvice` form the backbone of public payment APIs.",
            relatedTopics: ["sb-dispatcherservlet-flow", "sb-global-exception-handling", "sb-bean-validation"]
          }
        },
        {
          id: "sb-controller-vs-restcontroller",
          question: "What happens under the hood when @RestController executes, and how does HttpMessageConverter work?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`@RestController` is simply `@Controller` + `@ResponseBody` combined. Instead of looking up an HTML template (`ViewResolver`), Spring triggers `HttpMessageConverter` (usually Jackson) to convert your Java return object directly into JSON bytes inside the HTTP response body.",
            mentalModel: "Think of a restaurant kitchen:\n• **`@Controller`** hands a sheet of data to a designer who renders a full printed menu webpage (HTML via Thymeleaf/JSP).\n• **`@RestController`** packs raw structured food directly into a delivery box (`JSON` via Jackson) without any webpage wrapper.",
            whatItIs: "**Inside the Response Pipeline:**\n1. **Meta-Annotation**: `@RestController` puts `@ResponseBody` automatically on every method in the class.\n2. **`ViewResolver` Skipped**: `RequestResponseBodyMethodProcessor` sees `@ResponseBody` and skips HTML rendering.\n3. **`HttpMessageConverter` Selection**: Spring checks the client's `Accept` header (e.g., `application/json`) and picks the first matching converter:\n   - `MappingJackson2HttpMessageConverter` -> JSON objects & DTOs\n   - `StringHttpMessageConverter` -> Plain `String` (`text/plain`)\n   - `ByteArrayHttpMessageConverter` -> Binary PDF/image downloads",
            whyItExists: "• Eliminates having to write `@ResponseBody` on 20 endpoints per controller when building modern REST microservices and SPA backends.",
            comparisonTable: {
              title: "@Controller vs @RestController Comparison",
              headers: ["Dimension", "`@Controller`", "`@RestController`"],
              rows: [
                ["Composition", "`@Component`", "`@Controller` + `@ResponseBody`"],
                ["Return Value Meaning", "HTML template view name (`\"home\"`)", "Actual data object (JSON/XML)"],
                ["Processor Used", "`ViewResolver` (Thymeleaf/Mustache)", "`HttpMessageConverter` (Jackson)"],
                ["When to Use", "Server-side HTML pages", "REST APIs for React, Next.js, Mobile apps"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Inside Spring Framework:\n@Target(ElementType.TYPE)\n@Retention(RetentionPolicy.RUNTIME)\n@Controller\n@ResponseBody // Applied automatically to all methods!\npublic @interface RestController {}\n\n// Customize Jackson globally in Spring Boot:\n@Configuration\npublic class JacksonConfig {\n    @Bean\n    public Jackson2ObjectMapperBuilderCustomizer jsonCustomizer() {\n        return builder -> builder\n            .serializationInclusion(JsonInclude.Include.NON_NULL) // Omit null fields!\n            .featuresToDisable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS); // ISO-8601 dates\n    }\n}",
              explanation: "Using `Jackson2ObjectMapperBuilderCustomizer` preserves Spring Boot's auto-configured Jackson modules (like Java 8 `Instant` formatting) instead of overwriting them."
            },
            tradeoffs: "• **String Return Trap**: If a `@RestController` method returns a raw `String`, Spring picks `StringHttpMessageConverter` (`text/plain`) instead of Jackson JSON!\n• **PDF/File download**: Even inside `@RestController`, you can return `ResponseEntity<byte[]>` or `ResponseEntity<Resource>` with `MediaType.APPLICATION_PDF`.",
            followUpQuestions: [
              {
                "question": "Why should you use Jackson2ObjectMapperBuilderCustomizer instead of defining a raw @Bean ObjectMapper?",
                "answer": "• Creating your own `@Bean ObjectMapper` disables Spring Boot's Jackson auto-configuration (`JavaTimeModule`, custom properties in `application.yml`).\n• A customizer adds your rules cleanly on top of Boot's defaults."
              },
              {
                "question": "What happens cleanly if you forget to exclude Jackson's Bidirectional `@OneToMany` back-references inside `@RestController` serialization?",
                "answer": "Jackson traverses `Order -> User -> Orders -> User...` endlessly throwing `StackOverflowError` / `HttpMessageNotWritableException`! Fix cleanly by **returning flat Java Record DTOs** (`never serialize Entities!`), or `@JsonIgnore`."
              }
            ],
            usedInProduction: "• Standard base annotation for 99% of Spring Boot cloud APIs, paired with ISO-8601 date formatting.",
            relatedTopics: ["sb-rest-1", "sb-content-negotiation", "sb-dispatcherservlet-flow"]
          }
        },
        {
          id: "sb-request-annotations",
          question: "What are the exact differences between @PathVariable, @RequestParam, @RequestBody, and @RequestHeader?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`@PathVariable` reads values embedded inside the URL path (`/users/{id}`), `@RequestParam` reads query parameters after `?` (`?status=ACTIVE`), `@RequestBody` parses JSON from the HTTP body, and `@RequestHeader` reads HTTP headers (`Authorization`, `X-Tenant-Id`).",
            mentalModel: "Think of mailing a parcel:\n• **`@PathVariable`**: Street house number (`/houses/42`).\n• **`@RequestParam`**: Delivery filters on the URL (`?color=red&page=1`).\n• **`@RequestBody`**: The actual JSON contents sealed inside the box.\n• **`@RequestHeader`**: The barcode & shipping metadata sticker on the outside.",
            whatItIs: "**Quick Breakdown (All 4 default to `required = true`):**\n• **`@PathVariable`**: Identifies **which resource** you are targeting (`/orders/{orderId}`).\n• **`@RequestParam`**: Used for **filtering, sorting, and pagination** (`?page=0&size=20`). Supports `defaultValue = \"0\"`.\n• **`@RequestBody`**: Deserializes JSON/XML payloads on `POST`/`PUT`/`PATCH`. Always pair with `@Valid`.\n• **`@RequestHeader`**: Reads auth tokens, tenant IDs, idempotency keys, or correlation trace IDs.",
            whyItExists: "• Automatically converts incoming HTTP strings into typed Java variables (`Long`, `UUID`, `Enum`, DTO Records) without manual `HttpServletRequest.getParameter()` boilerplate.",
            comparisonTable: {
              title: "Spring MVC Parameter Binding Matrix",
              headers: ["Annotation", "Where Data Comes From", "Example", "Default `required`"],
              rows: [
                ["`@PathVariable`", "URL path segment", "`/orders/{id}` -> `42`", "`true`"],
                ["`@RequestParam`", "URL `?key=val` or form data", "`?status=PAID&page=1`", "`true` (set `defaultValue`!)"],
                ["`@RequestBody`", "JSON / XML request body", "`POST {\"amount\": 99}`", "`true`"],
                ["`@RequestHeader`", "HTTP header metadata", "`Idempotency-Key: abc`", "`true`"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "@PostMapping(\"/accounts/{accountId}/transfers\")\npublic ResponseEntity<TransferDto> transfer(\n        @PathVariable UUID accountId,                                 // From URL path\n        @RequestParam(defaultValue = \"false\") boolean dryRun,         // Optional query param\n        @RequestHeader(\"Idempotency-Key\") String idempotencyKey,      // Required header\n        @Valid @RequestBody TransferRequest body) {                   // Parsed JSON body\n    return ResponseEntity.ok(service.transfer(accountId, idempotencyKey, body, dryRun));\n}",
              explanation: "Adding `defaultValue` on `@RequestParam` automatically treats the parameter as optional and supplies a fallback if omitted."
            },
            tradeoffs: "• **Security Warning**: Never pass passwords, tokens, or PII inside `@PathVariable` or `@RequestParam` — URLs get stored in browser history, Nginx logs, and proxy caches!\n• Put secrets only inside `@RequestHeader` or encrypted HTTPS `@RequestBody`.",
            followUpQuestions: [
              {
                "question": "What happens if a client omits a required parameter or sends malformed JSON?",
                "answer": "• Missing `@RequestParam`: `MissingServletRequestParameterException` -> `400 Bad Request`.\n• Malformed JSON `@RequestBody`: `HttpMessageNotReadableException` -> `400 Bad Request`."
              },
              {
                "question": "Compare `@PathVariable` vs `@RequestParam` vs Matrix variables in REST API URL resource design.",
                "answer": "Use `@PathVariable` strictly to identify **specific resources** (`/orders/{orderId}`), and `@RequestParam` for **filtering, sorting, and pagination** (`/orders?status=PAID&page=2`)—returning clean `400` via validation!"
              }
            ],
            usedInProduction: "• Financial APIs combine `@PathVariable` for account IDs, `@RequestHeader(\"Idempotency-Key\")` for retry safety, and `@RequestBody` for payment payloads.",
            relatedTopics: ["sb-rest-1", "sb-bean-validation", "sb-api-versioning"]
          }
        },
        {
          id: "sb-content-negotiation",
          question: "How does Content Negotiation work in Spring Boot and how do you support both JSON and XML?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Content Negotiation lets clients pick whether they receive JSON, XML, or CSV from the same endpoint — mainly via the HTTP `Accept` header (e.g., `Accept: application/xml`). Add `jackson-dataformat-xml` to `pom.xml` and Spring Boot automatically supports both JSON and XML.",
            mentalModel: "Think of a bilingual menu at a restaurant:\n• The kitchen makes the exact same dish (`UserDto` Java object).\n• If the guest speaks English (`Accept: application/json`), the waiter brings JSON.\n• If a legacy system speaks Spanish (`Accept: application/xml`), the waiter brings XML.",
            whatItIs: "**How Spring Chooses the Response Format:**\n1. **Checks `Accept` HTTP Header (Standard)**: `Accept: application/json` vs `Accept: application/xml`.\n2. **Optional Query Param (`?format=xml`)**:\n  - Disabled by default in Spring Boot 3\n  - Turn on via `spring.mvc.contentnegotiation.favor-parameter=true`.\n3. **URL Extensions (`/users/1.xml`)**: Deprecated and off by default for security.\n4. **Picks `HttpMessageConverter`**: Jackson serializes the exact same DTO object into JSON or XML automatically.",
            whyItExists: "• Allows one API endpoint to serve modern browser/mobile clients (JSON) and legacy enterprise systems (XML) simultaneously without duplicating controller code.",
            flowDiagram: {
              title: "How Spring ContentNegotiationManager Selects Format",
              subtitle: "Same Java Controller returns JSON or XML based on client Accept header",
              steps: [
                { step: 1, title: "Client Sends HTTP GET /api/users/1", desc: "Includes Accept header (or default */*)", icon: "🌐" },
                { step: 2, title: "Controller Returns Java Object (UserDto)", desc: "Controller stays format-agnostic", icon: "☕" }
              ],
              branches: {
                condition: "What Does the Client's Accept Header Ask For?",
                options: [
                  {
                    label: "Accept: application/json",
                    badgeText: "📦 JACKSON JSON",
                    description: "Default modern API format",
                    color: "green",
                    steps: [
                      { step: "3a", title: "MappingJackson2HttpMessageConverter", desc: "Outputs {\"id\":1,\"name\":\"Alice\"}", icon: "🟢" }
                    ]
                  },
                  {
                    label: "Accept: application/xml",
                    badgeText: "📄 JACKSON XML",
                    description: "Requires jackson-dataformat-xml",
                    color: "blue",
                    steps: [
                      { step: "3b", title: "MappingJackson2XmlHttpMessageConverter", desc: "Outputs <UserDto><id>1</id>...</UserDto>", icon: "🔵" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "// Step 1: Add dependency in pom.xml -> com.fasterxml.jackson.dataformat:jackson-dataformat-xml\n\n// Step 2: Controller naturally supports both via produces:\n@GetMapping(value = \"/users/{id}\", produces = {\n    MediaType.APPLICATION_JSON_VALUE,\n    MediaType.APPLICATION_XML_VALUE\n})\npublic UserDto getUser(@PathVariable Long id) {\n    return userService.findById(id);\n}\n\n// Step 3: Set JSON as default so `Accept: */*` stays JSON!\n@Configuration\npublic class WebConfig implements WebMvcConfigurer {\n    @Override\n    public void configureContentNegotiation(ContentNegotiationConfigurer configurer) {\n        configurer.defaultContentType(MediaType.APPLICATION_JSON);\n    }\n}",
              explanation: "Explicitly setting `defaultContentType(MediaType.APPLICATION_JSON)` is critical once `jackson-dataformat-xml` is on the classpath, otherwise XML may win by default."
            },
            tradeoffs: "• **Watch out**: Without setting a default content type, adding the XML library can accidentally switch API responses to XML when clients send `Accept: */*` or open the URL in Chrome.\n• **406 error**: If the client asks for a format you don't support (e.g. `application/pdf`), Spring automatically responds with HTTP `406 Not Acceptable`.",
            followUpQuestions: [
              {
                "question": "Which HTTP status is returned when the server cannot produce the requested Accept type?",
                "answer": "• **HTTP `406 Not Acceptable`** (`HttpMediaTypeNotAcceptableException`).\n• Conversely, if the client **sends** an unsupported `Content-Type` in a POST body, Spring returns **HTTP `415 Unsupported Media Type`**."
              },
              {
                "question": "Why should modern REST APIs disable risky suffix path extension content matching (`/users.json` -> Spring Boot 3 default `false`)?",
                "answer": "URL suffix guessing caused Reflected File Download (RFD) vulnerabilities and broken dots in usernames (`/users/john.doe`)—rely purely on explicit HTTP **`Accept`** / **`Content-Type`** headers!"
              }
            ],
            usedInProduction: "• Banking and insurance gateways supporting both legacy SOAP/XML integrations and modern JSON React dashboards.",
            relatedTopics: ["sb-controller-vs-restcontroller", "sb-dispatcherservlet-flow"]
          }
        },
        {
          id: "sb-embedded-containers",
          question: "How do embedded servlet containers work in Spring Boot, and how do you switch from Tomcat to Undertow or Jetty?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Instead of deploying a WAR file onto a separately installed Tomcat server, Spring Boot packages an embedded **Tomcat** server directly inside your executable JAR (`ServletWebServerFactory`) and boots it inside `main()`. You can swap Tomcat for **Undertow** or **Jetty** by excluding `spring-boot-starter-tomcat` and adding `spring-boot-starter-undertow`.",
            mentalModel: "Think of old arcades vs a Nintendo Switch:\n• **Old WAR deployment**: Build a game cartridge and plug it into an external arcade machine (external Tomcat).\n• **Embedded container**: The game and the console are packed together — run `java -jar app.jar` and everything boots cleanly anywhere.",
            whatItIs: "**How Embedded Containers Work:**\n• `spring-boot-starter-web` pulls in **Tomcat** by default (`TomcatServletWebServerFactory`).\n• During `ApplicationContext.refresh()`, `ServletWebServerApplicationContext` starts the server and binds port `8080`.\n• **Why Teams Switch Servers:**\n  - **Tomcat (Default)**: Battle-tested, rich community support, Virtual Threads ready.\n  - **Undertow**: Lightweight memory footprint, non-blocking XNIO core.\n  - **Netty (Used by WebFlux)**: Event-loop server for reactive non-blocking apps (not a Servlet container).",
            whyItExists: "• Eliminates server config drift between dev laptops and production servers — every container runs the exact same Tomcat version tested inside the JAR.",
            comparisonTable: {
              title: "Tomcat vs Undertow vs Netty in Spring Boot",
              headers: ["Server", "Model", "Default In", "Strengths"],
              rows: [
                ["Apache Tomcat", "Servlet (Blocking / Virtual Threads)", "`spring-boot-starter-web`", "Most mature, JMX/Actuator support, Virtual Threads ready"],
                ["Undertow", "Servlet (Lightweight XNIO)", "Optional starter swap", "Lower idle RAM usage, fast high-concurrency handling"],
                ["Eclipse Jetty", "Servlet", "Optional starter swap", "Small footprint, popular in modular enterprise setups"],
                ["Reactor Netty", "Reactive Event Loop", "`spring-boot-starter-webflux`", "Non-blocking streaming & API Gateways (Spring Cloud Gateway)"]
              ]
            },
            codeDemo: {
              language: "xml",
              code: "<!-- pom.xml: Swap default Tomcat for Undertow -->\n<dependency>\n    <groupId>org.springframework.boot</groupId>\n    <artifactId>spring-boot-starter-web</artifactId>\n    <exclusions>\n        <exclusion>\n            <groupId>org.springframework.boot</groupId>\n            <artifactId>spring-boot-starter-tomcat</artifactId>\n        </exclusion>\n    </exclusions>\n</dependency>\n\n<dependency>\n    <groupId>org.springframework.boot</groupId>\n    <artifactId>spring-boot-starter-undertow</artifactId>\n</dependency>",
              explanation: "Because of `@ConditionalOnClass` in `ServletWebServerFactoryAutoConfiguration`, excluding Tomcat and adding Undertow automatically boots Undertow with zero Java code changes."
            },
            tradeoffs: "• **Watch out**: Undertow uses slightly less RAM, **but** Java 21 Virtual Threads (`spring.threads.virtual.enabled=true`) currently work best with Tomcat/Jetty in Spring Boot 3.2+.\n• **Default advice**: Stick with Tomcat unless load benchmarks prove Undertow reduces latency for your workload.",
            followUpQuestions: [
              {
                "question": "How do you tweak Tomcat thread pools or timeouts in Spring Boot?",
                "answer": "• Via `application.yml`: `server.tomcat.threads.max=200` and `server.tomcat.connection-timeout=10s`.\n• Or programmatically via a `WebServerFactoryCustomizer<TomcatServletWebServerFactory>` bean."
              },
              {
                "question": "When switching embedded Tomcat -> **Undertow** or **Netty**, what happens to classic Servlet Blocking I/O under Java 21 **Virtual Threads**?",
                "answer": "Turning on **`spring.threads.virtual.enabled=true`** lets classic Spring MVC + embedded Tomcat serve massive concurrent JDBC/HTTP I/O natively cleanly without rewriting teams into complex reactive Flux/Mono!"
              }
            ],
            usedInProduction: "• Almost all Spring Boot cloud Docker deployments run fat/layered JARs with embedded Tomcat (or Netty for Spring Cloud Gateway).",
            relatedTopics: ["sb-boot-run-flow", "sb-virtual-threads-boot32", "sb-graceful-shutdown"]
          }
        },
        {
          id: "sb-cors-configuration",
          question: "How do you configure Cross-Origin Resource Sharing (CORS) in Spring Boot, and why do pre-flight OPTIONS requests fail?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "CORS lets a browser running on `https://app.company.com` call an API on `https://api.company.com`. When Spring Security is enabled, pre-flight `OPTIONS` requests often fail with `401/403` because Security filters intercept the request **before** MVC CORS settings run — fix it by enabling `.cors(Customizer.withDefaults())` inside `SecurityFilterChain` + defining a `CorsConfigurationSource` bean.",
            mentalModel: "Think of an advance security check before a VIP flight:\n• Before your React frontend sends a real `POST` with an `Authorization` header, Chrome automatically sends a scout `OPTIONS` request to ask May I send headers from localhost:3000?.\n• If your Security bouncer rejects that scout `OPTIONS` call for missing a JWT token, Chrome blocks the real `POST`!",
            whatItIs: "**Why Pre-Flight `OPTIONS` Fails (The #1 CORS Bug):**\n• Browsers do **not** attach `Authorization` JWT cookies/headers on pre-flight `OPTIONS` requests.\n• Spring Security filters execute **before** `@CrossOrigin` on controllers.\n• So Security blocks `OPTIONS` with `401 Unauthorized` before Spring MVC even sees `@CrossOrigin`!\n\n**3 Ways to Configure CORS cleanly:**\n1. **With Spring Security (Most Common)**: Enable `.cors(Customizer.withDefaults())` inside `SecurityFilterChain` and expose a `CorsConfigurationSource` `@Bean`.\n2. **Without Spring Security**: Implement `WebMvcConfigurer.addCorsMappings()`.\n3. **Per-Controller quick test**: `@CrossOrigin(origins = \"...\")` (avoid if Security is on!).",
            whyItExists: "• Browsers enforce the **Same-Origin Policy** to stop malicious websites from silently making API calls with your logged-in session.",
            flowDiagram: {
              title: "Browser Pre-Flight OPTIONS + CORS Filter Execution",
              subtitle: "Why CORS MUST run inside Spring Security FilterChain before JWT auth",
              steps: [
                { step: 1, title: "Frontend (app.com) Prepares POST + Auth Header", desc: "Browser auto-sends pre-flight OPTIONS request (no JWT!)", icon: "🌐" },
                { step: 2, title: "Request Hits Spring Security FilterChain", desc: "Runs BEFORE DispatcherServlet and @CrossOrigin", icon: "🚦" }
              ],
              branches: {
                condition: "Is .cors() Configured Inside SecurityFilterChain?",
                options: [
                  {
                    label: "CORS Inside Security (GOOD)",
                    badgeText: "✓ 200 OK PREFLIGHT",
                    description: "CorsFilter answers OPTIONS first",
                    color: "green",
                    steps: [
                      { step: "3a", title: "CorsFilter Injects Allow-Origin Headers", desc: "Browser approves pre-flight & fires real POST with JWT", icon: "✅" }
                    ]
                  },
                  {
                    label: "Only @CrossOrigin on Controller (BUG)",
                    badgeText: "❌ 401 BLOCKED",
                    description: "Auth filter rejects unauthenticated OPTIONS",
                    color: "red",
                    steps: [
                      { step: "3b", title: "JWT Filter Rejects OPTIONS as Unauthenticated", desc: "Browser throws CORS error in DevTools console!", icon: "🛑" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "@Configuration\npublic class CorsConfig {\n    @Bean\n    public CorsConfigurationSource corsConfigurationSource() {\n        CorsConfiguration config = new CorsConfiguration();\n        config.setAllowedOrigins(List.of(\"https://app.revizo.com\", \"http://localhost:3000\"));\n        config.setAllowedMethods(List.of(\"GET\", \"POST\", \"PUT\", \"PATCH\", \"DELETE\", \"OPTIONS\"));\n        config.setAllowedHeaders(List.of(\"Authorization\", \"Content-Type\"));\n        config.setAllowCredentials(true);\n        config.setMaxAge(3600L); // Cache pre-flight in browser for 1 hour\n\n        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();\n        source.registerCorsConfiguration(\"/api/**\", config);\n        return source;\n    }\n}\n\n// In SecurityFilterChain:\n// http.cors(Customizer.withDefaults())",
              explanation: "Putting `CorsConfigurationSource` in the Spring context + `.cors(Customizer.withDefaults())` runs `CorsFilter` at the very start of `SecurityFilterChain`, before JWT validation."
            },
            tradeoffs: "• **Invalid combo**: Never combine `allowedOrigins(\"*\")` with `allowCredentials(true)` — browsers reject it! Use explicit origins or `setAllowedOriginPatterns(List.of(\"https://*.revizo.com\"))`.\n• **API Gateway note**: If Spring Cloud Gateway or Nginx already adds CORS headers, disable CORS on downstream Spring Boot services so duplicate headers don't break browsers.",
            followUpQuestions: [
              {
                "question": "Why does Postman work even when CORS is misconfigured, while React fails?",
                "answer": "• **CORS is enforced strictly by web browsers**, not by curl, Postman, or mobile native clients."
              },
              {
                "question": "Why does browser security reject **`allowedOrigins(\"*\")` COMBINED WITH `allowCredentials(true)`** cleanly in `CorsConfiguration`?",
                "answer": "The HTTP CORS spec forbids wildcard `*` origins alongside cookies/Auth headers (`CVE risk allowing any malicious domain to submit authenticated requests!`). Always configure `allowedOriginPatterns(\"https://*.acme.com\")` explicitly!"
              }
            ],
            usedInProduction: "• Configured in every decoupled Next.js / React SPA backend\n• Setting `maxAge(3600L)` dramatically reduces duplicate `OPTIONS` pre-flight traffic.",
            relatedTopics: ["sb-filter-vs-interceptor", "sb-security-filter-chain-dsl", "sb-cors-csrf-protection"]
          }
        }
      ]
    },
    {
      id: "validation-exception-handling",
      title: "Validation & Global Exception Handling",
      questions: [
        {
          id: "sb-global-exception-handling",
          question: "How do you implement global exception handling in Spring Boot using @RestControllerAdvice and @ExceptionHandler?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Create one central class marked `@RestControllerAdvice` with `@ExceptionHandler` methods for each error type (`ResourceNotFoundException` -> `404`, Validation -> `400`, unexpected `Exception` -> `500`). It catches controller exceptions globally and returns clean JSON without try-catch clutter.",
            mentalModel: "Think of a central emergency triage desk in a hospital:\n• Individual doctors (`@RestController`) stay focused on care instead of paperwork.\n• Whenever anything goes wrong, it goes straight to the triage desk (`@RestControllerAdvice`), which logs details safely and issues one consistent status report (`JSON / ProblemDetail`).",
            whatItIs: "**How `@RestControllerAdvice` Works:**\n• Combines `@ControllerAdvice` + `@ResponseBody`.\n• Intercepts exceptions thrown from **any** `@RestController` in your app.\n• Matches the **most specific** `@ExceptionHandler` first (`OrderNotFoundException` beats generic `RuntimeException`).\n• Hides sensitive stack traces from end users while logging full error details internally.\n\n**Concrete Clean Exception Hierarchy Example:**\nDefine domain exceptions (`OrderNotFoundException`, `InsufficientFundsException`), handle them cleanly inside one `@RestControllerAdvice` returning RFC 7807 `ProblemDetail`, and add a final `@ExceptionHandler(Exception.class)` fallback returning `500` with an internal `traceId` (`never leaking raw Java stack traces or SQL table names to clients!`).",
            whyItExists: "• Repeating `try/catch` in 30 controllers creates messy code.\n• Default Spring Boot `/error` responses don't match custom domain error codes and can leak internal details if misconfigured.",
            flowDiagram: {
              title: "How Exceptions Flow to @RestControllerAdvice",
              subtitle: "Clean separation between business errors and safe HTTP error JSON",
              steps: [
                { step: 1, title: "Service Throws OrderNotFoundException", desc: "Or Bean Validation throws MethodArgumentNotValidException", icon: "⚠️" },
                { step: 2, title: "DispatcherServlet Catches Exception", desc: "Invokes ExceptionHandlerExceptionResolver", icon: "🚦" },
                { step: 3, title: "Matches Most Specific @ExceptionHandler", desc: "Inside your @RestControllerAdvice class", icon: "🎯", highlight: true },
                { step: 4, title: "Returns Clean JSON + Proper HTTP Status", desc: "Logs error server-side; sends safe ProblemDetail/ApiError to client", icon: "📄" }
              ]
            },
            codeDemo: {
              language: "java",
              code: "public record ApiError(Instant timestamp, int status, String error, String message, String path) {}\n\n@RestControllerAdvice\npublic class GlobalExceptionHandler {\n    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);\n\n    @ExceptionHandler(ResourceNotFoundException.class)\n    public ResponseEntity<ApiError> handleNotFound(ResourceNotFoundException ex, HttpServletRequest req) {\n        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(\n            new ApiError(Instant.now(), 404, \"Not Found\", ex.getMessage(), req.getRequestURI())\n        );\n    }\n\n    @ExceptionHandler(Exception.class) // Catch-all safety net\n    public ResponseEntity<ApiError> handleUnexpected(Exception ex, HttpServletRequest req) {\n        log.error(\"Unhandled error at {}: \", req.getRequestURI(), ex); // Log full trace internally!\n        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(\n            new ApiError(Instant.now(), 500, \"Internal Error\", \"Something went wrong\", req.getRequestURI())\n        );\n    }\n}",
              explanation: "Always log the full exception (`log.error(..., ex)`) on the server for debugging while sending only a safe, sanitized message back to the client."
            },
            tradeoffs: "• **Filter Gap**: Remember that Servlet Filter / Spring Security exceptions happen *before* `DispatcherServlet`, so they bypass `@RestControllerAdvice` (handle those via `AuthenticationEntryPoint` / `HandlerExceptionResolver`).\n• **Spring Boot 3 option**: Consider returning Spring 6's standard `ProblemDetail` (or extending `ResponseEntityExceptionHandler`) instead of inventing a custom `ApiError`.",
            followUpQuestions: [
              {
                "question": "How can @RestControllerAdvice handle exceptions thrown inside Spring Security filters?",
                "answer": "• Inject `@Qualifier(\"handlerExceptionResolver\") HandlerExceptionResolver` into your `AuthenticationEntryPoint` or filter and call `resolver.resolveException(request, response, null, authException)` to forward it cleanly into `@RestControllerAdvice`!"
              },
              {
                "question": "How do `@RestControllerAdvice` ordering conflicts resolve when defining specific handlers alongside generic `Exception.class`?",
                "answer": "Spring selects the **most specific matching exception distance (`OrderNotFoundException`)** cleanly even when written below `Exception.class`, and supports `@Order(1)` cleanly when multiple advice classes exist!"
              }
            ],
            usedInProduction: "• Mandatory across enterprise APIs to comply with OWASP security standards (no leaking SQL table names or Java stack traces to callers).",
            relatedTopics: ["sb-problem-details-rfc7807", "sb-bean-validation", "sb-security-exception-handling"]
          }
        },
        {
          id: "sb-bean-validation",
          question: "How does Jakarta Bean Validation work in Spring Boot, and how do you handle MethodArgumentNotValidException?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Add `spring-boot-starter-validation`, put rules like `@NotBlank`, `@Email`, and `@Positive` on your DTO Record fields, and add `@Valid` next to `@RequestBody`. Invalid payloads automatically throw `MethodArgumentNotValidException` (`400 Bad Request`), which you format cleanly in `@RestControllerAdvice`.",
            mentalModel: "Think of a bouncer checking IDs at the door:\n• Instead of letting broken inputs (empty email, negative price) reach your Service and crash PostgreSQL, `@Valid` checks every field right at the Controller door and hands back clear per-field messages.",
            whatItIs: "**Important Details to Remember:**\n• **Must add starter explicitly**: Since Boot 2.3+, `spring-boot-starter-validation` is NOT inside `starter-web`.\n• **Useful Annotations**: `@NotBlank` (strings: non-null + trimmed length > 0), `@NotNull` (objects/numbers), `@NotEmpty` (lists/collections), `@Email`, `@Min`/`@Max`, `@Positive`, `@Size`, `@Past`.\n• **Nested objects**: Put `@Valid` on nested child fields too (`@Valid AddressDto address`), otherwise nested fields won't validate!\n**Exception difference:**\n• `@RequestBody` throws `MethodArgumentNotValidException`\n• `@RequestParam`/`@PathVariable` with `@Validated` on the class throws `ConstraintViolationException`.",
            whyItExists: "• Writing `if (req.email() == null || req.email().isBlank())` for 20 fields in every service wastes time and scatters validation everywhere.",
            comparisonTable: {
              title: "`@Valid` vs Spring `@Validated`",
              headers: ["Feature", "`@Valid` (Jakarta Standard)", "`@Validated` (Spring Specific)"],
              rows: [
                ["Where used", "`@RequestBody` params & nested fields", "Class-level (`@Service`, `@RestController`) & groups"],
                ["Validation Groups (Create vs Update)", "❌ Not supported", "✅ Supported (`@Validated(OnCreate.class)`)"],
                ["Nested Object Cascading", "✅ Yes (put `@Valid` on child field)", "❌ Put `@Valid` on nested fields, not `@Validated`"],
                ["Method Param Validation on `@Service`", "❌ Needs `@Validated` on the class", "✅ Enables validation on service/controller params"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "public record CreateOrderRequest(\n    @NotBlank(message = \"Customer name is required\") String customerName,\n    @Email(message = \"Invalid email format\") @NotBlank String email,\n    @Positive(message = \"Amount must be greater than 0\") BigDecimal amount\n) {}\n\n@PostMapping(\"/orders\")\npublic ResponseEntity<OrderDto> create(@Valid @RequestBody CreateOrderRequest req) {\n    return ResponseEntity.status(HttpStatus.CREATED).body(service.create(req));\n}\n\n// In @RestControllerAdvice: return clean field -> message map\n@ExceptionHandler(MethodArgumentNotValidException.class)\npublic ResponseEntity<Map<String, String>> handleValidation(MethodArgumentNotValidException ex) {\n    Map<String, String> errors = new LinkedHashMap<>();\n    ex.getBindingResult().getFieldErrors()\n        .forEach(err -> errors.put(err.getField(), err.getDefaultMessage()));\n    return ResponseEntity.badRequest().body(errors);\n}",
              explanation: "Grouping field errors into a `{ \"email\": \"Invalid email format\" }` map makes frontend form highlighting super easy."
            },
            tradeoffs: "• **Nested validation trap**: Putting `@Valid` on the outer `@RequestBody` alone does NOT validate inner nested objects unless the inner field also has `@Valid`!\n• **String trap**: Always use `@NotBlank` (not `@NotNull`) for Strings so `\"   \"` whitespace fails validation.",
            followUpQuestions: [
              {
                "question": "How do you validate @PathVariable or @RequestParam constraints like @Min(1)?",
                "answer": "• Add `@Validated` at the **class level** on the `@RestController`, put `@Min(1)` on `@PathVariable Long id`, and handle `ConstraintViolationException` in `@RestControllerAdvice`."
              },
              {
                "question": "Why does forgetting **`@Valid`** right next to a nested DTO field (`@Valid private Address shippingAddress;`) silently skip validating nested ZIP/City checks?",
                "answer": "Jakarta Validation inspects ONLY shallow top-level fields by default (`@NotNull` on nested object checks only non-nullity, NOT inner constraints!)—always add **`@Valid`** recursively onto nested objects/lists!"
              }
            ],
            usedInProduction: "• Used on every customer registration, payment, and search DTO endpoint to protect domain services and databases.",
            relatedTopics: ["sb-global-exception-handling", "sb-custom-validator", "sb-problem-details-rfc7807"]
          }
        },
        {
          id: "sb-problem-details-rfc7807",
          question: "What is the RFC 7807 Problem Details specification and how is it implemented in Spring Boot 3?",
          difficulty: "Advanced",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "RFC 7807 defines one universal JSON error structure (`type`, `title`, `status`, `detail`, `instance`) with content type `application/problem+json`. Spring Boot 3 has native `ProblemDetail` support — turn it on for all built-in Spring errors with `spring.mvc.problemdetails.enabled=true`.",
            mentalModel: "Think of an international power plug standard:\n• Before RFC 7807, Service A returned `{\"err\": ...}`, Service B returned `{\"errorMessage\": ...}`.\n• RFC 7807 gives every microservice one universal JSON error contract that mobile apps and gateways understand everywhere.",
            whatItIs: "**The 5 Standard RFC 7807 Fields:**\n• **`type`**: URI linking to documentation explaining this error category.\n• **`title`**: Short human-readable summary (e.g., `\"Insufficient Funds\"`).\n• **`status`**: HTTP status code (`404`, `400`, `422`).\n• **`detail`**: Specific explanation for this error (`\"Order #99 not found\"`).\n• **`instance`**: URI of the failing API endpoint.\n• **Plus Custom Properties**: Add fields like `traceId` or `timestamp` via `problem.setProperty(\"traceId\", ...)`. Extending `ResponseEntityExceptionHandler` automatically renders standard MVC errors (400, 404, 405) as `ProblemDetail` too.",
            whyItExists: "• Eliminates custom home-grown `ErrorResponse` classes that drift slightly across every team in a large microservice company.",
            codeDemo: {
              language: "java",
              code: "// application.properties: spring.mvc.problemdetails.enabled=true\n\n@RestControllerAdvice\npublic class GlobalExceptionHandler extends ResponseEntityExceptionHandler {\n\n    @ExceptionHandler(OrderNotFoundException.class)\n    public ProblemDetail handleOrderNotFound(OrderNotFoundException ex) {\n        ProblemDetail problem = ProblemDetail.forStatusAndDetail(\n            HttpStatus.NOT_FOUND, ex.getMessage());\n        problem.setTitle(\"Order Not Found\");\n        problem.setType(URI.create(\"https://api.revizo.com/errors/not-found\"));\n        problem.setProperty(\"orderId\", ex.getOrderId());\n        problem.setProperty(\"timestamp\", Instant.now());\n        return problem;\n    }\n}",
              explanation: "Returning `ProblemDetail` directly causes Spring MVC to set the HTTP status code automatically AND send header `Content-Type: application/problem+json`."
            },
            tradeoffs: "• **Legacy Client Risk**: Enabling `spring.mvc.problemdetails.enabled=true` changes Spring's default error JSON shape — make sure frontend apps parsing old `timestamp/error/message` fields are updated first.",
            followUpQuestions: [
              {
                "question": "Why extend ResponseEntityExceptionHandler in your @RestControllerAdvice?",
                "answer": "• It already overrides 15+ built-in Spring MVC exceptions (`MethodArgumentNotValidException`, `NoHandlerFoundException`, `HttpRequestMethodNotSupportedException`) and formats them cleanly as `ProblemDetail`."
              },
              {
                "question": "Why enable **`spring.mvc.problemdetails.enabled=true`** in Spring Boot 3 APIs automatically?",
                "answer": "It formats ALL built-in Spring MVC errors (`400`, `404`, `405`, `415`) cleanly into standardized RFC 7807 `application/problem+json` payloads (`type, title, status, detail, instance`) matching your `@RestControllerAdvice` format!"
              }
            ],
            usedInProduction: "• Standard error schema across OpenAPI 3 / Swagger contracts in modern Spring Boot 3 fintech and SaaS APIs.",
            relatedTopics: ["sb-global-exception-handling", "sb-bean-validation", "sb-spring-boot-3-migration"]
          }
        },
        {
          id: "sb-custom-validator",
          question: "How do you create a custom Constraint Annotation and ConstraintValidator in Spring Boot?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Create an annotation marked with `@Constraint(validatedBy = MyValidator.class)` (defining `message`, `groups`, and `payload` methods), then write a validator class implementing `ConstraintValidator<MyAnnotation, FieldType>` with your validation logic inside `isValid()`.",
            mentalModel: "Think of adding a custom security rule at check-in:\n• The `@ValidPhone` annotation is the sticker placed on the passport field.\n• The `PhoneValidator` class is the rule checker that inspects the string and returns `true` or `false`.",
            whatItIs: "**3 Simple Steps to Build One:**\n1. **Define the Annotation**: Annotate with `@Target({FIELD, PARAMETER})` (or `TYPE` for whole-object cross-field validation) + `@Retention(RUNTIME)` + `@Constraint(validatedBy = ...)`. Include standard `message()`, `groups()`, and `payload()`.\n2. **Implement `ConstraintValidator<A, T>`**: Put validation logic in `isValid(value, context)`. **Note**: In Spring Boot, `ConstraintValidator` is automatically a Spring bean — so you can even inject dependencies!\n3. **Handle `null` Cleanly**: Conventionally return `true` for `null` inside custom validators so `@NotNull` / `@NotBlank` controls nullability separately.",
            whyItExists: "• Built-in annotations (`@Email`, `@Size`) cannot check custom business formats like valid IBANs, E.164 phone formats, or cross-field rules (`endDate > startDate`).",
            codeDemo: {
              language: "java",
              code: "// 1. Custom Validation Annotation\n@Target({ElementType.FIELD})\n@Retention(RetentionPolicy.RUNTIME)\n@Constraint(validatedBy = PhoneValidator.class)\npublic @interface ValidPhone {\n    String message() default \"Phone must be E.164 format (e.g. +14155552671)\";\n    Class<?>[] groups() default {};\n    Class<? extends Payload>[] payload() default {};\n}\n\n// 2. Validator Implementation\npublic class PhoneValidator implements ConstraintValidator<ValidPhone, String> {\n    @Override\n    public boolean isValid(String phone, ConstraintValidatorContext ctx) {\n        if (phone == null) return true; // Let @NotBlank enforce required check separately\n        return phone.matches(\"^\\\\+[1-9]\\\\d{6,14}$\");\n    }\n}",
              explanation: "Returning `true` when `phone == null` is a standard Jakarta Validation best practice so optional fields don't accidentally fail `@ValidPhone`."
            },
            tradeoffs: "• **Avoid DB calls inside validators if possible**: Injecting a repository into a validator works in Spring, **but** under high traffic it hits the database before your `@Transactional` service even runs.\n• Keep custom validators fast and stateless (regex, checksums, cross-field date checks).",
            followUpQuestions: [
              {
                "question": "How do you validate across two fields (e.g. startDate < endDate)?",
                "answer": "• Target `ElementType.TYPE` on the class itself and implement `ConstraintValidator<ValidDateRange, BookingRequest>`.\n• Inside `isValid(BookingRequest req, ...)`, compare `req.startDate().isBefore(req.endDate())`."
              },
              {
                "question": "How do you validate cross-field invariants (`endDate` strictly after `startDate`) cleanly in Jakarta Validation?",
                "answer": "Define a **Class-Level (`ElementType.TYPE`) Custom Constraint Annotation** (`@ValidDateRange`) reading both `record.startDate()` and `record.endDate()` inside `ConstraintValidator<ValidDateRange, BookingRequest>`!"
              }
            ],
            usedInProduction: "• Used to validate payment IBANs, Luhn credit card checksums, GST/tax IDs, and date windows cleanly on API DTOs.",
            relatedTopics: ["sb-bean-validation", "sb-global-exception-handling"]
          }
        },
        {
          id: "sb-response-entity-status",
          question: "What is the difference between ResponseEntity<T>, @ResponseStatus, and returning raw DTOs from controller methods?",
          difficulty: "Easy",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Returning a **raw DTO** always responds with `200 OK` and default headers. **`@ResponseStatus`** sets one fixed status code (like `201` or `204`). **`ResponseEntity<T>`** gives full dynamic control over HTTP status code, custom headers (`Location`, `ETag`), cookies, and body inside one response.",
            mentalModel: "Think of mailing letters:\n• **Raw DTO**: Standard envelope with regular postage (`200 OK`).\n• **`@ResponseStatus`**: Stamping a fixed label like CONFIRMED 201 on the envelope.\n• **`ResponseEntity<T>`**: Custom courier package where your code chooses express/standard tier, custom headers, and exact contents dynamically.",
            whatItIs: "**When to Use Each:**\n• **Raw DTO (`UserDto`)**: Quick simple `GET` endpoints that always return `200 OK`.\n• **`@ResponseStatus(HttpStatus.NO_CONTENT)`**: Simple `DELETE` or void commands that always return one fixed code (`204`).\n• **`ResponseEntity<T>` (Most Flexible)**: When status code depends on runtime logic (found -> `200`, missing -> `404`), returning `201 Created` + `Location` header, or streaming file downloads with `Content-Disposition`.",
            whyItExists: "• REST APIs rely heavily on HTTP status codes (`201`, `204`, `304`, `404`) and headers (`ETag`, `Cache-Control`, `Location`) rather than always returning `200 OK` for everything.",
            comparisonTable: {
              title: "Raw DTO vs @ResponseStatus vs ResponseEntity<T>",
              headers: ["Option", "HTTP Status", "Custom Headers (`Location`, `ETag`)", "Best For"],
              rows: [
                ["Raw DTO (`UserDto`)", "Always `200 OK`", "❌ Cannot set", "Simple read `GET` endpoints"],
                ["`@ResponseStatus`", "Fixed at compile time", "❌ Cannot set", "`DELETE` -> `204`, custom exceptions"],
                ["`ResponseEntity<T>`", "Dynamic (`if/else`)", "✅ Full header & cookie control", "`POST` (`201` + URL), File download, Conditional `GET`"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// 1. ResponseEntity: dynamic status + custom headers (e.g. file download)\n@GetMapping(\"/invoices/{id}/pdf\")\npublic ResponseEntity<byte[]> downloadPdf(@PathVariable Long id) {\n    byte[] pdf = invoiceService.renderPdf(id);\n    return ResponseEntity.ok()\n        .header(HttpHeaders.CONTENT_DISPOSITION, \"attachment; filename=invoice-\" + id + \".pdf\")\n        .contentType(MediaType.APPLICATION_PDF)\n        .body(pdf);\n}\n\n// 2. @ResponseStatus: clean shorthand for fixed 204 No Content delete\n@DeleteMapping(\"/invoices/{id}\")\n@ResponseStatus(HttpStatus.NO_CONTENT)\npublic void deleteInvoice(@PathVariable Long id) {\n    invoiceService.delete(id);\n}",
              explanation: "`ResponseEntity.ok()...body(...)` uses a fluent builder so you can set HTTP status, headers, MIME content-type, and response body in one readable chain."
            },
            tradeoffs: "• **Warning**: Never return HTTP `200 OK` with `{\"error\": \"not found\"}` inside the JSON body — use proper `404 Not Found` via `ResponseEntity.notFound().build()` or exceptions so monitoring tools & clients detect errors accurately.",
            followUpQuestions: [
              {
                "question": "How do you support HTTP ETag caching using ResponseEntity?",
                "answer": "• Return `ResponseEntity.ok().eTag(version).body(dto)`.\n• Spring can automatically compare the client's `If-None-Match` header and return `304 Not Modified` with zero body!"
              },
              {
                "question": "When returning `ResponseEntity.created(uri).body(dto)`, why set explicit **`Location`** headers cleanly?",
                "answer": "REST maturity & OpenAPI clients read `HTTP 201 Created + Location: /api/v1/orders/88` directly to locate created resources programmatically without hardcoding client URL builders."
              }
            ],
            usedInProduction: "• `ResponseEntity` is used on `POST` creation (`201`), conditional reads (`304`), and binary exports (`PDF`/`CSV`)\n• Simple reads and deletes use raw DTO or `@ResponseStatus`.",
            relatedTopics: ["sb-rest-1", "sb-controller-vs-restcontroller"]
          }
        }
      ]
    },
    {
      id: "async-reactive-web",
      title: "Async, HTTP Clients & Virtual Threads",
      questions: [
        {
          id: "sb-async-task-executor",
          question: "How does @Async work in Spring Boot, how do you configure a ThreadPoolTaskExecutor, and how do you propagate MDC context?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`@Async` runs a method on a background thread immediately without blocking the caller (enable via `@EnableAsync`). Always define a bounded `ThreadPoolTaskExecutor` (the default `SimpleAsyncTaskExecutor` never reuses threads!) and attach a `TaskDecorator` so logging `traceId`/SecurityContext copies onto the worker thread.",
            mentalModel: "Think of dropping a letter in a priority mailbox:\n• Instead of standing at the desk for 5 seconds while an email sends (`blocking`), `@Async` hands the task to a background worker (`ThreadPoolTaskExecutor`) and returns a tracking slip (`CompletableFuture`) immediately.\n• **`TaskDecorator`** photocopies your tracking badge (`MDC traceId`) onto the worker before they start.",
            whatItIs: "**4 Essentials to Get `@Async` Right in Production:**\n1. **Enable It**: Add `@EnableAsync` on a `@Configuration` class.\n2. **Custom Bounded Thread Pool**: Without a custom `Executor` bean in Boot 2/older configs (or defaults), unmanaged threads or queue exhaustion can occur. Configure `corePoolSize`, `maxPoolSize`, `queueCapacity`, and `CallerRunsPolicy`.\n3. **Propagate `MDC` / `SecurityContext` via `TaskDecorator`**: Worker threads don't inherit the HTTP thread's `ThreadLocal` variables! Copy `MDC.getCopyOfContextMap()` in a `TaskDecorator` and clear it in `finally`.\n4. **Mind AOP Proxy Rules**: Must be `public`, called from another bean (no `this.` self-invocation!), and handle exceptions via `CompletableFuture` or `AsyncUncaughtExceptionHandler`.",
            whyItExists: "• Keeps slow non-critical tasks (emails, webhooks, analytics, PDF generation) from slowing down customer HTTP response times.",
            flowDiagram: {
              title: "How @Async + MdcTaskDecorator Executes Background Work",
              subtitle: "Non-blocking handoff from HTTP worker thread to custom ThreadPoolTaskExecutor",
              steps: [
                { step: 1, title: "Controller Calls notificationService.sendEmail()", desc: "Caller hits the Spring AOP Async Proxy", icon: "📞" },
                { step: 2, title: "MdcTaskDecorator Captures TraceId & SecurityContext", desc: "Copies ThreadLocal values from HTTP thread", icon: "📋", highlight: true },
                { step: 3, title: "Submits Task to ThreadPoolTaskExecutor", desc: "Bounded queue + core/max threads", icon: "⚙️" }
              ],
              branches: {
                condition: "What Happens on Each Thread Now?",
                options: [
                  {
                    label: "HTTP Request Thread",
                    badgeText: "⚡ RETURNS IMMEDIATELY",
                    description: "Zero wait for slow SMTP / webhook",
                    color: "green",
                    steps: [
                      { step: "4a", title: "Returns HTTP 202 / CompletableFuture", desc: "User gets instant response in < 10ms", icon: "🚀" }
                    ]
                  },
                  {
                    label: "Background Worker Thread",
                    badgeText: "🔄 RUNS IN PARALLEL",
                    description: "Restores MDC traceId -> sends email -> clears MDC",
                    color: "blue",
                    steps: [
                      { step: "4b", title: "Executes Email / Cleanup Safely", desc: "Logs show exact same traceId as parent request!", icon: "✉️" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "@Configuration\n@EnableAsync\npublic class AsyncConfig {\n    @Bean(name = \"mailExecutor\")\n    public Executor mailExecutor() {\n        ThreadPoolTaskExecutor exec = new ThreadPoolTaskExecutor();\n        exec.setCorePoolSize(10);\n        exec.setMaxPoolSize(30);\n        exec.setQueueCapacity(200);\n        exec.setThreadNamePrefix(\"mail-async-\");\n        exec.setTaskDecorator(new MdcTaskDecorator()); // Keeps traceId in logs!\n        exec.setRejectedExecutionHandler(new ThreadPoolExecutor.CallerRunsPolicy());\n        exec.initialize();\n        return exec;\n    }\n\n    static class MdcTaskDecorator implements TaskDecorator {\n        @Override\n        public Runnable decorate(Runnable task) {\n            Map<String, String> mdc = MDC.getCopyOfContextMap();\n            return () -> {\n                try { if (mdc != null) MDC.setContextMap(mdc); task.run(); }\n                finally { MDC.clear(); }\n            };\n        }\n    }\n}\n\n// Usage: @Async(\"mailExecutor\") public CompletableFuture<Void> sendReceipt(...) { ... }",
              explanation: "`CallerRunsPolicy` provides safe backpressure if all 30 threads and 200 queue slots fill up, stopping `OutOfMemoryError` crashes."
            },
            tradeoffs: "• **Silent Exceptions on `void`**: If an `@Async void` method throws an exception, the caller never sees it — register an `AsyncUncaughtExceptionHandler` (or return `CompletableFuture`).\n• **Self-invocation fails**: Calling `this.sendAsync()` inside the same class runs synchronously on the current thread.",
            followUpQuestions: [
              {
                "question": "Why is default SimpleAsyncTaskExecutor dangerous if not overridden?",
                "answer": "• It does **not** pool or reuse threads — it spawns a brand-new OS thread for every single call, which can cause `OutOfMemoryError` under burst traffic (or virtual threads must be explicitly enabled in Boot 3.2+)."
              },
              {
                "question": "What silent data drop risk hits `@Async` without configuring a custom **`AsyncUncaughtExceptionHandler`** cleanly?",
                "answer": "If an `@Async void sendEmail()` throws an unhandled exception, no caller exists to catch it—logging vanishes or dies quietly unless `AsyncConfigurer` wires custom error alerts + Dead-Letter fallback!"
              }
            ],
            usedInProduction: "• Powers non-blocking receipt emails, webhook retries, and audit logging across e-commerce platforms while keeping full distributed `traceId` logs.",
            relatedTopics: ["sb-aop-internals", "sb-virtual-threads-boot32", "sb-distributed-tracing-micrometer"]
          }
        },
        {
          id: "sb-resttemplate-vs-webclient",
          question: "What is the difference between RestTemplate, WebClient, and the modern RestClient in Spring Boot 3.2+?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`RestTemplate` is the legacy synchronous HTTP client (in maintenance mode). `WebClient` is non-blocking/reactive (requires `spring-boot-starter-webflux`). **`RestClient`** (added in Spring Boot 3.2) is the new recommended replacement for `RestTemplate`: fluent, readable synchronous calls without needing WebFlux — and works great with `@HttpExchange` interfaces.",
            mentalModel: "Think of phones:\n• **`RestTemplate`**: Old clunky rotary phone (works, legacy).\n• **`WebClient`**: Asynchronous multi-line dispatch center (powerful non-blocking, steeper learning curve).\n• **`RestClient`**: Sleek modern smartphone with `WebClient`'s fluent syntax and `RestTemplate`'s simple synchronous coding style.",
            whatItIs: "**Which One Should You Pick?**\n• **Use `RestClient` (Default in Spring Boot 3.2+)**: For regular Spring MVC apps (especially with Java 21 Virtual Threads). Clean fluent API, zero WebFlux complexity.\n• **Use `@HttpExchange` HTTP Interfaces**: Declare a Java interface (`@GetExchange(\"/users/{id}\")`) and Spring generates the `RestClient` / `WebClient` proxy automatically (just like OpenFeign!).\n• **Use `WebClient`**: When building a Reactive WebFlux app (`Mono` / `Flux`) or streaming responses.\n• **Avoid `RestTemplate` in new projects**: Still supported for old codebases, but gets no new features.",
            whyItExists: "• Developers loved `WebClient`'s clean fluent `.get().uri().retrieve().body()` API, but hated importing Reactor/WebFlux dependencies just to call another REST API synchronously.",
            comparisonTable: {
              title: "RestTemplate vs WebClient vs RestClient (Boot 3.2+)",
              headers: ["Client", "Execution Style", "Dependency Required", "Recommendation"],
              rows: [
                ["`RestTemplate`", "Blocking synchronous", "`spring-boot-starter-web`", "Legacy only (maintenance mode)"],
                ["`WebClient`", "Non-blocking Reactive", "`spring-boot-starter-webflux`", "Reactive apps & streaming"],
                ["`RestClient`", "Synchronous (Virtual Threads ready)", "`spring-boot-starter-web`", "**Best default in Boot 3.2+**"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// ✅ 1. Modern RestClient (Spring Boot 3.2+)\n@Service\npublic class PricingClient {\n    private final RestClient restClient;\n\n    public PricingClient(RestClient.Builder builder) {\n        this.restClient = builder.baseUrl(\"https://pricing.internal\").build();\n    }\n\n    public PriceDto getPrice(String sku) {\n        return restClient.get()\n            .uri(\"/api/prices/{sku}\", sku)\n            .retrieve()\n            .body(PriceDto.class);\n    }\n}\n\n// ✅ 2. Even cleaner: Declarative @HttpExchange Interface!\n// public interface PricingApi {\n//     @GetExchange(\"/api/prices/{sku}\") PriceDto getPrice(@PathVariable String sku);\n// }",
              explanation: "Always inject `RestClient.Builder` (not `RestClient.create()`) so Micrometer tracing headers (`traceId`), metrics, and message converters stay auto-configured."
            },
            tradeoffs: "• **Important Boot Rule**: Never build `RestClient.create()` statically inside a method if you want distributed tracing — always build from Spring's injected `RestClient.Builder`!\n**Always configure timeouts:**\n• Default JDK clients can wait forever\n• Configure connect and read timeouts (`JdkClientHttpRequestFactory` / `HttpComponentsClientHttpRequestFactory`).",
            followUpQuestions: [
              {
                "question": "What are Spring 6 @HttpExchange HTTP Interfaces?",
                "answer": "• Built-in declarative clients (like OpenFeign) using `@GetExchange` / `@PostExchange` on an interface, backed at runtime by `RestClient` or `WebClient` via `HttpServiceProxyFactory`."
              },
              {
                "question": "Why does blocking **`WebClient.block()`** inside a Reactive WebFlux pipeline crash performance worse than plain `RestClient`?",
                "answer": "Calling `.block()` pins precious Netty event-loop threads (`throwing UnsupportedOperationException on WebFlux threads`) cleanly breaking non-blocking I/O—use `RestClient` on MVC/Virtual Threads vs pure `.flatMap()` reactive chains on WebFlux!"
              }
            ],
            usedInProduction: "• Teams upgrading to Spring Boot 3.2+ migrate `RestTemplate` and OpenFeign clients to `RestClient` + `@HttpExchange` for simpler dependencies and Virtual Threads compatibility.",
            relatedTopics: ["sb-openfeign-http-exchange", "sb-virtual-threads-boot32", "sb-spring-webflux-reactive"]
          }
        },
        {
          id: "sb-spring-webflux-reactive",
          question: "What are the core differences between Spring MVC (Servlet) and Spring WebFlux (Reactive)?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "**Spring MVC** uses blocking I/O with one thread per HTTP request (Tomcat). **Spring WebFlux** uses a non-blocking event loop (Netty) with `Mono`/`Flux` so a tiny pool of threads handles thousands of slow concurrent network calls without waiting.",
            mentalModel: "Think of restaurant waiters:\n• **Spring MVC**: One dedicated waiter stands silently by your table until the kitchen cooks your food (1 thread per request).\n• **Spring WebFlux**: One waiter takes 50 orders in a minute, drops them with the kitchen, and handles other tables until buzzers notify which dish is ready (Event Loop).",
            whatItIs: "**Core Technical Differences:**\n• **Spring MVC**: Built on Jakarta Servlets (Tomcat). Uses standard blocking JDBC & JPA. Simple debugging stack traces.\n• **Spring WebFlux**: Built on Project Reactor (`Mono` for 0..1 item, `Flux` for 0..N stream) + Netty event loop. Requires non-blocking drivers (`R2DBC`, Reactive Mongo/Redis, `WebClient`).\n• **Golden Rule of WebFlux**: **Never block the Netty event loop thread!** One blocking JDBC call, `.block()`, or `Thread.sleep()` can freeze hundreds of users at once.",
            whyItExists: "• Before Java 21 Virtual Threads, OS platform threads cost ~1MB each — WebFlux allowed gateways and streaming backends to handle 50,000+ concurrent idle connections on minimal RAM.",
            comparisonTable: {
              title: "Spring MVC vs Spring WebFlux",
              headers: ["Dimension", "Spring MVC", "Spring WebFlux"],
              rows: [
                ["Execution Model", "Thread-per-request (Blocking)", "Event loop (Non-blocking Reactor)"],
                ["Server Engine", "Tomcat / Undertow / Jetty", "Netty (default)"],
                ["Data Access", "JPA / Hibernate / JDBC", "R2DBC / Reactive Mongo & Redis (No JPA!)"],
                ["Return Types", "`UserDto`, `List<UserDto>`", "`Mono<UserDto>`, `Flux<UserDto>`"],
                ["Best For", "90% CRUD microservices (esp. w/ Virtual Threads)", "Spring Cloud Gateway, SSE/WebSocket streaming"]
              ]
            },
            flowDiagram: {
              title: "MVC Thread-Per-Request vs WebFlux Event Loop",
              subtitle: "Comparing how both stacks wait for a slow 200ms database/API call",
              steps: [
                { step: 1, title: "1,000 Concurrent Slow API Requests Arrive", desc: "Each request takes 200ms waiting on DB / downstream network", icon: "🌊" }
              ],
              branches: {
                condition: "Which Web Stack Is Running?",
                options: [
                  {
                    label: "Spring MVC (Classic Threads)",
                    badgeText: "⚠️ THREAD POOL BOUND",
                    description: "Default 200 Tomcat threads",
                    color: "amber",
                    steps: [
                      { step: "2a", title: "200 Threads Block Waiting; 800 Queue", desc: "Unless Java 21 Virtual Threads are enabled!", icon: "⏳" }
                    ]
                  },
                  {
                    label: "Spring WebFlux (Netty Event Loop)",
                    badgeText: "✅ ZERO THREAD BLOCKING",
                    description: "~8 CPU Event Loop Threads",
                    color: "green",
                    steps: [
                      { step: "2b", title: "Event Loop Registers Callback & Moves On", desc: "Fires Mono/Flux signal cleanly when I/O completes", icon: "⚡" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "@RestController\n@RequestMapping(\"/api/reactive/stocks\")\npublic class StockController {\n    private final StockService stockService;\n    public StockController(StockService stockService) { this.stockService = stockService; }\n\n    // Returns 0..1 item asynchronously\n    @GetMapping(\"/{symbol}\")\n    public Mono<StockQuote> getQuote(@PathVariable String symbol) {\n        return stockService.fetchQuote(symbol);\n    }\n\n    // Streams infinite live updates without blocking threads\n    @GetMapping(value = \"/stream\", produces = MediaType.TEXT_EVENT_STREAM_VALUE)\n    public Flux<StockQuote> streamPrices() {\n        return stockService.livePriceStream();\n    }\n}",
              explanation: "Nothing runs until someone subscribes (`Netty` subscribes automatically for controller return values). Never call `.block()` inside WebFlux controllers!"
            },
            tradeoffs: "• **Complexity cost**: WebFlux code (`flatMap`, `zip`, `switchIfEmpty`), debugging stack traces, and MDC `ThreadLocal` context propagation are much harder to maintain.\n• **Modern shift**: With **Java 21 Virtual Threads**, regular Spring MVC matches WebFlux's high I/O concurrency while keeping simple synchronous Java code!",
            followUpQuestions: [
              {
                "question": "Can you use Spring Data JPA / Hibernate inside Spring WebFlux?",
                "answer": "• **No!** Standard JDBC & JPA block the calling thread waiting on DB sockets, starving Netty's tiny event-loop pool.\n• Use **Spring Data R2DBC** or Reactive NoSQL drivers if choosing WebFlux."
              },
              {
                "question": "Why did Java 21 **Virtual Threads (`Project Loom`)** eliminate 80% of reasons teams forced themselves onto WebFlux?",
                "answer": "Teams endured painful Flux stack traces & R2DBC driver limits solely to scale beyond 200 Tomcat threads—with `spring.threads.virtual.enabled=true`, synchronous MVC JDBC code now scales cleanly to tens of thousands of connections with crystal-clear stack traces!"
              }
            ],
            usedInProduction: "• Powers **Spring Cloud Gateway** and high-concurrency streaming telemetry services\n• Standard business CRUD apps stay on Spring MVC + Virtual Threads.",
            relatedTopics: ["sb-virtual-threads-boot32", "sb-spring-cloud-gateway", "sb-server-sent-events"]
          }
        },
        {
          id: "sb-server-sent-events",
          question: "How do you implement Server-Sent Events (SSE) and real-time streaming in Spring Boot?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Server-Sent Events (SSE) push live updates from Server -> Client over a single long-lived HTTP connection. In **Spring MVC**, return an `SseEmitter`; in **Spring WebFlux**, return `Flux<ServerSentEvent<T>>` with `produces = MediaType.TEXT_EVENT_STREAM_VALUE`.",
            mentalModel: "Think of a one-way live sports ticker:\n• You open the browser (`GET /events`) once and keep listening.\n• Whenever a goal is scored, the server pushes a message down that same open HTTP pipe (unlike WebSockets, the client doesn't push data back over it).",
            whatItIs: "**SSE vs WebSockets — Simple Distinction:**\n• **SSE (One-Way: Server -> Client)**:\n  - Runs over plain HTTP/1.1 or HTTP/2 (works cleanly through corporate firewalls & load balancers).\n  - Browser `EventSource` **auto-reconnects** automatically if the network drops.\n  - Ideal for: **AI ChatGPT token streaming**, live order tracking, notifications, stock tickers.\n• **WebSockets (Two-Way Full Duplex)**:\n  - Separate `ws://` protocol upgrade.\n  - Ideal only when both client and server send high-frequency binary/text messages (e.g., chat apps, multiplayer games).",
            whyItExists: "• Avoids wasteful HTTP polling every 1 second AND avoids complex WebSocket infrastructure when only server-to-client updates are needed.",
            comparisonTable: {
              title: "SSE vs WebSockets vs Short Polling",
              headers: ["Protocol", "Direction", "Auto-Reconnect", "Best Use Case"],
              rows: [
                ["Server-Sent Events (SSE)", "Server -> Client (1-way)", "✅ Native in browser", "AI LLM token streaming, order status, alerts"],
                ["WebSockets", "Two-way (Full duplex)", "❌ Manual client logic", "Live team chat, collaborative whiteboards, gaming"],
                ["Short Polling", "Client asks every X sec", "N/A", "Very low-frequency dashboard refreshes"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "@RestController\npublic class OrderTrackingController {\n\n    @GetMapping(value = \"/api/orders/{id}/stream\", produces = MediaType.TEXT_EVENT_STREAM_VALUE)\n    public SseEmitter streamOrderStatus(@PathVariable String id) {\n        SseEmitter emitter = new SseEmitter(60_000L); // 60s timeout\n        Executors.newVirtualThreadPerTaskExecutor().execute(() -> {\n            try {\n                emitter.send(SseEmitter.event().name(\"status\").data(\"PREPARING\"));\n                Thread.sleep(1000);\n                emitter.send(SseEmitter.event().name(\"status\").data(\"OUT_FOR_DELIVERY\"));\n                emitter.complete();\n            } catch (Exception e) {\n                emitter.completeWithError(e);\n            }\n        });\n        return emitter;\n    }\n}",
              explanation: "`MediaType.TEXT_EVENT_STREAM_VALUE` tells Spring and Nginx/clients to keep the HTTP pipe open for streamed events (`data: ...\n\n`)."
            },
            tradeoffs: "• **HTTP/1.1 Connection Limit**: Browsers allow max ~6 open HTTP/1.1 connections per domain — enable **HTTP/2** (`server.http2.enabled=true`) so browsers multiplex dozens of SSE streams over 1 connection.\n• **Proxy buffering trap**: Nginx buffers responses by default — set header `X-Accel-Buffering: no` so live events appear instantly.",
            followUpQuestions: [
              {
                "question": "Why are SSE streams preferred over WebSockets for AI / LLM ChatGPT-style responses?",
                "answer": "• LLMs only stream tokens from Server -> Client after a single user POST/GET.\n• SSE works over standard HTTP/2, plays cleanly with API gateways & JWT headers, and needs zero WebSocket socket-upgrade complexity."
              },
              {
                "question": "Why must NGINX / Ingress proxies disable response buffering (`X-Accel-Buffering: no`) cleanly in front of Spring **`SseEmitter` / `Flux<ServerSentEvent>`** AI streams?",
                "answer": "Default proxy buffers hold `4–32KB` chunks cleanly before flushing bytes to browsers—turning smooth ChatGPT-style word-by-word token streaming into frozen 10-second chunks!"
              }
            ],
            usedInProduction: "• Powers OpenAI/LLM chat token streaming in Spring AI, food delivery order trackers, and real-time CI/CD log consoles.",
            relatedTopics: ["sb-spring-webflux-reactive", "sb-virtual-threads-boot32"]
          }
        },
        {
          id: "sb-virtual-threads-boot32",
          question: "How do Virtual Threads work in Spring Boot 3.2+ (Java 21) and how do they challenge the need for reactive programming?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Set **`spring.threads.virtual.enabled=true`** on Java 21 + Spring Boot 3.2+. Tomcat and `@Async` switch to lightweight JVM-managed Virtual Threads instead of heavy OS threads — so normal blocking code (JPA, JDBC, `RestClient`) scales to tens of thousands of concurrent users without rewriting your app into complex Reactive WebFlux.",
            mentalModel: "Think of delivery trucks vs agile couriers:\n• **Platform (OS) Thread (~1MB each)**: While waiting 100ms at a closed bridge (`DB/HTTP wait`), the entire truck sits blocking the lane.\n• **Virtual Thread (~few KB)**: When it hits a DB wait, the JVM instantly **unmounts** the courier off the OS carrier thread so another courier uses the CPU — then remounts cleanly when the DB replies!",
            whatItIs: "**What Enabling One Line Does in Spring Boot 3.2+:**\n• Tomcat stops capping you at 200 heavy platform threads — every HTTP request gets its own cheap **Virtual Thread**.\n• `@Async` and `@Scheduled` switch seamlessly to Virtual Thread executors.\n• **What Does NOT Change (Why Teams Love It)**:\n  - Keep standard Spring MVC (`@RestController` returning `OrderDto`, NOT `Mono<OrderDto>`).\n  - Keep standard **Spring Data JPA / JDBC** and **RestClient**.\n  - Keep normal linear `try/catch` and readable Java stack traces!",
            whyItExists: "• Most backend APIs are I/O-bound (waiting on DBs, Redis, REST calls), not CPU-bound.\n• Teams wanted WebFlux-level concurrency without WebFlux's steep learning curve and R2DBC driver limitations.",
            flowDiagram: {
              title: "How Virtual Threads Scale Blocking Spring MVC + JPA",
              subtitle: "One line (`spring.threads.virtual.enabled=true`) avoids OS thread exhaustion",
              steps: [
                { step: 1, title: "Request Arrives on Fresh Virtual Thread", desc: "Costs ~kilobytes instead of 1MB OS stack", icon: "🚀" },
                { step: 2, title: "Controller Calls Blocking JPA / RestClient", desc: "Code looks 100% normal & synchronous!", icon: "☕" },
                { step: 3, title: "JVM Unmounts Virtual Thread During I/O Wait", desc: "Carrier OS thread immediately runs another Virtual Thread!", icon: "⚡", highlight: true },
                { step: 4, title: "DB/HTTP Responds -> JVM Remounts & Returns", desc: "Completes with full clean Java stack trace", icon: "✅" }
              ]
            },
            codeDemo: {
              language: "java",
              code: "// application.yml (Java 21 + Spring Boot 3.2+)\n// spring:\n//   threads:\n//     virtual:\n//       enabled: true\n\n@RestController\npublic class OrderController {\n    // Write simple, normal blocking code — scales across 10,000+ concurrent requests!\n    @GetMapping(\"/orders/{id}/summary\")\n    public OrderSummary getSummary(@PathVariable Long id) {\n        Order order = orderRepo.findById(id).orElseThrow();      // Blocking JPA (unmounts cleanly!)\n        Payment payment = paymentRestClient.getForOrder(id);    // Blocking HTTP (unmounts cleanly!)\n        return new OrderSummary(order, payment);\n    }\n}",
              explanation: "Do NOT pool Virtual Threads in a fixed `ThreadPool` — they are cheap and disposable (`one Virtual Thread per task`), and watch out for thread pinning inside `synchronized` blocks on Java 21."
            },
            tradeoffs: "• **Thread Pinning Danger (Java 21)**: Performing blocking I/O inside a `synchronized { ... }` block pins the Virtual Thread onto the OS carrier thread! Swap `synchronized` for **`ReentrantLock`** (Note: Java 24 JEP 491 fixes pinning!).\n• **Database Bottleneck Reminder**: Virtual Threads let your Tomcat server accept 10,000 simultaneous requests, **so make sure your HikariCP pool size & Postgres DB don't get overwhelmed**!\n• **Does NOT speed up CPU-bound work**: Image encoding or tight math loops still need real CPU cores.",
            followUpQuestions: [
              {
                question: "Does Java 21 Virtual Threads completely replace WebFlux?",
                answer: "• It replaces WebFlux for **90% of high-concurrency CRUD/API orchestration apps**.\n• WebFlux still wins for **reactive backpressure**, **SSE/WebSocket streaming pipelines**, and **Spring Cloud Gateway**."
              },
              {
                question: "Should you reuse/pool Virtual Threads with Executors.newFixedThreadPool?",
                answer: "• **Never!** Virtual threads are meant to be created fresh per task and discarded (`Executors.newVirtualThreadPerTaskExecutor()`). Use a **`Semaphore`** if you want to cap concurrency (e.g., max 20 calls to a partner API)."
              }
            ],
            usedInProduction: "• Netflix and enterprise Spring Boot 3.2+ Java 21 services adopt `spring.threads.virtual.enabled=true` to simplify microservices while maintaining high I/O concurrency.",
            relatedTopics: ["sb-spring-webflux-reactive", "sb-async-task-executor", "sb-hikaricp-connection-pool"]
          }
        }
      ]
    }
  ]
};
