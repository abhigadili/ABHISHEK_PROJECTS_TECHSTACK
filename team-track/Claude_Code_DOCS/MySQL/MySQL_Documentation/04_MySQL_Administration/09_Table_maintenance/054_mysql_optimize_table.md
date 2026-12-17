# MySQL OPTIMIZE TABLE Statement

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-optimize-table/ |
| **Category** | MySQL Administration › Table maintenance |
| **Sample database** | none (placeholder `<table_name>`; outputs show demo tables `test.text_data`, `test.t`) |
| **MySQL version notes** | None stated in source |

## Overview
`OPTIMIZE TABLE` reorganizes how a table's data is physically stored, reclaiming unused space and making access
to the table faster.

## When OPTIMIZE TABLE is useful
- **Frequent deletes/updates** – heavy modification fragments the data; optimizing rearranges storage and removes
  wasted space.
- **Variable-length rows** – columns like `VARCHAR`, `TEXT` and `BLOB` tend to fragment over time; optimizing
  lowers the storage overhead.
- **Large swings in data volume** – if a database grows and shrinks significantly, running `OPTIMIZE TABLE`
  periodically keeps storage efficient.

In short, it tightens up the table's storage and can speed up queries. It supports InnoDB, MyISAM and ARCHIVE tables.

## OPTIMIZE TABLE examples

### Example 1: Optimizing a MyISAM table

For MyISAM tables, `OPTIMIZE TABLE`:
- repairs the table if it contains deleted or split rows,
- sorts the index pages if they are unsorted,
- updates the table statistics if they are out of date.

Step 1 – inspect the table status:

```sql
SHOW TABLE STATUS LIKE '<table_name>'\G
```

**Output:**
```text
*************************** 1. row ***************************
           Name: <table_name>
         Engine: MyISAM
        Version: 10
     Row_format: Dynamic
           Rows: 5000
 Avg_row_length: 44
    Data_length: 440000
Max_data_length: 281474976710655
   Index_length: 105472
      Data_free: 220000
 Auto_increment: 10001
    Create_time: 2023-11-21 07:34:39
    Update_time: 2023-11-21 07:38:43
     Check_time: NULL
      Collation: utf8mb4_0900_ai_ci
       Checksum: NULL
 Create_options:
        Comment:
1 row in set (0.00 sec)
```

Two columns matter for optimization:
- `Data_length` – space taken by all rows, including overhead such as row headers.
- `Data_free` – free (unused) bytes in the data file; roughly how much `OPTIMIZE TABLE` could reclaim.

Step 2 – optimize the table:

```sql
OPTIMIZE TABLE <table_name>;
```

**Output:**
```text
+----------------+----------+----------+----------+
| Table          | Op       | Msg_type | Msg_text |
+----------------+----------+----------+----------+
| test.text_data | optimize | status   | OK       |
+----------------+----------+----------+----------+
1 row in set (0.05 sec)
```

`Msg_text` = `OK` means the optimization succeeded.

Step 3 – check the status again:

```sql
SHOW TABLE STATUS LIKE '<table_name>'\G
```

**Output:**
```text
*************************** 1. row ***************************
           Name: <table_name>
         Engine: MyISAM
        Version: 10
     Row_format: Dynamic
           Rows: 5000
 Avg_row_length: 44
    Data_length: 440000
Max_data_length: 281474976710655
   Index_length: 105472
      Data_free: 0
 Auto_increment: 10001
    Create_time: 2023-11-21 08:03:12
    Update_time: 2023-11-21 08:03:41
     Check_time: NULL
      Collation: utf8mb4_0900_ai_ci
       Checksum: NULL
 Create_options:
        Comment:
1 row in set (0.00 sec)
```

For a table that was fragmented, `Data_free` drops to `0` after optimizing.

### Example 2: Optimizing an InnoDB table

Running `OPTIMIZE TABLE` on an InnoDB table returns:

**Output:**
```text
+--------+----------+----------+-------------------------------------------------------------------+
| Table  | Op       | Msg_type | Msg_text                                                          |
+--------+----------+----------+-------------------------------------------------------------------+
| test.t | optimize | note     | Table does not support optimize, doing recreate + analyze instead |
| test.t | optimize | status   | OK                                                                |
+--------+----------+----------+-------------------------------------------------------------------+
2 rows in set (0.05 sec)
```

The note

```text
Table does not support optimize, doing recreate + analyze instead
```

means InnoDB is not optimized the MyISAM way. Instead MySQL:
1. creates a new, empty table;
2. copies every row of the original into it;
3. removes the original and renames the new table in its place;
4. runs `ANALYZE` to collect fresh statistics.

**Caution:** avoid running `OPTIMIZE TABLE` on a large InnoDB table when disk space is low; rebuilding the table
needs extra space and may exhaust the disk.

## Key takeaways
- `OPTIMIZE TABLE` reorganizes physical table storage to cut disk usage and improve query time.
- For MyISAM it repairs, sorts indexes and updates statistics; watch `Data_free` in `SHOW TABLE STATUS`.
- For InnoDB it rebuilds the table and analyzes it, which needs free disk space.
