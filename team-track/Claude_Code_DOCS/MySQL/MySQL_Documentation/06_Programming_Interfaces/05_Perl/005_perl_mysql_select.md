# Perl MySQL Select Data

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/perl-mysql/perl-mysql-select/ |
| **Category** | Perl MySQL Tutorial |
| **Sample database** | own demo database `perlmysqldb` (tables `links`, `tags`, `link_tags`) |
| **MySQL version notes** | None stated in source |

## Overview

This tutorial presents several ways of reading rows from MySQL tables in a Perl program with DBI.

General steps:

1. Connect with `connect()`.
2. Prepare the `SELECT` with the database handle's `prepare()` method, which returns a statement handle
   representing the statement in MySQL.
3. Run it with the statement handle's `execute()` method.
4. Fetch rows with `fetchrow_array()`, `fetchrow_arrayref()` or `fetchrow_hashref()` until none are left,
   typically inside a `while` loop.
5. Disconnect from the database.

## Perl MySQL SELECT examples

The examples use the `links`, `tags` and `link_tags` tables (shown in the source as a diagram image). Create
them first with the Perl MySQL Create Table tutorial if you have not done so.

### Example 1: querying data from one table

The main script connects, calls a subroutine, and disconnects:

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

# connect to MySQL database
my %attr = ( PrintError=>0,  # turn off error reporting via warn()
             RaiseError=>1   # report error via die()
           );
my $dbh = DBI->connect($dsn,$username,$password,\%attr);

# query data from the links table
query_links($dbh);

# disconnect from the MySQL database
$dbh->disconnect();
```

The real work is done in `query_links`:

```perl
sub query_links{
  # query from the links table

  my ($dbh) = @_;
  my $sql = "SELECT title,
                    url
             FROM links";
  my $sth = $dbh->prepare($sql);

  # execute the query
  $sth->execute();

  while(my @row = $sth->fetchrow_array()){
     printf("%s\t%s\n",$row[0],$row[1]);
  }       
  $sth->finish();
}
```

`fetchrow_array()` returns each row as a list, and the loop prints the title and URL separated by a tab.

**Output:**
```text
MySQL Tutorial  http://mysqltutorial.org/
Perl MySQL Insert Demo  https://www.mysqltutorial.org/perl-mysql/perl-mysql-insert/
Perl    http://www.perl.org
MySQL   http://www.mysql.com
Comprehensive Perl Archive Network      http://www.cpan.org/
```

### Example 2: querying one table with a parameter

Queries often filter on a value supplied by the program. This subroutine selects links with a given target:

```perl
sub query_links_by_target{
  # query from the links table by target

  my ($dbh,$target) = @_;
  my $sql = "SELECT title,url,target
             FROM links
             WHERE target = ?";
  my $sth = $dbh->prepare($sql);

  # execute the query
  $sth->execute($target);

  while(my @row = $sth->fetchrow_array()){
     printf("%s\t%s\n",$row[0],$row[1],$row[3]);
  }       
  $sth->finish();
}
```

The `?` in the `WHERE` clause is a placeholder replaced by the value passed to `execute()`.

Links whose target is `_self`:

```perl
query_links_by_target($dbh,'_self');
```

**Output:**
```text
MySQL Tutorial  http://mysqltutorial.org/    _self
MySQL   http://www.mysql.com    _self
```

Links whose target is `_blank`:

```perl
query_links_by_target($dbh,'_blank');
```

**Output:**
```text
Perl MySQL Insert Demo  https://www.mysqltutorial.org/perl-mysql/perl-mysql-insert/      _blank
Perl    http://www.perl.org     _blank
Comprehensive Perl Archive Network      http://www.cpan.org/    _blank
```

> **Added note (not from source):** as written, the `printf` has only two `%s` and refers to `$row[3]` (the
> target is `$row[2]`), so the code itself would print only title and URL. To get the outputs shown, use
> `printf("%s\t%s\t%s\n",$row[0],$row[1],$row[2]);`. The source code is kept unchanged above.

### Example 3: querying data and dumping the result set

A statement handle's `dump_results()` method prints the whole result set without any `fetchrow_*` calls,
handy for a quick look. This subroutine dumps the `tags` table:

```perl
sub query_tags{
  # query data from the tags table 

  my ($dbh) = @_;
  my $sql = "SELECT * FROM tags";
  my $sth = $dbh->prepare($sql);
  $sth->execute();
  $sth->dump_results( );
  $sth->finish();
}
```

**Output:**
```text
'1', 'Perl'
1 rows
```

### Example 4: querying data from multiple tables

This subroutine joins `links`, `tags` and `link_tags` with `INNER JOIN`:

```perl
sub query_all{
  # query data from links, tags, link_tags tables
  my ($dbh) = @_;

  my $sql = "SELECT title, url, target,tag
             FROM link_tags
             INNER JOIN links ON links.link_id = link_tags.link_id
             INNER JOIN tags  ON tags.tag_id = link_tags.tag_id";

  my $sth = $dbh->prepare($sql);

  $sth->execute();

  while(my $array_ref = $sth->fetchrow_arrayref()){
    printf("%s\t%s\t%s\t%s\n", $array_ref->[0],
                             $array_ref->[1],
                             $array_ref->[2],
                             $array_ref->[3]);
  }
  $sth->finish();
}
```

- Rows are read with `fetchrow_arrayref()`, which returns a *reference* to an array instead of an array.
- Because it does not copy each row into a fresh array the way `fetchrow_array()` does, it is faster.

**Output:**
```text
Comprehensive Perl Archive Network      http://www.cpan.org/    _blank  Perl
```

Only one row comes back because `link_tags` contains just one row.

## Key takeaways

- Query with `prepare()` + `execute()`, then loop over `fetchrow_array()`, `fetchrow_arrayref()` or
  `fetchrow_hashref()`.
- Use `?` placeholders and pass the values to `execute()` for filtered queries.
- `dump_results()` prints a result set quickly for inspection.
- `fetchrow_arrayref()` is faster than `fetchrow_array()` since it avoids copying each row.

## Additional explanation (not from source)

- `fetchrow_hashref()`, mentioned but not demonstrated, returns each row as a hash reference keyed by column name,
  e.g. `$row->{title}`.
