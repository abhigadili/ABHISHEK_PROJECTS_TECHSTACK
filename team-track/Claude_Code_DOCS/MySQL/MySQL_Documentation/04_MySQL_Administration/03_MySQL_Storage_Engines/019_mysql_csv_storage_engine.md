# MySQL CSV Storage Engine

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-csv-storage-engine/ |
| **Category** | MySQL Administration › MySQL Storage Engines |
| **Sample database** | none (own demo table `contacts`) |
| **MySQL version notes** | None stated in source |

## Overview
The CSV engine keeps a table's data in a plain-text comma-separated values file. It is handy when other
applications need to read the table data directly in CSV form.

Limitations to keep in mind:
- **No indexes** – queries on large tables are slow.
- **No transactions** – not a good fit where data integrity is critical.

## Checking engine support
```sql
SELECT 
  engine, 
  support 
FROM 
  information_schema.engines 
ORDER BY 
  engine;
```
**Output:**
```text
+--------------------+---------+
| engine             | support |
+--------------------+---------+
| ARCHIVE            | YES     |
| BLACKHOLE          | YES     |
| CSV                | YES     |
| FEDERATED          | NO      |
| InnoDB             | DEFAULT |
| MEMORY             | YES     |
| MRG_MYISAM         | YES     |
| MyISAM             | YES     |
| ndbcluster         | NO      |
| ndbinfo            | NO      |
| PERFORMANCE_SCHEMA | YES     |
+--------------------+---------+
11 rows in set (0.01 sec)
```
`engine` names each engine; `support` says whether it is available.

## MySQL CSV storage engine example

### 1) Create a CSV table
Set `ENGINE` to `CSV`:
```sql
CREATE TABLE contacts(
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL
) ENGINE = CSV;
```
CSV tables cannot have an `AUTO_INCREMENT` column.

MySQL creates two files in the database directory:
- **Data file** – named after the table with a `.CSV` extension; holds the rows as comma-separated values.
- **Metafile** – same name with a `.CSM` extension; stores the table's state and row count.

For `contacts` these are `contacts.CSV` (the data) and the metafile (the source writes `contact.CSM` here and
`contacts.CSM` later; the file is named after the table, i.e. `contacts.CSM`).

### 2) Insert rows
```sql
INSERT INTO contacts (name, email) 
VALUES 
  ('john', '[email protected]'), 
  ('jane', '[email protected]');
```
New rows are appended to `contacts.CSV`, and `contacts.CSM` is updated.

> **Coverage note:** the extracted source text has its e-mail addresses replaced by the placeholder
> `[email protected]` (an e-mail obfuscation artefact of the downloaded page). They are reproduced as found; one
> output row shows the real address `jane@test.com`.

### 3) Query the table
```sql
SELECT 
  name, 
  email 
FROM 
  contacts;
```
**Output:**
```text
+------+---------------+
| name | email         |
+------+---------------+
| john | [email protected] |
| jane | jane@test.com |
+------+---------------+
2 rows in set (0.00 sec)
```

Opening `contacts.csv` in the data directory shows the same records:
```text
"john","[email protected]"
"jane","[email protected]"
```

## Key takeaways
- The CSV engine stores each table's data in a CSV file named after the table.
- Use it when scripts or applications need to consume table data as CSV directly.
