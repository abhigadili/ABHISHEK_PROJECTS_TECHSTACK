# MySQL BLOB

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-blob/ |
| **Category** | MySQL Basics › MySQL data types |
| **Sample database** | none (own demo table `images`) |
| **MySQL version notes** | None stated in source (example output comes from a MySQL Server 8.0 install on Windows) |

## Overview
A BLOB (Binary Large Object) column holds large binary data such as images, audio or video, so it can be stored in
and retrieved from the database.

## Introduction to BLOB
MySQL has four BLOB types:

- **TINYBLOB**: up to 255 bytes.
- **BLOB**: up to 65,535 bytes.
- **MEDIUMBLOB**: up to 16,777,215 bytes.
- **LONGBLOB**: up to 4,294,967,295 bytes.

Choose the type according to the size of the binary data you expect to store.

## BLOB example

### Step 1: Create a table with a BLOB column
```sql
CREATE TABLE images (
   id INT PRIMARY KEY AUTO_INCREMENT,
   title VARCHAR(255) NOT NULL,
   image_data LONGBLOB NOT NULL
);
```

### Step 2: Check `secure_file_priv`
```sql
SELECT @@secure_file_priv;
```

**Output:**
```text
+------------------------------------------------+
| @@secure_file_priv                             |
+------------------------------------------------+
| C:\ProgramData\MySQL\MySQL Server 8.0\Uploads\ |
+------------------------------------------------+
1 row in set (0.00 sec)
```

The `secure_file_priv` system variable limits the server directories from which `LOAD_FILE()` may read. A file
outside that location makes `LOAD_FILE()` return `NULL`.

### Step 3: Load an image file into the table
```sql
INSERT INTO images (title,image_data) 
VALUES ('MySQL tutorial', LOAD_FILE('C:/ProgramData/MySQL/MySQL Server 8.0/Uploads/logo.png'));
```

- Replace the path with the absolute path of your own image file.
- On Windows, write the path with forward slashes (`/`) instead of backslashes (`\`).

### Step 4: Read the data back
```sql
SELECT * FROM images;
```

(The source shows no output for this query.)

## BLOBs from application code
In practice, applications written in Python, PHP, Java and similar languages usually read the file on the client
side and write it into the BLOB column. The source links to separate tutorials:

- PHP BLOB
- Python BLOB
- Java BLOB

## Key takeaways
- Use the BLOB types to store large binary data in the database.
- `LOAD_FILE()` can load a server-side file into a BLOB, but only from the directory allowed by `secure_file_priv`.

## Additional explanation (not from source)
- `LOAD_FILE()` also needs the `FILE` privilege, and the file must be readable by the server and smaller than
  `max_allowed_packet`; otherwise it returns `NULL`, which the `NOT NULL` column would reject.
