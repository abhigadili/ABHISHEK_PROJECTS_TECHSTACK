-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: OrderDB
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
-- Current Database: `OrderDB`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `OrderDB` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `OrderDB`;

--
-- Table structure for table `Customer_Address`
--

DROP TABLE IF EXISTS `Customer_Address`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Customer_Address` (
  `address_id` bigint NOT NULL AUTO_INCREMENT,
  `customer_id` bigint NOT NULL,
  `address_line1` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address_line2` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `city` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `state` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `postal_code` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `country` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `latitude` decimal(9,6) DEFAULT NULL,
  `longitude` decimal(9,6) DEFAULT NULL,
  `is_default` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`address_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Customer_Address`
--

LOCK TABLES `Customer_Address` WRITE;
/*!40000 ALTER TABLE `Customer_Address` DISABLE KEYS */;
INSERT INTO `Customer_Address` VALUES (1,1,'221B Residency Road',NULL,'Bengaluru','Karnataka','560025','India',12.971600,77.594600,1),(2,2,'14 Salt Lake',NULL,'Kolkata','West Bengal','700064','India',22.579500,88.417500,1),(3,3,'9 DLF Phase 2',NULL,'Gurugram','Haryana','122002','India',28.481900,77.088900,1);
/*!40000 ALTER TABLE `Customer_Address` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Order_Coupons`
--

DROP TABLE IF EXISTS `Order_Coupons`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Order_Coupons` (
  `coupon_id` bigint NOT NULL AUTO_INCREMENT,
  `code` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `discount_percent` decimal(5,2) DEFAULT NULL,
  `discount_amount` decimal(10,2) DEFAULT NULL,
  `min_order_amount` decimal(10,2) DEFAULT NULL,
  `valid_from` date DEFAULT NULL,
  `valid_to` date DEFAULT NULL,
  `usage_limit` int DEFAULT '0',
  `times_used` int DEFAULT '0',
  `is_active` tinyint(1) DEFAULT '1',
  PRIMARY KEY (`coupon_id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Order_Coupons`
--

LOCK TABLES `Order_Coupons` WRITE;
/*!40000 ALTER TABLE `Order_Coupons` DISABLE KEYS */;
INSERT INTO `Order_Coupons` VALUES (1,'WELCOME10','10% off for new customers',10.00,NULL,200.00,'2026-01-01','2026-12-31',1000,45,1),(2,'SAVE50','Flat 50 off orders above 300',NULL,50.00,300.00,'2026-01-01','2026-12-31',500,120,1);
/*!40000 ALTER TABLE `Order_Coupons` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Order_Items`
--

DROP TABLE IF EXISTS `Order_Items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Order_Items` (
  `order_item_id` bigint NOT NULL AUTO_INCREMENT,
  `order_id` bigint NOT NULL,
  `menu_item_id` bigint NOT NULL COMMENT 'reference to RestaurantDB.Menu_Items.menu_item_id',
  `item_name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'snapshot of the name at order time',
  `quantity` int NOT NULL DEFAULT '1',
  `unit_price` decimal(10,2) NOT NULL,
  `subtotal` decimal(10,2) NOT NULL,
  PRIMARY KEY (`order_item_id`),
  KEY `fk_orderitem_order` (`order_id`),
  CONSTRAINT `fk_orderitem_order` FOREIGN KEY (`order_id`) REFERENCES `Orders` (`order_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Order_Items`
--

LOCK TABLES `Order_Items` WRITE;
/*!40000 ALTER TABLE `Order_Items` DISABLE KEYS */;
INSERT INTO `Order_Items` VALUES (1,1,1,'Margherita Pizza',1,450.00,450.00),(2,1,2,'Chicken Alfredo',1,520.00,520.00),(3,2,4,'Butter Chicken',1,420.00,420.00),(4,2,6,'Masala Chai',1,60.00,60.00),(5,3,9,'Classic Cheeseburger',1,220.00,220.00),(6,3,10,'Veggie Burger',1,200.00,200.00);
/*!40000 ALTER TABLE `Order_Items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Order_Status_History`
--

DROP TABLE IF EXISTS `Order_Status_History`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Order_Status_History` (
  `history_id` bigint NOT NULL AUTO_INCREMENT,
  `order_id` bigint NOT NULL,
  `status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `notes` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `changed_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`history_id`),
  KEY `fk_history_order` (`order_id`),
  CONSTRAINT `fk_history_order` FOREIGN KEY (`order_id`) REFERENCES `Orders` (`order_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Order_Status_History`
--

LOCK TABLES `Order_Status_History` WRITE;
/*!40000 ALTER TABLE `Order_Status_History` DISABLE KEYS */;
INSERT INTO `Order_Status_History` VALUES (1,1,'PLACED','Order placed by customer','2026-06-20 13:45:00'),(2,1,'CONFIRMED','Payment successful','2026-06-20 13:46:00'),(3,1,'DELIVERED','Delivered to customer','2026-06-20 14:35:00'),(4,2,'PLACED','Order placed by customer','2026-06-22 07:35:00'),(5,2,'CONFIRMED','Payment successful','2026-06-22 07:36:00'),(6,2,'DELIVERED','Delivered to customer','2026-06-22 08:20:00'),(7,3,'PLACED','Order placed by customer','2026-06-30 14:40:00'),(8,3,'CONFIRMED','Payment successful','2026-06-30 14:41:00'),(9,1,'CONFIRMED','Payment successful (ref TXN-4B606072)','2026-07-01 20:46:20'),(10,1,'ASSIGNED','Assigned to Ravi Kumar','2026-07-01 20:46:20'),(20,7,'PLACED','Order placed by customer','2026-07-02 07:03:15'),(21,8,'PLACED','Order placed by customer','2026-07-02 07:04:42'),(22,8,'CONFIRMED','Payment successful (ref TXN-A99A8F8A)','2026-07-02 07:09:37'),(23,8,'ASSIGNED','Assigned to Ravi Kumar','2026-07-02 07:09:37'),(24,9,'PLACED','Order placed by customer','2026-07-02 07:10:32'),(25,9,'CONFIRMED','Payment successful (ref TXN-71241F00)','2026-07-02 07:10:32'),(26,9,'ASSIGNED','Assigned to Sunita Devi','2026-07-02 07:10:32');
/*!40000 ALTER TABLE `Order_Status_History` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Orders`
--

DROP TABLE IF EXISTS `Orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Orders` (
  `order_id` bigint NOT NULL AUTO_INCREMENT,
  `customer_id` bigint NOT NULL,
  `restaurant_id` bigint NOT NULL,
  `delivery_address_id` bigint NOT NULL,
  `coupon_id` bigint DEFAULT NULL,
  `order_status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PLACED',
  `total_amount` decimal(10,2) NOT NULL,
  `discount_amount` decimal(10,2) DEFAULT '0.00',
  `delivery_fee` decimal(10,2) DEFAULT '0.00',
  `final_amount` decimal(10,2) NOT NULL,
  `placed_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`order_id`),
  KEY `fk_order_address` (`delivery_address_id`),
  KEY `fk_order_coupon` (`coupon_id`),
  CONSTRAINT `fk_order_address` FOREIGN KEY (`delivery_address_id`) REFERENCES `Customer_Address` (`address_id`),
  CONSTRAINT `fk_order_coupon` FOREIGN KEY (`coupon_id`) REFERENCES `Order_Coupons` (`coupon_id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Orders`
--

LOCK TABLES `Orders` WRITE;
/*!40000 ALTER TABLE `Orders` DISABLE KEYS */;
INSERT INTO `Orders` VALUES (1,1,1,1,1,'ASSIGNED',970.00,97.00,40.00,913.00,'2026-06-20 13:45:00','2026-07-01 20:46:20'),(2,2,2,2,NULL,'DELIVERED',480.00,0.00,30.00,510.00,'2026-06-22 07:35:00','2026-07-01 20:11:12'),(3,3,4,3,2,'CONFIRMED',420.00,50.00,35.00,405.00,'2026-06-30 14:40:00','2026-07-01 20:11:12'),(7,1,1,1,NULL,'PLACED',450.00,0.00,30.00,480.00,'2026-07-02 07:03:15','2026-07-02 07:03:15'),(8,1,1,1,NULL,'CONFIRMED',450.00,0.00,30.00,480.00,'2026-07-02 07:04:42','2026-07-02 07:09:37'),(9,2,2,2,NULL,'ASSIGNED',620.00,20.00,25.00,625.00,'2026-07-02 07:10:32','2026-07-02 07:10:32');
/*!40000 ALTER TABLE `Orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'OrderDB'
--

--
-- Dumping routines for database 'OrderDB'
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
