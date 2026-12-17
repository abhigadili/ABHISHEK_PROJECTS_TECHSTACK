# MySQL Disable Foreign Key Checks

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-disable-foreign-key-checks/ |
| **Category** | MySQL Basics › MySQL constraints |
| **Sample database** | classicmodels database used as the working schema; own demo tables `countries`, `cities` |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial shows how to switch foreign key constraint checking off and on in MySQL, and why you might want to.

Reasons to disable the checks:
- **Loading data**: with checks off, you can fill parent and child tables in any order. With checks on, parents
  must be loaded before children, which is tedious.
- **Dropping tables**: while checks are on, a table referenced by a foreign key cannot be dropped.

Disable checks by setting the `foreign_key_checks` variable to 0:

```sql
SET foreign_key_checks = 0;
```

Enable them again by setting it to 1:

```sql
SET foreign_key_checks = 1;
```

Turning the checks back on does **not** validate data already in the tables. Rows inserted while checks were off
are not re-examined for consistency.

## Example: inserting while checks are disabled

### Step 1–2: Create the tables
```sql
CREATE TABLE countries(
    country_id INT AUTO_INCREMENT,
    country_name VARCHAR(255) NOT NULL,
    PRIMARY KEY(country_id)
);
```

```sql
CREATE TABLE cities(
    city_id INT AUTO_INCREMENT,
    city_name VARCHAR(255) NOT NULL,
    country_id INT NOT NULL,
    PRIMARY KEY(city_id),
    FOREIGN KEY(country_id) 
		REFERENCES countries(country_id)
);
```

`cities.country_id` has a foreign key that references `countries.country_id`.

### Step 3: Insert a city whose country doesn't exist
```sql
INSERT INTO cities(city_name, country_id)
VALUES('New York',1);
```

**Output (error):**
```text
Error Code: 1452. Cannot add or update a child row: a foreign key constraint fails (`classicmodels`.`cities`, CONSTRAINT `cities_ibfk_1` FOREIGN KEY (`country_id`) REFERENCES `countries` (`country_id`))
```

### Step 4–5: Disable checks and retry
```sql
SET foreign_key_checks = 0;
```

```sql
INSERT INTO cities(city_name, country_id)
VALUES('New York',1);
```

The insert now succeeds. Check the table:

```sql
SELECT * FROM cities;
```

The source showed the result as a screenshot: one row, New York, with `country_id` 1.

### Step 6: Re-enable checks
```sql
SET foreign_key_checks = 1;
```

MySQL does not go back and validate the existing `cities` row, but from now on it rejects any insert or update that
violates the constraint.

### Step 7: Make the data consistent
Add the missing parent row with `country_id` 1:

```sql
INSERT INTO countries(country_id, country_name)
VALUES(1,'USA');
```

## Dropping tables that have foreign key constraints
Try to drop `countries`, which `cities` references:

```sql
DROP TABLE countries;
```

**Output (error):**
```text
Error Code: 3730. Cannot drop table 'countries' referenced by a foreign key constraint 'cities_ibfk_1' on table 'cities'.
```

Two ways around this:
- Drop `cities` (the child) first, then `countries`.
- Disable foreign key checks and drop the tables in whatever order you like.

The tutorial demonstrates the second option:

```sql
SET foreign_key_checks = 0;
```

```sql
DROP TABLE countries;
DROP TABLE cities;
```

Both drops succeed. Then turn the checks back on:

```sql
SET foreign_key_checks = 1;
```

## Key takeaways
- `SET foreign_key_checks = 0` disables foreign key checks; `SET foreign_key_checks = 1` re-enables them.
- Re-enabling does not re-validate existing data, so make the data consistent yourself.

## Additional explanation (not from source)
- `SET foreign_key_checks` without `GLOBAL` affects only the current session.
