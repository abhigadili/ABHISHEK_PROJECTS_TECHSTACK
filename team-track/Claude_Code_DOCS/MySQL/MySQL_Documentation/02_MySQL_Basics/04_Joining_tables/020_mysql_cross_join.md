# MySQL CROSS JOIN

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mysql-cross-join/ |
| **Category** | MySQL Basics › Joining tables |
| **Sample database** | none - own demo tables `suits`, `ranks`, and database `salesdb` (`products`, `stores`, `sales`) |
| **MySQL version notes** | None stated in source |

## Overview
`CROSS JOIN` pairs every row of one table with every row of another. If the tables have `n` and `m` rows,
the result contains `nxm` rows. This is called the **Cartesian product**.

## Introduction to the CROSS JOIN clause

Syntax for cross joining `t1` and `t2`:

```sql
SELECT select_list 
FROM t1
CROSS JOIN t2;
```

- Unlike `INNER JOIN`, `LEFT JOIN` and `RIGHT JOIN`, a cross join takes no join predicate - there is no
  `ON` or `USING` clause.
- If the tables are related and you add a `WHERE` condition on the related columns, the cross join acts
  like an inner join:

```sql
SELECT select_list 
FROM t1
CROSS JOIN t2
WHERE t1.id = t2.id;
```

## CROSS JOIN examples

### Example 1: Simple cross join - building a 52-card deck

Step 1 - a table for suits:

```sql
CREATE TABLE suits (
    suit_id INT,
    suit_name VARCHAR(10)
);
```

Step 2 - a table for ranks:

```sql
CREATE TABLE ranks (
    rank_id INT,
    rank_name VARCHAR(5)
);
```

Step 3 - load both tables:

```sql
INSERT INTO suits (suit_id, suit_name) VALUES
    (1, 'Hearts'),
    (2, 'Diamonds'),
    (3, 'Clubs'),
    (4, 'Spades');

INSERT INTO ranks (rank_id, rank_name) VALUES
    (1, 'Ace'),
    (2, '2'),
    (3, '3'),
    (4, '4'),
    (5, '5'),
    (6, '6'),
    (7, '7'),
    (8, '8'),
    (9, '9'),
    (10, '10'),
    (11, 'Jack'),
    (12, 'Queen'),
    (13, 'King');
```

Step 4 - cross join the two tables to produce every card:

```sql
SELECT 
  suit_name, 
  rank_name 
FROM 
  suits CROSS 
  JOIN ranks 
ORDER BY 
  suit_name, 
  rank_name;
```

**Output:**
```text
+-----------+-----------+
| suit_name | rank_name |
+-----------+-----------+
| Clubs     | 10        |
| Clubs     | 2         |
| Clubs     | 3         |
| Clubs     | 4         |
| Clubs     | 5         |
| Clubs     | 6         |
| Clubs     | 7         |
| Clubs     | 8         |
| Clubs     | 9         |
| Clubs     | Ace       |
| Clubs     | Jack      |
| Clubs     | King      |
| Clubs     | Queen     |
| Diamonds  | 10        |
| Diamonds  | 2         |
| Diamonds  | 3         |
| Diamonds  | 4         |
| Diamonds  | 5         |
| Diamonds  | 6         |
| Diamonds  | 7         |
| Diamonds  | 8         |
| Diamonds  | 9         |
| Diamonds  | Ace       |
| Diamonds  | Jack      |
| Diamonds  | King      |
| Diamonds  | Queen     |
| Hearts    | 10        |
| Hearts    | 2         |
| Hearts    | 3         |
| Hearts    | 4         |
| Hearts    | 5         |
| Hearts    | 6         |
| Hearts    | 7         |
| Hearts    | 8         |
| Hearts    | 9         |
| Hearts    | Ace       |
| Hearts    | Jack      |
| Hearts    | King      |
| Hearts    | Queen     |
| Spades    | 10        |
| Spades    | 2         |
| Spades    | 3         |
| Spades    | 4         |
| Spades    | 5         |
| Spades    | 6         |
| Spades    | 7         |
| Spades    | 8         |
| Spades    | 9         |
| Spades    | Ace       |
| Spades    | Jack      |
| Spades    | King      |
| Spades    | Queen     |
+-----------+-----------+
52 rows in set (0.00 sec)
```

Each of the 4 suits is combined with each of the 13 ranks, giving the 52-row Cartesian product.

### Example 2: A more complex cross join - finding missing sales

Step 1 - create the database:

```sql
CREATE DATABASE IF NOT EXISTS salesdb;
```

Step 2 - make it the current database:

```sql
USE salesdb;
```

Step 3 - create the tables:

```sql
CREATE TABLE products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    product_name VARCHAR(100),
    price DECIMAL(13,2 )
);

CREATE TABLE stores (
    id INT PRIMARY KEY AUTO_INCREMENT,
    store_name VARCHAR(100)
);

CREATE TABLE sales (
    product_id INT,
    store_id INT,
    quantity DECIMAL(13 , 2 ) NOT NULL,
    sales_date DATE NOT NULL,
    PRIMARY KEY (product_id , store_id),
    FOREIGN KEY (product_id)
        REFERENCES products (id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (store_id)
        REFERENCES stores (id)
        ON DELETE CASCADE ON UPDATE CASCADE
);
```

- `products`: master data - id, name and selling price.
- `stores`: the shops where products are sold.
- `sales`: quantity of each product sold in a given store on a given date.

Step 4 - add data: three products (`iPhone`, `iPad`, `Macbook Pro`) sold in two stores (`North`, `South`):

```sql
INSERT INTO products(product_name, price)
VALUES('iPhone', 699),
      ('iPad',599),
      ('Macbook Pro',1299);

INSERT INTO stores(store_name)
VALUES('North'),
      ('South');

INSERT INTO sales(store_id,product_id,quantity,sales_date)
VALUES(1,1,20,'2017-01-02'),
      (1,2,15,'2017-01-05'),
      (1,3,25,'2017-01-05'),
      (2,1,30,'2017-01-02'),
      (2,2,35,'2017-01-05');
```

Step 5 - total revenue per product per store:

```sql
SELECT 
    store_name,
    product_name,
    SUM(quantity * price) AS revenue
FROM
    sales
        INNER JOIN
    products ON products.id = sales.product_id
        INNER JOIN
    stores ON stores.id = sales.store_id
GROUP BY store_name , product_name; 
```

**Output:** shown in the source only as a screenshot - store name, product name and revenue for each
store/product combination that actually has sales.

This query cannot tell you which store sold *none* of a given product, because combinations without sales
simply do not appear. A cross join solves that.

Step 6 - every store/product combination:

```sql
SELECT 
    store_name, product_name
FROM
    stores AS a
        CROSS JOIN
    products AS b;
```

**Output:** shown in the source only as a screenshot - all store/product pairs (2 stores x 3 products).

Next - left join that full list with the per-store/per-product totals:

```sql
SELECT 
    b.store_name,
    a.product_name,
    IFNULL(c.revenue, 0) AS revenue
FROM
    products AS a
        CROSS JOIN
    stores AS b
        LEFT JOIN
    (SELECT 
        stores.id AS store_id,
        products.id AS product_id,
        store_name,
            product_name,
            ROUND(SUM(quantity * price), 0) AS revenue
    FROM
        sales
    INNER JOIN products ON products.id = sales.product_id
    INNER JOIN stores ON stores.id = sales.store_id
    GROUP BY stores.id, products.id, store_name , product_name) AS c ON c.store_id = b.id
        AND c.product_id= a.id
ORDER BY b.store_name;
```

**Output:** shown in the source only as a screenshot - every store/product pair with its revenue, where
a pair without sales shows revenue `0`.

- `IFNULL` turns a `NULL` revenue (no sales in that store) into `0`.
- The same pattern answers many similar questions, e.g. revenue per salesperson per month, including
  months in which a salesperson sold nothing.

## Key takeaways
- A cross join pairs each row of one table with each row of another, producing a Cartesian product.
- Write it with the `CROSS JOIN` clause.
