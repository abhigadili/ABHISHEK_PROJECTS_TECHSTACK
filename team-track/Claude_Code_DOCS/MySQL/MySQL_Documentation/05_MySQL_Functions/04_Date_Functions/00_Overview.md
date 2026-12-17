# MySQL Date Functions

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-date-functions/ |
| **Category** | MySQL Date Functions |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
This hub page groups the most frequently used MySQL date and time functions into eight sections. Each entry
links to its own tutorial; the page itself has no examples. The tutorials are listed below in the page's
order, with a short description of each.

## Section 1. Getting the current Date & Time
Functions that return the current date, the current time, or both.
- **CURDATE()** – today's date. Synonyms: `CURRENT_DATE()` and `CURRENT_DATE`.
- **CURRENT_TIME** – the current time. Synonyms: `CURRENT_TIME()` and `CURTIME()`.
- **NOW()** – current date and time. Synonyms: `CURRENT_TIMESTAMP()`, `CURRENT_TIMESTAMP`, `LOCALTIME()`,
  `LOCALTIMESTAMP()`.
- **SYSDATE()** – the moment at which the function itself runs.
- **UTC_TIMESTAMP()** – current date and time in UTC.
- **UTC_DATE()** – current date in UTC.
- **UTC_TIME()** – current time in UTC.

## Section 2. Calculating Date and Time
- **ADDTIME()** – add a time interval to a time or datetime value.
- **DATE_ADD()** – add a time value (interval) to a date. Synonym: `ADDDATE()`.
- **DATE_SUB()** – subtract an interval from a date.
- **DATEDIFF()** – difference between two dates, in days.
- **TIMEDIFF()** – difference between two time values.
- **TIMESTAMPADD()** – add an interval to (or subtract one from) a timestamp or date.
- **TIMESTAMPDIFF()** – difference between two timestamp values.
- **TIME_TO_SEC()** – convert a time argument into a number of seconds.
- **TO_DAYS()** – day number of a date, i.e. days elapsed since year 0.

## Section 3. Converting Functions
- **CONVERT_TZ()** – move a datetime value from one time zone to another.
- **FROM_DAYS()** – turn a day count into a date.
- **STR_TO_DATE()** – parse a string into a date.
- **FROM_UNIXTIME()** – turn a UNIX timestamp into a readable date/time.
- **UNIX_TIMESTAMP()** – turn a datetime into a UNIX timestamp.

## Section 4. Formatting Date & Time functions
- **DATE_FORMAT()** – format a date as a string using a format pattern.
- **TIME_FORMAT()** – format a time as a string using a format pattern.
- **GET_FORMAT()** – obtain a format string for a date, time, datetime or timestamp.

## Section 5. Extracting Date & Time Functions
Functions that pull individual components out of a date/time value.
- **DATE()** – the date part of a value.
- **EXTRACT()** – a chosen component of a date.
- **YEAR()** – the year.
- **YEARWEEK()** – the year and week.
- **QUARTER()** – the quarter of the year.
- **MONTH()** – the month.
- **WEEK()** – the week number.
- **WEEKDAY()** – the weekday index.
- **WEEKOFYEAR()** – calendar week (1-53); same as `WEEK(date, 3)`.
- **DAY()** – day of the month (1-31); `DAYOFMONTH` is a synonym.
- **DAYOFYEAR()** – day of the year (1-366).
- **DAYOFWEEK()** – day of the week (1-7).
- **HOUR()** – the hour of a time.
- **MINUTE()** – the minute of a time.
- **SECOND()** – the second of a time.
- **LAST_DAY()** – the last day of the month for a given date (the source describes the return as an integer
  representing that day).

## Section 6. Getting Month & Day Names
- **DAYNAME()** – the weekday name for a date.
- **MONTHNAME()** – the month name for a date.

## Section 7. Creating Date & Time Functions
- **MAKEDATE()** – build a date from a year and a day-of-year number.
- **MAKETIME()** – build a time from hour, minute and second.

## Section 8. Handling Period Functions
Functions that work with periods written as YYMM or YYYYMM.
- **PERIOD_ADD()** – add a number of months to a period (the source writes the formats as "YYMM or YYMMMM").
- **PERIOD_DIFF()** – number of months between two periods in YYMM or YYYYMM format.

## Key takeaways
- MySQL's date functions fall into eight groups: current date/time, arithmetic, conversion, formatting,
  extraction, names, construction and period handling.

## Additional explanation (not from source)
- `LAST_DAY()` actually returns a `DATE` value (e.g. `LAST_DAY('2024-02-10')` → `2024-02-29`).
- "YYMMMM" on the source page is presumably a typo for YYYYMM.
