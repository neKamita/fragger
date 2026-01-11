FROM maven:3.9-eclipse-temurin-23 AS builder

WORKDIR /app

# Copy pom first for caching
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Copy source
COPY src ./src

# Build
RUN mvn package -DskipTests -B

# Runtime
FROM eclipse-temurin:23-jre-alpine

RUN apk add --no-cache tzdata

WORKDIR /app

COPY --from=builder /app/target/*.jar app.jar

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=30s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:8080/actuator/health || exit 1

ENTRYPOINT ["java", "-jar", "app.jar"]
