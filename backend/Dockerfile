FROM maven:3.9.6-eclipse-temurin-21 AS build
WORKDIR /app

# copy pom and source
COPY pom.xml .
COPY src ./src

# Build the application without running tests
RUN mvn -B package -DskipTests

# Runtime image
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/target/pennypilot-backend-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8080
ENV PORT=8080
ENTRYPOINT ["java", "-Dserver.port=${PORT}", "-jar", "/app/app.jar"]
