# Backend Services Overview

> Source: [Backend Services Overview and Usage - Confluence](https://loyaltymethods.atlassian.net/wiki/spaces/rcxdev/pages/2641854468/Backend+Services+Overview+and+Usage)

## Event Publishers (EP)

### Overview
The Event Publisher service reads oplog documents from MongoDB and publishes them onto Kafka topics. It uses the Helix Framework for dynamic partitioning to read documents concurrently.

### How It Works
1. Service reads the config variable `NS_FILTER` to determine which MongoDB collection to read from
2. Reads oplog (operations log) entries for that collection
3. Publishes documents to the Kafka topic specified by `TOPIC_NAME`

### Configuration
| Variable | Purpose | Example |
|----------|---------|---------|
| `TOPIC_NAME` | Kafka topic to publish to | `member-handler-queue` |
| `NS_FILTER` | MongoDB collection to filter | `members` |
| `CHECK_POINT_DB_URL` | MongoDB URL for checkpointing | `mongodb://...` |
| `OPLOG_DB_URL` | MongoDB URL for reading oplog | `mongodb://...` |

- **Config Git repo:** `rcx-event-publisher-config: develop`
- **Image name:** `jep`
- **Java Version:** 11

### Related: Oplog Count Reduction Activity
During deployments, an oplog reduction activity is performed to minimize the volume of oplog entries event publishers need to process on startup.

---

## Event Publisher Change Stream (EPCS)

### Overview
The EPCS service reads documents from MongoDB via **Change Streams** (write operation events). This is the newer, preferred approach over oplog-based Event Publishers.

### How It Works
1. Filters collections based on `NS_FILTER` config variable
2. Uses Helix Framework for dynamic partitioning and concurrent processing
3. Publishes documents to the Kafka topic specified by `TOPIC_NAME`

### Key Difference from EP
- **EP (legacy):** Reads raw oplog entries directly
- **EPCS (current):** Uses MongoDB Change Streams API, which is more reliable and officially supported

---

## Child Services

### Activity History Stream (AHS)
- Real-time activity history processing via streaming
- [Confluence](https://loyaltymethods.atlassian.net/wiki/spaces/rcxdev/pages/2670723077/Activity+History+Stream+AHS)

### Activity History Rest (AHR)
- Activity history access via REST API
- [Confluence](https://loyaltymethods.atlassian.net/wiki/spaces/rcxdev/pages/2676162674/Activity+History+Rest+AHR)

### Why Do We Reduce Oplog Before Starting EPs?
- Explanation of the oplog reduction process during deployments
- [Confluence](https://loyaltymethods.atlassian.net/wiki/spaces/rcxdev/pages/3521216939/Why+Do+We+Reduce+Oplog+Before+Starting+EPs)

---

## Related Documentation

| Resource | Link |
|----------|------|
| Integration Services Overview and Usage | [Confluence](https://loyaltymethods.atlassian.net/wiki/spaces/rcxdev/pages/2634449136/Integration+Services+Overview+and+Usage) |
| Data Flow Diagrams | [Confluence](https://loyaltymethods.atlassian.net/wiki/spaces/rcxdev/pages/2655223809/Data+Flow+Diagrams) |
| Event System | [Confluence](https://loyaltymethods.atlassian.net/wiki/spaces/rcxdev/pages/2571304976/Event+System) |
