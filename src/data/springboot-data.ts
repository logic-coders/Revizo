import { Subject } from "@/types";
import { springBootCoreCategory } from "./springboot/core-config";
import { springBootWebCategory } from "./springboot/web-rest";
import { springBootDataCategory } from "./springboot/data-access";
import { springBootSecurityCategory } from "./springboot/security";
import { springBootMicroservicesCategory } from "./springboot/microservices";
import { springBootActuatorTestingCategory } from "./springboot/actuator-testing";
import { springBootScenariosCategory } from "./springboot/production-scenarios";

const springBootCategories = [
  springBootCoreCategory,
  springBootWebCategory,
  springBootDataCategory,
  springBootSecurityCategory,
  springBootMicroservicesCategory,
  springBootActuatorTestingCategory,
  springBootScenariosCategory,
];

export const springBootSubject: Subject = {
  id: "spring-boot",
  slug: "spring-boot",
  title: "Spring Boot",
  tagline: "Build production-ready cloud applications, microservices, and enterprise APIs",
  description: "Master modern Spring Boot 3 — from Auto-Configuration, IoC, AOP, and Caching to REST APIs, Spring Data JPA, Spring Security 6, Distributed Tracing, Kafka, Resilience4j, and Production Troubleshooting.",
  icon: "🍃",
  difficulty: "Intermediate to Advanced",
  totalQuestions: springBootCategories.reduce(
    (sum, cat) => sum + cat.subTopics.reduce((stSum, st) => stSum + st.questions.length, 0),
    0
  ),
  color: "#6db33f",
  gradient: "linear-gradient(135deg, #6db33f 0%, #4a8c2a 100%)",
  categories: springBootCategories,
};
