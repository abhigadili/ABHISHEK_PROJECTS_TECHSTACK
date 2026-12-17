# Connecting to MySQL Using JDBC Driver

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-jdbc-tutorial/connecting-to-mysql-using-jdbc-driver/ |
| **Category** | MySQL JDBC |
| **Sample database** | `mysqljdbc` |
| **MySQL version notes** | None stated in source (uses Connector/J 8.2.0) |

## Overview
This tutorial connects a Java program to MySQL through a JDBC `Connection` object. It continues from the
environment setup tutorial.

## Creating a new project
1. Start IntelliJ IDEA.
2. Create a project named **mysql-jdbc**.
3. Right-click the project name and select **Open Module Settings**.
4. Under **Project Settings**, choose **Libraries** and click **New Project Library**.
5. Pick the Connector/J JAR, e.g. `D:\mysql-drivers\mysql-connector-j-8.2.0\mysql-connector-j-8.2.0.jar`, and
   click OK.

## Creating a database configuration file
Create a properties file in the project's `src` folder containing:
```ini
db.url=jdbc:mysql://localhost:3306/mysqljdbc
db.username=<user>
db.password=<password>
```
- `db.url` - the JDBC URL: local server, port 3306, database `mysqljdbc`.
- `db.username` - the MySQL account used to connect (the source's prose calls it `db.user`).
- `db.password` - that account's password.

Replace the user and password with your own.

> **Added note (not from source):** the source first names the file `configure.properties` but later refers to
> it as `config.properties`, and the Java code below loads `config.properties`. Name the file
> `config.properties` so the code can find it.

## Defining a DatabaseConfig class

### Example 1: DatabaseConfig.java
```java
import java.io.IOException;
import java.io.InputStream;
import java.util.Properties;

public class DatabaseConfig {

    private static final Properties properties = new Properties();

    static {
        try (InputStream input = DatabaseConfig.class.getClassLoader().getResourceAsStream("config.properties")) {
            if (input == null) {
                System.out.println("Sorry, unable to find config.properties");
                System.exit(1);
            }

            // Load the properties file
            properties.load(input);
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    public static String getDbUrl() {
        return properties.getProperty("db.url");
    }

    public static String getDbUsername() {
        return properties.getProperty("db.username");
    }

    public static String getDbPassword() {
        return properties.getProperty("db.password");
    }
}
```
`DatabaseConfig` loads `config.properties` once (in a static block) and exposes the settings via three static
methods:
- `getDbUrl()` - the database URL;
- `getDbUsername()` - the username;
- `getDbPassword()` - the password.

## Creating a MySQLConnection class

### Example 2: MySQLConnection.java
```java
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;


public class MySQLConnection {
    public static Connection connect() throws SQLException {

        try {
            // Register JDBC driver
            Class.forName("com.mysql.cj.jdbc.Driver");

            // Get database credentials from DatabaseConfig class
            var jdbcUrl = DatabaseConfig.getDbUrl();
            var user = DatabaseConfig.getDbUsername();
            var password = DatabaseConfig.getDbPassword();

            // Open a connection
            return DriverManager.getConnection(jdbcUrl, user, password);

        } catch (SQLException | ClassNotFoundException e) {
            System.err.println(e.getMessage());
            return null;
        }
    }
}
```
`connect()` registers the driver class `com.mysql.cj.jdbc.Driver`, reads the credentials from `DatabaseConfig`
and opens the connection with `DriverManager.getConnection()`. On failure it prints the error and returns `null`.

## Creating a Java Program

### Example 3: Main.java
```java
import java.sql.SQLException;

public class Main {
    public static void main(String[] args){
        try (var connection =  MySQLConnection.connect()){
            System.out.println("Connected to the MySQL database.");
        } catch (SQLException e) {
            System.err.println(e.getMessage());
        }
    }
}
```
- The program obtains a connection from `MySQLConnection`.
- On success it prints a message; any `SQLException` raised while connecting is caught and printed.
- try-with-resources guarantees the `Connection` is closed, even when an exception occurs.

**Output** (on success):
```text
Connected to the MySQL database.
```

## Key takeaways
- Open a MySQL connection in Java with `DriverManager.getConnection(url, user, password)`, which returns a
  `Connection` object.
- Keep connection settings in a properties file and read them through a helper class.
- Use try-with-resources so connections are always closed.
