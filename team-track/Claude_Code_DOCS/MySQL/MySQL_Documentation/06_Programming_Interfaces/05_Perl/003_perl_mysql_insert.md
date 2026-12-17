# Perl MySQL Insert Data

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/perl-mysql/perl-mysql-insert/ |
| **Category** | Perl MySQL Tutorial |
| **Sample database** | own demo database `perlmysqldb` (table `links`) |
| **MySQL version notes** | None stated in source |

## Overview

This tutorial explains, step by step, how to add rows to a MySQL table with Perl DBI. It uses the `links`
table built in the Perl MySQL Create Table tutorial, so create that table first. (The source shows the `links`
table structure as an image.)

Inserting a row with DBI takes two steps:

1. **Prepare** – pass the `INSERT` statement to the database handle's `prepare()` method. It returns a
   *statement handle* representing the statement inside MySQL. DBI checks the statement at this point; if it is
   invalid (for example it names a table that does not exist, or is not valid SQL), `prepare()` returns `undef`
   and the error message is placed in `$DBI::errstr`.
2. **Execute** – call `execute()` on the statement handle to run the `INSERT` in MySQL. It returns true on
   success and `undef` on failure. When `RaiseError` is on, a failure also triggers `die()`, ending the script
   immediately.

The same two steps also work for `UPDATE` and `DELETE` statements.

## Perl MySQL INSERT example

### Example 1: inserting links entered by the user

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

say "Perl MySQL INSERT Demo";

# get user's input links
my @links = get_links();

# connect to MySQL database
my %attr = (PrintError=>0,RaiseError=>1 );
my $dbh = DBI->connect($dsn,$username,$password,\%attr);

# insert data into the links table
my $sql = "INSERT INTO links(title,url,target)
	   VALUES(?,?,?)";

my $stmt = $dbh->prepare($sql);

# execute the query
foreach my $link(@links){
  if($stmt->execute($link->{title}, $link->{url}, $link->{target})){
    say "link $link->{url} inserted successfully";
  }

}
$stmt->finish();

# disconnect from the MySQL database
$dbh->disconnect();

sub get_links{
   my $cmd = '';
   my @links;
   # get links from the command line
   my($title,$url,$target);

   # repeatedly ask for link data from command line
   do{
     say "title:";
     chomp($title = <STDIN>); 

     say "url:";
     chomp($url = <STDIN>);

     say "target:";
     chomp($target = <STDIN>);

     #
     my %link = (title=> $title, url=> $url, target=> $target);

     push(@links,\%link);

     print("\nDo you want to insert another link? (Y/N)?");
     chomp($cmd = <STDIN>);
     $cmd = uc($cmd);
   }until($cmd eq 'N');

   return @links;
}
```

How it works:

- The `get_links()` subroutine repeatedly prompts for a title, URL and target, stores each set as a hash
  reference, and returns the collected links as an array once the user answers `N`.
- The script connects to `perlmysqldb`.
- It prepares an `INSERT` into `links`; the three `?` placeholders are later replaced by the title, URL and
  target values.
- It loops over `@links`, executes the prepared statement for each one and prints a success message per row.
- `finish()` releases the statement handle, and `disconnect()` closes the connection.

Sample session inserting four rows:

```text
Perl MySQL INSERT Demo
title:
MySQL Tutorial
url:
httpx://www.mysqltutorial.org/
target:
_self
Do you want to insert another link? (Y/N)?Y
title:
Perl MySQL Insert Demo
url:
httpx://www.mysqltutorial.org/perl-mysql/perl-mysql-insert/
target:
_blank
Do you want to insert another link? (Y/N)?Y
title:
Perl
url:
httpx://www.perl.org
target:
_blank
Do you want to insert another link? (Y/N)?Y
title:
MySQL
url:
httpx://www.mysql.com
target:
_self
Do you want to insert another link? (Y/N)?N
link http://mysqltutorial.org/ inserted successfully
link https://www.mysqltutorial.org/perl-mysql/perl-mysql-insert/ inserted successfully
link http://www.perl.org inserted successfully
link http://www.mysql.com inserted successfully
```

> **Added note (not from source):** the source's transcript shows `httpx://` in the typed URLs but `http://` /
> `https://` in the success messages; this mismatch is in the source and has been kept unchanged.

Verify the rows:

```sql
SELECT * FROM links;
```

The source shows the result as a screenshot of the `links` table containing the four inserted links.

## Key takeaways

- Insert rows with Perl DBI by calling `prepare()` once and `execute()` with the values for each row.
- Use `?` placeholders for the values instead of embedding them in the SQL string.
- Call `finish()` on the statement handle and `disconnect()` on the database handle when done.
