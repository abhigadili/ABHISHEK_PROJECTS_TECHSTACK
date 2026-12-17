# MySQL JDBC Transaction

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-jdbc-tutorial/mysql-jdbc-transaction/ |
| **Category** | MySQL JDBC |
| **Sample database** | mysqljdbc (tables `candidates`, `candidate_skills`) |
| **MySQL version notes** | None stated in source |

## Overview

This tutorial shows how to group several database changes into a single transaction from Java, using the
`commit()` and `rollback()` methods of a JDBC `Connection`. It continues from the earlier tutorial on
inserting data with a JDBC `PreparedStatement`.

## Setting auto-commit mode

- A new connection to MySQL starts with auto-commit turned on (`true`).
- With auto-commit on, every change is made permanent as soon as the statement runs.
- To decide yourself when changes become permanent, switch auto-commit off with `setAutoCommit()` on the
  `Connection` object:

```java
conn.setAutoCommit(false);
```

- Do this right after the connection is opened.
- Once auto-commit is off, two `Connection` methods control the outcome:
  - `commit()` makes the pending changes permanent.
  - `rollback()` discards the pending changes.

## MySQL JDBC transaction example

The goal is to add a new candidate and attach a list of skills to that candidate, all in one transaction:

1. Insert a row into `candidates` and read back the generated ID.
2. Insert the (candidate ID, skill ID) pairs into `candidate_skills`.
3. Commit if everything worked, otherwise roll back.

The source shows the `mysqljdbc` sample database diagram here as an image (tables `candidates`, `skills` and
the linking table `candidate_skills`).

### Example 1: the `addWithSkills()` method of the `Candidate` class

```java
public class Candidate {
    public static void addWithSkills(String firstName, String lastName, Date dob, String email, String phone, int[] skills) {
        Connection conn = null;
        PreparedStatement stmt = null, pstmtAssignment= null;
        ResultSet rs = null;

        try {
            conn = MySQLConnection.connect();

            if(conn == null) return;

            conn.setAutoCommit(false);

            String sql = "INSERT INTO candidates(first_name, last_name, dob, phone, email) VALUES (?, ?, ?, ?, ?)";
            stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);

            stmt.setString(1, firstName);
            stmt.setString(2, lastName);
            stmt.setDate(3, dob);
            stmt.setString(4, phone);
            stmt.setString(5, email);

            int rowAffected = stmt.executeUpdate();

            if (rowAffected == 1) {
                rs = stmt.getGeneratedKeys();
                int candidateId = (rs.next()) ? rs.getInt(1) : 0;

                String sqlPivot = "INSERT INTO candidate_skills(candidate_id, skill_id) VALUES (?, ?)";
                pstmtAssignment = conn.prepareStatement(sqlPivot);

                for (int skillId : skills) {
                    pstmtAssignment.setInt(1, candidateId);
                    pstmtAssignment.setInt(2, skillId);
                    pstmtAssignment.executeUpdate();
                }
                conn.commit();
            } else {
                conn.rollback();
            }
        } catch (SQLException ex) {
            try {
                conn.rollback();
            } catch (SQLException e) {
               e.printStackTrace();
            }
            System.err.println(ex.getMessage());
        } finally {
            try {
                if (rs != null) rs.close();
                if (stmt != null) stmt.close();
                if (pstmtAssignment != null) pstmtAssignment.close();
                if (conn != null) conn.close();
            } catch (SQLException e) {
                System.err.println(e.getMessage());
            }
        }
    }
// ...
}
```

How the method works, step by step:

1. Open a database connection:

   ```java
   conn = MySQLConnection.connect();
   ```

2. Turn auto-commit off:

   ```java
   conn.setAutoCommit(false);
   ```

3. Insert the new candidate row:

   ```java
   int rowAffected = stmt.executeUpdate();
   ```

4. Check `rowAffected`. If the insert did not affect one row, undo the transaction:

   ```java
   conn.rollback();
   ```

   If it succeeded, read the new candidate's ID from the generated keys.
5. Insert the skill rows into `candidate_skills`. When those inserts succeed, make everything permanent:

   ```java
   conn.commit();
   ```

   Otherwise undo it:

   ```java
   conn.rollback();
   ```

6. The `catch (SQLException ex)` block also rolls back if any SQL error is thrown along the way. The `finally`
   block closes the result set, both statements and the connection.

### Example 2: calling `addWithSkills()` from `main()`

```java
import java.sql.Date;

public class Main {
    public static void main(String[] args){
        int[] skills = { 1,2,3 };
        Candidate.addWithSkills(
                "John",
                "Doe",
                Date.valueOf("1990-01-04"),
                "[email protected]",
                "(408) 898-5641",
                skills
        );
    }
}
```

> **Added note (not from source):** the email literal appears as `[email protected]` in the extracted page
> because the website obfuscates email addresses. Judging by the verification output below, the original value
> was `john.d@yahoo.com`.

### Verify the transaction

First, look at the newest row in `candidates`:

```sql
SELECT * FROM candidates 
ORDER BY id desc
LIMIT 1;
```

**Output:**
```text
+-----+------------+-----------+------------+----------------+------------------+----------------+
| id  | first_name | last_name | dob        | phone          | email            | resume         |
+-----+------------+-----------+------------+----------------+------------------+----------------+
| 135 | John       | Doe       | 1990-01-04 | (408) 898-5641 | john.d@yahoo.com | NULL           |
+-----+------------+-----------+------------+----------------+------------------+----------------+
1 row in set (0.00 sec)
```

The new candidate was inserted and received the ID 135.

Second, check the skills linked to candidate 135:

```sql
SELECT * 
FROM candidate_skills 
WHERE candidate_id = 135;
```

**Output:**
```text
+--------------+----------+
| candidate_id | skill_id |
+--------------+----------+
|          135 |        1 |
|          135 |        2 |
|          135 |        3 |
+--------------+----------+
3 rows in set (0.02 sec)
```

All three skill assignments are present, so both the candidate row and its skills were saved together as one
transaction.

## Key takeaways

- JDBC connections to MySQL are in auto-commit mode by default; call `setAutoCommit(false)` right after
  connecting to manage transactions yourself.
- Call `commit()` to make the grouped changes permanent and `rollback()` to cancel them.
- Roll back when an operation reports failure and also inside the `SQLException` handler.

## Additional explanation (not from source)

- `Statement.RETURN_GENERATED_KEYS` tells the driver to make the `AUTO_INCREMENT` value available through
  `getGeneratedKeys()`, which is how the new candidate ID is obtained.
- Transactions only take effect on transactional storage engines such as InnoDB.
