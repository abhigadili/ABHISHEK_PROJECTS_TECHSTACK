# MySQL InnoDB Architecture

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-innodb-architecture/ |
| **Category** | MySQL Administration › InnoDB Storage Engine Configuration |
| **Sample database** | none |
| **MySQL version notes** | The architecture diagram describes MySQL 8.0 |

## Overview
InnoDB, MySQL's default engine, is built for reliability and performance. The source includes a diagram (image
only) of the MySQL 8.0 InnoDB architecture, which is divided into two groups of structures:
- in-memory structures;
- on-disk structures.

## In-memory structures
These manage and speed up how data is stored and fetched:
- Buffer pool
- Change buffer
- Adaptive hash index
- Log buffer

### Buffer pool
- Caches frequently used data so reads and writes happen in memory, cutting costly disk I/O and greatly speeding
  up queries.
- Its size is configurable as a share of system memory. On a dedicated MySQL server, up to 80% of physical memory
  can be given to it.
- Tuning knobs: buffer pool size, number of buffer pool instances, and buffer pool chunk size.

### Change buffer
- Caches changes to secondary index pages that are not currently in the buffer pool.
- `INSERT`, `UPDATE` and `DELETE` modify both table data and secondary index pages; buffering the index changes
  avoids slow I/O when those pages aren't loaded.

### Adaptive hash index
- An in-memory structure that speeds up some read operations by giving a fast lookup into frequently used index
  pages.

### Log buffer
- Memory that holds changes waiting to be written to the transaction logs.
- Logging to memory first and flushing periodically to the on-disk redo log improves performance.
- The default size suits most applications; write-heavy workloads may benefit from a larger log buffer.

## On-disk structures
These keep data permanently on disk, protect integrity, store data efficiently and support transactions:
- System tablespace
- File-per-table tablespaces
- General tablespaces
- Undo tablespaces
- Temporary tablespaces
- Doublewrite buffer
- Redo log
- Undo logs

### System tablespace
- Storage area for the change buffer.
- Consists of one or more data files; by default `ibdata1` in the data directory.
- The `innodb_data_file_path` startup option sets the number and size of these files.

### File-per-table tablespaces
- Hold the actual data of InnoDB tables: each table and its indexes go into its own `.ibd` file.
- For a table `tbl_name`, InnoDB creates `tbl_name.idb` in the data directory (as the source writes it; the
  extension is `.ibd`, as stated just before).

### General tablespaces
- Shared tablespaces that can hold many tables, created with `CREATE TABLESPACE`.
- Tables sharing one general tablespace need less tablespace metadata in memory, which can save memory compared
  with file-per-table tablespaces.

### Undo tablespaces
- Hold undo logs with the information needed to reverse a transaction's latest changes.
- By default there are two: `innodb_undo_001` and `innodb_undo_002`.

### Temporary tablespaces
- Temporary tables are stored in session temporary tablespaces.
- Rollback segments for changes to temporary tables live in the global temporary tablespace.

### Doublewrite buffer
- Pages flushed from the buffer pool are first written here before going to the InnoDB data files.
- If a storage problem occurs, InnoDB can recover a good copy of the page from it.

### Redo log
- A disk structure recording changes to table data, used during crash recovery to fix data written by unfinished
  transactions.
- Data-changing statements (`INSERT`, `UPDATE`, `DELETE`) are recorded in the redo log files.
- After a crash, MySQL replays the unfinished modifications before it starts accepting connections.
- Stored in a set of files such as `ib_logfile0`, `iblogfile1`, ... (names as given in the source).

### Undo logs
- Hold what is needed to roll back. When you roll back a transaction, InnoDB uses the undo log to reverse its
  changes.
- Stored in files often named `undo_001.ibd`, `udo_002.ibd`, and so on (names as given in the source).

## Key takeaways
- InnoDB has in-memory and on-disk structures.
- The buffer pool caches hot data in memory, reducing disk I/O and improving performance.
- On-disk structures such as the doublewrite buffer, undo logs and redo logs protect integrity and enable recovery.

## Additional explanation (not from source)
- In MySQL 8.0.30 and later, redo log files are kept in an `#innodb_redo` directory as `#ib_redoN` files rather
  than `ib_logfile0`/`ib_logfile1`.
