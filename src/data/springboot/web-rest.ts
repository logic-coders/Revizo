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
            quickAnswer: "`DispatcherServlet` is Spring MVC's single front controller that receives every HTTP request, asks `HandlerMapping` which controller method matches, runs interceptors and validation, converts JSON via `HttpMessageConverter`, and routes any errors to `@RestControllerAdvice`.",
            mentalModel: "Imagine a busy hospital reception desk (`DispatcherServlet`). Every visitor (`HTTP Request`) first walks through security checkpoints (`Servlet Filters`), then reception checks the directory (`HandlerMapping`) to send them to the right doctor (`@RestController`), while a translator (`HttpMessageConverter`) converts forms to and from JSON.",
            whatItIs: "**Step-by-Step Request Lifecycle (Tracing `GET /api/v1/orders/5`):**\n1. **Servlet Filters Run First**: Tomcat passes the incoming request through Servlet Filters (such as CORS, Spring Security JWT validation, and request logging) before Spring MVC sees it.\n2. **`DispatcherServlet` Takes Over**: As the central front controller mapped to `/`, `DispatcherServlet` coordinates the rest of the pipeline.\n3. **`HandlerMapping` Finds the Target Method**: Looks up which `@RestController` method matches `GET` + `/api/v1/orders/{id}` and returns a `HandlerExecutionChain`.\n4. **`HandlerInterceptor.preHandle()` Runs**: Pre-controller Spring interceptors execute (for example, audit checks or timing start).\n5. **Argument Binding & Validation**: `HandlerAdapter` binds `@PathVariable id = 5`, uses Jackson (`HttpMessageConverter`) to parse any `@RequestBody` JSON into a DTO, and enforces `@Valid` rules.\n6. **Controller -> Service -> Repository**: `OrderController.getOrder(5)` calls `OrderService`, which fetches data and returns an `OrderDto`.\n7. **Response Serialization & Cleanup**: Jackson serializes `OrderDto` into `application/json`, or `@RestControllerAdvice` formats any thrown exception via `HandlerExceptionResolver`, and `afterCompletion()` cleans up.",
            whyItExists: "Without a single front controller, Java web applications needed separate `HttpServlet` subclasses and manual `web.xml` mappings for every URL, forcing teams to duplicate routing, JSON parsing, validation, and error handling across endpoints.",
            internalWorking: "1. `DispatcherServlet.doDispatch()` loops through registered `HandlerMapping` beans (`RequestMappingHandlerMapping`) to resolve a `HandlerMethod` and its `HandlerInterceptor` chain.\n2. It picks a `HandlerAdapter` (`RequestMappingHandlerAdapter`), which invokes `HandlerMethodArgumentResolver` and `HttpMessageConverter` to populate parameters.\n3. After the controller returns, `RequestResponseBodyMethodProcessor` writes the response body via Jackson (or `HandlerExceptionResolver` catches exceptions) before `afterCompletion()` fires in reverse interceptor order.",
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
              explanation: "`DispatcherServlet` automatically binds `{id}` to `Long` and uses Jackson's `HttpMessageConverter` to serialize `OrderDto` into `application/json`."
            },
            tradeoffs: "• **Centralized Pipeline vs Filter Boundary**: `DispatcherServlet` unifies routing, validation, and `@RestControllerAdvice` error handling, **but** exceptions thrown in outer Servlet Filters happen before it and never reach `@RestControllerAdvice`.\n• **Thread-Per-Request Model**: Standard MVC blocks one thread per request, though enabling Java 21 Virtual Threads removes platform-thread bottlenecks without switching to WebFlux.",
            followUpQuestions: [
              {
                "question": "Why can't @RestControllerAdvice catch exceptions thrown inside a Filter?",
                "answer": "`@RestControllerAdvice` operates inside `DispatcherServlet` via `HandlerExceptionResolver`. Servlet Filters run in an outer layer before the request reaches `DispatcherServlet`, so filter exceptions bypass controller advice unless forwarded to `HandlerExceptionResolver`."
              },
              {
                "question": "What triggers `NoHandlerFoundException` (`404`) vs `HttpRequestMethodNotSupportedException` (`405`) inside `DispatcherServlet`?",
                "answer": "`HandlerMapping` matches the URL path first: if no route matches the URL, Spring returns `404` (or throws `NoHandlerFoundException` when configured); if the URL matches but the HTTP verb is wrong—such as sending `POST` to a `@GetMapping`—Spring throws `HttpRequestMethodNotSupportedException` (`405 Method Not Allowed`)."
              }
            ],
            usedInProduction: "Spring MVC's `DispatcherServlet` powers high-throughput enterprise REST microservices behind Kubernetes Ingress, NGINX, and Envoy proxies.",
            importantTakeaways: [
              "Servlet Filters run outside `DispatcherServlet`; `HandlerInterceptor` and `@RestControllerAdvice` run inside it.",
              "`HandlerMapping` resolves the endpoint, `HandlerAdapter` binds JSON/DTOs, and `HttpMessageConverter` serializes responses.",
              "Filter exceptions never reach `@RestControllerAdvice` automatically—delegate them via `HandlerExceptionResolver` if needed."
            ],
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
            quickAnswer: "A Servlet `Filter` runs first in Tomcat before `DispatcherServlet` (ideal for security, CORS, and logging). `OncePerRequestFilter` guarantees that filter runs strictly once per request, while `HandlerInterceptor` runs inside Spring MVC right around controller methods.",
            mentalModel: "Think of airport security versus the boarding gate: a Servlet `Filter` is terminal security at the main entrance (running before Spring MVC sees the request), while a `HandlerInterceptor` is the gate agent standing right at your flight door who knows the exact controller and method (`HandlerMethod`) you are boarding.",
            whatItIs: "**Exact Onion-Ring Execution Order:**\n1. **Servlet `Filter` (`doFilter` entry)**: Outer Tomcat layer runs first (security, CORS, MDC trace ID).\n2. **`DispatcherServlet`**: Matches the URL to a controller.\n3. **`HandlerInterceptor.preHandle()`**: Runs inside Spring MVC right before the controller; returning `false` aborts execution.\n4. **`@RestController` Method**: Executes your endpoint logic.\n5. **`HandlerInterceptor.postHandle()`**: Runs right after the controller returns (skipped if an exception occurred).\n6. **`HandlerInterceptor.afterCompletion()`**: Runs after the response is written, even on exceptions.\n7. **Servlet `Filter` (exit)**: Runs after `chain.doFilter()` returns, making `finally { MDC.clear(); }` essential.\n\n**Why `OncePerRequestFilter` Exists:**\n• In the Jakarta Servlet specification, internal forwards or error dispatches (such as forwarding to `/error`) can invoke a regular `Filter` twice for one HTTP request.\n• Extending `OncePerRequestFilter` marks a request attribute on the first pass so your JWT check or trace setup executes strictly once.",
            whyItExists: "Cross-cutting concerns like authentication, correlation-ID logging, CORS, and audit timing should not be duplicated inside every controller method. Knowing where Filters vs Interceptors execute prevents subtle bugs with missing `MDC` logs, double auth checks, or uncaught exceptions.",
            internalWorking: "1. Tomcat assembles an `ApplicationFilterChain` containing all registered Servlet Filters (including Spring Security's `FilterChainProxy`) with `DispatcherServlet` at the center.\n2. `OncePerRequestFilter` checks a request attribute (`getAlreadyFilteredAttributeName()`) before calling `doFilterInternal()`, skipping duplicate invocations on `FORWARD` or `ERROR` dispatches.\n3. Once inside `DispatcherServlet`, `HandlerExecutionChain` runs `preHandle()` on matching `HandlerInterceptor`s, invokes the `HandlerMethod`, and unwinds via `postHandle()` and `afterCompletion()`.",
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
              explanation: "Always place `MDC.clear()` inside a `finally` block in Filters—Tomcat reuses worker threads across requests, so skipping cleanup leaks trace IDs between users."
            },
            tradeoffs: "• **`OncePerRequestFilter` vs `HandlerInterceptor`**: Use `OncePerRequestFilter` for security, CORS, compression, request-body wrapping, and MDC tracing so it wraps the entire request.\n• **When Interceptor Wins**: Choose `HandlerInterceptor` when you need Spring MVC `HandlerMethod` metadata (custom annotations on controller methods) or want thrown exceptions caught by `@RestControllerAdvice`.",
            followUpQuestions: [
              {
                "question": "How do you control execution order when you have multiple Filters?",
                "answer": "Wrap each filter in a `FilterRegistrationBean` and call `.setOrder(1)` (or annotate the component with `@Order`). Inside Spring Security, position custom filters explicitly using `http.addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)`."
              },
              {
                "question": "Why should Request Body Caching (`ContentCachingRequestWrapper`) happen inside a Servlet Filter rather than a `HandlerInterceptor`?",
                "answer": "Servlet `InputStream` payloads can only be read once, and Jackson consumes the stream before or during argument binding inside `DispatcherServlet`. Wrapping the request in a Servlet Filter captures the raw bytes upfront for audit logging or HMAC signature checks."
              }
            ],
            usedInProduction: "Spring Security runs as a `FilterChainProxy` (a Servlet Filter), while custom controller-level metrics, tenant tags, and audit annotations use `HandlerInterceptor`.",
            importantTakeaways: [
              "Execution order is Filter entry -> `DispatcherServlet` -> `preHandle()` -> Controller -> `postHandle()` -> `afterCompletion()` -> Filter exit.",
              "Prefer `OncePerRequestFilter` over raw `Filter` so internal `/error` or forward dispatches never run logic twice.",
              "Always clear `MDC` or `ThreadLocal` state in a `finally` block after `chain.doFilter()`."
            ],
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
            quickAnswer: "Annotate controllers with `@RestController` and a versioned `@RequestMapping(\"/api/v1/...\")`, validate Java Record DTO inputs with `@Valid`, delegate business logic to a `@Service`, and return `ResponseEntity<T>` with explicit HTTP status codes (`200`, `201`, `204`, `404`).",
            mentalModel: "Think of a restaurant host: the controller greets the guest (`HTTP request`), checks the reservation details (`@Valid DTO`), passes the order to the kitchen (`@Service`), and delivers the finished plate (`ResponseEntity` JSON) with the right status code—without cooking the food itself.",
            whatItIs: "**5 Rules for Clean Production REST Controllers:**\n1. **Use `@RestController` + Versioned Base Path**: Combining `@Controller` and `@ResponseBody` serializes return values to JSON automatically; prefixing `/api/v1/...` protects existing clients during future updates.\n2. **Never Expose JPA Entities**: Accept and return immutable DTO Records (such as `CreateUserRequest` and `UserDto`) so database schema changes, lazy proxies, and private fields (`passwordHash`) never leak.\n3. **Match HTTP Verbs & Status Codes**:\n   • `GET` -> `200 OK` (or `404 Not Found`)\n   • `POST` -> `201 Created` with a `Location` header\n   • `PUT` / `PATCH` -> `200 OK` (`PUT` replaces the whole resource; `PATCH` updates partial fields)\n   • `DELETE` -> `204 No Content`\n4. **Validate Inputs at the Border**: Pair `@Valid` with Jakarta constraints (`@NotBlank`, `@Email`) so bad payloads return `400 Bad Request` before hitting the database.\n5. **Keep Controllers Thin**: Leave business rules, loops, and transactions in `@Service` classes.",
            whyItExists: "Returning raw JPA entities or embedding business and SQL logic directly in controllers creates tight coupling, security leaks like mass assignment, and brittle APIs that break mobile and web clients whenever a table column changes.",
            codeDemo: {
              language: "java",
              code: "@RestController\n@RequestMapping(\"/api/v1/users\")\npublic class UserController {\n    private final UserService userService;\n    public UserController(UserService userService) { this.userService = userService; }\n\n    @GetMapping(\"/{id}\")\n    public ResponseEntity<UserDto> getById(@PathVariable Long id) {\n        return userService.findById(id)\n            .map(ResponseEntity::ok)\n            .orElse(ResponseEntity.notFound().build());\n    }\n\n    @PostMapping\n    public ResponseEntity<UserDto> create(@Valid @RequestBody CreateUserRequest req) {\n        UserDto created = userService.create(req);\n        URI location = URI.create(\"/api/v1/users/\" + created.id());\n        return ResponseEntity.created(location).body(created); // 201 + Location header\n    }\n\n    @DeleteMapping(\"/{id}\")\n    @ResponseStatus(HttpStatus.NO_CONTENT) // 204 No Content\n    public void delete(@PathVariable Long id) {\n        userService.delete(id);\n    }\n}",
              explanation: "`ResponseEntity.created(location).body(created)` follows HTTP REST semantics by returning status `201 Created` alongside the `Location` header of the newly created user."
            },
            tradeoffs: "• **Thin Controllers + DTOs vs Returning Entities Directly**: Adding Record DTOs requires a small mapping step, **but** eliminates lazy-loading bugs, cyclic JSON errors, and accidental field exposure.\n• **Global Validation Handling**: Always pair `@Valid` with `@RestControllerAdvice` so validation failures return structured `400 Bad Request` JSON rather than default error pages.",
            followUpQuestions: [
              {
                question: "What is the difference between PUT and PATCH?",
                answer: "`PUT` is idempotent and replaces the entire resource representation (omitted fields are cleared or reset), whereas `PATCH` applies a partial update to only the fields included in the request."
              },
              {
                question: "Why should you never return a JPA @Entity directly from a controller?",
                answer: "Returning an entity risks `LazyInitializationException`, infinite JSON recursion on bidirectional relationships, leaking sensitive columns like `passwordHash`, and breaking API contracts whenever database columns change."
              }
            ],
            usedInProduction: "Companies like Stripe and Shopify build public payment APIs on thin controllers backed by strict DTO schemas, OpenAPI specs, and centralized exception advice.",
            importantTakeaways: [
              "Keep controllers strictly focused on HTTP routing, `@Valid` DTO binding, and status codes.",
              "Never expose JPA `@Entity` classes directly in request or response bodies.",
              "Use semantic HTTP methods and status codes (`201 + Location`, `204 No Content`, `404 Not Found`)."
            ],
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
            quickAnswer: "`@RestController` is a meta-annotation combining `@Controller` and `@ResponseBody`. Instead of resolving an HTML view template, Spring uses an `HttpMessageConverter` (typically Jackson) to serialize the returned Java object directly into JSON in the HTTP response body.",
            mentalModel: "Think of a restaurant kitchen: `@Controller` hands data to a designer who formats a printed HTML webpage via Thymeleaf, while `@RestController` packs the raw structured data straight into a JSON delivery box (`HttpMessageConverter`) with no HTML wrapper.",
            whatItIs: "**How `@RestController` Produces JSON Step by Step:**\n1. **Meta-Annotation**: `@RestController` applies `@ResponseBody` to every handler method in the class automatically.\n2. **`ViewResolver` Is Skipped**: When a method returns `OrderDto`, Spring's `RequestResponseBodyMethodProcessor` sees `@ResponseBody` and bypasses HTML template resolution.\n3. **`HttpMessageConverter` Selection**: Spring inspects the client's `Accept` header and the Java return type to choose the right converter:\n   • `MappingJackson2HttpMessageConverter`: Serializes DTOs and collections to `application/json` (and parses `@RequestBody` JSON on the way in).\n   • `StringHttpMessageConverter`: Writes plain `String` return values as `text/plain`.\n   • `ByteArrayHttpMessageConverter` / `ResourceHttpMessageConverter`: Streams binary files like PDFs or images.",
            whyItExists: "Modern REST backends and SPA/mobile APIs return JSON data rather than server-rendered HTML pages. Combining `@Controller` and `@ResponseBody` into `@RestController` removes repetitive annotations across dozens of endpoints.",
            internalWorking: "1. `RequestMappingHandlerAdapter` invokes the controller method and passes the return value through a list of `HandlerMethodReturnValueHandler` implementations.\n2. `RequestResponseBodyMethodProcessor` handles any class or method annotated with `@ResponseBody` (inherited via `@RestController`).\n3. It loops through registered `HttpMessageConverter`s (`canWrite(returnType, mediaType)`), picks Jackson for objects (`application/json`), and writes the serialized bytes directly to `HttpServletResponse`.",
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
              explanation: "Using `Jackson2ObjectMapperBuilderCustomizer` extends Spring Boot's auto-configured Jackson setup (preserving `JavaTimeModule` and YAML properties) instead of replacing it."
            },
            tradeoffs: "• **Raw `String` Return Trap**: Returning a raw `String` from a `@RestController` triggers `StringHttpMessageConverter` (`text/plain`) instead of Jackson JSON—wrap strings in a DTO or Record for JSON.\n• **Binary Responses Still Work**: You can still return `ResponseEntity<byte[]>` or `ResponseEntity<Resource>` with `MediaType.APPLICATION_PDF` from a `@RestController`.",
            followUpQuestions: [
              {
                "question": "Why should you use Jackson2ObjectMapperBuilderCustomizer instead of defining a raw @Bean ObjectMapper?",
                "answer": "Defining your own `@Bean ObjectMapper` disables Spring Boot's Jackson auto-configuration (`JavaTimeModule` and `spring.jackson.*` properties). A `Jackson2ObjectMapperBuilderCustomizer` layers your customizations cleanly on top of Boot's defaults."
              },
              {
                "question": "What happens if you serialize bidirectional `@OneToMany` JPA entities inside a `@RestController`?",
                "answer": "Jackson traverses `Order -> User -> Orders -> User` infinitely until it throws `StackOverflowError` or `HttpMessageNotWritableException`. Avoid serializing entities altogether by returning flat Java Record DTOs (or use `@JsonIgnore`)."
              }
            ],
            usedInProduction: "Nearly all Spring Boot REST services use `@RestController` paired with a `Jackson2ObjectMapperBuilderCustomizer` for ISO-8601 timestamps and `NON_NULL` serialization.",
            importantTakeaways: [
              "`@RestController` equals `@Controller` + `@ResponseBody`, routing return values through `HttpMessageConverter` instead of `ViewResolver`.",
              "Customize JSON formatting via `Jackson2ObjectMapperBuilderCustomizer` so Boot's `JavaTimeModule` stays active.",
              "Avoid returning raw `String` or bidirectional `@Entity` graphs from JSON endpoints."
            ],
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
            quickAnswer: "`@PathVariable` extracts segments from the URL path (`/users/{id}`), `@RequestParam` reads query parameters after `?` (`?status=ACTIVE`), `@RequestBody` deserializes JSON from the request body, and `@RequestHeader` reads HTTP headers (`Authorization`, `Idempotency-Key`).",
            mentalModel: "Think of shipping a package: `@PathVariable` is the street house number (`/houses/42`), `@RequestParam` is delivery filtering instructions (`?color=red&page=1`), `@RequestBody` is the JSON payload packed inside the box, and `@RequestHeader` is the shipping label and metadata on the outside.",
            whatItIs: "**When to Use Each Parameter Annotation (All Default to `required = true`):**\n1. **`@PathVariable`**: Identifies a specific resource in the path, such as `accountId` in `/accounts/{accountId}/transfers`.\n2. **`@RequestParam`**: Handles optional filters, sorting, and pagination (`?dryRun=false&page=0&size=20`). Provide `defaultValue` to make it safely optional.\n3. **`@RequestBody`**: Uses Jackson to bind the JSON/XML payload into a DTO Record on `POST`, `PUT`, or `PATCH`. Always pair with `@Valid`.\n4. **`@RequestHeader`**: Reads cross-cutting metadata such as `Idempotency-Key`, `X-Tenant-Id`, or `Authorization`.",
            whyItExists: "Without declarative parameter annotations, developers had to manually call `request.getParameter()`, split URL paths, and invoke JSON parsers in every endpoint. Spring MVC binds, type-converts (`UUID`, `Long`, `Enum`), and validates inputs automatically.",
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
              explanation: "Adding `defaultValue` on `@RequestParam` automatically marks the query parameter as optional and supplies a clean fallback when omitted."
            },
            tradeoffs: "• **URL Security Hazard**: Never put passwords, API keys, or PII in `@PathVariable` or `@RequestParam`—URLs are recorded in browser history, load-balancer logs, and proxy caches.\n• **Keep Secrets in Headers or HTTPS Body**: Pass tokens in `@RequestHeader` and sensitive payloads in `@RequestBody`.",
            followUpQuestions: [
              {
                "question": "What happens if a client omits a required parameter or sends malformed JSON?",
                "answer": "A missing required `@RequestParam` throws `MissingServletRequestParameterException` (`400 Bad Request`), while malformed JSON in `@RequestBody` throws `HttpMessageNotReadableException` (`400 Bad Request`)."
              },
              {
                "question": "How should REST APIs choose between `@PathVariable`, `@RequestParam`, and Matrix variables?",
                "answer": "Use `@PathVariable` to identify specific resources (`/orders/{orderId}`) and `@RequestParam` for optional filtering, sorting, and pagination (`/orders?status=PAID&page=2`). Matrix variables are rarely needed in modern REST APIs."
              }
            ],
            usedInProduction: "Payment and fintech endpoints combine `@PathVariable` for account IDs, `@RequestHeader(\"Idempotency-Key\")` for safe retries, and `@Valid @RequestBody` for transfer payloads.",
            importantTakeaways: [
              "Use `@PathVariable` for resource identity, `@RequestParam` for filters/pagination, `@RequestBody` for JSON payloads, and `@RequestHeader` for metadata.",
              "All four default to `required = true`; add `defaultValue` or `required = false` for optional parameters.",
              "Never pass secrets or PII in URL paths or query parameters where access logs store them in plaintext."
            ],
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
            quickAnswer: "Content negotiation lets one endpoint return JSON, XML, or other formats based on the client's `Accept` header (such as `Accept: application/xml`). Adding `jackson-dataformat-xml` enables XML serialization automatically alongside JSON.",
            mentalModel: "Think of a bilingual waiter serving the exact same dish (`UserDto` Java object): if a browser asks for `Accept: application/json`, Jackson serves JSON; if a legacy partner asks for `Accept: application/xml`, the XML converter formats the same object as XML.",
            whatItIs: "**How `ContentNegotiationManager` Resolves Response Formats:**\n1. **Reads the `Accept` Header (Standard)**: Checks `Accept: application/json` vs `application/xml` on the incoming request.\n2. **Optional Query Param (`?format=xml`)**: Disabled by default in Spring Boot 3; opt in via `spring.mvc.contentnegotiation.favor-parameter=true`.\n3. **URL Suffixes Disabled (`/users/1.xml`)**: Deprecated and turned off by default to avoid security bugs and dots-in-ID issues.\n4. **Selects the Matching `HttpMessageConverter`**: Uses `MappingJackson2HttpMessageConverter` for JSON or `MappingJackson2XmlHttpMessageConverter` for XML from the exact same controller method.",
            whyItExists: "Enterprise APIs often serve modern web/mobile clients expecting JSON while still supporting legacy B2B or banking integrations that require XML. Content negotiation shares one controller and service implementation across both formats.",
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
              explanation: "Explicitly setting `defaultContentType(MediaType.APPLICATION_JSON)` is essential once `jackson-dataformat-xml` is on the classpath, otherwise XML can become the default for `Accept: */*`."
            },
            tradeoffs: "• **Default Format Surprise**: Adding `jackson-dataformat-xml` can flip browser or `Accept: */*` responses to XML unless you explicitly configure JSON as the default.\n• **406 vs 415 Errors**: Requesting an unsupported output format returns `406 Not Acceptable`, while sending an unsupported input `Content-Type` returns `415 Unsupported Media Type`.",
            followUpQuestions: [
              {
                "question": "Which HTTP status is returned when the server cannot produce the requested Accept type?",
                "answer": "Spring returns HTTP `406 Not Acceptable` (`HttpMediaTypeNotAcceptableException`). Conversely, if a client sends an unsupported `Content-Type` in a `POST` body, Spring returns `415 Unsupported Media Type`."
              },
              {
                "question": "Why should modern REST APIs keep URL path-extension content matching (`/users.json`) disabled?",
                "answer": "Guessing media types from URL suffixes created Reflected File Download (RFD) security risks and broke paths containing dots such as `/users/john.doe`—rely strictly on HTTP `Accept` and `Content-Type` headers."
              }
            ],
            usedInProduction: "Banking, insurance, and healthcare gateways use content negotiation to serve modern JSON dashboards and legacy XML partners from a single API codebase.",
            importantTakeaways: [
              "Rely on HTTP `Accept` headers for content negotiation rather than deprecated URL extensions.",
              "Always configure `defaultContentType(MediaType.APPLICATION_JSON)` when `jackson-dataformat-xml` is present.",
              "Know the status codes: `406 Not Acceptable` (bad `Accept`) vs `415 Unsupported Media Type` (bad `Content-Type`)."
            ],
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
            quickAnswer: "Spring Boot packages an embedded Tomcat server directly inside your executable JAR and boots it during `ApplicationContext` startup. To switch to Undertow or Jetty, exclude `spring-boot-starter-tomcat` in your build file and add `spring-boot-starter-undertow` or `jetty`.",
            mentalModel: "Think of old arcade cabinets versus a portable console: traditional WAR deployment built a cartridge you had to plug into a pre-installed external Tomcat server, whereas an embedded container packs the runtime and application together so `java -jar app.jar` runs identically everywhere.",
            whatItIs: "**How Embedded Containers Boot & Compare:**\n1. **Auto-Configured Startup**: `spring-boot-starter-web` includes Tomcat (`TomcatServletWebServerFactory`) by default. During `ApplicationContext.refresh()`, `ServletWebServerApplicationContext` starts the server and binds port `8080`.\n2. **Swapping Without Code Changes**: `ServletWebServerFactoryAutoConfiguration` uses `@ConditionalOnClass`—excluding Tomcat and adding Undertow or Jetty switches the server automatically.\n3. **Choosing the Right Server**:\n   • **Tomcat (Default)**: Most battle-tested option with full Actuator metrics and strong Java 21 Virtual Threads support.\n   • **Undertow**: Lightweight XNIO engine with lower idle RAM overhead.\n   • **Jetty**: Compact modular Servlet container.\n   • **Reactor Netty**: Non-blocking event-loop server used automatically by `spring-boot-starter-webflux` (not a Servlet container).",
            whyItExists: "Deploying WAR files onto manually managed external servers caused environment drift, version mismatches, and slow setups between local laptops and production hosts. Embedded servers turn the application into a self-contained artifact ideal for Docker and Kubernetes.",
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
              explanation: "Because `ServletWebServerFactoryAutoConfiguration` uses `@ConditionalOnClass`, excluding Tomcat and adding Undertow swaps the web server with zero Java code changes."
            },
            tradeoffs: "• **Tomcat vs Undertow**: Undertow saves a bit of idle memory, **but** Tomcat and Jetty integrate smoothly with Java 21 Virtual Threads (`spring.threads.virtual.enabled=true`) in Spring Boot 3.2+.\n• **Default Recommendation**: Keep Tomcat unless load benchmarks prove Undertow reduces latency or memory for your workload.",
            followUpQuestions: [
              {
                "question": "How do you tweak Tomcat thread pools or timeouts in Spring Boot?",
                "answer": "Configure `server.tomcat.threads.max=200` and `server.tomcat.connection-timeout=10s` in `application.yml`, or define a `WebServerFactoryCustomizer<TomcatServletWebServerFactory>` bean for programmatic control."
              },
              {
                "question": "When comparing embedded Tomcat, Undertow, and Netty, how do Java 21 Virtual Threads change the decision?",
                "answer": "Enabling `spring.threads.virtual.enabled=true` lets standard Spring MVC on embedded Tomcat handle high concurrent JDBC and HTTP I/O without rewriting the codebase onto reactive Netty and WebFlux."
              }
            ],
            usedInProduction: "Cloud-native Spring Boot microservices run inside Docker containers as layered JARs with embedded Tomcat (or Netty for Spring Cloud Gateway).",
            importantTakeaways: [
              "Spring Boot embeds Tomcat by default inside `ServletWebServerApplicationContext`—no external server setup needed.",
              "Swap to Undertow or Jetty purely via dependency exclusions thanks to `@ConditionalOnClass`.",
              "Stick with Tomcat when adopting Spring Boot 3.2+ Java 21 Virtual Threads."
            ],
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
            quickAnswer: "CORS lets a browser on one origin (such as `app.company.com`) call an API on another (`api.company.com`). Pre-flight `OPTIONS` requests often fail with `401` when Spring Security runs before MVC `@CrossOrigin`—fix it with `.cors(Customizer.withDefaults())` and a `CorsConfigurationSource` bean.",
            mentalModel: "Think of an advance clearance check before a flight: before your React app sends a real `POST` carrying an `Authorization` header, the browser sends a scout `OPTIONS` request without any JWT to ask whether cross-origin requests are allowed. If your Security bouncer demands a JWT on that scout request, the browser blocks the real `POST`.",
            whatItIs: "**Why Pre-Flight `OPTIONS` Fails & How to Fix It:**\n1. **Why It Fails**: Browsers do not attach `Authorization` headers or cookies to pre-flight `OPTIONS` requests. Because Spring Security's `FilterChainProxy` runs before `DispatcherServlet`, controller-level `@CrossOrigin` never gets a chance to respond—Security rejects `OPTIONS` with `401 Unauthorized`.\n2. **With Spring Security (Recommended)**: Call `.cors(Customizer.withDefaults())` inside your `SecurityFilterChain` and declare a `CorsConfigurationSource` `@Bean`. This places `CorsFilter` at the front of the security filter chain.\n3. **Without Spring Security**: Implement `WebMvcConfigurer.addCorsMappings()` for global rules, or `@CrossOrigin` for quick local testing.\n4. **Cache Pre-Flights**: Set `config.setMaxAge(3600L)` so browsers cache the `OPTIONS` approval for an hour instead of sending two requests per API call.",
            whyItExists: "Browsers enforce the Same-Origin Policy to stop malicious third-party websites from making unauthorized API requests using a victim's logged-in cookies or credentials. CORS provides a controlled, server-approved opt-in for trusted frontend domains.",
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
              explanation: "Registering `CorsConfigurationSource` alongside `http.cors(Customizer.withDefaults())` ensures Spring Security's `CorsFilter` handles pre-flight `OPTIONS` requests before JWT authentication."
            },
            tradeoffs: "• **Wildcard + Credentials Error**: Combining `allowedOrigins(\"*\")` with `allowCredentials(true)` is forbidden by the CORS specification and rejected by browsers—use explicit domains or `setAllowedOriginPatterns(List.of(\"https://*.revizo.com\"))`.\n• **Single Place for Headers**: If an API Gateway or NGINX already injects CORS headers, disable CORS on downstream Spring Boot services so duplicate headers do not break browsers.",
            followUpQuestions: [
              {
                "question": "Why does Postman work even when CORS is misconfigured, while React fails?",
                "answer": "CORS is a security policy enforced exclusively by web browsers. Tools like Postman, curl, and server-to-server HTTP clients ignore CORS headers completely."
              },
              {
                "question": "Why does browser security reject `allowedOrigins(\"*\")` combined with `allowCredentials(true)`?",
                "answer": "The CORS standard forbids wildcard `*` origins alongside cookies or `Authorization` credentials because any malicious website could make authenticated requests on the user's behalf. Use explicit origins or `allowedOriginPatterns` instead."
              }
            ],
            usedInProduction: "Decoupled React and Next.js SPAs configure `CorsConfigurationSource` in Spring Security with `maxAge(3600L)` to cut redundant `OPTIONS` pre-flight traffic.",
            importantTakeaways: [
              "Always configure CORS inside Spring Security (`http.cors()` + `CorsConfigurationSource`), not just `@CrossOrigin` on controllers.",
              "Never combine `allowedOrigins(\"*\")` with `allowCredentials(true)`—use explicit origins or `allowedOriginPatterns`.",
              "Set `maxAge` (e.g., 3600 seconds) so browsers cache pre-flight responses, and avoid duplicate CORS headers if a gateway already sets them."
            ],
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
            quickAnswer: "Create one central class annotated with `@RestControllerAdvice` and add `@ExceptionHandler` methods for each error type (`ResourceNotFoundException` -> `404`, validation errors -> `400`, fallback `Exception` -> `500`). It intercepts controller exceptions globally and returns clean JSON.",
            mentalModel: "Think of a central emergency triage desk in a hospital: individual controllers stay focused on handling requests instead of writing repetitive error-formatting `try-catch` blocks, while the triage desk (`@RestControllerAdvice`) logs internal details and returns a consistent, safe JSON report to clients.",
            whatItIs: "**How `@RestControllerAdvice` Works Step by Step:**\n1. **Global Interception**: `@RestControllerAdvice` combines `@ControllerAdvice` and `@ResponseBody`, catching exceptions thrown from any `@RestController` in your application.\n2. **Most-Specific Match Wins**: Spring's `ExceptionHandlerExceptionResolver` chooses the closest exception type—for example, `OrderNotFoundException` matches `@ExceptionHandler(OrderNotFoundException.class)` (`404`) rather than the generic `Exception.class` (`500`) fallback.\n3. **Safe External Responses + Full Internal Logs**: For `4xx` domain or validation errors, return helpful messages; for unexpected `5xx` errors, log the full stack trace server-side (`log.error(..., ex)`) and return a sanitized message with a `traceId`.\n4. **Standardize with `ProblemDetail`**: In Spring Boot 3, extending `ResponseEntityExceptionHandler` formats built-in Spring MVC errors (`400`, `404`, `405`) into RFC 7807 `ProblemDetail` JSON automatically.",
            whyItExists: "Repeating `try-catch` blocks across dozens of controllers clutters business code and leads to inconsistent error shapes. Relying on default `/error` pages can also leak internal class names, SQL errors, or stack traces to callers.",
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
              explanation: "Log the full stack trace server-side (`log.error(..., ex)`) for debugging while returning only a sanitized, predictable JSON payload to the client."
            },
            tradeoffs: "• **Clean Controllers vs Filter Boundary**: `@RestControllerAdvice` keeps controllers free of `try-catch` clutter, **but** exceptions thrown inside Servlet or Spring Security filters happen outside `DispatcherServlet` and bypass it.\n• **Spring Boot 3 Standard**: Prefer returning `ProblemDetail` (or extending `ResponseEntityExceptionHandler`) instead of inventing custom error JSON schemas.",
            followUpQuestions: [
              {
                "question": "How can @RestControllerAdvice handle exceptions thrown inside Spring Security filters?",
                "answer": "Inject `@Qualifier(\"handlerExceptionResolver\") HandlerExceptionResolver` into your `AuthenticationEntryPoint` or custom filter and call `resolver.resolveException(request, response, null, ex)` to forward the exception into `@RestControllerAdvice`."
              },
              {
                "question": "How do `@RestControllerAdvice` ordering conflicts resolve when defining specific handlers alongside generic `Exception.class`?",
                "answer": "Spring picks the closest exception class in the inheritance hierarchy (`OrderNotFoundException` beats `Exception.class` regardless of method order in the file), and `@Order` controls precedence across multiple advice classes."
              }
            ],
            usedInProduction: "Enterprise APIs pair `@RestControllerAdvice` with `ProblemDetail` to satisfy OWASP guidelines and avoid exposing SQL table names or Java stack traces.",
            importantTakeaways: [
              "`@RestControllerAdvice` catches controller exceptions globally and serializes responses as JSON.",
              "Always include a catch-all `@ExceptionHandler(Exception.class)` that logs the stack trace internally and hides it externally.",
              "Security/Filter exceptions bypass `@RestControllerAdvice` unless forwarded via `HandlerExceptionResolver`."
            ],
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
            quickAnswer: "Add `spring-boot-starter-validation`, annotate your DTO Record fields with constraints like `@NotBlank`, `@Email`, and `@Positive`, and place `@Valid` beside `@RequestBody`. Invalid requests fail automatically with `MethodArgumentNotValidException` (`400 Bad Request`), which `@RestControllerAdvice` formats into JSON.",
            mentalModel: "Think of a bouncer checking IDs at the front door: instead of letting blank emails or negative prices travel deep into your service layer and fail on database constraints, `@Valid` inspects every field at the controller boundary and returns clear field-level messages immediately.",
            whatItIs: "**How Jakarta Bean Validation Works in Practice:**\n1. **Add the Starter Explicitly**: Since Spring Boot 2.3, `spring-boot-starter-validation` (backed by Hibernate Validator) is no longer included inside `spring-boot-starter-web`.\n2. **Pick the Right Constraints**:\n   • `@NotBlank`: Best for Strings (rejects `null`, `\"\"`, and whitespace `\"   \"`).\n   • `@NotNull`: Best for numbers, enums, and nested objects.\n   • `@NotEmpty`: Best for collections (`List`, `Set`) and arrays.\n   • `@Email`, `@Positive`, `@Min`/`@Max`, `@Size`, `@Past`: Enforce format and numeric bounds.\n3. **Cascade Into Nested DTOs**: Put `@Valid` on nested fields too (`@Valid AddressDto shippingAddress`), otherwise constraints inside `AddressDto` are silently skipped.\n4. **Know the Two Exceptions**: Invalid `@RequestBody` throws `MethodArgumentNotValidException`; invalid `@PathVariable` or `@RequestParam` (with `@Validated` on the controller class) throws `ConstraintViolationException`.",
            whyItExists: "Writing manual `if (req.email() == null || req.email().isBlank())` checks across dozens of endpoints duplicates boilerplate and scatters validation rules. Declarative annotations keep input contracts readable and fail fast before touching the database.",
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
              explanation: "Collecting `getFieldErrors()` into a `{ \"email\": \"Invalid email format\" }` map gives frontend forms clean per-field error messages."
            },
            tradeoffs: "• **Nested Object Trap**: Placing `@Valid` only on the outer `@RequestBody` does not validate nested objects—you must annotate nested DTO fields with `@Valid` too.\n• **`@NotBlank` vs `@NotNull` on Strings**: Always prefer `@NotBlank` for required text so whitespace-only strings (`\"   \"`) are rejected.",
            followUpQuestions: [
              {
                "question": "How do you validate @PathVariable or @RequestParam constraints like @Min(1)?",
                "answer": "Add `@Validated` at the class level on the `@RestController`, place `@Min(1)` on the `@PathVariable` or `@RequestParam` parameter, and handle `ConstraintViolationException` in `@RestControllerAdvice`."
              },
              {
                "question": "Why does omitting `@Valid` on a nested DTO field (`private Address shippingAddress;`) silently skip validating nested ZIP or City checks?",
                "answer": "Jakarta Validation inspects only top-level fields by default—`@NotNull` checks that the nested object is non-null, not its inner fields. Adding `@Valid` on the nested field or `List<@Valid Item>` cascades validation recursively."
              }
            ],
            usedInProduction: "Used across registration, checkout, and search APIs to sanitize untrusted payloads before reaching domain services or databases.",
            importantTakeaways: [
              "Include `spring-boot-starter-validation` explicitly—it is separate from `spring-boot-starter-web`.",
              "Add `@Valid` recursively on nested DTO fields and collections, and use `@NotBlank` for required strings.",
              "Handle both `MethodArgumentNotValidException` (`@RequestBody`) and `ConstraintViolationException` (`@Validated` params) in `@RestControllerAdvice`."
            ],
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
            quickAnswer: "RFC 7807 defines a standard JSON error format (`type`, `title`, `status`, `detail`, `instance`) served with `application/problem+json`. Spring Boot 3 includes built-in `ProblemDetail` support, enabled across all MVC errors with `spring.mvc.problemdetails.enabled=true`.",
            mentalModel: "Think of an international power plug standard: previously Service A returned `{\"err\": ...}` and Service B returned `{\"errorMessage\": ...}`, forcing every client to write custom parsers. RFC 7807 gives every microservice one universal error envelope that mobile apps, SDKs, and API gateways understand out of the box.",
            whatItIs: "**The 5 Standard RFC 7807 Fields & Spring Boot 3 Setup:**\n1. **`type`**: A URI identifying the error category or documentation page.\n2. **`title`**: A short, human-readable summary of the problem type (for example, `\"Order Not Found\"`).\n3. **`status`**: The HTTP status code (`404`, `400`, `422`).\n4. **`detail`**: A specific explanation for this occurrence (`\"Order 99 does not exist\"`).\n5. **`instance`**: The URI of the failing request.\n6. **Custom Extensions & Built-In MVC Support**: Attach extra fields such as `traceId` or `orderId` via `problem.setProperty(...)`. Extending `ResponseEntityExceptionHandler` (with `spring.mvc.problemdetails.enabled=true`) also renders built-in Spring errors (`400`, `404`, `405`) as `ProblemDetail`.",
            whyItExists: "Without a standard error contract, every microservice team invents a slightly different `ErrorResponse` JSON structure, creating fragile error handling across frontend apps, mobile clients, and API gateways.",
            codeDemo: {
              language: "java",
              code: "// application.properties: spring.mvc.problemdetails.enabled=true\n\n@RestControllerAdvice\npublic class GlobalExceptionHandler extends ResponseEntityExceptionHandler {\n\n    @ExceptionHandler(OrderNotFoundException.class)\n    public ProblemDetail handleOrderNotFound(OrderNotFoundException ex) {\n        ProblemDetail problem = ProblemDetail.forStatusAndDetail(\n            HttpStatus.NOT_FOUND, ex.getMessage());\n        problem.setTitle(\"Order Not Found\");\n        problem.setType(URI.create(\"https://api.revizo.com/errors/not-found\"));\n        problem.setProperty(\"orderId\", ex.getOrderId());\n        problem.setProperty(\"timestamp\", Instant.now());\n        return problem;\n    }\n}",
              explanation: "Returning `ProblemDetail` tells Spring MVC to set the HTTP status code automatically and send `Content-Type: application/problem+json`."
            },
            tradeoffs: "• **Standardization vs Existing Clients**: Enabling `spring.mvc.problemdetails.enabled=true` changes Spring's default error JSON shape—ensure existing frontend or mobile clients parsing legacy `timestamp/error/message` fields are ready before switching.",
            followUpQuestions: [
              {
                "question": "Why extend ResponseEntityExceptionHandler in your @RestControllerAdvice?",
                "answer": "`ResponseEntityExceptionHandler` already handles 15+ built-in Spring MVC exceptions (`MethodArgumentNotValidException`, `NoHandlerFoundException`, `HttpRequestMethodNotSupportedException`) and formats them consistently as `ProblemDetail`."
              },
              {
                "question": "Why enable `spring.mvc.problemdetails.enabled=true` in Spring Boot 3 APIs?",
                "answer": "It formats all built-in Spring MVC errors (`400`, `404`, `405`, `415`) into standardized RFC 7807 `application/problem+json` responses (`type`, `title`, `status`, `detail`, `instance`) matching your custom `@RestControllerAdvice` handlers."
              }
            ],
            usedInProduction: "Spring Boot 3 fintech and SaaS platforms adopt RFC 7807 `ProblemDetail` across OpenAPI 3 contracts so every microservice emits a consistent error schema.",
            importantTakeaways: [
              "RFC 7807 standardizes API errors around `type`, `title`, `status`, `detail`, `instance`, plus custom properties via `setProperty()`.",
              "Enable `spring.mvc.problemdetails.enabled=true` and extend `ResponseEntityExceptionHandler` for uniform built-in error formatting.",
              "Coordinate with existing clients before flipping the flag on legacy APIs whose error JSON shape would change."
            ],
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
            quickAnswer: "Define an annotation marked `@Constraint(validatedBy = MyValidator.class)` with `message()`, `groups()`, and `payload()` methods, then implement `ConstraintValidator<MyAnnotation, FieldType>` with your validation check inside `isValid()`.",
            mentalModel: "Think of adding a custom check at security screening: the `@ValidPhone` annotation is the sticker placed on the DTO field, while `PhoneValidator` is the inspector that reads the value and returns `true` or `false`.",
            whatItIs: "**3 Steps to Build a Custom Jakarta Validator:**\n1. **Create the Annotation**: Annotate it with `@Target({FIELD, PARAMETER})` (or `ElementType.TYPE` for whole-object cross-field checks), `@Retention(RetentionPolicy.RUNTIME)`, and `@Constraint(validatedBy = PhoneValidator.class)`, including `message()`, `groups()`, and `payload()`.\n2. **Implement `ConstraintValidator<A, T>`**: Write your check inside `isValid(value, context)`. Because Spring instantiates validators as Spring beans, you can even inject helper beans if needed.\n3. **Let `@NotNull` Handle Nulls**: Return `true` when `value == null` inside your custom validator so optional fields pass when omitted, letting `@NotNull` or `@NotBlank` enforce presence separately.",
            whyItExists: "Built-in annotations like `@Email` and `@Size` cannot enforce domain-specific formats such as E.164 phone numbers, valid IBANs, credit-card Luhn checksums, or cross-field invariants like `endDate` after `startDate`.",
            codeDemo: {
              language: "java",
              code: "// 1. Custom Validation Annotation\n@Target({ElementType.FIELD})\n@Retention(RetentionPolicy.RUNTIME)\n@Constraint(validatedBy = PhoneValidator.class)\npublic @interface ValidPhone {\n    String message() default \"Phone must be E.164 format (e.g. +14155552671)\";\n    Class<?>[] groups() default {};\n    Class<? extends Payload>[] payload() default {};\n}\n\n// 2. Validator Implementation\npublic class PhoneValidator implements ConstraintValidator<ValidPhone, String> {\n    @Override\n    public boolean isValid(String phone, ConstraintValidatorContext ctx) {\n        if (phone == null) return true; // Let @NotBlank enforce required check separately\n        return phone.matches(\"^\\\\+[1-9]\\\\d{6,14}$\");\n    }\n}",
              explanation: "Returning `true` when `phone == null` follows Jakarta Validation convention so optional fields do not fail `@ValidPhone`, while required fields pair it with `@NotBlank`."
            },
            tradeoffs: "• **Stateless Speed vs Database Lookups**: Although Spring lets you inject a repository into a `ConstraintValidator`, querying the database during `@Valid` runs extra SQL before your `@Transactional` service starts.\n• **Keep Validators Fast**: Reserve custom validators for fast, stateless checks (regex, checksums, cross-field comparisons) and handle uniqueness checks in the service/database.",
            followUpQuestions: [
              {
                "question": "How do you validate across two fields (e.g. startDate < endDate)?",
                "answer": "Target `ElementType.TYPE` on the class or Record and implement `ConstraintValidator<ValidDateRange, BookingRequest>`, comparing `req.startDate().isBefore(req.endDate())` inside `isValid()`."
              },
              {
                "question": "How do you validate cross-field invariants (`endDate` strictly after `startDate`) in Jakarta Validation?",
                "answer": "Create a class-level (`ElementType.TYPE`) constraint annotation such as `@ValidDateRange`, place it on the DTO Record, and inspect both `record.startDate()` and `record.endDate()` inside `ConstraintValidator<ValidDateRange, BookingRequest>`."
              }
            ],
            usedInProduction: "Teams use custom validators on API DTOs for E.164 phone formats, IBANs, Luhn card checksums, tax IDs, and booking date ranges.",
            importantTakeaways: [
              "Every `@Constraint` annotation must declare `message()`, `groups()`, and `payload()`.",
              "Return `true` for `null` inputs in custom validators so `@NotNull`/`@NotBlank` can control nullability separately.",
              "Use `ElementType.TYPE` for cross-field rules and avoid database queries inside validators under high load."
            ],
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
            quickAnswer: "Returning a raw DTO always responds with `200 OK` and default headers. `@ResponseStatus` locks a method to one fixed status code (like `204`), whereas `ResponseEntity<T>` lets you choose the HTTP status, headers (`Location`, `ETag`), and body dynamically at runtime.",
            mentalModel: "Think of sending mail: returning a raw DTO is a standard envelope (`200 OK`), `@ResponseStatus` stamps one fixed label like `204 No Content` on every call, and `ResponseEntity<T>` is a custom courier package where your code decides the tier, headers, and contents on the fly.",
            whatItIs: "**When to Choose Each Return Style:**\n1. **Raw DTO (`UserDto`)**: Best for straightforward `GET` endpoints that always succeed with `200 OK` (and let `@RestControllerAdvice` handle `404` exceptions).\n2. **`@ResponseStatus(HttpStatus.NO_CONTENT)`**: Great shorthand for `void` `DELETE` endpoints or simple commands that always return one constant code (`204` or `201`).\n3. **`ResponseEntity<T>`**: Best whenever the status depends on runtime logic (found -> `200`, missing -> `404`), when a `POST` needs `201 Created` plus a `Location` header, or when streaming PDF/CSV downloads with `Content-Disposition`.",
            whyItExists: "RESTful APIs communicate outcomes and caching metadata through HTTP status codes (`201`, `204`, `304`, `404`) and headers (`Location`, `ETag`, `Cache-Control`) rather than returning `200 OK` for every response.",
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
              explanation: "`ResponseEntity.ok()...body(...)` uses a fluent builder to set status code, `Content-Disposition`, MIME `Content-Type`, and binary body in one clear chain."
            },
            tradeoffs: "• **Flexibility vs Conciseness**: `ResponseEntity<T>` gives complete control over headers and dynamic status codes, whereas raw DTOs keep simple `GET` methods concise when paired with `@RestControllerAdvice`.\n• **Never Wrap Errors in `200 OK`**: Do not return `200 OK` with `{\"error\": \"not found\"}`—use proper `404`/`4xx` statuses so API gateways and monitoring alerts detect failures accurately.",
            followUpQuestions: [
              {
                "question": "How do you support HTTP ETag caching using ResponseEntity?",
                "answer": "Return `ResponseEntity.ok().eTag(version).body(dto)`. Spring checks the client's `If-None-Match` header and can automatically respond with `304 Not Modified` and an empty body when unchanged."
              },
              {
                "question": "When returning `ResponseEntity.created(uri).body(dto)`, why set an explicit `Location` header?",
                "answer": "REST conventions and OpenAPI clients read `201 Created` with `Location: /api/v1/orders/88` to discover the newly created resource URI programmatically without hardcoding URL construction on the client."
              }
            ],
            usedInProduction: "Teams use `ResponseEntity` for `POST` creation (`201 + Location`), conditional `ETag` caching (`304`), and file downloads (`PDF`/`CSV`), while using raw DTOs or `@ResponseStatus` for simple reads and deletes.",
            importantTakeaways: [
              "Use raw DTOs for simple `200 OK` reads, `@ResponseStatus` for fixed-status commands (`204`), and `ResponseEntity<T>` for dynamic statuses or headers.",
              "Always pair `201 Created` on `POST` endpoints with a `Location` header.",
              "Never return `200 OK` with an error payload inside the JSON body."
            ],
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
            quickAnswer: "`@Async` offloads a method onto a background thread when `@EnableAsync` is active so the HTTP request returns immediately. Configure a bounded `ThreadPoolTaskExecutor` instead of the unpooled default, and attach a `TaskDecorator` to copy `MDC` trace IDs onto worker threads.",
            mentalModel: "Think of dropping a package at an express counter: instead of standing idle for five seconds while a confirmation email sends, `@Async` hands the job to a background courier (`ThreadPoolTaskExecutor`) and returns right away—while `TaskDecorator` photocopies your `traceId` badge onto the courier's clipboard.",
            whatItIs: "**4 Rules for Production-Safe `@Async`:**\n1. **Enable Async Support**: Add `@EnableAsync` to a `@Configuration` class.\n2. **Define a Bounded `ThreadPoolTaskExecutor`**: Without a custom `Executor` bean, Spring falls back to `SimpleAsyncTaskExecutor`, which creates a new unpooled thread per call. Set `corePoolSize`, `maxPoolSize`, `queueCapacity`, and `CallerRunsPolicy` for safe backpressure.\n3. **Propagate `MDC` & `SecurityContext` with `TaskDecorator`**: `ThreadLocal` values like logging `traceId` do not cross thread boundaries automatically. Capture `MDC.getCopyOfContextMap()` in a `TaskDecorator`, restore it inside the worker runnable, and clear it in `finally`.\n4. **Respect Proxy & Error Rules**: The method must be `public`, called from another bean (never `this.sendAsync()`), and errors should be returned via `CompletableFuture` or caught by an `AsyncUncaughtExceptionHandler`.",
            whyItExists: "Slow side effects like sending emails, firing webhooks, or generating PDFs should not force customers to wait on an HTTP thread. Bounded async pools with `MDC` propagation keep APIs fast while preserving distributed trace logs.",
            internalWorking: "1. `@EnableAsync` registers `AsyncAnnotationBeanPostProcessor`, which wraps beans containing `@Async` methods in a Spring AOP proxy.\n2. When an external bean invokes `notificationService.sendReceipt()`, the proxy intercepts the call and submits a `Callable`/`Runnable` to the configured `ThreadPoolTaskExecutor` instead of running inline.\n3. Before executing the task on a worker thread, `TaskDecorator.decorate()` restores the captured `MDC` map onto the worker's `ThreadLocal` and wipes it in `finally` so reused pool threads never leak trace IDs.",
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
              explanation: "`CallerRunsPolicy` applies natural backpressure by running overflow tasks on the caller thread once all 30 workers and 200 queue slots are full, preventing unbounded memory growth."
            },
            tradeoffs: "• **Silent Failures on `void`**: Exceptions thrown by `@Async void` methods never reach the caller unless you register an `AsyncUncaughtExceptionHandler` (or return `CompletableFuture`).\n• **Self-Invocation & Transaction Trap**: Calling `this.sendAsync()` in the same class runs synchronously, and `@Async` threads never share the caller's `@Transactional` database transaction.",
            followUpQuestions: [
              {
                "question": "Why is default SimpleAsyncTaskExecutor dangerous if not overridden?",
                "answer": "`SimpleAsyncTaskExecutor` does not pool or reuse OS threads—it spawns a fresh thread for every invocation, which can cause `OutOfMemoryError` or thread exhaustion under traffic bursts unless virtual threads are explicitly enabled."
              },
              {
                "question": "What risk hits `@Async` if you do not configure a custom `AsyncUncaughtExceptionHandler`?",
                "answer": "If an `@Async void` method throws an exception, no caller exists to catch it, so failures only log once or go unnoticed unless `AsyncConfigurer` wires `AsyncUncaughtExceptionHandler` to alerts or dead-letter recovery."
              }
            ],
            usedInProduction: "E-commerce and SaaS platforms use bounded `ThreadPoolTaskExecutor` beans with `MdcTaskDecorator` for receipt emails, webhook dispatches, and async audit events.",
            importantTakeaways: [
              "Always define a bounded `ThreadPoolTaskExecutor` (or enable Virtual Threads) instead of relying on `SimpleAsyncTaskExecutor`.",
              "Use a `TaskDecorator` to copy `MDC` trace IDs onto background threads and clear them in `finally`.",
              "Never call `@Async` via `this.` self-invocation, and handle `@Async void` errors with `AsyncUncaughtExceptionHandler`."
            ],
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
            quickAnswer: "`RestTemplate` is Spring's legacy blocking client in maintenance mode, `WebClient` is the non-blocking reactive client (requiring WebFlux), and `RestClient` (Spring Boot 3.2+) is the modern fluent synchronous client ideal for Spring MVC and Virtual Threads.",
            mentalModel: "Think of three phones: `RestTemplate` is a clunky rotary phone (old, verbose API), `WebClient` is a multi-line non-blocking dispatch board (great for reactive streams, steeper learning curve), and `RestClient` is a modern smartphone giving you `WebClient`'s clean fluent syntax with simple synchronous calls.",
            whatItIs: "**Choosing the Right Spring HTTP Client:**\n1. **`RestClient` (Default Choice in Spring Boot 3.2+)**: Built for Spring MVC and Java 21 Virtual Threads. Offers a fluent `.get().uri().retrieve().body()` API with zero Reactor/WebFlux dependency.\n2. **`@HttpExchange` Declarative Interfaces**: Define a plain Java interface (`@GetExchange(\"/api/prices/{sku}\")`) and let `HttpServiceProxyFactory` generate the client proxy backed by `RestClient` or `WebClient`—replacing OpenFeign with zero extra starters.\n3. **`WebClient`**: Best when your application already runs on reactive Spring WebFlux (`Mono` / `Flux`) or streams non-blocking responses.\n4. **`RestTemplate`**: Keep only when maintaining legacy codebases; do not choose it for new services.",
            whyItExists: "Developers wanted `WebClient`'s clean fluent API without pulling Reactor and Netty into standard Spring MVC applications just to make synchronous REST calls.",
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
              explanation: "Always inject Spring's `RestClient.Builder` rather than calling `RestClient.create()` directly so Micrometer trace propagation (`traceId`), metrics, and Jackson converters stay wired."
            },
            tradeoffs: "• **Inject `RestClient.Builder` vs `RestClient.create()`**: Calling `RestClient.create()` bypasses Spring Boot's observability and tracing auto-configuration.\n• **Always Set Explicit Timeouts**: Default HTTP request factories can hang too long on stalled downstream services—configure connect and read timeouts via `JdkClientHttpRequestFactory` or Apache HttpClient.",
            followUpQuestions: [
              {
                "question": "What are Spring 6 @HttpExchange HTTP Interfaces?",
                "answer": "Built-in declarative HTTP clients (similar to OpenFeign) where you annotate an interface with `@GetExchange` or `@PostExchange` and bind it to `RestClient` or `WebClient` through `HttpServiceProxyFactory`."
              },
              {
                "question": "Why does calling `WebClient.block()` inside a reactive WebFlux pipeline hurt performance worse than `RestClient`?",
                "answer": "Calling `.block()` stalls one of Netty's few event-loop threads (and throws `IllegalStateException` on non-blocking WebFlux threads). Use `RestClient` for blocking MVC/Virtual Threads or pure `.flatMap()` chains in WebFlux."
              }
            ],
            usedInProduction: "Teams on Spring Boot 3.2+ migrate legacy `RestTemplate` and OpenFeign clients to `RestClient` and `@HttpExchange` for cleaner dependencies and Virtual Threads compatibility.",
            importantTakeaways: [
              "Use `RestClient` (or `@HttpExchange` backed by `RestClient`) as the default HTTP client in Spring Boot 3.2+ MVC apps.",
              "Always build clients from injected `RestClient.Builder` so Micrometer tracing and metrics work automatically.",
              "Configure explicit connect and read timeouts—never rely on infinite or multi-minute socket waits."
            ],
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
            quickAnswer: "Spring MVC uses a thread-per-request blocking model on Tomcat, suited to JPA and JDBC. Spring WebFlux uses a non-blocking Netty event loop with `Mono` and `Flux`, letting a handful of threads serve thousands of concurrent I/O calls without blocking.",
            mentalModel: "Think of restaurant waiters: a Spring MVC waiter stands idle at your table until the kitchen finishes cooking (`1 thread per request`), while a WebFlux waiter drops off 50 orders, serves other tables, and reacts only when buzzers ring (`event loop`).",
            whatItIs: "**Core Architectural Differences:**\n1. **Threading Model**: Spring MVC assigns one Tomcat worker thread per request from start to finish. WebFlux runs a small Netty event-loop pool (roughly 1 thread per CPU core) where callbacks run only when network data arrives.\n2. **Programming Model**: MVC returns plain objects (`StockQuote`, `List<StockQuote>`). WebFlux composes Project Reactor pipelines returning `Mono<T>` (0–1 item) or `Flux<T>` (0–N streaming items).\n3. **Driver Compatibility (Critical Rule)**: Blocking calls such as standard JDBC, JPA/Hibernate, `Thread.sleep()`, or `.block()` starve the tiny Netty event-loop pool—WebFlux requires non-blocking drivers (`R2DBC`, Reactive Mongo/Redis, `WebClient`).\n4. **When Each Wins**: Choose MVC (plus Java 21 Virtual Threads) for standard CRUD APIs; choose WebFlux for reactive backpressure, streaming gateways, and massive long-lived connections.",
            whyItExists: "Before Java 21 Virtual Threads, OS threads cost roughly 1 MB of stack memory each, limiting blocking Tomcat servers under tens of thousands of slow concurrent network calls. WebFlux solved that C10K scaling bottleneck with non-blocking event loops.",
            internalWorking: "1. Netty binds an `EventLoopGroup` (typically `CPU cores` threads) listening on non-blocking OS `epoll`/`kqueue` sockets.\n2. When a WebFlux controller returns `Mono<StockQuote>`, Netty subscribes to the reactive publisher and frees the event-loop thread immediately while waiting for downstream I/O.\n3. When the downstream socket receives bytes, an OS readiness event wakes an event-loop thread to execute the next `.map()` or `.flatMap()` stage and flush the HTTP response.",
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
              explanation: "Netty subscribes to the returned `Mono` or `Flux` automatically when handling a request—never call `.block()` inside a WebFlux controller."
            },
            tradeoffs: "• **Concurrency Efficiency vs Developer Complexity**: WebFlux handles high idle-socket concurrency with minimal RAM, **but** Reactor operator chains (`flatMap`, `zip`), stack traces, and `MDC` context propagation are far harder to debug.\n• **Virtual Threads Shift**: With Java 21 Virtual Threads (`spring.threads.virtual.enabled=true`), plain Spring MVC now achieves high I/O concurrency while keeping readable synchronous code.",
            followUpQuestions: [
              {
                "question": "Can you use Spring Data JPA / Hibernate inside Spring WebFlux?",
                "answer": "No—standard JDBC and JPA block the calling thread while waiting on database sockets, which stalls Netty's small event-loop pool. Use Spring Data R2DBC or reactive NoSQL drivers with WebFlux."
              },
              {
                "question": "Why did Java 21 Virtual Threads eliminate most reasons teams previously chose WebFlux?",
                "answer": "Many teams adopted WebFlux solely to scale beyond 200 Tomcat platform threads. With `spring.threads.virtual.enabled=true`, synchronous MVC + JDBC code now scales to tens of thousands of concurrent requests with clean stack traces."
              }
            ],
            usedInProduction: "WebFlux powers Spring Cloud Gateway and high-throughput reactive telemetry streams, while most business CRUD microservices stay on Spring MVC with Virtual Threads.",
            importantTakeaways: [
              "Never execute blocking JDBC, JPA, or `.block()` calls on a WebFlux Netty event-loop thread.",
              "Spring MVC + Java 21 Virtual Threads gives high I/O scalability with simple synchronous code and stack traces.",
              "Choose WebFlux specifically for Spring Cloud Gateway, reactive backpressure, or continuous streaming pipelines."
            ],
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
            quickAnswer: "Server-Sent Events (SSE) stream live server-to-client updates over a single long-lived HTTP connection. In Spring MVC, return an `SseEmitter`; in WebFlux, return `Flux<ServerSentEvent<T>>` with `produces = MediaType.TEXT_EVENT_STREAM_VALUE`.",
            mentalModel: "Think of a one-way live sports ticker: the browser opens a single HTTP subscription (`GET /events`) and leaves the line open, so whenever a goal or AI token arrives, the server pushes an event down that pipe without the client needing to poll.",
            whatItIs: "**How SSE Works & When to Choose It Over WebSockets:**\n1. **Standard HTTP Pipe (`text/event-stream`)**: Unlike WebSockets (`ws://`), SSE runs over plain HTTP/1.1 or HTTP/2, passing cleanly through corporate firewalls, API gateways, and JWT auth filters.\n2. **Built-In Browser Auto-Reconnect**: The browser's `EventSource` API reconnects automatically after network drops and can resume from the last `id:`.\n3. **Spring MVC vs WebFlux**:\n   • **Spring MVC**: Return `SseEmitter`, send named events asynchronously (for example on a Virtual Thread), and call `emitter.complete()` when finished.\n   • **Spring WebFlux**: Return `Flux<ServerSentEvent<T>>` for continuous reactive streams.\n4. **SSE vs WebSockets**: Pick SSE for one-way server pushes (AI LLM token streaming, live order status, notifications); pick WebSockets only when the client also streams high-frequency messages back (chat, multiplayer games).",
            whyItExists: "Short polling wastes bandwidth and server CPU with constant empty requests every second, while WebSockets add extra upgrade complexity when data only needs to flow from server to client.",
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
              explanation: "Setting `MediaType.TEXT_EVENT_STREAM_VALUE` instructs Spring and reverse proxies to keep the HTTP response stream open as events (`data: ...`) arrive."
            },
            tradeoffs: "• **HTTP/1.1 6-Connection Limit**: Browsers cap open HTTP/1.1 connections per domain at ~6—enable **HTTP/2** (`server.http2.enabled=true`) so streams multiplex over one connection.\n• **Reverse Proxy Buffering**: NGINX buffers responses by default, which delays live tokens—send `X-Accel-Buffering: no` so events flush immediately.",
            followUpQuestions: [
              {
                "question": "Why are SSE streams preferred over WebSockets for AI / LLM ChatGPT-style responses?",
                "answer": "LLM responses only stream tokens one way from server to client after a prompt request. SSE works over standard HTTP/2 with normal JWT headers and gateways without WebSocket upgrade overhead."
              },
              {
                "question": "Why must NGINX or Ingress proxies disable response buffering (`X-Accel-Buffering: no`) in front of Spring `SseEmitter` or `Flux<ServerSentEvent>` streams?",
                "answer": "Default proxy buffers accumulate 4–32 KB before flushing bytes to the browser, turning smooth token-by-token AI streaming into frozen bursts every few seconds."
              }
            ],
            usedInProduction: "Spring AI chat completions, live delivery trackers, and CI/CD build log viewers rely on SSE over HTTP/2.",
            importantTakeaways: [
              "Choose SSE (`SseEmitter` or `Flux<ServerSentEvent>`) for one-way server-to-client live updates; reserve WebSockets for two-way chat or gaming.",
              "Enable HTTP/2 so browsers do not hit the 6-connection-per-domain HTTP/1.1 limit.",
              "Disable NGINX/Ingress response buffering (`X-Accel-Buffering: no`) so streamed chunks reach clients immediately."
            ],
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
            quickAnswer: "Enable `spring.threads.virtual.enabled=true` on Java 21 and Spring Boot 3.2+ to run Tomcat requests and `@Async` tasks on lightweight JVM Virtual Threads. Standard blocking JPA, JDBC, and `RestClient` code then scales to high I/O concurrency without rewriting into reactive WebFlux.",
            mentalModel: "Think of cargo trucks versus nimble couriers: a heavy OS platform thread (~1 MB stack) sits parked blocking its lane while waiting 100 ms on a database query, whereas a lightweight Virtual Thread (~few KB) unmounts off the OS carrier thread during I/O waits so another task immediately uses that CPU core.",
            whatItIs: "**What Changes When You Enable Virtual Threads:**\n1. **Tomcat & Executors Switch Automatically**: Setting `spring.threads.virtual.enabled=true` configures Tomcat, `@Async`, and `@Scheduled` to spawn a fresh Virtual Thread per task instead of capping at 200 OS platform threads.\n2. **Keep Simple Synchronous Code**: Your team keeps standard Spring MVC `@RestController`s, blocking Spring Data JPA/JDBC, `RestClient`, normal `try-catch` blocks, and readable stack traces.\n3. **Why It Challenges WebFlux**: Most web services are I/O-bound (waiting on Postgres, Redis, and HTTP calls). Virtual Threads match WebFlux's high I/O throughput without `Mono`/`Flux` complexity or R2DBC driver limits.",
            whyItExists: "Previously, Java teams had to choose between simple blocking Spring MVC (capped by expensive 1 MB OS threads) and complex reactive WebFlux just to handle thousands of concurrent I/O waits.",
            internalWorking: "1. The JVM schedules millions of Virtual Threads onto a small `ForkJoinPool` of OS carrier threads (usually equal to CPU cores).\n2. When a Virtual Thread hits a blocking JDK socket call (such as JDBC or `RestClient`), the JVM suspends its stack chunk to the heap and **unmounts** it, freeing the carrier OS thread to run another Virtual Thread.\n3. Once the database or HTTP socket responds, the JVM remounts the Virtual Thread onto an available carrier thread and resumes execution seamlessly.",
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
              explanation: "Never pool Virtual Threads inside a fixed thread pool—create one per task, and replace `synchronized` around I/O with `ReentrantLock` on Java 21 to avoid carrier-thread pinning."
            },
            tradeoffs: "• **Thread Pinning in Java 21**: Performing blocking I/O inside a `synchronized` block pins the Virtual Thread to its OS carrier thread—swap `synchronized` for `ReentrantLock` (resolved in Java 24 via JEP 491).\n• **Downstream Pool Awareness**: Because Tomcat can now accept 10,000 concurrent requests, ensure your HikariCP pool and downstream services are protected with timeouts or a `Semaphore`.\n• **CPU-Bound Work**: Virtual Threads improve I/O concurrency, not raw CPU speed for video encoding or heavy math.",
            followUpQuestions: [
              {
                question: "Does Java 21 Virtual Threads completely replace WebFlux?",
                answer: "Virtual Threads replace WebFlux for most I/O-bound CRUD and API-orchestration services, **but** WebFlux still leads for reactive backpressure, continuous streaming pipelines, and Spring Cloud Gateway."
              },
              {
                question: "Should you reuse/pool Virtual Threads with Executors.newFixedThreadPool?",
                answer: "Never pool Virtual Threads—they are cheap and disposable (`Executors.newVirtualThreadPerTaskExecutor()`). If you need to cap concurrent calls to a downstream API or database, use a `Semaphore` instead."
              }
            ],
            usedInProduction: "Organizations running Spring Boot 3.2+ on Java 21 (including Netflix) enable `spring.threads.virtual.enabled=true` to handle high I/O concurrency with simple Spring MVC code.",
            importantTakeaways: [
              "Enable Virtual Threads with `spring.threads.virtual.enabled=true` on Java 21+ and Spring Boot 3.2+.",
              "Never pool Virtual Threads—use a `Semaphore` to limit concurrency, and replace `synchronized` around I/O with `ReentrantLock` on Java 21.",
              "Virtual Threads scale I/O-bound waiting, not CPU-bound computation—still size HikariCP carefully."
            ],
            relatedTopics: ["sb-spring-webflux-reactive", "sb-async-task-executor", "sb-hikaricp-connection-pool"]
          }
        }
      ]
    }
  ]
};
