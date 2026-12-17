# MySQL Collation

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-collation/ |
| **Category** | MySQL Basics › MySQL globalization |
| **Sample database** | none (own demo database `mydb`, table `t1`) |
| **MySQL version notes** | None stated in source (see added notes: some defaults described are from pre-8.0 versions) |

## Overview
A collation is the set of rules for comparing (and therefore sorting) characters in a character set. This tutorial explains how to inspect collations and how to set character sets and collations at the server, database, table and column levels.

## Introduction to MySQL collation
- A collation belongs to one character set and defines how its characters are compared.
- Every character set has at least one collation, one of which is its default; it may have several. No collation is shared by two character sets.

See each character set's default collation:

```sql
SHOW CHARACTER SET;
```

The source shows the result as a screenshot; the "Default collation" column gives the default collation for each character set.

Naming convention: a collation name starts with its character set name and ends with `_ci` (case-insensitive), `_cs` (case-sensitive) or `_bin` (binary).

List all collations of a particular character set:

```sql
SHOW COLLATION LIKE 'character_set_name%';
```

### Example 1: Collations of latin1
```sql
SHOW COLLATION LIKE 'latin1%';
```

The source shows the list of `latin1` collations as a screenshot. For instance, `latin1_swedish_ci` is the default collation of `latin1`.

## Setting character sets and collations
Character sets and collations can be specified at four levels:
- Server
- Database
- Table
- Column

### 1) Server level
- The source states the server's default character set is `latin1`, so the default collation is `latin1_swedish_ci`. These can be changed when the server starts.
- If only a character set is given at startup, its default collation is used. If both are given, that pair is used for every database created afterwards.

Setting them from the command line:

```bash
>mysqld --character-set-server=utf8 --collation-server=utf8_unicode_cs
```

> **Added note (not from source):** `latin1` was the server default before MySQL 8.0; in MySQL 8.0 the default is `utf8mb4` with `utf8mb4_0900_ai_ci`. Also, MySQL does not ship a `utf8_unicode_cs` collation, so the command above is illustrative; a real value would be e.g. `utf8_unicode_ci`.

### 2) Database level
A new database without explicit settings inherits the server's character set and collation. Override them with `CREATE DATABASE`:

```sql
CREATE DATABASE database_name
CHARACTER SET character_set_name
COLLATE collation_name;
```

or change them with `ALTER DATABASE`:

```sql
ALTER DATABASE database_name
CHARACTER SET character_set_name
COLLATE collation_name;
```

Tables created in the database then default to the database's character set and collation.

### 3) Table level
A table may use a different character set and collation from its database. Set them in `CREATE TABLE`:

```sql
CREATE TABLE table_name(
   ...
)
CHARACTER SET character_set_name
COLLATE collation_name;
```

or in `ALTER TABLE`:

```sql
ALTER TABLE table_name(
  ...
)
CHARACTER SET character_set_name
COLLATE collation_name;
```

### 4) Column level
Columns of type `CHAR`, `VARCHAR` or `TEXT` can have their own character set and collation, different from the table's. Both `CREATE TABLE` and `ALTER TABLE` support this:

```sql
column_name [CHAR | VARCHAR | TEXT] (length)
CHARACTER SET character_set_name
COLLATE collation_name
```

Rules for resolving the effective settings:
- Both character set and collation given: both are used as specified.
- Only a character set given: that set's default collation is used.
- Only a collation given: the character set that the collation belongs to is used.
- Neither given: the defaults (inherited from the next level up) are used.

## Examples of setting character sets and collations

### Example 2: Database with explicit settings
```sql
CREATE DATABASE mydb
CHARACTER SET utf8
COLLATE utf8_unicode_ci;
```

Since both are given explicitly, `mydb` does not inherit the server defaults.

### Example 3: Table that inherits from the database
```sql
USE mydb;
 
CREATE TABLE t1(
    c1 char(25)
);
```

No character set or collation is given for `t1`, so it takes the database's: `utf8` with `utf8_unicode_ci`.

### Example 4: Change the table's settings
```sql
ALTER TABLE t1
CHARACTER SET latin1
COLLATE latin1_german1_ci;
```

According to the source, column `c1` now has `latin1` and `latin1_german1_ci`.

### Example 5: Change only a column's character set
```sql
ALTER TABLE t1
MODIFY c1 VARCHAR(25)
CHARACTER SET latin1;
```

`c1` now uses `latin1`. Does it inherit the table's `latin1_german1_ci` collation? No. Because only a character set was given, the default collation of `latin1` applies, so `c1` gets `latin1_swedish_ci`.

## Key takeaways
- A collation is the comparison rule set for a character set; each character set has a default collation.
- Use `SHOW CHARACTER SET` and `SHOW COLLATION LIKE '...%'` to inspect them.
- Character sets and collations can be set for the server, a database, a table and a column, with lower levels overriding higher ones.

## Reference (from source)
- https://dev.mysql.com/doc/refman/8.0/en/charset.html – MySQL character set support
- http://collation-charts.org/mysql60/ – MySQL collation charts

## Additional explanation (not from source)
- `ALTER TABLE ... CHARACTER SET ... COLLATE ...` changes only the table's default for new columns; existing columns keep their settings. To convert existing columns use `ALTER TABLE t1 CONVERT TO CHARACTER SET ... COLLATE ...`. So the source's claim in Example 4 holds only if the column is converted.
- The `ALTER TABLE table_name( ... )` form in the table-level syntax is schematic; real `ALTER TABLE` does not wrap options in parentheses.
