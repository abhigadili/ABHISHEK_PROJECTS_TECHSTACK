# Querying Data From MySQL Using JDBC

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-jdbc-tutorial/querying-data-from-mysql-using-jdbc/ |
| **Category** | MySQL JDBC Tutorial |
| **Sample database** | `candidates` table (JDBC tutorial series) |
| **MySQL version notes** | None stated in source |

## Overview
Query rows with a JDBC `Statement` and read them through a `ResultSet`. Continues from the *Connecting to MySQL Using JDBC Driver* tutorial.

## Steps

1. Create `Candidate.java`.
2. Define the `Candidate` class:

```java
import java.sql.SQLException;

public class Candidate {
    public static void getAll(){
        String sql = "SELECT first_name, last_name, email " +
                "FROM candidates";

        try (var conn = MySQLConnection.connect();
             var stmt  = conn.createStatement();
             var rs    = stmt.executeQuery(sql)) {

            // loop through the result set
            while (rs.next()) {
                System.out.println(
                    rs.getString("first_name") + "\t" +
                    rs.getString("last_name")  + "\t" +
                    rs.getString("email")
                );
            }
        } catch (SQLException ex) {
            System.out.println(ex.getMessage());
        }
    }
}
```

### How it works
1. Import `SQLException` from `java.sql` (handles database errors).
2. Define the class `Candidate`.
3. Define static method `getAll()`.
4. Build the query selecting `first_name`, `last_name`, `email` from `candidates`.
5. In a *try-with-resources* block open the connection via `MySQLConnection.connect()`, create a `Statement`, run `executeQuery(sql)` and keep the `ResultSet` (`rs`). Try-with-resources closes the connection, statement and result set automatically.
6. Loop with `while (rs.next())` and print each column using `rs.getString(...)`.
7. Catch `SQLException` and print its message.

3. Call it from `Main.java`:
```java
public class Main {
    public static void main(String[] args){
        Candidate.getAll();
    }
}
```
**Output (partial, as shown in the source):**
```text
Carine 	Schmitt	carine.s@gmail.com
Jean	King	jean.k@gmail.com
Peter	Ferguson	peter.f@gmail.com
...
```

## Key takeaways
- Use the `Statement` object to execute an SQL query.
