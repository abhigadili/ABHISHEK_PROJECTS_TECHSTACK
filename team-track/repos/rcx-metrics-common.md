# rcx-metrics-common - Shared Metrics/Monitoring Library

> **Repo:** https://github.com/reactorcx/rcx-metrics-common | **Version:** 2.4.0 | **Java:** 21 | **Spring Boot:** 3.4.1

## What It Does

Abstracts metrics and monitoring from RCX Java services. Provides a pluggable framework for capturing, processing, and publishing metrics to New Relic and application logs. Used by all middleware services.

## How It Works

### For HTTP Services (Servlet Filter)
```java
// Register in your service's configuration
@Bean
public FilterRegistrationBean<TransactionFilter> transactionFilter() {
    return new FilterRegistrationBean<>(
        new TransactionFilter(
            YourMetrics.class,  // Your custom metric event class
            List.of(new NewRelicEventPublisher(), new LogEventPublisher())
        )
    );
}

// During request processing, add custom attributes
YourMetrics metric = RCXThreadContext.getMetrics(YourMetrics.class);
metric.setLoyaltyId(loyaltyId);
// Publishing happens automatically when the response completes
```

### For Message-Based Services (Kafka/JMS)
```java
MessageTransactionFilter<KafkaMetrics> filter = new MessageTransactionFilter<>(...);
filter.scanMetrics();      // Start
processMessage();           // Your logic
filter.publishMetrics();    // Publish and cleanup
```

## Key Components

| Class | Purpose |
|-------|---------|
| **TransactionFilter** | HTTP servlet filter - auto-captures request metrics |
| **MessageTransactionFilter** | Manual filter for message processing |
| **AbstractMetricEvent** | Base class for all metrics (traceId, duration, status) |
| **AbstractMessageMetricEvent** | Extends base for Kafka (partition, offset) |
| **NewRelicEventPublisher** | Publishes to New Relic Insights (async) |
| **LogEventPublisher** | Logs metrics at INFO level (sync) |
| **CustomParameterEventPublisher** | New Relic APM custom attributes (async) |
| **RCXThreadContext** | ThreadLocal context for request-scoped metric data |

## Metrics Captured Automatically

| Metric | Description |
|--------|-------------|
| `TraceId` | Correlation ID for distributed tracing |
| `RoundtripDuration` | Total request processing time (ms) |
| `Status` | ERROR or success |
| `ErrorMessage` | HTTP status reason (e.g., "401-Unauthorized") |
| `ExceptionType` | Exception class or HTTP status enum |
| `RequestTimeStamp` | ISO 8601 timestamp |

## Publishers

| Publisher | Target | Async | Use Case |
|-----------|--------|-------|----------|
| NewRelicEventPublisher | New Relic Insights | Yes | Production monitoring |
| LogEventPublisher | Application logs | No | Debugging, audit trails |
| CustomParameterEventPublisher | New Relic APM | Yes | Transaction-level observability |

## Extending: Custom Metric Events

```java
public class WuMiddlewareMetric extends AbstractMetricEvent {
    private String loyaltyId;
    private String operationType;

    @Override
    public Map<String, Object> toMap() {
        Map<String, Object> map = new HashMap<>();
        map.put("LoyaltyId", loyaltyId);
        map.put("OperationType", operationType);
        return map;
    }
}
```

## Dependencies

- **Spring Boot 3.4.1** (starter-web)
- **New Relic API 8.12.0** (Java 21 compatible)
- **Log4j2** with LMAX Disruptor
- **Spock Framework** for BDD testing
