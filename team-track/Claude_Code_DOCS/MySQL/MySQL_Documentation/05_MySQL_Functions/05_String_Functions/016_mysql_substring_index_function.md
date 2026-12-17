# MySQL SUBSTRING_INDEX Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-string-functions/mysql-substring_index-function/ |
| **Category** | MySQL String Functions |
| **Sample database** | classicmodels (`customers`) |
| **MySQL version notes** | None stated in source |

## Overview
`SUBSTRING_INDEX()` cuts a string at the n-th occurrence of a delimiter and returns the part before it (counting from the left) or after it (counting from the right).

## MySQL SUBSTRING_INDEX() function overview

```sql
SUBSTRING_INDEX(str,delimiter,n)
```

- `str`: the string to extract from.
- `delimiter`: the separator string. Matching against it is case-sensitive.
- `n`: how many delimiter occurrences to count; may be positive or negative.
  - Positive `n`: counting from the left, return everything before the n-th delimiter.
  - Negative `n`: counting from the right, return everything after the n-th delimiter (i.e. the right-hand part).

## MySQL SUBSTRING_INDEX() function examples

### Example 1: Positive number of occurrences
With delimiter `l` and `n = 1`, everything up to the first `l` is returned:

```sql
SELECT 
    SUBSTRING_INDEX('Hello World', 'l', 1);
```
**Output:**
```text
+----------------------------------------+
| SUBSTRING_INDEX('Hello World', 'l', 1) |
+----------------------------------------+
| He                                     |
+----------------------------------------+
1 row in set (0.00 sec)
```

With `n = 2`, the result stops before the second `l`:

```sql
SELECT 
    SUBSTRING_INDEX('Hello World', 'l', 2);
```
**Output:**
```text
+----------------------------------------+
| SUBSTRING_INDEX('Hello World', 'l', 2) |
+----------------------------------------+
| Hel                                    |
+----------------------------------------+
1 row in set (0.00 sec)        
```

With `n = 3`, it stops before the third `l` (the one in `World`):

```sql
SELECT 
    SUBSTRING_INDEX('Hello World', 'l', 3);
```
**Output:**
```text
+----------------------------------------+
| SUBSTRING_INDEX('Hello World', 'l', 3) |
+----------------------------------------+
| Hello Wor                              |
+----------------------------------------+
1 row in set (0.00 sec)
```

### Example 2: Negative number of occurrences
With `n = -1`, the function counts from the right and returns what follows the first `l` found from that side:

```sql
SELECT 
    SUBSTRING_INDEX('Hello World', 'l', -1);
```
**Output:**
```text
+-----------------------------------------+
| SUBSTRING_INDEX('Hello World', 'l', -1) |
+-----------------------------------------+
| d                                       |
+-----------------------------------------+
1 row in set (0.00 sec)
```

Using `-2` and `-3`:

```sql
SELECT 
    SUBSTRING_INDEX('Hello World', 'l', - 2) result1,
    SUBSTRING_INDEX('Hello World', 'l', - 3) result2;
```
**Output:**
```text
+---------+----------+
| result1 | result2  |
+---------+----------+
| o World | lo World |
+---------+----------+
1 row in set (0.00 sec)
```

### Example 3: Using SUBSTRING_INDEX() with table data
Using the `customers` table (shown as a diagram in the source), take the text before the first space in `addressLine1` as the house number, for customers located in the USA:

```sql
SELECT 
    customerName,
    addressLine1,
    SUBSTRING_INDEX(addressLine1, ' ', 1) house_no
FROM
    customers
WHERE
    country = 'USA'
ORDER BY 
    customerName;
```
**Output:** the source shows only a partial result as a screenshot, with columns `customerName`, `addressLine1` and `house_no`, where `house_no` holds the leading number of each address.

## Key takeaways
- `SUBSTRING_INDEX()` returns the part of a string before a given number of delimiter occurrences (from the left for positive `n`, from the right for negative `n`).
