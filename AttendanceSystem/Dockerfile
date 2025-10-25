# Use OpenJDK 17 as base image
FROM openjdk:17-jdk-slim

# Set the working directory
WORKDIR /app

# Copy all files
COPY . .

# Make sure mvnw is executable
RUN chmod +x mvnw

# Build the JAR using Maven Wrapper (included in Spring Boot projects)
RUN ./mvnw clean package -DskipTests

# Expose port 8080
EXPOSE 8080

# Run the Spring Boot JAR
CMD ["java", "-jar", "target/AttendanceSystem-0.0.1-SNAPSHOT.jar"]
