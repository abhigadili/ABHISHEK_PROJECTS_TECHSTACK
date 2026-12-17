# How to Call MySQL Stored Procedures from JDBC

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-jdbc-tutorial/calling-mysql-stored-procedures-from-jdbc/ |
| **Category** | MySQL JDBC |
| **Sample database** | mysqljdbc (stored procedure `get_candidate_skill`) |
| **MySQL version notes** | None stated in source |

## Overview

This tutorial explains how a Java program runs a MySQL stored procedure through JDBC by means of a
`CallableStatement`. It continues from the MySQL JDBC Transaction tutorial.

## Calling a stored procedure from JDBC

The `mysqljdbc` sample database contains a stored procedure named `get_candidate_skill`. It takes one
parameter, `candidate_id`, and returns the skills belonging to that candidate.

Calling it directly in MySQL for candidate 133:

```sql
 CALL get_candidate_skill(133);
```

**Output:**
```text
+-----+------------+-----------+-------+
| id  | first_name | last_name | skill |
+-----+------------+-----------+-------+
| 133 | John       | Doe       | Java  |
| 133 | John       | Doe       | JDBC  |
| 133 | John       | Doe       | MySQL |
+-----+------------+-----------+-------+
3 rows in set (0.00 sec)
```

### The `CallableStatement` interface

- JDBC uses the `CallableStatement` interface for stored procedure calls. It extends (is a subinterface of)
  `PreparedStatement`.
- Rather than an ordinary SQL statement, the program sends MySQL a procedure-call statement.

Basic call syntax (JDBC escape syntax):

```java
{?= call procedure_name(argument1,argument2,...)}
```

- The whole call is wrapped in curly braces `{}`.
- When the procedure returns a value, put `?=` in front of the `call` keyword; leave it out when nothing is
  returned.
- Any parameters go inside the parentheses after the procedure name.

Example forms as listed in the source:

| Syntax | Stores Procedures |
|---|---|
| {  call procedure_name() } | Accept one parameter and return a value |
| { call procedure_name(?,?) } | Accept two parameters and return no value |
| {?= call procedure_name() } | Accept no parameter and return a value |
| {?= call procedure_name(?) } | Accept one parameter and return a value |

> **Added note (not from source):** the first row's description appears to be a mistake on the source page.
> Following the rules just stated, `{ call procedure_name() }` describes a procedure that takes **no**
> parameters and returns **no** value.

- The `?` placeholder is used for every parameter mode: IN, OUT and INOUT. (The source refers to the MySQL stored
  procedure parameters tutorial for details on parameter modes.)

## JDBC MySQL stored procedure example

### Example 1: the `getSkills()` method

This method of the `Candidate` class returns the skills of the candidate with the given ID:

```java
import java.sql.SQLException;
import java.sql.Date;
import java.sql.Statement;
import java.util.ArrayList;

public class Candidate {

    public static ArrayList<String> getSkills(int candidateId) {

        var query = "{ call get_candidate_skill(?) }";
        var skills = new ArrayList<String>();

        try (var conn = MySQLConnection.connect();
             var stmt = conn.prepareCall(query);
             ) {

            stmt.setInt(1, candidateId);

            try(var rs = stmt.executeQuery()){
                while (rs.next()) {
                    skills.add(rs.getString("skill"));
                }
            } catch (SQLException e) {
                e.printStackTrace();
            }

        } catch (SQLException e) {
            e.printStackTrace();
        }

        return skills;
    }

    // ...

}
```

Walk-through:

1. Imports: `SQLException`, `Date` and `Statement` from `java.sql` (error handling, dates, statements) and
   `ArrayList` from `java.util` (the list of results):

   ```java
   import java.sql.SQLException;
   import java.sql.Date;
   import java.sql.Statement;
   import java.util.ArrayList;
   ```

2. Declare `getSkills()`, which receives an `int` candidate ID and returns an `ArrayList` of skill names:

   ```java
   public static ArrayList<String> getSkills(int candidateId) {
   ```

3. Build the procedure-call string with one placeholder:

   ```java
   var query = "{ call get_candidate_skill(?) }";
   ```

4. Create the list that will hold the skills:

   ```java
   var skills = new ArrayList<String>();
   ```

5. Open a connection and prepare the call with `prepareCall()`:

   ```java
   try (var conn = MySQLConnection.connect();
        var stmt = conn.prepareCall(query);
   ) {
   ```

   Because this is a try-with-resources block, the connection and the statement are closed automatically.
6. Bind the parameter and run the query:

   ```java
   stmt.setInt(1, candidateId);
   try (var rs = stmt.executeQuery()) {
       // Process result set
   } catch (SQLException e) {
       e.printStackTrace();
   }
   ```

7. Inside the result-processing block, add each row's `skill` value to the list:

   ```java
   while (rs.next()) {
       skills.add(rs.getString("skill"));
   }
   ```

8. Print the stack trace if an SQL exception is raised:

   ```java
   } catch (SQLException e) {
       e.printStackTrace();
   }
   ```

9. Return the collected skills:

   ```java
   return skills;
   ```

### Example 2: calling `getSkills()` from `main()`

```java
public class Main {
    public static void main(String[] args){
        var skills = Candidate.getSkills(133);
        for (var skill: skills) {
            System.out.println(skill);
        }
    }
}
```

**Output:**
```text
Java
JDBC
MySQL
```

The program prints the same three skills that the direct `CALL` returned for candidate 133.

## Key takeaways

- Use a JDBC `CallableStatement` (created with `Connection.prepareCall()`) to run a MySQL stored procedure.
- Write the call as `{ call name(?, ...) }`, adding `?=` in front when the procedure returns a value.

## Additional explanation (not from source)

- For OUT or INOUT parameters you would also call `registerOutParameter()` on the `CallableStatement` before
  executing it, then read the value with a getter such as `getInt()` afterwards.
