# Understanding LOCAL & CASCADED in WITH CHECK OPTION Clause

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-views/mysql-view-with-local-check-option-vs-with-cascaded-check-option/ |
| **Category** | MySQL Views |
| **Sample database** | own demo table `t1` and views `v1`, `v2`, `v3` (created inside `classicmodels`) |
| **MySQL version notes** | `LOCAL` behaviour changed in MySQL 5.7.6 (see end) |

## Overview
This tutorial compares the two scopes of `WITH CHECK OPTION`: `LOCAL` and `CASCADED`. It assumes you
already know the basic `WITH CHECK OPTION` clause (covered in its own tutorial).

## Scope of the check: LOCAL vs CASCADED
- When a view has `WITH CHECK OPTION`, every `INSERT`, `UPDATE` or `DELETE` issued through it is verified
  against the view definition.
- A view can be stacked on other views, so MySQL may also have to check the conditions of those underlying
  views.
- `LOCAL` and `CASCADED` decide how far down that check reaches.
- If you write just `WITH CHECK OPTION`, MySQL uses `CASCADED`.

## MySQL WITH CASCADED CHECK OPTION

### Example 1: Base table and a view without check option
```sql
CREATE TABLE t1 (
    c INT
);
```

`v1` exposes rows with `c > 10`:

```sql
CREATE OR REPLACE VIEW v1 
AS
    SELECT 
        c
    FROM
        t1
    WHERE
        c > 10;
```

Since `v1` has no check option, this insert succeeds even though 5 is not greater than 10:

```sql
INSERT INTO v1(c) 
VALUES (5);
```

### Example 2: `v2` with WITH CASCADED CHECK OPTION
```sql
CREATE OR REPLACE VIEW v2 
AS
    SELECT c FROM v1 
WITH CASCADED CHECK OPTION;
```

```sql
INSERT INTO v2(c) 
VALUES (5);
```
**Output:**
```text
Error Code: 1369. CHECK OPTION failed 'classicmodels.v2'
```
`v2` has no `WHERE` of its own, but the cascaded check also applies `v1`'s condition `c > 10`, so the row
is rejected.

### Example 3: `v3` (no check option) on top of `v2`
```sql
CREATE OR REPLACE VIEW v3 
AS
    SELECT c
    FROM v2
    WHERE c < 20;
```

```sql
INSERT INTO v3(c) 
VALUES (8);
```
**Output:**
```text
Error Code: 1369. CHECK OPTION failed 'classicmodels.v3'
```
8 satisfies `v3`'s own `c < 20`, yet the insert fails: `v3` depends on `v2`, and `v2`'s cascaded check
enforces `v1`'s `c > 10`.

This one, on the other hand, succeeds:

```sql
INSERT INTO v3(c) VALUES (30);
```
`v3` itself has no check option (so its `c < 20` is not enforced), and 30 satisfies the rules that `v2`
cascades down (`c > 10`).

**Conclusion:** with `WITH CASCADED CHECK OPTION`, MySQL enforces the view's own conditions and, recursively,
those of every underlying view. (The source illustrates this with a diagram.)

## MySQL WITH LOCAL CHECK OPTION
The same setup is reused, but `v2` is switched to `LOCAL`.

### Example 4: Change `v2` to WITH LOCAL CHECK OPTION
```sql
ALTER VIEW v2 AS
    SELECT 
        c
    FROM
        v1 
WITH LOCAL CHECK OPTION;
```

```sql
INSERT INTO v2(c) 
VALUES (5);
```
This now succeeds. `v2` has no conditions of its own; it relies on `v1`, but `v1` has no check option, so
under `LOCAL` MySQL does not enforce `v1`'s rule. (The same insert failed when `v2` was `CASCADED`.)

### Example 5: Insert through `v3` again
```sql
INSERT INTO v3(c) VALUES (8);
```
This also succeeds now, because `v2`'s `LOCAL` option means `v1`'s rule is not checked. (It failed in the
cascaded version.) The source illustrates this with a diagram.

**Conclusion:** with `WITH LOCAL CHECK OPTION`, MySQL checks the rules of the view itself and of underlying
views that have their own `WITH LOCAL CHECK OPTION` or `WITH CASCADED CHECK OPTION`; underlying views without
any check option are skipped. `CASCADED`, in contrast, checks the rules of all underlying views.

**Version note:** Before MySQL 5.7.6, `WITH LOCAL CHECK OPTION` checked only the current view's rules and
ignored underlying views entirely.

## Key takeaways
- `WITH CHECK OPTION` defaults to `CASCADED`.
- `CASCADED`: the view's conditions plus all underlying views' conditions are enforced, whether or not those
  views have their own check option.
- `LOCAL`: the view's conditions plus only those underlying views that themselves declare a check option.
- Views with no check option never enforce their own `WHERE` on writes made directly through them.
