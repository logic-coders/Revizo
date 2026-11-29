import { Category } from "@/types";

export const springBootCoreCategory: Category = {
  id: "sb-core",
  title: "Core Architecture, IoC & Caching",
  icon: "🌱",
  subTopics: [
    {
      id: "auto-config-starters",
      title: "Boot Internals, Auto-Configuration & Starters",
      questions: [
        {
          id: "sb-boot-run-flow",
          question: "How does @SpringBootApplication work and what happens inside SpringApplication.run()?",
          difficulty: "Medium",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`@SpringBootApplication` combines three annotations (`@SpringBootConfiguration`, `@EnableAutoConfiguration`, `@ComponentScan`). Calling `SpringApplication.run()` loads your properties, builds the Spring container, runs auto-configuration, starts the embedded Tomcat server, and runs startup hooks.",
            mentalModel: "Think of turning the ignition key in a car:\n• `@SpringBootApplication` is the main ignition key.\n• `SpringApplication.run()` checks fuel and sensors (`Environment`), starts the engine (`ApplicationContext`), turns on the dashboard (`Tomcat` web server), and puts the car in Drive.",
            whatItIs: "**1. `@SpringBootApplication` is a shortcut for 3 annotations:**\n• **`@SpringBootConfiguration`**: Marks this class as the main config source (works like `@Configuration`).\n• **`@EnableAutoConfiguration`**: Tells Spring Boot to guess and wire beans based on JARs in your classpath.\n• **`@ComponentScan`**: Scans the current package and sub-packages for `@Component`, `@Service`, `@Repository`, and `@Controller`.\n\n**2. Inside `SpringApplication.run()` (Step by Step):**\n1. **Detect App Type**: Checks classpath to decide if this is a standard Servlet app (MVC), Reactive app (WebFlux), or non-web app.\n2. **Load Environment & Properties**: Reads `application.yml`, CLI args (`--server.port`), and OS environment variables.\n3. **Create ApplicationContext**: Creates the IoC container (e.g., `AnnotationConfigServletWebServerApplicationContext`).\n4. **Register & Wire Beans (`refresh()`)**: Scans classes, runs Auto-Configuration, applies `@Conditional` checks, and injects dependencies.\n5. **Start Web Server & Runners**: Boots embedded Tomcat (default port `8080`), runs `CommandLineRunner` / `ApplicationRunner`, and fires `ApplicationReadyEvent`.",
            whyItExists: "• Before Spring Boot, developers wrote XML files, configured `DispatcherServlet` in `web.xml`, and deployed WAR files into an external Tomcat.\n• One `@SpringBootApplication` class and one `main()` method replaces hundreds of lines of setup.",
            flowDiagram: {
              title: "How SpringApplication.run() Starts Your App",
              subtitle: "Complete boot sequence from main() to live HTTP traffic",
              phase1Label: "STARTUP BOOTSTRAP SEQUENCE",
              terminalTitle: "APPLICATION LIVE ON PORT 8080",
              terminalDesc: "Embedded Tomcat is listening and ready to serve HTTP requests",
              steps: [
                { step: 1, title: "SpringApplication.run() Called", desc: "Identifies app type (Servlet Web, Reactive, or None)", icon: "🚀" },
                { step: 2, title: "Load Environment & Profiles", desc: "Merges application.yml, env vars, and CLI flags", icon: "⚙️" },
                { step: 3, title: "Create ApplicationContext", desc: "Instantiates the Spring IoC container", icon: "📦" },
                { step: 4, title: "Component Scan & Auto-Config", desc: "Finds @Service/@RestController + reads AutoConfiguration.imports", icon: "🔍" },
                { step: 5, title: "Start Embedded Tomcat & Runners", desc: "Binds port 8080, creates beans, executes CommandLineRunner", icon: "🌐", highlight: true }
              ]
            },
            codeDemo: {
              language: "java",
              code: "// @SpringBootApplication = 3 annotations combined:\n// 1. @SpringBootConfiguration\n// 2. @EnableAutoConfiguration\n// 3. @ComponentScan\n@SpringBootApplication\npublic class OrderApplication {\n\n    public static void main(String[] args) {\n        // Starts Environment -> IoC Container -> AutoConfig -> Tomcat\n        SpringApplication.run(OrderApplication.class, args);\n    }\n}",
              explanation: "Putting your main class in the root package (e.g. `com.company.orders`) ensures `@ComponentScan` discovers all sub-packages automatically."
            },
            tradeoffs: "• **Watch out**: Never place `@SpringBootApplication` in the default (no-name) package — `@ComponentScan` will try to scan every JAR on your classpath and crash or take minutes to boot.\n• **Tip**: If you want to customize startup (like disabling banner or enabling lazy init), construct `new SpringApplication(...)` before calling `.run(args)`.",
            followUpQuestions: [
              {
                question: "What is the difference between @SpringBootConfiguration and @Configuration?",
                answer: "• They work almost the same way (`@SpringBootConfiguration` is meta-annotated with `@Configuration`).\n• Only **one** `@SpringBootConfiguration` should exist per app so tests like `@SpringBootTest` can automatically locate your root configuration."
              },
              {
                question: "How can you run a Spring Boot app as a non-web CLI tool (no Tomcat)?",
                answer: "• Remove `spring-boot-starter-web`, or set `spring.main.web-application-type=none` in `application.properties`.\n• Spring creates a plain `AnnotationConfigApplicationContext` without starting Tomcat."
              }
            ],
            usedInProduction: "• Every Spring Boot microservice starts this way inside a Docker container via `java -jar app.jar`.",
            relatedTopics: ["sb-auto-1", "sb-auto-how-it-works", "sb-commandline-runner"]
          }
        },
        {
          id: "sb-auto-1",
          question: "What is Spring Boot Auto-Configuration?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Auto-configuration automatically creates and wires Spring beans based on what JAR libraries are on your classpath — for example, adding a PostgreSQL driver JAR causes Spring Boot to configure a `DataSource` and `JdbcTemplate` for you with zero XML.",
            mentalModel: "Think of checking into a smart hotel room:\n• The room detects you brought a laptop (JDBC driver JAR on classpath).\n• It automatically sets up a desk, monitor, and Wi-Fi (`DataSource`, `EntityManager`, `TransactionManager`) without you filling out a single form.",
            whatItIs: "**How Auto-Configuration makes decisions:**\n• Triggered automatically by `@EnableAutoConfiguration` (included in `@SpringBootApplication`).\n• Reads a built-in list of candidate `@AutoConfiguration` classes shipped inside `spring-boot-autoconfigure.jar`.\n• Evaluates `@Conditional` rules on each class before activating it:\n  - **`@ConditionalOnClass`**: Is this library present on the classpath?\n  - **`@ConditionalOnMissingBean`**: Did the user already define their own bean? (If yes, back off!)\n  - **`@ConditionalOnProperty`**: Is the feature enabled in `application.yml`?",
            whyItExists: "• Classic Spring apps needed 200+ lines of XML or Java `@Configuration` just to connect a database and return JSON.\n• Auto-configuration applies **convention over configuration**: Spring provides safe production defaults, and you only configure what is custom to your app.",
            flowDiagram: {
              title: "How Spring Boot Decides to Auto-Configure a Bean",
              subtitle: "Example: Auto-configuring DataSource / Jackson at startup",
              phase1Label: "CONDITIONAL EVALUATION PIPELINE",
              terminalTitle: "APPLICATION CONTEXT CONFIGURED",
              terminalDesc: "Spring defaults never overwrite user-defined @Bean definitions",
              steps: [
                { step: 1, title: "App Starts with @SpringBootApplication", desc: "Enables @EnableAutoConfiguration", icon: "🚀" },
                { step: 2, title: "Load AutoConfiguration.imports", desc: "Reads 140+ candidate config classes from spring-boot-autoconfigure", icon: "📜" },
                { step: 3, title: "Check @ConditionalOnClass", desc: "Is HikariCP / DataSource JAR on the classpath?", icon: "🔎" }
              ],
              branches: {
                condition: "Did developer already define a DataSource @Bean?",
                options: [
                  {
                    label: "No Custom Bean Found",
                    badgeText: "✓ CREATE DEFAULT",
                    description: "@ConditionalOnMissingBean = TRUE",
                    color: "green",
                    steps: [
                      { step: "4a", title: "Spring Creates Default HikariDataSource", desc: "Uses spring.datasource.* from application.yml", icon: "🗄️" }
                    ]
                  },
                  {
                    label: "Custom Bean Already Exists",
                    badgeText: "⚡ BACK OFF",
                    description: "@ConditionalOnMissingBean = FALSE",
                    color: "amber",
                    steps: [
                      { step: "4b", title: "Spring Skips Default Config", desc: "Keeps the developer's custom DataSource bean untouched", icon: "🛡️" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "// 1. Standard entry point — enables auto-configuration automatically\n@SpringBootApplication\npublic class PaymentApp {\n    public static void main(String[] args) {\n        SpringApplication.run(PaymentApp.class, args);\n    }\n}\n\n// 2. How an auto-config class backs off when you define your own bean\n@AutoConfiguration\n@ConditionalOnClass(MyClient.class)\npublic class MyClientAutoConfig {\n\n    @Bean\n    @ConditionalOnMissingBean // Only runs if YOU didn't define a MyClient bean!\n    public MyClient myClient() {\n        return new DefaultMyClient();\n    }\n}\n\n// Tip: Run app with --debug to print EVERY auto-config decision!",
              explanation: "`@ConditionalOnMissingBean` is the golden rule of Spring Boot: Spring only creates default beans if you have not already created your own."
            },
            tradeoffs: "**Pros:**\n• Cuts project setup from hours to minutes\n• Zero boilerplate.\n• **Cons**: Beginners may not realize a `DataSource`, security filter chain, or Jackson mapper was created silently behind the scenes.\n• **Tip**: Run with `--debug` or call `GET /actuator/conditions` to see exactly why an auto-config matched or did not match.",
            followUpQuestions: [
              {
                question: "What happens if you define your own @Bean DataSource?",
                answer: "• Spring Boot sees your custom bean first because user configs run before `@AutoConfiguration` classes.\n• `@ConditionalOnMissingBean(DataSource.class)` evaluates to false, so Spring Boot cleanly skips creating the default `DataSource`."
              },
              {
                question: "How does @ConditionalOnClass differ from @ConditionalOnBean?",
                answer: "• **`@ConditionalOnClass`**: Checks if a Java `.class` file exists on the classpath (library dependency check).\n• **`@ConditionalOnBean`**: Checks if a Spring bean instance is already registered inside `ApplicationContext`."
              }
            ],
            usedInProduction: "• At enterprise companies (like Alibaba and Netflix), adding a shared internal starter dependency automatically wires logging, service discovery, and metrics across thousands of services without manual setup.",
            relatedTopics: ["sb-boot-run-flow", "sb-auto-how-it-works", "sb-conditional-annotations", "sb-exclude-autoconfig"]
          }
        },
        {
          id: "sb-auto-how-it-works",
          question: "How does @EnableAutoConfiguration work internally, and how did Spring Boot 3.0 change it?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`@EnableAutoConfiguration` uses `@Import(AutoConfigurationImportSelector.class)` to load configuration classes from a file inside every starter JAR. In Spring Boot 3.0, `META-INF/spring.factories` was replaced with `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`.",
            mentalModel: "Think of an app store plugin manifest:\n• When your app starts, Spring opens the manifest file inside each JAR to get the list of features.\n• Spring Boot 3 moved from an old phonebook (`spring.factories`) to a clean one-class-per-line list (`.imports`) so startup is faster and cleaner.",
            whatItIs: "**Step-by-Step Internal Lookup:**\n1. **`@EnableAutoConfiguration`** triggers **`AutoConfigurationImportSelector`** via `@Import`.\n2. **`ImportCandidates.load(...)`** scans all JARs on the classpath for `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`.\n3. **Filtering**: Spring removes duplicates, removes any classes you listed in `exclude = {...}`, and checks fast auto-config metadata (`spring-autoconfigure-metadata.properties`) so unused classes aren't even loaded into memory.\n4. **Evaluation**: Remaining classes annotated with `@AutoConfiguration` run their `@Conditional` checks and register beans.\n\n**Spring Boot 2.7 vs 3.0 Migration Change:**\n• **Boot 2.6 & earlier**: Used `META-INF/spring.factories` (`EnableAutoConfiguration=...`).\n• **Boot 2.7**: Deprecated `spring.factories` and added `.imports`.\n• **Boot 3.0+**: Removed `spring.factories` auto-config support completely — only `.imports` works!",
            whyItExists: "• Scanning every class across hundreds of JARs at runtime would be very slow.\n• Reading one simple text file (`.imports`) + pre-computed metadata makes auto-configuration fast and GraalVM Native Image compatible.",
            comparisonTable: {
              title: "Auto-Configuration Discovery: Spring Boot 2 vs Boot 3",
              headers: ["Version", "Discovery File Path", "Class Annotation", "Status"],
              rows: [
                ["Spring Boot 2.6 & earlier", "`META-INF/spring.factories`", "`@Configuration`", "Legacy (broken in Boot 3)"],
                ["Spring Boot 2.7", "Both supported (transition)", "`@AutoConfiguration` added", "Migration bridge"],
                ["Spring Boot 3.0+", "`META-INF/spring/...AutoConfiguration.imports`", "`@AutoConfiguration`", "Current standard"]
              ]
            },
            flowDiagram: {
              title: "Internal Mechanics of @EnableAutoConfiguration",
              subtitle: "From annotation to bean registration",
              steps: [
                { step: 1, title: "@EnableAutoConfiguration", desc: "Triggers AutoConfigurationImportSelector via @Import", icon: "🏷️" },
                { step: 2, title: "Read .imports Files", desc: "Loads candidate classes from META-INF/spring/...imports across all JARs", icon: "📂" },
                { step: 3, title: "Apply Metadata Pre-Filter", desc: "Skips configs missing required classes before even loading bytecode", icon: "⚡" },
                { step: 4, title: "Run @Conditional Checks", desc: "Evaluates @ConditionalOnClass, @ConditionalOnMissingBean, etc.", icon: "✅" },
                { step: 5, title: "Register Matching @Bean Definitions", desc: "Beans become available in ApplicationContext", icon: "🌱", highlight: true }
              ]
            },
            codeDemo: {
              language: "java",
              code: "// File: src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports\n// Contents (one class name per line):\n// com.company.logging.AuditLoggingAutoConfiguration\n\n@AutoConfiguration(after = DataSourceAutoConfiguration.class)\n@ConditionalOnClass(AuditClient.class)\npublic class AuditLoggingAutoConfiguration {\n\n    @Bean\n    @ConditionalOnMissingBean\n    public AuditClient auditClient() {\n        return new AuditClient();\n    }\n}",
              explanation: "In Spring Boot 3, use `@AutoConfiguration` (instead of plain `@Configuration`) with explicit `after`/`before` ordering, and list the class inside `.imports`."
            },
            tradeoffs: "• **Upgrade trap**: Third-party libraries built only for Spring Boot 2 using `spring.factories` will **silently fail to auto-configure** in Spring Boot 3 unless updated to the `.imports` file.\n• **Benefit**: `@AutoConfiguration` supports clean `before`/`after` ordering without extra annotations.",
            followUpQuestions: [
              {
                question: "How can you check the Conditions Evaluation Report in a running app?",
                answer: "• Start with `--debug` to print positive and negative matches in console logs.\n• Or enable Actuator and call `GET /actuator/conditions`."
              },
              {
                question: "What happens if an auto-config class is also picked up by @ComponentScan?",
                answer: "• You shouldn't put `@AutoConfiguration` classes inside your main `@ComponentScan` package.\n• Keep them in a separate package so Spring only loads them through the `.imports` mechanism after user configs."
              }
            ],
            usedInProduction: "• Platform engineering teams use `.imports` files to ship company-wide observability, security headers, and metrics starters across Spring Boot 3 services.",
            relatedTopics: ["sb-auto-1", "sb-custom-starter", "sb-spring-boot-3-migration"]
          }
        },
        {
          id: "sb-auto-2",
          question: "What are Spring Boot Starters?",
          difficulty: "Easy",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Starters are pre-tested, ready-made dependency bundles. Instead of manually hunting down 10 compatible JAR versions, you add one dependency like `spring-boot-starter-web` and get Spring MVC, Tomcat, Jackson, and Validation already matched together.",
            mentalModel: "Think of buying a meal kit instead of raw ingredients:\n• Without starters: you buy flour, yeast, cheese, and sauce separately and hope they match.\n• With a starter: you order one Pizza Kit (`spring-boot-starter-web`) where every ingredient is pre-measured and tested together.",
            whatItIs: "**How Starters work in `pom.xml` / `build.gradle`:**\n• **Zero Java code inside a starter**: A starter is purely a dependency descriptor (`pom.xml`) that pulls in transitive libraries + auto-configuration.\n• **Official naming rule**: `spring-boot-starter-*` (e.g., `spring-boot-starter-web`, `spring-boot-starter-data-jpa`).\n• **Version Management**: Managed centrally by `spring-boot-starter-parent` (BOM = Bill of Materials), so you never specify library versions manually.\n\n**Most Important Official Starters:**\n• `spring-boot-starter-web`: Spring MVC + Embedded Tomcat + Jackson JSON + Bean Validation.\n• `spring-boot-starter-data-jpa`: Spring Data JPA + Hibernate + HikariCP connection pool.\n• `spring-boot-starter-security`: Spring Security filter chains & password encoders.\n• `spring-boot-starter-actuator`: Production `/health`, `/metrics`, `/prometheus` endpoints.\n• `spring-boot-starter-test`: JUnit 5 + Mockito + AssertJ + MockMvc.",
            whyItExists: "• Before Spring Boot, picking Hibernate 5.4 with Jackson 2.10 and Spring 5.2 often caused `NoSuchMethodError` or classpath crashes (JAR hell).\n• The Spring team tests all compatible versions for each Boot release so everything works together out of the box.",
            codeDemo: {
              language: "xml",
              code: "<!-- Parent BOM manages all compatible library versions -->\n<parent>\n    <groupId>org.springframework.boot</groupId>\n    <artifactId>spring-boot-starter-parent</artifactId>\n    <version>3.3.0</version>\n</parent>\n\n<dependencies>\n    <!-- 1 starter = Tomcat + Spring MVC + Jackson -->\n    <dependency>\n        <groupId>org.springframework.boot</groupId>\n        <artifactId>spring-boot-starter-web</artifactId>\n    </dependency>\n\n    <!-- 1 starter = Hibernate + HikariCP + Spring Data JPA -->\n    <dependency>\n        <groupId>org.springframework.boot</groupId>\n        <artifactId>spring-boot-starter-data-jpa</artifactId>\n    </dependency>\n\n    <!-- 1 starter = JUnit 5 + Mockito + AssertJ + MockMvc -->\n    <dependency>\n        <groupId>org.springframework.boot</groupId>\n        <artifactId>spring-boot-starter-test</artifactId>\n        <scope>test</scope>\n    </dependency>\n</dependencies>",
              explanation: "Notice there are NO `<version>` tags on any starter dependencies — `spring-boot-starter-parent` guarantees compatible versions."
            },
            tradeoffs: "• **Pros**: Fast setup, zero version conflicts, clean tiny `pom.xml`.\n• **Cons**: Can pull in unneeded transitive JARs (e.g., `spring-boot-starter-web` pulls Tomcat by default, so you must `<exclude>` it if switching to Undertow).",
            followUpQuestions: [
              {
                question: "How do you override a library version managed by the Spring Boot parent BOM?",
                answer: "• Override its Maven property inside `<properties>` (e.g., `<jackson.version>2.17.1</jackson.version>`), or declare the explicit dependency version directly in `<dependencies>`."
              },
              {
                question: "What if your company uses its own parent POM and cannot inherit spring-boot-starter-parent?",
                answer: "• Import `spring-boot-dependencies` inside `<dependencyManagement>` with `<type>pom</type>` and `<scope>import</scope>`."
              }
            ],
            usedInProduction: "• Virtually 100% of Spring Boot enterprise microservices use starters plus an internal company BOM.",
            relatedTopics: ["sb-auto-1", "sb-custom-starter", "sb-embedded-containers"]
          }
        },
        {
          id: "sb-conditional-annotations",
          question: "What are @Conditional annotations in Spring Boot and how do you create a custom condition?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`@Conditional` annotations tell Spring to create a bean ONLY when a specific condition is true (for example, a class exists, a property equals true, or no custom bean exists yet). You create custom conditions by implementing Spring's `Condition` interface.",
            mentalModel: "Think of a club bouncer with a checklist:\n• Check 1: Do you have a VIP library on the classpath (`@ConditionalOnClass`)?\n• Check 2: Is this feature switched ON in settings (`@ConditionalOnProperty`)?\n• Only if ALL checks pass does the bean get created.",
            whatItIs: "**Common Built-In `@Conditional` Annotations:**\n• **`@ConditionalOnClass`**: Active only if a class exists on the classpath.\n• **`@ConditionalOnMissingBean`**: Active only if no bean of that type is registered yet (lets your code override Boot defaults).\n• **`@ConditionalOnProperty`**: Active based on a key/value in `application.yml` (e.g. `feature.audit.enabled=true`).\n• **`@ConditionalOnWebApplication`**: Active only inside a web app (MVC or WebFlux).\n• **`@ConditionalOnExpression`**: Evaluates a SpEL expression.\n\n**Creating a Custom Condition:**\n• Implement `org.springframework.context.annotation.Condition`.\n• Override `matches(ConditionContext ctx, AnnotatedTypeMetadata meta)` and return `true` or `false`.\n• Attach `@Conditional(YourCondition.class)` to any `@Bean` or `@Configuration` class.",
            whyItExists: "• Prevents `ClassNotFoundException` when optional libraries aren't added.\n• Lets one codebase behave differently across AWS, GCP, Local, or Feature Flags without `if/else` spaghetti.",
            comparisonTable: {
              title: "Most Used @Conditional Annotations",
              headers: ["Annotation", "What It Checks", "Common Use Case"],
              rows: [
                ["`@ConditionalOnClass`", "Class exists on classpath", "Enabling Redis/Kafka beans only if dependency exists"],
                ["`@ConditionalOnMissingBean`", "Bean not registered yet", "Default beans that developers can easily override"],
                ["`@ConditionalOnProperty`", "Property key matches value", "Feature flags (`payments.v2.enabled=true`)"],
                ["`@ConditionalOnBean`", "Bean already registered", "Creating Bean B only if Bean A exists"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// 1. Custom Condition class\npublic class OnAwsCloudCondition implements Condition {\n    @Override\n    public boolean matches(ConditionContext context, AnnotatedTypeMetadata metadata) {\n        String provider = context.getEnvironment().getProperty(\"cloud.provider\");\n        return \"aws\".equalsIgnoreCase(provider);\n    }\n}\n\n// 2. Apply custom condition OR built-in property condition\n@Configuration\n@Conditional(OnAwsCloudCondition.class)\npublic class AwsStorageConfig {\n\n    @Bean\n    @ConditionalOnProperty(name = \"storage.s3.enabled\", havingValue = \"true\", matchIfMissing = true)\n    public StorageService s3StorageService() {\n        return new S3StorageService();\n    }\n}",
              explanation: "`AwsStorageConfig` is only loaded when `cloud.provider=aws`, and `s3StorageService()` is controlled by `storage.s3.enabled`."
            },
            tradeoffs: "• **Order Trap**: Avoid `@ConditionalOnBean` on your own regular `@Configuration` classes — bean creation order is not guaranteed and may wrongly skip your bean.\n**Safe choice:**\n• Prefer `@ConditionalOnProperty`, `@ConditionalOnClass`, or `@Profile` in application code\n• Keep `@ConditionalOnBean` inside ordered `@AutoConfiguration` classes.",
            followUpQuestions: [
              {
                question: "What is the difference between @ConditionalOnProperty and @Profile?",
                answer: "• **`@Profile(\"prod\")`** checks `spring.profiles.active` for whole environment profiles.\n• **`@ConditionalOnProperty`** toggles individual feature flags on/off (even supporting `matchIfMissing = true`)."
              },
              {
                question: "What is matchIfMissing = true in @ConditionalOnProperty?",
                answer: "• It treats the condition as **true** even if the property key is missing from `application.yml`.\n• Useful when you want a feature enabled by default unless explicitly set to `false`."
              }
            ],
            usedInProduction: "• Cloud-agnostic microservices toggle S3 vs Azure Blob vs MinIO (local) storage adapters cleanly at startup using `@ConditionalOnProperty`.",
            relatedTopics: ["sb-auto-1", "sb-profiles-external-config", "sb-custom-starter"]
          }
        },
        {
          id: "sb-exclude-autoconfig",
          question: "How do you disable or exclude specific auto-configuration classes in Spring Boot?",
          difficulty: "Easy",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Exclude unwanted auto-configurations in two main ways: in code via `@SpringBootApplication(exclude = {DataSourceAutoConfiguration.class})`, or in configuration via `spring.autoconfigure.exclude=...` in `application.properties` / `application.yml`.",
            mentalModel: "Think of unsubscribing from a pre-bundled cable channel:\n• You still keep the base Spring Boot cable package, you just tell it: Do NOT auto-setup a Database or Security for me — I will wire my own.",
            whatItIs: "**When you need to exclude an Auto-Configuration:**\n• **No DB needed yet**: You imported a starter that brings JPA/JDBC, but this service has no database.\n• **Multiple DataSources**: You connect to both Oracle and PostgreSQL, so Boot's single auto-DataSource gets in the way.\n• **Custom Security / Test Slices**: You want to skip `SecurityAutoConfiguration` in specific slice tests.\n\n**3 Ways to Exclude:**\n1. **Annotation attribute**: `@SpringBootApplication(exclude = { DataSourceAutoConfiguration.class })`\n2. **Name string (when class isn't visible)**: `excludeName = \"...\"`\n3. **Properties / YAML (recommended)**: `spring.autoconfigure.exclude=...` (can be toggled per profile!).",
            whyItExists: "• Starters bundle common defaults, which sometimes clash with custom multi-DB setups or lightweight apps.",
            codeDemo: {
              language: "java",
              code: "// Option 1: Exclude in Java on main class\n@SpringBootApplication(exclude = {\n    DataSourceAutoConfiguration.class,\n    HibernateJpaAutoConfiguration.class\n})\npublic class GatewayApplication {\n    public static void main(String[] args) {\n        SpringApplication.run(GatewayApplication.class, args);\n    }\n}\n\n// Option 2 (Cleaner): Put in application.yml so tests/profiles can control it\n// spring:\n//   autoconfigure:\n//     exclude:\n//       - org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration",
              explanation: "Excluding via `application.yml` is often cleaner because you can exclude a config in `dev` profile while keeping it active in `prod`."
            },
            tradeoffs: "• **Cascading risk**: Excluding `DataSourceAutoConfiguration` also stops downstream auto-configs that depend on `DataSource` (like `JdbcTemplate` and `JpaRepositories`).\n• **Alternative**: If you only want to replace ONE bean (not the whole config), just declare your own `@Bean` — `@ConditionalOnMissingBean` will handle it automatically!",
            followUpQuestions: [
              {
                "question": "How do you exclude auto-configuration in test slices like @WebMvcTest?",
                "answer": "• Use the `excludeAutoConfiguration` attribute on the test annotation:\n  `@WebMvcTest(controllers = UserController.class, excludeAutoConfiguration = SecurityAutoConfiguration.class)`."
              },
              {
                "question": "How do you inspect *exactly* WHY Spring Boot activated or skipped an AutoConfiguration bean at runtime?",
                "answer": "Launch with **`--debug`** (or set `logging.level.org.springframework.boot.autoconfigure=DEBUG`) printing the complete **Condition Evaluation Report** showing positive & negative `@ConditionalOn*` matches cleanly!"
              }
            ],
            usedInProduction: "• Used in multi-database microservices (e.g., reporting service reading from both Postgres and ClickHouse) where two custom `DataSource` beans are built manually.",
            relatedTopics: ["sb-auto-1", "sb-hikaricp-connection-pool", "sb-springboottest-vs-webmvctest"]
          }
        },
        {
          id: "sb-custom-starter",
          question: "How do you create a production-grade custom Spring Boot Starter from scratch?",
          difficulty: "Advanced",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Split a custom starter into two modules: an **autoconfigure module** (holding `@AutoConfiguration`, `@Conditional` beans, `@ConfigurationProperties`, and `AutoConfiguration.imports`) and a **starter module** (an empty `pom.xml` bundling the autoconfigure JAR + needed dependencies). Name it `<name>-spring-boot-starter`.",
            mentalModel: "Think of packaging a flat-pack desk:\n• The **autoconfigure** module is the instruction booklet and smart brackets.\n• The **starter** module is the cardboard box that ships the booklet and all parts together in one package.",
            whatItIs: "**5-Step Blueprint for a Custom Starter:**\n1. **Follow Naming Convention**: Use `audit-spring-boot-starter` (never `spring-boot-starter-audit`, which is reserved for official Spring team starters).\n2. **Create Two Modules**:\n   - `audit-spring-boot-autoconfigure`: Contains the Java config code.\n   - `audit-spring-boot-starter`: Contains ONLY a `pom.xml` depending on `autoconfigure` + required libraries.\n3. **Write `@AutoConfiguration` + `@ConfigurationProperties`**: Configure defaults via properties (`audit.enabled=true`) and guard every bean with `@ConditionalOnMissingBean`.\n4. **Register in `.imports` file**: Add your config class path to `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`.\n5. **Test with `ApplicationContextRunner`**: Verify beans load cleanly with and without user overrides.",
            whyItExists: "• In companies with 30+ microservices, copying JWT filters, MDC correlation logging, or Kafka headers across every repo causes drift.\n• One custom starter lets every team get standard enterprise features with **1 Maven dependency**.",
            codeDemo: {
              language: "java",
              code: "// Module 1: autoconfigure -> AuditAutoConfiguration.java\n@AutoConfiguration\n@ConditionalOnClass(AuditTemplate.class)\n@EnableConfigurationProperties(AuditProperties.class)\npublic class AuditAutoConfiguration {\n\n    @Bean\n    @ConditionalOnMissingBean // Always allow services to override!\n    @ConditionalOnProperty(prefix = \"company.audit\", name = \"enabled\", havingValue = \"true\", matchIfMissing = true)\n    public AuditTemplate auditTemplate(AuditProperties props) {\n        return new AuditTemplate(props.serviceName());\n    }\n}\n\n// Register in: META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports\n// com.company.audit.AuditAutoConfiguration\n\n// Module 2: company-audit-spring-boot-starter/pom.xml -> bundles autoconfigure + deps",
              explanation: "Notice `@ConditionalOnMissingBean` and `@EnableConfigurationProperties`: client microservices get a working `AuditTemplate` automatically, yet can customize settings via `application.yml`."
            },
            tradeoffs: "**Pros:**\n• Zero copy-pasted boilerplate across microservices\n• Central bug fixes and security upgrades.\n• **Cons**: Requires strict testing with `ApplicationContextRunner` and semantic versioning — a buggy starter breaks every microservice that upgrades.",
            followUpQuestions: [
              {
                question: "How do you enable IDE autocomplete for your custom starter's properties?",
                answer: "• Add `spring-boot-configuration-processor` as an optional Maven dependency in the autoconfigure module.\n• At compile time it generates `META-INF/spring-configuration-metadata.json` for IntelliJ/VS Code autocomplete."
              },
              {
                question: "How do you unit test an AutoConfiguration class?",
                answer: "• Use Spring Boot's lightweight `ApplicationContextRunner` — it boots a mini context in milliseconds to test `.withPropertyValues(...)` and custom `@Bean` overrides."
              }
            ],
            usedInProduction: "• FinTech and cloud teams (PayPal, Stripe, Uber) distribute PCI log-masking, auth filters, and tracing wrappers as internal `*-spring-boot-starter` libraries.",
            relatedTopics: ["sb-auto-how-it-works", "sb-conditional-annotations", "sb-value-vs-configprops"]
          }
        }
      ]
    },
    {
      id: "ioc-dependency-injection",
      title: "IoC, Dependency Injection & AOP Proxies",
      questions: [
        {
          id: "sb-beanfactory-vs-appcontext",
          question: "What is the difference between BeanFactory and ApplicationContext in Spring?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`BeanFactory` is Spring's basic container that only creates beans lazily when requested (`getBean()`). `ApplicationContext` builds on top of `BeanFactory`, creates singleton beans eagerly at startup, and adds Spring Boot essentials like AOP, Events, Environment/Profiles, and i18n.",
            mentalModel: "Think of a raw warehouse vs a full modern store:\n• `BeanFactory` is a basic warehouse — nothing is brought out until someone specifically walks up and asks for an item (`Lazy`).\n• `ApplicationContext` is a full supermarket — all shelves are stocked at opening time (`Eager`), with intercom events, price tags, and security cameras included.",
            whatItIs: "**Core Differences in Simple Terms:**\n• **`BeanFactory` (The Basic Parent Interface)**:\n  - Only handles basic bean creation and Dependency Injection.\n  - Uses **lazy loading** — a bean is not created until `getBean()` is called.\n  - Does **not** automatically register `BeanPostProcessor` or `BeanFactoryPostProcessor`.\n• **`ApplicationContext` (The Modern Sub-Interface You Always Use)**:\n  - Inherits everything from `BeanFactory`, plus adds enterprise features.\n  - Uses **eager loading** for singletons at startup (so broken config fails fast!).\n  - Auto-registers AOP proxies (`@Transactional`, `@Async`), `ApplicationEventPublisher`, `@Value`/`Environment`, and internationalization (`MessageSource`).",
            whyItExists: "• `BeanFactory` existed from Spring 1.0 for memory-constrained devices (like old mobile/embedded hardware).\n• Modern servers have plenty of RAM and need fail-fast startup, events, profiles, and AOP — all provided by `ApplicationContext`.",
            comparisonTable: {
              title: "BeanFactory vs ApplicationContext Comparison",
              headers: ["Feature", "BeanFactory", "ApplicationContext (Default in Boot)"],
              rows: [
                ["Instantiation Timing", "Lazy (on first `getBean()` call)", "Eager (creates singletons at startup)"],
                ["Startup Errors", "Hidden until runtime `getBean()`", "Fail-fast at boot time"],
                ["Annotation Scanning & AOP", "Manual registration required", "Automatic (`@Autowired`, `@Transactional`, `@Async`)"],
                ["Event Publishing", "Not supported", "Built-in (`ApplicationEventPublisher`)"],
                ["I18n & Profiles", "Not supported", "Built-in (`MessageSource`, `Environment`)"],
                ["Usage Today", "Rare (legacy / internal framework code)", "100% of Spring Boot apps"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// SpringApplication.run() returns a full ConfigurableApplicationContext!\n@SpringBootApplication\npublic class DemoApp {\n    public static void main(String[] args) {\n        ApplicationContext ctx = SpringApplication.run(DemoApp.class, args);\n\n        // Get any managed bean from ApplicationContext\n        OrderService orderService = ctx.getBean(OrderService.class);\n        System.out.println(\"Active Profiles: \" + Arrays.toString(ctx.getEnvironment().getActiveProfiles()));\n    }\n}",
              explanation: "In Spring Boot, `SpringApplication.run()` always creates an `ApplicationContext` (such as `AnnotationConfigServletWebServerApplicationContext` for web apps)."
            },
            tradeoffs: "• **Pros of `ApplicationContext`**: Catches missing beans/bad config at startup and powers all Spring annotations.\n• **Cons**: Slightly higher startup memory/time than a bare `BeanFactory` (unless `spring.main.lazy-initialization=true` is enabled for local dev).",
            followUpQuestions: [
              {
                "question": "Which ApplicationContext implementations does Spring Boot use?",
                "answer": "• **`AnnotationConfigServletWebServerApplicationContext`**: For Spring MVC (Tomcat/Jetty/Undertow).\n• **`AnnotationConfigReactiveWebServerApplicationContext`**: For Spring WebFlux (Netty).\n• **`AnnotationConfigApplicationContext`**: For non-web CLI / batch applications."
              },
              {
                "question": "Which Spring capabilities break completely if you instantiate raw `BeanFactory` instead of `ApplicationContext`?",
                "answer": "Eager singleton pre-instantiation, AOP proxying (`BeanPostProcessor` auto-wiring), `@EventListener` publishing, declarative i18n `MessageSource`, and servlet integration all depend on `ApplicationContext`!"
              }
            ],
            usedInProduction: "• Every Spring Boot web service runs inside `AnnotationConfigServletWebServerApplicationContext` (or Reactive equivalent).",
            relatedTopics: ["sb-boot-run-flow", "sb-bean-lifecycle", "sb-lazy-initialization"]
          }
        },
        {
          id: "sb-di-1",
          question: "What is Dependency Injection and how does Spring implement it?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Dependency Injection (DI) means an object receives the classes it needs from outside instead of creating them with `new`. Spring's IoC container scans your beans and wires them together automatically — ideally through **Constructor Injection**.",
            mentalModel: "Think of a restaurant chef:\n• **Without DI**: The chef has to drive to the market, grow herbs, and grind spices before cooking.\n• **With DI**: Fresh ingredients are delivered right to the kitchen (`Constructor`). The chef focuses purely on cooking, and you can swap suppliers (`Mock` in tests!) effortlessly.",
            whatItIs: "**What IoC & DI actually do:**\n• **IoC (Inversion of Control)**: Instead of your code controlling when to instantiate `new PaymentGateway()`, Spring creates and manages objects (called **Beans**) for you.\n• **DI (Dependency Injection)**: How Spring hands those beans to each other.\n\n**The 3 Injection Types:**\n1. **Constructor Injection (Best & Default)**: Pass dependencies into the constructor. Allows `final` fields and easy unit testing.\n2. **Setter Injection**: Use `@Autowired` on a `setX()` method. Good only for optional dependencies.\n3. **Field Injection (Avoid)**: Put `@Autowired` on a private field. Hides dependencies and makes unit tests harder.",
            whyItExists: "• Hardcoding `new MySqlOrderRepo()` inside `OrderService` locks you to MySQL and makes unit testing without a database almost impossible.\n• DI makes code modular, loosely coupled, and trivial to test with Mockito (`new OrderService(mockRepo)`).",
            flowDiagram: {
              title: "How Spring Wires Beans with Constructor Injection",
              subtitle: "IoC Container discovers, builds, and injects dependencies in order",
              steps: [
                { step: 1, title: "Scan Classes (@ComponentScan)", desc: "Finds @Service OrderService and @Repository OrderRepo", icon: "🔍" },
                { step: 2, title: "Inspect Constructor Parameters", desc: "Sees OrderService needs an OrderRepository bean", icon: "📋" },
                { step: 3, title: "Resolve Matching Bean by Type", desc: "Creates OrderRepo first (uses @Primary/@Qualifier if multiple)", icon: "🧩" },
                { step: 4, title: "Inject via Constructor", desc: "Calls new OrderService(orderRepo) and stores in container", icon: "⚡", highlight: true }
              ]
            },
            codeDemo: {
              language: "java",
              code: "@Service\npublic class OrderService {\n    // 'final' guarantees this dependency can never be null or changed!\n    private final OrderRepository orderRepo;\n    private final PaymentGateway gateway;\n\n    // @Autowired is NOT needed when there is only 1 constructor (Spring 4.3+)\n    public OrderService(OrderRepository orderRepo, PaymentGateway gateway) {\n        this.orderRepo = orderRepo;\n        this.gateway = gateway;\n    }\n}\n\n// In a pure JUnit test (Zero Spring needed!):\n// OrderService service = new OrderService(mockRepo, mockGateway);",
              explanation: "With a single constructor, Spring automatically injects both beans without writing `@Autowired`. Marking fields `final` guarantees immutability."
            },
            tradeoffs: "• **Constructor bloat warning**: If a class constructor takes 7+ beans, it is a code smell — the class is doing too much and should be split (Single Responsibility Principle).\n• **Tip**: Never mix Field Injection into production classes just to save 3 lines of constructor code (or use Lombok `@RequiredArgsConstructor`).",
            followUpQuestions: [
              {
                question: "Why is @Autowired optional on constructors in modern Spring?",
                answer: "• Since Spring 4.3, if a bean class has only **one constructor**, Spring automatically treats it as the autowiring target.\n• You only need `@Autowired` explicitly if a class has multiple overloaded constructors."
              },
              {
                question: "What happens if Spring finds zero matching beans vs two matching beans?",
                answer: "• **Zero matching beans**: Throws `NoSuchBeanDefinitionException` at startup.\n• **Two or more matching beans**: Throws `NoUniqueBeanDefinitionException` unless resolved with `@Primary` or `@Qualifier`."
              }
            ],
            usedInProduction: "• Every layer of an enterprise Spring Boot service uses constructor injection so dev/test profiles can easily swap real AWS/Stripe clients for local mocks.",
            relatedTopics: ["sb-di-types", "sb-primary-qualifier", "sb-circular-dependencies"]
          }
        },
        {
          id: "sb-di-types",
          question: "Why is Field Injection (@Autowired on fields) strongly discouraged in modern Spring Boot?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Field injection breaks immutability (fields cannot be `final`), hides dependencies from callers, fails to catch circular dependencies safely, and prevents simple JUnit testing (`new Service(mockRepo)`) without reflection or booting Spring.",
            mentalModel: "Think of a phone with a glued-shut battery cover:\n• With **Field Injection**, you can only swap the battery using special factory reflection tools.\n• With **Constructor Injection**, there is an open slot right in the signature — anyone can pass a mock battery directly.",
            whatItIs: "**5 Concrete Problems with `@Autowired` Field Injection:**\n1. **Cannot use `final` fields**: Dependencies remain mutable and could even be null if instantiated manually.\n2. **Harder Unit Tests**: Writing `new PaymentService()` leaves fields `null` (leading to `NullPointerException`), forcing `@InjectMocks` magic or slow `@SpringBootTest`.\n3. **Hides Bloat**: A class with 12 `@Autowired` fields looks compact at first glance, hiding Single Responsibility violations.\n4. **Masking Circular Dependencies**: Field injection fails differently than constructors and hides architectural tangles.\n5. **Tightly Coupled to Spring**: The class cannot even be constructed cleanly outside the Spring framework.",
            whyItExists: "• Years ago developers wrote `@Autowired` on fields to avoid typing 5-line constructors.\n• Today, Spring auto-injects single constructors (no `@Autowired` needed) and Lombok's `@RequiredArgsConstructor` writes the constructor in one annotation.",
            comparisonTable: {
              title: "Constructor vs Field vs Setter Injection",
              headers: ["Criteria", "Constructor Injection", "Field Injection (`@Autowired`)", "Setter Injection"],
              rows: [
                ["`final` / Immutable Fields", "✅ Yes", "❌ No", "❌ No"],
                ["Pure POJO Unit Test (`new ...`)", "✅ Easy, compile-checked", "❌ Needs reflection / `@InjectMocks`", "⚠️ Easy to forget setters"],
                ["Required Dependencies Safe", "✅ Never null after construction", "❌ Can be null if `new`'d manually", "❌ Can be null"],
                ["When to Use", "**Always (Default choice)**", "**Never in production code**", "Optional / reconfigurable deps"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// ❌ AVOID: Field Injection\n@Service\npublic class LegacyOrderService {\n    @Autowired\n    private PaymentClient paymentClient; // Cannot be final, null in `new LegacyOrderService()`!\n}\n\n// ✅ USE THIS: Constructor Injection (+ optional Lombok)\n@Service\n@RequiredArgsConstructor // Generates constructor for all `final` fields\npublic class OrderService {\n    private final PaymentClient paymentClient; // Immutable & required!\n}",
              explanation: "`@RequiredArgsConstructor` gives you the exact same brevity as field injection while keeping all benefits of constructor injection."
            },
            tradeoffs: "• **When is Field Injection okay?** Only inside test classes (`@SpringBootTest` / `@WebMvcTest` test fields) — never in `src/main/java` production beans.\n• **SonarQube rule**: `java:S6813` / `java:S3749` flags `@Autowired` field injection as a code smell in CI pipelines.",
            followUpQuestions: [
              {
                "question": "When is Setter Injection still useful?",
                "answer": "• Only when a dependency is truly optional (has a sensible default fallback) or may be reconfigured dynamically at runtime."
              },
              {
                "question": "What concrete unit-testing friction does Field Injection (`@Autowired private Repo repo;`) create immediately?",
                "answer": "You cannot instantiate `new OrderService(mockRepo)` cleanly in plain sub-millisecond JUnit 5 tests without slow Spring contexts or hacky reflection (`ReflectionTestUtils`), and `final` immutability is impossible!"
              }
            ],
            usedInProduction: "• Enforced as a strict lint/SonarQube gate in enterprise Java codebases (cannot merge PRs with field `@Autowired`).",
            relatedTopics: ["sb-di-1", "sb-circular-dependencies"]
          }
        },
        {
          id: "sb-stereotypes",
          question: "What is the difference between @Component, @Service, @Repository, and @Controller?",
          difficulty: "Easy",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`@Component` is the general stereotype annotation for any Spring-managed bean. `@Service`, `@Repository`, and `@Controller` are specialized versions of `@Component` that describe each layer — plus `@Repository` adds automatic database exception translation.",
            mentalModel: "Think of job titles in a company:\n• `@Component` = Employee (general badge).\n• `@Controller` = Front Desk Receptionist (handles HTTP requests).\n• `@Service` = Operations Manager (runs business rules).\n• `@Repository` = Records Archivist (talks to DB + translates SQL errors cleanly).",
            whatItIs: "**What Each Annotation Does:**\n• **`@Component`**: Base annotation detected by `@ComponentScan`. Use for helpers, mappers, or custom validators.\n• **`@Controller` / `@RestController`**: Marks the Web layer. Spring MVC scans these for `@GetMapping` / `@PostMapping` routes (`@RestController` = `@Controller` + `@ResponseBody`).\n• **`@Service`**: Marks the Business Logic layer. No extra Spring magic today, but clearly marks where transactions and business rules live (and great for AOP pointcuts).\n• **`@Repository`**: Marks the Data layer AND activates `PersistenceExceptionTranslationPostProcessor`, converting low-level vendor `SQLException`s into Spring's unified unchecked `DataAccessException`.",
            whyItExists: "• Keeps a clean layered architecture (Web -> Service -> Repository) and gives Spring AOP & Persistence clear hooks without mixing SQL errors into business code.",
            comparisonTable: {
              title: "Spring Stereotype Annotations Matrix",
              headers: ["Annotation", "Layer", "Special Spring Behavior", "Typical Example"],
              rows: [
                ["`@Component`", "Any / Utility", "Registered as a Spring bean", "JWT utility, PDF helper, Mapper"],
                ["`@Controller` / `@RestController`", "Web / API", "Mapped for HTTP routes + JSON serialization", "REST endpoints (`OrderController`)"],
                ["`@Service`", "Business Logic", "Semantic layer marker (AOP/Transactions target)", "`OrderService`, `BillingService`"],
                ["`@Repository`", "Persistence / DB", "Translates JDBC/Hibernate errors to `DataAccessException`", "Custom DAO (`UserDao`)"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// Under the hood, @Service and @Repository are simply meta-annotated with @Component:\n@RestController\npublic class OrderController {\n    private final OrderService service;\n    public OrderController(OrderService service) { this.service = service; }\n}\n\n@Service // Business rules layer\npublic class OrderService {\n    private final OrderDao dao;\n    public OrderService(OrderDao dao) { this.dao = dao; }\n}\n\n@Repository // Persistence layer + automatic SQL -> DataAccessException translation\npublic class OrderDao { /* JDBC / EntityManager logic */ }",
              explanation: "Note: Spring Data JPA interfaces extending `JpaRepository` already get exception translation automatically without needing `@Repository`."
            },
            tradeoffs: "• **Watch out**: Technically, putting `@Component` on a service works, but you lose architectural clarity, clean AOP pointcut targeting, and DB exception translation on custom DAOs.",
            followUpQuestions: [
              {
                "question": "Does a Spring Data JPA interface extending JpaRepository need @Repository?",
                "answer": "• No! `SimpleJpaRepository` (Spring's runtime implementation class) is already annotated with `@Repository`, so it automatically gets exception translation."
              },
              {
                "question": "What special runtime behavior does **`@Repository`** add beyond simple `@Component` bean scanning?",
                "answer": "`PersistenceExceptionTranslationPostProcessor` wraps `@Repository` beans cleanly to translate vendor-specific `SQLException` / JPA exceptions into Spring's clean unified `DataAccessException` hierarchy!"
              }
            ],
            usedInProduction: "• Standard across all enterprise Spring Boot apps\n• Tools like ArchUnit enforce that `@RestController` only calls `@Service`, and `@Service` only calls `@Repository`.",
            relatedTopics: ["sb-di-1", "sb-controller-vs-restcontroller", "sb-jpa-1"]
          }
        },
        {
          id: "sb-primary-qualifier",
          question: "How do @Primary and @Qualifier resolve NoUniqueBeanDefinitionException in Spring Boot?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "When two or more beans implement the same interface, Spring throws `NoUniqueBeanDefinitionException`. Put `@Primary` on the bean you want as the **default**, or put `@Qualifier(\"beanName\")` at the injection parameter to pick a **specific** bean.",
            mentalModel: "Think of office printers:\n• You have a Color Printer and a Receipt Printer implementing `Printer`.\n• **`@Primary`** sets the Color Printer as your computer's **default** when nobody specifies.\n• **`@Qualifier(\"receiptPrinter\")`** explicitly picks the Receipt Printer for a specific job (and always wins over `@Primary`).",
            whatItIs: "**Precedence & Resolution Rules:**\n1. **`@Qualifier(\"name\")` (Highest Priority)**: Explicitly selects an exact bean by name at the constructor/field.\n2. **`@Primary` (Default Fallback)**: Placed on one implementation class or `@Bean` method to break ties when no `@Qualifier` is provided.\n3. **Inject ALL as a List/Map**: Inject `List<PaymentGateway>` or `Map<String, PaymentGateway>` to implement the **Strategy Pattern** cleanly with zero `@Qualifier` needed!",
            whyItExists: "• Real apps regularly have multiple implementations of one interface — e.g., `StripeGateway` vs `PayPalGateway`, or `EmailSender` vs `SmsSender`.",
            comparisonTable: {
              title: "@Primary vs @Qualifier",
              headers: ["Dimension", "`@Primary`", "`@Qualifier`"],
              rows: [
                ["Where placed", "On the bean class or `@Bean` method", "At injection point (+ optional on bean)"],
                ["Behavior", "Acts as the default candidate", "Selects one exact implementation"],
                ["Who wins if both exist?", "Loses to `@Qualifier`", "Always wins (`@Qualifier` > `@Primary`)"],
                ["Best use case", "One main prod bean + fallback bean", "Multiple active strategies used together"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "public interface PaymentGateway { void charge(double amount); }\n\n@Service(\"stripe\")\n@Primary // Chosen automatically if caller does not specify @Qualifier\npublic class StripeGateway implements PaymentGateway {\n    public void charge(double amount) { /* ... */ }\n}\n\n@Service(\"paypal\")\npublic class PayPalGateway implements PaymentGateway {\n    public void charge(double amount) { /* ... */ }\n}\n\n@Service\npublic class CheckoutService {\n    private final PaymentGateway defaultGateway;\n    private final PaymentGateway paypalGateway;\n\n    public CheckoutService(\n            PaymentGateway defaultGateway,                     // Gets @Primary (Stripe)\n            @Qualifier(\"paypal\") PaymentGateway paypalGateway) { // Gets PayPal!\n        this.defaultGateway = defaultGateway;\n        this.paypalGateway = paypalGateway;\n    }\n}",
              explanation: "`defaultGateway` receives `StripeGateway` because of `@Primary`, while `@Qualifier(\"paypal\")` overrides it to inject `PayPalGateway`."
            },
            tradeoffs: "• **Magic string risk**: Typing `@Qualifier(\"paypal\")` uses a string — a typo or bean rename causes a startup crash (`NoSuchBeanDefinitionException`).\n• **Cleaner pattern**: For multiple active implementations (like Payment Providers), inject `Map<String, PaymentGateway>` so Spring injects every bean keyed by its bean name!",
            followUpQuestions: [
              {
                "question": "How can you make @Qualifier type-safe without magic strings?",
                "answer": "• Create a custom annotation meta-annotated with `@Qualifier` (e.g., `@PayPal`), and put `@PayPal` on both the implementation class and the constructor parameter."
              },
              {
                "question": "How do you inject ALL implementations matching one interface (`e.g. Map<String, PaymentStrategy>`) instead of choosing just ONE via `@Primary`?",
                "answer": "Declare `List<PaymentStrategy>` or `Map<String, PaymentStrategy>` in constructor parameters cleanly—Spring injects ALL matching beans automatically enabling pure Open/Closed strategy dispatch!"
              }
            ],
            usedInProduction: "• Payment routers and notification engines use `Map<String, NotificationSender>` or `@Qualifier` to dispatch messages across Email, SMS, and Push dynamically.",
            relatedTopics: ["sb-di-1", "sb-profiles-external-config"]
          }
        },
        {
          id: "sb-bean-scopes",
          question: "What are Spring Bean Scopes and how do you solve the prototype-in-singleton proxy problem?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Spring supports **Singleton** (default, 1 instance per app context), **Prototype** (new instance every time requested), plus web scopes **Request**, **Session**, and **Application**. Injecting a Prototype bean into a Singleton only happens **once at startup**; fix this by injecting `ObjectProvider<T>` (or `@Lookup` / scoped proxy) so you get a fresh instance on each call.",
            mentalModel: "Think of a shared coffee machine (`Singleton`) and disposable paper cups (`Prototype`):\n• If the factory glues one cup to the spout at startup (`normal constructor injection`), every customer shares the exact same dirty cup!\n• Instead, install a cup dispenser (`ObjectProvider<Cup>`) that calls `.getObject()` to drop a brand-new cup for every pour.",
            whatItIs: "**The 5 Main Spring Bean Scopes:**\n• **`singleton` (Default)**: One shared instance per `ApplicationContext`. Must be stateless/thread-safe!\n• **`prototype`**: A fresh instance is created every time the container hands it out (`getBean()`).\n• **`request`** *(Web only)*: One new instance per HTTP request.\n• **`session`** *(Web only)*: One instance per HTTP user session.\n• **`application`** *(Web only)*: Shared across the entire `ServletContext`.\n\n**Why Prototype-in-Singleton Breaks:**\n• Spring builds your `@Service` singleton **once** at startup and injects its constructor dependencies **once**.\n• Even though the injected dependency is marked `@Scope(\"prototype\")`, that singleton holds onto the very first instance forever — unless you fetch it lazily on every method call.",
            whyItExists: "• Most services should stay stateless singletons for performance, while stateful/non-thread-safe helper objects need fresh instances per execution or per HTTP request.",
            comparisonTable: {
              title: "Spring Bean Scopes Overview",
              headers: ["Scope", "How Many Instances?", "Lifecycle Managed?", "Typical Use Case"],
              rows: [
                ["`singleton` (default)", "1 per ApplicationContext", "Full (Init + `@PreDestroy`)", "Stateless `@Service`, `@Repository`, `@RestController`"],
                ["`prototype`", "New on every request", "Creation only (NO `@PreDestroy`!)", "Stateful builders/validators, non-thread-safe objects"],
                ["`request`", "1 per HTTP request", "Full (request start to end)", "Request correlation / per-request audit holder"],
                ["`session`", "1 per HTTP session", "Full (session lifecycle)", "Server-side shopping cart (rare in REST)"]
              ]
            },
            flowDiagram: {
              title: "Solving Prototype-in-Singleton with ObjectProvider<T>",
              subtitle: "How to get a fresh prototype bean inside a singleton service",
              steps: [
                { step: 1, title: "App Starts: Singleton Created", desc: "AuthService receives ObjectProvider<TokenBuilder> instead of direct bean", icon: "🏭" },
                { step: 2, title: "Request 1 Calls handleLogin()", desc: "AuthService calls provider.getObject()", icon: "📩" }
              ],
              branches: {
                condition: "How was Prototype Bean Injected?",
                options: [
                  {
                    label: "Direct Injection (BUG)",
                    badgeText: "❌ SAME STALE BEAN",
                    description: "Injected once at startup",
                    color: "red",
                    steps: [
                      { step: "3a", title: "Reuses Startup Instance Forever", desc: "Thread-safety bugs and stale state across users!", icon: "🐛" }
                    ]
                  },
                  {
                    label: "ObjectProvider<T> (FIX)",
                    badgeText: "✅ FRESH INSTANCE",
                    description: "Fetches from container per call",
                    color: "green",
                    steps: [
                      { step: "3b", title: "Creates Brand New Bean Each Call", desc: "Request 1 gets Bean A, Request 2 gets Bean B", icon: "✨" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "@Component\n@Scope(ConfigurableBeanFactory.SCOPE_PROTOTYPE)\npublic class RequestContextHelper {\n    private final UUID traceId = UUID.randomUUID();\n    public UUID getTraceId() { return traceId; }\n}\n\n@Service // Singleton!\npublic class PaymentService {\n    // ✅ Inject ObjectProvider instead of RequestContextHelper directly\n    private final ObjectProvider<RequestContextHelper> helperProvider;\n\n    public PaymentService(ObjectProvider<RequestContextHelper> helperProvider) {\n        this.helperProvider = helperProvider;\n    }\n\n    public void process() {\n        // Always returns a brand new prototype instance!\n        RequestContextHelper fresh = helperProvider.getObject();\n        System.out.println(\"Fresh Trace ID: \" + fresh.getTraceId());\n    }\n}",
              explanation: "`ObjectProvider<T>` (recommended over `@Lookup`) keeps your class easy to test without CGLIB method overrides and pulls a fresh prototype bean on every `.getObject()` call."
            },
            tradeoffs: "• **No `@PreDestroy` on Prototype**: Spring creates prototype beans and hands them off — it does **not** track or call `@PreDestroy` on them.\n• **Scoped Proxy alternative**: For `request` scope, you can use `@Scope(value = \"request\", proxyMode = ScopedProxyMode.TARGET_CLASS)` so Spring injects a dynamic proxy automatically.",
            followUpQuestions: [
              {
                question: "Is a Spring Singleton Bean thread-safe by default?",
                answer: "• **No!** Spring creates only one instance shared by hundreds of HTTP worker threads at the same time.\n• Keep singletons stateless (only `final` injected dependencies — no mutable instance variables)."
              },
              {
                question: "How is a Spring Singleton different from the GoF Singleton pattern?",
                answer: "• **GoF Singleton**: One instance per JVM `ClassLoader` (`static instance`).\n• **Spring Singleton**: One instance per `ApplicationContext` (per bean name) managed by the container."
              }
            ],
            usedInProduction: "• Used in multi-tenant APIs to isolate per-request tenant metadata or stateful document builders safely inside stateless singleton controllers.",
            relatedTopics: ["sb-di-1", "sb-bean-lifecycle", "sb-session-management-stateless"]
          }
        },
        {
          id: "sb-bean-lifecycle",
          question: "Can you detail the complete Spring Bean Lifecycle phases from instantiation to destruction?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Spring creates a bean in 4 broad stages: **1. Instantiate** (run constructor), **2. Populate** (inject dependencies), **3. Initialize** (Aware callbacks -> `BeanPostProcessor` before -> `@PostConstruct` / `InitializingBean` -> `BeanPostProcessor` after, where AOP proxies are wrapped), and **4. Destroy** (`@PreDestroy` / `DisposableBean` on shutdown).",
            mentalModel: "Think of assembling a car:\n1. Build frame (Constructor).\n2. Install engine & seats (Inject dependencies).\n3. Stamp VIN number (`BeanNameAware`).\n4. Safety check (`BeanPostProcessor` Before) -> Start ignition (`@PostConstruct`) -> Paint & add security alarm/proxy (`BeanPostProcessor` After).\n5. Scrap safely (`@PreDestroy` on shutdown).",
            whatItIs: "**Exact Step-by-Step Lifecycle Order:**\n1. **Instantiation**: Spring calls the bean constructor.\n2. **Populate Properties**: Injects dependencies via constructor/setter/fields.\n3. **`Aware` Interfaces**: Calls `BeanNameAware.setBeanName()` -> `ApplicationContextAware.setApplicationContext()`.\n4. **`BeanPostProcessor.postProcessBeforeInitialization()`**: Pre-init hook (e.g., processes `@PostConstruct`).\n5. **Initialization Callbacks**: Runs in order:\n   - `@PostConstruct` (Recommended! Standard Jakarta annotation)\n   - `InitializingBean.afterPropertiesSet()`\n   - Custom `@Bean(initMethod = \"...\")`\n6. **`BeanPostProcessor.postProcessAfterInitialization()`**: **Critical step!** `AbstractAutoProxyCreator` wraps your bean in an AOP proxy (`@Transactional`, `@Async`, `@Cacheable`).\n7. **Bean Ready**: Available in `ApplicationContext` for requests.\n8. **Destruction (App Shutdown)**: Runs `@PreDestroy` -> `DisposableBean.destroy()` -> custom `destroyMethod`.",
            whyItExists: "• Knowing when dependencies exist vs when AOP proxies exist saves you from null fields inside constructors or `@Transactional` failing inside `@PostConstruct`.",
            flowDiagram: {
              title: "Spring Bean Lifecycle (Birth to Shutdown)",
              subtitle: "Where dependency injection, @PostConstruct, and AOP proxies happen",
              phase1Label: "CREATION & INITIALIZATION PIPELINE",
              terminalTitle: "BEAN DESTROYED CLEANLY",
              terminalDesc: "@PreDestroy & DisposableBean executed during graceful shutdown",
              steps: [
                { step: 1, title: "1. Instantiate & Inject Deps", desc: "Constructor runs and dependencies are populated", icon: "🏗️" },
                { step: 2, title: "2. Aware Callbacks", desc: "BeanNameAware, ApplicationContextAware", icon: "🪪" },
                { step: 3, title: "3. BeforeInit (BeanPostProcessor)", desc: "Custom pre-processing hooks", icon: "🔍" },
                { step: 4, title: "4. @PostConstruct / afterPropertiesSet()", desc: "Custom bean initialization logic runs here", icon: "⚡" },
                { step: 5, title: "5. AfterInit (AOP Proxy Created!)", desc: "Wraps bean in CGLIB proxy for @Transactional / @Async", icon: "🛡️", highlight: true },
                { step: 6, title: "6. Bean Ready in Context", desc: "Serves live traffic until SIGTERM shutdown", icon: "✅" },
                { step: 7, title: "7. @PreDestroy / destroy()", desc: "Closes pools/connections on container shutdown", icon: "🧹" }
              ]
            },
            codeDemo: {
              language: "java",
              code: "@Component\npublic class CacheWarmer implements BeanNameAware, InitializingBean, DisposableBean {\n\n    @Override\n    public void setBeanName(String name) {\n        System.out.println(\"Step 2: BeanNameAware -> \" + name);\n    }\n\n    @PostConstruct // Step 4a (Preferred standard approach)\n    public void init() {\n        System.out.println(\"Step 4a: @PostConstruct (deps are injected!)\");\n    }\n\n    @Override // Step 4b\n    public void afterPropertiesSet() {\n        System.out.println(\"Step 4b: InitializingBean.afterPropertiesSet()\");\n    }\n\n    @PreDestroy // Step 7 (Shutdown cleanup)\n    public void cleanup() {\n        System.out.println(\"Step 7: @PreDestroy closing connections cleanly\");\n    }\n\n    @Override\n    public void destroy() {\n        System.out.println(\"Step 7b: DisposableBean.destroy()\");\n    }\n}",
              explanation: "In production code, use `@PostConstruct` and `@PreDestroy` instead of implementing Spring-specific `InitializingBean`/`DisposableBean` interfaces."
            },
            tradeoffs: "• **`@PostConstruct` Trap**: Do NOT call a `@Transactional` method on your bean from inside `@PostConstruct` — the AOP proxy is only wrapped **after** `@PostConstruct` completes (in Step 5).\n• **Best fix**: Use `@EventListener(ApplicationReadyEvent.class)` or `TransactionTemplate` for DB writes on startup.",
            followUpQuestions: [
              {
                "question": "What is the difference between BeanFactoryPostProcessor and BeanPostProcessor?",
                "answer": "• **`BeanFactoryPostProcessor`**: Runs **before any beans exist**. It modifies bean blueprints (`BeanDefinition`), such as replacing `${...}` placeholders from `application.yml`.\n• **`BeanPostProcessor`**: Runs **after bean objects are instantiated**, wrapping them in AOP proxies or inspecting fields."
              },
              {
                "question": "Where in the Spring Bean Lifecycle does AOP Proxying (`@Transactional`, `@Async`, `@Cacheable`) wrap your bean?",
                "answer": "Inside `BeanPostProcessor.postProcessAfterInitialization()`—*strictly AFTER* dependency injection (`@Autowired`) and `@PostConstruct`, wrapping your live bean inside a JDK/CGLIB dynamic proxy!"
              }
            ],
            usedInProduction: "• Custom `BeanPostProcessor` beans are built by platform teams to automatically wrap metrics, custom decryption, or proxy tracing around company beans.",
            relatedTopics: ["sb-beanfactory-vs-appcontext", "sb-aop-internals", "sb-bean-scopes"]
          }
        },
        {
          id: "sb-circular-dependencies",
          question: "What causes circular dependencies in Spring Boot and how do you resolve them in Spring Boot 2.6+ / 3.x?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "A circular dependency occurs when Bean A depends on Bean B, and Bean B depends back on Bean A (either directly or in a loop `A -> B -> C -> A`). Starting in Spring Boot 2.6+, cycles fail fast at startup (`BeanCurrentlyInCreationException`). Fix them by refactoring shared logic into a third class, using Events, or using `@Lazy` as a quick patch.",
            mentalModel: "Think of two builders who refuse to move:\n• Builder A: I cannot start until Builder B gives me bricks.\n• Builder B: I cannot make bricks until Builder A builds the wall.\n• Solution: Break the loop — have a third helper supply both, or communicate asynchronously via a message board (Events).",
            whatItIs: "**Why Boot 2.6+ Blocked Circular References:**\n• Before Boot 2.6, Spring hid setter/field cycles using a complex 3-level cache (`singletonFactories`) holding half-initialized beans.\n• From Boot 2.6+, `spring.main.allow-circular-references` defaults to `false` to enforce clean, non-tangled architecture.\n\n**3 Ways to Fix (Best to Quickest):**\n1. **Refactor into a 3rd Service (Best Practice)**: Extract the shared method into a new helper class (e.g., `OrderPaymentCoordinator`) so `A -> C` and `B -> C`.\n2. **Decouple via Spring Events (Best for Side-Effects)**: Instead of calling `orderService` back, `paymentService` publishes `PaymentCompletedEvent`, and `orderService` listens with `@EventListener`.\n3. **`@Lazy` on One Constructor Param (Quick Patch)**: Tells Spring to inject a lightweight proxy instead of building the full bean immediately.",
            whyItExists: "• Circular dependencies create tight coupling, unpredictable initialization order bugs, and make unit testing painful.",
            flowDiagram: {
              title: "Breaking a Circular Dependency Cleanly",
              subtitle: "Why OrderService <-> PaymentService fails and how to break the loop",
              steps: [
                { step: 1, title: "Spring Starts Creating OrderService", desc: "Sees constructor needs PaymentService", icon: "📦" },
                { step: 2, title: "Tries Creating PaymentService", desc: "Sees constructor ALSO needs OrderService!", icon: "🔁" }
              ],
              branches: {
                condition: "How do you break the cycle?",
                options: [
                  {
                    label: "Keep Direct Cycle",
                    badgeText: "❌ APP CRASHES AT BOOT",
                    description: "Boot 2.6+ default blocks cycles",
                    color: "red",
                    steps: [
                      { step: "3a", title: "BeanCurrentlyInCreationException", desc: "Startup aborts immediately with dependency diagram", icon: "💥" }
                    ]
                  },
                  {
                    label: "Events or 3rd Service (FIX)",
                    badgeText: "✅ CLEAN DECOUPLED GRAPH",
                    description: "Directed Acyclic Graph (DAG)",
                    color: "green",
                    steps: [
                      { step: "3b", title: "Publish Event / Use Helper Bean", desc: "Both OrderService & PaymentService boot cleanly", icon: "🌱" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "// ✅ SOLUTION 1 (Best): Decouple with ApplicationEventPublisher\n@Service\npublic class PaymentService {\n    private final ApplicationEventPublisher publisher;\n    public PaymentService(ApplicationEventPublisher publisher) { this.publisher = publisher; }\n\n    public void pay(UUID orderId) {\n        // ... charge card ...\n        publisher.publishEvent(new PaymentSucceededEvent(orderId));\n    }\n}\n\n@Service\npublic class OrderService {\n    @EventListener // No direct reference needed inside PaymentService!\n    public void onPaymentSucceeded(PaymentSucceededEvent event) {\n        // Mark order paid\n    }\n}\n\n// ✅ SOLUTION 2 (Quick workaround): Inject a lazy proxy on one side\n// public OrderService(@Lazy PaymentService paymentService) { ... }",
              explanation: "Events eliminate the back-reference completely. Use `@Lazy` only as a temporary bridge while planning a proper refactor."
            },
            tradeoffs: "• **Watch out**: Never set `spring.main.allow-circular-references=true` in production unless upgrading a giant legacy app temporarily — it only hides tangled dependencies.\n• **With `@Lazy`**: If `PaymentService` has a config bug, you won't notice until the first runtime call hits the proxy.",
            followUpQuestions: [
              {
                "question": "How does @Lazy break a circular dependency under the hood?",
                "answer": "• Spring creates a CGLIB proxy shell for `@Lazy PaymentService` without actually instantiating `PaymentService` yet.\n• `OrderService` finishes constructing, then `PaymentService` constructs later (or on first method call)."
              },
              {
                "question": "Why didn't Spring Boot's internal 3-level cache fix Circular Dependencies cleanly when using Constructor Injection?",
                "answer": "Because constructors execute BEFORE an object exists in heap (`Step 1 instantiation`), neither Object A nor B can finish allocating a reference to pass to the other cleanly (`breaking the 3-level singleton cache cleanly`)—requiring architectural extraction or `@Lazy`!"
              }
            ],
            usedInProduction: "• Modern Spring Boot 3 teams enforce acyclic package dependencies with ArchUnit in CI builds so circular dependencies never reach production.",
            relatedTopics: ["sb-di-1", "sb-spring-events-applicationlistener", "sb-scn-2"]
          }
        },
        {
          id: "sb-aop-internals",
          question: "How does Spring AOP work internally? Explain @Aspect, Advice types, and JDK Dynamic Proxy vs CGLIB.",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Spring AOP (Aspect-Oriented Programming) separates cross-cutting logic (like logging, `@Transactional`, `@Cacheable`, `@PreAuthorize`) from business code by wrapping your bean in a **dynamic proxy** at startup. In Spring Boot 2+/3+, **CGLIB subclass proxies** are used by default instead of JDK interface proxies.",
            mentalModel: "Think of airport security wrapping a celebrity:\n• Your `@Service` is the celebrity.\n• Spring AOP puts a personal assistant (**Proxy**) in front of the door.\n• Every outside caller talks to the assistant first (`@Before` -> logs request, starts transaction), then passes inside to the real celebrity, then the assistant finishes up (`@AfterReturning`).",
            whatItIs: "**Core AOP Building Blocks:**\n• **Aspect (`@Aspect`)**: A class bundling cross-cutting logic (e.g., `ExecutionTimeLogger`).\n• **Pointcut (`@Pointcut`)**: Expression deciding **where** to apply (e.g., `execution(* com.app.service.*.*(..))`).\n• **Advice**: **When** your code runs relative to the target method:\n  - `@Before`: Runs right before the method.\n  - `@AfterReturning`: Runs only if the method succeeded.\n  - `@AfterThrowing`: Runs only if the method threw an exception.\n  - `@After`: Always runs (like `finally`).\n  - `@Around`: Wraps the entire call (`ProceedingJoinPoint.proceed()`) — most powerful (used for timing, caching, retries).\n\n**JDK Dynamic Proxy vs CGLIB:**\n• **JDK Dynamic Proxy**: Creates an interface wrapper at runtime (`Proxy.newProxyInstance`). Requires the bean to implement an interface.\n• **CGLIB Proxy (Spring Boot Default)**: Generates a runtime **subclass** extending your bean class. Works even without interfaces — so `final` classes or `final`/`private` methods cannot be proxied!",
            whyItExists: "• Keeps logging, metrics, security checks, and transactions out of every business method so services stay clean and focused.",
            comparisonTable: {
              title: "JDK Dynamic Proxy vs CGLIB Proxy",
              headers: ["Feature", "JDK Dynamic Proxy", "CGLIB Proxy (Boot Default)"],
              rows: [
                ["How it works", "Implements target's **interfaces**", "Creates a **subclass** of target class"],
                ["Interface required?", "✅ Yes (must have interface)", "❌ No (works on plain classes)"],
                ["`final` class / `final` method", "Works if behind interface", "❌ Fails / silently skips `final` methods"],
                ["Spring Boot Default", "Only if `spring.aop.proxy-target-class=false`", "✅ Yes (`true` by default in Boot 2/3)"]
              ]
            },
            flowDiagram: {
              title: "How Spring AOP Intercepts a Method Call",
              subtitle: "@Around / @Transactional / @Cacheable proxy pipeline",
              steps: [
                { step: 1, title: "Caller Invokes orderService.placeOrder()", desc: "Caller actually holds a reference to the AOP Proxy", icon: "📞" },
                { step: 2, title: "Proxy Runs Advice (@Before / @Around Start)", desc: "Starts timer, opens DB transaction, or checks @PreAuthorize", icon: "🛡️", highlight: true },
                { step: 3, title: "Target Method Executes (joinPoint.proceed())", desc: "Runs your real OrderService.placeOrder() business logic", icon: "⚙️" },
                { step: 4, title: "Proxy Runs Post-Advice (@AfterReturning / @AfterThrowing)", desc: "Commits/rollbacks DB transaction and logs execution time", icon: "✅" }
              ]
            },
            codeDemo: {
              language: "java",
              code: "@Aspect\n@Component\npublic class PerformanceAspect {\n\n    private static final Logger log = LoggerFactory.getLogger(PerformanceAspect.class);\n\n    // Logs duration for any method inside @Service classes\n    @Around(\"within(@org.springframework.stereotype.Service *)\")\n    public Object logExecutionTime(ProceedingJoinPoint joinPoint) throws Throwable {\n        long start = System.currentTimeMillis();\n        try {\n            return joinPoint.proceed(); // Executes real target method!\n        } finally {\n            long elapsed = System.currentTimeMillis() - start;\n            log.info(\"{} took {} ms\", joinPoint.getSignature().toShortString(), elapsed);\n        }\n    }\n}",
              explanation: "Add `spring-boot-starter-aop` to `pom.xml` — Spring Boot auto-enables `@EnableAspectJAutoProxy` using CGLIB proxies."
            },
            tradeoffs: "• **Self-Invocation Pitfall**: Calling `this.myAnnotatedMethod()` inside the same class **bypasses the proxy** — `@Transactional`, `@Async`, `@Cacheable`, and custom `@Aspect` advice will NOT run.\n• **Never mark Spring beans or proxied methods `final` or `private`**: CGLIB cannot override `final` or `private` methods in a subclass.",
            followUpQuestions: [
              {
                question: "Why does @Transactional work on a class with NO interface in Spring Boot?",
                answer: "• Because Spring Boot enables `spring.aop.proxy-target-class=true` by default, which tells Spring AOP to use **CGLIB subclass proxies** instead of requiring Java interfaces."
              },
              {
                question: "How is Spring AOP different from full AspectJ?",
                answer: "• **Spring AOP**: Runtime proxy-based; only intercepts public Spring bean methods; simple setup.\n• **AspectJ**: Bytecode weaving (compile-time or load-time); can intercept private methods, constructors, and non-Spring objects, including self-invocation."
              }
            ],
            usedInProduction: "• Powers Spring Boot's `@Transactional`, `@Async`, `@Cacheable`, `@Retryable`, `@PreAuthorize`, and `@Timed` Micrometer metrics in almost every microservice.",
            relatedTopics: ["sb-bean-lifecycle", "sb-transactional-self-invocation", "sb-caching-redis"]
          }
        }
      ]
    },
    {
      id: "configuration-properties",
      title: "Properties, Caching & Scheduling",
      questions: [
        {
          id: "sb-value-vs-configprops",
          question: "What is the difference between @Value and @ConfigurationProperties?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`@Value` injects one property at a time and supports SpEL math/expressions (`#{...}`), with no built-in validation or relaxed binding. `@ConfigurationProperties` binds an entire group of settings into a clean Java Record/POJO with relaxed binding and startup validation (`@Validated`).",
            mentalModel: "Think of packing groceries:\n• **`@Value`** is putting sticky notes on loose apples one by one.\n• **`@ConfigurationProperties`** is an organized shipping box with labeled compartments and a checklist seal (`@Validated`) at the door.",
            whatItIs: "**When to use `@ConfigurationProperties` (Best Practice for Configs):**\n• Groups related keys under a prefix (e.g. `app.payment.*`).\n• **Relaxed binding**: Matches `gateway-url`, `gatewayUrl`, `gateway_url`, and `APP_PAYMENT_GATEWAY_URL` automatically.\n• **Startup validation**: Add `@Validated` + `@NotBlank` / `@Min` so the app refuses to boot if a key is missing.\n• **Immutable Java 17 Records**: Works out of the box with `@ConfigurationProperties`!\n\n**When `@Value` still wins:**\n• Injecting a single quick setting or default (`@Value(\"${app.timeout:5000}\")`).\n• Evaluating **SpEL expressions** (`#{...}`), which `@ConfigurationProperties` does not support.",
            whyItExists: "• Scattering 40 `@Value` annotations across 15 services makes config refactoring error-prone and delays broken property errors until runtime.",
            comparisonTable: {
              title: "@Value vs @ConfigurationProperties",
              headers: ["Feature", "`@Value(\"${...}\")`", "`@ConfigurationProperties(prefix = \"...\")`"],
              rows: [
                ["Target", "Single field or parameter", "Whole POJO or Java 17 Record"],
                ["Relaxed Binding", "❌ Must match exact key name", "✅ Supports kebab, camel, snake, ENV vars"],
                ["Validation (`@NotBlank`, `@Min`)", "❌ Not supported", "✅ Supported with `@Validated`"],
                ["SpEL (`#{...}`)", "✅ Supported", "❌ Not supported"],
                ["Nested Lists / Maps", "Awkward & fragile", "✅ Clean native support"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "// ✅ Modern Best Practice: Immutable Record + Validation\n@ConfigurationProperties(prefix = \"app.payment\")\n@Validated\npublic record PaymentProperties(\n    @NotBlank String gatewayUrl,\n    @Min(100) @Max(10000) int timeoutMs,\n    Retry retry\n) {\n    public record Retry(int maxAttempts, Duration backoff) {}\n}\n\n// Enable in main app or config class:\n// @ConfigurationPropertiesScan  (or @EnableConfigurationProperties(PaymentProperties.class))\n\n// Matches application.yml:\n// app.payment.gateway-url=https://api.stripe.com\n// app.payment.timeout-ms=3000",
              explanation: "Add `@ConfigurationPropertiesScan` on your main class so Spring Boot automatically finds all `@ConfigurationProperties` Records and validates them at startup."
            },
            tradeoffs: "• **Watch out**: Using `@Value` without a default (`${my.key}`) crashes startup if the key is missing (`IllegalArgumentException: Could not resolve placeholder`). Always provide defaults like `${my.key:default}` when using `@Value`.",
            followUpQuestions: [
              {
                "question": "What is Relaxed Binding in Spring Boot?",
                "answer": "• Spring Boot maps `app.payment.max-retries` (YAML kebab-case), `app.payment.maxRetries` (camelCase), and `APP_PAYMENT_MAX_RETRIES` (OS env var) to the exact same Java field `maxRetries`."
              },
              {
                "question": "Why validate `@ConfigurationProperties` using `@Validated` + JSR-380 (`@NotBlank`, `@Min`)?",
                "answer": "Annotating `@ConfigurationProperties` with `@Validated` triggers startup **fail-fast boot validation**—catching missing API keys or negative timeouts at deploy time before customer traffic hits missing env vars!"
              }
            ],
            usedInProduction: "• Production microservices put all database, Kafka, third-party URLs, and timeouts into typed `@ConfigurationProperties` records with `@Validated` so broken deploys fail immediately.",
            relatedTopics: ["sb-profiles-external-config", "sb-yaml-vs-properties", "sb-bean-validation"]
          }
        },
        {
          id: "sb-profiles-external-config",
          question: "How do Spring Profiles work and what is the exact configuration property loading precedence?",
          difficulty: "Advanced",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Spring Profiles let you keep different settings and beans per environment (`dev`, `stage`, `prod`). Spring Boot loads config in a strict priority order where **Command-Line Arguments** and **OS Environment Variables** override values inside `application.yml` inside the JAR.",
            mentalModel: "Think of dressing for winter:\n• Base layer (`application.yml` in JAR) goes on first.\n• Environment jacket (`application-prod.yml`) overrides the base.\n• Raincoat on top (Env Vars & `--cli` args) wins over everything underneath.",
            whatItIs: "**1. Using Profiles Cleanly:**\n• Activate via `--spring.profiles.active=prod` or OS env var `SPRING_PROFILES_ACTIVE=prod`.\n• Load environment files automatically: `application-dev.yml`, `application-prod.yml`.\n• Toggle beans conditionally: `@Profile(\"prod\")` or `@Profile(\"!test\")`.\n\n**2. Precedence Order (Highest Priority Wins):**\n1. **Command-line arguments** (`--server.port=9090`)\n2. **Java System Properties** (`-Dserver.port=9090`)\n3. **OS Environment Variables** (`SERVER_PORT=9090`)\n4. **External config files outside the JAR** (`./config/application-prod.yml`)\n5. **Profile-specific file inside JAR** (`application-prod.yml`)\n6. **Default file inside JAR** (`application.yml`).",
            whyItExists: "• Allows building **one Docker image** and deploying that exact same JAR across Local Dev, QA, Staging, and Production without rebuilding.",
            flowDiagram: {
              title: "Configuration Override Precedence (Highest Wins)",
              subtitle: "How Spring Boot resolves conflicting property keys across sources",
              phase1Label: "LOWEST PRIORITY TO HIGHEST OVERRIDE",
              steps: [
                { step: 1, title: "Default application.yml (Inside JAR)", desc: "Base defaults shipped with the app", icon: "📦" },
                { step: 2, title: "Profile File: application-prod.yml", desc: "Overrides base defaults for active profile", icon: "🏷️" },
                { step: 3, title: "External File (./config/application.yml)", desc: "Overrides JAR files (e.g. Kubernetes ConfigMap volume)", icon: "📂" },
                { step: 4, title: "OS Environment Variables (SERVER_PORT)", desc: "Overrides all yml/properties files", icon: "☁️" },
                { step: 5, title: "Command-Line Args (--server.port=9090)", desc: "Highest precedence — wins over everything!", icon: "🏆", highlight: true }
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# application.yml (Multi-profile YAML in one file, separated by ---)\nserver:\n  port: 8080\n---\nspring:\n  config:\n    activate:\n      on-profile: prod\n  jpa:\n    show-sql: false\n\n// Java: Load bean only for specific profile\n// @Service\n// @Profile(\"prod\")\n// public class SesEmailSender implements EmailSender { ... }",
              explanation: "In Spring Boot 2.4+, use `spring.config.activate.on-profile` inside multi-document YAML (instead of the old `spring.profiles` key)."
            },
            tradeoffs: "• **Boot 2.4+ breaking change**: `spring.profiles.active` can no longer appear *inside* a profile-specific document (`application-prod.yml`).\n• **Tip**: Use **Profile Groups** (`spring.profiles.group.prod=proddb,prodmetrics`) to bundle multiple sub-profiles cleanly.",
            followUpQuestions: [
              {
                "question": "How do OS environment variables map to nested properties like spring.datasource.url?",
                "answer": "• Replace dots (`.`) and hyphens (`-`) with underscores (`_`) and convert to UPPERCASE:\n• `spring.datasource.url` -> `SPRING_DATASOURCE_URL`."
              },
              {
                "question": "What subtle precedence rule surprises teams when overriding properties with OS Environment Variables in Kubernetes?",
                "answer": "OS Env Vars (`SPRING_DATASOURCE_URL` overriding `spring.datasource.url`) outrank bundled `application-prod.yml` files! Use Spring Boot 2.4+ **Config Data (`spring.config.import`)** cleanly alongside K8s ConfigMaps/Secrets."
              }
            ],
            usedInProduction: "• Standard Kubernetes workflow: same Docker image promotes Dev -> QA -> Prod while ConfigMaps/Secrets inject environment variables at runtime.",
            relatedTopics: ["sb-value-vs-configprops", "sb-yaml-vs-properties", "sb-secrets-management-vault"]
          }
        },
        {
          id: "sb-yaml-vs-properties",
          question: "What are the key differences between application.properties and application.yml in Spring Boot?",
          difficulty: "Easy",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "`application.yml` uses clean, indented hierarchy and supports multiple profiles in one file (`---`), while `application.properties` uses flat `key=value` lines and takes **higher priority** if both files exist in the same folder.",
            mentalModel: "Think of folders vs flat filenames:\n• **`.properties`** repeats the full folder path on every single line.\n• **`.yml`** groups settings neatly into folders so you only type each prefix once.",
            whatItIs: "**Key Differences to Remember:**\n• **Readability**: YAML avoids repeating `spring.datasource.hikari.*` on 10 lines.\n• **Lists**: YAML uses clean `- item` bullets instead of `servers[0]=...`, `servers[1]=...`.\n• **Precedence**: If both `application.properties` and `application.yml` exist together, `.properties` **wins** on conflicting keys.\n• **Limitation of YAML**: `@PropertySource(\"classpath:custom.yml\")` does NOT load YAML by default — it only loads `.properties` unless you add a custom `YamlPropertySourceFactory`.",
            whyItExists: "• Microservices have deeply nested gateway routes, Kafka configs, and security rules that become hard to read in flat `.properties` files.",
            comparisonTable: {
              title: "application.properties vs application.yml",
              headers: ["Aspect", "`application.properties`", "`application.yml`"],
              rows: [
                ["Structure", "Flat `key=value` lines", "Hierarchical 2-space indentation"],
                ["Lists", "Indexed brackets (`items[0]=a`)", "Clean bullet lines (`- a`)"],
                ["Multi-Profile in 1 File", "❌ Needs separate files", "✅ Supported with `---` divider"],
                ["Precedence (Same Folder)", "✅ Wins over YAML", "Lower than `.properties`"],
                ["`@PropertySource` Support", "✅ Native", "❌ Needs custom `PropertySourceFactory`"]
              ]
            },
            codeDemo: {
              language: "yaml",
              code: "# application.yml — clean nesting & native lists\nspring:\n  datasource:\n    url: jdbc:postgresql://localhost:5432/orders\n    hikari:\n      maximum-pool-size: 20\n  kafka:\n    bootstrap-servers:\n      - 10.0.0.1:9092\n      - 10.0.0.2:9092\n\n# Note: NEVER use Tab characters for indentation in YAML — use Spaces only!",
              explanation: "Most modern Spring Boot teams prefer `application.yml` for readability; avoid mixing both files in the same folder."
            },
            tradeoffs: "• **YAML trap**: One misplaced space or accidental Tab breaks YAML parsing and stops app startup (`YAMLException`).\n• **Safe tip**: Never keep both `application.properties` and `application.yml` in `src/main/resources` at the same time — pick one standard.",
            followUpQuestions: [
              {
                "question": "How can you load a custom YAML file using @PropertySource?",
                "answer": "• Implement `PropertySourceFactory` using Spring's `YamlPropertiesFactoryBean`, then specify `@PropertySource(value = \"classpath:custom.yml\", factory = YamlPropertySourceFactory.class)`.\n• Even easier in Boot 2.4+: just use `spring.config.import=classpath:custom.yml` in `application.yml`!"
              },
              {
                "question": "What classic silent YAML pitfall breaks boolean/numeric values (`country: NO` -> `false`!) in `application.yml`?",
                "answer": "YAML 1.1 treats bare `NO`, `OFF`, `ON`, and unquoted ports/octals weirdly (`Norway code NO parses as boolean false!`) unless safely quoted (`\"NO\"`)—one reason strict teams prefer explicit `.properties`!"
              }
            ],
            usedInProduction: "• Over 80% of Spring Boot microservice repositories standardize on `application.yml` for cleaner Git diffs.",
            relatedTopics: ["sb-profiles-external-config", "sb-value-vs-configprops"]
          }
        },
        {
          id: "sb-commandline-runner",
          question: "What is the difference between CommandLineRunner, ApplicationRunner, and @EventListener(ApplicationReadyEvent)?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "All three execute code right at startup after beans are wired. `CommandLineRunner` gives raw `String[] args`, `ApplicationRunner` gives parsed `--key=value` `ApplicationArguments`, and `ApplicationReadyEvent` fires **last** after all runners finish and the app is serving HTTP traffic.",
            mentalModel: "Think of a plane flight:\n• **Runners (`CommandLineRunner` / `ApplicationRunner`)** are taxiing on the runway just before the plane is cleared.\n• **`ApplicationReadyEvent`** is the green light once the plane is airborne and serving passengers.",
            whatItIs: "**Exact Execution Timing & Purpose:**\n1. **`CommandLineRunner`**: Runs right before `SpringApplication.run()` finishes. Receives raw `String[] args`.\n2. **`ApplicationRunner`**: Runs at the exact same stage, but gives you parsed `ApplicationArguments` (`args.containsOption(\"seed\")`).\n3. **`@EventListener(ApplicationReadyEvent.class)`**: Runs **after** all runners succeed and the embedded Tomcat server is open for requests.\n• Use `@Order(1)`, `@Order(2)` when you have multiple runners that must execute in sequence.",
            whyItExists: "• Running setup code in a bean constructor is unsafe (other beans may not be ready). Runners guarantee the entire container is fully initialized first.",
            comparisonTable: {
              title: "Startup Hooks Comparison",
              headers: ["Mechanism", "Exact Timing", "Arguments Given", "Best Use Case"],
              rows: [
                ["`CommandLineRunner`", "Before `run()` finishes", "Raw `String[] args`", "Simple scripts / CLI tools"],
                ["`ApplicationRunner`", "Before `run()` finishes", "Parsed `ApplicationArguments`", "Reading CLI flags like `--seed=true`"],
                ["`ApplicationReadyEvent`", "After runners + Tomcat open", "Spring Event object", "Warming caches async, alerting ops"]
              ]
            },
            codeDemo: {
              language: "java",
              code: "@Component\n@Order(1)\npublic class SeedRunner implements ApplicationRunner {\n    @Override\n    public void run(ApplicationArguments args) {\n        if (args.containsOption(\"seed\")) {\n            System.out.println(\"Seeding initial dev data...\");\n        }\n    }\n}\n\n@Component\npublic class ReadyListener {\n    @Async\n    @EventListener(ApplicationReadyEvent.class)\n    public void onAppReady() {\n        System.out.println(\"App is live! Warming secondary caches in background...\");\n    }\n}",
              explanation: "Keep blocking code out of `CommandLineRunner` — heavy background warm-ups belong inside an `@Async` `ApplicationReadyEvent` listener."
            },
            tradeoffs: "• **Startup crash risk**: Any uncaught exception inside a `CommandLineRunner` or `ApplicationRunner` **aborts startup and shuts down the app**.\n• **Kubernetes timeout risk**: Doing a 90-second cache warm-up inside a Runner blocks the app from marking itself Ready, causing Kubernetes to kill the pod.",
            followUpQuestions: [
              {
                "question": "Why choose ApplicationRunner over CommandLineRunner?",
                "answer": "• `ApplicationRunner` parses `--flag=value` options cleanly out of the box, whereas `CommandLineRunner` forces you to split `String[]` manually."
              },
              {
                "question": "Why prefer `@EventListener(ApplicationReadyEvent.class)` for warmup tasks over constructors or `@PostConstruct`?",
                "answer": "`@PostConstruct` runs mid-context-refresh *before* Tomcat ports bind and proxies finish registering cleanly—`@ApplicationReadyEvent` fires ONLY after the entire server is healthy and live!"
              }
            ],
            usedInProduction: "• Used to seed lookup tables in staging/dev and trigger non-blocking cache warm-ups once Kubernetes pods start.",
            relatedTopics: ["sb-boot-run-flow", "sb-bean-lifecycle", "sb-scn-1"]
          }
        },
        {
          id: "sb-lazy-initialization",
          question: "What is Lazy Initialization in Spring Boot and what are its performance trade-offs?",
          difficulty: "Intermediate",
          frequency: 4,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Lazy initialization (`spring.main.lazy-initialization=true`) tells Spring NOT to create beans at startup, waiting until a bean is first needed. It dramatically speeds up local startup times, at the cost of slower first HTTP requests and hiding startup bugs until runtime.",
            mentalModel: "Think of a buffet vs cook-to-order:\n• **Eager (Default)**: Cooks all 50 dishes before opening the doors (slower startup, zero wait for the first customer).\n• **Lazy**: Starts cooking only when a customer orders a dish (instant opening, slower first order).",
            whatItIs: "**How Lazy Initialization Works:**\n• Normally, Spring creates all singleton beans eagerly during startup.\n• Setting `spring.main.lazy-initialization=true` marks every bean as `@Lazy` by default.\n• You can also put `@Lazy` on a single heavy bean, or `@Lazy(false)` to keep critical beans eager even when global lazy init is on.\n\n**Concrete Production Trap Example:**\nEnabling `spring.main.lazy-initialization=true` cuts startup from 14s -> 5s, yet skips validating JDBC connection syntax, missing `@Value` env vars, and invalid JPA queries until the first real user HTTP request triggers lazy bean creation (`causing sudden latency spikes & surprise 500 errors at runtime!` — keep `false` in production!).",
            whyItExists: "• Large Spring apps with 1,500+ beans can take 30–90 seconds to boot locally — lazy init cuts local dev startup and slice test runs dramatically.",
            codeDemo: {
              language: "yaml",
              code: "# application-dev.yml (Great for local development only!)\nspring:\n  main:\n    lazy-initialization: true\n\n# In Java: Mark one heavy bean lazy, OR force a critical bean to stay eager:\n# @Service @Lazy public class HeavyPdfReportService { ... }\n# @Component @Lazy(false) public class CriticalStartupCheck { ... }",
              explanation: "Enable `lazy-initialization` inside `application-dev.yml` for fast local reloads, while leaving it `false` (default) in `prod`."
            },
            tradeoffs: "• **Delayed Failures**: Missing env vars, DB connection typos, or bean errors stay hidden until a live user hits that endpoint.\n• **First-Request Latency**: The very first HTTP request pays the cold-start price of creating the entire dependency chain.\n• **Production rule**: Keep lazy init **OFF (`false`)** in production so broken pods fail immediately before receiving traffic.",
            followUpQuestions: [
              {
                "question": "How do you achieve fast startup in production WITHOUT sacrificing fail-fast safety?",
                "answer": "• Keep eager initialization ON and use **AppCDS** (Application Class Data Sharing) or **GraalVM Native Image / Project CRaC**."
              },
              {
                "question": "Can you mark ONLY one heavy bean `@Lazy` cleanly without risking runtime surprises globally?",
                "answer": "Yes! Annotate targeted expensive non-critical startup beans with local `@Lazy` cleanly (`breaking circular references or optional dev tools`) while keeping `spring.main.lazy-initialization=false` globally in prod."
              }
            ],
            usedInProduction: "• Teams enable `spring.main.lazy-initialization=true` in local dev profiles and unit/test suites to cut boot time by 50–70%.",
            relatedTopics: ["sb-beanfactory-vs-appcontext", "sb-startup-optimization-cds", "sb-scn-1"]
          }
        },
        {
          id: "sb-caching-redis",
          question: "How does Spring Caching (@EnableCaching, @Cacheable, @CachePut, @CacheEvict) work with Redis?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Add `@EnableCaching` and `spring-boot-starter-data-redis`. `@Cacheable` returns cached data if found (or runs the method and saves the result). `@CachePut` always runs the method and updates the cache. `@CacheEvict` deletes stale cache entries after updates or deletes.",
            mentalModel: "Think of checking your phone contacts vs calling directory assistance:\n• **`@Cacheable`**: Check your phone contacts first — if found, instant answer! If not, ask directory assistance and save it.\n• **`@CachePut`**: Friend changed numbers — save the updated number directly into contacts.\n• **`@CacheEvict`**: Friend deleted their account — remove them from contacts.",
            whatItIs: "**The 4 Key Caching Annotations (Powered by Spring AOP):**\n• **`@EnableCaching`**: Turns on cache proxy interception (place on main class or config).\n**`@Cacheable(value = \"users\", key = \"#id\")`:**\n• Checks Redis first\n• Only runs method on cache miss.\n• **`@CachePut(value = \"users\", key = \"#user.id\")`**: Always runs method AND overwrites the cache (great for updates!).\n• **`@CacheEvict(value = \"users\", key = \"#id\")`**: Removes entry from cache (use `allEntries = true` to wipe the whole region).\n• **Important**: Set a **TTL (Time-To-Live)** on Redis caches (`entryTtl(Duration.ofMinutes(15))`) and use `sync = true` to avoid **Cache Stampede** (100 threads hitting DB simultaneously on miss).",
            whyItExists: "• Reading hot data (product pages, user profiles, config) from Redis takes **< 2ms** instead of **50ms+ SQL queries**, reducing database load by 80–90%.",
            comparisonTable: {
              title: "Spring Cache Annotations Comparison",
              headers: ["Annotation", "Runs Method on Hit?", "Updates / Deletes Cache?", "Typical Method"],
              rows: [
                ["`@Cacheable`", "❌ No (returns cache)", "Stores on miss", "`getUserById(id)`"],
                ["`@CachePut`", "✅ Always executes", "Overwrites cache", "`updateUser(user)`"],
                ["`@CacheEvict`", "✅ Always executes", "Deletes key(s)", "`deleteUser(id)`"]
              ]
            },
            flowDiagram: {
              title: "@Cacheable Read-Through Flow with Redis",
              subtitle: "What happens inside the Spring Cache AOP Proxy",
              steps: [
                { step: 1, title: "Caller Invokes userService.getUser(42)", desc: "Intercepted by Spring Cache AOP Proxy", icon: "📞" },
                { step: 2, title: "Query Redis: GET users::42", desc: "Checks distributed Redis cache first", icon: "⚡" }
              ],
              branches: {
                condition: "Is Key Found in Redis Cache?",
                options: [
                  {
                    label: "Cache HIT (~1ms)",
                    badgeText: "✓ FAST RETURN",
                    description: "Skips Java method & database completely",
                    color: "green",
                    steps: [
                      { step: "3a", title: "Return Cached User JSON", desc: "Zero database load!", icon: "🚀" }
                    ]
                  },
                  {
                    label: "Cache MISS",
                    badgeText: "⚡ QUERY DB & POPULATE",
                    description: "Runs real method and stores result",
                    color: "amber",
                    steps: [
                      { step: "3b", title: "Query PostgreSQL via JPA", desc: "Executes getUser(42) method body", icon: "🗄️" },
                      { step: "4b", title: "Write to Redis with 15m TTL", desc: "Next request gets a Cache HIT", icon: "💾" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "@Configuration\n@EnableCaching\npublic class RedisCacheConfig {\n    @Bean\n    public RedisCacheConfiguration cacheConfig() {\n        return RedisCacheConfiguration.defaultCacheConfig()\n            .entryTtl(Duration.ofMinutes(15)) // Prevent stale forever data!\n            .disableCachingNullValues()\n            .serializeValuesWith(SerializationPair.fromSerializer(\n                new GenericJackson2JsonRedisSerializer()));\n    }\n}\n\n@Service\npublic class ProductService {\n    @Cacheable(value = \"products\", key = \"#id\", unless = \"#result == null\")\n    public ProductDto getProduct(Long id) { return repo.findDto(id); }\n\n    @CachePut(value = \"products\", key = \"#dto.id()\")\n    public ProductDto updateProduct(ProductDto dto) { return repo.update(dto); }\n\n    @CacheEvict(value = \"products\", key = \"#id\")\n    public void deleteProduct(Long id) { repo.deleteById(id); }\n}",
              explanation: "Always configure `GenericJackson2JsonRedisSerializer` instead of Java's default binary serializer so Redis entries are readable JSON and survive class changes."
            },
            tradeoffs: "• **AOP self-invocation**: Calling `this.getProduct(id)` inside the same class skips `@Cacheable`.\n• **Redis Down Risk**: By default, if Redis goes down, `@Cacheable` throws an exception! Register a custom `CacheErrorHandler` so cache failures fall back safely to the database.",
            followUpQuestions: [
              {
                "question": "What is Cache Stampede (Thundering Herd) and how do you prevent it in @Cacheable?",
                "answer": "• When a popular cache key expires, 500 concurrent requests miss at the exact same millisecond and slam the database.\n• Fix with `@Cacheable(value = \"hot\", sync = true)` — only **one** thread fetches from the DB while others wait briefly for the populated value."
              },
              {
                "question": "Why must Spring `@Cacheable` methods avoid self-invocation AND handle Redis outages gracefully?",
                "answer": "Same-class self-calls bypass Spring AOP proxies completely (`skipping Redis lookup!`). Also configure custom `CacheErrorHandler` logging cache timeouts and falling back straight to Postgres so Redis blips don't crash endpoints!"
              }
            ],
            usedInProduction: "• E-commerce product catalogs, user permissions, and exchange rate microservices pair `@Cacheable` with Redis Cluster + JSON serialization.",
            relatedTopics: ["sb-aop-internals", "sb-l1-vs-l2-cache", "sb-transactional-self-invocation"]
          }
        },
        {
          id: "sb-scheduling-shedlock",
          question: "How does @Scheduled work in Spring Boot and how do you prevent duplicate cron runs across multiple pods?",
          difficulty: "Intermediate",
          frequency: 5,
          lastVerified: "2026-11-28",
          answer: {
            quickAnswer: "Add `@EnableScheduling` and mark methods with `@Scheduled(cron = \"...\")` or `fixedDelay`. Notice two big production traps: all `@Scheduled` tasks share **one single thread** by default, and running 3 Kubernetes pods executes the job **3 times** unless you lock it with **ShedLock** (DB/Redis lock).",
            mentalModel: "Think of an automated alarm clock:\n• If 5 identical servers in a Kubernetes cluster each have their own alarm clock set to midnight, all 5 wake up and send the customer 5 identical daily reminder emails!\n• **ShedLock** puts one shared padlock on a whiteboard: the first server grabs the lock and runs the job; the other 4 see it's locked and go back to sleep.",
            whatItIs: "**Key `@Scheduled` Modes:**\n• **`fixedRate = 5000`**: Runs every 5s from the **start** of the previous run (can overlap if job takes >5s!).\n• **`fixedDelay = 5000`**: Waits 5s **after** the previous run finishes (safe against overlaps).\n• **`cron = \"0 0 2 * * *\"`**: Runs at 2:00 AM daily (supports `zone = \"UTC\"`).\n\n**2 Production Essentials:**\n1. **Configure a TaskScheduler Thread Pool**: By default Spring Boot gives `@Scheduled` only **1 thread**, so one slow job freezes every other scheduled job!\n2. **Add ShedLock for Multi-Pod Safety**: Ensures only 1 Kubernetes pod runs each cron trigger.",
            whyItExists: "• Every backend needs background jobs (cleanup expired tokens, send daily invoices, retry failed webhooks), and every cloud app runs on multiple pods.",
            flowDiagram: {
              title: "Distributed @Scheduled Lock with ShedLock",
              subtitle: "Preventing 3 Kubernetes pods from sending duplicate billing emails",
              steps: [
                { step: 1, title: "Midnight Cron Fires Simultaneously on 3 Pods", desc: "Pod 1, Pod 2, and Pod 3 all call sendDailyInvoices()", icon: "⏰" },
                { step: 2, title: "ShedLock Attempts Atomic Lock in DB / Redis", desc: "INSERT/UPDATE shedlock row where lock_until <= NOW()", icon: "🔐" }
              ],
              branches: {
                condition: "Did this Pod Win the Lock?",
                options: [
                  {
                    label: "Pod 1 Wins Lock",
                    badgeText: "✓ RUN JOB ONCE",
                    description: "Holds lock until job finishes or TTL expires",
                    color: "green",
                    steps: [
                      { step: "3a", title: "Executes Job & Updates lock_until", desc: "Sends daily invoices exactly once cleanly", icon: "🚀" }
                    ]
                  },
                  {
                    label: "Pods 2 & 3 Lose Lock",
                    badgeText: "⚡ SKIP SAFELY",
                    description: "Zero duplicate emails or race conditions",
                    color: "amber",
                    steps: [
                      { step: "3b", title: "Sees Active Lock -> Skips Execution", desc: "Waits calmly until next scheduled tick", icon: "⏭️" }
                    ]
                  }
                ]
              }
            },
            codeDemo: {
              language: "java",
              code: "@Configuration\n@EnableScheduling\n@EnableSchedulerLock(defaultLockAtMostFor = \"10m\") // Safety max lock TTL\npublic class SchedulerConfig {\n    @Bean // Avoid single-thread bottleneck!\n    public TaskScheduler taskScheduler() {\n        var scheduler = new ThreadPoolTaskScheduler();\n        scheduler.setPoolSize(5);\n        scheduler.setThreadNamePrefix(\"cron-\");\n        return scheduler;\n    }\n}\n\n@Component\npublic class BillingCronJob {\n    @Scheduled(cron = \"0 0 1 * * *\", zone = \"UTC\") // 1:00 AM UTC daily\n    @SchedulerLock(name = \"dailyInvoiceLock\", lockAtLeastFor = \"2m\", lockAtMostFor = \"10m\")\n    public void generateDailyInvoices() {\n        // Runs on ONLY ONE pod across the entire Kubernetes cluster!\n    }\n}",
              explanation: "`lockAtLeastFor` stops fast jobs from re-running due to clock skew between pods; `lockAtMostFor` releases the lock automatically if a pod crashes mid-job."
            },
            tradeoffs: "• **When `@Scheduled` + ShedLock is enough**: Simple periodic cleanup, alerts, hourly reports.\n• **When NOT enough**: Complex multi-step retryable data pipelines (1M+ rows) — use **Spring Batch**, **Quartz**, or **Temporal** instead.",
            followUpQuestions: [
              {
                "question": "What is the difference between fixedRate and fixedDelay in @Scheduled?",
                "answer": "• **`fixedRate`**: Measures time from the **start** of the previous execution (e.g., 10:00:00, 10:00:05).\n• **`fixedDelay`**: Measures time from the **end** of the previous execution (e.g., finishes 10:00:08 -> next starts 10:00:13)."
              },
              {
                "question": "Compare **ShedLock** (`SQL/Redis distributed row lock`) vs **Quartz Clustered JDBC** for multi-pod Spring Boot jobs.",
                "answer": "Use ultra-lightweight **ShedLock (`@SchedulerLock`)** cleanly on `@Scheduled` crons ensuring 1 pod wins per interval (`5 mins setup`); adopt Quartz/Temporal strictly for user-created persistent ad-hoc schedules across nodes."
              }
            ],
            usedInProduction: "• Used across fintech/SaaS microservices on Kubernetes (backed by Postgres or Redis ShedLock) to guarantee single execution of nightly settlements and token cleanups.",
            relatedTopics: ["sb-async-task-executor", "sb-kubernetes-probes", "sb-caching-redis"]
          }
        }
      ]
    }
  ]
};
