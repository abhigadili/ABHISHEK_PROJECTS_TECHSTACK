# MySQL ON DELETE CASCADE

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-on-delete-cascade/ |
| **Category** | MySQL Basics › Modifying data in MySQL |
| **Sample database** | own demo tables `buildings`, `rooms` (lookup query references `classicmodels`) |
| **MySQL version notes** | None stated in source |

## Overview
`ON DELETE CASCADE` is a referential action on a foreign key. When a row in the parent table is deleted, the rows in the child table that point to it are deleted automatically. The source presents it as a more effective alternative to deleting from several related tables with one explicit `DELETE` statement (covered in the previous tutorial).

## MySQL ON DELETE CASCADE example
Model: two tables, `buildings` and `rooms`. A building has one or more rooms; each room belongs to exactly one building and cannot exist without it. This is a one-to-many (1:N) relationship (shown in the source as a database diagram image).

Goal: when a building is deleted, for example

```sql
DELETE FROM buildings 
WHERE building_no = 2;
```

all rooms that belong to building 2 should disappear as well.

### Step 1: Create the parent table `buildings`
```sql
CREATE TABLE buildings (
    building_no INT PRIMARY KEY AUTO_INCREMENT,
    building_name VARCHAR(255) NOT NULL,
    address VARCHAR(255) NOT NULL
);
```

### Step 2: Create the child table `rooms`
```sql
CREATE TABLE rooms (
    room_no INT PRIMARY KEY AUTO_INCREMENT,
    room_name VARCHAR(255) NOT NULL,
    building_no INT NOT NULL,
    FOREIGN KEY (building_no)
        REFERENCES buildings (building_no)
        ON DELETE CASCADE
);
```

Note the `ON DELETE CASCADE` at the end of the foreign key definition.

### Step 3: Insert buildings
```sql
INSERT INTO buildings(building_name,address)
VALUES('ACME Headquaters','3950 North 1st Street CA 95134'),
      ('ACME Sales','5000 North 1st Street CA 95134');
```

### Step 4: Check `buildings`
```sql
SELECT * FROM buildings;
```

The source shows the result as a screenshot: two buildings (numbers 1 and 2).

### Step 5: Insert rooms
```sql
INSERT INTO rooms(room_name,building_no)
VALUES('Amazon',1),
      ('War Room',1),
      ('Office of CEO',1),
      ('Marketing',2),
      ('Showroom',2);
```

### Step 6: Check `rooms`
```sql
SELECT * FROM rooms;
```

The source shows the result as a screenshot: three rooms in building 1 and two rooms in building 2.

### Step 7: Delete building 2
```sql
DELETE FROM buildings 
WHERE building_no = 2;
```

### Step 8: Check `rooms` again
```sql
SELECT * FROM rooms;
```

The source shows the result as a screenshot: only the three building-1 rooms remain; every room referencing building 2 was removed automatically.

### Storage engine requirement
- `ON DELETE CASCADE` only works with storage engines that support foreign keys, such as InnoDB.
- Engines like MyISAM do not support foreign keys, so choose a suitable engine for tables that rely on this action.

## Tips to find tables affected by MySQL ON DELETE CASCADE action
To see which child tables will be affected when you delete from a parent table, query `referential_constraints` in `information_schema`:

```sql
USE information_schema;

SELECT 
    table_name
FROM
    referential_constraints
WHERE
    constraint_schema = 'database_name'
        AND referenced_table_name = 'parent_table'
        AND delete_rule = 'CASCADE'
```

Example: tables linked to `buildings` with a cascading delete rule in the `classicmodels` database:

```sql
USE information_schema;

SELECT 
    table_name
FROM
    referential_constraints
WHERE
    constraint_schema = 'classicmodels'
        AND referenced_table_name = 'buildings'
        AND delete_rule = 'CASCADE'
```

The source shows the result only as a screenshot (the list of child tables with a cascading delete rule on `buildings`; in this demo that is the `rooms` table).

## Key takeaways
- Adding `ON DELETE CASCADE` to a foreign key makes MySQL delete child rows automatically when their parent row is deleted.
- It requires a storage engine with foreign key support, e.g. InnoDB.
- `information_schema.referential_constraints` tells you which tables have cascading deletes from a given parent.

## Additional explanation (not from source)
- The example assumes the `buildings` and `rooms` tables were created in the `classicmodels` database; adjust `constraint_schema` to wherever you created them.
- "Headquaters" is spelled that way in the source data.
