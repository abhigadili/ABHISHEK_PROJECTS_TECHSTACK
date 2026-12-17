# MySQL AFTER INSERT Trigger

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-triggers/mysql-after-insert-trigger/ |
| **Category** | MySQL Triggers |
| **Sample database** | none (own demo tables `members`, `reminders`) |
| **MySQL version notes** | None stated in source |

## Overview
An `AFTER INSERT` trigger fires automatically once a row has been inserted into its table. The tutorial uses one to add rows to a second table whenever rows are inserted into the first.

## Introduction to MySQL AFTER INSERT triggers
Basic syntax:
```sql
CREATE TRIGGER trigger_name
    AFTER INSERT
    ON table_name FOR EACH ROW
        trigger_body
```
1. Name the trigger after `CREATE TRIGGER`.
2. `AFTER INSERT` sets when it fires.
3. Name the table after `ON`.
4. Write the trigger body: one or more statements executed when it fires.

With several statements, use a `BEGIN ... END` block and a temporary delimiter:
```sql
DELIMITER $$

CREATE TRIGGER trigger_name
    AFTER INSERT
    ON table_name FOR EACH ROW
BEGIN
    -- statements
END$$    

DELIMITER ;
```
- In an `AFTER INSERT` trigger the `NEW` values can be read but **not changed**.
- There are no `OLD` values in insert triggers.

The source includes a diagram (image) showing the trigger firing after the row is inserted.

## MySQL AFTER INSERT trigger example

### Setting up sample tables
`members`:
```sql
DROP TABLE IF EXISTS members;

CREATE TABLE members (
    id INT AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255),
    birthDate DATE,
    PRIMARY KEY (id)
);
```
`reminders`, holding reminder messages for members:
```sql
DROP TABLE IF EXISTS reminders;

CREATE TABLE reminders (
    id INT AUTO_INCREMENT,
    memberId INT,
    message VARCHAR(255) NOT NULL,
    PRIMARY KEY (id,memberId)
);
```

### Creating the AFTER INSERT trigger
When a new member has no birth date (`NULL`), the trigger adds a reminder:
```sql
DELIMITER $$

CREATE TRIGGER after_members_insert
AFTER INSERT
ON members FOR EACH ROW
BEGIN
    IF NEW.birthDate IS NULL THEN
        INSERT INTO reminders(memberId, message)
        VALUES(new.id,CONCAT('Hi ', NEW.name, ', please update your date of birth.'));
    END IF;
END$$

DELIMITER ;
```
Parts of the trigger:
- Name:
  ```sql
  CREATE TRIGGER after_members_insert
  ```
- Event and timing:
  ```sql
  AFTER INSERT
  ```
- Table:
  ```sql
  ON members FOR EACH ROW
  ```
- Body: if the member's `birthDate` is `NULL`, insert a reminder row for that member into `reminders`.

### Testing the trigger
Insert two members:
```sql
INSERT INTO members(name, email, birthDate)
VALUES
    ('John Doe', '[email protected]', NULL),
    ('Jane Doe', '[email protected]','2000-01-01');
```
> **Added note (not from source):** `[email protected]` is an e-mail-obfuscation artefact of the downloaded page; the original used ordinary e-mail strings.

Check `members`:
```sql
SELECT * FROM members;    
```
The source shows the result as a screenshot: two rows, John Doe (birth date `NULL`) and Jane Doe (birth date 2000-01-01).

Check `reminders`:
```sql
SELECT * FROM reminders;    
```
The screenshot shows a single reminder row for John Doe asking him to update his date of birth.

Two members were inserted, but only the first had a `NULL` birth date, so the trigger added just one reminder.

## Key takeaways
- An `AFTER INSERT` trigger runs after each inserted row; it can read `NEW` values (not modify them) and has no `OLD` values.
- It is useful for inserting related data into another table after an insert.
