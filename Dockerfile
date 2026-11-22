# Multi-stage Dockerfile for Online Complaint Management System
FROM maven:3.9.6-eclipse-temurin-17 AS builder
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn clean package -DskipTests

FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
VOLUME /tmp
COPY --from=builder /app/target/complaint-management-system-*.jar app.jar

ENV PORT=8080
ENV DB_HOST=localhost
ENV DB_PORT=3306
ENV DB_NAME=complaint_db
ENV DB_USER=root
ENV DB_PASSWORD=root

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]

