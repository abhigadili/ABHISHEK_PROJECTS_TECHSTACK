# MySQL Full-Text Index Performance

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-full-text-search/mysql-full-text-index-performance/ |
| **Category** | MySQL Full-Text Search |
| **Sample database** | none (generic `your_table`; `posts` table from earlier tutorials) |
| **MySQL version notes** | None stated in source |

## Overview
Full-text indexes make searching large amounts of text efficient, but getting the best performance requires
care both when the index is built and when it is queried. This page lists tips for each stage.

## Creating Full-Text Indexes

### 1) Choose the right table storage engine
- Both MyISAM and InnoDB support full-text indexes.
- MyISAM has traditionally been faster for read-heavy workloads; InnoDB offers better transactional
  support overall.
- Pick the engine that fits your performance needs. Adding the index looks like this:

```sql
ALTER TABLE your_table
    ADD FULLTEXT index_name (column1, column2);
```

### 2) Optimize for InnoDB
For InnoDB, consider tuning `innodb_ft_sort_pll_degree`, which controls how many threads sort in parallel
while the index is built. Try different values to find what suits your workload.

```sql
-- Example: Setting the parallelism degree
SET GLOBAL innodb_ft_sort_pll_degree = 4;
```

> **Added note (not from source):** `innodb_ft_sort_pll_degree` is a read-only variable in MySQL, so this
> `SET GLOBAL` will fail; set it at server start-up or in the `[mysqld]` section of the config file instead.

### 3) Batch Indexing
With large data sets, the source suggests splitting the indexing work into smaller batches to use system
resources more efficiently and avoid timeouts. The example it gives:

```sql
CREATE FULLTEXT INDEX index_name
    ON your_table (column1, column2)
    WITH PARSER ngram;
```
> **Added note (not from source):** this statement simply creates an ngram full-text index; it does not by
> itself batch anything. A common approach to the batching idea is to create the index on an empty table and
> then load data in chunks, or to load the data first and build the index once.

## Improving Full-Text Search Performance

### 1) Optimize Query Structure
Write queries that use prefix and phrase searches to get better results:

```sql
SELECT * FROM your_table
    WHERE MATCH(column1, column2) 
    AGAINST ('"your keyword"' IN BOOLEAN MODE);
```

### 2) Use Boolean Full-Text Searches
Boolean mode supports operators (the source names AND, OR and NOT) for more precise and flexible queries:

```sql
-- Example: Boolean full-text search
SELECT * FROM your_table
    WHERE MATCH(column1, column2) 
    AGAINST ('+keyword1 -keyword2' IN BOOLEAN MODE);
```

### 3) Adjust the Minimum Word Length
The `ft_min_word_len` variable sets the shortest word length included in the full-text index. Smaller
values can lead to more relevant results.

```sql
-- Example: Setting minimum word length
SET GLOBAL ft_min_word_len = 3;
```

> **Added note (not from source):** `ft_min_word_len` and `ft_max_word_len` apply to MyISAM and are
> read-only at runtime (set them in the config file and rebuild the index). For InnoDB, the equivalents are
> `innodb_ft_min_token_size` and `innodb_ft_max_token_size`.

### 4) Monitor and Optimize Index Size
Large full-text indexes can slow searches, so check their size regularly with `SHOW TABLE STATUS`. For the
`posts` table:

```sql
SHOW TABLE STATUS LIKE 'posts'\G
```
**Output:**
```text
*************************** 1. row ***************************
           Name: posts
         Engine: InnoDB
        Version: 10
     Row_format: Dynamic
           Rows: 10
 Avg_row_length: 1638
    Data_length: 16384
Max_data_length: 0
   Index_length: 16384
      Data_free: 0
 Auto_increment: 11
    Create_time: 2023-11-25 11:10:23
    Update_time: 2023-11-25 11:10:28
     Check_time: NULL
      Collation: utf8mb4_0900_ai_ci
       Checksum: NULL
 Create_options:
        Comment:
1 row in set (0.00 sec)
```
`Index_length` shows the space used by indexes.

You may also want to rebuild indexes periodically or adjust `ft_max_word_len`:

```sql
SET GLOBAL ft_max_word_len = 20;
```

## Key takeaways
- Create full-text indexes on the right columns and tune the related configuration variables to improve
  full-text search performance.
- Write full-text queries that make effective use of the index.

## Additional explanation (not from source)
- For InnoDB, `OPTIMIZE TABLE` with `innodb_optimize_fulltext_only=ON` rebuilds/compacts only the full-text
  index, which helps after many updates or deletes.
