# MySQL DATE_FORMAT() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/mysql-date_format/ |
| **Category** | MySQL Date Functions › Formatting Date & Time functions |
| **Sample database** | classicmodels (`orders`) |
| **MySQL version notes** | None stated in source |

## Overview
`DATE_FORMAT()` renders a date value as text in a layout you describe with a format string. The page lists the available format specifiers, a set of commonly used format strings, examples on the `orders` table, and a pitfall involving `ORDER BY` and column aliases.

## Introduction to the DATE_FORMAT() function

```sql
DATE_FORMAT(date,format)
```

- `date`: a valid date value to format.
- `format`: a format string made of predefined specifiers, each starting with `%`.

The result is a string. Its character set and collation follow the client connection's settings.

### Format specifiers
The source provides a table of specifiers. Several rows in the source table are mismatched (see the note under the table); the meanings below are the correct ones.

| Specifier | Meaning |
|---|---|
| `%a` | Abbreviated weekday name, three letters (Mon, Tue, Wed, ...) |
| `%b` | Abbreviated month name, three letters (Jan, Feb, Mar, ...) |
| `%c` | Month as a number without leading zero (1, 2, 3 ... 12) |
| `%D` | Day of the month with an English suffix (1st, 2nd, 3rd, 4th, ...) |
| `%d` | Day of the month, two digits with leading zero (00, 01, 02 ... 31) |
| `%e` | Day of the month without leading zero (1, 2 ... 31) |
| `%f` | Microseconds (000000..999999) |
| `%H` | Hour, 24-hour clock, with leading zero (00..23) |
| `%h` | Hour, 12-hour clock, with leading zero (01, 02 ... 12) |
| `%I` | Same as `%h` |
| `%i` | Minutes with leading zero (00, 01 ... 59) |
| `%j` | Day of the year with leading zeros (001, 002 ... 366) |
| `%k` | Hour, 24-hour clock, no leading zero (0, 1, 2 ... 23) |
| `%l` | Hour, 12-hour clock, no leading zero (1, 2 ... 12) |
| `%M` | Full month name (January, February ... December) |
| `%m` | Month as a number with leading zero (00, 01, 02 ... 12) |
| `%p` | AM or PM, depending on the other time specifiers |
| `%r` | 12-hour time `hh:mm:ss` followed by AM or PM |
| `%S` | Seconds with leading zero (00, 01 ... 59) |
| `%s` | Same as `%S` |
| `%T` | 24-hour time `hh:mm:ss` |
| `%U` | Week number with leading zero, weeks starting on Sunday (00, 01, 02 ... 53) |
| `%u` | Week number with leading zero, weeks starting on Monday (00, 01, 02 ... 53) |
| `%V` | Like `%U` (Sunday-based week); used together with `%X` |
| `%v` | Like `%u` (Monday-based week); used together with `%x` |
| `%W` | Full weekday name (Sunday, Monday ... Saturday) |
| `%w` | Day of the week as a number (0 = Sunday, 1 = Monday, ...) |
| `%X` | Four-digit year of the week, weeks starting on Sunday; normally paired with `%V` |
| `%x` | Four-digit year of the week, weeks starting on Monday; paired with `%v` |
| `%Y` | Four-digit year (2000, 2001, ...) |
| `%y` | Two-digit year (10, 11, 12, ...) |
| `%%` | A literal percent character `%` |

> **Added note (not from source):** the source table shifts several descriptions by one row: it describes `%D` as the Sunday-based week number, `%U` as the weekday number, `%w` as a two-digit year, and `%y` as a literal `%`; it also calls `%m` a "month name". The table above uses the correct meanings (as in the MySQL reference manual). Strictly, `%V`/`%v` range 01..53 rather than 00..53.

### Commonly used format strings
The source lists these format strings with sample results for 4 July 2013, 11:20:05 (copied as given):

| DATE_FORMAT string | Formatted date |
|---|---|
| %Y-%m-%d | 2013-07-04 |
| %e/%c/%Y | 4/7/2013 |
| %c/%e/%Y | 7/4/2013 |
| %d/%m/%Y | 4/7/2013 |
| %m/%d/%Y | 7/4/2013 |
| %e/%c/%Y %H:%i | 4/7/2013 11:20 |
| %c/%e/%Y %H:%i | 7/4/2013 11:20 |
| %d/%m/%Y %H:%i | 4/7/2013 11:20 |
| %m/%d/%Y %H:%i | 7/4/2013 11:20 |
| %e/%c/%Y %T | 4/7/2013 11:20 |
| %c/%e/%Y %T | 7/4/2013 11:20 |
| %d/%m/%Y %T | 4/7/2013 11:20 |
| %m/%d/%Y %T | 7/4/2013 11:20 |
| %a %D %b %Y | Thu 4th Jul 2013 |
| %a %D %b %Y %H:%i | Thu 4th Jul 2013 11:20 |
| %a %D %b %Y %T | Thu 4th Jul 2013 11:20:05 |
| %a %b %e %Y | Thu Jul 4 2013 |
| %a %b %e %Y %H:%i | Thu Jul 4 2013 11:20 |
| %a %b %e %Y %T | Thu Jul 4 2013 11:20:05 |
| %W %D %M %Y | Thursday 4th July 2013 |
| %W %D %M %Y %H:%i | Thursday 4th July 2013 11:20 |
| %W %D %M %Y %T | Thursday 4th July 2013 11:20:05 |
| %l:%i %p %b %e, %Y | 7/4/2013 11:20 |
| %M %e, %Y | 4-Jul-13 |
| %a, %d %b %Y %T | Thu, 04 Jul 2013 11:20:05 |

> **Added note (not from source):** a few sample results in the source table do not match their format strings. `%d` and `%m` pad with zeros, so `%d/%m/%Y` would give `04/07/2013` and `%m/%d/%Y` `07/04/2013`; `%T` includes seconds, so the `%T` rows would end in `11:20:05`; `%l:%i %p %b %e, %Y` would give `11:20 AM Jul 4, 2013`; and `%M %e, %Y` would give `July 4, 2013`.

## DATE_FORMAT examples
The examples use the `orders` table from the sample database (shown as a diagram in the source).

### Example 1: Formatting several date columns
```sql
SELECT 
    orderNumber,
    DATE_FORMAT(orderdate, '%Y-%m-%d') orderDate,
    DATE_FORMAT(requireddate, '%a %D %b %Y') requireddate,
    DATE_FORMAT(shippedDate, '%W %D %M %Y') shippedDate
FROM
    orders;
```
**Output:** shown only as a screenshot in the source. It lists each order number with the order date as `yyyy-mm-dd`, the required date in the short `%a %D %b %Y` style, and the shipped date in the long `%W %D %M %Y` style.

Each of the three date columns is formatted with a different format string.

### Example 2: DATE_FORMAT with ORDER BY (the alias pitfall)
```sql
SELECT 
    orderNumber,
    DATE_FORMAT(shippeddate, '%W %D %M %Y') shippeddate
FROM
    orders
WHERE
    shippeddate IS NOT NULL
ORDER BY shippeddate;
```
**Output:** shown only as a screenshot in the source; the rows are not in true shipped-date order.

The query keeps only orders that have a shipped date and tries to sort them by that date. The sorting goes wrong because the formatted expression is given the alias `shippeddate`, the same as the column name. `ORDER BY shippeddate` then refers to the alias, which is a string, so rows are sorted alphabetically by the formatted text instead of chronologically.

### Example 3: Fixing the sort with a different alias
Give the formatted value an alias that differs from the column name:
```sql
SELECT 
    orderNumber,
    DATE_FORMAT(shippeddate, '%W %D %M %Y') 'Shipped date'
FROM
    orders
WHERE
    shippeddate IS NOT NULL
ORDER BY shippeddate;
```
**Output:** shown only as a screenshot in the source; now the orders appear in correct chronological order of shipped date.

Now `ORDER BY shippeddate` refers to the real `DATE` column, so sorting is by date value.

## Key takeaways
- `DATE_FORMAT(date, format)` returns a date as a string formatted with `%` specifiers.
- Do not alias a formatted date with the same name as the original column if you also sort by that column; the sort would then be by string.
