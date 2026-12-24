# Step 1: Maven se JAR build karein
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline
COPY src src
RUN mvn package -DskipTests

# Step 2: Sirf JAR ko chhoti image mein run karein
FROM eclipse-temurin:17-jre-jammy
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080

# Spring Boot khud PORT env var utha lega (application.properties mein ${PORT:8080})
ENTRYPOINT ["java", "-jar", "app.jar"]