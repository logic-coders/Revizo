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
            quickAnswer: "`@SpringBootApplication` combines configuration, auto-configuration, and component scanning into one annotation. Calling `SpringApplication.run()` loads your properties, builds the Spring container, wires default beans, and boots an embedded web server.",
            mentalModel: "Think of turning the ignition key in a car: `@SpringBootApplication` is the key, and `SpringApplication.run()` checks the fuel and sensors (`Environment`), starts the engine (`ApplicationContext`), powers the dashboard (`Tomcat`), and shifts the car into Drive.",
            whatItIs: "Here is what happens from annotation to live HTTP server:\n\n1. **What `@SpringBootApplication` combines**:\n   • **`@SpringBootConfiguration`**: Marks this class as your app's primary configuration class (a specialized `@Configuration`).\n   • **`@EnableAutoConfiguration`**: Tells Spring Boot to automatically configure default beans based on JAR libraries on your classpath.\n   • **`@ComponentScan`**: Scans your current package and all sub-packages for classes annotated with `@Component`, `@Service`, `@Repository`, and `@Controller`.\n2. **What `SpringApplication.run()` does step by step**:\n   1. **Detect App Type**: Checks the classpath to decide between a standard Servlet app (Spring MVC), Reactive app (WebFlux), or non-web CLI app.\n   2. **Load Environment**: Merges `application.yml`, CLI flags (`--server.port`), and OS environment variables.\n   3. **Create IoC Container**: Builds the `ApplicationContext` (the container that instantiates and manages your beans).\n   4. **Register & Wire Beans**: Scans your classes, evaluates auto-configuration `@Conditional` rules, and injects dependencies.\n   5. **Start Embedded Server & Runners**: Boots embedded Tomcat on port `8080`, executes `CommandLineRunner` / `ApplicationRunner`, and fires `ApplicationReadyEvent`.",
            internalWorking: "1. `new SpringApplication(OrderApplication.class)` infers `WebApplicationType` (`SERVLET`, `REACTIVE`, or `NONE`) and loads `BootstrapRegistryInitializer` and `ApplicationListener` implementations.\n2. `run(args)` prepares a `ConfigurableEnvironment`, prints the banner, and instantiates `AnnotationConfigServletWebServerApplicationContext`.\n3. Calling `context.refresh()` triggers `ConfigurationClassPostProcessor` to parse `@ComponentScan` and `AutoConfigurationImportSelector`, registers `BeanDefinition` metadata, instantiates singletons, and starts the embedded `WebServer` inside `onRefresh()`.",
            whyItExists: "Before Spring Boot, developers had to write verbose XML files, register `DispatcherServlet` in `web.xml`, and package WAR files for an external Tomcat server. One `@SpringBootApplication` class and a `main()` method replaces hundreds of lines of setup.",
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
            tradeoffs: "**Advantages**:\n• Zero `web.xml` boilerplate and instant self-contained executable JARs.\n**Limitations / Pitfalls**:\n• Never place your `@SpringBootApplication` class in the default (unnamed) root package—`@ComponentScan` will scan every JAR on the classpath and slow startup or fail.\n• To disable the banner or customize listeners before boot, build `new SpringApplication(App.class)` before calling `.run(args)`.",
            importantTakeaways: [
              "`@SpringBootApplication` bundles `@SpringBootConfiguration`, `@EnableAutoConfiguration`, and `@ComponentScan`.",
              "Always place the main class in a named root package (such as `com.company.orders`) so `@ComponentScan` discovers sub-packages cleanly.",
              "The embedded Tomcat server starts during `ApplicationContext.refresh()`, right before startup runners execute."
            ],
            followUpQuestions: [
              {
                question: "What is the difference between @SpringBootConfiguration and @Configuration?",
                answer: "They behave identically at runtime (`@SpringBootConfiguration` is meta-annotated with `@Configuration`), but only one `@SpringBootConfiguration` should exist per app so integration tests like `@SpringBootTest` can automatically locate your root config."
              },
              {
                question: "How can you run a Spring Boot app as a non-web CLI tool (no Tomcat)?",
                answer: "Remove `spring-boot-starter-web` or set `spring.main.web-application-type=none` in `application.properties`. Spring then boots a plain `AnnotationConfigApplicationContext` without starting Tomcat."
              }
            ],
            usedInProduction: "Every Spring Boot microservice launches through `SpringApplication.run()` inside a container via `java -jar app.jar`.",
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
            quickAnswer: "Auto-configuration automatically creates and wires default Spring beans based on the libraries on your classpath. For example, adding a PostgreSQL driver JAR causes Spring Boot to configure a `DataSource` and `JdbcTemplate` for you with zero XML.",
            mentalModel: "Think of checking into a smart hotel room: the room detects that you brought a laptop (a JDBC driver JAR on the classpath) and automatically sets up a desk, monitor, and Wi-Fi (`DataSource`, `EntityManager`, `TransactionManager`) without you filling out any forms.",
            whatItIs: "Auto-configuration applies **convention over configuration** using three steps:\n\n1. **Triggered at Startup**: `@EnableAutoConfiguration` (included in `@SpringBootApplication`) loads candidate `@AutoConfiguration` classes from `spring-boot-autoconfigure.jar`.\n2. **Conditional Evaluation**: Spring evaluates `@Conditional` rules on each candidate class before registering any bean:\n   • **`@ConditionalOnClass`**: Checks if a required library class (like `HikariDataSource`) is present on the classpath.\n   • **`@ConditionalOnMissingBean`**: Checks if you already declared your own bean—if you did, Spring Boot backs off and leaves yours untouched.\n   • **`@ConditionalOnProperty`**: Checks if a feature is enabled in `application.yml`.\n3. **Result**: For example, if Postgres + HikariCP exist on the classpath and you haven't defined a `DataSource`, Spring Boot creates a `HikariDataSource` using your `spring.datasource.*` properties.",
            whyItExists: "Traditional Spring applications required 200+ lines of XML or Java `@Configuration` just to connect a database and serialize JSON. Auto-configuration gives you production-safe defaults immediately while letting you override any bean simply by defining your own.",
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
            tradeoffs: "**Advantages**:\n• Cuts new-service setup from hours to minutes with zero boilerplate.\n**Limitations / Pitfalls**:\n• Default beans like `DataSource`, security filter chains, or Jackson mappers are created behind the scenes, which can surprise developers during debugging.\n• Run the app with `--debug` or inspect `GET /actuator/conditions` to see why each auto-configuration matched or skipped.",
            importantTakeaways: [
              "`@ConditionalOnMissingBean` is the core override rule: Spring Boot always backs off if you define your own `@Bean`.",
              "User `@Configuration` classes are processed before `@AutoConfiguration` classes so custom beans take precedence.",
              "Launch with `--debug` to print the Conditions Evaluation Report at startup."
            ],
            followUpQuestions: [
              {
                question: "What happens if you define your own @Bean DataSource?",
                answer: "Spring Boot registers your custom bean first because application configs run before `@AutoConfiguration` classes. `@ConditionalOnMissingBean(DataSource.class)` then evaluates to false, so Spring Boot skips creating its default `DataSource`."
              },
              {
                question: "How does @ConditionalOnClass differ from @ConditionalOnBean?",
                answer: "`@ConditionalOnClass` checks whether a Java `.class` file exists on the classpath (a library check), whereas `@ConditionalOnBean` checks whether a Spring bean of that type is already registered in `ApplicationContext`."
              }
            ],
            usedInProduction: "Platform teams ship internal starters so adding one Maven dependency automatically configures company-standard logging, service discovery, and metrics across hundreds of microservices.",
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
            quickAnswer: "`@EnableAutoConfiguration` uses `AutoConfigurationImportSelector` to load configuration classes from starter JARs. In Spring Boot 3.0, `META-INF/spring.factories` was replaced by `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`.",
            mentalModel: "Think of an app plugin manifest: at startup, Spring opens the manifest file inside each JAR to discover available modules. Spring Boot 3 replaced the old general `spring.factories` phonebook with a dedicated one-class-per-line `.imports` list for faster, cleaner loading.",
            whatItIs: "Auto-configuration discovery works in four clear stages:\n\n1. **Import Selector**: `@EnableAutoConfiguration` imports `AutoConfigurationImportSelector`, which is responsible for finding candidate config classes.\n2. **Manifest Lookup**: `ImportCandidates.load(...)` reads `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` across every JAR on the classpath.\n3. **Pre-Filtering**: Spring deduplicates entries, removes any classes listed in `exclude = {...}`, and checks pre-computed `spring-autoconfigure-metadata.properties` so irrelevant configs aren't even loaded into memory.\n4. **Conditional Evaluation**: Remaining `@AutoConfiguration` classes are ordered (`before` / `after`) and evaluated against `@Conditional` annotations before registering their `@Bean`s.\n\n**Spring Boot 2 vs 3 Change**: Boot 2.6 and earlier used `META-INF/spring.factories`, Boot 2.7 supported both for migration, and Boot 3.0+ removed `spring.factories` auto-configuration support completely.",
            internalWorking: "1. `ConfigurationClassParser` processes `@EnableAutoConfiguration` and invokes `AutoConfigurationImportSelector.selectImports()`.\n2. `AutoConfigurationImportSelector` uses `ImportCandidates.load(AutoConfiguration.class, classLoader)` to parse `.imports` files.\n3. `OnClassCondition` filters candidates using `spring-autoconfigure-metadata.properties` via ASM bytecode metadata—avoiding slow `Class.forName()` loading for unused libraries.\n4. `AutoConfigurationSorter` sorts surviving classes using `@AutoConfiguration(before = ..., after = ...)` before `BeanDefinition` registration.",
            whyItExists: "Scanning every `.class` file across hundreds of JARs at runtime would make startup painfully slow. Reading a flat `.imports` manifest paired with pre-computed metadata keeps startup fast and supports GraalVM Native Images.",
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
            tradeoffs: "**Advantages**:\n• Faster metadata-driven filtering, native-image friendliness, and clean `before`/`after` ordering on `@AutoConfiguration`.\n**Limitations / Pitfalls**:\n• Older Spring Boot 2 third-party libraries that still register auto-configurations only in `META-INF/spring.factories` will silently fail to auto-configure in Spring Boot 3.",
            importantTakeaways: [
              "Spring Boot 3.0+ loads auto-configurations exclusively from `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`.",
              "`@AutoConfiguration` defaults to `proxyBeanMethods = false` and supports explicit `before`/`after` ordering.",
              "Keep `@AutoConfiguration` classes outside your `@ComponentScan` root package so Spring loads them only via `.imports`."
            ],
            followUpQuestions: [
              {
                question: "How can you check the Conditions Evaluation Report in a running app?",
                answer: "Start the app with `--debug` to print positive and negative matches in console logs, or enable Actuator and query `GET /actuator/conditions`."
              },
              {
                question: "What happens if an auto-config class is also picked up by @ComponentScan?",
                answer: "An `@AutoConfiguration` class should never sit inside your main `@ComponentScan` package. If scanned prematurely, it runs as regular user config before user overrides and breaks ordering."
              }
            ],
            usedInProduction: "Platform engineering teams use `.imports` files to distribute company-wide observability, security headers, and metrics starters across Spring Boot 3 services.",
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
            quickAnswer: "Starters are curated, pre-tested dependency bundles managed by Spring Boot's Bill of Materials (BOM). Adding one starter like `spring-boot-starter-web` pulls in compatible versions of Spring MVC, Tomcat, Jackson, and Validation automatically.",
            mentalModel: "Think of ordering a meal kit instead of buying loose groceries: without starters you buy flour, yeast, sauce, and cheese from different brands hoping they work together; with `spring-boot-starter-web`, every ingredient is pre-measured and tested as a set.",
            whatItIs: "A Spring Boot starter contains no application logic—it is a dependency descriptor (`pom.xml`) that groups compatible libraries and triggers auto-configuration:\n\n1. **Centralized Version Management (BOM)**: Inheriting `spring-boot-starter-parent` (or importing `spring-boot-dependencies`) acts as a **BOM (Bill of Materials)**—a verified table of compatible library versions—so you omit `<version>` tags.\n2. **Naming Rule**: Official starters use `spring-boot-starter-*` (e.g., `spring-boot-starter-web`), while third-party starters use `<name>-spring-boot-starter`.\n3. **Essential Starters**:\n   • `spring-boot-starter-web`: Spring MVC + Embedded Tomcat + Jackson JSON + Bean Validation.\n   • `spring-boot-starter-data-jpa`: Spring Data JPA + Hibernate + HikariCP connection pool.\n   • `spring-boot-starter-security`: Spring Security filter chain & password encoders.\n   • `spring-boot-starter-actuator`: Production `/health`, `/metrics`, and `/prometheus` endpoints.\n   • `spring-boot-starter-test`: JUnit 5 + Mockito + AssertJ + MockMvc.",
            whyItExists: "Before Spring Boot, manually picking Hibernate, Jackson, and Spring Framework versions frequently caused `NoSuchMethodError` or classpath conflicts ('JAR hell'). The Spring team tests every combination in a release train so dependencies work together reliably.",
            codeDemo: {
              language: "xml",
              code: "<!-- Parent BOM manages all compatible library versions -->\n<parent>\n    <groupId>org.springframework.boot</groupId>\n    <artifactId>spring-boot-starter-parent</artifactId>\n    <version>3.3.0</version>\n</parent>\n\n<dependencies>\n    <!-- 1 starter = Tomcat + Spring MVC + Jackson -->\n    <dependency>\n        <groupId>org.springframework.boot</groupId>\n        <artifactId>spring-boot-starter-web</artifactId>\n    </dependency>\n\n    <!-- 1 starter = Hibernate + HikariCP + Spring Data JPA -->\n    <dependency>\n        <groupId>org.springframework.boot</groupId>\n        <artifactId>spring-boot-starter-data-jpa</artifactId>\n    </dependency>\n\n    <!-- 1 starter = JUnit 5 + Mockito + AssertJ + MockMvc -->\n    <dependency>\n        <groupId>org.springframework.boot</groupId>\n        <artifactId>spring-boot-starter-test</artifactId>\n        <scope>test</scope>\n    </dependency>\n</dependencies>",
              explanation: "Notice there are NO `<version>` tags on any starter dependencies — `spring-boot-starter-parent` guarantees compatible versions."
            },
            tradeoffs: "**Advantages**:\n• Tiny `pom.xml` files, rapid onboarding, and zero transitive version conflicts.\n**Limitations / Pitfalls**:\n• Starters bundle opinionated defaults—for example, `spring-boot-starter-web` includes Tomcat, so you must explicitly `<exclude>` `spring-boot-starter-tomcat` if switching to Undertow or Jetty.",
            importantTakeaways: [
              "Starters contain no Java code—they bundle tested transitive dependencies and pull in `spring-boot-autoconfigure`.",
              "Omit `<version>` tags on starter dependencies so `spring-boot-starter-parent` (or the imported BOM) guarantees compatible versions.",
              "If your project already uses a corporate parent POM, import `spring-boot-dependencies` under `<dependencyManagement>`."
            ],
            followUpQuestions: [
              {
                question: "How do you override a library version managed by the Spring Boot parent BOM?",
                answer: "Override its version property inside `<properties>` (for example, `<jackson.version>2.17.1</jackson.version>`), or declare an explicit `<version>` directly on that dependency."
              },
              {
                question: "What if your company uses its own parent POM and cannot inherit spring-boot-starter-parent?",
                answer: "Import `spring-boot-dependencies` inside `<dependencyManagement>` with `<type>pom</type>` and `<scope>import</scope>`."
              }
            ],
            usedInProduction: "Virtually every enterprise Spring Boot microservice uses official starters alongside a shared corporate BOM.",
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
            quickAnswer: "`@Conditional` annotations instruct Spring to register a bean only when a specific rule passes—such as a class existing on the classpath or a property being enabled. To write a custom rule, implement Spring's `Condition` interface and attach `@Conditional(YourCondition.class)`.",
            mentalModel: "Think of a club bouncer with a checklist: is the required VIP library on the classpath (`@ConditionalOnClass`), and is the feature switch turned on in settings (`@ConditionalOnProperty`)? The bean is registered only if every check passes.",
            whatItIs: "`@Conditional` rules make bean registration dynamic without `if/else` boilerplate inside your services:\n\n1. **Built-in Spring Boot Conditions**:\n   • **`@ConditionalOnClass`**: Loads only if a given class is on the classpath.\n   • **`@ConditionalOnMissingBean`**: Loads only if no bean of that type is registered yet (lets developers override defaults).\n   • **`@ConditionalOnProperty`**: Loads when a setting in `application.yml` matches (e.g., `storage.s3.enabled=true`).\n   • **`@ConditionalOnWebApplication`**: Loads only in a web app (MVC or WebFlux).\n   • **`@ConditionalOnExpression`**: Evaluates a SpEL (**Spring Expression Language**) expression.\n2. **Building a Custom Condition**:\n   • Implement `org.springframework.context.annotation.Condition`.\n   • Override `matches(ConditionContext ctx, AnnotatedTypeMetadata meta)` to inspect the `Environment`, classpath, or `BeanFactory` and return `true` or `false`.\n   • Apply `@Conditional(OnAwsCloudCondition.class)` to a `@Configuration` class or `@Bean` method.",
            whyItExists: "Without conditional loading, referencing optional libraries like Redis or AWS SDKs would throw `ClassNotFoundException` at startup, and switching adapters across cloud providers or feature flags would require messy runtime `if/else` branching.",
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
            tradeoffs: "**Advantages**:\n• Keeps optional integrations and feature flags cleanly decoupled at startup.\n**Limitations / Pitfalls**:\n• Avoid `@ConditionalOnBean` on your own regular `@Configuration` classes—bean registration order is not deterministic there, so Spring might evaluate it before the other bean is registered and skip yours.\n• Prefer `@ConditionalOnProperty`, `@ConditionalOnClass`, or `@Profile` in application code, and reserve `@ConditionalOnBean` for ordered `@AutoConfiguration` classes.",
            importantTakeaways: [
              "Implement `Condition.matches(...)` to build custom startup bean rules.",
              "Use `@ConditionalOnProperty` with `matchIfMissing = true` when a feature should be enabled by default unless turned off.",
              "Avoid `@ConditionalOnBean` on normal `@Configuration` classes due to registration-order fragility."
            ],
            followUpQuestions: [
              {
                question: "What is the difference between @ConditionalOnProperty and @Profile?",
                answer: "`@Profile(\"prod\")` activates beans for an entire environment profile (`spring.profiles.active`), whereas `@ConditionalOnProperty` toggles individual feature flags on or off and supports `matchIfMissing = true`."
              },
              {
                question: "What is matchIfMissing = true in @ConditionalOnProperty?",
                answer: "It treats the condition as `true` even when the property key is omitted from `application.yml`—ideal when a feature should default to enabled unless explicitly set to `false`."
              }
            ],
            usedInProduction: "Cloud-agnostic services use `@ConditionalOnProperty` to swap between AWS S3, Azure Blob, and local MinIO storage adapters cleanly at startup.",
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
            quickAnswer: "You can exclude unwanted auto-configurations in code via `@SpringBootApplication(exclude = {DataSourceAutoConfiguration.class})` or in config via `spring.autoconfigure.exclude` in `application.yml`. Using properties is preferred because it can vary by profile.",
            mentalModel: "Think of unsubscribing from one pre-bundled TV channel: you keep the rest of the Spring Boot package, while telling Spring not to auto-build a `DataSource` or `Security` chain because you are supplying your own.",
            whatItIs: "Three clean ways to turn off a specific auto-configuration class:\n\n1. **Java Annotation (`exclude`)**: Add `@SpringBootApplication(exclude = { DataSourceAutoConfiguration.class })` when the class is directly visible on your classpath.\n2. **Class Name String (`excludeName`)**: Use `excludeName = \"...\"` when the auto-configuration class is package-private or not directly on the compile classpath.\n3. **Configuration Property (Recommended)**: Set `spring.autoconfigure.exclude` in `application.yml` or `application-dev.yml`, making it easy to toggle per environment or test profile.",
            whyItExists: "Starters bundle general-purpose defaults that can clash with custom setups—such as services importing a JPA library without a database, connecting to two separate databases at once, or disabling security in lightweight slice tests.",
            codeDemo: {
              language: "java",
              code: "// Option 1: Exclude in Java on main class\n@SpringBootApplication(exclude = {\n    DataSourceAutoConfiguration.class,\n    HibernateJpaAutoConfiguration.class\n})\npublic class GatewayApplication {\n    public static void main(String[] args) {\n        SpringApplication.run(GatewayApplication.class, args);\n    }\n}\n\n// Option 2 (Cleaner): Put in application.yml so tests/profiles can control it\n// spring:\n//   autoconfigure:\n//     exclude:\n//       - org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration",
              explanation: "Excluding via `application.yml` is often cleaner because you can exclude a config in `dev` profile while keeping it active in `prod`."
            },
            tradeoffs: "**Advantages**:\n• Prevents startup failures when a starter brings an unwanted default setup.\n**Limitations / Pitfalls**:\n• Excluding `DataSourceAutoConfiguration` also disables downstream auto-configurations that depend on it, such as `JdbcTemplate` and `JpaRepositories`.\n• If you only want to replace one bean rather than disable the entire module, simply declare your own `@Bean` and let `@ConditionalOnMissingBean` back off automatically.",
            importantTakeaways: [
              "Prefer `spring.autoconfigure.exclude` in `application.yml` over hardcoding `exclude` on `@SpringBootApplication` so profiles can control it.",
              "If you only want to customize a single bean, define your own `@Bean` instead of excluding the entire auto-configuration.",
              "Slice test annotations like `@WebMvcTest` provide their own `excludeAutoConfiguration` attribute."
            ],
            followUpQuestions: [
              {
                "question": "How do you exclude auto-configuration in test slices like @WebMvcTest?",
                "answer": "Use the `excludeAutoConfiguration` attribute directly on the slice annotation, such as `@WebMvcTest(controllers = UserController.class, excludeAutoConfiguration = SecurityAutoConfiguration.class)`."
              },
              {
                "question": "How do you inspect *exactly* WHY Spring Boot activated or skipped an AutoConfiguration bean at runtime?",
                "answer": "Start the app with `--debug` (or set `logging.level.org.springframework.boot.autoconfigure=DEBUG`) to print the Conditions Evaluation Report showing every positive and negative `@Conditional` match."
              }
            ],
            usedInProduction: "Multi-database microservices (such as reporting services reading from both PostgreSQL and ClickHouse) exclude `DataSourceAutoConfiguration` and define two explicit `DataSource` beans.",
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
            quickAnswer: "Split a custom starter into two modules: an autoconfigure module holding `@AutoConfiguration`, `@ConfigurationProperties`, and the `.imports` file, and a starter module containing only a `pom.xml` that bundles the autoconfigure module and its dependencies.",
            mentalModel: "Think of packaging a flat-pack desk: the **autoconfigure** module is the smart brackets and assembly instructions, while the **starter** module is the shipping box that delivers the brackets and all parts together under one name.",
            whatItIs: "Follow this 5-step blueprint to build an enterprise-grade custom starter:\n\n1. **Follow Naming Rules**: Name it `<name>-spring-boot-starter` (such as `audit-spring-boot-starter`), keeping the `spring-boot-starter-*` prefix reserved for official Spring projects.\n2. **Create Two Modules**:\n   • `audit-spring-boot-autoconfigure`: Contains the `@AutoConfiguration` class, `@ConfigurationProperties` record/class, and bean wiring.\n   • `audit-spring-boot-starter`: Contains only a `pom.xml` that depends on `autoconfigure` plus any required third-party libraries.\n3. **Guard Every Bean**: Use `@ConditionalOnClass` and `@ConditionalOnMissingBean` so consuming apps can override your default beans effortlessly.\n4. **Register in `.imports`**: List your config class's full name inside `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`.\n5. **Test with `ApplicationContextRunner`**: Verify in milliseconds that beans load when properties are present and back off when a user defines a custom bean.",
            whyItExists: "In organizations with dozens of microservices, copying JWT security filters, correlation-ID logging, or Kafka headers across every repository causes drift and bugs. Packaging them into a starter lets every service adopt standard platform behavior with one Maven dependency.",
            codeDemo: {
              language: "java",
              code: "// Module 1: autoconfigure -> AuditAutoConfiguration.java\n@AutoConfiguration\n@ConditionalOnClass(AuditTemplate.class)\n@EnableConfigurationProperties(AuditProperties.class)\npublic class AuditAutoConfiguration {\n\n    @Bean\n    @ConditionalOnMissingBean // Always allow services to override!\n    @ConditionalOnProperty(prefix = \"company.audit\", name = \"enabled\", havingValue = \"true\", matchIfMissing = true)\n    public AuditTemplate auditTemplate(AuditProperties props) {\n        return new AuditTemplate(props.serviceName());\n    }\n}\n\n// Register in: META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports\n// com.company.audit.AuditAutoConfiguration\n\n// Module 2: company-audit-spring-boot-starter/pom.xml -> bundles autoconfigure + deps",
              explanation: "Notice `@ConditionalOnMissingBean` and `@EnableConfigurationProperties`: client microservices get a working `AuditTemplate` automatically, yet can customize settings via `application.yml`."
            },
            tradeoffs: "**Advantages**:\n• Eliminates copy-pasted cross-cutting boilerplate and centralizes security and observability updates.\n**Limitations / Pitfalls**:\n• Requires strict semantic versioning and `ApplicationContextRunner` test coverage—a breaking change in a shared starter affects every microservice that upgrades.",
            importantTakeaways: [
              "Separate `*-autoconfigure` (code) and `*-starter` (`pom.xml` dependency aggregator) using the `<name>-spring-boot-starter` naming convention.",
              "Always guard default `@Bean`s with `@ConditionalOnMissingBean` so services can override them.",
              "Add `spring-boot-configuration-processor` so IDEs get autocomplete metadata for your custom properties."
            ],
            followUpQuestions: [
              {
                question: "How do you enable IDE autocomplete for your custom starter's properties?",
                answer: "Add `spring-boot-configuration-processor` as an optional Maven dependency in the autoconfigure module. At compile time, it generates `META-INF/spring-configuration-metadata.json` for IntelliJ and VS Code autocomplete."
              },
              {
                question: "How do you unit test an AutoConfiguration class?",
                answer: "Use Spring Boot's lightweight `ApplicationContextRunner`, which boots a minimal context in milliseconds to test `.withPropertyValues(...)`, classpath filtering, and custom `@Bean` overrides."
              }
            ],
            usedInProduction: "FinTech and cloud platform teams distribute PCI log-masking, auth filters, and OpenTelemetry tracing wrappers as internal `*-spring-boot-starter` libraries.",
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
            quickAnswer: "`BeanFactory` is Spring's minimal IoC container that creates beans lazily only when requested via `getBean()`. `ApplicationContext` extends `BeanFactory`, creates singleton beans eagerly at startup, and adds AOP, application events, profiles, and internationalization.",
            mentalModel: "Think of a basic warehouse versus a full supermarket: `BeanFactory` leaves items in storage until a customer walks up and asks for one (`Lazy`), whereas `ApplicationContext` stocks every shelf at opening time (`Eager`) and includes intercom events, signage, and security.",
            whatItIs: "Both are Spring IoC containers—the difference is how eagerly they work and what enterprise features they wire automatically:\n\n1. **`BeanFactory` (The Basic Parent Interface)**:\n   • Handles core bean instantiation and dependency injection.\n   • Uses **lazy loading**: a bean is not constructed until `getBean()` is called, so configuration bugs stay hidden until runtime.\n   • Does **not** automatically register `BeanPostProcessor` or `BeanFactoryPostProcessor` hooks.\n2. **`ApplicationContext` (The Standard Container You Always Use)**:\n   • Extends `BeanFactory` and adds everything Spring Boot apps rely on.\n   • Uses **eager loading** for singletons during startup so missing dependencies fail fast.\n   • Automatically registers AOP proxies (`@Transactional`, `@Async`), `ApplicationEventPublisher`, `@Value`/`Environment` profiles, and `MessageSource` internationalization.",
            internalWorking: "1. `DefaultListableBeanFactory` stores `BeanDefinition` metadata and caches singleton instances in `singletonObjects` (`ConcurrentHashMap`).\n2. When `BeanFactory` runs standalone, `getBean()` triggers `createBean()` on demand.\n3. `AbstractApplicationContext.refresh()` goes further: it runs `invokeBeanFactoryPostProcessors()`, auto-registers `BeanPostProcessor` beans (including AOP proxy creators), and calls `finishBeanFactoryInitialization()` to pre-instantiate all non-lazy singletons before serving traffic.",
            whyItExists: "`BeanFactory` was designed in Spring 1.0 for memory-constrained embedded devices. Modern server applications have ample memory and need fail-fast startup validation, event publishing, profiles, and declarative AOP—all provided by `ApplicationContext`.",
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
            tradeoffs: "**Advantages of `ApplicationContext`**:\n• Catches missing beans and broken configuration at startup (fail-fast) and powers all Spring annotations.\n**Limitations / Pitfalls**:\n• Eager initialization uses slightly more startup time and memory than a bare `BeanFactory` (though you can enable `spring.main.lazy-initialization=true` for faster local dev).",
            importantTakeaways: [
              "`ApplicationContext` extends `BeanFactory`—it is a superset, not a separate unrelated container.",
              "Eager singleton creation in `ApplicationContext` catches wiring errors at boot rather than on the first user request.",
              "AOP proxies, `@EventListener`, and `@Value` placeholder resolution require `ApplicationContext` auto-registration."
            ],
            followUpQuestions: [
              {
                "question": "Which ApplicationContext implementations does Spring Boot use?",
                "answer": "Spring Boot picks `AnnotationConfigServletWebServerApplicationContext` for Spring MVC apps, `AnnotationConfigReactiveWebServerApplicationContext` for WebFlux, and `AnnotationConfigApplicationContext` for non-web CLI or batch apps."
              },
              {
                "question": "Which Spring capabilities break completely if you instantiate raw `BeanFactory` instead of `ApplicationContext`?",
                "answer": "Eager singleton startup checks, automatic AOP proxying (`BeanPostProcessor` registration), `@EventListener` event publishing, `MessageSource` internationalization, and embedded web server integration all depend on `ApplicationContext`."
              }
            ],
            usedInProduction: "Every Spring Boot web microservice runs inside `AnnotationConfigServletWebServerApplicationContext` (or its reactive Netty counterpart).",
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
            quickAnswer: "Dependency Injection (DI) means a class receives the collaborators it needs from outside rather than constructing them with `new`. Spring's IoC container creates your beans, resolves their dependency graph, and wires them automatically—ideally via constructor injection.",
            mentalModel: "Think of a restaurant chef: without DI, the chef must drive to the market and grind every spice before cooking. With DI, fresh ingredients are handed directly to the chef through the constructor—making it effortless to swap in test ingredients (`Mockito` mocks) in unit tests.",
            whatItIs: "Here is how Inversion of Control (IoC) and Dependency Injection work together:\n\n1. **IoC (Inversion of Control)**: Normally your code decides when to call `new OrderRepository()`. With IoC, Spring's `ApplicationContext` controls object creation and lifecycle for your **beans** (Spring-managed objects).\n2. **DI (Dependency Injection)**: The mechanism Spring uses to pass those beans to each other—for example, seeing `OrderService(OrderRepository, PaymentGateway)` and creating `OrderRepository` and `PaymentGateway` first.\n3. **The 3 Ways to Inject**:\n   • **Constructor Injection (Best & Default)**: Dependencies are passed into the constructor, allowing `final` fields and pure unit tests (`new OrderService(mockRepo, mockGateway)`).\n   • **Setter Injection**: Uses `@Autowired` on a setter method; useful only for optional or reconfigurable dependencies.\n   • **Field Injection (Avoid)**: Places `@Autowired` on a private field, hiding dependencies and preventing `final` fields.",
            internalWorking: "1. During component scanning, Spring registers a `BeanDefinition` (a blueprint containing class name, scope, and constructor metadata) for each `@Service` or `@Repository`.\n2. When instantiating `OrderService`, `ConstructorResolver` inspects its constructor parameters, resolves matching beans by type (or `@Qualifier`/`@Primary`), and instantiates dependencies recursively before calling `new OrderService(orderRepo, gateway)`.",
            whyItExists: "Hardcoding `new MySqlOrderRepo()` inside `OrderService` tightly couples business rules to MySQL and makes unit testing without a live database painful. DI keeps components modular, swappable across profiles, and trivial to test with mocks.",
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
            tradeoffs: "**Advantages**:\n• Constructor injection guarantees required dependencies are non-null and `final` from the moment the object exists.\n**Limitations / Pitfalls**:\n• If a constructor grows to 7+ parameters, it signals a design smell—split the class along Single Responsibility boundaries rather than switching to field injection.\n• Use Lombok's `@RequiredArgsConstructor` if you want concise code without sacrificing `final` constructor injection.",
            importantTakeaways: [
              "Always prefer constructor injection so dependencies are `final`, explicit, and testable without Spring.",
              "Since Spring 4.3, `@Autowired` is optional when a class has a single constructor.",
              "Zero matching beans throws `NoSuchBeanDefinitionException`; multiple matching beans throw `NoUniqueBeanDefinitionException`."
            ],
            followUpQuestions: [
              {
                question: "Why is @Autowired optional on constructors in modern Spring?",
                answer: "Since Spring 4.3, if a bean class defines only one constructor, Spring automatically uses it for dependency injection. You only need explicit `@Autowired` when a class has multiple overloaded constructors."
              },
              {
                question: "What happens if Spring finds zero matching beans vs two matching beans?",
                answer: "Finding zero matching beans throws `NoSuchBeanDefinitionException` at startup, while finding two or more throws `NoUniqueBeanDefinitionException` unless disambiguated with `@Primary` or `@Qualifier`."
              }
            ],
            usedInProduction: "Every layer of an enterprise Spring Boot service uses constructor injection so dev and test profiles can swap real AWS or Stripe clients for local fakes cleanly.",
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
            quickAnswer: "Field injection prevents `final` immutability, hides dependencies from callers, and forces unit tests to rely on reflection or Spring Boot startup instead of calling `new Service(mockRepo)`. Modern Spring favors constructor injection instead.",
            mentalModel: "Think of a phone with a glued-shut battery back: with field injection, you can only swap the battery using specialized factory reflection tools. With constructor injection, there is an open slot right in the signature so any test can pass a mock directly.",
            whatItIs: "Five practical problems make `@Autowired` on fields an anti-pattern in production code:\n\n1. **No `final` Immutability**: Fields cannot be `final`, meaning dependencies remain mutable and could be `null` if instantiated outside Spring.\n2. **Painful Unit Testing**: Calling `new LegacyOrderService()` in a JUnit test leaves `paymentClient` as `null` (`NullPointerException`), forcing `@InjectMocks` reflection or a slow `@SpringBootTest`.\n3. **Hides Bloat**: Twelve `@Autowired` fields look deceptively compact, masking a class that violates the Single Responsibility Principle.\n4. **Delayed Circular Failure**: Field injection interacts inconsistently with circular dependencies compared to fail-fast constructor resolution.\n5. **Spring Lock-In**: Plain Java code cannot construct the class cleanly without reflection.",
            whyItExists: "Developers originally adopted `@Autowired` on fields to avoid typing boilerplate constructors. With Spring 4.3+ auto-injecting single constructors and Lombok's `@RequiredArgsConstructor`, constructor injection is just as concise while remaining safe and testable.",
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
            tradeoffs: "**Advantages of Avoiding Field Injection**:\n• Compile-time safety, `final` thread-safe fields, and sub-millisecond POJO unit tests.\n**Limitations / Pitfalls**:\n• The only acceptable place for field `@Autowired` is inside JUnit test classes (`@SpringBootTest` or `@WebMvcTest` test fields), never in `src/main/java` production beans.\n• SonarQube rule `java:S6813` actively flags field injection in CI pipelines.",
            importantTakeaways: [
              "Constructor injection enforces non-null `final` dependencies and catches missing arguments at compile time in unit tests.",
              "Use Lombok `@RequiredArgsConstructor` when you want zero constructor boilerplate with full immutability.",
              "Reserve field `@Autowired` strictly for test classes, never `src/main/java`."
            ],
            followUpQuestions: [
              {
                "question": "When is Setter Injection still useful?",
                "answer": "Setter injection is useful only when a dependency is genuinely optional (with a sensible default fallback) or needs to be reconfigured dynamically at runtime."
              },
              {
                "question": "What concrete unit-testing friction does Field Injection (`@Autowired private Repo repo;`) create immediately?",
                "answer": "You cannot instantiate `new OrderService(mockRepo)` in a plain JUnit 5 test. You are forced to use reflection (`ReflectionTestUtils` or `@InjectMocks`) or boot a slower Spring context, and `final` immutability is lost."
              }
            ],
            usedInProduction: "Most enterprise Java teams enforce SonarQube or ArchUnit rules in CI that block pull requests containing `@Autowired` on fields in `src/main/java`.",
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
            quickAnswer: "`@Component` is the general annotation marking any class as a Spring-managed bean. `@Service`, `@Repository`, and `@Controller` are specialized stereotypes of `@Component` that describe each architectural layer—and `@Repository` also adds automatic database exception translation.",
            mentalModel: "Think of job titles in a company: `@Component` is a general employee badge, `@Controller` is the front-desk receptionist handling HTTP requests, `@Service` is the operations manager running business rules, and `@Repository` is the records archivist translating raw database errors into clean Spring exceptions.",
            whatItIs: "All four annotations register beans during `@ComponentScan`, but each signals a distinct layer and behavior:\n\n1. **`@Component`**: The base stereotype for general helpers, mappers, or utility beans.\n2. **`@Controller` / `@RestController`**: Marks the web layer so Spring MVC maps `@GetMapping` and `@PostMapping` routes (`@RestController` combines `@Controller` + `@ResponseBody`).\n3. **`@Service`**: Marks the business-logic layer. It adds no extra runtime magic on its own, but makes AOP pointcuts (like metrics or logging across all services) and transactions clean to target.\n4. **`@Repository`**: Marks the persistence layer *and* triggers `PersistenceExceptionTranslationPostProcessor`, which catches vendor-specific `SQLException` or Hibernate errors and converts them into Spring's unified unchecked `DataAccessException` hierarchy.",
            whyItExists: "Using specific stereotypes keeps layered architecture clear (Web -> Service -> Repository), makes AOP targeting effortless, and prevents vendor-specific SQL exceptions from leaking directly into business logic.",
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
            tradeoffs: "**Advantages**:\n• Self-documenting layer boundaries, clean AOP pointcut expressions (`within(@Service *)`), and automatic DAO exception translation.\n**Limitations / Pitfalls**:\n• Annotating a service with `@Component` still compiles and runs, but you lose architectural clarity and break layer-based AOP or ArchUnit rules.",
            importantTakeaways: [
              "`@Service`, `@Repository`, and `@Controller` are all meta-annotated with `@Component`.",
              "`@Repository` adds `PersistenceExceptionTranslationPostProcessor` to translate vendor SQL errors into `DataAccessException`.",
              "Spring Data JPA `JpaRepository` interfaces get `@Repository` exception translation automatically via `SimpleJpaRepository`."
            ],
            followUpQuestions: [
              {
                "question": "Does a Spring Data JPA interface extending JpaRepository need @Repository?",
                "answer": "No. `SimpleJpaRepository`, the runtime implementation class generated by Spring Data JPA, is already annotated with `@Repository`, so exception translation works automatically."
              },
              {
                "question": "What special runtime behavior does **`@Repository`** add beyond simple `@Component` bean scanning?",
                "answer": "`PersistenceExceptionTranslationPostProcessor` wraps `@Repository` beans in a proxy that converts vendor-specific `SQLException` and JPA errors into Spring's unified `DataAccessException` hierarchy."
              }
            ],
            usedInProduction: "Enterprise Spring Boot teams pair these stereotypes with ArchUnit tests in CI to enforce that `@RestController` only calls `@Service`, and `@Service` only calls `@Repository`.",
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
            quickAnswer: "When multiple beans implement the same interface, Spring throws `NoUniqueBeanDefinitionException`. Put `@Primary` on the bean you want as the default choice, or add `@Qualifier(\"beanName\")` at the injection parameter to select a specific implementation.",
            mentalModel: "Think of office printers: you have a Color Printer and a Receipt Printer that both implement `Printer`. `@Primary` marks the Color Printer as your default when nobody specifies, while `@Qualifier(\"receiptPrinter\")` explicitly picks the Receipt Printer and always overrides `@Primary`.",
            whatItIs: "Spring resolves ambiguous beans using a strict priority order:\n\n1. **`@Qualifier(\"name\")` (Highest Priority)**: Placed on a constructor parameter or field (such as `@Qualifier(\"paypal\")`) to pick an exact bean by name.\n2. **`@Primary` (Default Fallback)**: Placed on one bean class or `@Bean` method so Spring picks it automatically whenever no `@Qualifier` is present.\n3. **Injecting All Implementations (Strategy Pattern)**: Declare `List<PaymentGateway>` or `Map<String, PaymentGateway>` in your constructor—Spring injects every matching bean automatically with zero qualifiers needed.",
            whyItExists: "Production systems regularly have multiple implementations of the same interface—such as `StripeGateway` vs `PayPalGateway`, or `EmailSender` vs `SmsSender`—requiring a clean way to choose a default or select one explicitly.",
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
            tradeoffs: "**Advantages**:\n• Resolves `NoUniqueBeanDefinitionException` cleanly while supporting sensible defaults.\n**Limitations / Pitfalls**:\n• `@Qualifier(\"paypal\")` relies on a raw string—a typo or bean rename causes a `NoSuchBeanDefinitionException` at startup.\n• When routing dynamically across several providers at runtime, injecting `Map<String, PaymentGateway>` is cleaner than hardcoding multiple `@Qualifier` parameters.",
            importantTakeaways: [
              "`@Qualifier` always takes precedence over `@Primary` when both exist.",
              "Create custom annotations meta-annotated with `@Qualifier` to avoid brittle magic strings.",
              "Inject `Map<String, MyInterface>` to build an extensible Strategy Pattern automatically."
            ],
            followUpQuestions: [
              {
                "question": "How can you make @Qualifier type-safe without magic strings?",
                "answer": "Create a custom annotation meta-annotated with `@Qualifier` (for example, `@PayPal`), and place `@PayPal` on both the implementation class and the constructor parameter."
              },
              {
                "question": "How do you inject ALL implementations matching one interface (`e.g. Map<String, PaymentStrategy>`) instead of choosing just ONE via `@Primary`?",
                "answer": "Declare `List<PaymentStrategy>` or `Map<String, PaymentStrategy>` as a constructor parameter. Spring automatically injects every matching bean, keyed by bean name in the map, enabling clean Strategy dispatch."
              }
            ],
            usedInProduction: "Payment routers and notification engines inject `Map<String, NotificationSender>` to dispatch alerts across Email, SMS, and Push channels dynamically.",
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
            quickAnswer: "Spring supports `singleton` (one instance per container), `prototype` (new instance each time), plus web `request` and `session` scopes. Injecting a prototype into a singleton happens once at startup—use `ObjectProvider<T>` to fetch a fresh instance per call.",
            mentalModel: "Think of a shared coffee machine (`Singleton`) and disposable paper cups (`Prototype`). If the factory glues one cup onto the spout at startup, every customer shares the same dirty cup; instead, install a cup dispenser (`ObjectProvider<Cup>`) that drops a brand-new cup via `.getObject()` for every pour.",
            whatItIs: "Spring manages bean lifetimes using five primary scopes:\n\n1. **`singleton` (Default)**: One shared instance per `ApplicationContext`. Because hundreds of HTTP threads call it concurrently, keep singletons stateless.\n2. **`prototype`**: Creates a brand-new object every time the container hands it out (`getBean()` or `ObjectProvider.getObject()`).\n3. **`request` (Web only)**: One instance per HTTP request.\n4. **`session` (Web only)**: One instance per HTTP user session.\n5. **`application` (Web only)**: One instance per `ServletContext`.\n\n**Why Prototype-in-Singleton Fails**: Spring instantiates your `@Service` singleton once at startup and injects its constructor parameters once. If you inject `RequestContextHelper` directly, the singleton keeps that single startup instance forever. Injecting `ObjectProvider<RequestContextHelper>` solves this by querying the container for a fresh prototype on every `helperProvider.getObject()` call.",
            internalWorking: "1. Singleton beans are stored in `DefaultSingletonBeanRegistry.singletonObjects`, so repeated lookups return the cached reference.\n2. Prototype beans skip `singletonObjects`—each `doGetBean()` runs `createBean()` and returns a new instance without registering destruction callbacks (`@PreDestroy` never runs for prototypes).\n3. `ObjectProvider<T>` wraps a lightweight `ObjectFactory` handle bound to `BeanFactory`, delegating `.getObject()` straight to `getBean(T.class)` on demand without requiring CGLIB `@Lookup` method overrides.",
            whyItExists: "Most services should remain stateless singletons for speed and low memory overhead, while stateful or non-thread-safe helpers (like per-request trace builders or parsers) require isolated instances per execution or HTTP request.",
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
            tradeoffs: "**Advantages**:\n• `ObjectProvider<T>` gives clean lazy lookup without CGLIB `@Lookup` boilerplate and stays easy to mock in unit tests.\n**Limitations / Pitfalls**:\n• Spring does **not** track prototype beans after creation, so `@PreDestroy` and `DisposableBean` cleanup methods never execute for prototype beans.\n• For `request` or `session` scopes, `@Scope(value = \"request\", proxyMode = ScopedProxyMode.TARGET_CLASS)` can alternatively inject a dynamic scoped proxy.",
            importantTakeaways: [
              "Spring singletons are not automatically thread-safe—keep them stateless with `final` dependencies.",
              "Use `ObjectProvider<T>` (preferred over `@Lookup`) when a singleton needs a fresh prototype bean per invocation.",
              "Spring creates prototype beans but never invokes `@PreDestroy` on them."
            ],
            followUpQuestions: [
              {
                question: "Is a Spring Singleton Bean thread-safe by default?",
                answer: "No. Spring creates one instance shared across all concurrent worker threads. Keep singletons stateless (only `final` injected dependencies, no mutable instance fields) to avoid race conditions."
              },
              {
                question: "How is a Spring Singleton different from the GoF Singleton pattern?",
                answer: "A classic Gang of Four Singleton enforces one instance per JVM `ClassLoader` via a `static` field, whereas a Spring Singleton means one instance per bean definition inside each `ApplicationContext`."
              }
            ],
            usedInProduction: "Multi-tenant APIs use `ObjectProvider` or `request`-scoped proxies to isolate per-request tenant metadata or stateful document builders safely inside stateless singleton controllers.",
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
            quickAnswer: "Spring creates a bean in four stages: instantiate via constructor, populate dependencies, initialize (`Aware` callbacks, `BeanPostProcessor` before, `@PostConstruct`, `BeanPostProcessor` after—where AOP proxies are created), and destroy (`@PreDestroy`) on shutdown.",
            mentalModel: "Think of building a car: build the frame (constructor), install the engine (inject dependencies), stamp the VIN (`BeanNameAware`), run pre-checks (`BeanPostProcessor` before), turn the ignition (`@PostConstruct`), install the security alarm/proxy (`BeanPostProcessor` after), and recycle cleanly on shutdown (`@PreDestroy`).",
            whatItIs: "Every singleton bean passes through these exact steps from creation to shutdown:\n\n1. **Instantiate**: Spring calls the bean's constructor.\n2. **Populate Dependencies**: Injects constructor, setter, or field dependencies.\n3. **`Aware` Callbacks**: Invokes `BeanNameAware.setBeanName()` and `ApplicationContextAware.setApplicationContext()` if implemented.\n4. **`BeanPostProcessor.postProcessBeforeInitialization()`**: Runs pre-init hooks (this is what triggers `@PostConstruct` processing via `CommonAnnotationBeanPostProcessor`).\n5. **Initialization Callbacks**: Runs `@PostConstruct` (preferred), then `InitializingBean.afterPropertiesSet()`, then custom `@Bean(initMethod = \"...\")`.\n6. **`BeanPostProcessor.postProcessAfterInitialization()`**: **Crucial step**—`AnnotationAwareAspectJAutoProxyCreator` wraps the bean in a dynamic AOP proxy for `@Transactional`, `@Async`, or `@Cacheable`.\n7. **Ready & Destruction**: Serves requests until shutdown, when `@PreDestroy`, `DisposableBean.destroy()`, and `destroyMethod` run.",
            internalWorking: "1. `AbstractAutowireCapableBeanFactory.doCreateBean()` orchestrates `createBeanInstance()`, `populateBean()`, and `initializeBean()`.\n2. Inside `initializeBean()`, Spring invokes `Aware` interfaces, loops over registered `BeanPostProcessor.postProcessBeforeInitialization()`, executes init callbacks (`@PostConstruct` -> `afterPropertiesSet()` -> `initMethod`), and then runs `postProcessAfterInitialization()`.\n3. Because AOP proxying occurs at the very end of `initializeBean()`, any method called *inside* `@PostConstruct` targets the raw unproxied object—meaning `@Transactional` or `@Async` has no effect during `@PostConstruct`.",
            whyItExists: "Understanding when dependencies are populated versus when AOP proxies are wrapped prevents null-pointer bugs inside constructors and explains why `@Transactional` methods fail if called inside `@PostConstruct`.",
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
            tradeoffs: "**Advantages**:\n• Predictable lifecycle hooks for resource allocation and graceful shutdown.\n**Limitations / Pitfalls**:\n• Never call a `@Transactional` method from inside `@PostConstruct`—the AOP proxy is wrapped *after* `@PostConstruct` finishes.\n• For database writes on startup, use `@EventListener(ApplicationReadyEvent.class)` or `TransactionTemplate` instead.",
            importantTakeaways: [
              "Prefer `@PostConstruct` and `@PreDestroy` over Spring-specific `InitializingBean` and `DisposableBean` interfaces.",
              "AOP proxies (`@Transactional`, `@Async`, `@Cacheable`) are created inside `BeanPostProcessor.postProcessAfterInitialization()`, *after* `@PostConstruct`.",
              "`BeanFactoryPostProcessor` alters `BeanDefinition` blueprints before instantiation; `BeanPostProcessor` wraps instantiated objects."
            ],
            followUpQuestions: [
              {
                "question": "What is the difference between BeanFactoryPostProcessor and BeanPostProcessor?",
                "answer": "`BeanFactoryPostProcessor` runs before any beans are created and modifies `BeanDefinition` blueprints (such as resolving `${...}` placeholders). `BeanPostProcessor` runs after beans are instantiated to wrap or customize live objects, such as adding AOP proxies."
              },
              {
                "question": "Where in the Spring Bean Lifecycle does AOP Proxying (`@Transactional`, `@Async`, `@Cacheable`) wrap your bean?",
                "answer": "Inside `BeanPostProcessor.postProcessAfterInitialization()`—strictly after dependency injection and `@PostConstruct` finish, wrapping the target bean in a JDK or CGLIB dynamic proxy."
              }
            ],
            usedInProduction: "Platform teams build custom `BeanPostProcessor` components to automatically attach metrics timers, credential decryption, or distributed tracing wrappers around service beans.",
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
            quickAnswer: "A circular dependency occurs when Bean A depends on Bean B and Bean B depends back on Bean A (`A -> B -> A`). Since Spring Boot 2.6, cycles fail fast at startup with `BeanCurrentlyInCreationException`. Fix them by extracting shared logic, using events, or adding `@Lazy` temporarily.",
            mentalModel: "Imagine two builders stuck in a standoff: Builder A won't start until Builder B delivers bricks, and Builder B can't make bricks until Builder A builds the wall. Break the cycle by having a third supplier serve both, or by communicating through an event board.",
            whatItIs: "Why Spring Boot 2.6+ blocks cycles and the three cleanest ways to break them:\n\n1. **Why Boot Changed**: Historically, Spring masked setter/field cycles using an internal three-level cache holding half-initialized beans. Starting in Spring Boot 2.6, `spring.main.allow-circular-references` defaults to `false` to enforce clean acyclic dependencies.\n2. **Fix 1 — Extract a 3rd Service (Best)**: Move the shared logic into a new helper bean (e.g., `OrderPaymentCoordinator`) so `OrderService` and `PaymentService` both depend on the helper without referencing each other.\n3. **Fix 2 — Decouple with Spring Events**: `PaymentService` publishes `PaymentSucceededEvent` via `ApplicationEventPublisher`, and `OrderService` reacts with `@EventListener`—removing the back-reference completely.\n4. **Fix 3 — `@Lazy` Proxy (Quick Patch)**: Placing `@Lazy` on one constructor parameter injects a placeholder proxy so both beans finish constructing, deferring real resolution until first call.",
            internalWorking: "1. Spring resolves setter/field cycles using a 3-level singleton cache (`singletonObjects`, `earlySingletonObjects`, and `singletonFactories`) that exposes an early object reference (or AOP proxy) before `populateBean()` finishes.\n2. Constructor injection **cannot** use this 3-level cache because neither `OrderService` nor `PaymentService` can finish allocating an object in memory until its constructor parameters already exist.\n3. `@Lazy` bypasses this by generating a lightweight CGLIB proxy shell for the constructor parameter without instantiating the real target bean yet.",
            whyItExists: "Circular dependencies create tight coupling, unpredictable initialization order bugs, and brittle tests where changing one service breaks unrelated components.",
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
            tradeoffs: "**Advantages of Breaking Cycles Cleanly**:\n• Acyclic dependency graphs make services modular, predictable at startup, and easy to unit-test.\n**Limitations / Pitfalls**:\n• Avoid setting `spring.main.allow-circular-references=true` in production—it only hides tangled dependencies.\n• With `@Lazy`, startup errors inside the lazy-loaded bean stay hidden until the first runtime request hits the proxy.",
            importantTakeaways: [
              "Spring Boot 2.6+ disables circular references by default and fails fast with `BeanCurrentlyInCreationException`.",
              "Prefer extracting a third coordinator service or publishing Spring events (`ApplicationEventPublisher`) over `@Lazy`.",
              "Constructor injection cannot be solved by Spring's 3-level singleton cache because objects must exist before passing into constructors."
            ],
            followUpQuestions: [
              {
                "question": "How does @Lazy break a circular dependency under the hood?",
                "answer": "Spring generates a lightweight CGLIB proxy shell for `@Lazy PaymentService` without instantiating the real bean yet. `OrderService` finishes constructing, and `PaymentService` is instantiated later on first method call."
              },
              {
                "question": "Why didn't Spring Boot's internal 3-level cache fix Circular Dependencies cleanly when using Constructor Injection?",
                "answer": "Because constructor arguments are needed *before* an object can be allocated in memory. Neither Bean A nor Bean B can produce an early reference for `singletonFactories` until its constructor completes, so only refactoring or `@Lazy` breaks the deadlock."
              }
            ],
            usedInProduction: "Spring Boot 3 teams enforce acyclic package and service boundaries in CI using ArchUnit so circular dependencies are caught before merging.",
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
            quickAnswer: "Spring AOP separates cross-cutting concerns—like logging, `@Transactional`, and `@Cacheable`—from business logic by wrapping beans in a dynamic proxy at startup. Spring Boot uses CGLIB subclass proxies by default instead of JDK interface proxies.",
            mentalModel: "Think of airport security wrapping a VIP: your `@Service` is the VIP, and Spring AOP places a personal assistant (**proxy**) at the door. Every outside caller speaks to the proxy first (`@Before` starts a timer or DB transaction), passes into the real service, and exits back through the proxy (`@AfterReturning` commits or logs).",
            whatItIs: "Spring AOP works through four core concepts and two proxy mechanisms:\n\n1. **AOP Building Blocks**:\n   • **Aspect (`@Aspect`)**: A class holding cross-cutting logic (e.g., `PerformanceAspect`).\n   • **Pointcut**: A rule matching *where* advice applies, such as `within(@Service *)`.\n   • **Advice**: *When* your code runs—`@Before`, `@AfterReturning`, `@AfterThrowing`, `@After` (always), or `@Around` (wraps the call using `ProceedingJoinPoint.proceed()`).\n2. **JDK Dynamic Proxy vs CGLIB Proxy**:\n   • **JDK Dynamic Proxy**: Creates a runtime proxy implementing the bean's Java interface (`Proxy.newProxyInstance`). Fails if the bean has no interface.\n   • **CGLIB Proxy (Spring Boot Default)**: Generates a runtime **subclass** extending your bean class, so it works without interfaces. Because it relies on subclassing and method overriding, `final` classes and `final`/`private` methods cannot be proxied.",
            internalWorking: "1. `AnnotationAwareAspectJAutoProxyCreator` (a `BeanPostProcessor`) inspects each bean inside `postProcessAfterInitialization()`.\n2. If any pointcut matches the bean's methods (or annotations like `@Transactional`), `ProxyFactory` builds a proxy—using CGLIB (`spring.aop.proxy-target-class=true` by default) unless configured for JDK interface proxies.\n3. When an external caller invokes `orderService.placeOrder()`, `CglibAopProxy` routes the call through `ReflectiveMethodInvocation`, executing the chain of `MethodInterceptor` advisors before and after `proceed()`.",
            whyItExists: "Without AOP, every service method would be cluttered with repetitive try/catch transaction boilerplate, timer logging, and permission checks—making core business logic hard to read and maintain.",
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
            tradeoffs: "**Advantages**:\n• Zero cross-cutting boilerplate in business methods and automatic proxy generation at startup.\n**Limitations / Pitfalls**:\n• **Self-Invocation Trap**: Calling `this.myAnnotatedMethod()` from inside the same class bypasses the proxy completely—`@Transactional`, `@Async`, `@Cacheable`, and `@Aspect` advice will not run.\n• **No `final` or `private` targets**: CGLIB cannot override `final` or `private` methods in a generated subclass.",
            importantTakeaways: [
              "Spring Boot defaults to CGLIB subclass proxies (`proxy-target-class=true`), so beans do not need interfaces.",
              "Same-class self-invocation (`this.method()`) bypasses the Spring AOP proxy and skips `@Transactional`, `@Async`, and `@Cacheable`.",
              "Never mark Spring AOP-proxied classes or methods as `final` or `private`."
            ],
            followUpQuestions: [
              {
                question: "Why does @Transactional work on a class with NO interface in Spring Boot?",
                answer: "Because Spring Boot sets `spring.aop.proxy-target-class=true` by default, instructing Spring AOP to generate CGLIB subclass proxies instead of requiring Java interfaces."
              },
              {
                question: "How is Spring AOP different from full AspectJ?",
                answer: "Spring AOP uses runtime proxies that intercept only public method calls on Spring beans. Full AspectJ weaves directly into bytecode at compile or load time, allowing it to intercept private methods, constructors, non-Spring objects, and self-invocation."
              }
            ],
            usedInProduction: "Spring AOP powers `@Transactional`, `@Async`, `@Cacheable`, `@Retryable`, `@PreAuthorize`, and Micrometer `@Timed` metrics across virtually every Spring Boot microservice.",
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
            quickAnswer: "`@Value` injects one property at a time and supports SpEL expressions (`#{...}`), without built-in validation or relaxed binding. `@ConfigurationProperties` binds an entire group of settings into a typed Java record or POJO with relaxed binding and `@Validated` startup checks.",
            mentalModel: "Think of packing groceries: `@Value` is sticking separate price labels onto loose apples one by one, whereas `@ConfigurationProperties` is an organized shipping box with labeled compartments and a checklist seal (`@Validated`) inspected at the door.",
            whatItIs: "Choose between them based on scale and validation needs:\n\n1. **`@ConfigurationProperties` (Recommended for App Config)**:\n   • Groups related settings under one prefix (e.g., `app.payment.*`) into a clean Java 17 `record` or POJO.\n   • **Relaxed Binding**: Matches `gateway-url`, `gatewayUrl`, `gateway_url`, and `APP_PAYMENT_GATEWAY_URL` automatically.\n   • **Startup Validation**: Pair with `@Validated` and `@NotBlank` / `@Min` so missing or invalid settings fail immediately at boot.\n2. **`@Value` (Best for One-Offs & SpEL)**:\n   • Injects a single key with an optional default (`@Value(\"${app.timeout:5000}\")`).\n   • Supports **SpEL (Spring Expression Language)** evaluations like `#{2 * 1024}` or bean method calls, which `@ConfigurationProperties` does not.",
            whyItExists: "Scattering dozens of `@Value` annotations across services makes renaming properties error-prone and delays broken configuration errors until a live request hits that field.",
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
            tradeoffs: "**Advantages of `@ConfigurationProperties`**:\n• Type-safe, immutable with Java records, validated at startup, and supports nested objects and lists cleanly.\n**Limitations / Pitfalls**:\n• Does not evaluate SpEL expressions (`#{...}`).\n• Using `@Value(\"${my.key}\")` without a `:default` fallback crashes startup if the key is missing (`Could not resolve placeholder`).",
            importantTakeaways: [
              "Prefer `@ConfigurationProperties` with immutable Java records and `@Validated` for grouped service settings.",
              "Relaxed binding lets kebab-case YAML (`max-retries`), camelCase (`maxRetries`), and env vars (`APP_PAYMENT_MAX_RETRIES`) map cleanly to the same field.",
              "Always provide fallback defaults like `${my.key:default}` when using `@Value`."
            ],
            followUpQuestions: [
              {
                "question": "What is Relaxed Binding in Spring Boot?",
                "answer": "Relaxed binding lets Spring Boot map different naming styles—such as `app.payment.max-retries` (YAML kebab-case), `app.payment.maxRetries` (camelCase), and `APP_PAYMENT_MAX_RETRIES` (OS environment variable)—to the exact same Java field `maxRetries`."
              },
              {
                "question": "Why validate `@ConfigurationProperties` using `@Validated` + JSR-380 (`@NotBlank`, `@Min`)?",
                "answer": "Adding `@Validated` triggers fail-fast validation during startup, catching missing API keys or out-of-range timeouts at deploy time before live traffic ever arrives."
              }
            ],
            usedInProduction: "Production microservices bind database, Kafka, third-party URLs, and timeout settings into `@Validated` `@ConfigurationProperties` records so misconfigured deploys fail immediately.",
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
            quickAnswer: "Spring Profiles let you separate settings and beans across environments like `dev`, `stage`, and `prod`. Spring Boot resolves properties using a strict precedence order where command-line arguments and OS environment variables override `application.yml` inside the JAR.",
            mentalModel: "Think of layering winter clothes: your base shirt (`application.yml` inside the JAR) goes on first, your environment jacket (`application-prod.yml`) overrides the base, and your outer raincoat (OS environment variables and `--cli` flags) overrides everything underneath.",
            whatItIs: "Profiles and externalized precedence work together so one artifact runs everywhere:\n\n1. **Activating Profiles & Beans**:\n   • Enable via `--spring.profiles.active=prod` or `SPRING_PROFILES_ACTIVE=prod`.\n   • Spring automatically loads profile-specific files like `application-prod.yml` and registers beans annotated with `@Profile(\"prod\")` or `@Profile(\"!test\")`.\n2. **Property Precedence (Highest Priority Wins)**:\n   1. Command-line arguments (`--server.port=9090`)\n   2. Java System Properties (`-Dserver.port=9090`)\n   3. OS Environment Variables (`SERVER_PORT=9090`)\n   4. External config files outside the JAR (`./config/application-prod.yml`)\n   5. Profile-specific files inside the JAR (`application-prod.yml`)\n   6. Default `application.yml` inside the JAR.",
            internalWorking: "1. During `ApplicationEnvironmentPreparedEvent`, `ConfigDataEnvironmentPostProcessor` reads `spring.config.import` and `application*.yml`/`.properties` into a `MutablePropertySources` list ordered from highest to lowest priority.\n2. `SystemEnvironmentPropertySource` and `SimpleCommandLinePropertySource` sit ahead of JAR config files, so `PropertyResolver.getProperty()` returns the first match from the top.\n3. In Spring Boot 2.4+, profile-specific documents (`spring.config.activate.on-profile`) are processed strictly in file order without allowing `spring.profiles.active` inside a profile-specific block.",
            whyItExists: "Externalized configuration lets teams build one immutable Docker image and promote that exact same JAR across Local Dev, QA, Staging, and Production without recompiling.",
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
            tradeoffs: "**Advantages**:\n• Enables 12-Factor App deployments where the same JAR moves unchanged across environments.\n**Limitations / Pitfalls**:\n• Since Spring Boot 2.4, `spring.profiles.active` cannot be placed *inside* a profile-specific document (`application-prod.yml`)—use Profile Groups (`spring.profiles.group.prod=proddb,prodmetrics`) to bundle sub-profiles instead.\n• Remember that OS environment variables override bundled `application-prod.yml` values.",
            importantTakeaways: [
              "Precedence from highest to lowest: CLI arguments > System properties > OS Environment Variables > External files > JAR profile files > JAR default files.",
              "Use `spring.config.activate.on-profile` (Boot 2.4+) instead of the deprecated `spring.profiles` key in multi-document YAML.",
              "Use `spring.profiles.group.<name>` to compose sub-profiles cleanly."
            ],
            followUpQuestions: [
              {
                "question": "How do OS environment variables map to nested properties like spring.datasource.url?",
                "answer": "Replace dots (`.`) and hyphens (`-`) with underscores (`_`) and convert to uppercase—so `spring.datasource.url` maps to `SPRING_DATASOURCE_URL`."
              },
              {
                "question": "What subtle precedence rule surprises teams when overriding properties with OS Environment Variables in Kubernetes?",
                "answer": "OS environment variables like `SPRING_DATASOURCE_URL` outrank values inside bundled `application-prod.yml` files. When using mounted Kubernetes ConfigMaps or Secrets, pair them with `spring.config.import` for clear overrides."
              }
            ],
            usedInProduction: "In Kubernetes pipelines, teams promote one immutable Docker image from Dev to QA to Prod while ConfigMaps and Secrets inject environment-specific overrides at runtime.",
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
            quickAnswer: "`application.yml` uses clean hierarchical indentation and supports multiple profiles in one file with `---`, while `application.properties` uses flat `key=value` lines and takes higher priority if both files sit in the same directory.",
            mentalModel: "Think of nested folders versus flat file paths: `.properties` repeats the full path prefix on every line, whereas `.yml` groups settings inside clean indented blocks so you type each prefix once.",
            whatItIs: "Both configure the exact same Spring `Environment` properties, with four practical differences:\n\n1. **Readability & Lists**: YAML groups nested keys (`spring.datasource.hikari.*`) cleanly and represents lists as `- item` bullets instead of `servers[0]=...`.\n2. **Multi-Profile Files**: A single `application.yml` can hold multiple profile sections separated by `---`.\n3. **Precedence**: If both `application.properties` and `application.yml` exist in the same folder, `.properties` wins for any conflicting key.\n4. **`@PropertySource` Support**: `@PropertySource(\"classpath:custom.yml\")` does not parse YAML by default—use `spring.config.import=classpath:custom.yml` (Boot 2.4+) or a custom `YamlPropertySourceFactory`.",
            whyItExists: "Microservices often carry deeply nested Kafka, gateway routing, and security configs that become noisy and repetitive in flat `.properties` files.",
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
            tradeoffs: "**Advantages of YAML**:\n• Cleaner diffs, compact nested structure, and multi-document profile sections.\n**Limitations / Pitfalls**:\n• Indentation is strict—an accidental tab character or misaligned space throws a `YAMLException` at startup.\n• Avoid keeping both `application.properties` and `application.yml` in `src/main/resources`; pick one standard per repository.",
            importantTakeaways: [
              "If both `application.properties` and `application.yml` exist in the same folder, `.properties` takes precedence.",
              "Never use tab characters in YAML—always use consistent spaces.",
              "Quote YAML values like `\"NO\"` or `\"ON\"` so YAML 1.1 doesn't misinterpret them as booleans."
            ],
            followUpQuestions: [
              {
                "question": "How can you load a custom YAML file using @PropertySource?",
                "answer": "Implement `PropertySourceFactory` using `YamlPropertiesFactoryBean` and pass it via `@PropertySource(value = \"classpath:custom.yml\", factory = YamlPropertySourceFactory.class)`—or simply use `spring.config.import=classpath:custom.yml` in Spring Boot 2.4+."
              },
              {
                "question": "What classic silent YAML pitfall breaks boolean/numeric values (`country: NO` -> `false`!) in `application.yml`?",
                "answer": "YAML 1.1 parses unquoted `NO`, `OFF`, and `ON` as booleans (so Norway's country code `NO` becomes `false`), and parses numbers with leading zeros as octals unless wrapped in quotes like `\"NO\"`."
              }
            ],
            usedInProduction: "Most modern Spring Boot microservice teams standardize on `application.yml` for cleaner structure and Git diffs.",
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
            quickAnswer: "All three run startup code after beans are wired. `CommandLineRunner` passes raw `String[] args`, `ApplicationRunner` passes parsed `--key=value` options, and `ApplicationReadyEvent` fires last after runners complete and the HTTP server is live.",
            mentalModel: "Think of a commercial flight: `CommandLineRunner` and `ApplicationRunner` are pre-flight checks on the runway right before takeoff, whereas `ApplicationReadyEvent` is the cabin chime once the plane is airborne and serving passengers.",
            whatItIs: "Here is how the three startup hooks differ in timing and input:\n\n1. **`CommandLineRunner`**: Runs right after the `ApplicationContext` refreshes and the web server starts, receiving raw `String... args` (ideal for simple CLI scripts).\n2. **`ApplicationRunner`**: Runs at the exact same stage, but wraps arguments in `ApplicationArguments` so you can check `--seed=true` cleanly with `args.containsOption(\"seed\")`.\n3. **`@EventListener(ApplicationReadyEvent.class)`**: Fires **after** all runners finish—guaranteeing the app is ready for live traffic. Use `@Order(1)` to sequence multiple runners.",
            whyItExists: "Running setup logic inside constructors or `@PostConstruct` executes before all beans, AOP proxies, and web endpoints are ready. Startup runners and `ApplicationReadyEvent` guarantee the entire container is initialized first.",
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
            tradeoffs: "**Advantages**:\n• Deterministic startup execution after dependency injection and AOP proxy creation complete.\n**Limitations / Pitfalls**:\n• Any uncaught exception in `CommandLineRunner` or `ApplicationRunner` aborts startup and shuts down the application.\n• Long-running synchronous work inside a runner delays Kubernetes readiness probes—offload heavy cache warmups to an `@Async` `ApplicationReadyEvent` listener.",
            importantTakeaways: [
              "Choose `ApplicationRunner` over `CommandLineRunner` when parsing `--option=value` flags.",
              "Uncaught exceptions in runners abort boot (`ApplicationFailedEvent`).",
              "Use `@Async` with `@EventListener(ApplicationReadyEvent.class)` for non-blocking background warmups."
            ],
            followUpQuestions: [
              {
                "question": "Why choose ApplicationRunner over CommandLineRunner?",
                "answer": "`ApplicationRunner` parses `--flag=value` options and non-option arguments into a structured `ApplicationArguments` API, whereas `CommandLineRunner` forces you to split raw `String[]` arrays manually."
              },
              {
                "question": "Why prefer `@EventListener(ApplicationReadyEvent.class)` for warmup tasks over constructors or `@PostConstruct`?",
                "answer": "`@PostConstruct` runs mid-startup before the web server binds its port and before AOP proxies finish wrapping all beans. `ApplicationReadyEvent` fires only after the entire server is healthy and ready for traffic."
              }
            ],
            usedInProduction: "Teams use `ApplicationRunner` to seed lookup data in dev/staging and `@Async` `ApplicationReadyEvent` listeners for non-blocking cache warmups in Kubernetes.",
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
            quickAnswer: "Lazy initialization (`spring.main.lazy-initialization=true`) defers creating beans until they are first needed rather than creating all singletons at startup. It speeds up local dev and tests, but delays startup errors and slows the first user request.",
            mentalModel: "Think of a buffet versus cook-to-order: eager startup cooks all 50 dishes before opening the doors (slower opening, zero wait for the first guest), while lazy initialization opens the doors immediately and cooks each dish only when ordered.",
            whatItIs: "How lazy initialization changes Spring Boot startup:\n\n1. **Default Eager Behavior**: Spring instantiates all singleton beans during `ApplicationContext.refresh()`, catching wiring errors and bad properties immediately.\n2. **Global Lazy Flag**: Setting `spring.main.lazy-initialization=true` marks beans lazy so Spring creates them only when first injected or called. You can still mark a single heavy bean `@Lazy` or force a critical bean eager with `@Lazy(false)`.\n3. **Concrete Production Trap**: Enabling global lazy initialization might cut boot time from 14s to 5s, but it skips validating JDBC connections, missing `@Value` placeholders, and invalid JPA queries until the first real customer request triggers them—causing latency spikes and 500 errors in production.",
            whyItExists: "Large monolithic Spring apps with 1,500+ beans can take 30–90 seconds to boot locally. Global lazy initialization dramatically speeds up local restarts and test slices.",
            codeDemo: {
              language: "yaml",
              code: "# application-dev.yml (Great for local development only!)\nspring:\n  main:\n    lazy-initialization: true\n\n# In Java: Mark one heavy bean lazy, OR force a critical bean to stay eager:\n# @Service @Lazy public class HeavyPdfReportService { ... }\n# @Component @Lazy(false) public class CriticalStartupCheck { ... }",
              explanation: "Enable `lazy-initialization` inside `application-dev.yml` for fast local reloads, while leaving it `false` (default) in `prod`."
            },
            tradeoffs: "**Advantages**:\n• Cuts local developer restart times and test boot times by 50–70%.\n**Limitations / Pitfalls**:\n• Hides missing environment variables, broken JDBC URLs, and bean wiring bugs until live traffic hits the endpoint.\n• Causes a cold-start latency spike on the first HTTP request—always keep `spring.main.lazy-initialization=false` in production.",
            importantTakeaways: [
              "Enable `spring.main.lazy-initialization=true` only in local dev profiles, never in production.",
              "Global lazy init suppresses fail-fast startup validation and adds cold-start latency to first requests.",
              "Use `@Lazy` locally on a single heavy non-critical bean or `@Lazy(false)` to exempt critical checks."
            ],
            followUpQuestions: [
              {
                "question": "How do you achieve fast startup in production WITHOUT sacrificing fail-fast safety?",
                "answer": "Keep eager initialization enabled and use AppCDS (Application Class Data Sharing), GraalVM Native Image, or Project CRaC checkpointing."
              },
              {
                "question": "Can you mark ONLY one heavy bean `@Lazy` cleanly without risking runtime surprises globally?",
                "answer": "Yes. Annotating a single expensive or optional bean with `@Lazy` defers only that bean (or breaks a circular dependency) while keeping `spring.main.lazy-initialization=false` globally in production."
              }
            ],
            usedInProduction: "Engineering teams enable `spring.main.lazy-initialization=true` in `application-dev.yml` for faster local iteration while keeping eager startup enforced in staging and production.",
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
            quickAnswer: "Enable Spring caching with `@EnableCaching` and `spring-boot-starter-data-redis`. `@Cacheable` returns cached values on hits and saves results on misses, `@CachePut` always updates the cache, and `@CacheEvict` removes stale entries.",
            mentalModel: "Think of your phone's contacts list versus calling directory assistance: `@Cacheable` checks your contacts first and saves the number on a miss, `@CachePut` saves a friend's new number directly, and `@CacheEvict` deletes a contact who closed their line.",
            whatItIs: "Spring's cache abstraction wraps your service beans in an AOP proxy using four key annotations:\n\n1. **`@EnableCaching`**: Activates Spring's caching proxy interceptor.\n2. **`@Cacheable(value = \"products\", key = \"#id\")`**: Checks Redis (`products::42`) first. On a cache hit, it returns the cached value immediately without running the method; on a miss, it runs the method and stores the result.\n3. **`@CachePut(value = \"products\", key = \"#dto.id()\")`**: Always executes the method and overwrites the Redis entry—ideal for `updateProduct()`.\n4. **`@CacheEvict(value = \"products\", key = \"#id\")`**: Deletes the cached entry after `deleteProduct()`, or wipes the whole cache with `allEntries = true`.\n5. **Production Essentials**: Always configure a TTL (Time-To-Live, e.g., 15 minutes) so stale data expires, use `GenericJackson2JsonRedisSerializer` instead of Java binary serialization, and set `sync = true` on hot keys to prevent a **Cache Stampede** (hundreds of threads hitting the database at once when a popular key expires).",
            internalWorking: "1. `CacheInterceptor` (an AOP `MethodInterceptor`) intercepts calls to `@Cacheable`, `@CachePut`, and `@CacheEvict` beans.\n2. For `@Cacheable`, it builds the cache key via `KeyGenerator` (e.g., `products::42`) and calls `RedisCache.get()` via `RedisCacheManager`.\n3. When `sync = true` is set, Spring synchronizes per key inside the local JVM so only one thread queries the database on a miss while concurrent threads wait for the populated result.",
            whyItExists: "Fetching hot data like product catalogs, user profiles, or feature configs from Redis takes under 2 milliseconds instead of 50+ milliseconds over SQL—cutting database load dramatically.",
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
            tradeoffs: "**Advantages**:\n• Sub-2ms reads and dramatic database load reduction with zero manual Redis boilerplate.\n**Limitations / Pitfalls**:\n• **Self-Invocation Trap**: Calling `this.getProduct(id)` inside the same class bypasses the AOP proxy and skips `@Cacheable`.\n• **Redis Outage Risk**: By default, if Redis goes offline, `@Cacheable` throws an exception—register a custom `CacheErrorHandler` so cache failures log a warning and fall back cleanly to the database.",
            importantTakeaways: [
              "Always set a Redis TTL (`entryTtl`) and use JSON serialization (`GenericJackson2JsonRedisSerializer`) instead of Java binary serialization.",
              "Use `@Cacheable(..., sync = true)` on hot keys to prevent Cache Stampedes.",
              "Register a `CacheErrorHandler` so Redis timeouts degrade gracefully to database reads."
            ],
            followUpQuestions: [
              {
                "question": "What is Cache Stampede (Thundering Herd) and how do you prevent it in @Cacheable?",
                "answer": "When a heavily requested cache key expires, hundreds of concurrent requests miss at the exact same moment and slam the database. Adding `@Cacheable(value = \"hot\", sync = true)` ensures only one thread queries the database while others wait for the refreshed cache entry."
              },
              {
                "question": "Why must Spring `@Cacheable` methods avoid self-invocation AND handle Redis outages gracefully?",
                "answer": "Same-class calls (`this.getProduct(id)`) bypass the Spring AOP proxy and skip Redis lookup entirely. In addition, configuring a custom `CacheErrorHandler` catches Redis connection timeouts and falls back to PostgreSQL so a cache outage does not take down your API."
              }
            ],
            usedInProduction: "E-commerce product catalogs, user permissions, and currency-rate services pair `@Cacheable` with Redis Cluster and JSON serialization.",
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
            quickAnswer: "Enable scheduled tasks with `@EnableScheduling` and `@Scheduled`. In production, avoid two classic traps: Spring runs all `@Scheduled` jobs on a single thread by default, and running multiple pods triggers duplicate jobs unless guarded by a distributed lock like ShedLock.",
            mentalModel: "Think of an alarm clock in a three-pod Kubernetes cluster: if all three servers set their own alarm for 1:00 AM, customers receive three identical billing emails. ShedLock puts a single shared padlock on a whiteboard so the first pod grabs the lock and runs the job while the other two skip it.",
            whatItIs: "Choose the right timing mode and harden `@Scheduled` for multi-pod clusters:\n\n1. **Scheduling Modes**:\n   • **`fixedRate = 5000`**: Fires every 5 seconds from the *start* of the previous run (can overlap if a run takes longer than 5s).\n   • **`fixedDelay = 5000`**: Waits 5 seconds *after* the previous run finishes (prevents overlap).\n   • **`cron = \"0 0 1 * * *\"`**: Runs on a calendar schedule, always specifying `zone = \"UTC\"`.\n2. **Two Production Hardening Steps**:\n   • **Configure a Thread Pool**: By default, Spring gives `@Scheduled` only **1 thread**, meaning one slow job stalls every other scheduled job in your app. Define a `ThreadPoolTaskScheduler` bean.\n   • **Add ShedLock (`@SchedulerLock`)**: Coordinates an atomic database or Redis lock row (`lock_until`) so only one Kubernetes pod executes each trigger.",
            internalWorking: "1. `ScheduledAnnotationBeanPostProcessor` scans `@Scheduled` methods and registers them with a `TaskScheduler` (single-threaded by default unless a `ThreadPoolTaskScheduler` bean is provided).\n2. When a method is annotated with `@SchedulerLock`, ShedLock's AOP proxy executes an atomic `INSERT` or `UPDATE shedlock SET lock_until = :now + lockAtMostFor WHERE name = :name AND lock_until <= :now`.\n3. Only the pod that affects 1 row runs the method; `lockAtLeastFor` prevents clock skew between pods from re-running fast jobs, and `lockAtMostFor` auto-expires the lock if the winning pod crashes.",
            whyItExists: "Every backend relies on recurring background jobs—cleaning expired tokens, sending daily invoices, or retrying webhooks—and cloud deployments nearly always run multiple replicas simultaneously.",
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
            tradeoffs: "**Advantages of `@Scheduled` + ShedLock**:\n• Minimal setup (5 minutes) for periodic cleanup, alerts, and daily batch triggers across Kubernetes pods.\n**Limitations / Pitfalls**:\n• ShedLock is not a full job orchestrator—for dynamic user-created schedules, complex multi-step retries, or millions of rows, use **Spring Batch**, **Quartz**, or **Temporal**.",
            importantTakeaways: [
              "Always define a `ThreadPoolTaskScheduler` bean so one slow `@Scheduled` task does not block all others.",
              "Always pair `@Scheduled` with ShedLock (`@SchedulerLock`) in multi-pod Kubernetes deployments to prevent duplicate runs.",
              "Set `lockAtLeastFor` (to block clock-skew re-runs) and `lockAtMostFor` (to release locks if a pod crashes)."
            ],
            followUpQuestions: [
              {
                "question": "What is the difference between fixedRate and fixedDelay in @Scheduled?",
                "answer": "`fixedRate` measures the interval from the *start* of the previous run (for example, 10:00:00 then 10:00:05), whereas `fixedDelay` waits the full interval *after* the previous run finishes (if it finishes at 10:00:08, the next starts at 10:00:13)."
              },
              {
                "question": "Compare **ShedLock** (`SQL/Redis distributed row lock`) vs **Quartz Clustered JDBC** for multi-pod Spring Boot jobs.",
                "answer": "Use lightweight ShedLock (`@SchedulerLock`) for fixed `@Scheduled` cron jobs where you simply need one pod to win per interval. Adopt Quartz Clustered JDBC or Temporal only when you need dynamic user-created schedules, persistent job queues, or misfire recovery."
              }
            ],
            usedInProduction: "Fintech and SaaS microservices on Kubernetes pair `@Scheduled` with PostgreSQL or Redis ShedLock to guarantee single execution of nightly settlements and token cleanups.",
            relatedTopics: ["sb-async-task-executor", "sb-kubernetes-probes", "sb-caching-redis"]
          }
        }
      ]
    }
  ]
};
