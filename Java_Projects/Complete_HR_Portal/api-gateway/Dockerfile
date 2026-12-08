FROM eclipse-temurin:21-jre
WORKDIR /app
COPY target/hr-api-gateway.jar app.jar
EXPOSE 29080
ENV JAVA_OPTS="-XX:MaxRAMPercentage=70 -XX:+UseSerialGC"
HEALTHCHECK --interval=15s --timeout=3s --start-period=60s --retries=6 CMD bash -c ':> /dev/tcp/127.0.0.1/29080' || exit 1
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
