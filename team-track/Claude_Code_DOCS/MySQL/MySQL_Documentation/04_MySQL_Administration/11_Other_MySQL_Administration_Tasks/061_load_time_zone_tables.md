# How to Load Time Zone Tables

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/load-time-zone-tables/ |
| **Category** | MySQL Administration › Other MySQL Administration Tasks |
| **Sample database** | none (system database `mysql`) |
| **MySQL version notes** | None stated in source |

## Overview
The `mysql` system database has tables meant to hold time zone information, but they are empty after
installation. Some date/time functions that work with named time zones only behave correctly once this data is
loaded, which matters especially for applications used around the world. This tutorial shows how to load it on
Windows, macOS and Linux.

## Checking the time zone tables

Open Command Prompt (Windows) or a terminal (macOS/Linux) and connect:

```bash
mysql -u root -p
```

Switch to the `mysql` database:

```sql
use mysql;
```

List the time zone tables:

```sql
show tables like 'time_zone%';
```

**Output:**
```text
+------------------------------+
| Tables_in_mysql (time_zone%) |
+------------------------------+
| time_zone                    |
| time_zone_leap_second        |
| time_zone_name               |
| time_zone_transition         |
| time_zone_transition_type    |
+------------------------------+
5 rows in set (0.00 sec)
```

Look at `time_zone_name`:

```sql
select * from time_zone_name;
```

**Output:**
```text
Empty set (0.00 sec)
```

The tables exist but hold no data.

## Loading time zone data on Windows

1. Download the time zone package (the source links to a download page, not reproduced here).
2. Extract the zip, e.g. into `C:\temp\tz`; that folder contains `timezone_posix.sql`.
3. Open Command Prompt and connect:

```bash
mysql -u root -p
```

4. Switch to `mysql`:

```sql
use mysql;
```

5. Load the data with `source` (adjust the path to where your file is):

```sql
source c:\temp\tz\timezone_posix.sql
```

`source` executes the statements in `timezone_posix.sql`, filling the time zone tables.

6. Check `time_zone`:

```sql
select count(*) from time_zone;
```

The source reports 597 rows, i.e. 597 time zones (no output table is shown).

7. Restart MySQL so the new time zones are used (replace `mysql` with your actual service name):

```bash
net stop mysql
net start mysql
```

## Loading time zone data on macOS and Linux

These systems already ship time zone data in `/usr/share/zoneinfo`. The `mysql_tzinfo_to_sql` utility, installed
with MySQL, converts it into SQL that you load into the `mysql` database.

In a terminal run:

```bash
mysql_tzinfo_to_sql /usr/share/zoneinfo | mysql -u root -p mysql
```

Enter root's password; loading starts.

Then connect, select `mysql` and count the time zones:

```bash
mysql -u root -p
```

```sql
use mysql;
```

```sql
select count(*) from time_zone;
```

**Output:**
```text
+----------+
| count(*) |
+----------+
|      1793|
+----------+
1 row in set (0.00 sec)
```

1793 time zones were loaded.

## Key takeaways
- The time zone tables in `mysql` are empty by default.
- Windows: load the downloaded time zone package with `source`.
- macOS/Linux: pipe `mysql_tzinfo_to_sql /usr/share/zoneinfo` into `mysql ... mysql`.

## Additional explanation (not from source)
- Once loaded, named zones work in functions such as `CONVERT_TZ('2024-01-01 12:00:00', 'UTC', 'Europe/Paris')`,
  which return `NULL` while the tables are empty.
