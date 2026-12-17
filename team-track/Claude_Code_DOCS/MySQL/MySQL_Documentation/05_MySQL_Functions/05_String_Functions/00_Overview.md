# MySQL String Functions

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/ |
| **Category** | MySQL String Functions |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
This hub page introduces the MySQL string functions used most often for working with character data. It gives a quick reference table of the functions that have their own tutorials, then groups a wider set of string functions by purpose.

## Tutorials listed on the page (in order)

| # | Function | What it does |
|---|---|---|
| 1 | `CONCAT` | Joins two or more strings into one. |
| 2 | `CONCAT_WS` | Joins several strings into one, putting a chosen separator between them. |
| 3 | `INSTR` | Gives the position where a substring first appears in a string. |
| 4 | `LENGTH` | Returns a string's length measured in bytes. |
| 5 | `CHAR_LENGTH` | Returns a string's length measured in characters. |
| 6 | `LEFT` | Returns a given number of characters from the start of a string. |
| 7 | `LOWER` | Converts a string to lowercase. |
| 8 | `LOCATE` | Gives the position of a substring, searching from a chosen starting point. |
| 9 | `LTRIM` | Strips leading spaces. |
| 10 | `REPLACE` | Replaces every occurrence of a substring with another string. |
| 11 | `REPEAT` | Repeats a string a given number of times. |
| 12 | `REVERSE` | Reverses a string. |
| 13 | `RIGHT` | Returns a given number of characters from the end of a string. |
| 14 | `RTRIM` | Strips trailing spaces. |
| 15 | `SUBSTRING` | Extracts part of a string from a start position, optionally with a length. |
| 16 | `SUBSTRING_INDEX` | Returns the part of a string before a given number of occurrences of a delimiter. |
| 17 | `TRIM` | Removes unwanted characters from a string. |
| 18 | `FIND_IN_SET` | Looks up a string inside a comma-separated list. |
| 19 | `FORMAT` | Formats a number for a locale, rounded to a set number of decimals. |
| 20 | `UPPER` | Converts a string to uppercase. |

## Functions grouped by purpose

### Concatenation
- `CONCAT()`: combine two or more strings into one.
- `CONCAT_WS()`: combine several strings into one, with a separator.

### Substrings
- `SUBSTRING()`: take a piece out of a string.
- `SUBSTRING_INDEX()`: take a piece of a string based on a delimiter.
- `LEFT()`: a given number of characters from the beginning.
- `RIGHT()`: a given number of characters from the end.
- `MID()`: a piece from the middle of a string; it is a synonym for `SUBSTRING()`.

### Searching and locating
- `LOCATE()`: position of a substring within a string.
- `POSITION()`: position of a substring; a synonym for `LOCATE()`.
- `INSTR()`: another way to find a substring's position.

### Case conversion
- `UPPER()`: to uppercase.
- `LOWER()`: to lowercase.

### Character manipulation
- `REPLACE()`: replace every occurrence of a substring.
- `TRIM()`: remove leading and trailing spaces.
- `LTRIM()`: remove leading spaces.
- `RTRIM()`: remove trailing spaces.
- `REPEAT()`: repeat a string a number of times.
- `REVERSE()`: reverse the order of characters.
- `INSERT()`: replace part of a string with a new substring.

### Whitespace (as grouped by the source)
- `SPACE()`: a string made of a number of spaces.
- `ASCII()`: the ASCII code of the leftmost character of a string.
- `CHAR()`: convert an ASCII code into a character.

### Length and count
- `LENGTH()`: length in bytes.
- `CHAR_LENGTH()`: length in characters.
- `OCTET_LENGTH()`: length in bytes.
- `BIT_LENGTH()`: length in bits.
- `CHARACTER_LENGTH()`: length in characters.
- `BIT_COUNT()`: number of bits set in a binary string.
- `STRCMP()`: compare two strings and report their relative order.

### Padding
- `LPAD()`: pad a string on the left with characters up to a given length.
- `RPAD()`: pad a string on the right with characters up to a given length.

## Key takeaways
- MySQL offers string functions for joining, extracting, searching, changing case, editing, measuring and padding text.
- Several functions are synonyms: `MID()` = `SUBSTRING()`, `POSITION()` ≈ `LOCATE()`, `CHARACTER_LENGTH()` = `CHAR_LENGTH()`, `OCTET_LENGTH()` = `LENGTH()`.

## Additional explanation (not from source)
- `BIT_COUNT()` actually counts the 1-bits in its (numeric or binary) argument, and `ASCII()`/`CHAR()` are not whitespace functions; the source simply lists them under those headings.
