# Updating Data in MySQL Using JDBC PreparedStatement

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-jdbc-tutorial/update-data-in-mysql-using-jdbc-preparedstatement/ |
| **Category** | MySQL JDBC Tutorial |
| **Sample database** | `candidates` table (JDBC tutorial series) |
| **MySQL version notes** | None stated in source |

## Overview
Update rows with a `PreparedStatement`. Continues from *Querying Data From MySQL Using JDBC*.

## Introduction to PreparedStatement
`PreparedStatement` extends `Statement` and adds:
- **Placeholders** (`?`) for parameters, which helps prevent SQL injection.
- **Reuse** of one statement with different parameters.
- **Better performance** through precompilation.

The example adds `changeEmail()` to `Candidate`, updating a candidate's email by ID:

```java
import java.sql.SQLException;

public class Candidate {
    public static void changeEmail(int id, String email) {
        var sql = "UPDATE candidates "
                + "SET email = ? "
                + "WHERE id = ?";

        try (var conn = MySQLConnection.connect();
             var stmt = conn.prepareStatement(sql)) {

            // prepare data for update
            stmt.setString(1, email);
            stmt.setInt(2, id);

            // execute the update
            int rowAffected = stmt.executeUpdate();
            System.out.println("Row affected " + rowAffected);
        } catch (SQLException ex) {
            System.err.println(ex.getMessage());
        }
    }

    // other methods
    // ...
}
```

### How it works
1. Import `SQLException`.
2. Declare static `changeEmail(int id, String email)`.
3. Define the parameterised `UPDATE` query.
4. Connect with `MySQLConnection.connect()` and call `prepareStatement(sql)`; try-with-resources closes both automatically.
5. Bind values with `setString(1, email)` and `setInt(2, id)` (parameter indexes start at 1), then run `executeUpdate()`, which returns the number of affected rows.
6. Catch `SQLException` and print the message to standard error.

Calling it for candidate 1 (the source's email argument is obfuscated in the page):
```java
public class Main {
    public static void main(String[] args){
        Candidate.changeEmail(1,"[email protected]");
    }
}
```
**Output:**
```text
Row affected 1
```

## Key takeaways
- Use `PreparedStatement` with `?` placeholders and `executeUpdate()` to modify data safely.
