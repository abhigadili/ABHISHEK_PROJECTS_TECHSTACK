# Perl MySQL Update Data

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/perl-mysql/perl-mysql-update-data/ |
| **Category** | Perl MySQL Tutorial |
| **Sample database** | own demo database `perlmysqldb` (table `links`) |
| **MySQL version notes** | None stated in source |

## Overview

This tutorial shows how to modify rows in a MySQL table from Perl DBI using a prepared `UPDATE` statement with
bound parameters.

## Perl MySQL update data steps

1. Connect with `connect()`:

   ```perl
   my $dbh = DBI->connect($dsn,$username,$password, \%attr);
   ```

2. Write an `UPDATE` statement and hand it to the database handle's `prepare()` method:

   ```perl
   my $sql = "UPDATE table_name SET col_name = ? WHERE id=?";
   my $sth = $dbh->prepare($sql);
   ```

3. To supply values from Perl, put `?` placeholders in the statement and bind each one with the statement
   handle's `bind_param()` method (position, value):

   ```perl
   $sth->bind_param(1,$value);
   $sth->bind_param(2,$id);
   ```

4. Run the statement with `execute()`:

   ```perl
   $sth->execute();
   ```

5. Disconnect:

   ```perl
   $dbh->disconnect();
   ```

## Perl MySQL update data example

The example changes the link with ID 2. First look at the table:

```sql
SELECT * FROM links;
```

The source shows the result as a screenshot of the current `links` rows.

### Example 1: updating link 2

```perl
#!/usr/bin/perl
use strict;
use warnings;
use v5.10; # for say() function

use DBI;

# MySQL database configurations
my $dsn = "DBI:mysql:perlmysqldb";
my $username = "root";
my $password = '';

say "Perl MySQL Update Data Demo";

# connect to MySQL database
my %attr = ( PrintError=>0, RaiseError=>1);

my $dbh = DBI->connect($dsn,$username,$password, \%attr);

# update statement
my $sql = "UPDATE links
           SET title = ?,
               url = ?, 
               target = ?
	   WHERE link_id = ?";

my $sth = $dbh->prepare($sql);

my $id = 2;
my $title = "Perl MySQL Update Data Tutorial";
my $url = "https://www.mysqltutorial.org/perl-mysql/perl-mysql-update/";
my $target = "_self";

# bind the corresponding parameter
$sth->bind_param(1,$title);
$sth->bind_param(2,$url);
$sth->bind_param(3,$target);
$sth->bind_param(4,$id);

# execute the query
$sth->execute();

say "The record has been updated successfully!";

$sth->finish();

# disconnect from the MySQL database
$dbh->disconnect();
```

The four placeholders are bound in order to the new title, URL, target and the link ID, then the statement is
executed.

**Output:**
```text
Perl MySQL Update Data Demo
The record has been updated successfully!
```

Query the table again to check:

```sql
SELECT * FROM links;
```

The source shows the result as a screenshot in which the row with ID 2 now has the new title, URL and target.

## Key takeaways

- Update rows in Perl DBI with a prepared `UPDATE` containing `?` placeholders.
- Bind values with `bind_param()` (or pass them directly to `execute()`), then call `execute()`.

## Additional explanation (not from source)

- `execute()` returns the number of affected rows; when no rows change it returns the string `0E0`, which Perl
  treats as true but numerically zero.
