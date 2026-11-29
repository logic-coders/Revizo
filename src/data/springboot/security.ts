import { Category } from "@/types";

export const springBootSecurityCategory: Category = {
  id: "sb-security",
  title: "Spring Security, JWT & OAuth2",
  icon: "🔒",
  subTopics: [
    {
      id: "security-architecture-filters",
      title: "Security Architecture & Filter Chains",
      questions: [
        {
          id: "sb-security-architecture",
          question: "How does Spring Security work internally? Explain DelegatingFilterProxy, FilterChainProxy, and SecurityFilterChain.",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Tomcat registers `DelegatingFilterProxy`, which forwards requests to Spring's `FilterChainProxy` bean. `FilterChainProxy` picks the matching `SecurityFilterChain` for the URL and runs a sequence of security filters (CORS, CSRF, JWT Auth, Authorization) *before* the request ever reaches `DispatcherServlet`.",
            mentalModel: "Think of airport security before boarding:\n• **Tomcat** is the airport terminal door.\n• **`DelegatingFilterProxy`** passes you from Tomcat into Spring's security team (`FilterChainProxy`).\n• **`FilterChainProxy`** directs you to the right security lane (`SecurityFilterChain`) — ID check, X-ray scan, VIP check — before letting you reach your gate (`@RestController`).",
            whatItIs: "**The 3 Core Components Simply Explained:**\n1. **`DelegatingFilterProxy` (Servlet Bridge)**: Standard Tomcat servlet filter that knows nothing about Spring beans — it simply delegates to the Spring bean named `springSecurityFilterChain`.\n2. **`FilterChainProxy` (Main Security Router)**: Lives inside Spring context, holds one or more `SecurityFilterChain` beans, and picks the matching one for the incoming URL.\n3. **`SecurityFilterChain` (The Checklist of Filters)**: Runs filters in strict order (CORS -> CSRF -> JWT Filter -> `ExceptionTranslationFilter` -> `AuthorizationFilter`). You can even define multiple chains using `@Order(1)` (e.g., JWT for `/api/**`, Form Login for `/admin/**`).",
            whyItExists: "• Standard Servlet Filters managed by Tomcat can't easily use `@Service` / `@Repository` Dependency Injection.\n• Spring Security bridges Tomcat's filter chain cleanly into Spring's IoC container.",
            flowDiagram: {
              title: "Inside Spring Security Filter Architecture",
              subtitle: "Every step before a request reaches DispatcherServlet & @RestController",
              phase1Label: "SERVLET SECURITY FILTER CHAIN",
              steps: [
                { step: 1, title: "HTTP Request Hits Tomcat", desc: "Before Spring MVC / DispatcherServlet", icon: "🌐" },
                { step: 2, title: "DelegatingFilterProxy -> FilterChainProxy", desc: "Bridges Servlet container into Spring IoC Security Bean", icon: "🔀" },
                { step: 3, title: "SecurityFilterChain Executes Ordered Filters", desc: "CorsFilter -> JwtAuthFilter -> AuthorizationFilter", icon: "🛡️", highlight: true }
              ],
              branches: {
                condition: "Did Authentication & Role Checks Pass?",
                options: [
                  {
                    label: "Authorized (Valid User + Role)",
                    badgeText: "✓ PASS TO CONTROLLER",
                    description: "SecurityContextHolder populated cleanly",
                    color: "green",
                    steps: [
                      { step: "4a", title: "Enters DispatcherServlet -> @RestController", desc: "Handles request & clears SecurityContext on exit", icon: "🚀" }
                    ]
                  },
                  {
                    label: "Failed Auth / Missing Role",
                    badgeText: "❌ 401 / 403 RETURNED",
                    description: "ExceptionTranslationFilter intercepts",
                    color: "red",
                    steps: [
                      { step: "4b", title: "AuthenticationEntryPoint / AccessDeniedHandler", desc: "Returns JSON 401/403 (bypasses @ControllerAdvice!)", icon: "🛑" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "// Request path summary:\n// Tomcat -> DelegatingFilterProxy -> FilterChainProxy -> SecurityFilterChain\n//   [1] CorsFilter\n//   [2] CsrfFilter (disabled for stateless REST)\n//   [3] JwtAuthenticationFilter (your custom OncePerRequestFilter)\n//   [4] ExceptionTranslationFilter (catches 401 / 403)\n//   [5] AuthorizationFilter (checks roles/paths)\n// -> DispatcherServlet -> @RestController\n\n// Multiple Filter Chains Example:\n@Bean @Order(1)\nSecurityFilterChain apiChain(HttpSecurity http) throws Exception {\n    return http.securityMatcher(\"/api/**\")\n        .authorizeHttpRequests(a -> a.anyRequest().authenticated()).build();\n}",
              explanation: "Because filters run **before** `DispatcherServlet`, exceptions thrown inside Security filters must be handled by `AuthenticationEntryPoint` or `AccessDeniedHandler` — not `@RestControllerAdvice`."
            },
            tradeoffs: "• **Filter Exception Gap**: `@RestControllerAdvice` does NOT catch `401`/`403` errors thrown in security filters unless explicitly forwarded with `HandlerExceptionResolver`.\n• **Multiple chains tip**: When defining multiple `SecurityFilterChain` beans, always set `.securityMatcher(...)` + `@Order(1)` or the first chain matches every URL!",
            followUpQuestions: [
              {
                "question": "Can an application have multiple SecurityFilterChain beans?",
                "answer": "• **Yes!** Use `@Order(1)` with `.securityMatcher(\"/api/**\")` for stateless JWT APIs, and `@Order(2)` for Actuator or web admin login routes."
              },
              {
                "question": "Why must a custom `JwtAuthFilter` extend `OncePerRequestFilter` instead of implementing plain `jakarta.servlet.Filter`?",
                "answer": "Servlet containers (`FORWARD` / `ERROR` internal dispatches like redirecting to `/error`) invoke standard `Filter`s **multiple times per single HTTP request**, wasting CPU validating signatures twice or clearing SecurityContext accidentally—`OncePerRequestFilter` runs cleanly once!"
              }
            ],
            usedInProduction: "• Essential knowledge when debugging why a custom JWT filter ran twice (registered both as `@Component` and `.addFilterBefore(...)`!) or why CORS failed before a controller.",
            relatedTopics: ["sb-security-filter-chain-dsl", "sb-jwt-authentication-flow", "sb-filter-vs-interceptor"]
          }
        },
        {
          id: "sb-security-filter-chain-dsl",
          question: "How has Spring Security 6+ changed configuration, and why was WebSecurityConfigurerAdapter removed?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`WebSecurityConfigurerAdapter` was removed completely in **Spring Boot 3 / Security 6**. Now you simply expose a **`@Bean SecurityFilterChain`** configured with clean Lambda DSL methods (`authorizeHttpRequests`, `requestMatchers`, `csrf(csrf -> csrf.disable())`) and use `@EnableMethodSecurity`.",
            mentalModel: "Think of upgrading old inheritance to clean LEGO blocks:\n• **Old Security 5**: Extend one huge `WebSecurityConfigurerAdapter` class and override 5 confusing methods.\n• **New Security 6**: Build a clean `@Bean SecurityFilterChain` using fluent Lambda blocks — shorter, clearer, and GraalVM-friendly.",
            whatItIs: "**Top 5 Breaking Changes from Security 5 -> Security 6:**\n1. **`WebSecurityConfigurerAdapter` Removed**: Define `@Bean SecurityFilterChain securityFilterChain(HttpSecurity http)` directly.\n2. **`authorizeRequests()` -> `authorizeHttpRequests()`**: Uses faster `AuthorizationManager`.\n3. **`antMatchers()` / `mvcMatchers()` -> `requestMatchers()`**: Unified cleaner URL matcher.\n4. **Lambda DSL Mandatory (No `.and()`)**: Write `.csrf(c -> c.disable())` instead of chaining `.csrf().disable().and()`.\n5. **`@EnableGlobalMethodSecurity` -> `@EnableMethodSecurity`**: Simpler annotation (`prePostEnabled = true` is on by default!).",
            whyItExists: "• Encourages composition over inheritance, eliminates `.and()` chaining bugs, and supports Spring Boot 3 Ahead-of-Time (AOT) compilation.",
            comparisonTable: {
              title: "Spring Security 5 vs Security 6 (Boot 3+)",
              headers: ["Legacy Security 5", "Modern Security 6 (Boot 3+)"],
              rows: [
                ["Extend `WebSecurityConfigurerAdapter`", "Expose `@Bean SecurityFilterChain`"],
                ["`authorizeRequests()` + `.antMatchers()`", "`authorizeHttpRequests()` + `.requestMatchers()`"],
                ["`.csrf().disable().and()`", "Lambda DSL: `.csrf(c -> c.disable())`"],
                ["`@EnableGlobalMethodSecurity(prePostEnabled = true)`", "`@EnableMethodSecurity`"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "@Configuration\n@EnableWebSecurity\n@EnableMethodSecurity // Replaces @EnableGlobalMethodSecurity\npublic class SecurityConfig {\n\n    @Bean\n    public SecurityFilterChain securityFilterChain(HttpSecurity http, JwtAuthFilter jwtFilter) throws Exception {\n        return http\n            .csrf(csrf -> csrf.disable()) // Safe ONLY for stateless Bearer JWT APIs\n            .cors(Customizer.withDefaults())\n            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))\n            .authorizeHttpRequests(auth -> auth\n                .requestMatchers(\"/api/v1/auth/**\", \"/actuator/health\").permitAll()\n                .requestMatchers(\"/api/v1/admin/**\").hasRole(\"ADMIN\")\n                .anyRequest().authenticated()\n            )\n            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)\n            .build();\n    }\n}",
              explanation: "Order matters inside `authorizeHttpRequests`: always list specific `.permitAll()` and `.hasRole(...)` rules *before* `.anyRequest().authenticated()`."
            },
            tradeoffs: "• **Migration note**: Deprecated chaining methods like `.and()` won't compile cleanly (and are removed completely in Security 7) — convert all rules to Lambda DSL during Spring Boot 3 upgrades.",
            followUpQuestions: [
              {
                "question": "Why might your custom JwtAuthFilter execute TWICE in Spring Boot?",
                "answer": "• If `JwtAuthFilter` is marked `@Component` **AND** also added inside `SecurityFilterChain` via `.addFilterBefore(...)`, Spring Boot auto-registers `@Component` filters in Tomcat *and* Security registers it again! Extend `OncePerRequestFilter` OR instantiate without `@Component` / disable via `FilterRegistrationBean`."
              },
              {
                "question": "How do you expose TWO completely separate Security rules in Spring Security 6 (`Basic Auth` for `/actuator/**` vs `JWT` for `/api/**`)?",
                "answer": "Define two distinct `@Bean SecurityFilterChain` beans annotated with **`@Order(1)`** + `.securityMatcher(\"/actuator/**\")` and **`@Order(2)`** + `.securityMatcher(\"/api/**\")` cleanly!"
              }
            ],
            usedInProduction: "• Mandatory baseline in 100% of Spring Boot 3.x microservices.",
            relatedTopics: ["sb-security-architecture", "sb-spring-boot-3-migration", "sb-jwt-authentication-flow"]
          }
        },
        {
          id: "sb-authentication-vs-authorization",
          question: "What is the difference between Authentication and Authorization, and how does SecurityContextHolder manage state?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "**Authentication** checks **who you are** (password / JWT / OAuth2 — failure returns `401 Unauthorized`). **Authorization** checks **what you are allowed to do** (roles / permissions — failure returns `403 Forbidden`). Once authenticated, Spring stores the `Authentication` object in **`SecurityContextHolder`** (inside a `ThreadLocal` by default) for the duration of that HTTP request.",
            mentalModel: "Think of entering an office building:\n• **Authentication (`401`)**: Scanning your passport/ID at the lobby desk to prove who you are.\n• **Authorization (`403`)**: Trying to swipe your employee badge into the Server Room — if you lack `ROLE_ADMIN`, access is denied.\n• **`SecurityContextHolder`**: The badge clipped to your shirt while walking around inside the building for that request.",
            whatItIs: "**How They Work Together:**\n• **`SecurityContextHolder`**: Stores `SecurityContext` -> `Authentication` (holds `Principal`, `Authorities`, `isAuthenticated = true`). Uses `ThreadLocal` so any Controller or Service on that HTTP thread can check the user.\n• **Roles vs Authorities**:\n  - A **Role** is just an Authority with prefix **`ROLE_`** (e.g., `ROLE_ADMIN`).\n  - `.hasRole(\"ADMIN\")` automatically checks for `ROLE_ADMIN`.\n  - `.hasAuthority(\"orders:write\")` checks the exact string without adding `ROLE_`.",
            whyItExists: "• Lets any service or controller check the logged-in user cleanly without passing `User user` through every method signature.",
            comparisonTable: {
              title: "Authentication vs Authorization",
              headers: ["Aspect", "Authentication (AuthN)", "Authorization (AuthZ)"],
              rows: [
                ["Core Question", "**Who are you?**", "**What can you do?**"],
                ["When It Runs", "First (Step 1)", "Second (Step 2)"],
                ["HTTP Failure Code", "`401 Unauthorized`", "`403 Forbidden`"],
                ["Spring Classes", "`AuthenticationManager`, `UserDetailsService`", "`AuthorizationFilter`, `@PreAuthorize`"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Preferred in Controller: inject user directly via @AuthenticationPrincipal\n@GetMapping(\"/api/v1/me\")\npublic UserProfile getCurrentUser(@AuthenticationPrincipal UserDetails user) {\n    return profileService.getByEmail(user.getUsername());\n}\n\n// Accessing inside any Service on the same thread:\nAuthentication auth = SecurityContextHolder.getContext().getAuthentication();\nString currentUsername = auth.getName();",
              explanation: "`@AuthenticationPrincipal` keeps your Controllers clean and easy to unit test compared to calling `SecurityContextHolder.getContext()` everywhere."
            },
            tradeoffs: "• **`@Async` ThreadLocal Trap**: Because `SecurityContextHolder` uses `ThreadLocal`, child threads (`@Async` or `CompletableFuture.supplyAsync()`) start with an **empty** `SecurityContext`!\n• **Fix**: Wrap executors with **`DelegatingSecurityContextAsyncTaskExecutor`** (or Spring's Virtual Thread context propagation).",
            followUpQuestions: [
              {
                "question": "What happens if you pass \"ROLE_ADMIN\" into hasRole(\"ROLE_ADMIN\")?",
                "answer": "• Spring throws an `IllegalArgumentException`! Because `hasRole()` already prepends `ROLE_`, pass `.hasRole(\"ADMIN\")` OR use `.hasAuthority(\"ROLE_ADMIN\")`."
              },
              {
                "question": "Why is `SecurityContextHolder` empty when threads spawn via **`@Async` or `CompletableFuture.supplyAsync()`**?",
                "answer": "`SecurityContextHolder` defaults to `ThreadLocal` (`MODE_THREADLOCAL`). Pass security context cleanly across executors using **`DelegatingSecurityContextAsyncTaskExecutor`** (`avoid MODE_GLOBAL in servers`)!"
              }
            ],
            usedInProduction: "• Used across multi-tenant services to read the current user's `tenantId` & roles safely before executing DB queries.",
            relatedTopics: ["sb-security-architecture", "sb-security-exception-handling", "sb-async-task-executor"]
          }
        },
        {
          id: "sb-userdetailsservice-authprovider",
          question: "How do UserDetailsService, PasswordEncoder, and AuthenticationManager interact during authentication?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "During login, **`AuthenticationManager`** passes your credentials (`UsernamePasswordAuthenticationToken`) to **`DaoAuthenticationProvider`**. That provider calls **`UserDetailsService.loadUserByUsername()`** to fetch the user from your DB, checks the hashed password using **`PasswordEncoder.matches()`**, and returns an authenticated token.",
            mentalModel: "Think of verifying a member at a gym desk:\n• **`AuthenticationManager`**: Front desk coordinator.\n• **`DaoAuthenticationProvider`**: Clerk verifying username & password.\n• **`UserDetailsService`**: Looks up your member profile from Postgres.\n• **`PasswordEncoder`**: Verifies your raw password matches the stored `BCrypt` hash.",
            whatItIs: "**Step-by-Step Login Verification:**\n1. **Submit Login**: Auth controller passes `new UsernamePasswordAuthenticationToken(email, rawPassword)` to `AuthenticationManager.authenticate(...)`.\n2. **`ProviderManager` Delegates**: Loops through providers until **`DaoAuthenticationProvider`** handles it.\n3. **Load User**: Calls `yourUserDetailsService.loadUserByUsername(email)` -> fetches user + `BCrypt` hash + roles.\n4. **Verify Password**: Calls `passwordEncoder.matches(rawPassword, dbHash)`. Always use **`BCryptPasswordEncoder`** or **`Argon2PasswordEncoder`** (never MD5 or plain SHA-256!).\n5. **Success**: Returns fully populated `Authentication` so you can issue a JWT (or start a session).",
            whyItExists: "• Cleanly decouples *where* users live (Postgres, LDAP, Cognito) from *how* passwords are verified and *what* login protocol is used.",
            flowDiagram: {
              title: "Username / Password Authentication Flow in Spring Security",
              subtitle: "How AuthenticationManager -> DaoAuthenticationProvider -> UserDetailsService work together",
              steps: [
                { step: 1, title: "POST /login -> AuthenticationManager.authenticate()", desc: "Passes UsernamePasswordAuthenticationToken(email, rawPassword)", icon: "🔑" },
                { step: 2, title: "DaoAuthenticationProvider Intercepts", desc: "Selected by ProviderManager for username/password tokens", icon: "🕵️" },
                { step: 3, title: "UserDetailsService.loadUserByUsername(email)", desc: "Queries Postgres/DB to load UserDetails (hashed password + roles)", icon: "🗄️" },
                { step: 4, title: "PasswordEncoder.matches(raw, hashed)", desc: "Compares salted BCrypt / Argon2 hash safely in constant time", icon: "🔐", highlight: true }
              ],
              branches: {
                condition: "Does Password Match & Account Is Active?",
                options: [
                  {
                    label: "Valid Credentials",
                    badgeText: "✓ AUTHENTICATED",
                    description: "Returns populated Authentication object",
                    color: "green",
                    steps: [
                      { step: "5a", title: "Generate JWT / Set SecurityContext", desc: "User logs in cleanly with 200 OK", icon: "✅" }
                    ]
                  },
                  {
                    label: "Invalid Email or Password",
                    badgeText: "❌ 401 BAD CREDENTIALS",
                    description: "Masks UsernameNotFound as BadCredentials",
                    color: "red",
                    steps: [
                      { step: "5b", title: "Throws BadCredentialsException", desc: "Prevents user-enumeration email guessing attacks!", icon: "🛑" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "@Service\npublic class CustomUserDetailsService implements UserDetailsService {\n    private final UserRepository userRepo;\n    public CustomUserDetailsService(UserRepository userRepo) { this.userRepo = userRepo; }\n\n    @Override\n    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {\n        var user = userRepo.findByEmail(email)\n            .orElseThrow(() -> new UsernameNotFoundException(\"User not found\"));\n        return org.springframework.security.core.userdetails.User.withUsername(user.getEmail())\n            .password(user.getPasswordHash()) // BCrypt stored in DB!\n            .roles(user.getRole())\n            .build();\n    }\n}\n\n@Bean PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(12); }\n@Bean AuthenticationManager authManager(AuthenticationConfiguration cfg) throws Exception {\n    return cfg.getAuthenticationManager();\n}",
              explanation: "In Spring Security 6 / Boot 3, expose `AuthenticationManager` easily from `AuthenticationConfiguration.getAuthenticationManager()` without manual builder wiring."
            },
            tradeoffs: "• **BCrypt Cost Factor Warning**: Don't set BCrypt strength too high (e.g. `16`) — each login could burn >1 second of CPU, making your login API an easy **CPU Denial-of-Service target**! Use `10–12`.",
            followUpQuestions: [
              {
                "question": "Why does DaoAuthenticationProvider hide UsernameNotFoundException by default?",
                "answer": "• To prevent **User Enumeration attacks**: returning identical `401 Bad credentials` stops attackers from probing which email addresses exist in your database."
              },
              {
                "question": "What subtle Timing-Attack vulnerability does Spring Security's `DaoAuthenticationProvider` defend against on wrong usernames?",
                "answer": "Early-returning in 1ms when username isn't found lets attackers enumerate valid emails via latency! Spring runs a **dummy `BCrypt.matches()` check** (`timingProtection`) normalizing bad-username vs bad-password response times!"
              }
            ],
            usedInProduction: "• Standard database-backed authentication flow for email/password REST logins before issuing JWTs.",
            relatedTopics: ["sb-jwt-authentication-flow", "sb-authentication-vs-authorization", "sb-security-architecture"]
          }
        },
        {
          id: "sb-method-security",
          question: "How does Method Security (@PreAuthorize, @PostAuthorize, @Secured) work in Spring Boot?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Enable it with **`@EnableMethodSecurity`** (replaces old `@EnableGlobalMethodSecurity` in Boot 3). Put **`@PreAuthorize`** on service methods to check roles or resource ownership using SpEL *before* the method runs (e.g., `#customerId == authentication.principal.id or hasRole('ADMIN')`), preventing IDOR attacks cleanly.",
            mentalModel: "Think of checking a hotel room key:\n• **URL Security (`requestMatchers`)**: Checks if you are allowed inside the hotel building.\n• **`@PreAuthorize`**: Checks if YOUR keycard actually unlocks **Room 405** before opening the door (stops a user from changing `/orders/101` to `/orders/102` and viewing someone else's order!).",
            whatItIs: "**The 3 Method Security Annotations Compared:**\n• **`@PreAuthorize` (Most Useful & Common)**: Supports rich SpEL expressions + inspects method arguments (`#userId == authentication.name`) **before** executing the method.\n• **`@PostAuthorize`**: Runs **after** the method returns so you can check `returnObject.owner == authentication.name`.\n• **`@Secured` / `@RolesAllowed`**: Older simple role-only list checks — **no SpEL**, so cannot check method arguments or ownership!",
            whyItExists: "• URL rules like `.requestMatchers(\"/orders/**\").authenticated()` only prove you logged in — they don't verify you actually **own** that specific order (**OWASP #1 Broken Access Control / IDOR**).",
            flowDiagram: {
              title: "How @PreAuthorize Prevents Broken Access Control (IDOR)",
              subtitle: "Spring AOP intercepts service method call before running database logic",
              steps: [
                { step: 1, title: "Authenticated User Calls orderService.getOrder(userId, orderId)", desc: "Passes URL auth, reaches @Service AOP proxy", icon: "📞" },
                { step: 2, title: "AuthorizationManagerBeforeMethodInterceptor", desc: "Evaluates SpEL: #userId == authentication.name or hasRole('ADMIN')", icon: "🔎", highlight: true }
              ],
              branches: {
                condition: "Did the SpEL Ownership / Role Expression Return True?",
                options: [
                  {
                    label: "Owner or Admin (true)",
                    badgeText: "✓ EXECUTE METHOD",
                    description: "Calls real database method cleanly",
                    color: "green",
                    steps: [
                      { step: "3a", title: "OrderService.getOrder() Executes", desc: "Returns user's own order DTO safely", icon: "✅" }
                    ]
                  },
                  {
                    label: "Another User's ID (false)",
                    badgeText: "❌ 403 ACCESS DENIED",
                    description: "Blocked BEFORE touching the DB",
                    color: "red",
                    steps: [
                      { step: "3b", title: "Throws AccessDeniedException (403)", desc: "Attacker blocked from viewing someone else's data!", icon: "🛑" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "@Configuration\n@EnableMethodSecurity // Required in Security Config!\npublic class MethodSecConfig {}\n\n@Service\npublic class AccountService {\n    // 1. Role OR Parameter Ownership check (Blocks IDOR attacks!)\n    @PreAuthorize(\"#email == authentication.name or hasRole('ADMIN')\")\n    public AccountDto getByEmail(String email) {\n        return repo.findDtoByEmail(email);\n    }\n\n    // 2. Inspect returned object before sending back\n    @PostAuthorize(\"returnObject.ownerUsername() == authentication.name\")\n    public OrderDto getOrder(Long orderId) {\n        return repo.findDto(orderId);\n    }\n}",
              explanation: "Because `@PreAuthorize` uses Spring AOP proxies, it must be on a `public` bean method called from outside — same-class `this.` calls bypass it!"
            },
            tradeoffs: "• **`@PostAuthorize` Danger on Writes**: Never put `@PostAuthorize` on `UPDATE`/`DELETE` methods! The database update **already ran** before `@PostAuthorize` checks `returnObject` (only use `@PostAuthorize` on read methods).\n• **Tip**: Ensure compiled bytecode preserves parameter names (`-parameters` javac flag, enabled automatically by Spring Boot Maven/Gradle plugin).",
            followUpQuestions: [
              {
                "question": "What replaced @EnableGlobalMethodSecurity in Spring Boot 3?",
                "answer": "• **`@EnableMethodSecurity`**! Notice `@PreAuthorize` / `@PostAuthorize` are enabled by default in it without needing `(prePostEnabled = true)`."
              },
              {
                "question": "Compare **`@PreAuthorize(\"#id == authentication.principal.id\")`** vs **`@PostAuthorize(\"returnObject.owner == authentication.name\")`**!",
                "answer": "`@PreAuthorize` checks inputs cleanly **before** hitting Postgres (`zero wasted DB I/O`); `@PostAuthorize` executes the DB read first so RBAC can inspect loaded entity attributes (`returnObject.dept`) before throwing `403`!"
              }
            ],
            usedInProduction: "• Standard defense against IDOR (Insecure Direct Object Reference) vulnerabilities across multi-tenant SaaS & FinTech APIs.",
            relatedTopics: ["sb-authentication-vs-authorization", "sb-aop-internals", "sb-security-exception-handling"]
          }
        },
        {
          id: "sb-cors-csrf-protection",
          question: "What is CSRF (Cross-Site Request Forgery) and why is csrf.disable() common for stateless REST APIs?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "**CSRF** tricks a victim's browser into making an unwanted `POST`/`DELETE` request to a trusted bank site because the browser **automatically sends session cookies** on every request. When your REST API uses stateless **JWTs sent via the `Authorization: Bearer` header** (NOT cookies!), browsers cannot auto-send that header from third-party sites — so `csrf.disable()` is safe.",
            mentalModel: "Think of a pre-signed check in your coat pocket (`Cookie`) vs typing a 6-digit app PIN (`Authorization header`):\n• If a trick website submits a hidden form to `bank.com/transfer`, your browser **automatically attaches your bank Cookie** -> money stolen!\n• If `bank.com` requires `Authorization: Bearer <token>` in a custom HTTP header, JavaScript on another website cannot read or auto-attach it!",
            whatItIs: "**The Golden Rule on `csrf.disable()`:**\n• **Safe to disable CSRF (`http.csrf(c -> c.disable())`)**: ONLY when authentication relies on non-cookie headers (e.g., `Authorization: Bearer <jwt>`, API Keys).\n• **MUST KEEP CSRF ENABLED**: Whenever your app stores a session cookie (`JSESSIONID`) OR stores JWT tokens inside an **`HttpOnly` Cookie**! Browsers automatically attach `HttpOnly` cookies on cross-site requests.\n• **How Spring Protects Against CSRF**: Uses a secret random `XSRF-TOKEN` (`CsrfFilter`) checked on `POST`, `PUT`, `PATCH`, `DELETE` (not `GET`).",
            whyItExists: "• Spring Security enables CSRF by default, which surprises beginners when their `POST /api/login` returns `403 Forbidden` even without security rules!",
            flowDiagram: {
              title: "When to Disable vs Enable CSRF Protection",
              subtitle: "Depends on WHERE your client stores and sends the auth token",
              steps: [
                { step: 1, title: "Malicious Evil Site Submits Hidden POST -> api.bank.com", desc: "Attempts to forge an action while victim is logged in", icon: "🕵️" }
              ],
              branches: {
                condition: "How Does Client Send Credentials?",
                options: [
                  {
                    label: "Authorization: Bearer JWT Header",
                    badgeText: "✓ IMMUNE -> CSRF OFF OK",
                    description: "Browsers never auto-attach custom headers",
                    color: "green",
                    steps: [
                      { step: "2a", title: "Request Arrives Without Auth Header", desc: "Rejected with 401 -> Safe to keep csrf.disable()", icon: "🛡️" }
                    ]
                  },
                  {
                    label: "Session / JWT Stored in Cookies",
                    badgeText: "⚠️ VULNERABLE -> KEEP CSRF ON",
                    description: "Browsers auto-attach cookies automatically!",
                    color: "amber",
                    steps: [
                      { step: "2b", title: "Require X-XSRF-TOKEN + SameSite=Lax/Strict", desc: "Use CookieCsrfTokenRepository to block forged forms", icon: "🔐" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "// Case 1: Stateless REST API using `Authorization: Bearer <jwt>`\nhttp.csrf(csrf -> csrf.disable());\n\n// Case 2: React/Angular SPA using Session Cookies OR HttpOnly JWT Cookies -> Keep CSRF ON!\nhttp.csrf(csrf -> csrf\n    .csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse())\n    .csrfTokenRequestHandler(new SpaCsrfTokenRequestHandler()) // Boot 3 SPA support\n);",
              explanation: "In Spring Security 6, if you enable cookie CSRF for a React/Next.js SPA, use `SpaCsrfTokenRequestHandler` so BREACH protection works seamlessly."
            },
            tradeoffs: "• **#1 Production Mistake**: Developers store JWTs inside an **`HttpOnly` Cookie** (for XSS safety) AND copy-paste `csrf.disable()`, leaving the app vulnerable to CSRF!\n• **Rule**: `HttpOnly Cookie` = keep CSRF enabled + `SameSite=Strict/Lax`. `Authorization: Bearer` header = disable CSRF safely.",
            followUpQuestions: [
              {
                "question": "Which HTTP methods does Spring's CsrfFilter protect by default?",
                "answer": "• State-changing methods: **`POST`**, **`PUT`**, **`PATCH`**, **`DELETE`**.\n• Safe read methods (`GET`, `HEAD`, `OPTIONS`, `TRACE`) are skipped."
              },
              {
                "question": "When MUST you **KEEP CSRF protection ENABLED** in Spring Security even if serving a React/Next.js SPA?",
                "answer": "The instant authentication tokens ride inside **Browser Cookies** (`HttpOnly Session` or Cookie JWT!), browsers attach cookies automatically on cross-site form/fetch requests—so stateful Cookie SPAs strictly require CSRF protection (`CookieCsrfTokenRepository`)!"
              }
            ],
            usedInProduction: "• Mobile backends and API clients use `Bearer` headers (`csrf.disable()`), while BFF (Backend-for-Frontend) web architectures use `HttpOnly` cookies with `CookieCsrfTokenRepository`.",
            relatedTopics: ["sb-jwt-authentication-flow", "sb-cors-configuration", "sb-session-management-stateless"]
          }
        }
      ]
    },
    {
      id: "jwt-oauth2-microservices",
      title: "JWT, OAuth2 & Stateless API Security",
      questions: [
        {
          id: "sb-jwt-authentication-flow",
          question: "How do you design a complete stateless JWT Authentication Filter in Spring Boot?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Build a **`JwtAuthFilter extends OncePerRequestFilter`** and register it before `UsernamePasswordAuthenticationFilter`. On each request: **1.** Read `Authorization: Bearer <token>`, **2.** Verify cryptographic signature & expiration (`exp`), **3.** Extract username & roles, and **4.** Set `UsernamePasswordAuthenticationToken` inside `SecurityContextHolder`.",
            mentalModel: "Think of a tamper-proof music festival wristband:\n• You show your ID once at `/login` and receive a digitally signed **JWT wristband**.\n• At every bar or VIP stage, the guard just verifies the wristband's signature offline using the festival's secret/public key — zero trips back to the central database!",
            whatItIs: "**Step-by-Step JWT Filter Execution:**\n1. **Check Header**: Read `Authorization` header. If missing or doesn't start with `Bearer `, skip filter and let Security reject protected endpoints.\n2. **Verify Signature & Expiry**: Parse the token (`Jwts.parser().verifyWith(secretKey)...`). Reject tampered or expired tokens cleanly.\n3. **Populate `SecurityContextHolder`**: Build `UsernamePasswordAuthenticationToken(principal, null, authorities)` and call `SecurityContextHolder.getContext().setAuthentication(auth)`.\n4. **Stateless Policy**: Keep `SessionCreationPolicy.STATELESS` so Spring never saves `HttpSession` in memory.\n\n• **Bonus Speed Tip**: Store roles inside the JWT claims if ultra-stateless, OR hit Redis/DB only when you need instant account-ban checks.",
            whyItExists: "• Horizontal scaling across 50 Kubernetes pods becomes effortless when any pod can verify tokens locally without sticky sessions or shared session RAM.",
            flowDiagram: {
              title: "Stateless JWT Authentication Request Flow",
              subtitle: "Inside OncePerRequestFilter -> SecurityContextHolder -> Controller",
              steps: [
                { step: 1, title: "Request Arrives with Authorization: Bearer <JWT>", desc: "Hits JwtAuthenticationFilter (OncePerRequestFilter)", icon: "🎫" },
                { step: 2, title: "Parse Header.Payload.Signature with Secret / Public Key", desc: "Checks cryptographic HMAC/RSA signature + exp timestamp", icon: "🔐", highlight: true }
              ],
              branches: {
                condition: "Is the JWT Signature Valid & Not Expired?",
                options: [
                  {
                    label: "Valid JWT",
                    badgeText: "✓ AUTHENTICATED",
                    description: "Sets SecurityContextHolder cleanly",
                    color: "green",
                    steps: [
                      { step: "3a", title: "Set UsernamePasswordAuthenticationToken", desc: "Passes to DispatcherServlet -> @RestController", icon: "🚀" }
                    ]
                  },
                  {
                    label: "Invalid / Expired / Missing JWT",
                    badgeText: "❌ 401 UNAUTHORIZED",
                    description: "Context stays empty -> AuthenticationEntryPoint triggers",
                    color: "red",
                    steps: [
                      { step: "3b", title: "Reject Request at Security Entry Point", desc: "Returns clean JSON 401 Unauthorized without touching Controller", icon: "🛑" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "// 1. Register inside SecurityConfig: .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)\npublic class JwtAuthenticationFilter extends OncePerRequestFilter {\n    private final JwtService jwtService;\n    private final UserDetailsService userDetailsService;\n\n    @Override\n    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)\n            throws ServletException, IOException {\n        String header = req.getHeader(\"Authorization\");\n        if (header == null || !header.startsWith(\"Bearer \")) {\n            chain.doFilter(req, res);\n            return;\n        }\n\n        String token = header.substring(7);\n        String username = jwtService.extractUsername(token); // Throws if signature/exp invalid!\n\n        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {\n            UserDetails user = userDetailsService.loadUserByUsername(username);\n            if (jwtService.isValid(token, user)) {\n                var auth = new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities());\n                auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(req));\n                SecurityContextHolder.getContext().setAuthentication(auth);\n            }\n        }\n        chain.doFilter(req, res);\n    }\n}",
              explanation: "Checking `SecurityContextHolder.getContext().getAuthentication() == null` prevents re-authenticating if already set, and extending `OncePerRequestFilter` guarantees single execution per request."
            },
            tradeoffs: "• **Revocation Problem**: A valid JWT stays valid until it expires (`exp`) even if the user clicks Logout!\n• **Production solution**: Use **short-lived Access Tokens (5–15 min)** + **Refresh Tokens** in DB/Redis, or blacklist logged-out `jti` token IDs in Redis until expiry.\n• **Never store sensitive secrets in JWT Payload**: The Header and Payload are only Base64-encoded (anyone can decode them at `jwt.io`), NOT encrypted!",
            followUpQuestions: [
              {
                "question": "What is the difference between Access Tokens and Refresh Tokens?",
                "answer": "• **Access Token**: Short-lived (10–15 min), sent on every API call.\n• **Refresh Token**: Long-lived (7–30 days), stored securely (`HttpOnly` cookie / DB), sent only to `/auth/refresh` to mint a fresh Access Token without re-logging in."
              },
              {
                "question": "Why never trust the `'alg'` header inside an incoming unverified JWT (`'alg: none'` & RS256->HS256 confusion attack)?",
                "answer": "Classic JWT libraries accepted `'alg': 'none'` or let attackers re-sign HMAC tokens using the public RSA key! Always configure Spring Security `JwtDecoder` explicitly pinning exact trusted signature algorithm (`RS256/ES256`) + `iss`/`aud` claims."
              }
            ],
            usedInProduction: "• Powers custom auth microservices, mobile app APIs, and internal tokens (note: large orgs also pair with OAuth2/Keycloak).",
            relatedTopics: ["sb-security-architecture", "sb-scn-8", "sb-oauth2-resource-server"]
          }
        },
        {
          id: "sb-oauth2-resource-server",
          question: "How do you configure Spring Boot as an OAuth2 Resource Server with JWT verification?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Add `spring-boot-starter-oauth2-resource-server`, point `spring.security.oauth2.resourceserver.jwt.issuer-uri` to your identity provider (Keycloak, Auth0, Okta, Cognito), and enable `.oauth2ResourceServer(o -> o.jwt(...))`. Spring Boot downloads the provider's **public RSA keys (`/.well-known/jwks.json`)** automatically and validates incoming JWTs without writing custom JJWT filter code!",
            mentalModel: "Think of an airport lounge checking Amex cards:\n• The lounge (`Resource Server`) never issues credit cards or stores user passwords.\n• It simply checks the cryptographic signature using Amex's published public keys (`JWKS URL`) to verify the card is genuine and hasn't expired.",
            whatItIs: "**Why Resource Server Beats Hand-Rolled JWT Filters in Enterprise Microservices:**\n**Zero Shared Secrets:**\n• Auth server signs with its **private RSA key**\n• Microservices verify with public keys cached from `jwks.json`.\n• **Zero Password Tables in Business Services**: Identity stays centralized in Keycloak / Auth0 / AWS Cognito.\n• **Built-in Key Rotation**: When the Auth server rotates keys, Spring's `JwtDecoder` refreshes `jwks.json` automatically.\n• **Role Mapping**: Configure a custom `JwtAuthenticationConverter` to map custom claims (like Keycloak's `realm_access.roles`) into Spring's `ROLE_*` authorities.",
            whyItExists: "• Keeps authentication, MFA, SSO, and user management out of your 20 domain microservices.",
            flowDiagram: {
              title: "Spring Boot OAuth2 Resource Server + JWKS Verification",
              subtitle: "Stateless asymmetric RSA verification with Keycloak / Auth0 / Cognito",
              steps: [
                { step: 1, title: "Client Logs In at Auth Server (Keycloak / Okta)", desc: "Receives RS256-signed Access Token (JWT)", icon: "🔑" },
                { step: 2, title: "Client Sends Bearer JWT to Spring Boot Microservice", desc: "Authorization: Bearer eyJhbGciOiJSUzI1Ni...", icon: "🌐" },
                { step: 3, title: "Spring Resource Server Fetches Public Keys (JWKS)", desc: "Cached automatically from /.well-known/jwks.json", icon: "📜", highlight: true },
                { step: 4, title: "Verifies Signature, Expiry & Custom Role Claims", desc: "Allows @PreAuthorize(\"hasRole('ADMIN')\") cleanly!", icon: "✅" }
              ]
            },
            codeDemo: {
              language: "java",
              code: "// 1. application.yml\n// spring.security.oauth2.resourceserver.jwt.issuer-uri=https://auth.revizo.com/realms/prod\n\n// 2. SecurityFilterChain\n@Bean\npublic SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {\n    return http\n        .authorizeHttpRequests(auth -> auth\n            .requestMatchers(\"/public/**\").permitAll()\n            .requestMatchers(\"/orders/**\").hasAuthority(\"SCOPE_orders:read\")\n            .anyRequest().authenticated()\n        )\n        .oauth2ResourceServer(oauth2 -> oauth2.jwt(Customizer.withDefaults()))\n        .build();\n}",
              explanation: "Adding that 1 `issuer-uri` line + `.oauth2ResourceServer(...)` auto-configures `BearerTokenAuthenticationFilter`, `NimbusJwtDecoder`, and JWKS caching."
            },
            tradeoffs: "• **Custom Role Mapping Needed**: Spring expects claims in `scope` (`SCOPE_...`) by default. For Keycloak/Auth0 custom role arrays, write a tiny `JwtAuthenticationConverter` bean.\n• **Startup Dependency**: If the Auth server is down at app boot, `issuer-uri` lookup fails startup — set **`jwk-set-uri`** directly if your service must boot independently.",
            followUpQuestions: [
              {
                "question": "What is a JWKS endpoint?",
                "answer": "• **JSON Web Key Set (`/.well-known/jwks.json`)**: A public endpoint hosted by the Authorization Server exposing current **public** cryptographic keys so microservices verify signatures without ever sharing a private secret."
              },
              {
                "question": "How does Spring's **`NimbusJwtDecoder.withIssuerLocation(...)`** fetch public keys without making network HTTP calls to Okta/Keycloak on every single API request?",
                "answer": "Spring caches the fetched JWKS JSON keys locally in RAM cleanly (`rotating/refetching automatically in background when encountering a newly rotated unknown key ID kid!`)."
              }
            ],
            usedInProduction: "• Standard architecture in enterprise Kubernetes microservice fleets paired with Keycloak, Auth0, Okta, or AWS Cognito.",
            relatedTopics: ["sb-jwt-authentication-flow", "sb-oauth2-client-login", "sb-scn-8"]
          }
        },
        {
          id: "sb-oauth2-client-login",
          question: "What is OAuth2 Authorization Code Grant with PKCE and how does Spring Boot implement it?",
          difficulty: "Advanced",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "**Authorization Code Grant + PKCE** (Proof Key for Code Exchange) is the modern secure OAuth2 login flow. The client generates a random secret **`code_verifier`**, sends its SHA-256 hash (**`code_challenge`**) during redirect, gets a one-time `code`, and swaps `code + code_verifier` at the backend for tokens — stopping code interception attacks.",
            mentalModel: "Think of picking up a locked parcel:\n• You lock a briefcase with a secret password (`code_verifier`) and give the post office ONLY its fingerprint (`code_challenge`).\n• Even if a thief steals the pickup slip (`authorization code`), they can't exchange it without the original secret `code_verifier`!",
            whatItIs: "**Step-by-Step Auth Code + PKCE Flow:**\n1. **Redirect to Login**: App redirects user to Google/GitHub/Keycloak with `code_challenge = SHA256(code_verifier)`.\n2. **User Approves**: Provider redirects back to your callback URL with a short-lived `?code=xyz`.\n3. **Secure Back-Channel Swap**: App sends `code + code_verifier` directly over HTTPS to `/oauth/token` -> receives `Access Token`, `Refresh Token`, and `ID Token` (OIDC).\n• **In Spring Boot**: Add `spring-boot-starter-oauth2-client` and enable `.oauth2Login(Customizer.withDefaults())`.",
            whyItExists: "• Deprecated OAuth2 Implicit Grant leaked tokens straight inside browser URL fragments (`#access_token=...`); PKCE secures both SPAs, Mobile apps, and Server-side BFF apps.",
            flowDiagram: {
              title: "OAuth2 Authorization Code Flow with PKCE",
              subtitle: "Step-by-step Login with Google / GitHub / Keycloak in Spring Boot",
              steps: [
                { step: 1, title: "Client Creates code_verifier + SHA256 code_challenge", desc: "Keeps verifier secret locally", icon: "🔐" },
                { step: 2, title: "User Redirected to Provider Login (GitHub / Keycloak)", desc: "Logs in + consents -> Provider returns temporary ?code=abc", icon: "🌐" },
                { step: 3, title: "Spring Sends code + code_verifier to /token Endpoint", desc: "Provider verifies SHA256(verifier) == stored code_challenge", icon: "⚡", highlight: true },
                { step: 4, title: "Issues Access Token + ID Token (OIDC)", desc: "Authenticated safely without exposing tokens in browser URL!", icon: "✅" }
              ]
            },
            codeDemo: {
              language: "java",
              code: "// 1. application.yml (pom: spring-boot-starter-oauth2-client)\n// spring.security.oauth2.client.registration.github:\n//   client-id: ${GITHUB_CLIENT_ID}\n//   client-secret: ${GITHUB_CLIENT_SECRET}\n//   scope: read:user,user:email\n\n// 2. SecurityFilterChain\n@Bean\npublic SecurityFilterChain oauthLoginChain(HttpSecurity http) throws Exception {\n    return http\n        .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())\n        .oauth2Login(Customizer.withDefaults()) // Handles redirect, PKCE & /login/oauth2/code/* callback!\n        .build();\n}",
              explanation: "With `spring-boot-starter-oauth2-client`, Spring Boot auto-wires Google, GitHub, Facebook, and Okta endpoints by default — just supply client credentials."
            },
            tradeoffs: "• **BFF Architecture Pattern**: In modern React/Next.js apps, keep tokens safely inside a Spring Cloud Gateway / Spring Boot **BFF (`oauth2Login`)** using encrypted `HttpOnly` session cookies (stored in Redis via Spring Session) instead of storing tokens in browser `localStorage`.",
            followUpQuestions: [
              {
                "question": "What is the difference between OAuth2 and OpenID Connect (OIDC)?",
                "answer": "• **OAuth2**: For **Authorization** (gives an Access Token letting an app call APIs on your behalf).\n• **OIDC**: Identity layer **on top of OAuth2** for **Authentication** (adds a signed `ID Token` telling the app *who* logged in)."
              },
              {
                "question": "Why did OAuth 2.1 make **PKCE (`code_verifier` + SHA-256 `code_challenge`)** mandatory even for Confidential Web Backend Clients?",
                "answer": "PKCE prevents Authorization Code Interception AND Code Injection attacks cleanly across mobile apps, SPAs, and backend redirects with near-zero complexity."
              }
            ],
            usedInProduction: "• Powers Sign in with Google / GitHub / Microsoft Entra ID in B2C portals and enterprise SSO BFF gateways.",
            relatedTopics: ["sb-oauth2-resource-server", "sb-session-management-stateless"]
          }
        },
        {
          id: "sb-session-management-stateless",
          question: "What are the 4 SessionCreationPolicy modes in Spring Security and when should you use each?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Spring Security supports 4 session modes: **`STATELESS`** (never create/use `HttpSession` — required for JWT APIs), **`IF_REQUIRED`** (default — creates session only when needed like form login), **`ALWAYS`** (always creates session), and **`NEVER`** (never creates a session itself, but reuses one if something else created it).",
            mentalModel: "Think of paying at a café:\n• **`STATELESS`**: Pay cash each time — zero tabs or accounts stored (`JWT`).\n• **`IF_REQUIRED`**: Open a customer tab only if you ask for ongoing table service.\n• **`ALWAYS`**: Force every person walking in to open a tab.",
            whatItIs: "**The 4 Modes at a Glance:**\n1. **`SessionCreationPolicy.STATELESS`**: Spring Security **never** creates or reads `HttpSession` (`JSESSIONID`). Every request must carry a JWT / API Key.\n2. **`SessionCreationPolicy.IF_REQUIRED` (Default)**: Creates a session only if Security needs one (e.g., Form Login or OAuth2 `oauth2Login`).\n3. **`SessionCreationPolicy.ALWAYS`**: Always creates an `HttpSession` even on anonymous requests.\n4. **`SessionCreationPolicy.NEVER`**: Spring Security won't create one, **but** will still read an existing session created by your app code.",
            whyItExists: "• Keeping `HttpSession` alive across millions of API calls wastes server RAM and forces sticky load balancers unless externalized to Redis.",
            comparisonTable: {
              title: "4 SessionCreationPolicy Modes",
              headers: ["Policy", "Creates Session?", "Reads Existing Session?", "Best Used For"],
              rows: [
                ["`STATELESS`", "❌ Never", "❌ Never", "**REST APIs using JWT / Bearer tokens**"],
                ["`IF_REQUIRED`", "Only when needed", "✅ Yes", "Traditional web login / OAuth2 BFF"],
                ["`ALWAYS`", "✅ Always", "✅ Yes", "Rare stateful tracking portals"],
                ["`NEVER`", "❌ Never", "✅ Yes (if app created)", "Hybrid apps managing session manually"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "@Bean\npublic SecurityFilterChain apiSecurity(HttpSecurity http) throws Exception {\n    return http\n        .csrf(csrf -> csrf.disable())\n        // Mandatory for scalable JWT REST microservices!\n        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))\n        .authorizeHttpRequests(a -> a.anyRequest().authenticated())\n        .build();\n}",
              explanation: "Notice that `STATELESS` disables `HttpSessionSecurityContextRepository`, so Spring never sets `JSESSIONID` cookies on API responses."
            },
            tradeoffs: "• **Watch out**: Forgetting `.sessionCreationPolicy(STATELESS)` on a JWT login endpoint can cause Spring to cache your logged-in `Authentication` inside `JSESSIONID` — masking broken JWT verification during testing!",
            followUpQuestions: [
              {
                "question": "If a stateful app MUST scale across multiple Kubernetes pods, how do you scale HttpSession?",
                "answer": "• Add **`spring-session-data-redis`** (`@EnableRedisHttpSession`) so Tomcat stores sessions centrally inside Redis instead of single-pod JVM memory."
              },
              {
                "question": "If a Spring Security filter accidentally omits `sessionCreationPolicy(SessionCreationPolicy.STATELESS)`, what silently breaks horizontal scaling?",
                "answer": "Spring silently allocates stateful **`JSESSIONID`** HTTP sessions in local Tomcat JVM heap on errors/redirects, consuming RAM and causing random `401` drops whenever load balancers route the next packet to Pod B!"
              }
            ],
            usedInProduction: "• `STATELESS` is standard on 100% of Bearer/JWT microservice APIs\n• BFF gateways use `IF_REQUIRED` + Spring Session Redis.",
            relatedTopics: ["sb-jwt-authentication-flow", "sb-cors-csrf-protection"]
          }
        },
        {
          id: "sb-security-exception-handling",
          question: "How do you handle 401 Unauthorized vs 403 Forbidden custom JSON responses in Spring Security?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Because security filters run before `@RestControllerAdvice`, you must customize Security errors using **`AuthenticationEntryPoint`** (for **`401 Unauthorized`** when missing/invalid credentials) and **`AccessDeniedHandler`** (for **`403 Forbidden`** when a logged-in user lacks required roles) inside `http.exceptionHandling(...)`.",
            mentalModel: "Think of a VIP lounge:\n• **`401 Unauthorized` (`AuthenticationEntryPoint`)**: You have no ticket or an expired ticket — Who are you? Log in first!\n• **`403 Forbidden` (`AccessDeniedHandler`)**: Your ticket is real, **but** you don't have VIP access — I know you are Alice, but only Admins may enter here.",
            whatItIs: "**Why `@RestControllerAdvice` Misses Security Errors (and Two Ways to Fix):**\n• `FilterChainProxy` runs *before* `DispatcherServlet`, so `ExceptionTranslationFilter` catches auth failures first.\n• **Fix Option A**: Write clean JSON directly in `AuthenticationEntryPoint` (`401`) & `AccessDeniedHandler` (`403`).\n• **Fix Option B (Ultra Clean!)**: Inject `HandlerExceptionResolver` into both handlers and delegate to `@RestControllerAdvice` so ALL errors use one RFC 7807 format!",
            whyItExists: "• By default, unconfigured Security redirects API calls to an HTML `/login` page (`302`) or empty `403` body — breaking React/mobile JSON parsers.",
            comparisonTable: {
              title: "401 Unauthorized vs 403 Forbidden",
              headers: ["Aspect", "401 Unauthorized", "403 Forbidden"],
              rows: [
                ["Meaning", "Not logged in / bad or expired token", "Logged in, but lacks Role / Permission"],
                ["Spring Interface", "`AuthenticationEntryPoint`", "`AccessDeniedHandler`"],
                ["Exception Caught", "`AuthenticationException`", "`AccessDeniedException`"],
                ["Frontend Action", "Redirect to Login / Refresh JWT", "Show Permission Denied message"]
              ]
            },
            flowDiagram: {
              title: "Spring Security 401 vs 403 Exception Handling",
              subtitle: "Inside ExceptionTranslationFilter before DispatcherServlet",
              steps: [
                { step: 1, title: "Request Fails Security Check", desc: "Caught by ExceptionTranslationFilter inside SecurityFilterChain", icon: "🚨" }
              ],
              branches: {
                condition: "Which Exception Was Thrown?",
                options: [
                  {
                    label: "AuthenticationException (Missing / Expired JWT)",
                    badgeText: "🔑 401 ENTRY POINT",
                    description: "User identity unknown or invalid",
                    color: "amber",
                    steps: [
                      { step: "2a", title: "Calls AuthenticationEntryPoint.commence()", desc: "Returns JSON 401 Unauthorized (never HTML redirect!)", icon: "📄" }
                    ]
                  },
                  {
                    label: "AccessDeniedException (Missing ROLE_ADMIN)",
                    badgeText: "🚫 403 ACCESS DENIED",
                    description: "User is authenticated, lacks permission",
                    color: "red",
                    steps: [
                      { step: "2b", title: "Calls AccessDeniedHandler.handle()", desc: "Returns JSON 403 Forbidden", icon: "🛑" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "@Configuration\npublic class SecurityExceptionsConfig {\n\n    // Pro Tip: Delegate to HandlerExceptionResolver so @RestControllerAdvice handles JSON formatting!\n    @Bean\n    public AuthenticationEntryPoint authEntryPoint(\n            @Qualifier(\"handlerExceptionResolver\") HandlerExceptionResolver resolver) {\n        return (req, res, ex) -> resolver.resolveException(req, res, null, ex);\n    }\n\n    @Bean\n    public AccessDeniedHandler accessDeniedHandler(\n            @Qualifier(\"handlerExceptionResolver\") HandlerExceptionResolver resolver) {\n        return (req, res, ex) -> resolver.resolveException(req, res, null, ex);\n    }\n\n    // Wire in SecurityFilterChain:\n    // http.exceptionHandling(ex -> ex\n    //     .authenticationEntryPoint(authEntryPoint(resolver))\n    //     .accessDeniedHandler(accessDeniedHandler(resolver)));\n}",
              explanation: "Delegating via `@Qualifier(\"handlerExceptionResolver\")` routes `401` and `403` straight into your `@RestControllerAdvice`, keeping one consistent JSON error structure across the whole app!"
            },
            tradeoffs: "• **Tip if writing to `response.getWriter()` manually**: Always set `response.setStatus(...)` AND `response.setContentType(MediaType.APPLICATION_JSON_VALUE)` before writing JSON bytes.",
            followUpQuestions: [
              {
                "question": "Why would @PreAuthorize AccessDeniedException actually hit @RestControllerAdvice while URL requestMatchers hits AccessDeniedHandler?",
                "answer": "• **Catch**: If you have a broad `@ExceptionHandler(Exception.class)` inside `@RestControllerAdvice`, it catches `@PreAuthorize` `AccessDeniedException` inside MVC and turns it into `500 Internal Server Error` unless you add a specific `@ExceptionHandler(AccessDeniedException.class)` returning `403`!"
              },
              {
                "question": "Why doesn't `@RestControllerAdvice` catch `401 Unauthorized` / `403 Access Denied` thrown inside Spring Security filters?",
                "answer": "Security Filters run strictly **upstream before `DispatcherServlet`** ever invokes controllers or `@RestControllerAdvice`! Customize error JSON cleanly via `.authenticationEntryPoint(...)` (`401`) and `.accessDeniedHandler(...)` (`403`), OR call `HandlerExceptionResolver.resolveException()` inside them!"
              }
            ],
            usedInProduction: "• Standard setup in all REST APIs using unified RFC 7807 `ProblemDetail` responses across both MVC and Security layers.",
            relatedTopics: ["sb-security-architecture", "sb-global-exception-handling", "sb-problem-details-rfc7807"]
          }
        }
      ]
    },
    {
      id: "security-best-practices",
      title: "Security Hardening & Production Ops",
      questions: [
        {
          id: "sb-sql-injection-xss-prevention",
          question: "How does Spring Boot prevent SQL Injection and Cross-Site Scripting (XSS) vulnerabilities?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Spring Data JPA and `JdbcTemplate` bind parameters safely via **`PreparedStatement`** (`:param` / `?`), stopping SQL Injection by default (unless you manually concatenate strings in native queries). For XSS, Spring Security sets protective HTTP headers (`Content-Security-Policy`, `X-Content-Type-Options`) and Thymeleaf auto-escapes HTML output.",
            mentalModel: "Think of a coin-slot vending machine:\n• **Parameterized Queries (`PreparedStatement`)**: Inputs are strictly treated as plain data values inside dedicated parameter slots — never executed as SQL commands.\n• **String Concatenation (`\"...\" + userInput`)**: Lets attackers drop SQL commands (`' OR 1=1 --`) straight into the engine!",
            whatItIs: "**How to Keep Queries & Views 100% Safe:**\n• **SQL Injection Rules**:\n  - Derived JPA methods (`findByName`), JPQL `:param`, and `JdbcTemplate` `?` placeholders are **automatically safe**.\n  - **Danger Spots**: String concatenation inside `nativeQuery = true`, `entityManager.createNativeQuery(...)`, OR unvalidated **`Sort.by(userInput)`** / `ORDER BY` dynamic column names! (Always whitelist allowed sort columns!).\n• **XSS (Cross-Site Scripting) Rules**:\n• Rest JSON APIs shouldn't render raw HTML\n• Set `Content-Security-Policy` headers in Spring Security.\n  - If saving/rendering user HTML (rich text comments), sanitize first with **OWASP Java HTML Sanitizer**.",
            whyItExists: "• SQL Injection & XSS are consistently in the OWASP Top 10 and remain top causes of enterprise customer data breaches.",
            codeDemo: {
              language: "java",
              code: "// ❌ DANGEROUS: Never concatenate strings in SQL / Native Queries!\n// @Query(value = \"SELECT * FROM users WHERE name = '\" + name + \"'\", nativeQuery = true)\n\n// ✅ SAFE: Use named parameter binding (:name)\n@Query(\"SELECT u FROM User u WHERE u.name = :name\")\nOptional<User> findByNameSafe(@Param(\"name\") String name);\n\n// ✅ Security Headers in SecurityFilterChain:\nhttp.headers(headers -> headers\n    .contentSecurityPolicy(csp -> csp.policyDirectives(\"default-src 'self'; script-src 'self'\"))\n    .frameOptions(frame -> frame.deny()) // Blocks Clickjacking\n);",
              explanation: "Also whitelist allowed `Sort` properties from query parameters (`ALLOWED_SORT_FIELDS`) — passing raw `Sort.by(requestParam)` can cause Hibernate exceptions or data probing."
            },
            tradeoffs: "• **False sense of safety**: Spring Security's default `X-XSS-Protection` header is obsolete in modern browsers — **`Content-Security-Policy` (`CSP`)** + proper input validation & output escaping are what actually prevent XSS.",
            followUpQuestions: [
              {
                "question": "Can SQL Injection still happen in Spring Data JPA?",
                "answer": "• **Yes** — if a developer builds dynamic queries via string concatenation (`\"ORDER BY \" + userSortCol` or `\"WHERE name = '\" + input`), or misuses SpEL inside unsafe native queries."
              },
              {
                "question": "Where can **SQL Injection** STILL sneak inside a Spring Data JPA / JDBC app using parameterized queries?",
                "answer": "Dynamic **`ORDER BY` sort columns** (`\"ORDER BY \" + userInput.getSortCol()`) or native SQL `IN` clauses concatenated manually! Always validate sort keys strictly against an immutable **Allowlist Set** (`Set.of(\"createdAt\", \"price\")`)!"
              }
            ],
            usedInProduction: "• Verified automatically in CI/CD pipelines using SAST scanners (SonarQube, Snyk, Checkmarx) blocking any unparameterized SQL string concatenation.",
            relatedTopics: ["sb-derived-queries-jpql", "sb-bean-validation", "sb-security-filter-chain-dsl"]
          }
        },
        {
          id: "sb-secure-actuator-endpoints",
          question: "How do you securely expose and restrict Spring Boot Actuator endpoints in production?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Follow 3 rules in production: **1.** Expose ONLY safe needed endpoints (`health,info,prometheus` — NEVER `*`!), **2.** Put Actuator on a separate internal port (`management.server.port=8081`) hidden from your public internet load balancer, and **3.** Lock sensitive endpoints (`/env`, `/heapdump`, `/loggers`) behind `EndpointRequest.toAnyEndpoint().hasRole(\"ADMIN\")`.",
            mentalModel: "Think of a building utility control room:\n• The main lobby door (`/actuator/health`) is visible so Kubernetes knows you're alive.\n• The breaker box & master keys (`/env`, `/heapdump`, `/loggers`) sit behind a locked back-alley door (`port 8081`) requiring an admin badge!",
            whatItIs: "**Why Exposed Actuator Is a Critical Security Risk:**\n• `/actuator/heapdump` downloads ALL JVM RAM — containing live passwords, JWT signing keys, and user PII!\n• `/actuator/env` lists environment keys (even masked ones leak internal URLs/config).\n• `/actuator/loggers` or `/shutdown` lets attackers change logs or crash pods.\n\n**3-Layer Production Hardening:**\n1. **Minimal Exposure**: `management.endpoints.web.exposure.include=health,metrics,prometheus`.\n2. **Separate Internal Port**: `management.server.port=8081` (Ingress/Nginx only exposes public port `8080`!).\n3. **RBAC + Hide Details**: `show-details=when-authorized` so anonymous `/health` only shows `{\"status\":\"UP\"}`.",
            whyItExists: "• One of the most common real-world misconfigurations in cloud bug bounties is accidentally exposing `*` on public port `8080`.",
            codeDemo: {
              language: "yaml",
              code: "# application-prod.yml\nserver:\n  port: 8080 # Public API port exposed to Ingress\nmanagement:\n  server:\n    port: 8081 # Internal cluster-only port (Prometheus / K8s probes only!)\n  endpoints:\n    web:\n      exposure:\n        include: health,info,metrics,prometheus # NEVER use '*' in prod!\n  endpoint:\n    health:\n      show-details: when-authorized\n\n// In SecurityFilterChain:\n// http.authorizeHttpRequests(a -> a\n//     .requestMatchers(EndpointRequest.to(\"health\")).permitAll()\n//     .requestMatchers(EndpointRequest.toAnyEndpoint()).hasRole(\"ACTUATOR_ADMIN\"));",
              explanation: "Moving `management.server.port` to `8081` guarantees that public load balancers forwarding port `8080` cannot even reach `/actuator/prometheus` or `/env`."
            },
            tradeoffs: "• **Kubernetes Probe Reminder**: When changing `management.server.port=8081`, update your Kubernetes `livenessProbe` and `readinessProbe` YAML to hit port **`8081`** (not `8080`), otherwise Kubernetes kills the pod thinking it is dead!",
            followUpQuestions: [
              {
                "question": "How does Spring Boot protect sensitive values in /actuator/env?",
                "answer": "• Spring Boot masks values in `/env` and `/configprops` by default in Boot 3 (`show-values: never` — even more strict than Boot 2!)."
              },
              {
                "question": "How do Spring Boot Readiness probes verify health safely without exposing internal database error details to unauthenticated scanners?",
                "answer": "Set **`management.endpoint.health.show-details=when-authorized`** cleanly so anonymous probes receive lightweight `{\"status\":\"UP\"}` while internal ops engineers see component diagnostics!"
              }
            ],
            usedInProduction: "• Mandatory checklist item across cloud security audits (CIS benchmarks & SOC2) for every Kubernetes Spring Boot deployment.",
            relatedTopics: ["sb-actuator-overview", "sb-kubernetes-probes", "sb-security-filter-chain-dsl"]
          }
        },
        {
          id: "sb-secrets-management-vault",
          question: "How should sensitive credentials (passwords, API keys) be managed in Spring Boot without hardcoding?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Never commit plain passwords or API keys into Git or `application.yml`. Inject secrets at runtime from **Environment Variables** (populated by **Kubernetes Secrets** / **AWS Secrets Manager** / **GCP Secret Manager**) or use **HashiCorp Vault** (`spring-cloud-starter-vault-config`) for encrypted dynamic secrets & auto-rotation.",
            mentalModel: "Think of house keys:\n• Putting DB passwords in `application.yml` inside Git is taping your house key to your public Instagram.\n• Using Secrets Manager / Vault is storing keys inside a bank safe that hands your running pod temporary credentials after verifying its cloud identity.",
            whatItIs: "**3 Safe Tiers for Secrets (Simple -> Enterprise):**\n1. **Kubernetes / Cloud Env Vars (`${DB_PASSWORD}`)**: Simple & works out of the box via Spring Boot property binding.\n2. **AWS Secrets Manager / GCP Secret Manager (`spring.config.import`)**: Fetches secrets directly over IAM without storing plain env vars inside pod YAML.\n3. **HashiCorp Vault**: Issues **short-lived dynamic database credentials** (e.g., auto-expires and rotates every few hours) + handles encryption-as-a-service.",
            whyItExists: "• Credentials pushed once to Git stay in Git history forever and are the #1 vector for cloud breaches.",
            codeDemo: {
              language: "yaml",
              code: "# Option 1: Placeholder injected from K8s Secret / OS Env Var (DB_PASSWORD)\nspring:\n  datasource:\n    url: jdbc:postgresql://db.internal:5432/orders\n    username: ${DB_USERNAME}\n    password: ${DB_PASSWORD}\n\n# Option 2: Direct import from HashiCorp Vault / AWS Secrets Manager\n# spring.config.import: vault://secret/order-service\n# spring.cloud.vault.authentication: KUBERNETES",
              explanation: "Because placeholders (`${DB_PASSWORD}`) resolve from OS environment variables at startup, one JAR image cleanly pulls different credentials in Dev vs Prod."
            },
            tradeoffs: "• **Startup Dependency**: When pulling directly from Vault or AWS Secrets Manager over HTTP at startup, add `optional:vault://` or retry/backoff so brief network blips don't crash-loop pods.\n• **Secret rotation**: With `@RefreshScope` or Spring Cloud Vault lease renewal, DB connections can refresh cleanly without pod restarts.",
            followUpQuestions: [
              {
                "question": "How do you prevent developers from accidentally committing secrets to Git?",
                "answer": "• Install pre-commit secret scanners (**Gitleaks** / **TruffleHog**) locally and enable GitHub Secret Scanning push protection in CI."
              },
              {
                "question": "How does Kubernetes External Secrets Operator / Vault handle dynamic zero-downtime database credential rotation?",
                "answer": "Vault mints short-lived PostgreSQL lease credentials synced to Pods via CSI driver / Vault Agent; Spring Cloud Vault listens cleanly for lease expiry renewing DB credentials proactively before old passwords expire!"
              }
            ],
            usedInProduction: "• Cloud teams pair IAM roles (AWS IRSA / GCP Workload Identity) + External Secrets Operator (ESO) or HashiCorp Vault across all microservices.",
            relatedTopics: ["sb-profiles-external-config", "sb-secure-actuator-endpoints", "sb-mtls-microservices"]
          }
        },
        {
          id: "sb-rate-limiting-bucket4j",
          question: "How do you implement API Rate Limiting in Spring Boot using Bucket4j and Redis?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Use **Bucket4j** (Token Bucket algorithm) inside an API Gateway or `OncePerRequestFilter`, backed by **Redis** so request counts share across all Kubernetes pods. Each API key / user starts with `N` tokens refilling steadily; when empty, return **`429 Too Many Requests`** with a `Retry-After` header.",
            mentalModel: "Think of a coin-operated arcade:\n• A bucket holds max 100 coins (`capacity`) and refills 100 coins every minute (`refill`).\n• Every API request spends 1 coin.\n• If a bot fires 150 requests in 2 seconds, the first 100 pass, and requests 101–150 immediately get **`429 Too Many Requests`** before touching your database!",
            whatItIs: "**Why Token Bucket + Redis Works Best:**\n• **Allows Controlled Bursts**: Unlike strict timers, Token Bucket lets legitimate users burst briefly while capping sustained abuse.\n• **Needs Redis Across Pods**: An in-memory `ConcurrentHashMap<String, Bucket>` fails in Kubernetes because 5 pods each give the attacker 100 requests (= 500 allowed!). Redis (`bucket4j-redis`) synchronizes counters atomically across all pods.\n• **Where to Place It**: Best at the **API Gateway** (Spring Cloud Gateway `RequestRateLimiter`) or early inside a Servlet `OncePerRequestFilter`.",
            whyItExists: "• Protects APIs & databases from scraping bots, credential brute-force attacks, noisy-neighbor customers, and accidental client retry loops.",
            flowDiagram: {
              title: "Distributed API Rate Limiting with Bucket4j + Redis",
              subtitle: "Atomic token bucket check protecting backend services and databases",
              steps: [
                { step: 1, title: "Request Arrives at RateLimitingFilter / Gateway", desc: "Extracts User ID / API Key / Client IP", icon: "🌐" },
                { step: 2, title: "Atomic Token Check in Redis (Bucket4j ProxyManager)", desc: "Tries bucket.tryConsume(1) atomically across all pods", icon: "⚡", highlight: true }
              ],
              branches: {
                condition: "Are Tokens Available in Client's Bucket?",
                options: [
                  {
                    label: "Token Consumed (Pass)",
                    badgeText: "✓ 200 FORWARD",
                    description: "Includes X-Rate-Limit-Remaining header",
                    color: "green",
                    steps: [
                      { step: "3a", title: "Forward Request to Controller", desc: "Decrements remaining tokens cleanly", icon: "🚀" }
                    ]
                  },
                  {
                    label: "Bucket Empty (Exceeds Quota)",
                    badgeText: "❌ 429 TOO MANY REQUESTS",
                    description: "Protects DB without running business code",
                    color: "red",
                    steps: [
                      { step: "3b", title: "Reject Immediately with HTTP 429 + Retry-After", desc: "Client waits until tokens refill", icon: "🛑" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "@Component\npublic class RateLimitFilter extends OncePerRequestFilter {\n    private final ProxyManager<String> redisBuckets; // Injected Bucket4j Redis ProxyManager\n\n    public RateLimitFilter(ProxyManager<String> redisBuckets) { this.redisBuckets = redisBuckets; }\n\n    @Override\n    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)\n            throws ServletException, IOException {\n        String key = Optional.ofNullable(req.getHeader(\"X-API-KEY\")).orElse(req.getRemoteAddr());\n        Bucket bucket = redisBuckets.builder().build(key, () -> BucketConfiguration.builder()\n            .addLimit(Bandwidth.builder().capacity(100).refillGreedy(100, Duration.ofMinutes(1)).build())\n            .build());\n\n        ConsumptionProbe probe = bucket.tryConsumeAndReturnRemaining(1);\n        if (probe.isConsumed()) {\n            res.setHeader(\"X-Rate-Limit-Remaining\", String.valueOf(probe.getRemainingTokens()));\n            chain.doFilter(req, res);\n        } else {\n            res.setStatus(429);\n            res.setHeader(\"Retry-After\", String.valueOf(probe.getNanosToWaitForRefill() / 1_000_000_000));\n        }\n    }\n}",
              explanation: "`tryConsumeAndReturnRemaining(1)` atomically checks & decrements Redis in one hop and tells the client both remaining tokens and exact wait seconds on `429`."
            },
            tradeoffs: "• **Fail-Open vs Fail-Closed**: If Redis briefly goes offline, catch Redis connection errors and decide whether to fail-open (let requests through so customers aren't blocked) or fail-closed on critical endpoints.\n• **NAT / Shared IP Warning**: Rate limiting purely by IP can block an entire office or university sharing one IP — prefer User ID / API Key on authenticated routes.",
            followUpQuestions: [
              {
                "question": "What is the difference between Token Bucket and Sliding Window?",
                "answer": "• **Token Bucket**: Great for allowing brief bursts while limiting average rate.\n• **Sliding Window**: Counts exact requests in the last 60 rolling seconds — prevents 2x bursts right across minute boundaries (e.g., 100 requests at `12:00:59` + 100 at `12:01:01`)."
              },
              {
                "question": "Why prefer Bucket4j backed by Redis **Atomic Lua (`Jedis/Lettuce ProxyManager`)** over local JVM ConcurrentHashMap token buckets?",
                "answer": "Local JVM buckets reset cleanly on container deploys and diverge `N`-fold across replicas; Bucket4j's `LettuceBasedProxyManager` executes single-round-trip Lua refills atomically across the entire Kubernetes cluster!"
              }
            ],
            usedInProduction: "• Protects login/OTP endpoints (anti-brute force) and enforces Free/Pro API quota tiers in public APIs like Stripe & GitHub.",
            relatedTopics: ["sb-spring-cloud-gateway", "sb-rate-limiter-resilience4j", "sb-filter-vs-interceptor"]
          }
        },
        {
          id: "sb-mtls-microservices",
          question: "What is Mutual TLS (mTLS) and how is it configured in Spring Boot for zero-trust microservice communication?",
          difficulty: "Advanced",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "In normal HTTPS (TLS), only the **server** proves its identity with a certificate. In **Mutual TLS (mTLS)**, **BOTH the server and the calling client verify each other's X.509 certificates** during the TLS handshake (`server.ssl.client-auth=need`). In Kubernetes, service meshes like **Istio / Linkerd** handle mTLS automatically via sidecars.",
            mentalModel: "Think of two secret agents meeting:\n• **Regular TLS**: Only the nightclub bouncer shows a badge; any customer can walk in.\n• **mTLS (Zero-Trust)**: Service A shows its badge to Service B **AND** Service B shows its badge to Service A before a single byte of JSON moves!",
            whatItIs: "**How mTLS Works in Spring Boot (and Kubernetes):**\n• **Keystore (`keystore.p12`)**: Holds *my own* private key + certificate (`server.ssl.key-store`).\n• **Truststore (`truststore.p12`)**: Holds certificates of trusted callers I accept (`server.ssl.trust-store`).\n• **Spring Boot 3.1+ SSL Bundles**: Clean centralized config (`spring.ssl.bundle.jks.*`) shared across both embedded Tomcat AND outgoing `RestClient` / `WebClient`!",
            whyItExists: "• Enforces **Zero Trust** inside private networks: even if an attacker gets inside the VPC, rogue pods without valid signed client certs cannot call Payment or Core Banking APIs.",
            flowDiagram: {
              title: "Two-Way Mutual TLS (mTLS) Handshake",
              subtitle: "Both Client Microservice and Server Microservice present X.509 certificates",
              steps: [
                { step: 1, title: "OrderService Connects to PaymentService (HTTPS)", desc: "Starts TLS handshake", icon: "🤝" },
                { step: 2, title: "PaymentService Sends Its Server Certificate", desc: "OrderService verifies it against its Truststore", icon: "📜" },
                { step: 3, title: "PaymentService Demands Client Cert (client-auth=need)", desc: "OrderService sends its own X.509 Client Certificate!", icon: "🪪", highlight: true },
                { step: 4, title: "Both Certs Verified -> Encrypted Tunnel Opened", desc: "Zero-trust service-to-service communication!", icon: "🔒" }
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# application.yml (Spring Boot 3 Server mTLS)\nserver:\n  port: 8443\n  ssl:\n    enabled: true\n    client-auth: need # Rejects any caller missing a trusted client cert!\n    key-store: classpath:server-keystore.p12\n    key-store-password: ${KEYSTORE_PASS}\n    trust-store: classpath:trusted-clients-truststore.p12\n    trust-store-password: ${TRUSTSTORE_PASS}",
              explanation: "In Spring Boot 3.1+, you can also use **SSL Bundles** (`spring.ssl.bundle.pem` / `.jks`) which supports hot-reloading rotated certificates without restarting the app!"
            },
            tradeoffs: "• **Operational headache**: Manually rotating `.p12` files across 50 Spring Boot services is error-prone.\n• **Modern best practice**: Use **Istio / Linkerd service mesh** (sidecar proxies handle & auto-rotate mTLS every 24h invisibly) or **Spring Boot 3.1+ SSL Bundles (`reload-on-update: true`)**.",
            followUpQuestions: [
              {
                "question": "What is the difference between client-auth: want vs need?",
                "answer": "• **`want`**: Asks for a client cert — verifies it if provided, **but allows** connections with no certificate.\n• **`need`**: Strictly **requires** a valid trusted client certificate — drops the TLS connection immediately if missing."
              },
              {
                "question": "When should Java pods terminate mTLS natively inside Tomcat vs delegating mTLS transparently to **Istio / Linkerd Sidecars**?",
                "answer": "Manual Java `truststore.jks` certificate reloads create painful ops restarts cleanly solved by **Istio / Envoy sidecars** rotating SPIFFE short-lived certificates transparently outside Java code!"
              }
            ],
            usedInProduction: "• Mandatory compliance for PSD2 Open Banking, core payment networks, and zero-trust microservice platforms (commonly offloaded to Istio/Envoy or Spring Boot SSL Bundles).",
            relatedTopics: ["sb-secrets-management-vault", "sb-security-architecture"]
          }
        }
      ]
    }
  ]
};
