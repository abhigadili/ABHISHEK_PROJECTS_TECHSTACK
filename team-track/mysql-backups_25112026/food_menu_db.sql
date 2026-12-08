-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: food_menu_db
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
-- Current Database: `food_menu_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `food_menu_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `food_menu_db`;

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
INSERT INTO `flyway_schema_history` VALUES (1,'1','init','SQL','V1__init.sql',-926085772,'abhig','2026-11-20 11:49:07',252,1);
/*!40000 ALTER TABLE `flyway_schema_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `item_addons`
--

DROP TABLE IF EXISTS `item_addons`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `item_addons` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `available` bit(1) NOT NULL,
  `name` varchar(60) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `item_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FK1fvwx46sf1v1fvb3qs1xb1dut` (`item_id`),
  CONSTRAINT `FK1fvwx46sf1v1fvb3qs1xb1dut` FOREIGN KEY (`item_id`) REFERENCES `menu_items` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `item_addons`
--

LOCK TABLES `item_addons` WRITE;
/*!40000 ALTER TABLE `item_addons` DISABLE KEYS */;
INSERT INTO `item_addons` VALUES (1,0x01,'Raita',30.00,1),(2,0x01,'Extra Egg',20.00,1),(3,0x01,'Raita',30.00,3),(4,0x01,'Extra Egg',20.00,3),(5,0x01,'Raita',30.00,5),(6,0x01,'Extra Egg',20.00,5),(7,0x01,'Raita',30.00,7),(8,0x01,'Extra Egg',20.00,7),(9,0x01,'Raita',30.00,9),(10,0x01,'Extra Egg',20.00,9),(11,0x01,'Raita',30.00,11),(12,0x01,'Extra Egg',20.00,11),(13,0x01,'Raita',30.00,13),(14,0x01,'Extra Egg',20.00,13),(15,0x01,'Raita',30.00,15),(16,0x01,'Extra Egg',20.00,15);
/*!40000 ALTER TABLE `item_addons` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `item_popularity`
--

DROP TABLE IF EXISTS `item_popularity`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `item_popularity` (
  `menu_item_id` bigint NOT NULL,
  `ordered_quantity` bigint NOT NULL,
  `restaurant_id` bigint NOT NULL,
  PRIMARY KEY (`menu_item_id`),
  KEY `idx_popularity_restaurant` (`restaurant_id`,`ordered_quantity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `item_popularity`
--

LOCK TABLES `item_popularity` WRITE;
/*!40000 ALTER TABLE `item_popularity` DISABLE KEYS */;
INSERT INTO `item_popularity` VALUES (3,2,2),(5,3,3),(6,8,3),(7,3,4),(8,8,4),(9,3,5),(10,8,5),(11,3,6),(12,8,6),(13,3,8),(14,8,8),(15,3,9),(16,8,9);
/*!40000 ALTER TABLE `item_popularity` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `item_variants`
--

DROP TABLE IF EXISTS `item_variants`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `item_variants` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `extra_price` decimal(10,2) NOT NULL,
  `name` varchar(40) NOT NULL,
  `item_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_variant_item_name` (`item_id`,`name`),
  CONSTRAINT `FKo26wrkfilme23qx12y3xv633m` FOREIGN KEY (`item_id`) REFERENCES `menu_items` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `item_variants`
--

LOCK TABLES `item_variants` WRITE;
/*!40000 ALTER TABLE `item_variants` DISABLE KEYS */;
INSERT INTO `item_variants` VALUES (1,0.00,'Half',1),(2,120.00,'Full',1),(3,0.00,'Half',3),(4,120.00,'Full',3),(5,0.00,'Half',5),(6,120.00,'Full',5),(7,0.00,'Half',7),(8,120.00,'Full',7),(9,0.00,'Half',9),(10,120.00,'Full',9),(11,0.00,'Half',11),(12,120.00,'Full',11),(13,0.00,'Half',13),(14,120.00,'Full',13),(15,0.00,'Half',15),(16,120.00,'Full',15);
/*!40000 ALTER TABLE `item_variants` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menu_categories`
--

DROP TABLE IF EXISTS `menu_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menu_categories` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `active` bit(1) NOT NULL,
  `description` varchar(200) DEFAULT NULL,
  `display_order` int NOT NULL,
  `name` varchar(60) NOT NULL,
  `restaurant_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_category_restaurant_name` (`restaurant_id`,`name`),
  KEY `idx_category_restaurant` (`restaurant_id`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menu_categories`
--

LOCK TABLES `menu_categories` WRITE;
/*!40000 ALTER TABLE `menu_categories` DISABLE KEYS */;
INSERT INTO `menu_categories` VALUES (1,'2026-11-20 11:57:37.738560','owner5175813','2026-11-20 11:57:37.738560','owner5175813',0x01,NULL,1,'Biryani',1),(2,'2026-11-20 11:57:38.540495','owner5175813','2026-11-20 11:57:38.540495','owner5175813',0x01,NULL,2,'Beverages',1),(3,'2026-11-20 12:05:54.433340','owner5176331','2026-11-20 12:05:54.433340','owner5176331',0x01,NULL,1,'Biryani',2),(4,'2026-11-20 12:05:55.207763','owner5176331','2026-11-20 12:05:55.207763','owner5176331',0x01,NULL,2,'Beverages',2),(5,'2026-11-20 12:08:09.165116','owner5176456','2026-11-20 12:08:09.165116','owner5176456',0x01,NULL,1,'Biryani',3),(6,'2026-11-20 12:08:09.204160','owner5176456','2026-11-20 12:08:09.204160','owner5176456',0x01,NULL,2,'Beverages',3),(7,'2026-11-20 12:27:34.570927','owner5177612','2026-11-20 12:27:34.570927','owner5177612',0x01,NULL,1,'Biryani',4),(8,'2026-11-20 12:27:35.314078','owner5177612','2026-11-20 12:27:35.314078','owner5177612',0x01,NULL,2,'Beverages',4),(9,'2026-11-20 12:34:54.705914','owner5178080','2026-11-20 12:34:54.705914','owner5178080',0x01,NULL,1,'Biryani',5),(10,'2026-11-20 12:34:54.820824','owner5178080','2026-11-20 12:34:54.820824','owner5178080',0x01,NULL,2,'Beverages',5),(11,'2026-11-20 18:24:34.209362','owner5199054','2026-11-20 18:24:34.209362','owner5199054',0x01,NULL,1,'Biryani',6),(12,'2026-11-20 18:24:34.412930','owner5199054','2026-11-20 18:24:34.412930','owner5199054',0x01,NULL,2,'Beverages',6),(13,'2026-11-20 18:54:12.412841','owner5200811','2026-11-20 18:54:12.412841','owner5200811',0x01,NULL,1,'Biryani',8),(14,'2026-11-20 18:54:13.123158','owner5200811','2026-11-20 18:54:13.123158','owner5200811',0x01,NULL,2,'Beverages',8),(15,'2026-11-20 18:59:46.254228','owner5201182','2026-11-20 18:59:46.254228','owner5201182',0x01,NULL,1,'Biryani',9),(16,'2026-11-20 18:59:46.281253','owner5201182','2026-11-20 18:59:46.281253','owner5201182',0x01,NULL,2,'Beverages',9);
/*!40000 ALTER TABLE `menu_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menu_items`
--

DROP TABLE IF EXISTS `menu_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menu_items` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `active` bit(1) NOT NULL,
  `available` bit(1) NOT NULL,
  `base_price` decimal(10,2) NOT NULL,
  `description` varchar(600) DEFAULT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  `name` varchar(120) NOT NULL,
  `prep_time_minutes` int NOT NULL,
  `restaurant_id` bigint NOT NULL,
  `tags` varchar(200) DEFAULT NULL,
  `vegetarian` bit(1) NOT NULL,
  `version` bigint DEFAULT NULL,
  `category_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_item_restaurant_active` (`restaurant_id`,`active`),
  KEY `idx_item_category` (`category_id`),
  KEY `idx_item_name` (`name`),
  CONSTRAINT `FK4pc1grgsms7nqm2i6oig37pro` FOREIGN KEY (`category_id`) REFERENCES `menu_categories` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menu_items`
--

LOCK TABLES `menu_items` WRITE;
/*!40000 ALTER TABLE `menu_items` DISABLE KEYS */;
INSERT INTO `menu_items` VALUES (1,'2026-11-20 11:57:40.006327','owner5175813','2026-11-20 11:57:40.006327','owner5175813',0x01,0x01,250.00,'Dum biryani',NULL,'Chicken Biryani',20,1,NULL,0x00,0,1),(2,'2026-11-20 11:57:40.723489','owner5175813','2026-11-20 11:57:40.723489','owner5175813',0x01,0x01,60.00,NULL,NULL,'Masala Chai',15,1,NULL,0x01,0,2),(3,'2026-11-20 12:05:57.358304','owner5176331','2026-11-20 12:05:57.358304','owner5176331',0x01,0x01,250.00,'Dum biryani',NULL,'Chicken Biryani',20,2,NULL,0x00,0,3),(4,'2026-11-20 12:05:58.157928','owner5176331','2026-11-20 12:05:58.157928','owner5176331',0x01,0x01,60.00,NULL,NULL,'Masala Chai',15,2,NULL,0x01,0,4),(5,'2026-11-20 12:08:09.266140','owner5176456','2026-11-20 12:08:09.266140','owner5176456',0x01,0x01,250.00,'Dum biryani',NULL,'Chicken Biryani',20,3,NULL,0x00,0,5),(6,'2026-11-20 12:08:09.329526','owner5176456','2026-11-20 12:08:09.329526','owner5176456',0x01,0x01,60.00,NULL,NULL,'Masala Chai',15,3,NULL,0x01,0,6),(7,'2026-11-20 12:27:37.623712','owner5177612','2026-11-20 12:27:37.623712','owner5177612',0x01,0x01,250.00,'Dum biryani',NULL,'Chicken Biryani',20,4,NULL,0x00,0,7),(8,'2026-11-20 12:27:38.406853','owner5177612','2026-11-20 12:27:38.406853','owner5177612',0x01,0x01,60.00,NULL,NULL,'Masala Chai',15,4,NULL,0x01,0,8),(9,'2026-11-20 12:34:54.998346','owner5178080','2026-11-20 12:34:54.998346','owner5178080',0x01,0x01,250.00,'Dum biryani',NULL,'Chicken Biryani',20,5,NULL,0x00,0,9),(10,'2026-11-20 12:34:55.113285','owner5178080','2026-11-20 12:34:55.113285','owner5178080',0x01,0x01,60.00,NULL,NULL,'Masala Chai',15,5,NULL,0x01,0,10),(11,'2026-11-20 18:24:34.675691','owner5199054','2026-11-20 18:24:34.675691','owner5199054',0x01,0x01,250.00,'Dum biryani',NULL,'Chicken Biryani',20,6,NULL,0x00,0,11),(12,'2026-11-20 18:24:34.809928','owner5199054','2026-11-20 18:24:34.809928','owner5199054',0x01,0x01,60.00,NULL,NULL,'Masala Chai',15,6,NULL,0x01,0,12),(13,'2026-11-20 18:54:14.252694','owner5200811','2026-11-20 18:54:14.252694','owner5200811',0x01,0x01,250.00,'Dum biryani',NULL,'Chicken Biryani',20,8,NULL,0x00,0,13),(14,'2026-11-20 18:54:15.205443','owner5200811','2026-11-20 18:54:15.205443','owner5200811',0x01,0x01,60.00,NULL,NULL,'Masala Chai',15,8,NULL,0x01,0,14),(15,'2026-11-20 18:59:46.323840','owner5201182','2026-11-20 18:59:46.323840','owner5201182',0x01,0x01,250.00,'Dum biryani',NULL,'Chicken Biryani',20,9,NULL,0x00,0,15),(16,'2026-11-20 18:59:46.357574','owner5201182','2026-11-20 18:59:46.357574','owner5201182',0x01,0x01,60.00,NULL,NULL,'Masala Chai',15,9,NULL,0x01,0,16);
/*!40000 ALTER TABLE `menu_items` ENABLE KEYS */;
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
INSERT INTO `outbox_events` VALUES ('0d93f898-2bc0-44b6-8d83-8e38e771a3ea',1,'2491a698-3c18-40d7-804b-20a4c9525ac1','2026-11-20 18:59:46.328654','{\"eventId\":\"0d93f898-2bc0-44b6-8d83-8e38e771a3ea\",\"eventType\":\"MenuItemCreated\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T18:59:46.328471288Z\",\"aggregateId\":\"15\",\"correlationId\":\"2491a698-3c18-40d7-804b-20a4c9525ac1\",\"producerService\":\"menu-service\",\"payload\":{\"menuItemId\":15,\"restaurantId\":9,\"name\":\"Chicken Biryani\",\"description\":\"Dum biryani\",\"category\":\"Biryani\",\"price\":2.5E+2,\"vegetarian\":false,\"available\":true}}','MenuItemCreated',NULL,'15','2026-11-20 18:59:46.508574','PUBLISHED','menu.item.created'),('17bc0103-9c56-4573-a87a-aa96b7beb802',1,'64f5b538-acae-4653-8ff6-084727452a8f','2026-11-20 12:05:57.597604','{\"eventId\":\"17bc0103-9c56-4573-a87a-aa96b7beb802\",\"eventType\":\"MenuItemCreated\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T12:05:57.509380254Z\",\"aggregateId\":\"3\",\"correlationId\":\"64f5b538-acae-4653-8ff6-084727452a8f\",\"producerService\":\"menu-service\",\"payload\":{\"menuItemId\":3,\"restaurantId\":2,\"name\":\"Chicken Biryani\",\"description\":\"Dum biryani\",\"category\":\"Biryani\",\"price\":2.5E+2,\"vegetarian\":false,\"available\":true}}','MenuItemCreated',NULL,'3','2026-11-20 12:05:58.514374','PUBLISHED','menu.item.created'),('1d69a934-dfb7-4595-b35b-6d358c9b0e68',1,'a1309db8-7c51-4486-88e2-ddb9606e71eb','2026-11-20 12:08:09.335011','{\"eventId\":\"1d69a934-dfb7-4595-b35b-6d358c9b0e68\",\"eventType\":\"MenuItemCreated\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T12:08:09.334827604Z\",\"aggregateId\":\"6\",\"correlationId\":\"a1309db8-7c51-4486-88e2-ddb9606e71eb\",\"producerService\":\"menu-service\",\"payload\":{\"menuItemId\":6,\"restaurantId\":3,\"name\":\"Masala Chai\",\"category\":\"Beverages\",\"price\":6E+1,\"vegetarian\":true,\"available\":true}}','MenuItemCreated',NULL,'6','2026-11-20 12:08:09.518871','PUBLISHED','menu.item.created'),('1dc26aac-6c12-49d2-95f5-e9da289dc44a',1,'8ae96648-e6d7-4a7f-99c1-b96e3b500781','2026-11-20 18:59:46.359386','{\"eventId\":\"1dc26aac-6c12-49d2-95f5-e9da289dc44a\",\"eventType\":\"MenuItemCreated\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T18:59:46.359271103Z\",\"aggregateId\":\"16\",\"correlationId\":\"8ae96648-e6d7-4a7f-99c1-b96e3b500781\",\"producerService\":\"menu-service\",\"payload\":{\"menuItemId\":16,\"restaurantId\":9,\"name\":\"Masala Chai\",\"category\":\"Beverages\",\"price\":6E+1,\"vegetarian\":true,\"available\":true}}','MenuItemCreated',NULL,'16','2026-11-20 18:59:46.514600','PUBLISHED','menu.item.created'),('1edeb900-efb1-4b0f-8286-e6deb6c26315',1,'a23f79d5-f507-4da0-8be8-08d0f2e32c4b','2026-11-20 11:57:40.240100','{\"eventId\":\"1edeb900-efb1-4b0f-8286-e6deb6c26315\",\"eventType\":\"MenuItemCreated\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T11:57:40.156128474Z\",\"aggregateId\":\"1\",\"correlationId\":\"a23f79d5-f507-4da0-8be8-08d0f2e32c4b\",\"producerService\":\"menu-service\",\"payload\":{\"menuItemId\":1,\"restaurantId\":1,\"name\":\"Chicken Biryani\",\"description\":\"Dum biryani\",\"category\":\"Biryani\",\"price\":2.5E+2,\"vegetarian\":false,\"available\":true}}','MenuItemCreated',NULL,'1','2026-11-20 11:57:40.453647','PUBLISHED','menu.item.created'),('4ce8affe-8c38-469c-93d6-d136153a2771',1,'bcae2776-c007-4b9d-b10a-77c1500d938e','2026-11-20 18:24:34.728393','{\"eventId\":\"4ce8affe-8c38-469c-93d6-d136153a2771\",\"eventType\":\"MenuItemCreated\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T18:24:34.702286275Z\",\"aggregateId\":\"11\",\"correlationId\":\"bcae2776-c007-4b9d-b10a-77c1500d938e\",\"producerService\":\"menu-service\",\"payload\":{\"menuItemId\":11,\"restaurantId\":6,\"name\":\"Chicken Biryani\",\"description\":\"Dum biryani\",\"category\":\"Biryani\",\"price\":2.5E+2,\"vegetarian\":false,\"available\":true}}','MenuItemCreated',NULL,'11','2026-11-20 18:24:35.272912','PUBLISHED','menu.item.created'),('7fc7d295-2a75-47b5-8728-bec46f38a593',1,'c9acaa90-aa25-44f1-91a5-e26ea9743b79','2026-11-20 12:27:38.039736','{\"eventId\":\"7fc7d295-2a75-47b5-8728-bec46f38a593\",\"eventType\":\"MenuItemCreated\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T12:27:37.880327183Z\",\"aggregateId\":\"7\",\"correlationId\":\"c9acaa90-aa25-44f1-91a5-e26ea9743b79\",\"producerService\":\"menu-service\",\"payload\":{\"menuItemId\":7,\"restaurantId\":4,\"name\":\"Chicken Biryani\",\"description\":\"Dum biryani\",\"category\":\"Biryani\",\"price\":2.5E+2,\"vegetarian\":false,\"available\":true}}','MenuItemCreated',NULL,'7','2026-11-20 12:27:38.599422','PUBLISHED','menu.item.created'),('8e1e321b-0063-43fc-85b3-4e652ca91fb7',1,'7cf7d7e8-aef8-4bdc-8902-bd2dc6d3aae8','2026-11-20 12:08:09.274354','{\"eventId\":\"8e1e321b-0063-43fc-85b3-4e652ca91fb7\",\"eventType\":\"MenuItemCreated\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T12:08:09.274205211Z\",\"aggregateId\":\"5\",\"correlationId\":\"7cf7d7e8-aef8-4bdc-8902-bd2dc6d3aae8\",\"producerService\":\"menu-service\",\"payload\":{\"menuItemId\":5,\"restaurantId\":3,\"name\":\"Chicken Biryani\",\"description\":\"Dum biryani\",\"category\":\"Biryani\",\"price\":2.5E+2,\"vegetarian\":false,\"available\":true}}','MenuItemCreated',NULL,'5','2026-11-20 12:08:09.499601','PUBLISHED','menu.item.created'),('a2b11223-5e9d-4348-b32d-01f0c038762b',1,'6cf2bc38-23bc-45c1-8de2-81b0807e591f','2026-11-20 18:24:34.813365','{\"eventId\":\"a2b11223-5e9d-4348-b32d-01f0c038762b\",\"eventType\":\"MenuItemCreated\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T18:24:34.813133985Z\",\"aggregateId\":\"12\",\"correlationId\":\"6cf2bc38-23bc-45c1-8de2-81b0807e591f\",\"producerService\":\"menu-service\",\"payload\":{\"menuItemId\":12,\"restaurantId\":6,\"name\":\"Masala Chai\",\"category\":\"Beverages\",\"price\":6E+1,\"vegetarian\":true,\"available\":true}}','MenuItemCreated',NULL,'12','2026-11-20 18:24:35.282321','PUBLISHED','menu.item.created'),('ad6eefc4-513e-48cb-8c4d-f4a6a6ce4604',1,'1a0bd8cc-e64b-4cd8-b97c-432397c6c303','2026-11-20 12:34:55.014056','{\"eventId\":\"ad6eefc4-513e-48cb-8c4d-f4a6a6ce4604\",\"eventType\":\"MenuItemCreated\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T12:34:55.013520737Z\",\"aggregateId\":\"9\",\"correlationId\":\"1a0bd8cc-e64b-4cd8-b97c-432397c6c303\",\"producerService\":\"menu-service\",\"payload\":{\"menuItemId\":9,\"restaurantId\":5,\"name\":\"Chicken Biryani\",\"description\":\"Dum biryani\",\"category\":\"Biryani\",\"price\":2.5E+2,\"vegetarian\":false,\"available\":true}}','MenuItemCreated',NULL,'9','2026-11-20 12:34:55.255219','PUBLISHED','menu.item.created'),('b726ed81-d88c-4c4b-b146-de90d27d208f',1,'b444b3fb-eeef-47bf-b770-d5637761fbb6','2026-11-20 12:34:55.119959','{\"eventId\":\"b726ed81-d88c-4c4b-b146-de90d27d208f\",\"eventType\":\"MenuItemCreated\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T12:34:55.119595160Z\",\"aggregateId\":\"10\",\"correlationId\":\"b444b3fb-eeef-47bf-b770-d5637761fbb6\",\"producerService\":\"menu-service\",\"payload\":{\"menuItemId\":10,\"restaurantId\":5,\"name\":\"Masala Chai\",\"category\":\"Beverages\",\"price\":6E+1,\"vegetarian\":true,\"available\":true}}','MenuItemCreated',NULL,'10','2026-11-20 12:34:55.276727','PUBLISHED','menu.item.created'),('c1f2445d-cb9f-4e29-86b6-87bd2b9359e5',1,'344df269-4e87-4daa-a353-d68feeafe6e2','2026-11-20 18:54:15.219321','{\"eventId\":\"c1f2445d-cb9f-4e29-86b6-87bd2b9359e5\",\"eventType\":\"MenuItemCreated\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T18:54:15.218502564Z\",\"aggregateId\":\"14\",\"correlationId\":\"344df269-4e87-4daa-a353-d68feeafe6e2\",\"producerService\":\"menu-service\",\"payload\":{\"menuItemId\":14,\"restaurantId\":8,\"name\":\"Masala Chai\",\"category\":\"Beverages\",\"price\":6E+1,\"vegetarian\":true,\"available\":true}}','MenuItemCreated',NULL,'14','2026-11-20 18:54:15.643778','PUBLISHED','menu.item.created'),('c32f9693-653b-4d25-bdf3-cd70dcde382c',1,'74be0d90-042d-48de-b73a-1820edcf0439','2026-11-20 11:57:40.748703','{\"eventId\":\"c32f9693-653b-4d25-bdf3-cd70dcde382c\",\"eventType\":\"MenuItemCreated\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T11:57:40.747957510Z\",\"aggregateId\":\"2\",\"correlationId\":\"74be0d90-042d-48de-b73a-1820edcf0439\",\"producerService\":\"menu-service\",\"payload\":{\"menuItemId\":2,\"restaurantId\":1,\"name\":\"Masala Chai\",\"category\":\"Beverages\",\"price\":6E+1,\"vegetarian\":true,\"available\":true}}','MenuItemCreated',NULL,'2','2026-11-20 11:57:41.069153','PUBLISHED','menu.item.created'),('d6e995c6-89f4-477f-9c64-f7edd3f91974',1,'db4ea5bc-1dd8-4418-aaa9-aca180162ce3','2026-11-20 18:54:14.601254','{\"eventId\":\"d6e995c6-89f4-477f-9c64-f7edd3f91974\",\"eventType\":\"MenuItemCreated\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T18:54:14.449074784Z\",\"aggregateId\":\"13\",\"correlationId\":\"db4ea5bc-1dd8-4418-aaa9-aca180162ce3\",\"producerService\":\"menu-service\",\"payload\":{\"menuItemId\":13,\"restaurantId\":8,\"name\":\"Chicken Biryani\",\"description\":\"Dum biryani\",\"category\":\"Biryani\",\"price\":2.5E+2,\"vegetarian\":false,\"available\":true}}','MenuItemCreated',NULL,'13','2026-11-20 18:54:14.938485','PUBLISHED','menu.item.created'),('e46daf99-48f5-4f7e-a993-a7ee89f12e0f',1,'47273321-2a28-4237-ac38-593529770003','2026-11-20 12:27:38.420614','{\"eventId\":\"e46daf99-48f5-4f7e-a993-a7ee89f12e0f\",\"eventType\":\"MenuItemCreated\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T12:27:38.419668678Z\",\"aggregateId\":\"8\",\"correlationId\":\"47273321-2a28-4237-ac38-593529770003\",\"producerService\":\"menu-service\",\"payload\":{\"menuItemId\":8,\"restaurantId\":4,\"name\":\"Masala Chai\",\"category\":\"Beverages\",\"price\":6E+1,\"vegetarian\":true,\"available\":true}}','MenuItemCreated',NULL,'8','2026-11-20 12:27:38.630212','PUBLISHED','menu.item.created'),('e4a2ee75-3e2c-4f2f-8e09-5f60643dcd9e',1,'acdf0011-babe-48fd-9433-6fa823f40841','2026-11-20 12:05:58.166849','{\"eventId\":\"e4a2ee75-3e2c-4f2f-8e09-5f60643dcd9e\",\"eventType\":\"MenuItemCreated\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T12:05:58.166232624Z\",\"aggregateId\":\"4\",\"correlationId\":\"acdf0011-babe-48fd-9433-6fa823f40841\",\"producerService\":\"menu-service\",\"payload\":{\"menuItemId\":4,\"restaurantId\":2,\"name\":\"Masala Chai\",\"category\":\"Beverages\",\"price\":6E+1,\"vegetarian\":true,\"available\":true}}','MenuItemCreated',NULL,'4','2026-11-20 12:05:58.525543','PUBLISHED','menu.item.created');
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
) ENGINE=InnoDB AUTO_INCREMENT=45 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `processed_events`
--

LOCK TABLES `processed_events` WRITE;
/*!40000 ALTER TABLE `processed_events` DISABLE KEYS */;
INSERT INTO `processed_events` VALUES (1,'menu-service-group','baecd2b4-a6c9-4a7c-b682-31035edeb2ab','2026-11-20 12:06:06.211842','order.confirmed'),(2,'menu-service-group','c96e9793-fbf1-47fd-9615-7214fe9af35d','2026-11-20 12:08:14.043607','order.confirmed'),(3,'menu-service-group','c830694a-c49a-488c-b81f-ec3c8a672fbe','2026-11-20 12:08:25.872545','order.confirmed'),(4,'menu-service-group','c91785f9-8df2-4269-960f-958c830881c6','2026-11-20 12:08:30.515320','order.confirmed'),(5,'menu-service-group','13d7e9bd-7369-4ce2-876f-9d51aa174312','2026-11-20 12:08:35.719087','order.confirmed'),(6,'menu-service-group','72676e7d-1d9b-497e-87ad-127b1e2361ba','2026-11-20 12:08:44.944067','order.confirmed'),(7,'menu-service-group','4c6a3e27-eadb-4f11-a684-ff50d5bf44aa','2026-11-20 12:08:46.579610','order.confirmed'),(8,'menu-service-group','ec8b270d-6553-4ffb-9558-ebb7de3c2b8f','2026-11-20 12:08:48.103924','order.confirmed'),(9,'menu-service-group','d83f512e-1b6f-434f-8237-5b8da30497bc','2026-11-20 12:28:35.197201','order.confirmed'),(10,'menu-service-group','f3efc16c-495d-45cf-a6a8-d01bacd5111f','2026-11-20 12:29:27.766804','order.confirmed'),(11,'menu-service-group','e19d87b7-6095-400a-9378-37c0004319f2','2026-11-20 12:29:36.702342','order.confirmed'),(12,'menu-service-group','28df6863-4cb5-4588-a619-7544db9515c2','2026-11-20 12:29:45.726257','order.confirmed'),(13,'menu-service-group','daa9f73c-f3b5-42fc-9962-177f6cc099e1','2026-11-20 12:29:56.533864','order.confirmed'),(14,'menu-service-group','24d3337f-4658-4b68-b75a-0f94c3302d4f','2026-11-20 12:30:02.536895','order.confirmed'),(15,'menu-service-group','8254ce66-7ec2-4e5d-be6f-25cf52ca2926','2026-11-20 12:30:03.793322','order.confirmed'),(16,'menu-service-group','ea165b8d-9c28-4b3f-8e1d-35ae58e94c9a','2026-11-20 12:35:02.279854','order.confirmed'),(17,'menu-service-group','e50c4e94-561b-47a8-8a74-b40698980760','2026-11-20 12:35:26.515160','order.confirmed'),(18,'menu-service-group','407eea8c-da9f-4153-80b6-4b80127cc776','2026-11-20 12:35:33.100267','order.confirmed'),(19,'menu-service-group','64bcc78b-3389-44d9-b1c9-1d16d706b778','2026-11-20 12:35:40.406111','order.confirmed'),(20,'menu-service-group','13851583-bef6-4c69-9096-6c0c3bdacb8f','2026-11-20 12:35:50.417866','order.confirmed'),(21,'menu-service-group','5a8061c7-8db5-4553-b415-cd5ec25c98c2','2026-11-20 12:35:55.385754','order.confirmed'),(22,'menu-service-group','e0a4b6a2-e4ad-4924-94aa-16b1440503ff','2026-11-20 12:35:55.664429','order.confirmed'),(23,'menu-service-group','fe832ea3-d15f-4780-bd5c-b53039234894','2026-11-20 18:24:43.224302','order.confirmed'),(24,'menu-service-group','62ca2521-40a2-4cee-b46f-749a642c13c7','2026-11-20 18:24:55.483207','order.confirmed'),(25,'menu-service-group','ff916d02-13f5-48ca-b631-3eb453f785f5','2026-11-20 18:25:01.089172','order.confirmed'),(26,'menu-service-group','97b3f43c-8931-4efe-a380-a2ec4ea47b41','2026-11-20 18:25:07.721352','order.confirmed'),(27,'menu-service-group','885870ed-35cf-43a1-86cb-ddee03f15ebd','2026-11-20 18:25:16.383032','order.confirmed'),(28,'menu-service-group','4a0cba22-fdd7-45dc-9c22-1c2b33f96c00','2026-11-20 18:25:18.579566','order.confirmed'),(29,'menu-service-group','c3b1f74e-699d-4126-9c98-9caf13806ae2','2026-11-20 18:25:19.594267','order.confirmed'),(30,'menu-service-group','cf05197d-edb6-45c9-bd3d-c28a7b9eb420','2026-11-20 18:55:00.227599','order.confirmed'),(31,'menu-service-group','b8d21d0f-900b-40d9-869e-62a175a89edf','2026-11-20 18:58:46.447408','order.confirmed'),(32,'menu-service-group','3ed34309-3779-453d-bed4-dceb3b20f5e9','2026-11-20 18:58:53.525783','order.confirmed'),(33,'menu-service-group','3f11d186-df3f-4c03-bd5f-c0c75e505c95','2026-11-20 18:58:58.226877','order.confirmed'),(34,'menu-service-group','af86f229-4f32-4a68-a4da-32e462c354b4','2026-11-20 18:59:07.859883','order.confirmed'),(35,'menu-service-group','3434925f-5bf9-4cd5-8ec3-696c3f31f7db','2026-11-20 18:59:09.461707','order.confirmed'),(36,'menu-service-group','7b76dba7-26a0-4b9d-9760-7f54cc59a2c5','2026-11-20 18:59:10.488974','order.confirmed'),(37,'menu-service-group','3cd4c6fe-1dbe-4258-8554-2ae7ff590aca','2026-11-20 18:59:48.806750','order.confirmed'),(38,'menu-service-group','fdda446c-032c-4fc5-9474-0fffacbb8501','2026-11-20 19:00:00.496566','order.confirmed'),(39,'menu-service-group','881b3bc8-e7c3-48ce-a127-657ae393abd5','2026-11-20 19:00:04.094614','order.confirmed'),(40,'menu-service-group','4cbf2668-6c02-4424-ace0-bf403d132673','2026-11-20 19:00:10.153430','order.confirmed'),(41,'menu-service-group','a5d7d401-32b2-4c3e-b72d-d00e3b13db3c','2026-11-20 19:00:18.746362','order.confirmed'),(42,'menu-service-group','adf670d6-7be3-4b92-906e-2a051207b623','2026-11-20 19:00:21.347791','order.confirmed'),(43,'menu-service-group','a852d55d-08e4-4c1f-8604-6df551752cc5','2026-11-20 19:00:21.378392','order.confirmed'),(44,'menu-service-group','e4958091-6f83-4ab6-a6fa-046a8633de8b','2026-11-20 19:00:48.152947','order.confirmed');
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'food_menu_db'
--

--
-- Dumping routines for database 'food_menu_db'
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
