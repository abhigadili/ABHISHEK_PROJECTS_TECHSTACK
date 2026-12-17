# Writing and Reading MySQL BLOB Using JDBC

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-jdbc-tutorial/writing-and-reading-mysql-blob-using-jdbc/ |
| **Category** | MySQL JDBC |
| **Sample database** | mysqljdbc (table `candidates`) |
| **MySQL version notes** | None stated in source |

## Overview

This tutorial demonstrates storing binary data (a PDF file) in a MySQL BLOB column from Java and reading it
back out into a file. It continues from the tutorial on calling stored procedures from JDBC.

## Adding a BLOB column to the candidates table

The demo uses the `candidates` table of the `mysqljdbc` database.

1. Connect to the MySQL server with the command-line client:

   ```bash
   mysql -u root -p
   ```

2. Look at the current structure of `candidates`:

   ```text
   +------------+--------------+------+-----+---------+----------------+
   | Field      | Type         | Null | Key | Default | Extra          |
   +------------+--------------+------+-----+---------+----------------+
   | id         | int          | NO   | PRI | NULL    | auto_increment |
   | first_name | varchar(50)  | NO   |     | NULL    |                |
   | last_name  | varchar(50)  | NO   |     | NULL    |                |
   | dob        | date         | NO   |     | NULL    |                |
   | phone      | varchar(20)  | YES  |     | NULL    |                |
   | email      | varchar(100) | YES  |     | NULL    |                |
   +------------+--------------+------+-----+---------+----------------+
   6 rows in set (0.03 sec)
   ```

   > **Added note (not from source):** the source shows only the output here; a statement such as
   > `DESCRIBE candidates;` produces it.

3. Add a nullable `resume` column of type `LONGBLOB` after `email`:

   ```sql
   ALTER TABLE candidates 
   ADD COLUMN resume LONGBLOB
   NULL AFTER email;
   ```

4. Check the structure again to confirm the new column:

   ```text
   +------------+--------------+------+-----+---------+----------------+
   | Field      | Type         | Null | Key | Default | Extra          |
   +------------+--------------+------+-----+---------+----------------+
   | id         | int          | NO   | PRI | NULL    | auto_increment |
   | first_name | varchar(50)  | NO   |     | NULL    |                |
   | last_name  | varchar(50)  | NO   |     | NULL    |                |
   | dob        | date         | NO   |     | NULL    |                |
   | phone      | varchar(20)  | YES  |     | NULL    |                |
   | email      | varchar(100) | YES  |     | NULL    |                |
   | resume     | longblob     | YES  |     | NULL    |                |
   +------------+--------------+------+-----+---------+----------------+
   7 rows in set (0.05 sec)
   ```

The plan is to load a PDF file's bytes into this `resume` column.

## Writing BLOB data to MySQL database

### Example 1: the `addResume()` method

The method opens the given file and stores its contents in the `resume` column of one candidate:

```java
import java.io.File;
import java.io.FileInputStream;
import java.io.FileNotFoundException;
import java.sql.SQLException;
import java.sql.Date;
import java.sql.Statement;
import java.util.ArrayList;

public class Candidate {
    public static void addResume(int candidateId, String filename) {
        var sql = "UPDATE candidates SET resume = ? WHERE id=?";

        try (var conn = MySQLConnection.connect();
             var stmt = conn.prepareStatement(sql)) {

            // read the file
            var file = new File(filename);
            var input = new FileInputStream(file);

            // set parameters
            stmt.setBinaryStream(1, input);
            stmt.setInt(2, candidateId);

            // store the resume file in database
            stmt.executeUpdate();

        } catch (SQLException | FileNotFoundException e) {
            e.printStackTrace();
        }
    }
}
```

Key points:

- The SQL is an `UPDATE` with two placeholders: the BLOB value and the candidate ID.
- A `FileInputStream` reads the file, and `setBinaryStream()` binds that stream to the first placeholder.
- `executeUpdate()` writes the bytes into the row.
- Both `SQLException` and `FileNotFoundException` are caught in a single multi-catch.

### Example 2: storing `C:/temp/resume.pdf` for candidate 1

```java
public class Main {
    public static void main(String[] args) {
       Candidate.addResume(1, "C:/temp/resume.pdf");
    }
}
```

After running the program, query the table to confirm the column now holds data:

```sql
SELECT id, first_name, LENGTH(resume)
FROM candidates 
WHERE id = 1;
```

**Output:**
```text
+----+------------+----------------+
| id | first_name | length(resume) |
+----+------------+----------------+
|  1 | Carine     |          23817 |
+----+------------+----------------+
1 row in set (0.01 sec)
```

`LENGTH(resume)` reports the size in bytes of the stored BLOB for row 1, showing the file was saved.

## Reading BLOB data from MySQL database

### Example 3: the `getResume()` method

This method selects the `resume` column for a candidate and writes the bytes to a file:

```java
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.sql.SQLException;
import java.sql.Date;
import java.sql.Statement;
import java.util.ArrayList;

public class Candidate {
    public static void getResume(int candidateId, String filename){
        // update sql
        var sql = "SELECT resume FROM candidates WHERE id=?";

        try (var conn = MySQLConnection.connect();
             var stmt = conn.prepareStatement(sql)) {
            // set parameter
            stmt.setInt(1, candidateId);
            var file = new File(filename);

            try(var rs = stmt.executeQuery();
                var output = new FileOutputStream(file)){
                // write binary stream into file
                while (rs.next()) {
                    var input = rs.getBinaryStream("resume");
                    byte[] buffer = new byte[1024];
                    while (input.read(buffer) > 0) {
                        output.write(buffer);
                    }
                }
            } catch (IOException e){
                e.printStackTrace();
            }
        } catch (SQLException  e) {
            e.printStackTrace();
        }
    }
    // ...
}
```

Key points:

- `getBinaryStream("resume")` returns the column's contents as an input stream.
- The stream is copied into a `FileOutputStream` in 1024-byte chunks.
- The inner try-with-resources closes the result set and the output file; I/O errors and SQL errors are
  handled in separate `catch` blocks.

### Example 4: writing the stored BLOB to `C:/temp/resume_blob.pdf`

```java
public class Main {
    public static void main(String[] args){
        Candidate.getResume(1,"C:/temp/resume_blob.pdf");
    }
}
```

Running it creates `resume_blob.pdf` in the `c:/temp` directory; the source states this file matches the PDF
originally inserted into the `resume` column.

## Key takeaways

- Store binary files in a BLOB-type column (here `LONGBLOB`).
- Write a BLOB with `PreparedStatement.setBinaryStream()` and a file input stream.
- Read a BLOB with `ResultSet.getBinaryStream()` and copy the stream into a file.

## Additional explanation (not from source)

- The copy loop in `getResume()` writes the full 1024-byte buffer each time, even when `read()` returned fewer
  bytes, so the last chunk may carry extra trailing bytes. A safer form is
  `int n; while ((n = input.read(buffer)) > 0) { output.write(buffer, 0, n); }`.
- In `addResume()` the `FileInputStream` is not closed; declaring it inside the try-with-resources would close it
  automatically.
