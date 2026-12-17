# Perl MySQL Create Table

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/perl-mysql/perl-mysql-create-table/ |
| **Category** | Perl MySQL Tutorial |
| **Sample database** | own demo database `perlmysqldb` (tables `links`, `tags`, `link_tags`) |
| **MySQL version notes** | None stated in source |

## Overview

This tutorial uses the Perl DBI API to create tables in a MySQL database.

## Creating a table steps

Tables have to exist before any data can be inserted, updated, deleted or queried. The procedure:

1. Connect to the MySQL database.
2. Run the `CREATE TABLE` statement with the database handle's `do()` method.
3. Disconnect from the database.

## Creating a table example

Three tables are created in `perlmysqldb`:

- **links** – URLs, with `link_id`, `title`, `url` and `target`.
- **tags** – tags for links, with `tag_id` and `tag`.
- **link_tags** – the many-to-many relationship between `links` and `tags`, holding `link_id` and `tag_id`.

The source shows the three tables and their relationships in a diagram (image).

### Example 1: the table-creation script

```perl
#!/usr/bin/perl
use strict;
use warnings;
use v5.10; # for say() function

use DBI;

say "Perl MySQL Create Table Demo";

# MySQL database configurations
my $dsn = "DBI:mysql:perlmysqldb";
my $username = "root";
my $password = '';

# connect to MySQL database
my %attr = (PrintError=>0, RaiseError=>1);

my $dbh = DBI->connect($dsn,$username,$password, \%attr);

# create table statements
my @ddl =     (
		# create tags table
		"CREATE TABLE tags (
			tag_id int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
			tag varchar(255) NOT NULL
	        ) ENGINE=InnoDB;",
	       # create links table
	       "CREATE TABLE links (
		  link_id int(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
		  title varchar(255) NOT NULL,
		  url varchar(255) NOT NULL,
		  target varchar(45) NOT NULL
		) ENGINE=InnoDB;",
		# create link_tags table
		"CREATE TABLE link_tags (
		  link_id int(11) NOT NULL,
		  tag_id int(11) NOT NULL,
		  PRIMARY KEY (link_id,tag_id),
		  KEY fk_link_idx (link_id),
		  KEY fk_tag_idx (tag_id),
		  CONSTRAINT fk_tag FOREIGN KEY (tag_id) 
		     REFERENCES tags (tag_id),
		  CONSTRAINT fk_link FOREIGN KEY (link_id) 
			 REFERENCES links (link_id) 
		) ENGINE=InnoDB"
	       );

# execute all create table statements	       
for my $sql(@ddl){
  $dbh->do($sql);
}	       

say "All tables created successfully!";

# disconnect from the MySQL database
$dbh->disconnect();
```

How it works:

- `connect()` opens a connection to `perlmysqldb`.
- The array `@ddl` holds the three `CREATE TABLE` statements (`tags` and `links` first, then `link_tags`, which
  has foreign keys referencing both).
- A loop passes each statement to the database handle's `do()` method. `do()` is typically used for statements
  that do not return a result set (anything other than `SELECT`).
- A message reports that all tables were created.
- The script disconnects from the database.

**Output:**
```text
Perl MySQL Create Table Demo
All tables created successfully!
```

You can then inspect `perlmysqldb` to confirm the tables exist; the source shows this check as a screenshot
listing the new tables.

## Key takeaways

- Create tables from Perl by passing `CREATE TABLE` statements to the database handle's `do()` method.
- Create parent tables before child tables that reference them with foreign keys.

## Additional explanation (not from source)

- **Version note (general MySQL knowledge):** display widths such as `int(11)` are deprecated as of MySQL 8.0.17;
  the statements still work but MySQL may emit a warning.
