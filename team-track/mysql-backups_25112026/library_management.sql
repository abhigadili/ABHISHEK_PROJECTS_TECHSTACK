-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: library_management
-- ------------------------------------------------------
-- Server version	8.0.42-0ubuntu0.20.04.1

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `library_management`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `library_management` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `library_management`;

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `actor_id` bigint unsigned DEFAULT NULL,
  `action` varchar(60) NOT NULL,
  `entity_type` varchar(40) NOT NULL,
  `entity_id` varchar(40) DEFAULT NULL,
  `details` json DEFAULT NULL,
  `ip_address` varchar(64) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ix_audit_actor` (`actor_id`,`created_at`),
  KEY `ix_audit_entity` (`entity_type`,`entity_id`),
  KEY `ix_audit_created` (`created_at`),
  CONSTRAINT `fk_audit_actor` FOREIGN KEY (`actor_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
/*!40000 ALTER TABLE `audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `authors`
--

DROP TABLE IF EXISTS `authors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `authors` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(190) NOT NULL,
  `biography` text,
  `nationality` varchar(80) DEFAULT NULL,
  `date_of_birth` date DEFAULT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `status` enum('active','archived') NOT NULL DEFAULT 'active',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ix_authors_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `authors`
--

LOCK TABLES `authors` WRITE;
/*!40000 ALTER TABLE `authors` DISABLE KEYS */;
INSERT INTO `authors` VALUES (1,'George Orwell',NULL,'British','1903-06-25',NULL,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(2,'Jane Austen',NULL,'British','1775-12-16',NULL,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(3,'Robert C. Martin',NULL,'American','1952-12-05',NULL,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(4,'Martin Fowler',NULL,'British','1963-12-18',NULL,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(5,'Harper Lee',NULL,'American','1926-04-28',NULL,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(6,'J.K. Rowling',NULL,'British','1965-07-31',NULL,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(7,'Yuval Noah Harari',NULL,'Israeli','1976-02-24',NULL,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(8,'Thomas H. Cormen',NULL,'American',NULL,NULL,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(9,'Frank Herbert',NULL,'American','1920-10-08',NULL,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(10,'Agatha Christie',NULL,'British','1890-09-15',NULL,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(11,'Martin Kleppmann',NULL,'British',NULL,NULL,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(12,'Carl Sagan',NULL,'American','1934-11-09',NULL,'active','2026-10-15 18:16:16','2026-10-15 18:16:16');
/*!40000 ALTER TABLE `authors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `book_authors`
--

DROP TABLE IF EXISTS `book_authors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `book_authors` (
  `book_id` bigint unsigned NOT NULL,
  `author_id` int unsigned NOT NULL,
  `position` smallint unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`book_id`,`author_id`),
  KEY `ix_book_authors_author` (`author_id`),
  CONSTRAINT `fk_ba_author` FOREIGN KEY (`author_id`) REFERENCES `authors` (`id`),
  CONSTRAINT `fk_ba_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `book_authors`
--

LOCK TABLES `book_authors` WRITE;
/*!40000 ALTER TABLE `book_authors` DISABLE KEYS */;
INSERT INTO `book_authors` VALUES (1,1,0),(2,2,0),(3,3,0),(4,4,0),(5,5,0),(6,6,0),(7,7,0),(8,8,0),(9,9,0),(10,10,0),(11,11,0),(12,12,0),(13,7,0);
/*!40000 ALTER TABLE `book_authors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `book_categories`
--

DROP TABLE IF EXISTS `book_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `book_categories` (
  `book_id` bigint unsigned NOT NULL,
  `category_id` int unsigned NOT NULL,
  PRIMARY KEY (`book_id`,`category_id`),
  KEY `ix_bc_category` (`category_id`),
  CONSTRAINT `fk_bc_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_bc_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `book_categories`
--

LOCK TABLES `book_categories` WRITE;
/*!40000 ALTER TABLE `book_categories` DISABLE KEYS */;
INSERT INTO `book_categories` VALUES (1,1),(2,1),(5,1),(6,1),(9,1),(10,1),(1,2),(2,2),(5,2),(1,3),(9,3),(10,4),(6,5),(7,6),(12,6),(7,7),(13,7),(12,8),(3,9),(4,9),(8,9),(11,9),(3,10),(4,10),(8,10),(11,11);
/*!40000 ALTER TABLE `book_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `book_copies`
--

DROP TABLE IF EXISTS `book_copies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `book_copies` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `book_id` bigint unsigned NOT NULL,
  `accession_number` varchar(40) NOT NULL,
  `status` enum('available','on_loan','held','damaged','lost','withdrawn') NOT NULL DEFAULT 'available',
  `shelf_location` varchar(100) DEFAULT NULL,
  `condition_notes` varchar(255) DEFAULT NULL,
  `acquired_on` date DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_copies_accession` (`accession_number`),
  KEY `ix_copies_book_status` (`book_id`,`status`),
  CONSTRAINT `fk_copies_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `book_copies`
--

LOCK TABLES `book_copies` WRITE;
/*!40000 ALTER TABLE `book_copies` DISABLE KEYS */;
INSERT INTO `book_copies` VALUES (1,1,'ACC-00001-1','available','A-01-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(2,1,'ACC-00001-2','available','A-01-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(3,1,'ACC-00001-3','available','A-01-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(4,2,'ACC-00002-1','available','A-01-2',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(5,2,'ACC-00002-2','available','A-01-2',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(6,3,'ACC-00003-1','available','T-02-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(7,3,'ACC-00003-2','available','T-02-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(8,3,'ACC-00003-3','available','T-02-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(9,4,'ACC-00004-1','available','T-02-2',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(10,4,'ACC-00004-2','available','T-02-2',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(11,5,'ACC-00005-1','available','A-02-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(12,5,'ACC-00005-2','available','A-02-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(13,5,'ACC-00005-3','available','A-02-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(14,6,'ACC-00006-1','available','A-03-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(15,6,'ACC-00006-2','available','A-03-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(16,7,'ACC-00007-1','available','H-01-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(17,7,'ACC-00007-2','available','H-01-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(18,7,'ACC-00007-3','available','H-01-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(19,8,'ACC-00008-1','available','T-03-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(20,8,'ACC-00008-2','available','T-03-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(21,9,'ACC-00009-1','available','A-04-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(22,9,'ACC-00009-2','available','A-04-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(23,9,'ACC-00009-3','available','A-04-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(24,10,'ACC-00010-1','available','A-05-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(25,10,'ACC-00010-2','available','A-05-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(26,11,'ACC-00011-1','available','T-04-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(27,11,'ACC-00011-2','available','T-04-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(28,11,'ACC-00011-3','available','T-04-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(29,12,'ACC-00012-1','available','S-01-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(30,12,'ACC-00012-2','available','S-01-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(31,13,'ACC-00013-1','available','H-02-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(32,13,'ACC-00013-2','available','H-02-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16'),(33,13,'ACC-00013-3','available','H-02-1',NULL,'2026-01-15','2026-10-15 18:16:16','2026-10-15 18:16:16');
/*!40000 ALTER TABLE `book_copies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `books`
--

DROP TABLE IF EXISTS `books`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `books` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `isbn10` char(10) DEFAULT NULL,
  `isbn13` char(13) DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `subtitle` varchar(255) DEFAULT NULL,
  `description` text,
  `publisher_id` int unsigned DEFAULT NULL,
  `edition` varchar(40) DEFAULT NULL,
  `publication_year` smallint unsigned DEFAULT NULL,
  `language` varchar(40) NOT NULL DEFAULT 'English',
  `pages` smallint unsigned DEFAULT NULL,
  `cover_url` varchar(500) DEFAULT NULL,
  `location` varchar(100) DEFAULT NULL,
  `format` enum('hardcover','paperback','ebook','audiobook','other') NOT NULL DEFAULT 'paperback',
  `acquisition_date` date DEFAULT NULL,
  `acquisition_cost` decimal(10,2) DEFAULT NULL,
  `status` enum('active','archived') NOT NULL DEFAULT 'active',
  `created_by` bigint unsigned DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_books_isbn13` (`isbn13`),
  UNIQUE KEY `uq_books_isbn10` (`isbn10`),
  KEY `ix_books_title` (`title`),
  KEY `ix_books_publisher` (`publisher_id`),
  KEY `ix_books_year` (`publication_year`),
  KEY `ix_books_language` (`language`),
  KEY `ix_books_status_created` (`status`,`created_at`),
  KEY `fk_books_creator` (`created_by`),
  FULLTEXT KEY `ft_books_text` (`title`,`subtitle`,`description`),
  CONSTRAINT `fk_books_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_books_publisher` FOREIGN KEY (`publisher_id`) REFERENCES `publishers` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `books`
--

LOCK TABLES `books` WRITE;
/*!40000 ALTER TABLE `books` DISABLE KEYS */;
INSERT INTO `books` VALUES (1,'0451524934','9780451524935','1984',NULL,'A dystopian novel about surveillance, propaganda and the fragility of truth.',1,NULL,1949,'English',328,NULL,'A-01-1','paperback','2026-01-15',9.99,'active',NULL,'2026-10-15 18:16:16','2026-10-15 18:16:16'),(2,'0141439513','9780141439518','Pride and Prejudice',NULL,'Elizabeth Bennet navigates manners, morality and marriage in Regency England.',1,NULL,1813,'English',432,NULL,'A-01-2','paperback','2026-01-15',8.50,'active',NULL,'2026-10-15 18:16:16','2026-10-15 18:16:16'),(3,'0132350882','9780132350884','Clean Code','A Handbook of Agile Software Craftsmanship','Practical advice for writing readable, maintainable code.',3,NULL,2008,'English',464,NULL,'T-02-1','paperback','2026-01-15',39.99,'active',NULL,'2026-10-15 18:16:16','2026-10-15 18:16:16'),(4,'0134757599','9780134757599','Refactoring','Improving the Design of Existing Code','Catalog of refactorings with examples in JavaScript.',3,NULL,2018,'English',448,NULL,'T-02-2','hardcover','2026-01-15',49.99,'active',NULL,'2026-10-15 18:16:16','2026-10-15 18:16:16'),(5,'0061120081','9780061120084','To Kill a Mockingbird',NULL,'A young girl in Alabama witnesses injustice and learns empathy.',6,NULL,1960,'English',336,NULL,'A-02-1','paperback','2026-01-15',10.99,'active',NULL,'2026-10-15 18:16:16','2026-10-15 18:16:16'),(6,'1408855658','9781408855652','Harry Potter and the Philosopher\'s Stone',NULL,'A boy discovers he is a wizard and begins his first year at Hogwarts.',5,NULL,1997,'English',352,NULL,'A-03-1','paperback','2026-01-15',12.99,'active',NULL,'2026-10-15 18:16:16','2026-10-15 18:16:16'),(7,'0062316117','9780062316110','Sapiens','A Brief History of Humankind','A sweeping history of how Homo sapiens came to dominate the planet.',6,NULL,2015,'English',464,NULL,'H-01-1','paperback','2026-01-15',18.00,'active',NULL,'2026-10-15 18:16:16','2026-10-15 18:16:16'),(8,'0262033844','9780262033848','Introduction to Algorithms',NULL,'The standard university textbook on algorithms.',7,NULL,2009,'English',1312,NULL,'T-03-1','hardcover','2026-01-15',89.00,'active',NULL,'2026-10-15 18:16:16','2026-10-15 18:16:16'),(9,'0441172717','9780441172719','Dune',NULL,'Politics, religion and ecology on the desert planet Arrakis.',1,NULL,1965,'English',688,NULL,'A-04-1','paperback','2026-01-15',11.99,'active',NULL,'2026-10-15 18:16:16','2026-10-15 18:16:16'),(10,'0062073508','9780062073501','Murder on the Orient Express',NULL,'Hercule Poirot investigates a murder aboard a snowbound train.',6,NULL,1934,'English',288,NULL,'A-05-1','paperback','2026-01-15',9.50,'active',NULL,'2026-10-15 18:16:16','2026-10-15 18:16:16'),(11,'1449373321','9781449373320','Designing Data-Intensive Applications',NULL,'The big ideas behind reliable, scalable and maintainable data systems.',2,NULL,2017,'English',616,NULL,'T-04-1','paperback','2026-01-15',44.99,'active',NULL,'2026-10-15 18:16:16','2026-10-15 18:16:16'),(12,'0345539435','9780345539434','Cosmos',NULL,'A personal voyage through the universe and the history of science.',4,NULL,1980,'English',432,NULL,'S-01-1','paperback','2026-01-15',14.99,'active',NULL,'2026-10-15 18:16:16','2026-10-15 18:16:16'),(13,NULL,NULL,'Local History of Springfield','Locally published, no ISBN','A locally published history of the town, held in the reference section.',8,NULL,1987,'English',210,NULL,'H-02-1','hardcover','2026-01-15',NULL,'active',NULL,'2026-10-15 18:16:16','2026-10-15 18:16:16');
/*!40000 ALTER TABLE `books` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `slug` varchar(140) NOT NULL,
  `description` varchar(500) DEFAULT NULL,
  `parent_id` int unsigned DEFAULT NULL,
  `status` enum('active','archived') NOT NULL DEFAULT 'active',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_categories_slug` (`slug`),
  UNIQUE KEY `uq_categories_name` (`name`),
  KEY `ix_categories_parent` (`parent_id`),
  CONSTRAINT `fk_categories_parent` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'Fiction','fiction',NULL,NULL,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(2,'Classics','classics',NULL,1,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(3,'Science Fiction','science-fiction',NULL,1,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(4,'Mystery','mystery',NULL,1,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(5,'Fantasy','fantasy',NULL,1,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(6,'Non-Fiction','non-fiction',NULL,NULL,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(7,'History','history',NULL,6,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(8,'Science','science',NULL,6,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(9,'Technology','technology',NULL,NULL,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(10,'Programming','programming',NULL,9,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(11,'Databases','databases',NULL,9,'active','2026-10-15 18:16:16','2026-10-15 18:16:16');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `favorites`
--

DROP TABLE IF EXISTS `favorites`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `favorites` (
  `user_id` bigint unsigned NOT NULL,
  `book_id` bigint unsigned NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`,`book_id`),
  KEY `ix_favorites_book` (`book_id`),
  CONSTRAINT `fk_fav_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_fav_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `favorites`
--

LOCK TABLES `favorites` WRITE;
/*!40000 ALTER TABLE `favorites` DISABLE KEYS */;
/*!40000 ALTER TABLE `favorites` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `fines`
--

DROP TABLE IF EXISTS `fines`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `fines` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `loan_id` bigint unsigned DEFAULT NULL,
  `fine_type` enum('overdue','lost','damage','manual') NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `waived_amount` decimal(10,2) NOT NULL DEFAULT '0.00',
  `paid_amount` decimal(10,2) NOT NULL DEFAULT '0.00',
  `status` enum('outstanding','partial','paid','waived') NOT NULL DEFAULT 'outstanding',
  `reason` varchar(255) DEFAULT NULL,
  `waiver_reason` varchar(255) DEFAULT NULL,
  `created_by` bigint unsigned DEFAULT NULL,
  `waived_by` bigint unsigned DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ix_fines_user_status` (`user_id`,`status`),
  KEY `ix_fines_loan` (`loan_id`),
  KEY `ix_fines_created` (`created_at`),
  KEY `fk_fines_creator` (`created_by`),
  KEY `fk_fines_waiver` (`waived_by`),
  CONSTRAINT `fk_fines_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_fines_loan` FOREIGN KEY (`loan_id`) REFERENCES `loans` (`id`),
  CONSTRAINT `fk_fines_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_fines_waiver` FOREIGN KEY (`waived_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `ck_fines_amounts` CHECK (((`amount` >= 0) and (`waived_amount` >= 0) and (`paid_amount` >= 0) and ((`waived_amount` + `paid_amount`) <= `amount`)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `fines`
--

LOCK TABLES `fines` WRITE;
/*!40000 ALTER TABLE `fines` DISABLE KEYS */;
/*!40000 ALTER TABLE `fines` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `library_settings`
--

DROP TABLE IF EXISTS `library_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `library_settings` (
  `setting_key` varchar(80) NOT NULL,
  `value` varchar(1000) NOT NULL,
  `value_type` enum('string','number','boolean','text') NOT NULL DEFAULT 'string',
  `category` varchar(40) NOT NULL DEFAULT 'general',
  `description` varchar(255) DEFAULT NULL,
  `updated_by` bigint unsigned DEFAULT NULL,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_key`),
  KEY `fk_settings_user` (`updated_by`),
  CONSTRAINT `fk_settings_user` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `library_settings`
--

LOCK TABLES `library_settings` WRITE;
/*!40000 ALTER TABLE `library_settings` DISABLE KEYS */;
INSERT INTO `library_settings` VALUES ('block_borrowing_if_overdue','true','boolean','circulation','Members with an overdue loan cannot borrow or renew',NULL,'2026-10-15 18:16:16'),('currency_symbol','$','string','general','Currency symbol shown for money',NULL,'2026-10-15 18:16:16'),('damage_default_charge','10.00','number','fines','Default damage charge',NULL,'2026-10-15 18:16:16'),('default_member_type_id','3','number','membership','Membership type given to self-registered members',NULL,'2026-10-15 18:16:16'),('due_soon_days','3','number','notifications','Send a reminder this many days before the due date',NULL,'2026-10-15 18:16:16'),('library_about','A community library lending books, offering study spaces and reading programmes for everyone.','text','general','About text',NULL,'2026-10-15 18:16:16'),('library_address','1 Library Square, Springfield','string','general','Street address',NULL,'2026-10-15 18:16:16'),('library_email','info@library.example','string','general','Contact email',NULL,'2026-10-15 18:16:16'),('library_hours','Mon-Fri 09:00-20:00; Sat 10:00-16:00; Sun closed','text','general','Opening hours',NULL,'2026-10-15 18:16:16'),('library_name','City Public Library','string','general','Name shown across the application',NULL,'2026-10-15 18:16:16'),('library_phone','+1 555 0100','string','general','Contact phone',NULL,'2026-10-15 18:16:16'),('lost_book_default_charge','25.00','number','fines','Lost-book charge when the book has no acquisition cost',NULL,'2026-10-15 18:16:16'),('lost_book_processing_fee','5.00','number','fines','Fee added on top of the replacement cost of a lost book',NULL,'2026-10-15 18:16:16'),('max_outstanding_balance','10.00','number','fines','Borrowing is blocked once unpaid fines reach this amount',NULL,'2026-10-15 18:16:16'),('registration_requires_approval','false','boolean','membership','New self-registered members stay pending until staff activate them',NULL,'2026-10-15 18:16:16'),('reservation_hold_days','3','number','reservations','Days a returned copy is held for the next member in the queue',NULL,'2026-10-15 18:16:16'),('review_moderation','false','boolean','reviews','New reviews need staff approval before they are shown',NULL,'2026-10-15 18:16:16');
/*!40000 ALTER TABLE `library_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `loan_renewals`
--

DROP TABLE IF EXISTS `loan_renewals`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `loan_renewals` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `loan_id` bigint unsigned NOT NULL,
  `renewed_by` bigint unsigned DEFAULT NULL,
  `old_due_date` date NOT NULL,
  `new_due_date` date NOT NULL,
  `renewed_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ix_renewals_loan` (`loan_id`),
  KEY `fk_renewals_user` (`renewed_by`),
  CONSTRAINT `fk_renewals_loan` FOREIGN KEY (`loan_id`) REFERENCES `loans` (`id`),
  CONSTRAINT `fk_renewals_user` FOREIGN KEY (`renewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `loan_renewals`
--

LOCK TABLES `loan_renewals` WRITE;
/*!40000 ALTER TABLE `loan_renewals` DISABLE KEYS */;
/*!40000 ALTER TABLE `loan_renewals` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `loans`
--

DROP TABLE IF EXISTS `loans`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `loans` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `book_id` bigint unsigned NOT NULL,
  `copy_id` bigint unsigned NOT NULL,
  `issued_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `due_date` date NOT NULL,
  `returned_at` datetime DEFAULT NULL,
  `renewal_count` smallint unsigned NOT NULL DEFAULT '0',
  `status` enum('active','returned','lost') NOT NULL DEFAULT 'active',
  `return_condition` enum('good','damaged','lost') DEFAULT NULL,
  `issued_by` bigint unsigned DEFAULT NULL,
  `returned_processed_by` bigint unsigned DEFAULT NULL,
  `reservation_id` bigint unsigned DEFAULT NULL,
  `notes` varchar(255) DEFAULT NULL,
  `open_copy_id` bigint unsigned GENERATED ALWAYS AS (if((`status` = _utf8mb4'active'),`copy_id`,NULL)) STORED,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_loans_one_open_per_copy` (`open_copy_id`),
  KEY `ix_loans_user_status` (`user_id`,`status`),
  KEY `ix_loans_book` (`book_id`),
  KEY `ix_loans_copy` (`copy_id`),
  KEY `ix_loans_due` (`status`,`due_date`),
  KEY `ix_loans_issued` (`issued_at`),
  KEY `fk_loans_issuer` (`issued_by`),
  KEY `fk_loans_returner` (`returned_processed_by`),
  CONSTRAINT `fk_loans_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`),
  CONSTRAINT `fk_loans_copy` FOREIGN KEY (`copy_id`) REFERENCES `book_copies` (`id`),
  CONSTRAINT `fk_loans_issuer` FOREIGN KEY (`issued_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_loans_returner` FOREIGN KEY (`returned_processed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_loans_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `loans`
--

LOCK TABLES `loans` WRITE;
/*!40000 ALTER TABLE `loans` DISABLE KEYS */;
/*!40000 ALTER TABLE `loans` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `member_profiles`
--

DROP TABLE IF EXISTS `member_profiles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `member_profiles` (
  `user_id` bigint unsigned NOT NULL,
  `member_code` varchar(20) NOT NULL,
  `date_of_birth` date DEFAULT NULL,
  `gender` enum('female','male','other','undisclosed') DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  `city` varchar(80) DEFAULT NULL,
  `state` varchar(80) DEFAULT NULL,
  `postal_code` varchar(20) DEFAULT NULL,
  `country` varchar(80) DEFAULT NULL,
  `registration_date` date NOT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uq_member_code` (`member_code`),
  CONSTRAINT `fk_member_profiles_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `member_profiles`
--

LOCK TABLES `member_profiles` WRITE;
/*!40000 ALTER TABLE `member_profiles` DISABLE KEYS */;
INSERT INTO `member_profiles` VALUES (3,'LM2026000003',NULL,NULL,NULL,'Springfield',NULL,NULL,'USA','2026-10-15');
/*!40000 ALTER TABLE `member_profiles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `member_types`
--

DROP TABLE IF EXISTS `member_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `member_types` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(60) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `max_loans` smallint unsigned NOT NULL DEFAULT '5',
  `loan_days` smallint unsigned NOT NULL DEFAULT '14',
  `max_renewals` smallint unsigned NOT NULL DEFAULT '2',
  `renewal_days` smallint unsigned NOT NULL DEFAULT '14',
  `max_reservations` smallint unsigned NOT NULL DEFAULT '5',
  `fine_per_day` decimal(8,2) NOT NULL DEFAULT '0.50',
  `grace_days` smallint unsigned NOT NULL DEFAULT '0',
  `max_fine_per_loan` decimal(10,2) DEFAULT NULL,
  `membership_days` smallint unsigned NOT NULL DEFAULT '365',
  `membership_fee` decimal(10,2) NOT NULL DEFAULT '0.00',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_member_types_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `member_types`
--

LOCK TABLES `member_types` WRITE;
/*!40000 ALTER TABLE `member_types` DISABLE KEYS */;
INSERT INTO `member_types` VALUES (1,'Student','Students with a valid ID',5,14,2,14,5,0.25,1,10.00,365,0.00,1,'2026-10-15 18:16:16','2026-10-15 18:16:16'),(2,'Faculty','Teaching and research staff',10,30,3,30,8,0.25,3,15.00,730,0.00,1,'2026-10-15 18:16:16','2026-10-15 18:16:16'),(3,'General','General public membership',5,14,2,14,5,0.50,0,20.00,365,10.00,1,'2026-10-15 18:16:16','2026-10-15 18:16:16'),(4,'Premium','Extended limits and loan periods',15,28,4,28,10,0.50,2,25.00,365,40.00,1,'2026-10-15 18:16:16','2026-10-15 18:16:16');
/*!40000 ALTER TABLE `member_types` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `memberships`
--

DROP TABLE IF EXISTS `memberships`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `memberships` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `member_type_id` int unsigned NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `status` enum('active','expired','suspended','cancelled') NOT NULL DEFAULT 'active',
  `created_by` bigint unsigned DEFAULT NULL,
  `notes` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ix_memberships_user` (`user_id`,`status`,`end_date`),
  KEY `ix_memberships_type` (`member_type_id`),
  KEY `ix_memberships_end` (`status`,`end_date`),
  KEY `fk_memberships_creator` (`created_by`),
  CONSTRAINT `fk_memberships_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_memberships_type` FOREIGN KEY (`member_type_id`) REFERENCES `member_types` (`id`),
  CONSTRAINT `fk_memberships_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `memberships`
--

LOCK TABLES `memberships` WRITE;
/*!40000 ALTER TABLE `memberships` DISABLE KEYS */;
INSERT INTO `memberships` VALUES (1,3,3,'2026-10-15','2027-10-15','active',NULL,NULL,'2026-10-15 18:16:17');
/*!40000 ALTER TABLE `memberships` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `type` varchar(40) NOT NULL,
  `title` varchar(150) NOT NULL,
  `message` varchar(500) NOT NULL,
  `link` varchar(255) DEFAULT NULL,
  `dedupe_key` varchar(120) DEFAULT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT '0',
  `read_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_notifications_dedupe` (`dedupe_key`),
  KEY `ix_notifications_user` (`user_id`,`is_read`,`created_at`),
  CONSTRAINT `fk_notifications_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `token_hash` char(64) NOT NULL,
  `expires_at` datetime NOT NULL,
  `used_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_prt_hash` (`token_hash`),
  KEY `ix_prt_user` (`user_id`),
  CONSTRAINT `fk_prt_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payment_allocations`
--

DROP TABLE IF EXISTS `payment_allocations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payment_allocations` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `payment_id` bigint unsigned NOT NULL,
  `fine_id` bigint unsigned NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_pa_payment` (`payment_id`),
  KEY `ix_pa_fine` (`fine_id`),
  CONSTRAINT `fk_pa_fine` FOREIGN KEY (`fine_id`) REFERENCES `fines` (`id`),
  CONSTRAINT `fk_pa_payment` FOREIGN KEY (`payment_id`) REFERENCES `payments` (`id`),
  CONSTRAINT `ck_pa_amount` CHECK ((`amount` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payment_allocations`
--

LOCK TABLES `payment_allocations` WRITE;
/*!40000 ALTER TABLE `payment_allocations` DISABLE KEYS */;
/*!40000 ALTER TABLE `payment_allocations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `receipt_number` varchar(30) NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `kind` enum('payment','refund') NOT NULL DEFAULT 'payment',
  `amount` decimal(10,2) NOT NULL,
  `method` enum('cash','card','online','cheque','other') NOT NULL DEFAULT 'cash',
  `reference` varchar(100) DEFAULT NULL,
  `notes` varchar(255) DEFAULT NULL,
  `reverses_payment_id` bigint unsigned DEFAULT NULL,
  `received_by` bigint unsigned DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_payments_receipt` (`receipt_number`),
  UNIQUE KEY `uq_payments_one_reversal` (`reverses_payment_id`),
  KEY `ix_payments_user` (`user_id`,`created_at`),
  KEY `ix_payments_created` (`created_at`),
  KEY `fk_payments_receiver` (`received_by`),
  CONSTRAINT `fk_payments_receiver` FOREIGN KEY (`received_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_payments_reverses` FOREIGN KEY (`reverses_payment_id`) REFERENCES `payments` (`id`),
  CONSTRAINT `fk_payments_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `ck_payments_amount` CHECK ((`amount` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
/*!40000 ALTER TABLE `payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `publishers`
--

DROP TABLE IF EXISTS `publishers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `publishers` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(190) NOT NULL,
  `address` varchar(255) DEFAULT NULL,
  `email` varchar(190) DEFAULT NULL,
  `phone` varchar(40) DEFAULT NULL,
  `website` varchar(255) DEFAULT NULL,
  `status` enum('active','archived') NOT NULL DEFAULT 'active',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_publishers_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `publishers`
--

LOCK TABLES `publishers` WRITE;
/*!40000 ALTER TABLE `publishers` DISABLE KEYS */;
INSERT INTO `publishers` VALUES (1,'Penguin Classics',NULL,NULL,NULL,NULL,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(2,'O\'Reilly Media',NULL,NULL,NULL,NULL,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(3,'Addison-Wesley',NULL,NULL,NULL,NULL,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(4,'Vintage Books',NULL,NULL,NULL,NULL,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(5,'Bloomsbury',NULL,NULL,NULL,NULL,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(6,'HarperCollins',NULL,NULL,NULL,NULL,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(7,'MIT Press',NULL,NULL,NULL,NULL,'active','2026-10-15 18:16:16','2026-10-15 18:16:16'),(8,'Oxford University Press',NULL,NULL,NULL,NULL,'active','2026-10-15 18:16:16','2026-10-15 18:16:16');
/*!40000 ALTER TABLE `publishers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reservations`
--

DROP TABLE IF EXISTS `reservations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reservations` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `book_id` bigint unsigned NOT NULL,
  `copy_id` bigint unsigned DEFAULT NULL,
  `status` enum('pending','ready','fulfilled','cancelled','expired') NOT NULL DEFAULT 'pending',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ready_at` datetime DEFAULT NULL,
  `expires_at` datetime DEFAULT NULL,
  `closed_at` datetime DEFAULT NULL,
  `open_key` varchar(40) GENERATED ALWAYS AS (if((`status` in (_utf8mb4'pending',_utf8mb4'ready')),concat(`user_id`,_utf8mb4'-',`book_id`),NULL)) STORED,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_reservations_one_open` (`open_key`),
  KEY `ix_reservations_book_status` (`book_id`,`status`,`created_at`),
  KEY `ix_reservations_user` (`user_id`,`status`),
  KEY `ix_reservations_expiry` (`status`,`expires_at`),
  KEY `fk_res_copy` (`copy_id`),
  CONSTRAINT `fk_res_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`),
  CONSTRAINT `fk_res_copy` FOREIGN KEY (`copy_id`) REFERENCES `book_copies` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_res_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reservations`
--

LOCK TABLES `reservations` WRITE;
/*!40000 ALTER TABLE `reservations` DISABLE KEYS */;
/*!40000 ALTER TABLE `reservations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `book_id` bigint unsigned NOT NULL,
  `rating` tinyint unsigned NOT NULL,
  `comment` varchar(2000) DEFAULT NULL,
  `status` enum('pending','approved','rejected') NOT NULL DEFAULT 'approved',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_reviews_user_book` (`user_id`,`book_id`),
  KEY `ix_reviews_book` (`book_id`,`status`),
  CONSTRAINT `fk_reviews_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_reviews_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ck_reviews_rating` CHECK ((`rating` between 1 and 5))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `id` tinyint unsigned NOT NULL,
  `name` varchar(30) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_roles_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'admin','Full administration of the library'),(2,'librarian','Circulation, inventory, members and fines'),(3,'member','Library patron');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `schema_migrations`
--

DROP TABLE IF EXISTS `schema_migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `schema_migrations` (
  `filename` varchar(190) NOT NULL,
  `applied_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`filename`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `schema_migrations`
--

LOCK TABLES `schema_migrations` WRITE;
/*!40000 ALTER TABLE `schema_migrations` DISABLE KEYS */;
INSERT INTO `schema_migrations` VALUES ('001_init_schema.sql','2026-10-15 18:16:16');
/*!40000 ALTER TABLE `schema_migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `id` char(64) NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `expires_at` datetime NOT NULL,
  `ip_address` varchar(64) DEFAULT NULL,
  `user_agent` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ix_sessions_user` (`user_id`),
  KEY `ix_sessions_expires` (`expires_at`),
  CONSTRAINT `fk_sessions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
INSERT INTO `sessions` VALUES ('eadb4054a16fabe061690a0d7fee4d08c8bb63f5e15cb208bce9e7158b04887a',1,'2026-10-22 12:46:22','::ffff:127.0.0.1','curl/7.68.0','2026-10-15 12:46:22');
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_images`
--

DROP TABLE IF EXISTS `user_images`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_images` (
  `user_id` bigint unsigned NOT NULL,
  `mime_type` varchar(50) NOT NULL,
  `size_bytes` int unsigned NOT NULL,
  `sha256` char(64) NOT NULL,
  `data` longblob NOT NULL,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  CONSTRAINT `fk_user_images_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_images`
--

LOCK TABLES `user_images` WRITE;
/*!40000 ALTER TABLE `user_images` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_images` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `email` varchar(190) NOT NULL,
  `password_hash` varchar(100) NOT NULL,
  `full_name` varchar(150) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `role_id` tinyint unsigned NOT NULL,
  `status` enum('pending','active','suspended','inactive') NOT NULL DEFAULT 'active',
  `status_reason` varchar(255) DEFAULT NULL,
  `failed_login_count` int unsigned NOT NULL DEFAULT '0',
  `locked_until` datetime DEFAULT NULL,
  `last_login_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `ix_users_role_status` (`role_id`,`status`),
  KEY `ix_users_name` (`full_name`),
  CONSTRAINT `fk_users_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin@library.local','$2b$12$45VEe7l4Na/hiZGmCWM6J./JBxwe2iLBfKvc8fzimlR3CVQuCKgTW','Alice Admin',NULL,1,'active',NULL,0,NULL,'2026-10-15 12:46:22','2026-10-15 18:16:17','2026-10-15 12:46:22'),(2,'librarian@library.local','$2b$12$45VEe7l4Na/hiZGmCWM6J./JBxwe2iLBfKvc8fzimlR3CVQuCKgTW','Liam Librarian',NULL,2,'active',NULL,0,NULL,NULL,'2026-10-15 18:16:17','2026-10-15 18:16:17'),(3,'member@library.local','$2b$12$45VEe7l4Na/hiZGmCWM6J./JBxwe2iLBfKvc8fzimlR3CVQuCKgTW','Maya Member',NULL,3,'active',NULL,0,NULL,NULL,'2026-10-15 18:16:17','2026-10-15 18:16:17');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'library_management'
--

--
-- Dumping routines for database 'library_management'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-25 17:59:35
