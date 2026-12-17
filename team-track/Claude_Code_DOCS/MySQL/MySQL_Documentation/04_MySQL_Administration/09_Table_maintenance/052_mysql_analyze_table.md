# MySQL ANALYZE TABLE Statement

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-analyze-table/ |
| **Category** | MySQL Administration › Table maintenance |
| **Sample database** | classicmodels (`customers`) |
| **MySQL version notes** | None stated in source |

## Overview
`ANALYZE TABLE` refreshes a table's statistics so that the query optimizer works with accurate, current information.

## Introduction to the ANALYZE TABLE statement

- The query optimizer builds execution plans using table statistics, which let it estimate how many rows match a
  given condition.
- These statistics can drift out of date, for example after many inserts, updates or deletes.
- With stale statistics the optimizer may choose a poor plan, which can seriously hurt performance.
- `ANALYZE TABLE` recalculates the statistics so planning is based on correct data.

The statement performs a key distribution analysis:

```sql
ANALYZE TABLE table_name [, table_name];
```

- `table_name` – the table to analyze; separate several tables with commas.

The key distribution analysis describes how key values are spread across the table; the optimizer uses it when
deciding how to perform joins and which indexes to use.

`ANALYZE TABLE` supports only `InnoDB`, `NDB` and `MyISAM` tables.

## Example: analyzing the customers table

Log in as root (you will be prompted for the password):

```bash
mysql -u root -p
```

Switch to `classicmodels`:

```sql
use classicmodels;
```

Analyze `customers`:

```sql
analyze table customers;
```

**Output:**
```text
+-------------------------+---------+----------+----------+
| Table                   | Op      | Msg_type | Msg_text |
+-------------------------+---------+----------+----------+
| classicmodels.customers | analyze | status   | OK       |
+-------------------------+---------+----------+----------+
1 row in set (0.01 sec)
```

Result columns:
- `Table` – the analyzed table.
- `Op` – `analyze` or `histogram`.
- `Msg_type` – message type: `status`, `error`, `info`, `note` or `warning`.
- `Msg_text` – an informational message.

## Key takeaways
- Run `ANALYZE TABLE` so the optimizer has accurate, current statistics and can choose good execution plans,
  especially after heavy data changes.

## Additional explanation (not from source)
- `Op` shows `histogram` when you use `ANALYZE TABLE ... UPDATE HISTOGRAM ON col` (MySQL 8.0+) to build column
  histograms.
