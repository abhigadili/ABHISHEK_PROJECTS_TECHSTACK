# MySQL ALTER TABLE

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-alter-table/ |
| **Category** | MySQL Basics › Working with tables |
| **Sample database** | none - own demo table `vehicles` |
| **MySQL version notes** | None stated in source |

## Overview
`ALTER TABLE` changes an existing table's structure. This tutorial covers adding, modifying, renaming and
dropping columns, and renaming the table.

## Setting up a sample table

```sql
CREATE TABLE vehicles (
    vehicleId INT,
    year INT NOT NULL,
    make VARCHAR(100) NOT NULL,
    PRIMARY KEY(vehicleId)
);
```

(The source shows the resulting table structure as an image.)

## Adding columns

`ALTER TABLE ... ADD` adds one or more columns.

### 1) Add one column

```sql
ALTER TABLE table_name
ADD 
    new_column_name column_definition
    [FIRST | AFTER column_name]
```

- `table_name` - the table receiving the new column(s), written after `ALTER TABLE`.
- `new_column_name` - name of the new column.
- `column_definition` - data type, maximum size and constraints.
- `FIRST | AFTER column_name` - position: as the first column (`FIRST`) or after an existing column
  (`AFTER column_name`). Omit it to append the column at the end.

Add `model` at the end of `vehicles`:

```sql
ALTER TABLE vehicles
ADD model VARCHAR(100) NOT NULL;
```

Show the columns:

```sql
DESCRIBE vehicles;
```

**Output:** shown in the source only as a screenshot - the column list now includes `model`.

### 2) Add several columns

```sql
ALTER TABLE table_name
    ADD new_column_name column_definition
    [FIRST | AFTER column_name],
    ADD new_column_name column_definition
    [FIRST | AFTER column_name],
    ...;
```

Add `color` and `note`:

```sql
ALTER TABLE vehicles
ADD color VARCHAR(50),
ADD note VARCHAR(255);
```

Check the structure:

```sql
DESCRIBE vehicles;
```

**Output:** shown in the source only as a screenshot - `color` and `note` appear at the end of the column list.

## Modifying columns

### 1) Modify one column

```sql
ALTER TABLE table_name
MODIFY column_name column_definition
[ FIRST | AFTER column_name];    
```

It is wise to look at a column's current attributes before changing it. Goal: make `note` a `NOT NULL`
column of at most 100 characters.

Show the columns first:

```sql
DESCRIBE vehicles;
```

**Output:** shown in the source only as a screenshot - the structure before the change.

Change `note`:

```sql
ALTER TABLE vehicles 
MODIFY note VARCHAR(100) NOT NULL;
```

Verify:

```sql
DESCRIBE vehicles;
```

**Output:** shown in the source only as a screenshot - `note` is now `VARCHAR(100)` and `NOT NULL`.

### 2) Modify several columns

```sql
ALTER TABLE table_name
    MODIFY column_name column_definition
    [ FIRST | AFTER column_name],
    MODIFY column_name column_definition
    [ FIRST | AFTER column_name],
    ...;
```

The current columns are shown in the source as a screenshot. Then:

```sql
ALTER TABLE vehicles 
MODIFY year SMALLINT NOT NULL,
MODIFY color VARCHAR(20) NULL AFTER make;
```

- `year` changes from `INT` to `SMALLINT`.
- `color` gets a maximum length of `20`, loses its `NOT NULL` constraint, and moves to just after `make`.

**Output:** the new structure is shown in the source only as a screenshot.

## Renaming a column

```sql
ALTER TABLE table_name
    CHANGE COLUMN original_name new_name column_definition
    [FIRST | AFTER column_name];
```

- Name the table that owns the column.
- After `CHANGE COLUMN`, give the old name, the new name and then the full column definition.
- Optionally use `FIRST` or `AFTER column_name` to reposition it.

Rename `note` to `vehicleCondition`:

```sql
ALTER TABLE vehicles 
CHANGE COLUMN note vehicleCondition VARCHAR(100) NOT NULL;
```

Review:

```sql
DESCRIBE vehicles;
```

**Output:** shown in the source only as a screenshot - `vehicleCondition` replaces `note`.

## Dropping a column

```sql
ALTER TABLE table_name
DROP COLUMN column_name;
```

- The table name follows `ALTER TABLE`.
- The column to remove follows `DROP COLUMN`.

Remove `vehicleCondition`:

```sql
ALTER TABLE vehicles
DROP COLUMN vehicleCondition;
```

## Renaming a table

```sql
ALTER TABLE table_name
RENAME TO new_table_name;
```

- The current table name follows `ALTER TABLE`.
- The new name follows `RENAME TO`.

Rename `vehicles` to `cars`:

```sql
ALTER TABLE vehicles 
RENAME TO cars; 
```

## Key takeaways
- `ALTER TABLE ... ADD` adds columns (optionally positioned with `FIRST` / `AFTER`).
- `ALTER TABLE ... MODIFY` changes a column's definition or position.
- `ALTER TABLE ... CHANGE COLUMN` renames a column (with its full definition).
- `ALTER TABLE ... DROP COLUMN` removes a column.
- `ALTER TABLE ... RENAME TO` renames the table.

## Additional explanation (not from source)
- MySQL 8.0 also offers `ALTER TABLE ... RENAME COLUMN old TO new`, which renames without restating the definition.
