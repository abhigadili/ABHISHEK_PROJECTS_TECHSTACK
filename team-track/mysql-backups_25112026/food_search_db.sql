-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: food_search_db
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
-- Current Database: `food_search_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `food_search_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `food_search_db`;

--
-- Table structure for table `flyway_schema_history`
--

DROP TABLE IF EXISTS `flyway_schema_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `flyway_schema_history` (
  `installed_rank` int NOT NULL,
  `version` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `script` varchar(1000) COLLATE utf8mb4_unicode_ci NOT NULL,
  `checksum` int DEFAULT NULL,
  `installed_by` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `installed_on` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `execution_time` int NOT NULL,
  `success` tinyint(1) NOT NULL,
  PRIMARY KEY (`installed_rank`),
  KEY `flyway_schema_history_s_idx` (`success`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `flyway_schema_history`
--

LOCK TABLES `flyway_schema_history` WRITE;
/*!40000 ALTER TABLE `flyway_schema_history` DISABLE KEYS */;
INSERT INTO `flyway_schema_history` VALUES (1,'1','init','SQL','V1__init.sql',1248591781,'abhig','2026-11-20 11:52:14',346,1);
/*!40000 ALTER TABLE `flyway_schema_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `indexed_foods`
--

DROP TABLE IF EXISTS `indexed_foods`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `indexed_foods` (
  `menu_item_id` bigint NOT NULL,
  `available` bit(1) NOT NULL,
  `category` varchar(60) DEFAULT NULL,
  `description` varchar(600) DEFAULT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  `name` varchar(120) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `restaurant_id` bigint NOT NULL,
  `vegetarian` bit(1) NOT NULL,
  PRIMARY KEY (`menu_item_id`),
  KEY `idx_if_restaurant` (`restaurant_id`),
  KEY `idx_if_name` (`name`),
  KEY `idx_if_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `indexed_foods`
--

LOCK TABLES `indexed_foods` WRITE;
/*!40000 ALTER TABLE `indexed_foods` DISABLE KEYS */;
INSERT INTO `indexed_foods` VALUES (1,0x01,'Biryani','Dum biryani',NULL,'Chicken Biryani',250.00,1,0x00),(2,0x01,'Beverages',NULL,NULL,'Masala Chai',60.00,1,0x01),(3,0x01,'Biryani','Dum biryani',NULL,'Chicken Biryani',250.00,2,0x00),(4,0x01,'Beverages',NULL,NULL,'Masala Chai',60.00,2,0x01),(5,0x01,'Biryani','Dum biryani',NULL,'Chicken Biryani',250.00,3,0x00),(6,0x01,'Beverages',NULL,NULL,'Masala Chai',60.00,3,0x01),(7,0x01,'Biryani','Dum biryani',NULL,'Chicken Biryani',250.00,4,0x00),(8,0x01,'Beverages',NULL,NULL,'Masala Chai',60.00,4,0x01),(9,0x01,'Biryani','Dum biryani',NULL,'Chicken Biryani',250.00,5,0x00),(10,0x01,'Beverages',NULL,NULL,'Masala Chai',60.00,5,0x01),(11,0x01,'Biryani','Dum biryani',NULL,'Chicken Biryani',250.00,6,0x00),(12,0x01,'Beverages',NULL,NULL,'Masala Chai',60.00,6,0x01),(13,0x01,'Biryani','Dum biryani',NULL,'Chicken Biryani',250.00,8,0x00),(14,0x01,'Beverages',NULL,NULL,'Masala Chai',60.00,8,0x01),(15,0x01,'Biryani','Dum biryani',NULL,'Chicken Biryani',250.00,9,0x00),(16,0x01,'Beverages',NULL,NULL,'Masala Chai',60.00,9,0x01);
/*!40000 ALTER TABLE `indexed_foods` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `indexed_restaurants`
--

DROP TABLE IF EXISTS `indexed_restaurants`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `indexed_restaurants` (
  `restaurant_id` bigint NOT NULL,
  `accepting_orders` bit(1) NOT NULL,
  `active` bit(1) NOT NULL,
  `address` varchar(200) DEFAULT NULL,
  `city` varchar(80) DEFAULT NULL,
  `cuisines` varchar(300) DEFAULT NULL,
  `latitude` double DEFAULT NULL,
  `longitude` double DEFAULT NULL,
  `name` varchar(120) NOT NULL,
  `rating` decimal(3,2) NOT NULL,
  `rating_count` bigint NOT NULL,
  PRIMARY KEY (`restaurant_id`),
  KEY `idx_ir_active_city` (`active`,`city`),
  KEY `idx_ir_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `indexed_restaurants`
--

LOCK TABLES `indexed_restaurants` WRITE;
/*!40000 ALTER TABLE `indexed_restaurants` DISABLE KEYS */;
INSERT INTO `indexed_restaurants` VALUES (1,0x01,0x01,'1 Indiranagar Main','Bengaluru','North Indian,Biryani',12.9784,77.6408,'Spice Route 5175813',0.00,0),(2,0x01,0x01,'1 Indiranagar Main','Bengaluru','North Indian,Biryani',12.9784,77.6408,'Spice Route 5176331',5.00,1),(3,0x01,0x01,'1 Indiranagar Main','Bengaluru','North Indian,Biryani',12.9784,77.6408,'Spice Route 5176456',5.00,1),(4,0x01,0x01,'1 Indiranagar Main','Bengaluru','North Indian,Biryani',12.9784,77.6408,'Spice Route 5177612',5.00,1),(5,0x01,0x01,'1 Indiranagar Main','Bengaluru','North Indian,Biryani',12.9784,77.6408,'Spice Route 5178080',5.00,1),(6,0x01,0x01,'1 Indiranagar Main','Bengaluru','North Indian,Biryani',12.9784,77.6408,'Spice Route 5199054',5.00,1),(8,0x01,0x01,'1 Indiranagar Main','Bengaluru','North Indian,Biryani',12.9784,77.6408,'Spice Route 5200811',0.00,0),(9,0x01,0x01,'1 Indiranagar Main','Bengaluru','North Indian,Biryani',12.9784,77.6408,'Spice Route 5201182',5.00,1);
/*!40000 ALTER TABLE `indexed_restaurants` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outbox_events`
--

DROP TABLE IF EXISTS `outbox_events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `outbox_events` (
  `id` varchar(36) NOT NULL,
  `attempts` int NOT NULL,
  `correlation_id` varchar(64) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `envelope_json` mediumtext NOT NULL,
  `event_type` varchar(100) NOT NULL,
  `last_error` varchar(500) DEFAULT NULL,
  `msg_key` varchar(100) NOT NULL,
  `published_at` datetime(6) DEFAULT NULL,
  `status` enum('FAILED','PENDING','PUBLISHED') NOT NULL,
  `topic` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_outbox_status_created` (`status`,`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outbox_events`
--

LOCK TABLES `outbox_events` WRITE;
/*!40000 ALTER TABLE `outbox_events` DISABLE KEYS */;
/*!40000 ALTER TABLE `outbox_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `processed_events`
--

DROP TABLE IF EXISTS `processed_events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `processed_events` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `consumer_group` varchar(100) NOT NULL,
  `event_id` varchar(36) NOT NULL,
  `processed_at` datetime(6) NOT NULL,
  `topic` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_processed_event_group` (`event_id`,`consumer_group`)
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `processed_events`
--

LOCK TABLES `processed_events` WRITE;
/*!40000 ALTER TABLE `processed_events` DISABLE KEYS */;
INSERT INTO `processed_events` VALUES (1,'search-service-group','fb9aec19-8fe8-4424-bd84-cd1b1b6acc17','2026-11-20 11:57:24.343194','restaurant.approved'),(2,'search-service-group','1edeb900-efb1-4b0f-8286-e6deb6c26315','2026-11-20 11:57:40.610117','menu.item.created'),(3,'search-service-group','c32f9693-653b-4d25-bdf3-cd70dcde382c','2026-11-20 11:57:41.122642','menu.item.created'),(4,'search-service-group','88ae3437-c37c-42c3-b54b-b6de9bc2967e','2026-11-20 12:05:48.837024','restaurant.approved'),(5,'search-service-group','17bc0103-9c56-4573-a87a-aa96b7beb802','2026-11-20 12:05:58.547824','menu.item.created'),(6,'search-service-group','e4a2ee75-3e2c-4f2f-8e09-5f60643dcd9e','2026-11-20 12:05:58.761568','menu.item.created'),(7,'search-service-group','257a6beb-370b-418c-a38c-b86c9e79b900','2026-11-20 12:06:12.608081','review.created'),(8,'search-service-group','9b04be56-172a-46dc-9f3c-c4adf57f5a55','2026-11-20 12:07:38.743500','restaurant.approved'),(9,'search-service-group','8e1e321b-0063-43fc-85b3-4e652ca91fb7','2026-11-20 12:08:09.506445','menu.item.created'),(10,'search-service-group','1d69a934-dfb7-4595-b35b-6d358c9b0e68','2026-11-20 12:08:09.540322','menu.item.created'),(11,'search-service-group','3e2772b9-8d53-4132-a07f-60142e0de7e7','2026-11-20 12:08:18.745163','review.created'),(12,'search-service-group','ebb858ff-e1b1-40a7-ab97-112d9a56c893','2026-11-20 12:27:00.670587','restaurant.approved'),(13,'search-service-group','7fc7d295-2a75-47b5-8728-bec46f38a593','2026-11-20 12:27:38.767915','menu.item.created'),(14,'search-service-group','e46daf99-48f5-4f7e-a993-a7ee89f12e0f','2026-11-20 12:27:38.936320','menu.item.created'),(15,'search-service-group','fa77d758-8f1c-4844-90a7-e66b8d10266d','2026-11-20 12:29:01.842302','review.created'),(16,'search-service-group','25fbacbe-c076-4d9b-8524-85a626329108','2026-11-20 12:34:53.185551','restaurant.approved'),(17,'search-service-group','ad6eefc4-513e-48cb-8c4d-f4a6a6ce4604','2026-11-20 12:34:55.327704','menu.item.created'),(18,'search-service-group','b726ed81-d88c-4c4b-b146-de90d27d208f','2026-11-20 12:34:55.422246','menu.item.created'),(19,'search-service-group','64bf3a9c-8280-46b0-98f8-531448425a61','2026-11-20 12:35:12.316033','review.created'),(20,'search-service-group','5bb739bd-8a04-4346-8aba-96c361a20f06','2026-11-20 18:24:22.410880','restaurant.approved'),(21,'search-service-group','4ce8affe-8c38-469c-93d6-d136153a2771','2026-11-20 18:24:35.286254','menu.item.created'),(22,'search-service-group','a2b11223-5e9d-4348-b32d-01f0c038762b','2026-11-20 18:24:35.338632','menu.item.created'),(23,'search-service-group','6e733835-16bb-444b-bad7-920c63150952','2026-11-20 18:24:48.128584','review.created'),(24,'search-service-group','27c0b860-5e89-4c54-be10-cdc13edb2804','2026-11-20 18:53:58.912074','restaurant.approved'),(25,'search-service-group','d6e995c6-89f4-477f-9c64-f7edd3f91974','2026-11-20 18:54:15.105950','menu.item.created'),(26,'search-service-group','c1f2445d-cb9f-4e29-86b6-87bd2b9359e5','2026-11-20 18:54:15.749363','menu.item.created'),(27,'search-service-group','a93e49e3-ebcd-4436-9680-0b5a6ace2465','2026-11-20 18:59:45.489128','restaurant.approved'),(28,'search-service-group','0d93f898-2bc0-44b6-8d83-8e38e771a3ea','2026-11-20 18:59:46.513213','menu.item.created'),(29,'search-service-group','1dc26aac-6c12-49d2-95f5-e9da289dc44a','2026-11-20 18:59:46.554292','menu.item.created'),(30,'search-service-group','a8bd5e78-d2d8-45e6-b6cd-cc626578df15','2026-11-20 18:59:53.499448','review.created');
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'food_search_db'
--

--
-- Dumping routines for database 'food_search_db'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-25 17:59:34
