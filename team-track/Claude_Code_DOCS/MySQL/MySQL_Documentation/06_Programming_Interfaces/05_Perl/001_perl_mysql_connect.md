# Perl MySQL Connect

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/perl-mysql/perl-mysql-connect/ |
| **Category** | Perl MySQL Tutorial |
| **Sample database** | own demo database `perlmysqldb` |
| **MySQL version notes** | None stated in source |

## Overview

This tutorial walks through connecting a Perl script to MySQL with the DBI API, handling connection errors and
disconnecting cleanly.

A small demo database named `perlmysqldb` is created first:

```sql
CREATE DATABASE perlmysqldb;
```

## Connecting to MySQL database

(The source includes an illustrative "Perl MySQL Connect" image here.)

Three pieces of information are needed to connect:

1. **Data source name (DSN)** – tells DBI which driver to use and which database to open. It must start with
   `dbi:` followed by the driver name. For MySQL the driver is `mysql` plus a colon (`dbi:mysql:`), followed by the
   database name, for example `dbi:mysql:perlmysqldb`.
2. **Username and password** of the MySQL account used for the connection.
3. **Connection attributes** (optional) – settings that control how DBI deals with errors while connecting.

Syntax:

```perl
$dbh = DBI->connect($dsn,$username,$password,\%attr);
```

On success, `connect()` returns a **database handle**.

### Example 1: connecting to `perlmysqldb`

```perl
#!/usr/bin/perl
use strict;
use warnings;
use v5.10; # for say() function

use DBI;
say "Perl MySQL Connect Demo";
# MySQL database configuration
my $dsn = "DBI:mysql:perlmysqldb";
my $username = "root";
my $password = '';

# connect to MySQL database
my %attr = ( PrintError=>0,  # turn off error reporting via warn()
             RaiseError=>1);   # turn on error reporting via die()           

my $dbh  = DBI->connect($dsn,$username,$password, \%attr);

say "Connected to the MySQL database.";
```

How it works:

- `use DBI;` loads the DBI module at the top of the script.
- Variables hold the DSN, user name and password.
- A hash holds the connection attributes.
- These values are passed to `connect()` to open a connection to the `perlmysqldb` database.
- A message confirms the connection succeeded.

**Output:**
```text
Perl MySQL Connect Demo
Connected to the MySQL database.
```

## Handling errors

- DBI can deal with errors manually, automatically, or both. When it detects an error, it calls `warn()` or `die()`
  with a suitable message.
- `PrintError` makes DBI call `warn()`, printing the error but continuing.
- `RaiseError` makes DBI call `die()`, stopping the script at once.
- `PrintError` is on by default. The source strongly recommends turning `PrintError` off and `RaiseError` on so DBI
  handles errors automatically.

### Example 2: manual error handling without `RaiseError`

```perl
# withou RasieError off:
 my $dbh  = DBI->connect($dsn,$username,$password) or 
            die("Error connecting to the database: $DBI::errstr\n");
```

- DBI places the latest error message in `$DBI::errstr`.
- Here, a failed connection prints that message and terminates the script.
- With `RaiseError` on you avoid sprinkling `or die()` after every DBI call, which keeps the code easier to read.

> **Added note (not from source):** the comment in the code is garbled in the source ("withou RasieError off");
> it means "without `RaiseError` turned on". It is kept as written.

## Disconnecting from MySQL Database

When the script no longer needs the database, disconnect explicitly; this is good practice. Call `disconnect()`
on the database handle (the source text misspells it as `disconect()`):

```perl
# disconnect from the MySQL database
$dbh->disconnect();
```

## Key takeaways

- Connect with `DBI->connect($dsn, $username, $password, \%attr)`, where the DSN looks like
  `DBI:mysql:<database>`.
- Set `PrintError => 0` and `RaiseError => 1` so errors abort the script automatically.
- Without `RaiseError`, check return values and use `$DBI::errstr` for the message.
- Close the connection with `$dbh->disconnect()`.

## Additional explanation (not from source)

- The MySQL driver for DBI is the `DBD::mysql` module, which must be installed alongside `DBI`.
- The DSN can also name a host and port, e.g. `DBI:mysql:database=perlmysqldb;host=localhost;port=3306`.
