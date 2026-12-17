# PHP MySQL BLOB

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/php-mysql/php-mysql-blob/ |
| **Category** | PHP MySQL Tutorial |
| **Sample database** | classicmodels database (as the connection target) with own demo table `files` |
| **MySQL version notes** | None stated in source (a code comment mentions PHP versions before 5.3.6) |

## Overview
This tutorial handles BLOB data in MySQL with PHP PDO: inserting files, updating them and reading them back.

Sometimes, for example for security reasons, large objects such as images, PDFs or videos are kept inside the
database. MySQL's `BLOB` (binary large object) type stores large amounts of binary data. How big a BLOB can be in
practice is limited by available memory and by the communication packet size, which you can raise through
MySQL's `max_allowed_packet` variable and PHP's `post_max_size` setting.

## Setting up
### The files table
- `id`: auto-increment primary key.
- `mime`: the file's MIME type.
- `data`: a `BLOB` holding the file content.
```sql
CREATE TABLE files (
    id   INT           AUTO_INCREMENT PRIMARY KEY,
    mime VARCHAR (255) NOT NULL,
    data BLOB          NOT NULL
);
```

### The BlobDemo class
```php
<?php

/**
 * PHP MySQL BLOB Demo
 */
class BlobDemo {

    const DB_HOST = 'localhost';
    const DB_NAME = 'classicmodels';
    const DB_USER = 'root';
    const DB_PASSWORD = '';

    /**
     * Open the database connection
     */
    public function __construct() {
        // open database connection
        $conStr = sprintf("mysql:host=%s;dbname=%s;charset=utf8", self::DB_HOST, self::DB_NAME);

        try {
            $this->pdo = new PDO($conStr, self::DB_USER, self::DB_PASSWORD);
            //for prior PHP 5.3.6
            //$conn->exec("set names utf8");
        } catch (PDOException $e) {
            echo $e->getMessage();
        }
    }

    /**
     * close the database connection
     */
    public function __destruct() {
        // close the database connection
        $this->pdo = null;
    }

}
```
The constructor `__construct()` opens the connection and the destructor `__destruct()` closes it.

## Insert BLOB data into the database
PDO works with BLOBs through streams and prepared statements. To store a file's contents:
1. Open the file for reading in binary mode.
2. Build an `INSERT` statement.
3. Bind the file handle with `bindParam()` and call `execute()`.

### Method: insertBlob()
```php
   /**
     * insert blob into the files table
     * @param string $filePath
     * @param string $mime mimetype
     * @return bool
     */
    public function insertBlob($filePath, $mime) {
        $blob = fopen($filePath, 'rb');

        $sql = "INSERT INTO files(mime,data) VALUES(:mime,:data)";
        $stmt = $this->pdo->prepare($sql);

        $stmt->bindParam(':mime', $mime);
        $stmt->bindParam(':data', $blob, PDO::PARAM_LOB);

        return $stmt->execute();
    }
```
`PDO::PARAM_LOB` tells PDO to treat the bound value as a stream.

## Update an existing BLOB column
Updating uses the same approach as inserting.

### Method: updateBlob()
```php
   /**
     * update the files table with the new blob from the file specified
     * by the filepath
     * @param int $id
     * @param string $filePath
     * @param string $mime
     * @return bool
     */
    function updateBlob($id, $filePath, $mime) {

        $blob = fopen($filePath, 'rb');

        $sql = "UPDATE files
                SET mime = :mime,
                    data = :data
                WHERE id = :id;";

        $stmt = $this->pdo->prepare($sql);

        $stmt->bindParam(':mime', $mime);
        $stmt->bindParam(':data', $blob, PDO::PARAM_LOB);
        $stmt->bindParam(':id', $id);

        return $stmt->execute();
    }
```

## Query data from the BLOB column
Steps:
1. Build a `SELECT` statement.
2. Bind output columns with the `PDOStatement` method `bindColumn()`.
3. Execute the statement (and fetch with `PDO::FETCH_BOUND`).

### Method: selectBlob()
```php
    /**
     * select data from the the files
     * @param int $id
     * @return array contains mime type and BLOB data
     */
    public function selectBlob($id) {

        $sql = "SELECT mime,
                        data
                   FROM files
                  WHERE id = :id;";

        $stmt = $this->pdo->prepare($sql);
        $stmt->execute(array(":id" => $id));
        $stmt->bindColumn(1, $mime);
        $stmt->bindColumn(2, $data, PDO::PARAM_LOB);

        $stmt->fetch(PDO::FETCH_BOUND);

        return array("mime" => $mime,
            "data" => $data);
    }
```

## PHP MySQL BLOB examples
The `BlobDemo` class is used to store a GIF image and a PDF file in the `files` table.

### Example 1: Storing and displaying a GIF image
Insert `images/php-mysql-blob.gif`:
```php
$blobObj = new BlobDemo();

// test insert gif image
$blobObj->insertBlob('images/php-mysql-blob.gif',"image/gif");
```
The source shows a screenshot of the resulting row in `files` (id 1, MIME type `image/gif`, binary data).

Read it back and send it to the browser as an image:
```php
$a = $blobObj->selectBlob(1);
header("Content-Type:" . $a['mime']);
echo $a['data'];
```
The source shows a screenshot of the GIF rendered in the browser.

### Example 2: Storing and displaying a PDF file
Insert `pdf/php-mysql-blob.pdf`:
```php
$blobObj = new BlobDemo();

// test insert pdf
$blobObj->insertBlob('pdf/php-mysql-blob.pdf',"application/pdf");
```
The source shows a screenshot of the new row (id 2, MIME type `application/pdf`).

Render it in the browser:
```php
$a = $blobObj->selectBlob(2);
header("Content-Type:" . $a['mime']);
echo $a['data'];
```
The source shows a screenshot of the PDF displayed in the browser.

### Example 3: Replacing the PDF with the GIF image
```php
$blobObj->updateBlob(2, 'images/php-mysql-blob.gif', "image/gif");

$a = $blobObj->selectBlob(2);
header("Content-Type:" . $a['mime']);
echo $a['data'];
```

The original page also offers a downloadable source code archive for this tutorial (not included here).

## Key takeaways
- Store files in a `BLOB` column; size is limited by memory, `max_allowed_packet` and PHP's `post_max_size`.
- Insert/update by binding an `fopen(..., 'rb')` stream with `PDO::PARAM_LOB`.
- Read with `bindColumn(..., PDO::PARAM_LOB)` and `fetch(PDO::FETCH_BOUND)`, then output with the right
  `Content-Type` header.

## Additional explanation (not from source)
- A plain `BLOB` holds at most 64 KB; for larger files use `MEDIUMBLOB` (16 MB) or `LONGBLOB` (4 GB).
