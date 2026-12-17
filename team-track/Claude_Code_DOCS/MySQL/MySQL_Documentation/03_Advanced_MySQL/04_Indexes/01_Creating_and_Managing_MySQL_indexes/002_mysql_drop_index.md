# MySQL DROP INDEX

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-index/mysql-drop-index/ |
| **Category** | MySQL Indexes › Creating and Managing MySQL indexes |
| **Sample database** | none (own demo tables `leads`, `t`) |
| **MySQL version notes** | None stated in source |

## Overview
`DROP INDEX` removes an existing index from a table. Optional clauses control the algorithm used and how
much concurrent access is allowed while the index is removed.

## Introduction to MySQL DROP INDEX statement
```sql
DROP INDEX index_name 
ON table_name
[algorithm_option | lock_option];
```

- After `DROP INDEX`, name the index to remove.
- After `ON`, name the table it belongs to.

### Algorithm
`algorithm_option` selects how the removal is carried out:

```sql
ALGORITHM [=] {DEFAULT|INPLACE|COPY}
```

- `COPY` – MySQL copies the table row by row into a new table and drops the index on that new table.
  While copying, concurrent data changes such as `INSERT` and `UPDATE` are not allowed.
- `INPLACE` – the table is rebuilt where it is, without making a copy. MySQL holds an exclusive metadata
  lock on the table during the preparation and execution phases, but concurrent DML statements can still
  run alongside the removal.
- The clause is optional. When omitted, MySQL uses `INPLACE`, falling back to `COPY` if `INPLACE` is not
  supported. `DEFAULT` behaves the same as leaving the clause out.

> **Added note (not from source):** the exclusive metadata lock is taken only briefly at the start and end
> of an `INPLACE` operation; in between, concurrent DML is permitted, which is what makes it "online".

### Lock
`lock_option` sets how much reading and writing other sessions may do during the removal:

```sql
LOCK [=] {DEFAULT|NONE|SHARED|EXCLUSIVE}
```

- `DEFAULT` – the most concurrency the chosen algorithm allows: concurrent reads and writes if possible,
  otherwise concurrent reads only, otherwise exclusive access.
- `NONE` – concurrent reads and writes; MySQL returns an error if this is not supported.
- `SHARED` – concurrent reads but no writes; error if not supported.
- `EXCLUSIVE` – exclusive access, no concurrency.

## MySQL DROP INDEX statement examples

### Example 1: Demo table
```sql
CREATE TABLE leads(
    lead_id INT AUTO_INCREMENT,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    information_source VARCHAR(255),
    INDEX name(first_name,last_name),
    UNIQUE email(email),
    PRIMARY KEY(lead_id)
);
```

### Example 2: Drop the `name` index
```sql
DROP INDEX name ON leads;
```

### Example 3: Drop the `email` index with an explicit algorithm and lock
```sql
DROP INDEX email ON leads
ALGORITHM = INPLACE 
LOCK = DEFAULT;
```

## MySQL DROP PRIMARY KEY index
The primary key's index is named `PRIMARY`. Since `PRIMARY` is a reserved word (the source misspells it as
"reversed"), it must be quoted with backticks:

```sql
DROP INDEX `PRIMARY` ON table_name;
```

### Example 4: Drop a primary key index
```sql
CREATE TABLE t(
    pk INT PRIMARY KEY,
    c VARCHAR(10)
);
```

```sql
DROP INDEX `PRIMARY` ON t;
```

## Key takeaways
- `DROP INDEX index_name ON table_name` removes an index.
- Use ``DROP INDEX `PRIMARY` ON table_name`` to remove the primary key index.
- `ALGORITHM` (`COPY`/`INPLACE`/`DEFAULT`) and `LOCK` (`DEFAULT`/`NONE`/`SHARED`/`EXCLUSIVE`) are optional
  tuning clauses.
