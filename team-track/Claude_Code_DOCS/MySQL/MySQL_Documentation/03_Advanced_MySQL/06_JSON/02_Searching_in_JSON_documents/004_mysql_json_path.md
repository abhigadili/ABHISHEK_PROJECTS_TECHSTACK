# MySQL JSON Path

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json-path/ |
| **Category** | MySQL JSON › Searching in JSON documents |
| **Sample database** | none (literal JSON documents) |
| **MySQL version notes** | None stated in source |

## Overview
A JSON path is an expression that points at one or more elements inside a JSON document - a kind of address
for the data you want. MySQL's JSON functions accept path expressions to locate elements.

## JSON path syntax elements
- **Scope (`$`)** - stands for the JSON document itself, i.e. its root.
- **Path legs** - a path is built from one or more legs, of three kinds:
  - **Member**: a period (`.`) followed by a key name or `*`; selects a member of an object.
  - **Array location**: square brackets (`[]`) with an index `N`, or `*` for every element of an array.
  - **Double asterisk (`**`)**: a special token meaning a recursive search across all paths in the document.
- **Key names** - written either in double quotes or as valid ECMAScript identifiers; they name the keys of a
  JSON object.

## Examples

### Example 1: Accessing a specific key of an object
Given this document:

```sql
{
   "name": "John",
   "age": 25,
   "job": "MySQL Developer"
}
```

the `age` key is addressed by:

```sql
"$.age"
```

`$` is the root, the period selects an object member, and `age` is the member's name. Using it with
`JSON_EXTRACT()`:

```sql
SELECT 
  JSON_EXTRACT(
    '{"name":"John","age":25,"job":"MySQL Developer"}', 
    "$.age"
  ) age
```
**Output:**
```text
25
```

### Example 2: Accessing all members of an object
```sql
'$.*'
```
- `$` is the document root.
- `.` accesses members of an object.
- `*` means every member.

```sql
SELECT 
  JSON_EXTRACT(
    '{"name":"John","age":25,"job":"MySQL Developer"}', 
    "$.*"
  ) properties;
```
**Output:**
```text
+---------------------------------+
| properties                      |
+---------------------------------+
| [25, "MySQL Developer", "John"] |
+---------------------------------+
1 row in set (0.00 sec)
```
Because the path matches several values, `JSON_EXTRACT()` wraps all member values in a JSON array.

### Example 3: Accessing an array element by index
Given the array:

```sql
["PHP", "MySQL", "JavaScript"]
```

the second element (indexes start at 0) is:

```sql
'$[1]'
```

```sql
SELECT 
  JSON_EXTRACT(
    '["PHP","MySQL","JavaScript"]', 
    "$[1]"
  ) result;
```
**Output:**
```text
+---------+
| result  |
+---------+
| "MySQL" |
+---------+
1 row in set (0.00 sec)
```

### Example 4: Accessing all elements of an array
```sql
'$[*]'
```
- `$` is the root, `[]` accesses array elements, and `*` means all of them.

```sql
SELECT 
  JSON_EXTRACT(
    '["PHP","MySQL","JavaScript"]', 
    "$[*]"
  ) result;
```
**Output:**
```text
+--------------------------------+
| result                         |
+--------------------------------+
| ["PHP", "MySQL", "JavaScript"] |
+--------------------------------+
1 row in set (0.00 sec)
```
The result is an array holding every element of the original array.

### Example 5: Combining path legs
Given:

```sql
{
  "name": "John",
  "age": 25,
  "job": "MySQL Developer",
  "skills": [
    "PHP",
    "MySQL",
    "JavaScript"
  ]
}
```

a member leg followed by an array leg reaches the second skill:

```sql
$.skills[1]
```

```sql
SELECT 
  JSON_EXTRACT(
    '{"name":"John","age":25,"job":"MySQL Developer","skills":["PHP","MySQL","JavaScript"]}', 
    "$.skills[1]"
  ) result;
```
**Output:**
```text
+---------+
| result  |
+---------+
| "MySQL" |
+---------+
1 row in set (0.00 sec)
```

## Key takeaways
- JSON paths let you navigate to elements in a JSON document.
- `$` denotes the current JSON document (the root).
- `.` selects a member of an object.
- `[N]` selects the (N+1)th element of an array (indexes are zero-based).
- `*` selects all members of an object or all elements of an array.

> **Added note (not from source):** the source's summary says `[N]` accesses the "(N-1)th" element; since
> indexes are zero-based (`$[1]` returned the second element above), `[N]` is actually the (N+1)th element.
