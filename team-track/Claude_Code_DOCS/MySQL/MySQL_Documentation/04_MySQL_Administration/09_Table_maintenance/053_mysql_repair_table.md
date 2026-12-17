# MySQL REPAIR TABLE Statement

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-repair-table/ |
| **Category** | MySQL Administration › Table maintenance |
| **Sample database** | none (placeholder table `sample_table`) |
| **MySQL version notes** | None stated in source |

## Overview
Tables can become corrupted through hardware faults, unclean shutdowns or software bugs. `REPAIR TABLE` attempts
to fix such tables. It only supports tables using the `MyISAM`, `ARCHIVE` or `CSV` storage engines.

## Syntax

```sql
REPAIR TABLE table_name [, table_name] ... 
[QUICK] [EXTENDED] [USE_FRM];
```

- `table_name` – the table to repair; several tables can be repaired in one statement.
- `QUICK` – the default; a fast repair that is enough in most situations.
- `EXTENDED` – a more thorough repair that takes longer but can fix more complicated problems.
- `USE_FRM` – rebuilds the `.frm` file; useful when the table definition file is damaged.

## REPAIR TABLE examples

### Example 1: Quick repair (default)

```sql
REPAIR TABLE sample_table;
```

Same as specifying `QUICK` explicitly:

```sql
REPAIR TABLE sample_table QUICK;
```

### Example 2: Extended repair

```sql
REPAIR TABLE sample_table EXTENDED;
```

### Example 3: Recreate a corrupted table definition file

If the `.frm` file is suspected to be corrupt:

```sql
REPAIR TABLE sample_table USE_FRM;
```

## Important notes

### Back up before repairing
Always take a backup first: in some situations `REPAIR TABLE` can lose data.

### Table lock
The table is locked while it is being repaired, so other queries against it wait until the repair finishes.

### Storage engines
Only MyISAM, CSV and ARCHIVE tables are supported; other engines are not.

### Replication
Repairs made on the original (source) tables are not carried over to replicas.

## Key takeaways
- `REPAIR TABLE` fixes possibly corrupted MyISAM, ARCHIVE and CSV tables, with `QUICK` (default), `EXTENDED`
  or `USE_FRM` modes.
- Back up first, expect the table to be locked, and remember replicas are not repaired automatically.

## Additional explanation (not from source)
- InnoDB tables cannot be repaired with `REPAIR TABLE`; InnoDB recovers itself on restart, and `.frm` files no
  longer exist in MySQL 8.0 (the data dictionary replaced them).
