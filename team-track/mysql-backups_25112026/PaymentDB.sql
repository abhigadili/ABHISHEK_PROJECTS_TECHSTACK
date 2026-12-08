-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: PaymentDB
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
-- Current Database: `PaymentDB`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `PaymentDB` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `PaymentDB`;

--
-- Table structure for table `Payment_Logs`
--

DROP TABLE IF EXISTS `Payment_Logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Payment_Logs` (
  `log_id` bigint NOT NULL AUTO_INCREMENT,
  `payment_id` bigint NOT NULL,
  `event_type` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `logged_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`log_id`),
  KEY `fk_log_payment` (`payment_id`),
  CONSTRAINT `fk_log_payment` FOREIGN KEY (`payment_id`) REFERENCES `Payments` (`payment_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Payment_Logs`
--

LOCK TABLES `Payment_Logs` WRITE;
/*!40000 ALTER TABLE `Payment_Logs` DISABLE KEYS */;
INSERT INTO `Payment_Logs` VALUES (1,1,'INITIATED','Payment initiated for order 1','2026-06-20 13:45:30'),(2,1,'GATEWAY_RESPONSE','Gateway approved transaction','2026-06-20 13:45:55'),(3,1,'SUCCESS','Payment marked successful','2026-06-20 13:46:00'),(4,2,'INITIATED','Payment initiated for order 2','2026-06-22 07:35:30'),(5,2,'SUCCESS','Payment marked successful','2026-06-22 07:36:00'),(6,3,'INITIATED','Payment initiated for order 3','2026-06-30 14:40:30'),(7,3,'SUCCESS','Payment marked successful','2026-06-30 14:41:00'),(16,8,'INITIATED','Payment initiated for order 8','2026-07-02 07:09:19'),(17,8,'SUCCESS','Payment marked successful','2026-07-02 07:09:19'),(18,9,'INITIATED','Payment initiated for order 9','2026-07-02 07:10:32'),(19,9,'SUCCESS','Payment marked successful','2026-07-02 07:10:32');
/*!40000 ALTER TABLE `Payment_Logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Payment_Methods`
--

DROP TABLE IF EXISTS `Payment_Methods`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Payment_Methods` (
  `method_id` bigint NOT NULL AUTO_INCREMENT,
  `customer_id` bigint NOT NULL COMMENT 'reference to OrderDB customer id',
  `method_type` enum('CARD','UPI','WALLET','COD','NETBANKING') COLLATE utf8mb4_unicode_ci NOT NULL,
  `provider` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `masked_details` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_default` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`method_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Payment_Methods`
--

LOCK TABLES `Payment_Methods` WRITE;
/*!40000 ALTER TABLE `Payment_Methods` DISABLE KEYS */;
INSERT INTO `Payment_Methods` VALUES (1,1,'CARD','Visa','**** **** **** 1234',1,'2026-07-01 20:11:12'),(2,2,'UPI','GPay','sunita@okicici',1,'2026-07-01 20:11:12'),(3,3,'CARD','Mastercard','**** **** **** 5678',1,'2026-07-01 20:11:12');
/*!40000 ALTER TABLE `Payment_Methods` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Payments`
--

DROP TABLE IF EXISTS `Payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Payments` (
  `payment_id` bigint NOT NULL AUTO_INCREMENT,
  `order_id` bigint NOT NULL COMMENT 'reference to OrderDB.Orders.order_id',
  `method_id` bigint DEFAULT NULL,
  `amount` decimal(10,2) NOT NULL,
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT 'INR',
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `transaction_ref` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `paid_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`payment_id`),
  KEY `fk_payment_method` (`method_id`),
  CONSTRAINT `fk_payment_method` FOREIGN KEY (`method_id`) REFERENCES `Payment_Methods` (`method_id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Payments`
--

LOCK TABLES `Payments` WRITE;
/*!40000 ALTER TABLE `Payments` DISABLE KEYS */;
INSERT INTO `Payments` VALUES (1,1,1,913.00,'INR','SUCCESS','TXN-PMT-1001','2026-06-20 13:46:00','2026-06-20 13:45:30'),(2,2,2,510.00,'INR','SUCCESS','TXN-PMT-1002','2026-06-22 07:36:00','2026-06-22 07:35:30'),(3,3,3,405.00,'INR','SUCCESS','TXN-PMT-1003','2026-06-30 14:41:00','2026-06-30 14:40:30'),(8,8,NULL,480.00,'INR','SUCCESS','TXN-A99A8F8A','2026-07-02 07:09:19','2026-07-02 07:09:19'),(9,9,NULL,625.00,'INR','SUCCESS','TXN-71241F00','2026-07-02 07:10:33','2026-07-02 07:10:32');
/*!40000 ALTER TABLE `Payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Refunds`
--

DROP TABLE IF EXISTS `Refunds`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Refunds` (
  `refund_id` bigint NOT NULL AUTO_INCREMENT,
  `payment_id` bigint NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `reason` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `processed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`refund_id`),
  KEY `fk_refund_payment` (`payment_id`),
  CONSTRAINT `fk_refund_payment` FOREIGN KEY (`payment_id`) REFERENCES `Payments` (`payment_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Refunds`
--

LOCK TABLES `Refunds` WRITE;
/*!40000 ALTER TABLE `Refunds` DISABLE KEYS */;
INSERT INTO `Refunds` VALUES (1,2,60.00,'Item unavailable — Masala Chai refunded','PROCESSED','2026-06-22 09:00:00','2026-07-01 20:11:12');
/*!40000 ALTER TABLE `Refunds` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'PaymentDB'
--

--
-- Dumping routines for database 'PaymentDB'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-25 17:59:31
