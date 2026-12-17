# MySQL JSON_SEARCH() Function

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-json/mysql-json_search/ |
| **Category** | MySQL JSON › Searching in JSON documents |
| **Sample database** | none (literal JSON documents) |
| **MySQL version notes** | None stated in source |

## Overview
`JSON_SEARCH()` looks for a string inside a JSON document and returns the path (or paths) where it is found.

## Syntax
```sql
JSON_SEARCH(json_document, one_or_all, search_str [, escape_char])
```
- `json_document`: the JSON document to search.
- `one_or_all`:
  - `'one'` - stop at the first match and return a single path string;
  - `'all'` - return a JSON array of every matching path.
- `search_str`: the string or pattern to look for. Wildcards are allowed: `%` matches any number of
  characters, `_` matches exactly one character.
- `escape_char`: put this character in front of `%` or `_` in `search_str` to make them literal. If omitted or
  `NULL`, the escape character is `\`. Otherwise it must be a constant that is empty or a single character.
- `path`: the source also lists a `path` argument, describing it as determining how the search string is
  interpreted ('one' as a path, 'all' as a wildcard pattern).

> **Added note (not from source):** in the MySQL manual the full signature is
> `JSON_SEARCH(json_doc, one_or_all, search_str[, escape_char[, path] ...])`; the optional `path` arguments
> limit the search to those parts of the document. The source's description of `path` above is unclear.

Return value: `NULL` if `json_doc`, `search_str` or the path-mode argument is `NULL`.

Errors are raised when:
- `json_doc` is not valid JSON;
- any `path` argument is not a valid path expression;
- `one_or_all` is neither `'one'` nor `'all'`;
- `escape_char` is not a constant expression.

## Examples

### Example 1: First occurrence
```sql
SELECT 
  JSON_SEARCH(
    '{"name": "John", "age": 25, "username": "John"}', 
    'one', 
    'John'
  ) path;
```
**Output:**
```text
+----------+
| path     |
+----------+
| "$.name" |
+----------+
1 row in set (0.00 sec)
```
`"John"` occurs twice, but `'one'` returns only the first path, `"$.name"`.

### Example 2: All occurrences
```sql
SELECT 
  JSON_SEARCH(
    '{"name": "John", "age": 25, "username": "John"}', 
    'all', 
    'John'
  ) path;
```
**Output:**
```text
+--------------------------+
| path                     |
+--------------------------+
| ["$.name", "$.username"] |
+--------------------------+
1 row in set (0.00 sec)
```

### Example 3: The `%` wildcard
Find every value that starts with `john` followed by anything:

```sql
SELECT 
  JSON_SEARCH(
    '{"name": "john", "age": 25, "email": "[email protected]"}', 
    'all', 
    'john%'
  ) path;
```
**Output:**
```text
+-----------------------+
| path                  |
+-----------------------+
| ["$.name", "$.email"] |
+-----------------------+
1 row in set (0.00 sec)
```

> **Added note (not from source):** the email value appears as `[email protected]` because of the website's
> e-mail obfuscation; in the original it is an address beginning with `john`, which is why `$.email` matches.

### Example 4: The `_` wildcard
Find values made of any single character followed by `oe`:

```sql
SELECT 
  JSON_SEARCH(
    '[{"name": "Joe", "age": 25, "salary":"100_000"},
      {"name": "Doe", "age": 27, "salary":"120_000"}]', 
    'all', 
    '_oe'
  ) path;
```
**Output:**
```text
+----------------------------+
| path                       |
+----------------------------+
| ["$[0].name", "$[1].name"] |
+----------------------------+
1 row in set (0.00 sec)
```
Both `"Joe"` and `"Doe"` match.

### Example 5: Using an escape character
Document used:

```sql
{"code": "S_100", "name":"Sx100"}
```

A naive search for `"S_100"`:

```sql
SELECT 
  JSON_SEARCH(
    '{"code": "S_100", "name":"Sx100"}', 
    "all", "S_100"
  ) path;
```
**Output:**
```text
+----------------------+
| path                 |
+----------------------+
| ["$.code", "$.name"] |
+----------------------+
```
Because `_` is a wildcard, it matches both the literal `_` in `"S_100"` and the `x` in `"Sx100"`, so both
paths come back.

Escaping `_` with the default escape character `\` makes it literal:

```sql
SELECT 
  JSON_SEARCH(
    '{"code": "S_100", "name":"Sx100"}', 
    "all", "S\_100"
  ) path;
```
**Output:**
```text
+----------+
| path     |
+----------+
| "$.code" |
+----------+
1 row in set (0.00 sec)
```

You can also choose your own escape character through the `escape_char` argument - here `$`:

```sql
SELECT 
  JSON_SEARCH(
    '{"code": "S_100", "name":"Sx100"}', 
    "all", "S$_100", '$'
  ) path;
```
**Output:**
```text
+----------+
| path     |
+----------+
| "$.code" |
+----------+
1 row in set (0.00 sec)
```
`$` precedes `_`, so `_` is treated as a literal underscore and only `$.code` matches.

## Key takeaways
- `JSON_SEARCH()` returns the path(s) at which a given string occurs in a JSON document.

## Additional explanation (not from source)
- `JSON_SEARCH()` only matches string values; numbers such as `"age": 25` are never matched.
