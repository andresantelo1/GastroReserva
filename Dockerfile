# Backend solamente; construir desde la raiz del repositorio.
FROM eclipse-temurin:21-jdk-jammy AS build
WORKDIR /workspace

COPY .mvn/wrapper/maven-wrapper.properties .mvn/wrapper/maven-wrapper.properties
COPY mvnw pom.xml ./
COPY src/main ./src/main
# Las pruebas se ejecutan con mvnw verify antes de desplegar, sin la base real.
RUN sh ./mvnw --batch-mode --no-transfer-progress -DskipTests package \
    && cp target/*.jar /workspace/app.jar

FROM eclipse-temurin:21-jre-jammy AS runtime
WORKDIR /app
RUN groupadd --gid 10001 gastroreserva \
    && useradd --uid 10001 --gid gastroreserva --no-create-home --shell /usr/sbin/nologin gastroreserva \
    && mkdir /app/fotos \
    && chown gastroreserva:gastroreserva /app/fotos

COPY --from=build /workspace/app.jar /app/app.jar
# Limitar heap deja margen para memoria nativa; no garantiza rendimiento en Free.
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=60.0 -XX:+ExitOnOutOfMemoryError -Djava.awt.headless=true"
ENV FOTOS_DIRECTORIO=/app/fotos
USER 10001:10001

# Puerto local por defecto. En Render la aplicacion lee PORT al arrancar.
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
