# Perl MySQL Delete Data

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/perl-mysql/perl-mysql-delete-data/ |
| **Category** | Perl MySQL Tutorial |
| **Sample database** | own demo database `perlmysqldb` (tables `links`, copy `clinks`) |
| **MySQL version notes** | None stated in source |

## Overview

This tutorial shows how to remove rows from a MySQL table using Perl DBI.

Background on deleting in MySQL:

- `DELETE` removes one or more rows; without a `WHERE` clause it removes every row.
- `TRUNCATE TABLE` is the more efficient way to empty a large table.
- For rows spread across related tables, use `DELETE JOIN` or a foreign key with the `ON DELETE CASCADE`
  referential action.

## Perl MySQL delete data steps

1. Connect with `connect()`:

   ```perl
   my $dbh = DBI->connect($dsn,$username,$password, \%attr);
   ```

2. To remove a single row, use `DELETE` with a `WHERE` clause. Use `?` placeholders so the program can supply
   the values, and prepare the statement:

   ```perl
   my $sql = "DELETE FROM table_name WHERE id=?";
   my $sth = $dbh->prepare($sql);
   ```

3. Call `execute()` on the statement handle, passing the values that replace the placeholders:

   ```perl
   $sth->execute($id);
   ```

4. Disconnect:

   ```perl
   $dbh->disconnect();
   ```

5. Optionally print a message confirming the deletion.

## Perl MySQL deletes data examples

To avoid losing the original data, the demo works on a copy of `links`:

```sql
CREATE TABLE clinks
SELECT * FROM links;
```

This creates `clinks` with the same structure and rows as `links`. Its contents:

```sql
SELECT * FROM clinks;
```

The source shows the result as a screenshot of the copied link rows.

### Example 1: the delete program

The script can delete the link with ID 1 and can empty `clinks`; both calls start out commented:

```perl
#!/usr/bin/perl
use strict;
use warnings;
use v5.10; # for say() function

use DBI;

say "Perl MySQL Delete Data Demo";

# MySQL database configurations
my $dsn = "DBI:mysql:perlmysqldb";
my $username = "root";
my $password = '';

# connect to MySQL database
my %attr = (PrintError=>0, RaiseError=>1);

my $dbh = DBI->connect($dsn,$username,$password, \%attr);

# delete 1 row with id 1
# say "Link with id 1 deleted successfully!" if delete_one_row($dbh,1);

# delete all rows in the clinks table
# say "All links deleted successfully!" if delete_all_rows($dbh);

# disconnect from the MySQL database
$dbh->disconnect();

sub delete_one_row {
    # delete one row from table
    # $dbh: database handle
    # $link_id: id of the link that need to delete
    my($dbh,$link_id)  = @_;
    my $sql = "DELETE FROM clinks WHERE link_id = ?";
    my $sth = $dbh->prepare($sql);
    return $sth->execute($link_id);
}

sub delete_all_rows {
    # delete all rows in the clinks table
    my($dbh) = @_;
    my $sql = "TRUNCATE TABLE clinks";
    my $sth = $dbh->prepare($sql);
    return $sth->execute(); 
}
```

- `delete_one_row()` prepares a parameterised `DELETE` and executes it with the link ID.
- `delete_all_rows()` empties the table with `TRUNCATE TABLE`.

### Example 2: deleting one row

Uncomment the `delete_one_row()` call and run the program:

```text
Perl MySQL Delete Data Demo
Link with id 1 deleted successfully!
```

Check the table:

```sql
SELECT * FROM clinks;
```

The source shows the result as a screenshot in which the row with ID 1 is gone.

### Example 3: deleting all rows

Comment out the `delete_one_row()` call again (the source calls it `delete_on_row()`), uncomment the
`delete_all_rows()` call, and run the program:

```text
Perl MySQL Delete Data Demo
All links deleted successfully!
```

Query the table again:

```sql
SELECT * FROM clinks;
```

No rows are returned, as expected.

## Key takeaways

- Delete rows from Perl DBI by preparing a `DELETE ... WHERE id = ?` statement and passing the value to `execute()`.
- Use `TRUNCATE TABLE` to clear an entire table efficiently.
