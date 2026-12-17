# MySQL Regular Expressions

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-regular-expressions/ |
| **Category** | MySQL Regular Expressions |
| **Sample database** | none (string literals only) |
| **MySQL version notes** | ICU-based regex engine since MySQL 8.0.4; earlier versions used Henry Spencer's byte-based implementation |

## Overview
A regular expression is a specially written string that describes a search pattern. It offers a compact and flexible way to find text such as characters or words that follow a pattern: e-mail addresses, IP addresses, phone numbers, social security numbers and so on. Regular expressions have their own syntax, understood by a regular expression processor, and are supported in many programming languages and databases, MySQL included.

**Pros:** you are no longer restricted to the simple `%` and `_` wildcards of `LIKE`; a rich set of metacharacters lets you build flexible patterns.

**Cons:** complex patterns are hard to read and maintain, so it is a good idea to add an SQL comment explaining what a pattern does. Complicated patterns can also slow down data retrieval.

MySQL implements regular expressions with International Components for Unicode (ICU), giving full Unicode support and safe handling of multibyte characters.

**Version note:** before MySQL 8.0.4, MySQL used Henry Spencer's regular expression implementation, which operated on bytes and was not multibyte safe.

## MySQL regular expression functions & operators

| Name | Description |
|---|---|
| REGEXP | Return 1 if a string matches a regular expression or 0 otherwise. |
| REGEXP_INSTR() | Return the starting index of a substring that matches a regular expression. |
| REGEXP_LIKE() | Test if a string matches a regular expression. |
| REGEXP_REPLACE() | Replace substrings that match a regular expression. |
| REGEXP_SUBSTR() | Extract a substring that matches a regular expression. |
| RLIKE | Determine if a string matches a regular expression. |

## Regular expression syntax (basics)
The page covers only the fundamental building blocks.

### 1) Literals
An ordinary string is itself a regular expression that matches that exact text:

```sql
'MySQL'
```
Against the input `'MySQL is awesome'` this pattern finds one match.

### 2) Character classes
A character class stands for a set of characters, such as digits (0-9) or letters (a-z).

| Character class | Description |
|---|---|
| \d | matches a single digit from 0 to 9. |
| \w | matches a word character set that includes alphabet, digit, and underscore. |
| \s | matches a whitespace including a space, a tab a new line, a carriage return, and a vertical tab. |

Each class has an uppercase inverse: `\D` matches any single non-digit, `\W` any single non-word character, and `\S` any single non-whitespace character.

### 3) Anchors
Anchors match a position rather than a character: `^` is the start of the string and `$` is the end. For example, `^\d` matches a digit only at the very beginning, such as the `1` in `'1 dolphin'`.

### 4) Quantifiers
Quantifiers say how many times the preceding character or class must appear:

| Quantifier | Description |
|---|---|
| * | Matches zero or more occurrences of the preceding character or class. |
| + | Matches one or more occurrences of the preceding character or class. |
| ? | Matches zero or one occurrence of the preceding character or class. |
| {n} | Matches exactly n occurrences of the preceding character or class. |
| {n,} | Matches n or more occurrences of the preceding character or class. |
| {n,m} | Matches between n and m occurrences of the preceding character or class. |

## MySQL regular expression examples

### Example 1: Checking whether a string matches (REGEXP / RLIKE)
```sql
expression REGEXP pattern
```
The operator yields 1 when `expression` matches `pattern` and 0 otherwise. If either operand is `NULL`, the source states it returns 0.

Test whether `'MySQL 8'` contains one or more digits (`\\d+`; the backslash is doubled inside an SQL string literal):

```sql
SELECT 'MySQL 8' REGEXP '\\d+';
```
**Output:**
```text
+-------------------------+
| 'MySQL 8' REGEXP '\\d+' |
+-------------------------+
|                       1 |
+-------------------------+
1 row in set (0.00 sec)
```

Without the `8` there are no digits, so the result is 0:

```sql
SELECT 'MySQL' REGEXP '\\d+';
```
**Output:**
```text
+-----------------------+
| 'MySQL' REGEXP '\\d+' |
+-----------------------+
|                     0 |
+-----------------------+
1 row in set (0.00 sec)
```

`RLIKE` behaves identically:

```sql
SELECT 'MySQL 8' RLIKE '\\d+';
```
**Output:**
```text
+------------------------+
| 'MySQL 8' RLIKE '\\d+' |
+------------------------+
|                      1 |
+------------------------+
1 row in set (0.00 sec)
```

`REGEXP` and `RLIKE` are both synonyms for `REGEXP_LIKE()`.

> **Added note (not from source):** according to the MySQL manual, `REGEXP`/`RLIKE` actually return `NULL`
> (not 0) when either operand is `NULL`.

### Example 2: Position of a match (REGEXP_INSTR)
Basic form (the function accepts further optional parameters, covered in its own tutorial):

```sql
REGEXP_INSTR(expression, patttern)
```

Find where the first number begins in `'MySQL 8.0 Release'`:

```sql
SELECT 
   REGEXP_INSTR('MySQL 8.0 Release', '\\d+') position;
```
**Output:**
```text
+----------+
| position |
+----------+
|        7 |
+----------+
1 row in set (0.00 sec)
```
The `8` sits at index 7.

### Example 3: Extracting a match (REGEXP_SUBSTR)
```sql
REGEXP_SUBSTR(expression, patttern)
```

Return the first number in `'MySQL 8.0 Release'`:

```sql
SELECT 
  REGEXP_SUBSTR('MySQL 8.0 Release', '\\d+') version;
```
**Output:**
```text
+---------+
| version |
+---------+
| 8       |
+---------+
1 row in set (0.00 sec)
```

### Example 4: Replacing matches (REGEXP_REPLACE)
```sql
REGEXP_REPLACE(
  expression, 
  pattern, 
  replacement
)
```

Replace the number with 9:

```sql
SELECT 
  REGEXP_REPLACE('MySQL 8 Release', '\\d+', 9);
```
**Output:**
```text
+----------------------------------------------+
| REGEXP_REPLACE('MySQL 8 Release', '\\d+', 9) |
+----------------------------------------------+
| MySQL 9 Release                              |
+----------------------------------------------+
1 row in set (0.00 sec)
```

(The syntax lines above spell the parameter as `patttern`, as in the source; it is just a placeholder name.)

## Tutorials in this section
1. MySQL REGEXP (`001_mysql_regexp.md`)
2. MySQL REGEXP_INSTR() Function (`002_mysql_regexp_instr.md`)
3. MySQL REGEXP_LIKE() Function (`003_mysql_regexp_like.md`)
4. MySQL REGEXP_REPLACE() Function (`004_mysql_regexp_replace.md`)
5. MySQL REGEXP_SUBSTR() Function (`005_mysql_regexp_substr.md`)

## Key takeaways
- Regular expressions describe text patterns and are far more flexible than `LIKE` wildcards, at the cost of readability and sometimes speed.
- MySQL offers `REGEXP`/`RLIKE`, `REGEXP_LIKE()`, `REGEXP_INSTR()`, `REGEXP_SUBSTR()` and `REGEXP_REPLACE()`.
- Basic building blocks: literals, character classes (`\d`, `\w`, `\s` and inverses), anchors (`^`, `$`) and quantifiers (`*`, `+`, `?`, `{n}`, `{n,}`, `{n,m}`).
