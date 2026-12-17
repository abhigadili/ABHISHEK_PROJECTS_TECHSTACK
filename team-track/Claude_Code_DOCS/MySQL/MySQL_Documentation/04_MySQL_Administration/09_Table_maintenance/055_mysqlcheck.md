# A Guide to mysqlcheck for Optimal Performance

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysqlcheck/ |
| **Category** | MySQL Administration › Table maintenance |
| **Sample database** | classicmodels |
| **MySQL version notes** | None stated in source |

## Overview
`mysqlcheck` is a command-line tool shipped with the MySQL client that checks, repairs, analyzes and optimizes
tables. Internally it issues `CHECK TABLE`, `REPAIR TABLE`, `ANALYZE TABLE` and `OPTIMIZE TABLE` statements.

## Introduction to the mysqlcheck program

It is part of the default MySQL client installation, so if MySQL is installed you already have it. To use it,
open Command Prompt (Windows) or a terminal (macOS/Linux) and run `mysqlcheck` with the options you need:

```bash
mysqlcheck [options] db_name [tables]
```

- `options` – choose the action (check, repair, analyze, optimize) and connection settings.
- `db_name` – the database to work on.
- `tables` – optionally, specific tables in that database.

## mysqlcheck examples

The examples rely on the default `client` login path (see `mysql_config_editor`). Without one, add these options
to every command; `mysqlcheck` will then prompt for root's password:

```bash
-u root -p
```

### Example 1: Check one table

```bash
mysqlcheck classicmodels employees
```

**Output:**
```text
classicmodels.employees                            OK
```

The `employees` table has no problems.

### Example 2: Check all tables in a database

```bash
mysqlcheck classicmodels
```

**Output:**
```text
classicmodels.customers                            OK
classicmodels.employees                            OK
classicmodels.offices                              OK
classicmodels.orderdetails                         OK
classicmodels.orders                               OK
classicmodels.payments                             OK
classicmodels.productlines                         OK
classicmodels.products                             OK
```

### Example 3: Check every table in every database

Includes the system databases (`sys`, `mysql`, `information_schema`, `performance_schema`):

```bash
mysqlcheck --all-databases
```

### Example 4: Choosing an action

| Action | Option |
|---|---|
| Analyze | `--analyze` or `-a` |
| Check | `--check` or `-c` |
| Repair | `--repair` or `-r` |
| Optimize | `--optimize` or `-o` |

Analyze all tables in `classicmodels`:

```bash
mysqlcheck -a classicmodels
```

## Key takeaways
- `mysqlcheck` maintains table integrity and performance by checking, repairing, analyzing and optimizing tables
  from the command line.
- With no action option it checks tables; `-a`, `-c`, `-r`, `-o` select the action.
