# MySQL Full-Text Search

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-full-text-search/ |
| **Category** | MySQL Full-Text Search |
| **Sample database** | none (hub page) |
| **MySQL version notes** | None stated in source |

## Overview
Full-text search is MySQL's way of searching efficiently inside text stored in the database. Instead of
matching character patterns, it searches natural-language text, going further than `LIKE` or regular
expressions.

## Why not LIKE or regular expressions?
- **`LIKE`** does basic pattern matching with wildcards: `%` (any sequence of characters) and `_` (exactly
  one character). It is easy to use but can be slow for complex text searches over large data sets.
- **Regular expressions** allow much richer, more precise patterns, but they are harder to write and read,
  and they also perform poorly on large data sets.
- **Full-text search** uses an algorithm that takes word relevance, word proximity and search-term context
  into account, giving more accurate results. It supports Boolean operators, phrase searches and sorting
  by relevance, has built-in stopword removal, and allows custom dictionaries and word stemming.
- Crucially, it is designed for large data sets and is generally faster than `LIKE` and regex.

## MySQL full-text search features
- **Native SQL-like interface** – full-text searches are written as SQL-like statements.
- **Fully dynamic index** – the index on a text column updates automatically when that column's data changes.
- **Moderate index size** – a `FULLTEXT` index is relatively compact.
- **Speed** – complex search queries run fast.

Full-text indexes are supported only for MyISAM and InnoDB tables.

## MySQL Full-Text search tutorials (in order)
1. **Creating full-text index** – create a full-text index for efficient searching.
2. **Performing full-text searches with MATCH() and AGAINST() functions** – the functions that run
   full-text searches.
3. **Natural Language Full-Text Searches** – MySQL finds documents relevant to a free-form,
   natural-language query.
4. **Boolean Full-Text Searches** – Boolean full-text search and its main features, with examples.
5. **Query Expansion** – an important full-text feature that widens the search.
6. **Using MySQL ngram Full-Text Parser** – full-text search for ideographic languages such as Chinese,
   Japanese and Korean.
7. **Optimizing full-text search performance** – how to make full-text searches faster.
