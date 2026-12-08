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
            quickAnswer: "Tomcat forwards incoming requests to `DelegatingFilterProxy`, which hands control to Spring's `FilterChainProxy` bean. `FilterChainProxy` selects the matching `SecurityFilterChain` for the URL and runs ordered security filters before `DispatcherServlet` ever sees the request.",
            mentalModel: "Think of airport security before boarding:\n• **Tomcat** is the airport terminal entrance.\n• **`DelegatingFilterProxy`** hands you from airport staff over to Spring's security team (`FilterChainProxy`).\n• **`FilterChainProxy`** routes you into the right security lane (`SecurityFilterChain`)—checking CORS, tokens, and roles before letting you reach your gate (`@RestController`).",
            whatItIs: "Spring Security separates Tomcat's servlet world from Spring's bean container using three layers:\n1. **`DelegatingFilterProxy` (Servlet Bridge)**: Tomcat creates standard servlet filters at startup and knows nothing about Spring's `ApplicationContext`. This thin bridge simply delegates incoming calls to a Spring bean named `springSecurityFilterChain`.\n2. **`FilterChainProxy` (Chain Router)**: Lives inside Spring's container, holds all `SecurityFilterChain` beans, and matches the incoming request path to pick the right chain.\n3. **`SecurityFilterChain` (Ordered Filter List)**: Runs security filters in strict sequence before any controller executes.\n\n**Concrete Request Trace (`GET /api/orders/42`):**\n1. Tomcat passes the request to `DelegatingFilterProxy`, which delegates to `FilterChainProxy`.\n2. `FilterChainProxy` matches `/api/**` to your API `SecurityFilterChain`.\n3. The chain runs `CorsFilter` -> `JwtAuthFilter` -> `ExceptionTranslationFilter` -> `AuthorizationFilter`.\n4. Only after authentication and role checks pass does `DispatcherServlet` invoke `OrderController`.",
            whyItExists: "Standard servlet filters managed directly by Tomcat cannot easily use Spring dependency injection for `@Service` or `@Repository` beans. Bridging Tomcat into `FilterChainProxy` lets every security filter use full Spring beans and clean configuration.",
            internalWorking: "1. At startup, Spring Boot auto-registers `DelegatingFilterProxy` with Tomcat pointing to bean name `springSecurityFilterChain`.\n2. When an HTTP request arrives, `FilterChainProxy` iterates through registered `SecurityFilterChain` beans in `@Order` sequence and picks the first one whose `RequestMatcher` matches.\n3. Each filter wraps `chain.doFilter(request, response)` to inspect or reject the request before passing it along.\n4. `ExceptionTranslationFilter` catches `AuthenticationException` and `AccessDeniedException` thrown downstream by `AuthorizationFilter` and converts them into `401` or `403` responses.",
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
              explanation: "Because security filters execute before `DispatcherServlet`, exceptions thrown inside them bypass `@RestControllerAdvice`. Handle filter-level `401` and `403` errors using `AuthenticationEntryPoint` and `AccessDeniedHandler`."
            },
            tradeoffs: "**Advantages:**\n• Full Spring dependency injection inside filters and clean multi-chain routing per URL prefix.\n• Blocks unauthorized requests before controllers or database queries run.\n\n**Limitations & Pitfalls:**\n• `@RestControllerAdvice` does not catch `401`/`403` errors thrown inside security filters unless forwarded via `HandlerExceptionResolver`.\n• When defining multiple `SecurityFilterChain` beans, forgetting `.securityMatcher(...)` causes the first chain to swallow every URL.",
            followUpQuestions: [
              {
                "question": "Can an application have multiple SecurityFilterChain beans?",
                "answer": "Yes. Define multiple `@Bean SecurityFilterChain` methods with `@Order(1)`, `@Order(2)`, and distinct `.securityMatcher(...)` patterns—for example, stateless JWT for `/api/**` and Basic Auth for `/actuator/**`."
              },
              {
                "question": "Why must a custom `JwtAuthFilter` extend `OncePerRequestFilter` instead of implementing plain `jakarta.servlet.Filter`?",
                "answer": "During internal `FORWARD` or `ERROR` dispatches (such as forwarding to `/error`), Tomcat can invoke a plain `Filter` multiple times for one HTTP request. Extending `OncePerRequestFilter` guarantees your JWT validation runs once per request."
              }
            ],
            importantTakeaways: [
              "Tomcat delegates to `DelegatingFilterProxy`, which routes to Spring's `FilterChainProxy`.",
              "`FilterChainProxy` picks one matching `SecurityFilterChain` and runs filters before `DispatcherServlet`.",
              "Filter exceptions bypass `@RestControllerAdvice`; extend `OncePerRequestFilter` for custom auth filters."
            ],
            usedInProduction: "Essential for debugging why a custom JWT filter executes twice (registered both as `@Component` and via `.addFilterBefore(...)`) or why CORS preflight requests fail before reaching a controller.",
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
            quickAnswer: "Spring Security 6 removed `WebSecurityConfigurerAdapter` in favor of registering `@Bean SecurityFilterChain` objects using Lambda DSL. It also unified URL matching under `requestMatchers()` and simplified method security to `@EnableMethodSecurity`.",
            mentalModel: "Think of moving from overriding a monolithic base class to snapping together small building blocks:\n• **Security 5**: Subclass one giant `WebSecurityConfigurerAdapter` and chain `.and()` calls.\n• **Security 6**: Expose clean `@Bean SecurityFilterChain` methods where each security rule sits inside its own scoped lambda block.",
            whatItIs: "Spring Boot 3 upgrades to Spring Security 6, introducing five key configuration changes:\n1. **`@Bean SecurityFilterChain` replaces `WebSecurityConfigurerAdapter`**: You configure `HttpSecurity` in a `@Bean` method and call `.build()`.\n2. **`authorizeHttpRequests()` replaces `authorizeRequests()`**: Uses the faster `AuthorizationManager` API instead of legacy `AccessDecisionManager`.\n3. **`requestMatchers()` replaces `antMatchers()` / `mvcMatchers()`**: One unified matcher that respects Spring MVC path rules safely.\n4. **Mandatory Lambda DSL (no `.and()`)**: Write `.csrf(csrf -> csrf.disable())` instead of chaining `.csrf().disable().and()`.\n5. **`@EnableMethodSecurity` replaces `@EnableGlobalMethodSecurity`**: `@PreAuthorize` and `@PostAuthorize` are enabled automatically without extra flags.\n\n**Concrete Example:**\nInstead of overriding `configure(HttpSecurity http)`, you define `@Bean SecurityFilterChain apiChain(HttpSecurity http)` and put `.permitAll()` rules before `.anyRequest().authenticated()`.",
            whyItExists: "Deep inheritance hierarchies and `.and()` chaining caused subtle ordering bugs and blocked Spring Boot 3 Ahead-of-Time (AOT) compilation. Component-based `@Bean` configuration is clearer, modular, and supports multiple isolated chains easily.",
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
              explanation: "Rules inside `authorizeHttpRequests` are evaluated top-to-bottom. Always place specific `.permitAll()` and `.hasRole(...)` rules before the catch-all `.anyRequest().authenticated()`."
            },
            tradeoffs: "**Advantages:**\n• Modular lambda blocks make scope boundaries obvious and support GraalVM AOT builds.\n• Multiple independent `SecurityFilterChain` beans cleanly separate API, admin, and Actuator rules.\n\n**Limitations & Pitfalls:**\n• Legacy `.and()` chaining fails to compile in modern Spring Security 6.1+ / 7 upgrades.\n• Marking a custom filter `@Component` AND adding it via `.addFilterBefore(...)` registers it twice (once in Tomcat, once in Security).",
            followUpQuestions: [
              {
                "question": "Why might your custom JwtAuthFilter execute TWICE in Spring Boot?",
                "answer": "If a filter is annotated with `@Component`, Spring Boot automatically registers it in Tomcat's servlet filter chain. If you also pass it to `.addFilterBefore(jwtFilter, ...)` in `SecurityFilterChain`, it runs twice—fix this by omitting `@Component` or disabling auto-registration with `FilterRegistrationBean.setEnabled(false)`."
              },
              {
                "question": "How do you expose TWO completely separate Security rules in Spring Security 6 (`Basic Auth` for `/actuator/**` vs `JWT` for `/api/**`)?",
                "answer": "Define two separate `@Bean SecurityFilterChain` beans: give the first `@Order(1)` with `.securityMatcher(\"/actuator/**\")`, and the second `@Order(2)` with `.securityMatcher(\"/api/**\")`."
              }
            ],
            importantTakeaways: [
              "Expose `@Bean SecurityFilterChain` instead of extending `WebSecurityConfigurerAdapter`.",
              "Use `authorizeHttpRequests`, `requestMatchers`, and Lambda DSL without `.and()`.",
              "Order matters: put `.permitAll()` and role matchers before `.anyRequest().authenticated()`."
            ],
            usedInProduction: "Mandatory configuration pattern across all Spring Boot 3.x and Security 6+ services.",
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
            quickAnswer: "Authentication verifies who you are (returning `401` on failure), while Authorization checks what permissions you have (returning `403` on failure). Spring stores the authenticated user inside `SecurityContextHolder`, backed by a `ThreadLocal` for that request.",
            mentalModel: "Think of entering an office building:\n• **Authentication (`401`)**: Showing your passport at the lobby desk to prove your identity.\n• **Authorization (`403`)**: Swiping your employee badge at the server room door—even though the building knows who you are, only `ROLE_ADMIN` can enter.\n• **`SecurityContextHolder`**: The visitor badge clipped to your shirt while walking around during that single visit.",
            whatItIs: "Spring Security splits identity verification from permission enforcement cleanly:\n1. **Authentication (Who are you?)**: Validates credentials (password, JWT, or OAuth2 token) and produces an `Authentication` object containing the `Principal` (user), credentials, and granted authorities.\n2. **Authorization (What can you do?)**: Inspects those granted authorities via URL rules (`requestMatchers`) or method annotations (`@PreAuthorize`).\n3. **Roles vs Authorities**: A Role is simply an Authority prefixed with `ROLE_`. Calling `.hasRole(\"ADMIN\")` automatically checks for `ROLE_ADMIN`, whereas `.hasAuthority(\"orders:write\")` checks the exact string.\n4. **`SecurityContextHolder`**: Holds the `SecurityContext` in a `ThreadLocal` (`MODE_THREADLOCAL`) so any controller or service on that request thread can read the current user, and clears it when the request finishes.",
            whyItExists: "Without a request-scoped `SecurityContextHolder`, every controller and service method would have to accept a `User` parameter manually. Keeping authentication and authorization separate also prevents returning misleading `401` or `403` status codes.",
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
              explanation: "Prefer `@AuthenticationPrincipal` in controllers rather than calling `SecurityContextHolder.getContext()` everywhere—it keeps controller methods decoupled from static state and easier to unit test."
            },
            tradeoffs: "**Advantages:**\n• Any downstream service or audit listener can read the current user without polluting method signatures.\n• Clean separation between identity providers (`401`) and permission rules (`403`).\n\n**Limitations & Pitfalls:**\n• Because `SecurityContextHolder` uses `ThreadLocal` by default, background threads (`@Async` or `CompletableFuture.supplyAsync()`) start with an empty context.\n• Fix this by wrapping async executors with `DelegatingSecurityContextAsyncTaskExecutor`.",
            followUpQuestions: [
              {
                "question": "What happens if you pass \"ROLE_ADMIN\" into hasRole(\"ROLE_ADMIN\")?",
                "answer": "Spring throws an `IllegalArgumentException` because `hasRole()` automatically prepends `ROLE_`. Pass `.hasRole(\"ADMIN\")` or use `.hasAuthority(\"ROLE_ADMIN\")`."
              },
              {
                "question": "Why is `SecurityContextHolder` empty when threads spawn via **`@Async` or `CompletableFuture.supplyAsync()`**?",
                "answer": "`SecurityContextHolder` defaults to `ThreadLocal` (`MODE_THREADLOCAL`), which does not copy across worker threads. Wrap your async executor with `DelegatingSecurityContextAsyncTaskExecutor` instead of switching to `MODE_GLOBAL` on a server."
              }
            ],
            importantTakeaways: [
              "Authentication (`401`) proves identity; Authorization (`403`) checks permissions.",
              "`hasRole(\"ADMIN\")` automatically checks for authority `ROLE_ADMIN`.",
              "`SecurityContextHolder` is `ThreadLocal`-bound—propagate it explicitly to `@Async` threads."
            ],
            usedInProduction: "Used in multi-tenant APIs to read the authenticated user's `tenantId` and permissions inside services, audit handlers, and JPA data filters.",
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
            quickAnswer: "During login, `AuthenticationManager` delegates credentials to `DaoAuthenticationProvider`. That provider loads the user record via `UserDetailsService.loadUserByUsername()`, verifies the password hash with `PasswordEncoder.matches()`, and returns a populated `Authentication` token.",
            mentalModel: "Think of checking in at a gym front desk:\n• **`AuthenticationManager`**: The front desk coordinator who routes your check-in.\n• **`DaoAuthenticationProvider`**: The clerk verifying username-and-password logins.\n• **`UserDetailsService`**: Looks up your member record in the database.\n• **`PasswordEncoder`**: Checks whether the password you typed matches the stored `BCrypt` hash.",
            whatItIs: "Spring Security separates credential lookup from password verification so you can swap databases or login methods independently:\n1. **Submit Credentials**: Your login controller passes `new UsernamePasswordAuthenticationToken(email, rawPassword)` to `AuthenticationManager.authenticate(...)`.\n2. **Select Provider**: `ProviderManager` (the default `AuthenticationManager`) picks `DaoAuthenticationProvider`, which handles username/password tokens.\n3. **Load User**: `DaoAuthenticationProvider` calls `UserDetailsService.loadUserByUsername(email)` to fetch the user's stored `BCrypt` hash, roles, and account flags.\n4. **Verify Password**: It calls `passwordEncoder.matches(rawPassword, dbHash)`. Always use `BCryptPasswordEncoder` or `Argon2PasswordEncoder`, never MD5 or unsalted SHA-256.\n5. **Return Authenticated Token**: On match, it returns an authenticated `Authentication` object ready for JWT minting or session creation.",
            whyItExists: "Coupling login controllers directly to database queries and hashing logic duplicates security code and introduces subtle flaws like plaintext comparisons or user-enumeration leaks.",
            internalWorking: "1. `ProviderManager` loops over configured `AuthenticationProvider` beans calling `supports(UsernamePasswordAuthenticationToken.class)`.\n2. `DaoAuthenticationProvider` retrieves `UserDetails` via `UserDetailsService` and runs `additionalAuthenticationChecks()` using `PasswordEncoder.matches()`.\n3. If the username is not found, `DaoAuthenticationProvider` runs a dummy `BCrypt` comparison (`mitigateTimingAttack`) so invalid emails take roughly the same time as invalid passwords.\n4. By default, `hideUserNotFoundExceptions` is `true`, converting `UsernameNotFoundException` into `BadCredentialsException` (`401`).",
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
              explanation: "In Spring Security 6, expose `AuthenticationManager` directly via `AuthenticationConfiguration.getAuthenticationManager()` rather than wiring `DaoAuthenticationProvider` manually."
            },
            tradeoffs: "**Advantages:**\n• Built-in timing-attack mitigation and masked error messages out of the box.\n• Easy to plug in multiple providers (database, LDAP, custom MFA) behind one `AuthenticationManager`.\n\n**Limitations & Pitfalls:**\n• Setting `BCryptPasswordEncoder` cost factor too high (for example `16`) can consume over 1 second of CPU per login, turning `/login` into an easy CPU Denial-of-Service target—stick to `10–12`.",
            followUpQuestions: [
              {
                "question": "Why does DaoAuthenticationProvider hide UsernameNotFoundException by default?",
                "answer": "To prevent user-enumeration attacks. Returning an identical `401 Bad credentials` message stops attackers from probing which email addresses exist in your database."
              },
              {
                "question": "What subtle Timing-Attack vulnerability does Spring Security's `DaoAuthenticationProvider` defend against on wrong usernames?",
                "answer": "If missing usernames returned in 1ms while wrong passwords took 120ms for BCrypt hashing, attackers could enumerate valid emails by measuring response times. Spring runs a dummy `BCrypt.matches()` check so both failure paths take equal time."
              }
            ],
            importantTakeaways: [
              "`AuthenticationManager` -> `DaoAuthenticationProvider` -> `UserDetailsService` + `PasswordEncoder`.",
              "Keep BCrypt strength around `10–12` to balance brute-force resistance against login CPU load.",
              "Spring hides `UsernameNotFoundException` and runs dummy timing checks to block email enumeration."
            ],
            usedInProduction: "Standard authentication flow for email-and-password login endpoints before issuing JWT access/refresh tokens.",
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
            quickAnswer: "Enable method-level security with `@EnableMethodSecurity` on a configuration class. Annotating service methods with `@PreAuthorize` checks roles or resource ownership using SpEL before the method executes, stopping users from accessing another user's records.",
            mentalModel: "Think of a hotel keycard:\n• **URL rules (`requestMatchers`)** check if you are allowed inside the hotel building.\n• **`@PreAuthorize`** checks if your keycard actually unlocks **Room 405** before opening the door—stopping a logged-in user from changing `/orders/101` to `/orders/102` to read someone else's order.",
            whatItIs: "Method security enforces authorization right at the `@Service` method boundary using three annotations:\n1. **`@PreAuthorize` (Most Common)**: Evaluates a Spring Expression Language (SpEL) rule against method arguments and the logged-in user *before* the method runs—for example, `@PreAuthorize(\"#email == authentication.name or hasRole('ADMIN')\")`.\n2. **`@PostAuthorize`**: Runs *after* the method returns so you can check attributes on `returnObject` (such as `returnObject.ownerUsername() == authentication.name`).\n3. **`@Secured` / `@RolesAllowed`**: Simpler legacy checks that accept static role names only and cannot inspect method parameters.\n\n**Concrete Example:**\nUser `alice` calls `GET /orders?email=bob@acme.com`. URL security allows it because Alice is authenticated, but `@PreAuthorize` sees `#email != authentication.name` and throws `AccessDeniedException` (`403`) before querying the database.",
            whyItExists: "URL matchers like `.requestMatchers(\"/orders/**\").authenticated()` only verify that a caller is logged in, not that they own the requested record. Without method-level ownership checks, apps remain vulnerable to Broken Object Level Authorization (IDOR).",
            internalWorking: "1. `@EnableMethodSecurity` registers AOP method interceptors (`AuthorizationManagerBeforeMethodInterceptor` and `AfterMethodInterceptor`).\n2. Spring wraps target beans in a dynamic proxy.\n3. When an external bean invokes a `@PreAuthorize` method, the interceptor parses the SpEL expression, binds parameter names (`-parameters` javac flag), evaluates the expression against `SecurityContextHolder`, and throws `AccessDeniedException` if `false`.",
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
              explanation: "Because `@PreAuthorize` relies on Spring AOP proxies, it only intercepts external calls to `public` bean methods—calling `this.getByEmail(...)` inside the same class bypasses the security check."
            },
            tradeoffs: "**Advantages:**\n• Stops IDOR attacks cleanly at the service layer even if multiple controllers call the same method.\n• SpEL expressions handle both role checks and parameter ownership cleanly.\n\n**Limitations & Pitfalls:**\n• Never place `@PostAuthorize` on `UPDATE` or `DELETE` methods—the database write already executes before `returnObject` is checked.\n• Same-class self-invocation (`this.method()`) bypasses Spring AOP proxies.",
            followUpQuestions: [
              {
                "question": "What replaced @EnableGlobalMethodSecurity in Spring Boot 3?",
                "answer": "`@EnableMethodSecurity` replaced `@EnableGlobalMethodSecurity`, and it enables `@PreAuthorize` and `@PostAuthorize` by default without needing `prePostEnabled = true`."
              },
              {
                "question": "Compare **`@PreAuthorize(\"#id == authentication.principal.id\")`** vs **`@PostAuthorize(\"returnObject.owner == authentication.name\")`**!",
                "answer": "`@PreAuthorize` checks inputs before the method runs, avoiding wasted database I/O. `@PostAuthorize` executes the read query first so it can inspect fields on the returned object before allowing or denying (`403`) access."
              }
            ],
            importantTakeaways: [
              "Enable with `@EnableMethodSecurity`; use `@PreAuthorize` to block IDOR before DB queries run.",
              "Never use `@PostAuthorize` on write operations (`UPDATE`/`DELETE`).",
              "Self-invocation (`this.method()`) bypasses Spring AOP method security proxies."
            ],
            usedInProduction: "Primary defense against Broken Object Level Authorization (IDOR) in multi-tenant SaaS, banking, and healthcare APIs.",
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
            quickAnswer: "CSRF tricks a victim's browser into sending unintended state-changing requests because browsers attach session cookies automatically. When an API authenticates solely via `Authorization: Bearer` headers rather than cookies, disabling CSRF (`csrf.disable()`) is safe.",
            mentalModel: "Think of a pre-signed check in your pocket (`Cookie`) versus typing a one-time app PIN (`Authorization header`):\n• If a malicious website submits a hidden form to `bank.com/transfer`, your browser automatically attaches your `bank.com` cookie—so the forged request succeeds.\n• If `bank.com` requires `Authorization: Bearer <token>` in a custom header, third-party websites cannot read or auto-attach that token.",
            whatItIs: "Understanding when to disable versus keep CSRF comes down to **where the credential is stored**:\n1. **What `CsrfFilter` Does**: Spring Security generates a secret `XSRF-TOKEN` and verifies it on state-changing HTTP methods (`POST`, `PUT`, `PATCH`, `DELETE`), skipping safe reads (`GET`, `HEAD`, `OPTIONS`).\n2. **Safe to Disable (`csrf.disable()`)**: Only when clients send credentials explicitly in non-cookie headers such as `Authorization: Bearer <jwt>` or `X-API-Key`.\n3. **Must Keep CSRF Enabled**: Whenever authentication uses `JSESSIONID` session cookies OR stores JWTs inside an `HttpOnly` cookie, because browsers auto-send cookies on cross-site requests.\n\n**Concrete Example:**\nA browser tab logged into `app.bank.com` via a session cookie visits `evil.com`, which submits `<form action=\"https://app.bank.com/transfer\" method=\"POST\">`. Without an `X-XSRF-TOKEN` check (or `SameSite=Strict`), the bank honors the cookie and executes the transfer.",
            whyItExists: "Spring Security enables CSRF protection by default, which often surprises developers when `POST /api/login` returns `403 Forbidden`. Knowing when it is safe to disable prevents both broken REST clients and dangerous security holes in cookie-based apps.",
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
              explanation: "In Spring Security 6, cookie-backed SPAs should pair `CookieCsrfTokenRepository.withHttpOnlyFalse()` with `SpaCsrfTokenRequestHandler` so BREACH protection and JavaScript `X-XSRF-TOKEN` headers work together."
            },
            tradeoffs: "**Advantages:**\n• Disabling CSRF for `Bearer`-header APIs removes unnecessary token round trips.\n• `CookieCsrfTokenRepository` + `SameSite` cookies cleanly protect cookie-based SPAs and BFFs.\n\n**Limitations & Pitfalls:**\n• A common production mistake is storing JWTs in an `HttpOnly` cookie (for XSS protection) while blindly copying `csrf.disable()`, leaving the app exposed to CSRF.",
            followUpQuestions: [
              {
                "question": "Which HTTP methods does Spring's CsrfFilter protect by default?",
                "answer": "It protects state-changing methods (`POST`, `PUT`, `PATCH`, `DELETE`) and skips safe read-only methods (`GET`, `HEAD`, `OPTIONS`, `TRACE`)."
              },
              {
                "question": "When MUST you **KEEP CSRF protection ENABLED** in Spring Security even if serving a React/Next.js SPA?",
                "answer": "Whenever authentication credentials travel in browser cookies—whether a stateful `JSESSIONID` or a JWT stored inside an `HttpOnly` cookie. Browsers attach cookies automatically on cross-site requests, so you must keep CSRF protection enabled."
              }
            ],
            importantTakeaways: [
              "Disable CSRF only when authenticating via explicit headers like `Authorization: Bearer`.",
              "Keep CSRF enabled whenever cookies (`JSESSIONID` or `HttpOnly` JWT) carry auth state.",
              "Use `CookieCsrfTokenRepository` + `SpaCsrfTokenRequestHandler` in Spring Security 6 SPAs."
            ],
            usedInProduction: "Mobile backends and APIs using `Bearer` headers disable CSRF safely, while Backend-for-Frontend (BFF) web gateways using `HttpOnly` cookies enforce `CookieCsrfTokenRepository` and `SameSite` attributes.",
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
            quickAnswer: "Create a custom `JwtAuthenticationFilter` extending `OncePerRequestFilter` and register it before `UsernamePasswordAuthenticationFilter`. On every request, it extracts the `Bearer` token, verifies its signature and expiration, and populates `SecurityContextHolder`.",
            mentalModel: "Think of a tamper-proof festival wristband:\n• You show your ID once at `/login` and receive a digitally signed **JWT wristband** containing your user ID and roles.\n• At every stage or VIP entrance, guards verify the wristband's signature offline using the festival's key—no need to walk back to the main registration desk on every check.",
            whatItIs: "A stateless JWT filter turns a signed HTTP header into a Spring Security `Authentication` object in four steps:\n1. **Read the Header**: Inspect `Authorization`. If it is missing or does not start with `Bearer `, call `chain.doFilter(req, res)` immediately so public endpoints still work and protected ones fail later at `AuthorizationFilter`.\n2. **Verify Signature & Expiry**: Strip `Bearer ` and parse the JWT with your signing key. If the signature is invalid or `exp` has passed, reject the request.\n3. **Populate `SecurityContextHolder`**: Build a `UsernamePasswordAuthenticationToken(principal, null, authorities)` and store it in `SecurityContextHolder.getContext()`.\n4. **Enforce Stateless Sessions**: Configure `SessionCreationPolicy.STATELESS` so Spring never creates an `HttpSession` or `JSESSIONID` cookie.\n\n**Concrete Example:**\nA mobile client sends `GET /api/orders` with `Authorization: Bearer eyJhbGci...`. Your filter verifies the signature, sets `Authentication` for `alice@acme.com` with `ROLE_USER`, and passes control to `OrderController`.",
            whyItExists: "In-memory server sessions tie users to a specific pod unless you add sticky sessions or Redis replication. Stateless JWTs let any Kubernetes pod verify requests locally in microseconds, making horizontal scaling effortless.",
            internalWorking: "1. `OncePerRequestFilter` tracks a request attribute so Tomcat's internal `ERROR` or `FORWARD` dispatches never run JWT parsing twice.\n2. `Jwts.parser().verifyWith(key)` decodes Base64URL header/payload, recomputes the HMAC/RSA/ECDSA signature, and validates `exp`/`nbf` timestamps.\n3. Setting `UsernamePasswordAuthenticationToken` with `authorities` marks `isAuthenticated = true`.\n4. After `chain.doFilter()` finishes, `SecurityContextHolderFilter` clears the `ThreadLocal` context so credentials never leak to the next request on that thread.",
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
              explanation: "Checking `SecurityContextHolder.getContext().getAuthentication() == null` avoids redundant work if an earlier filter already authenticated the request, and `OncePerRequestFilter` prevents duplicate execution on internal error dispatches."
            },
            tradeoffs: "**Advantages:**\n• Zero server-side session storage, enabling effortless horizontal scaling across pods.\n• Self-contained claims reduce database lookups on every request.\n\n**Limitations & Pitfalls:**\n• **Revocation gap**: A valid JWT remains accepted until `exp` even after a user logs out or is banned. Mitigate this with short-lived access tokens (5–15 min) paired with refresh tokens or a Redis revocation blocklist.\n• **Not encrypted**: JWT headers and payloads are only Base64URL-encoded, so anyone can decode them—never put passwords or sensitive PII inside claims.",
            followUpQuestions: [
              {
                "question": "What is the difference between Access Tokens and Refresh Tokens?",
                "answer": "An Access Token is short-lived (5–15 minutes) and sent on every API call. A Refresh Token is long-lived (7–30 days), stored securely (`HttpOnly` cookie or encrypted DB/Redis), and sent only to `/auth/refresh` to issue a new Access Token without forcing another login."
              },
              {
                "question": "Why never trust the `'alg'` header inside an incoming unverified JWT (`'alg: none'` & RS256->HS256 confusion attack)?",
                "answer": "Legacy JWT libraries let attackers set `'alg': 'none'` or switch `RS256` to `HS256` and sign tokens using the server's public RSA key. Always pin the exact expected algorithm (`RS256` or `ES256`) plus `iss` and `aud` claims on your server-side decoder."
              }
            ],
            importantTakeaways: [
              "Extend `OncePerRequestFilter`, validate signature and `exp`, and populate `SecurityContextHolder`.",
              "Always pair JWT filters with `SessionCreationPolicy.STATELESS`.",
              "JWT payloads are readable Base64—never store secrets inside claims, and keep access tokens short-lived."
            ],
            usedInProduction: "Powers custom authentication services, mobile APIs, and internal service tokens (often paired with Keycloak or Auth0 in larger systems).",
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
            quickAnswer: "Add `spring-boot-starter-oauth2-resource-server` and set `issuer-uri` to your identity provider (Keycloak, Auth0, or Cognito). Spring Boot automatically fetches the provider's public JWKS keys and validates incoming Bearer JWTs without custom filter code.",
            mentalModel: "Think of an airport lounge checking credit cards:\n• The lounge (`Resource Server`) does not issue cards or store customer PINs.\n• It checks the card's authenticity against the bank's published verification keys (`jwks.json`) and checks which lounge tier (`scope` / `roles`) the card grants.",
            whatItIs: "Instead of writing custom JJWT filters in every microservice, OAuth2 Resource Server relies on asymmetric cryptography:\n1. **Centralized Signing**: Your Identity Provider (Keycloak, Okta, Auth0, Cognito) signs access tokens using its **private** RSA or EC key.\n2. **Public JWKS Verification**: Microservices fetch and cache the provider's **public** keys from `/.well-known/jwks.json` (`JWKS` = JSON Web Key Set).\n3. **Built-in Filter & Decoder**: Enabling `.oauth2ResourceServer(o -> o.jwt(...))` wires `BearerTokenAuthenticationFilter` and `NimbusJwtDecoder` automatically.\n4. **Custom Role Mapping**: By default, Spring maps the `scope` claim to `SCOPE_*` authorities; you can plug in a `JwtAuthenticationConverter` to map provider claims (like Keycloak's `realm_access.roles`) to `ROLE_*`.\n\n**Concrete Example:**\nA user logs into Keycloak and sends `Authorization: Bearer <RS256-JWT>` to `order-service`. Spring verifies the signature against the cached JWKS key matching the token's `kid` header and checks `hasAuthority(\"SCOPE_orders:read\")`.",
            whyItExists: "Sharing a symmetric HMAC secret across 30 microservices means any compromised service can forge tokens for the whole platform, and duplicating login code across services creates inconsistent security. Asymmetric JWKS verification keeps identity centralized and zero-secret.",
            internalWorking: "1. At startup (or first request), `NimbusJwtDecoder` queries `{issuer-uri}/.well-known/openid-configuration` to discover the `jwks_uri`.\n2. `RemoteJWKSet` caches the public RSA/EC keys in memory.\n3. For each incoming `Bearer` token, `JwtAuthenticationProvider` verifies the `kid` signature, `exp`/`nbf` timestamps, and `iss` claim.\n4. If the Identity Provider rotates keys and a token arrives with an unknown `kid`, `NimbusJwtDecoder` refreshes `jwks.json` automatically.",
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
              explanation: "Adding `issuer-uri` in YAML plus `.oauth2ResourceServer(...)` auto-configures `BearerTokenAuthenticationFilter`, `NimbusJwtDecoder`, and automatic JWKS caching."
            },
            tradeoffs: "**Advantages:**\n• Eliminates custom JWT filter boilerplate and keeps user credentials isolated in the Identity Provider.\n• Automatic public key caching and zero-downtime key rotation via `kid`.\n\n**Limitations & Pitfalls:**\n• If the Identity Provider is unreachable when a microservice boots, `issuer-uri` metadata discovery can fail startup—configure `jwk-set-uri` directly if services must start independently.\n• Provider-specific role arrays (like Keycloak's `realm_access.roles`) require a custom `JwtAuthenticationConverter`.",
            followUpQuestions: [
              {
                "question": "What is a JWKS endpoint?",
                "answer": "JWKS (`/.well-known/jwks.json`) stands for JSON Web Key Set. It is a public endpoint hosted by the Authorization Server that publishes its current public keys so microservices can verify JWT signatures without sharing any private secret."
              },
              {
                "question": "How does Spring's **`NimbusJwtDecoder.withIssuerLocation(...)`** fetch public keys without making network HTTP calls to Okta/Keycloak on every single API request?",
                "answer": "Spring caches the fetched JWKS keys in memory and validates JWTs locally. It only hits the JWKS endpoint again when its cache expires or an incoming token carries a newly rotated `kid` (Key ID) not yet in memory."
              }
            ],
            importantTakeaways: [
              "Use `spring-boot-starter-oauth2-resource-server` instead of custom JWT filters when using Keycloak, Auth0, or Cognito.",
              "Asymmetric signing (private key on Auth Server, public JWKS on microservices) avoids shared secrets.",
              "Write a `JwtAuthenticationConverter` bean to map custom provider role claims to `ROLE_*`."
            ],
            usedInProduction: "Standard microservice authentication pattern paired with Keycloak, Auth0, Okta, or AWS Cognito across Kubernetes clusters.",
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
            quickAnswer: "Authorization Code with PKCE is the standard OAuth2 login flow that prevents stolen authorization codes from being redeemed. The client sends a SHA-256 `code_challenge` during login redirect and later proves ownership by sending the original random `code_verifier` at the `/token` endpoint.",
            mentalModel: "Think of picking up a locked parcel:\n• You lock a briefcase with a secret password (`code_verifier`) and give the post office only its one-way fingerprint (`code_challenge`).\n• Even if a thief intercepts your pickup slip (`authorization code`), they cannot open the parcel because they do not know the original `code_verifier`.",
            whatItIs: "Authorization Code + PKCE (Proof Key for Code Exchange) secures browser and mobile logins in four steps:\n1. **Generate Proof Pair**: Before redirecting to Google, GitHub, or Keycloak, the app creates a high-entropy random string (`code_verifier`) and hashes it (`code_challenge = Base64URL(SHA256(code_verifier))`).\n2. **User Logs In**: The browser redirects to the provider with `code_challenge` and `code_challenge_method=S256`.\n3. **Short-Lived Code Callback**: After consent, the provider redirects back to `/login/oauth2/code/{provider}?code=xyz`.\n4. **Back-Channel Token Exchange**: Spring sends `code` plus the secret `code_verifier` directly to `/oauth/token` over HTTPS. The provider hashes `code_verifier`, confirms it matches `code_challenge`, and returns the Access Token, Refresh Token, and OIDC ID Token.\n\n**In Spring Boot:** Adding `spring-boot-starter-oauth2-client` and `.oauth2Login(Customizer.withDefaults())` handles redirects, `state` CSRF validation, PKCE, and callbacks automatically.",
            whyItExists: "The legacy OAuth2 Implicit flow exposed access tokens directly in browser URL fragments (`#access_token=...`), and plain Authorization Code flows could be hijacked via malicious redirect URIs or mobile custom URL schemes. PKCE prevents code interception even without a client secret.",
            internalWorking: "1. `OAuth2AuthorizationRequestRedirectFilter` generates `state` and PKCE `code_verifier`/`code_challenge`, saving the authorization request in session.\n2. When the provider redirects back, `OAuth2LoginAuthenticationFilter` validates `state` to block login CSRF.\n3. `OAuth2AuthorizationCodeAuthenticationProvider` posts `code` + `code_verifier` (+ `client_secret` for confidential clients) to the token endpoint and loads user info via OIDC `id_token` or `/userinfo`.",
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
              explanation: "`spring-boot-starter-oauth2-client` pre-configures common providers like Google, GitHub, and Okta—you only supply `client-id`, `client-secret`, and scopes."
            },
            tradeoffs: "**Advantages:**\n• Protects against authorization code interception and removes access tokens from browser URLs.\n• Spring Security handles `state` CSRF checks, PKCE generation, and token exchange out of the box.\n\n**Limitations & Pitfalls:**\n• Storing OAuth2 tokens in browser `localStorage` exposes them to XSS attacks. Modern web apps should use a Backend-for-Frontend (BFF) like Spring Cloud Gateway (`oauth2Login`) with encrypted `HttpOnly` session cookies in Redis.",
            followUpQuestions: [
              {
                "question": "What is the difference between OAuth2 and OpenID Connect (OIDC)?",
                "answer": "OAuth2 is an authorization framework that issues an Access Token so an app can call APIs on a user's behalf. OpenID Connect (OIDC) is an authentication layer built on top of OAuth2 that adds a signed `ID Token` proving who the user is."
              },
              {
                "question": "Why did OAuth 2.1 make **PKCE (`code_verifier` + SHA-256 `code_challenge`)** mandatory even for Confidential Web Backend Clients?",
                "answer": "PKCE blocks authorization code interception and code injection attacks across mobile apps, SPAs, and backend redirects alike with minimal overhead—even if a client secret is present."
              }
            ],
            importantTakeaways: [
              "Send `code_challenge = SHA256(code_verifier)` on redirect, then prove ownership with `code_verifier` at `/token`.",
              "OAuth2 handles API authorization (Access Token); OIDC adds user identity (`ID Token`).",
              "Prefer a BFF keeping tokens server-side in `HttpOnly` sessions rather than browser `localStorage`."
            ],
            usedInProduction: "Powers Sign in with Google, GitHub, and Microsoft Entra ID in B2C web apps and enterprise SSO Backend-for-Frontend (BFF) gateways.",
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
            quickAnswer: "Spring Security has four session policies: `STATELESS` (never creates or reads `HttpSession`, standard for JWT APIs), `IF_REQUIRED` (default, creates sessions when needed), `ALWAYS` (creates a session on every request), and `NEVER` (never creates one, but reads an existing session).",
            mentalModel: "Think of paying at a café:\n• **`STATELESS`**: Pay cash for each order—no open tabs (`JWT` or API Key per request).\n• **`IF_REQUIRED`**: Open a tab only when you order table service (Form Login or OAuth2 `oauth2Login`).\n• **`ALWAYS`**: Force every person walking through the door to open a tab.\n• **`NEVER`**: Security refuses to open a tab itself, but will still check one if the bartender already opened it.",
            whatItIs: "Choosing the right `SessionCreationPolicy` controls whether Spring stores `SecurityContext` in `HttpSession` (`JSESSIONID`) between requests:\n1. **`STATELESS`**: Spring Security never creates an `HttpSession` and ignores any existing one. Every request must bring its own `Authorization: Bearer` token.\n2. **`IF_REQUIRED` (Default)**: Creates a session only when an authentication flow needs it (such as Form Login or OAuth2 BFF).\n3. **`ALWAYS`**: Creates an `HttpSession` even for unauthenticated requests.\n4. **`NEVER`**: Security never creates a session, though it will still read an `HttpSession` if your application controllers created one.\n\n**Concrete Example:**\nIf you forget `.sessionCreationPolicy(SessionCreationPolicy.STATELESS)` on a JWT microservice using Form Login or session defaults, the first login sets a `JSESSIONID` cookie—causing subsequent requests without a JWT to still look authenticated on Pod A while failing with `401` on Pod B.",
            whyItExists: "Keeping server-side `HttpSession` state in Tomcat heap wastes memory across high-traffic APIs and breaks horizontal scaling when a load balancer routes the next request to a different pod.",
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
              explanation: "`STATELESS` swaps out `HttpSessionSecurityContextRepository` for a no-op repository (`NullSecurityContextRepository`), ensuring Spring never emits `JSESSIONID` cookies."
            },
            tradeoffs: "**Advantages:**\n• `STATELESS` eliminates session memory overhead and lets any pod serve any API request.\n• `IF_REQUIRED` fits traditional server-rendered apps and OAuth2 BFFs cleanly.\n\n**Limitations & Pitfalls:**\n• Forgetting `STATELESS` on a JWT API can mask broken token validation during local tests because Spring caches your `Authentication` inside `JSESSIONID`.",
            followUpQuestions: [
              {
                "question": "If a stateful app MUST scale across multiple Kubernetes pods, how do you scale HttpSession?",
                "answer": "Add `spring-session-data-redis` (`@EnableRedisHttpSession`) so Spring stores `HttpSession` data centrally in Redis rather than inside a single pod's local JVM heap."
              },
              {
                "question": "If a Spring Security filter accidentally omits `sessionCreationPolicy(SessionCreationPolicy.STATELESS)`, what silently breaks horizontal scaling?",
                "answer": "Spring allocates in-memory `JSESSIONID` sessions on local Tomcat pods for redirects or stateful logins. That wastes heap memory and causes random `401` errors whenever the load balancer routes a user's next request to a different pod."
              }
            ],
            importantTakeaways: [
              "Always set `SessionCreationPolicy.STATELESS` on JWT/Bearer REST APIs.",
              "`IF_REQUIRED` is the default and creates sessions for Form Login or OAuth2 flows.",
              "If a stateful app needs sessions across multiple pods, externalize them with `spring-session-data-redis`."
            ],
            usedInProduction: "`STATELESS` is standard on JWT microservice APIs, while web BFF gateways pair `IF_REQUIRED` with Spring Session Redis.",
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
            quickAnswer: "Because security filters run before `DispatcherServlet`, `@RestControllerAdvice` misses filter-level auth failures. Customize JSON responses for `401 Unauthorized` with `AuthenticationEntryPoint` and `403 Forbidden` with `AccessDeniedHandler` inside `http.exceptionHandling(...)`.",
            mentalModel: "Think of a VIP lounge entrance:\n• **`401 Unauthorized` (`AuthenticationEntryPoint`)**: You have no ticket or an expired ticket—the guard asks you to log in first.\n• **`403 Forbidden` (`AccessDeniedHandler`)**: Your ticket is valid and we know you are Alice, but you lack the VIP (`ROLE_ADMIN`) pass for this room.",
            whatItIs: "Spring Security's `ExceptionTranslationFilter` intercepts auth failures inside the filter chain before they reach MVC controllers:\n1. **`AuthenticationEntryPoint` (`401 Unauthorized`)**: Triggered when an unauthenticated user hits a protected route or sends an invalid/expired token.\n2. **`AccessDeniedHandler` (`403 Forbidden`)**: Triggered when an authenticated user lacks the required role or authority.\n3. **Two Clean Ways to Format JSON**:\n   - **Direct Response**: Write JSON directly to `HttpServletResponse` with `status(401/403)` and `application/json`.\n   - **Unified Delegation (Cleanest)**: Inject `@Qualifier(\"handlerExceptionResolver\") HandlerExceptionResolver` into both handlers so `401` and `403` route straight into your `@RestControllerAdvice` (`ProblemDetail` RFC 7807).\n\n**Concrete Example:**\nA React app calls `DELETE /api/admin/users/5` with a regular `ROLE_USER` JWT. `AuthorizationFilter` throws `AccessDeniedException`, `ExceptionTranslationFilter` invokes your `AccessDeniedHandler`, and the client receives structured JSON `403` instead of an HTML redirect.",
            whyItExists: "By default, unconfigured Spring Security responds to unauthenticated requests with a `302` redirect to an HTML `/login` page or an empty `403` body, which breaks frontend JSON parsers and mobile API clients.",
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
              explanation: "Delegating via `@Qualifier(\"handlerExceptionResolver\")` forwards filter-level `401` and `403` exceptions into your `@RestControllerAdvice`, keeping one consistent JSON error format across the entire API."
            },
            tradeoffs: "**Advantages:**\n• Returns machine-readable JSON (`401`/`403`) instead of unexpected HTML redirects.\n• Delegating to `HandlerExceptionResolver` unifies security and controller error formats in one place.\n\n**Limitations & Pitfalls:**\n• If you write to `response.getWriter()` manually, always set `response.setStatus(...)` and `Content-Type: application/json` first.\n• Watch out for a catch-all `@ExceptionHandler(Exception.class)` in `@RestControllerAdvice`—it can accidentally turn `@PreAuthorize`'s `AccessDeniedException` into a `500` unless you add a dedicated `@ExceptionHandler(AccessDeniedException.class)` returning `403`.",
            followUpQuestions: [
              {
                "question": "Why would @PreAuthorize AccessDeniedException actually hit @RestControllerAdvice while URL requestMatchers hits AccessDeniedHandler?",
                "answer": "`@PreAuthorize` runs inside the MVC/service AOP layer *after* `DispatcherServlet`, so its `AccessDeniedException` bubbles up to `@RestControllerAdvice` first. Add `@ExceptionHandler(AccessDeniedException.class)` returning `403` so a generic `@ExceptionHandler(Exception.class)` doesn't turn it into a `500`."
              },
              {
                "question": "Why doesn't `@RestControllerAdvice` catch `401 Unauthorized` / `403 Access Denied` thrown inside Spring Security filters?",
                "answer": "Security filters execute upstream of `DispatcherServlet`, so MVC advice never sees filter exceptions. Wire `.authenticationEntryPoint(...)` for `401` and `.accessDeniedHandler(...)` for `403`, or forward them through `HandlerExceptionResolver`."
              }
            ],
            importantTakeaways: [
              "Use `AuthenticationEntryPoint` for `401` (unknown/invalid identity) and `AccessDeniedHandler` for `403` (missing role).",
              "Forward both to `HandlerExceptionResolver` to reuse your `@RestControllerAdvice` RFC 7807 `ProblemDetail` format.",
              "Handle `AccessDeniedException` explicitly in `@RestControllerAdvice` so `@PreAuthorize` failures don't become `500`."
            ],
            usedInProduction: "Standard setup in production REST APIs enforcing unified RFC 7807 `ProblemDetail` JSON errors across both MVC and Security layers.",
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
            quickAnswer: "Spring Data JPA and `JdbcTemplate` bind parameters using `PreparedStatement` placeholders (`:param` or `?`), blocking SQL Injection unless you concatenate raw SQL strings. For XSS, Spring Security adds `Content-Security-Policy` headers and Thymeleaf auto-escapes HTML.",
            mentalModel: "Think of a coin-slot vending machine:\n• **Parameterized Queries (`PreparedStatement`)**: User input goes strictly into a typed data slot—the database never treats it as SQL syntax.\n• **String Concatenation (`\"...\" + userInput`)**: Lets an attacker drop SQL keywords (`' OR 1=1 --`) straight into the query parser.",
            whatItIs: "Protecting Spring Boot against OWASP Injection and XSS attacks relies on safe defaults plus avoiding dynamic string building:\n1. **SQL Injection Defense**:\n   - Derived JPA methods (`findByName`), JPQL `:param` bindings, and `JdbcTemplate` `?` placeholders compile to `PreparedStatement`s and are safe automatically.\n   - **Watch out for hidden traps**: String concatenation in `@Query(..., nativeQuery = true)`, `entityManager.createNativeQuery(...)`, or unvalidated dynamic `Sort.by(userColumn)` parameters.\n2. **XSS (Cross-Site Scripting) Defense**:\n   - JSON REST APIs should always return `application/json` (never raw HTML).\n   - Configure a strict `Content-Security-Policy` (`CSP`) header and `frameOptions().deny()` in Spring Security.\n   - If your app accepts and renders rich HTML (like blog comments), sanitize input with OWASP Java HTML Sanitizer.\n\n**Concrete Example:**\nAn endpoint accepts `?sort=createdAt`. Instead of passing `request.getParameter(\"sort\")` straight into native `\"ORDER BY \" + sort`, validate it against `Set.of(\"createdAt\", \"price\")` first.",
            whyItExists: "SQL Injection and Cross-Site Scripting consistently rank in the OWASP Top 10 and cause severe customer data leaks or session hijacking when developers bypass parameterized bindings or render unsanitized HTML.",
            codeDemo: {
              language: "java",
              code: "// ❌ DANGEROUS: Never concatenate strings in SQL / Native Queries!\n// @Query(value = \"SELECT * FROM users WHERE name = '\" + name + \"'\", nativeQuery = true)\n\n// ✅ SAFE: Use named parameter binding (:name)\n@Query(\"SELECT u FROM User u WHERE u.name = :name\")\nOptional<User> findByNameSafe(@Param(\"name\") String name);\n\n// ✅ Security Headers in SecurityFilterChain:\nhttp.headers(headers -> headers\n    .contentSecurityPolicy(csp -> csp.policyDirectives(\"default-src 'self'; script-src 'self'\"))\n    .frameOptions(frame -> frame.deny()) // Blocks Clickjacking\n);",
              explanation: "Always validate dynamic `Sort` fields from query parameters against an explicit `ALLOWED_SORT_FIELDS` allowlist—passing raw user strings into `Sort.by(...)` or native `ORDER BY` clauses opens injection or data-probing risks."
            },
            tradeoffs: "**Advantages:**\n• JPA and `JdbcTemplate` make safe `PreparedStatement` binding the default path.\n• Spring Security's `headers()` DSL makes adding CSP and clickjacking protection declarative.\n\n**Limitations & Pitfalls:**\n• Spring Security's legacy `X-XSS-Protection` header is ignored by modern browsers—rely on `Content-Security-Policy` (`CSP`) and proper output encoding instead.\n• Dynamic `ORDER BY` column names cannot use `?` bind parameters in SQL and must be allowlisted in Java.",
            followUpQuestions: [
              {
                "question": "Can SQL Injection still happen in Spring Data JPA?",
                "answer": "Yes—if a developer builds dynamic queries via string concatenation (such as `\"WHERE name = '\" + input` or native `\"ORDER BY \" + sortCol`), or passes unsanitized user input into dynamic native SQL."
              },
              {
                "question": "Where can **SQL Injection** STILL sneak inside a Spring Data JPA / JDBC app using parameterized queries?",
                "answer": "Dynamic `ORDER BY` column names, table names, or manually concatenated native SQL `IN` clauses cannot be bound with `?` placeholders. Always validate sort and filter keys strictly against an immutable allowlist like `Set.of(\"createdAt\", \"price\")`."
              }
            ],
            importantTakeaways: [
              "Use JPA `:param` or JDBC `?` bindings everywhere; never concatenate user input into SQL.",
              "Allowlist dynamic `ORDER BY` / `Sort` column names before passing them to queries.",
              "Enforce `Content-Security-Policy` headers and sanitize any user-authored rich HTML."
            ],
            usedInProduction: "Enforced automatically in CI/CD pipelines using SAST scanners (SonarQube, Snyk, Checkmarx) that fail builds on unparameterized SQL concatenation.",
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
            quickAnswer: "Lock down Actuator in three steps: expose only safe endpoints (`health,info,prometheus`, never `*`), isolate Actuator onto an internal port (`management.server.port=8081`) blocked from public ingress, and protect sensitive routes with Spring Security roles.",
            mentalModel: "Think of a building's utility control room:\n• The main lobby status light (`/actuator/health`) is visible so Kubernetes knows the building is open.\n• The master breaker box and security logs (`/env`, `/heapdump`, `/loggers`) sit behind a locked back door (`port 8081`) requiring an admin badge.",
            whatItIs: "Leaving Actuator wide open exposes live secrets and gives attackers operational control:\n1. **Why `*` Is Dangerous**: `/actuator/heapdump` downloads the entire JVM heap—including database passwords, JWT signing keys, and live customer PII in memory. `/actuator/env` reveals configuration keys and internal hostnames.\n2. **Minimal Exposure**: Set `management.endpoints.web.exposure.include=health,info,metrics,prometheus` so dangerous endpoints stay disabled.\n3. **Separate Management Port**: Set `management.server.port=8081` so public load balancers forwarding port `8080` cannot reach Actuator endpoints.\n4. **RBAC + Masked Health Details**: Require `EndpointRequest.toAnyEndpoint().hasRole(\"ACTUATOR_ADMIN\")` and set `show-details: when-authorized` so anonymous `/health` returns only `{\"status\":\"UP\"}`.\n\n**Concrete Example:**\nIngress routes external internet traffic strictly to pod port `8080`. Inside the cluster, Prometheus scrapes `pod-ip:8081/actuator/prometheus` and kubelet checks `pod-ip:8081/actuator/health/readiness`.",
            whyItExists: "Accidentally setting `management.endpoints.web.exposure.include=*` on a public port is one of the most common cloud misconfigurations in security audits and bug bounties, leading directly to leaked credentials via `/heapdump` or `/env`.",
            codeDemo: {
              language: "yaml",
              code: "# application-prod.yml\nserver:\n  port: 8080 # Public API port exposed to Ingress\nmanagement:\n  server:\n    port: 8081 # Internal cluster-only port (Prometheus / K8s probes only!)\n  endpoints:\n    web:\n      exposure:\n        include: health,info,metrics,prometheus # NEVER use '*' in prod!\n  endpoint:\n    health:\n      show-details: when-authorized\n\n// In SecurityFilterChain:\n// http.authorizeHttpRequests(a -> a\n//     .requestMatchers(EndpointRequest.to(\"health\")).permitAll()\n//     .requestMatchers(EndpointRequest.toAnyEndpoint()).hasRole(\"ACTUATOR_ADMIN\"));",
              explanation: "Moving `management.server.port` to `8081` ensures public load balancers forwarding port `8080` cannot even reach `/actuator/prometheus` or `/env`."
            },
            tradeoffs: "**Advantages:**\n• Network-level port separation plus Spring Security RBAC creates defense-in-depth.\n• Prometheus and Kubernetes probes work seamlessly inside the cluster.\n\n**Limitations & Pitfalls:**\n• After changing `management.server.port=8081`, you must update your Kubernetes `livenessProbe` and `readinessProbe` manifests to check port `8081` instead of `8080`, or Kubernetes will keep killing healthy pods.",
            followUpQuestions: [
              {
                "question": "How does Spring Boot protect sensitive values in /actuator/env?",
                "answer": "In Spring Boot 3, Actuator masks all property values in `/env` and `/configprops` by default (`show-values: never`), instead of only masking keys matching specific patterns like `password` or `secret`."
              },
              {
                "question": "How do Spring Boot Readiness probes verify health safely without exposing internal database error details to unauthenticated scanners?",
                "answer": "Set `management.endpoint.health.show-details=when-authorized`. Anonymous probes still receive HTTP `200` (`{\"status\":\"UP\"}`) or `503` (`{\"status\":\"DOWN\"}`), while authorized ops engineers see full component diagnostics."
              }
            ],
            importantTakeaways: [
              "Never expose `*` over HTTP in production; explicitly list `health,info,metrics,prometheus`.",
              "Isolate Actuator on `management.server.port=8081` and point Kubernetes probes to `8081`.",
              "Set `show-details: when-authorized` and enforce admin RBAC on sensitive endpoints."
            ],
            usedInProduction: "Required baseline check across CIS benchmarks and SOC2 security audits for Kubernetes Spring Boot deployments.",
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
            quickAnswer: "Never commit plain passwords or API keys into Git or `application.yml`. Inject them at runtime via environment variables populated by Kubernetes Secrets or cloud secret managers (AWS/GCP), or use HashiCorp Vault for dynamic secrets and automatic rotation.",
            mentalModel: "Think of house keys:\n• Putting DB passwords inside `application.yml` in Git is like taping your house key to a public bulletin board.\n• Using Secrets Manager or Vault is storing keys in a bank safe that hands temporary credentials to your running pod only after verifying its cloud identity.",
            whatItIs: "Production Spring Boot applications externalize secrets using three progressive tiers:\n1. **Environment Variables (`${DB_PASSWORD}`)**: Simple and container-native. Kubernetes Secrets or CI/CD runners inject environment variables at pod startup so one immutable JAR runs across Dev, Staging, and Prod.\n2. **Cloud Secret Managers (`spring.config.import`)**: AWS Secrets Manager or GCP Secret Manager pull secrets directly using IAM roles (IRSA / Workload Identity) without storing plaintext in Kubernetes YAML.\n3. **HashiCorp Vault (`spring-cloud-starter-vault-config`)**: Issues short-lived dynamic database credentials that auto-rotate on a lease schedule and provides encryption-as-a-service.\n\n**Concrete Example:**\n`application.yml` references `password: ${DB_PASSWORD}`. In production, AWS External Secrets Operator syncs the secret from AWS Secrets Manager into the pod environment at startup.",
            whyItExists: "Secrets committed once to Git remain in commit history indefinitely even after deletion, making leaked repository credentials one of the top causes of cloud infrastructure compromises.",
            codeDemo: {
              language: "yaml",
              code: "# Option 1: Placeholder injected from K8s Secret / OS Env Var (DB_PASSWORD)\nspring:\n  datasource:\n    url: jdbc:postgresql://db.internal:5432/orders\n    username: ${DB_USERNAME}\n    password: ${DB_PASSWORD}\n\n# Option 2: Direct import from HashiCorp Vault / AWS Secrets Manager\n# spring.config.import: vault://secret/order-service\n# spring.cloud.vault.authentication: KUBERNETES",
              explanation: "Using `${DB_PASSWORD}` placeholders lets a single immutable container image pull environment-specific credentials cleanly from OS environment variables at startup."
            },
            tradeoffs: "**Advantages:**\n• Zero secrets in Git history and single immutable artifacts across all environments.\n• Vault dynamic leases shrink the blast radius if a credential ever leaks.\n\n**Limitations & Pitfalls:**\n• Fetching secrets over HTTP from Vault or AWS at boot adds a startup dependency—configure retries or `optional:` fallbacks where appropriate.\n• Rotating database credentials without restarts requires Spring Cloud Vault lease renewal or `@RefreshScope` / HikariCP password refresh.",
            followUpQuestions: [
              {
                "question": "How do you prevent developers from accidentally committing secrets to Git?",
                "answer": "Install pre-commit secret scanners like Gitleaks or TruffleHog locally and enable server-side Secret Scanning push protection in GitHub or GitLab CI."
              },
              {
                "question": "How does Kubernetes External Secrets Operator / Vault handle dynamic zero-downtime database credential rotation?",
                "answer": "Vault mints short-lived database credentials synced to pods via the Secrets Store CSI driver or Vault Agent. Spring Cloud Vault listens for lease expiration and refreshes credentials proactively before the old lease expires."
              }
            ],
            importantTakeaways: [
              "Never commit secrets to Git; bind them via `${ENV_VAR}` placeholders, Cloud Secret Managers, or Vault.",
              "Prefer cloud IAM roles (AWS IRSA / GCP Workload Identity) over static long-lived API keys.",
              "Add Gitleaks/push protection in CI to block accidental credential commits."
            ],
            usedInProduction: "Cloud engineering teams pair IAM workload identities with External Secrets Operator (ESO) or HashiCorp Vault across production Kubernetes fleets.",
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
            quickAnswer: "Use Bucket4j's Token Bucket algorithm inside a `OncePerRequestFilter` or API Gateway, backed by Redis so limits share across all Kubernetes pods. Each client gets a bucket of tokens that refills steadily; when empty, return `429 Too Many Requests` with a `Retry-After` header.",
            mentalModel: "Think of a coin-operated turnstile:\n• Each user's bucket holds up to 100 tokens (`capacity`) and refills 100 tokens every minute (`refill`).\n• Every API request spends 1 token. If a bot fires 150 requests in 2 seconds, requests 101–150 are blocked with `429` before ever touching your database.",
            whatItIs: "Distributed rate limiting protects your backend using three core ideas:\n1. **Token Bucket Algorithm**: Unlike rigid fixed-window counters that suffer 2x spikes at minute boundaries, a Token Bucket allows brief legitimate bursts while enforcing a steady average rate.\n2. **Redis State Across Pods**: Storing buckets in a local JVM `ConcurrentHashMap` fails in Kubernetes—with 5 pods, an attacker gets 5x the quota. Bucket4j's Redis `ProxyManager` (Lettuce/Jedis) runs atomic Lua scripts so all pods share one global counter.\n3. **Response Headers**: Return `X-Rate-Limit-Remaining` on allowed calls and HTTP `429 Too Many Requests` plus `Retry-After` seconds when depleted.\n\n**Concrete Example:**\nAn API key has a limit of 100 requests/minute. Request 100 succeeds (`X-Rate-Limit-Remaining: 0`), while request 101 fails in `RateLimitFilter` with `429` and `Retry-After: 42` without hitting any controller or database.",
            whyItExists: "Without distributed rate limiting, scraping bots, credential-stuffing attacks, noisy-neighbor tenants, or buggy client retry loops can exhaust database connections and take down the entire platform.",
            internalWorking: "1. `RateLimitFilter` extracts a tenant key (`X-API-KEY`, user ID, or fallback IP).\n2. `ProxyManager<String>` executes an atomic Redis Lua script via Lettuce (`bucket.tryConsumeAndReturnRemaining(1)`).\n3. Redis computes token refill elapsed since the last timestamp, decrements 1 token if available, and sets key TTL.\n4. On rejection, the filter short-circuits with HTTP `429` and `Retry-After` without calling `chain.doFilter()`.",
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
              explanation: "`tryConsumeAndReturnRemaining(1)` performs the refill calculation and token decrement atomically in one Redis round trip, returning both remaining tokens and exact `Retry-After` wait seconds."
            },
            tradeoffs: "**Advantages:**\n• Atomic Redis execution enforces accurate global quotas across any number of pods.\n• Token Bucket handles normal bursty traffic smoothly without false rejections.\n\n**Limitations & Pitfalls:**\n• **Fail-open vs fail-closed**: Decide what happens if Redis goes down—catch Redis exceptions to fail-open on non-critical routes or fail-closed on sensitive endpoints like OTP/login.\n• **Shared NAT IPs**: Rate limiting purely by client IP can block an entire office or mobile carrier; prefer User ID or API Key on authenticated routes.",
            followUpQuestions: [
              {
                "question": "What is the difference between Token Bucket and Sliding Window?",
                "answer": "Token Bucket allows short bursts up to bucket capacity while maintaining an average refill rate. Sliding Window tracks exact request counts across the trailing N seconds, preventing 2x spikes right across minute boundaries (such as 100 requests at `12:00:59` plus 100 at `12:01:01`)."
              },
              {
                "question": "Why prefer Bucket4j backed by Redis **Atomic Lua (`Jedis/Lettuce ProxyManager`)** over local JVM ConcurrentHashMap token buckets?",
                "answer": "Local JVM buckets reset on pod restarts and multiply the allowed quota by the number of replicas. Bucket4j's `LettuceBasedProxyManager` updates token state atomically in Redis in a single round trip across the entire cluster."
              }
            ],
            importantTakeaways: [
              "Always back rate limiters with Redis (not in-memory maps) in multi-pod Kubernetes deployments.",
              "Return HTTP `429` with `Retry-After` and `X-Rate-Limit-Remaining` headers.",
              "Key by API Key or User ID rather than IP alone to avoid blocking shared NAT networks."
            ],
            usedInProduction: "Protects login/OTP endpoints from brute-force attacks and enforces Free/Pro API quota tiers in public API platforms.",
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
            quickAnswer: "In standard TLS, only the server presents a certificate. In Mutual TLS (mTLS), both client and server exchange and verify each other's X.509 certificates during the TLS handshake (`server.ssl.client-auth=need`), or via service mesh sidecars like Istio.",
            mentalModel: "Think of two agents meeting in a zero-trust facility:\n• **Regular TLS**: Only the building guard shows a badge; any visitor can walk up and start talking.\n• **mTLS**: Both Service A and Service B present cryptographic badges to each other before a single byte of HTTP traffic flows.",
            whatItIs: "Mutual TLS secures service-to-service communication using two certificate stores:\n1. **Keystore (`server-keystore.p12`)**: Holds *this service's own* private key and X.509 certificate, which it presents to peers.\n2. **Truststore (`trusted-clients-truststore.p12`)**: Holds the CA or public certificates of callers this service is willing to trust.\n3. **Strict Enforcement (`server.ssl.client-auth: need`)**: Rejects any connection during the TLS handshake if the client fails to present a valid certificate signed by a trusted CA.\n4. **Spring Boot 3.1+ SSL Bundles**: Configure `spring.ssl.bundle.pem` or `.jks` once and reuse it across Tomcat and outgoing `RestClient`/`WebClient`, with support for hot-reloading rotated certificates.\n\n**Concrete Example:**\n`order-service` calls `https://payment-service:8443/charge`. Even if an attacker compromises a pod inside the VPC, their `curl` fails at the TLS handshake because they lack the signed client certificate.",
            whyItExists: "Relying solely on a private VPC firewall leaves internal microservices exposed if a single non-sensitive pod is compromised. mTLS enforces zero-trust identity verification on every internal network connection.",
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
              explanation: "In Spring Boot 3.1+, prefer SSL Bundles (`spring.ssl.bundle.pem` or `.jks`) with `reload-on-update: true` so rotated certificates apply without restarting the JVM."
            },
            tradeoffs: "**Advantages:**\n• Strong cryptographic service identity and encrypted traffic inside the cluster.\n• Spring Boot 3.1+ SSL Bundles support hot certificate reloading.\n\n**Limitations & Pitfalls:**\n• Managing and rotating `.p12` keystore/truststore files manually across 50 Spring Boot services is error-prone and causes outages when certs expire.\n• In Kubernetes, delegating mTLS to an Istio or Linkerd service mesh sidecar automates short-lived certificate rotation transparently.",
            followUpQuestions: [
              {
                "question": "What is the difference between client-auth: want vs need?",
                "answer": "`want` asks the client for a certificate and validates it if present, but still allows connections with no certificate. `need` strictly requires a valid trusted client certificate and drops the TLS handshake immediately if missing."
              },
              {
                "question": "When should Java pods terminate mTLS natively inside Tomcat vs delegating mTLS transparently to **Istio / Linkerd Sidecars**?",
                "answer": "Managing Java `truststore.p12` rotations manually across dozens of apps creates operational risk. In Kubernetes, Istio or Linkerd Envoy sidecars automate short-lived SPIFFE certificate issuance and rotation outside Java application code."
              }
            ],
            importantTakeaways: [
              "mTLS requires both server and client X.509 certificates (`server.ssl.client-auth=need`).",
              "Keystore holds your own private key/cert; Truststore holds CAs/certs you trust.",
              "Prefer Spring Boot 3.1+ SSL Bundles or Kubernetes service mesh sidecars (Istio/Linkerd) to automate rotation."
            ],
            usedInProduction: "Required in Open Banking (PSD2), core payment processors, and zero-trust microservice environments.",
            relatedTopics: ["sb-secrets-management-vault", "sb-security-architecture"]
          }
        }
      ]
    }
  ]
};
