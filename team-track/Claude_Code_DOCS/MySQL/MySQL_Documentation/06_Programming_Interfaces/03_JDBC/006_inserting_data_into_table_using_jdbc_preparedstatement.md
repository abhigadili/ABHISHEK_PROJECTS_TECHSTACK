# Inserting Data into Table using JDBC PreparedStatement

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-jdbc-tutorial/mysql-jdbc-insert/ |
| **Category** | MySQL JDBC Tutorial |
| **Sample database** | `candidates` table (JDBC tutorial series) |
| **MySQL version notes** | None stated in source |

## Overview
Insert a row with a `PreparedStatement` and retrieve its auto-generated ID. Continues from *Updating Data in MySQL Using JDBC PreparedStatement*.

```java
import java.sql.SQLException;
import java.sql.Date;
import java.sql.Statement;

public class Candidate {
    public static int add(String firstName,String lastName,Date dob, String email, String phone) {
        int id = 0;

        String sql = "INSERT INTO candidates(first_name,last_name,dob,phone,email) VALUES(?,?,?,?,?)";

        try (var conn = MySQLConnection.connect();
             var stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {

            // set parameters for statement
            stmt.setString(1, firstName);
            stmt.setString(2, lastName);
            stmt.setDate(3, dob);
            stmt.setString(4, phone);
            stmt.setString(5, email);

            int rowAffected = stmt.executeUpdate();
            if(rowAffected == 1)
            {
                // get candidate id
                var rs = stmt.getGeneratedKeys();
                if(rs.next()){
                    id = rs.getInt(1);
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }

        return id;
    }
}
```

### How it works
1. Import `SQLException`, `Date` and `Statement` from `java.sql`.
2. Define `add()` taking the candidate's columns (the source says "six parameters" but the signature has five: first name, last name, date of birth, email, phone).
3. Initialise `id = 0`.
4. Define the parameterised `INSERT`.
5. Connect and prepare the statement with `Statement.RETURN_GENERATED_KEYS` so the auto-increment key can be read back.
6. Bind the five parameters (note the SQL column order puts `phone` before `email`, matching `setString(4, phone)`, `setString(5, email)`).
7. Run `executeUpdate()`.
8. If one row was affected, call `getGeneratedKeys()` and read the new ID with `rs.getInt(1)`.
9. Return the ID.

Calling it from `Main` (the source's email is obfuscated on the page):
```java
import java.sql.Date;

public class Main {
    public static void main(String[] args){
        int id = Candidate.add("Jane", "Smith", Date.valueOf("1982-12-31"),"[email protected]","(408)-111-2222");
        System.out.println("The inserted id is " + id);
    }
}
```
**Output:**
```text
The inserted id is 134
```

## Key takeaways
- Use `PreparedStatement` with `RETURN_GENERATED_KEYS` to insert a row and obtain its generated ID.
