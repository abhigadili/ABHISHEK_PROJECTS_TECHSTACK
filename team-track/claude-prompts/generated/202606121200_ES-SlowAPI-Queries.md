# Elasticsearch Queries — Slow API Investigation (Dev7 QA)

**Elasticsearch Base URL:** `https://vpc-rcx-dev7-qa-cmfgxrb6t7kmgo5emrqozpqyye.ap-southeast-1.es.amazonaws.com`  
**Date:** 2026-06-12  
**Goal:** Find slow API responses for `crud-api` service in Dev7 QA

---

## Chat 1 — Exploring `crud-api` Log Structure and Finding Slowest Responses

### Request 1.1 — Inspect a Sample `crud-api` Log Document

**Purpose:** Understand what fields are available in crud-api logs.

```
GET /rcx-logs-2026.06.12/_search
Content-Type: application/json
```

```json
{
  "size": 1,
  "query": {
    "term": { "service.keyword": "crud-api" }
  },
  "sort": [{ "@timestamp": "desc" }]
}
```

**Response — HTTP 200**

```json
{
  "hits": {
    "total": { "value": 31818 },
    "hits": [
      {
        "_source": {
          "@timestamp": "2026-06-12T09:30:13.332Z",
          "az": "ap-southeast-1a",
          "category": "APP",
          "container_name": "/ecs-RCX-Dev7-QA-crud-api-...",
          "ec2_instance_id": "i-08432601af9884a59",
          "ec2_instance_type": "t3.xlarge",
          "ecs_cluster": "RCX-Dev7-QA-crud-API-Green",
          "host": "172.16.7.154",
          "message": "Request Original URL:: GET /api/v1/status",
          "rid": "svw3g82f3vsj9nk4bvh5waed",
          "service": "crud-api",
          "severity": "DEBUG",
          "target": "Green",
          "uid": "none"
        }
      }
    ]
  }
}
```

---

### Request 1.2 — Search for Performance Keywords in Messages

**Purpose:** Check if any logs contain duration/latency/elapsed keywords.

```
GET /rcx-logs-2026.06.12/_search
Content-Type: application/json
```

```json
{
  "size": 10,
  "query": {
    "bool": {
      "must": [
        { "term": { "service.keyword": "crud-api" } },
        {
          "bool": {
            "should": [
              { "match_phrase": { "message": "duration" } },
              { "match_phrase": { "message": "elapsed" } },
              { "match_phrase": { "message": "took" } },
              { "match_phrase": { "message": "slow" } },
              { "match_phrase": { "message": "response time" } },
              { "match_phrase": { "message": "latency" } },
              { "match_phrase": { "message": "completed in" } }
            ]
          }
        }
      ]
    }
  },
  "sort": [{ "@timestamp": "desc" }],
  "_source": ["@timestamp", "message", "severity"]
}
```

**Response — HTTP 200**

```json
{
  "hits": {
    "total": { "value": 0 },
    "hits": []
  }
}
```

**Finding:** No dedicated performance/duration keywords exist in crud-api logs.

---

### Request 1.3 — Get Severity Breakdown and Significant Message Terms

**Purpose:** Understand what types of messages crud-api emits.

```
GET /rcx-logs-2026.06.12/_search
Content-Type: application/json
```

```json
{
  "size": 0,
  "query": { "term": { "service.keyword": "crud-api" } },
  "aggs": {
    "by_severity": {
      "terms": { "field": "severity.keyword", "size": 10 }
    },
    "sample_messages": {
      "sampler": { "shard_size": 200 },
      "aggs": {
        "sig_messages": {
          "significant_text": {
            "field": "message",
            "filter_duplicate_text": true,
            "size": 20
          }
        }
      }
    }
  }
}
```

**Response — HTTP 200**

```json
{
  "aggregations": {
    "by_severity": {
      "buckets": [
        { "key": "DEBUG", "doc_count": 20757 },
        { "key": "INFO",  "doc_count": 7866  },
        { "key": "ERROR", "doc_count": 3294  },
        { "key": "WARN",  "doc_count": 3     }
      ]
    },
    "sample_messages": {
      "sig_messages": {
        "buckets": [
          { "key": "heap",             "score": 1.77 },
          { "key": "sev",              "score": 0.29 },
          { "key": "ahruser",          "score": 0.23 },
          { "key": "getcontextfilter", "score": 0.17 },
          { "key": "116.8mb",          "score": 0.06 }
        ]
      }
    }
  }
}
```

---

### Request 1.4 — Get Sample INFO Messages to Discover Log Patterns

**Purpose:** Find what INFO-level log messages look like to identify HTTP access log format.

```
GET /rcx-logs-2026.06.12/_search
Content-Type: application/json
```

```json
{
  "size": 20,
  "query": {
    "bool": {
      "must": [
        { "term": { "service.keyword": "crud-api" } },
        { "term": { "severity.keyword": "INFO" } }
      ]
    }
  },
  "sort": [{ "@timestamp": "desc" }],
  "_source": ["@timestamp", "message", "rid"]
}
```

**Response — HTTP 200** (distinct messages)

```json
{
  "hits": {
    "total": { "value": 7869 },
    "hits": [
      {
        "_source": {
          "@timestamp": "2026-06-12T09:31:58",
          "message": "heap=106.0/111.0MB ext=21.3MB | loop p50=20.1ms p99=20.8ms max=22.9ms | gc count=18 total=10ms [MinorMarkCompact=18/10ms(max 1)]"
        }
      },
      {
        "_source": {
          "@timestamp": "2026-06-12T09:29:56",
          "message": "172.16.7.117 - - \"GET /api/v1/segments/6a10479472c29d11d35f04af HTTP/1.1\" 404 57 \"-\" \"-\" \"16 ms\""
        }
      },
      {
        "_source": {
          "@timestamp": "2026-06-12T09:27:56",
          "message": "172.16.7.117 - - \"GET /api/v1/rewardpolicies/6a1592c372c29d11d362a970 HTTP/1.1\" 404 57 \"-\" \"-\" \"19 ms\""
        }
      },
      {
        "_source": {
          "@timestamp": "2026-06-12T09:25:51",
          "message": "172.16.7.117 - - \"GET /api/v1/acl/permissions?locale=en&offset=330 HTTP/1.1\" 200 11178 \"-\" \"-\" \"20 ms\""
        }
      }
    ]
  }
}
```

**Finding:** Two log types found:
1. **Node.js event loop stats:** `heap=... loop p50=Xms p99=Xms max=Xms`
2. **HTTP access logs:** `{ip} - - "{METHOD} {path} HTTP/1.1" {status} {bytes} "-" "-" "{N} ms"`

The response time is embedded at the end of each HTTP access log line as `"N ms"`.

---

### Request 1.5 — Fetch All HTTP Access Logs and Find Top 20 Slowest

**Purpose:** Extract response times from HTTP access log lines and rank by slowest.

```
GET /rcx-logs-2026.06.12/_search
Content-Type: application/json
```

```json
{
  "size": 5000,
  "query": {
    "bool": {
      "must": [
        { "term": { "service.keyword": "crud-api" } },
        { "term": { "severity.keyword": "INFO" } },
        { "match_phrase": { "message": "HTTP/1.1" } }
      ]
    }
  },
  "_source": ["@timestamp", "message", "rid"]
}
```

**Response — HTTP 200**

```json
{
  "hits": {
    "total": { "value": 3597 }
  }
}
```

**Parsed results — Top 20 Slowest:**

| Rank | Time | Status | Timestamp | Endpoint |
|------|------|--------|-----------|----------|
| 1 | **14,890ms** | 200 | 2026-06-12T06:03:50 | `PATCH /api/v1/namedlists/{id}` |
| 2 | **14,839ms** | 200 | 2026-06-12T06:04:04 | `PATCH /api/v1/namedlist/refresh/{id}` |
| 3 | **14,366ms** | 201 | 2026-06-12T06:01:46 | `POST /api/v1/namedlists` |
| 4 | 122ms | 201 | 2026-06-12T09:18:09 | `POST /api/v1/rewardpolicies/` |
| 5 | 119ms | 200 | 2026-06-12T06:24:59 | `POST /api/v1/login?locale=en` |
| ... | ... | ... | ... | ... |

**Response time stats (3537 HTTP entries):**

| Metric | Value |
|--------|-------|
| min    | 5ms   |
| median | 36ms  |
| p95    | 44ms  |
| max    | 14,890ms |

**By status code:** `200: 233`, `201: 8`, `401: 3`, `404: 3293`

---

## Chat 2 — Grouping by Endpoint Pattern Across 3 Days

### Request 2.1 — Fetch All HTTP Logs Across 3 Days and Group by Normalized Endpoint

**Purpose:** Find which API endpoint patterns are consistently slow (not just one-off spikes).

```
GET /rcx-logs-2026.06.10,rcx-logs-2026.06.11,rcx-logs-2026.06.12/_search
Content-Type: application/json
```

```json
{
  "size": 10000,
  "query": {
    "bool": {
      "must": [
        { "term": { "service.keyword": "crud-api" } },
        { "term": { "severity.keyword": "INFO" } },
        { "match_phrase": { "message": "HTTP/1.1" } }
      ]
    }
  },
  "_source": ["message"]
}
```

**Response — HTTP 200**

```json
{
  "hits": {
    "total": { "value": 19058 }
  }
}
```

**Parsed results — Slowest Endpoint Patterns (avg response time):**

| Avg | p95 | Max | Count | Endpoint Pattern |
|-----|-----|-----|-------|-----------------|
| **8,774ms** | 15,496ms | 16,692ms | 74 | `POST /api/v1/namedlists` |
| **5,648ms** | 15,944ms | 16,333ms | 47 | `PATCH /api/v1/namedlists/{id}` |
| **1,972ms** | 16,053ms | 16,239ms | 33 | `PATCH /api/v1/namedlist/refresh/{id}` |
| 120ms | 122ms | 122ms | 2 | `POST /api/v1/rewardpolicies/` |
| 119ms | 129ms | 129ms | 13 | `POST /api/v1/login` |
| 37ms | 43ms | 233ms | 8921 | `POST /api/v1/programs/{id}/publish` |
| 32ms | 89ms | 89ms | 12 | `GET /api/v1/programrulesdatas/{id}` |
| 17ms | 27ms | 89ms | 91 | `GET /api/v1/namedlists/{id}` |
| 17ms | 24ms | 54ms | 322 | `GET /api/v1/segments/{id}` |
| 10ms | 25ms | 25ms | 4 | `GET /api/v1/myaccount/logout` |

**Finding:** All namedlist write operations are consistently slow — not a fluke. 8921 `POST /publish` calls all return 404 (dead program IDs being referenced).

---

## Chat 3 — Building a Reusable Kibana Filter for Slow Responses

### Request 3.1 — Check the `message` Field Mapping

**Purpose:** Understand why `message:/regex/` doesn't work in Kibana — check if analyzed vs keyword.

```
GET /rcx-logs-2026.06.12/_mapping/field/message*
```

**Response — HTTP 200**

```json
{
  "rcx-logs-2026.06.12": {
    "mappings": {
      "doc": {
        "message": {
          "full_name": "message",
          "mapping": {
            "message": {
              "type": "text",
              "fields": {
                "keyword": {
                  "type": "keyword",
                  "ignore_above": 256
                }
              }
            }
          }
        },
        "message.keyword": {
          "full_name": "message.keyword",
          "mapping": {
            "keyword": {
              "type": "keyword",
              "ignore_above": 256
            }
          }
        }
      }
    }
  }
}
```

**Finding:** `message` is a tokenized text field — regex on it matches individual words, not the full string. `message.keyword` stores the full raw string (up to 256 chars) and supports full-string regex.

---

### Request 3.2 — Verify Regex Works on `message.keyword`

**Purpose:** Confirm regex engine works on the keyword field using a known value.

```
GET /rcx-logs-2026.06.12/_search
Content-Type: application/json
```

```json
{
  "size": 1,
  "query": {
    "bool": {
      "must": [
        { "term": { "service.keyword": "crud-api" } },
        { "regexp": { "message.keyword": ".*14890.*" } }
      ]
    }
  },
  "_source": ["message"]
}
```

**Response — HTTP 200**

```json
{
  "hits": {
    "total": { "value": 1 },
    "hits": [
      {
        "_source": {
          "message": "172.16.7.117 - - \"PATCH /api/v1/namedlists/6a2ba0bbc9f86be3958b8704 HTTP/1.1\" 200 571 \"-\" \"-\" \"14890 ms\""
        }
      }
    ]
  }
}
```

**Finding:** Regex on `message.keyword` works correctly. The field stores the full message string.

---

### Request 3.3 — Test Pattern with Incorrect Syntax (Fails)

**Purpose:** Test why `{n,}` quantifier and space-prefixed digit pattern fail.

```
GET /rcx-logs-2026.06.12/_search
Content-Type: application/json
```

```json
{
  "size": 1,
  "query": {
    "regexp": {
      "message.keyword": {
        "value": ".+ [0-9][0-9][0-9][0-9][0-9]* ms.",
        "flags": "COMPLEMENT|EMPTY|INTERSECTION|INTERVAL|ANYSTRING"
      }
    }
  },
  "_source": ["message"]
}
```

**Response — HTTP 200**

```json
{
  "hits": {
    "total": { "value": 0 },
    "hits": []
  }
}
```

**Finding:** Pattern fails because the HTTP access log format has `"14890 ms"` — the digit is preceded by `"` (double quote), not a space. The pattern `.+ ` (space before digits) does not match.

---

### Request 3.4 — Test 4-digit Pattern Across All Services

**Purpose:** Confirm `[0-9][0-9][0-9][0-9] ms` pattern works without `{n,}` quantifier.

```
GET /rcx-logs-2026.06.12/_search
Content-Type: application/json
```

```json
{
  "size": 3,
  "query": {
    "regexp": {
      "message.keyword": ".*[0-9][0-9][0-9][0-9] ms.*"
    }
  },
  "_source": ["message"]
}
```

**Response — HTTP 200**

```json
{
  "hits": {
    "total": { "value": 22 },
    "hits": [
      {
        "_source": {
          "message": "[level-one-transformer, , p:, o:] org.springframework.boot.web.servlet.context.ServletWebServerApplicationContext - Root WebApplicationContext: initialization completed in 2055 ms"
        }
      },
      {
        "_source": {
          "message": "[level-one-transformer, , p:, o:] org.springframework.boot.web.servlet.context.ServletWebServerApplicationContext - Root WebApplicationContext: initialization completed in 2142 ms"
        }
      }
    ]
  }
}
```

**Finding:** Pattern works but returns 22 results across all services, including Spring Boot startup messages. Must filter by `service.keyword: crud-api` to scope results.

---

### Request 3.5 — Final Working Query: All Slow Responses >1000ms for `crud-api`

**Purpose:** Return all crud-api HTTP responses over 1 second using OR of 4-digit and 5-digit patterns.

```
GET /rcx-logs-2026.06.12/_search
Content-Type: application/json
```

```json
{
  "size": 10,
  "query": {
    "bool": {
      "must": [
        { "term": { "service.keyword": "crud-api" } },
        {
          "bool": {
            "should": [
              { "regexp": { "message.keyword": ".*[1-9][0-9][0-9][0-9] ms.*" } },
              { "regexp": { "message.keyword": ".*[1-9][0-9][0-9][0-9][0-9] ms.*" } }
            ]
          }
        }
      ]
    }
  },
  "_source": ["@timestamp", "message"]
}
```

**Pattern logic:**

| Regex pattern | Matches | Duration range |
|---|---|---|
| `[1-9][0-9][0-9][0-9] ms` | 4-digit, non-zero leading | 1000–9999ms |
| `[1-9][0-9][0-9][0-9][0-9] ms` | 5-digit, non-zero leading | 10000–99999ms |

**Response — HTTP 200**

```json
{
  "hits": {
    "total": { "value": 6 },
    "hits": [
      {
        "_source": {
          "@timestamp": "2026-06-12T06:01:46",
          "message": "172.16.7.117 - - \"POST /api/v1/namedlists HTTP/1.1\" 201 531 \"-\" \"-\" \"14366 ms\""
        }
      },
      {
        "_source": {
          "@timestamp": "2026-06-12T06:03:50",
          "message": "172.16.7.117 - - \"PATCH /api/v1/namedlists/6a2ba0bbc9f86be3958b8704 HTTP/1.1\" 200 571 \"-\" \"-\" \"14890 ms\""
        }
      },
      {
        "_source": {
          "@timestamp": "2026-06-12T06:04:04",
          "message": "172.16.7.117 - - \"PATCH /api/v1/namedlist/refresh/6a2ba0bbc9f86be3958b8704 HTTP/1.1\" 200 612 \"-\" \"-\" \"14839 ms\""
        }
      },
      {
        "_source": {
          "@timestamp": "2026-06-12T09:36:55",
          "message": "172.16.7.117 - - \"PATCH /api/v1/namedlists/6a2bd288e6839bef89150bd4 HTTP/1.1\" 200 531 \"-\" \"-\" \"15077 ms\""
        }
      },
      {
        "_source": {
          "@timestamp": "2026-06-12T09:37:10",
          "message": "172.16.7.117 - - \"PATCH /api/v1/namedlists/6a2ba0bbc9f86be3958b8704 HTTP/1.1\" 200 572 \"-\" \"-\" \"14960 ms\""
        }
      },
      {
        "_source": {
          "@timestamp": "2026-06-12T09:37:25",
          "message": "172.16.7.117 - - \"PATCH /api/v1/namedlist/refresh/6a2ba0bbc9f86be3958b8704 HTTP/1.1\" 200 572 \"-\" \"-\" \"14811 ms\""
        }
      }
    ]
  }
}
```

**All 6 slow responses are namedlist operations (~14–15 seconds each):**

| Timestamp | Duration | Method | Endpoint |
|---|---|---|---|
| 2026-06-12T06:01:46 | **14,366ms** | POST  | `/api/v1/namedlists` |
| 2026-06-12T06:03:50 | **14,890ms** | PATCH | `/api/v1/namedlists/{id}` |
| 2026-06-12T06:04:04 | **14,839ms** | PATCH | `/api/v1/namedlist/refresh/{id}` |
| 2026-06-12T09:36:55 | **15,077ms** | PATCH | `/api/v1/namedlists/{id}` |
| 2026-06-12T09:37:10 | **14,960ms** | PATCH | `/api/v1/namedlists/{id}` |
| 2026-06-12T09:37:25 | **14,811ms** | PATCH | `/api/v1/namedlist/refresh/{id}` |

---

## Kibana Discover Query (Copy-paste ready)

```
service:crud-api AND (message.keyword:/.*[1-9][0-9][0-9][0-9] ms.*/ OR message.keyword:/.*[1-9][0-9][0-9][0-9][0-9] ms.*/)
```

> Use **Lucene** mode in Kibana (not KQL). Set time range in the date picker before running.
