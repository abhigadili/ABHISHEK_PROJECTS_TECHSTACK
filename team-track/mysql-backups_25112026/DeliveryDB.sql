-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: DeliveryDB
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
-- Current Database: `DeliveryDB`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `DeliveryDB` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `DeliveryDB`;

--
-- Table structure for table `Deliveries`
--

DROP TABLE IF EXISTS `Deliveries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Deliveries` (
  `delivery_id` bigint NOT NULL AUTO_INCREMENT,
  `order_id` bigint NOT NULL COMMENT 'reference to OrderDB.Orders.order_id',
  `partner_id` bigint DEFAULT NULL,
  `pickup_address` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `drop_address` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `estimated_delivery_time` timestamp NULL DEFAULT NULL,
  `actual_delivery_time` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`delivery_id`),
  KEY `fk_delivery_partner` (`partner_id`),
  CONSTRAINT `fk_delivery_partner` FOREIGN KEY (`partner_id`) REFERENCES `Delivery_Partners` (`partner_id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Deliveries`
--

LOCK TABLES `Deliveries` WRITE;
/*!40000 ALTER TABLE `Deliveries` DISABLE KEYS */;
INSERT INTO `Deliveries` VALUES (1,1,1,'Bella Italia, 12 MG Road, Bengaluru','221B Residency Road, Bengaluru','DELIVERED','2026-06-20 14:30:00','2026-06-20 14:35:00','2026-06-20 13:46:30','2026-07-01 20:11:12'),(2,2,2,'Spice Route, 45 Park Street, Kolkata','14 Salt Lake, Kolkata','DELIVERED','2026-06-22 08:15:00','2026-06-22 08:20:00','2026-06-22 07:36:30','2026-07-01 20:11:12'),(3,3,3,'Burger Junction, 23 Sector 15, Gurugram','9 DLF Phase 2, Gurugram','ASSIGNED','2026-06-30 15:30:00',NULL,'2026-06-30 14:41:30','2026-07-01 20:11:12'),(8,8,1,'Restaurant #1','221B Residency Road, Bengaluru, Karnataka, 560025','ASSIGNED','2026-07-02 07:54:28',NULL,'2026-07-02 07:09:27','2026-07-02 07:09:27'),(9,9,2,'Restaurant #2','14 Salt Lake, Kolkata, West Bengal, 700064','ASSIGNED','2026-07-02 07:55:33',NULL,'2026-07-02 07:10:32','2026-07-02 07:10:32');
/*!40000 ALTER TABLE `Deliveries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Delivery_Location_History`
--

DROP TABLE IF EXISTS `Delivery_Location_History`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Delivery_Location_History` (
  `location_id` bigint NOT NULL AUTO_INCREMENT,
  `delivery_id` bigint NOT NULL,
  `latitude` decimal(9,6) NOT NULL,
  `longitude` decimal(9,6) NOT NULL,
  `recorded_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`location_id`),
  KEY `fk_location_delivery` (`delivery_id`),
  CONSTRAINT `fk_location_delivery` FOREIGN KEY (`delivery_id`) REFERENCES `Deliveries` (`delivery_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Delivery_Location_History`
--

LOCK TABLES `Delivery_Location_History` WRITE;
/*!40000 ALTER TABLE `Delivery_Location_History` DISABLE KEYS */;
INSERT INTO `Delivery_Location_History` VALUES (1,3,28.459500,77.026600,'2026-06-30 14:42:00'),(2,3,28.470000,77.055000,'2026-06-30 14:50:00'),(3,3,28.481900,77.088900,'2026-06-30 15:05:00');
/*!40000 ALTER TABLE `Delivery_Location_History` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Delivery_Partners`
--

DROP TABLE IF EXISTS `Delivery_Partners`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Delivery_Partners` (
  `partner_id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `vehicle_type` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `license_number` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_available` tinyint(1) DEFAULT '1',
  `average_rating` decimal(2,1) DEFAULT '0.0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`partner_id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Delivery_Partners`
--

LOCK TABLES `Delivery_Partners` WRITE;
/*!40000 ALTER TABLE `Delivery_Partners` DISABLE KEYS */;
INSERT INTO `Delivery_Partners` VALUES (1,'Ravi Kumar','9900000001','ravi.kumar@delivery.example','Motorcycle','DL-001',0,4.7,'2026-07-01 20:11:12'),(2,'Sunita Devi','9900000002','sunita.devi@delivery.example','Scooter','DL-002',0,4.5,'2026-07-01 20:11:12'),(3,'Manoj Verma','9900000003','manoj.verma@delivery.example','Motorcycle','DL-003',1,4.8,'2026-07-01 20:11:12'),(4,'Ayesha Khan','9900000004','ayesha.khan@delivery.example','Bicycle','DL-004',0,4.6,'2026-07-01 20:11:12');
/*!40000 ALTER TABLE `Delivery_Partners` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Delivery_Status`
--

DROP TABLE IF EXISTS `Delivery_Status`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Delivery_Status` (
  `status_id` bigint NOT NULL AUTO_INCREMENT,
  `delivery_id` bigint NOT NULL,
  `status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `notes` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `changed_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`status_id`),
  KEY `fk_dstatus_delivery` (`delivery_id`),
  CONSTRAINT `fk_dstatus_delivery` FOREIGN KEY (`delivery_id`) REFERENCES `Deliveries` (`delivery_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Delivery_Status`
--

LOCK TABLES `Delivery_Status` WRITE;
/*!40000 ALTER TABLE `Delivery_Status` DISABLE KEYS */;
INSERT INTO `Delivery_Status` VALUES (1,1,'ASSIGNED','Assigned to Ravi Kumar','2026-06-20 13:46:30'),(2,1,'PICKED_UP','Picked up from restaurant','2026-06-20 14:05:00'),(3,1,'DELIVERED','Delivered to customer','2026-06-20 14:35:00'),(4,2,'ASSIGNED','Assigned to Sunita Devi','2026-06-22 07:36:30'),(5,2,'PICKED_UP','Picked up from restaurant','2026-06-22 07:50:00'),(6,2,'DELIVERED','Delivered to customer','2026-06-22 08:20:00'),(7,3,'ASSIGNED','Assigned to Manoj Verma','2026-06-30 14:41:30'),(12,8,'ASSIGNED','Assigned to Ravi Kumar','2026-07-02 07:09:27'),(13,9,'ASSIGNED','Assigned to Sunita Devi','2026-07-02 07:10:32');
/*!40000 ALTER TABLE `Delivery_Status` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'DeliveryDB'
--

--
-- Dumping routines for database 'DeliveryDB'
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
