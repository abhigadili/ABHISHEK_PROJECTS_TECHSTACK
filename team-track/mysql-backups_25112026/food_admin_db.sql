-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: food_admin_db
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
-- Current Database: `food_admin_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `food_admin_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `food_admin_db`;

--
-- Table structure for table `activity_feed`
--

DROP TABLE IF EXISTS `activity_feed`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `activity_feed` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `actor` varchar(100) DEFAULT NULL,
  `category` varchar(40) NOT NULL,
  `message` varchar(300) NOT NULL,
  `occurred_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_activity_time` (`occurred_at`)
) ENGINE=InnoDB AUTO_INCREMENT=125 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `activity_feed`
--

LOCK TABLES `activity_feed` WRITE;
/*!40000 ALTER TABLE `activity_feed` DISABLE KEYS */;
INSERT INTO `activity_feed` VALUES (1,'system','RESTAURANT','Restaurant \'Spice Route 5175813\' (Bengaluru) awaits approval','2026-11-20 11:57:22.135419'),(2,'system','RESTAURANT','Restaurant \'Spice Route 5175813\': RestaurantApproved','2026-11-20 11:57:23.101162'),(3,'system','RESTAURANT','Restaurant \'Spice Route 5176331\' (Bengaluru) awaits approval','2026-11-20 12:05:47.161925'),(4,'system','RESTAURANT','Restaurant \'Spice Route 5176331\': RestaurantApproved','2026-11-20 12:05:48.884947'),(5,'system','ORDER','Order FD20261120-DWC5QZ confirmed (408)','2026-11-20 12:06:06.167042'),(6,'system','DELIVERY','Order 1 delivered by partner 13','2026-11-20 12:06:09.372535'),(7,'system','PAYMENT','Payment failed for order 2: Card declined by sandbox provider (insufficient funds)','2026-11-20 12:06:15.706151'),(8,'system','RESTAURANT','Restaurant \'Spice Route 5176456\' (Bengaluru) awaits approval','2026-11-20 12:07:38.738128'),(9,'system','RESTAURANT','Restaurant \'Spice Route 5176456\': RestaurantApproved','2026-11-20 12:07:38.745151'),(10,'system','ORDER','Order FD20261120-VWWK6D confirmed (408)','2026-11-20 12:08:14.062083'),(11,'system','DELIVERY','Order 3 delivered by partner 17','2026-11-20 12:08:17.063083'),(12,'system','PAYMENT','Payment failed for order 4: Card declined by sandbox provider (insufficient funds)','2026-11-20 12:08:20.854796'),(13,'system','ORDER','Order FD20261120-5JBQQS confirmed (156)','2026-11-20 12:08:25.863413'),(14,'system','REFUND','Refund COMPLETED for order 6 (156)','2026-11-20 12:08:27.490105'),(15,'system','ORDER','Order FD20261120-7B8LHN confirmed (156)','2026-11-20 12:08:30.518017'),(16,'system','REFUND','Refund COMPLETED for order 7 (156)','2026-11-20 12:08:33.531881'),(17,'system','ORDER','Order FD20261120-4K43TN confirmed (156)','2026-11-20 12:08:35.738753'),(18,'system','REFUND','Refund FAILED for order 8 (156)','2026-11-20 12:08:39.697778'),(19,'system','REFUND','Refund COMPLETED for order 8 (156)','2026-11-20 12:08:42.692465'),(20,'system','ORDER','Order FD20261120-RNEV29 confirmed (156)','2026-11-20 12:08:44.937603'),(21,'system','ORDER','Order FD20261120-9ZS76V confirmed (292.5)','2026-11-20 12:08:46.555712'),(22,'system','INVENTORY','Low stock \'Basmati rice\' at restaurant 3','2026-11-20 12:08:46.822231'),(23,'system','ORDER','Order FD20261120-TYQ96W confirmed (292.5)','2026-11-20 12:08:48.110472'),(24,'system','REFUND','Refund COMPLETED for order 9 (156)','2026-11-20 12:08:48.777404'),(25,'system','REFUND','Refund COMPLETED for order 11 (292.5)','2026-11-20 12:08:51.796947'),(26,'system','REFUND','Refund COMPLETED for order 10 (292.5)','2026-11-20 12:09:00.852680'),(27,'system','RESTAURANT','Restaurant \'Spice Route 5177612\' (Bengaluru) awaits approval','2026-11-20 12:27:00.159433'),(28,'system','RESTAURANT','Restaurant \'Spice Route 5177612\': RestaurantApproved','2026-11-20 12:27:00.593486'),(29,'system','ORDER','Order FD20261120-EE6ZD4 confirmed (408)','2026-11-20 12:28:34.907165'),(30,'system','DELIVERY','Order 12 delivered by partner 25','2026-11-20 12:28:52.304566'),(31,'system','PAYMENT','Payment failed for order 13: Card declined by sandbox provider (insufficient funds)','2026-11-20 12:29:12.552743'),(32,'system','ORDER','Order FD20261120-5ME6N2 confirmed (156)','2026-11-20 12:29:27.713637'),(33,'system','REFUND','Refund COMPLETED for order 15 (156)','2026-11-20 12:29:31.489113'),(34,'system','ORDER','Order FD20261120-VQVETN confirmed (156)','2026-11-20 12:29:36.840258'),(35,'system','REFUND','Refund COMPLETED for order 16 (156)','2026-11-20 12:29:40.314123'),(36,'system','ORDER','Order FD20261120-8S6D8J confirmed (156)','2026-11-20 12:29:45.915281'),(37,'system','REFUND','Refund FAILED for order 17 (156)','2026-11-20 12:29:49.505877'),(38,'system','REFUND','Refund COMPLETED for order 17 (156)','2026-11-20 12:29:52.625641'),(39,'system','ORDER','Order FD20261120-UBES76 confirmed (156)','2026-11-20 12:29:56.738125'),(40,'system','REFUND','Refund COMPLETED for order 18 (156)','2026-11-20 12:29:58.580838'),(41,'system','ORDER','Order FD20261120-SY3D58 confirmed (292.5)','2026-11-20 12:30:02.715147'),(42,'system','INVENTORY','Low stock \'Basmati rice\' at restaurant 4','2026-11-20 12:30:03.426381'),(43,'system','ORDER','Order FD20261120-QSAX5T confirmed (292.5)','2026-11-20 12:30:03.841762'),(44,'system','REFUND','Refund COMPLETED for order 20 (292.5)','2026-11-20 12:30:07.842664'),(45,'system','REFUND','Refund COMPLETED for order 19 (292.5)','2026-11-20 12:30:17.296691'),(46,'system','RESTAURANT','Restaurant \'Spice Route 5178080\' (Bengaluru) awaits approval','2026-11-20 12:34:52.194362'),(47,'system','RESTAURANT','Restaurant \'Spice Route 5178080\': RestaurantApproved','2026-11-20 12:34:52.818534'),(48,'system','ORDER','Order FD20261120-A6YLCN confirmed (408)','2026-11-20 12:35:02.345506'),(49,'system','DELIVERY','Order 21 delivered by partner 29','2026-11-20 12:35:08.850444'),(50,'system','PAYMENT','Payment failed for order 22: Card declined by sandbox provider (insufficient funds)','2026-11-20 12:35:16.327868'),(51,'system','ORDER','Order FD20261120-6BA4XQ confirmed (156)','2026-11-20 12:35:26.492693'),(52,'system','REFUND','Refund COMPLETED for order 24 (156)','2026-11-20 12:35:28.095336'),(53,'system','ORDER','Order FD20261120-LDRQCU confirmed (156)','2026-11-20 12:35:33.116970'),(54,'system','REFUND','Refund COMPLETED for order 25 (156)','2026-11-20 12:35:37.348057'),(55,'system','ORDER','Order FD20261120-L2CLX6 confirmed (156)','2026-11-20 12:35:40.425219'),(56,'system','REFUND','Refund FAILED for order 26 (156)','2026-11-20 12:35:43.281510'),(57,'system','REFUND','Refund COMPLETED for order 26 (156)','2026-11-20 12:35:46.302165'),(58,'system','ORDER','Order FD20261120-2EAFR9 confirmed (156)','2026-11-20 12:35:50.460812'),(59,'system','REFUND','Refund COMPLETED for order 27 (156)','2026-11-20 12:35:52.663052'),(60,'system','ORDER','Order FD20261120-8RZNQP confirmed (292.5)','2026-11-20 12:35:55.461563'),(61,'system','ORDER','Order FD20261120-MU6XFU confirmed (292.5)','2026-11-20 12:35:55.655166'),(62,'system','INVENTORY','Low stock \'Basmati rice\' at restaurant 5','2026-11-20 12:35:56.224664'),(63,'system','REFUND','Refund COMPLETED for order 29 (292.5)','2026-11-20 12:35:58.489752'),(64,'system','REFUND','Refund COMPLETED for order 28 (292.5)','2026-11-20 12:36:07.368062'),(65,'system','RESTAURANT','Restaurant \'Spice Route 5199054\' (Bengaluru) awaits approval','2026-11-20 18:24:22.495733'),(66,'system','RESTAURANT','Restaurant \'Spice Route 5199054\': RestaurantApproved','2026-11-20 18:24:22.498428'),(67,'system','ORDER','Order FD20261120-EHLX6Y confirmed (408)','2026-11-20 18:24:43.267297'),(68,'system','DELIVERY','Order 30 delivered by partner 35','2026-11-20 18:24:46.344464'),(69,'system','PAYMENT','Payment failed for order 31: Card declined by sandbox provider (insufficient funds)','2026-11-20 18:24:50.815459'),(70,'system','ORDER','Order FD20261120-AAAZ2S confirmed (156)','2026-11-20 18:24:55.504634'),(71,'system','REFUND','Refund COMPLETED for order 33 (156)','2026-11-20 18:24:58.920183'),(72,'system','ORDER','Order FD20261120-ESX4ZB confirmed (156)','2026-11-20 18:25:01.117227'),(73,'system','REFUND','Refund COMPLETED for order 34 (156)','2026-11-20 18:25:04.965809'),(74,'system','ORDER','Order FD20261120-LSRBNY confirmed (156)','2026-11-20 18:25:07.736211'),(75,'system','REFUND','Refund FAILED for order 35 (156)','2026-11-20 18:25:11.026044'),(76,'system','REFUND','Refund COMPLETED for order 35 (156)','2026-11-20 18:25:14.048263'),(77,'system','ORDER','Order FD20261120-6SG9BX confirmed (156)','2026-11-20 18:25:16.384020'),(78,'system','ORDER','Order FD20261120-YXAX42 confirmed (292.5)','2026-11-20 18:25:18.581888'),(79,'system','INVENTORY','Low stock \'Basmati rice\' at restaurant 6','2026-11-20 18:25:18.788303'),(80,'system','ORDER','Order FD20261120-HXNN39 confirmed (292.5)','2026-11-20 18:25:19.603416'),(81,'system','REFUND','Refund COMPLETED for order 36 (156)','2026-11-20 18:25:20.193673'),(82,'system','REFUND','Refund COMPLETED for order 38 (292.5)','2026-11-20 18:25:22.699625'),(83,'system','REFUND','Refund COMPLETED for order 37 (292.5)','2026-11-20 18:25:31.764063'),(84,'system','RESTAURANT','Restaurant \'UI Bistro 9141928\' (Bengaluru) awaits approval','2026-11-20 18:33:17.944799'),(85,'system','RESTAURANT','Restaurant \'Spice Route 5200811\' (Bengaluru) awaits approval','2026-11-20 18:53:59.083088'),(86,'system','RESTAURANT','Restaurant \'Spice Route 5200811\': RestaurantApproved','2026-11-20 18:53:59.093773'),(87,'system','ORDER','Order FD20261121-7GAHC4 confirmed (408)','2026-11-20 18:54:59.761627'),(88,'system','PAYMENT','Payment failed for order 40: Card declined by sandbox provider (insufficient funds)','2026-11-20 18:58:40.302895'),(89,'system','ORDER','Order FD20261121-A3ZV9V confirmed (156)','2026-11-20 18:58:46.666824'),(90,'system','REFUND','Refund COMPLETED for order 42 (156)','2026-11-20 18:58:49.673799'),(91,'system','ORDER','Order FD20261121-75FE6Y confirmed (156)','2026-11-20 18:58:53.518424'),(92,'system','REFUND','Refund COMPLETED for order 43 (156)','2026-11-20 18:58:55.860584'),(93,'system','ORDER','Order FD20261121-TUHCJH confirmed (156)','2026-11-20 18:58:58.249779'),(94,'system','REFUND','Refund FAILED for order 44 (156)','2026-11-20 18:59:01.890446'),(95,'system','REFUND','Refund COMPLETED for order 44 (156)','2026-11-20 18:59:04.905654'),(96,'system','ORDER','Order FD20261121-456AUU confirmed (156)','2026-11-20 18:59:07.873678'),(97,'system','ORDER','Order FD20261121-QVPF69 confirmed (292.5)','2026-11-20 18:59:09.458671'),(98,'system','INVENTORY','Low stock \'Basmati rice\' at restaurant 8','2026-11-20 18:59:09.868908'),(99,'system','ORDER','Order FD20261121-8PU3RC confirmed (292.5)','2026-11-20 18:59:10.502909'),(100,'system','REFUND','Refund COMPLETED for order 45 (156)','2026-11-20 18:59:10.510939'),(101,'system','REFUND','Refund COMPLETED for order 47 (292.5)','2026-11-20 18:59:13.534361'),(102,'system','REFUND','Refund COMPLETED for order 46 (292.5)','2026-11-20 18:59:22.595403'),(103,'system','RESTAURANT','Restaurant \'Spice Route 5201182\' (Bengaluru) awaits approval','2026-11-20 18:59:45.486631'),(104,'system','RESTAURANT','Restaurant \'Spice Route 5201182\': RestaurantApproved','2026-11-20 18:59:45.488161'),(105,'system','ORDER','Order FD20261121-WCFZFT confirmed (408)','2026-11-20 18:59:48.802477'),(106,'system','DELIVERY','Order 48 delivered by partner 49','2026-11-20 18:59:51.962132'),(107,'system','PAYMENT','Payment failed for order 49: Card declined by sandbox provider (insufficient funds)','2026-11-20 18:59:55.752427'),(108,'system','ORDER','Order FD20261121-DZ4UXC confirmed (156)','2026-11-20 19:00:00.497653'),(109,'system','REFUND','Refund COMPLETED for order 51 (156)','2026-11-20 19:00:01.803891'),(110,'system','ORDER','Order FD20261121-5GEQQG confirmed (156)','2026-11-20 19:00:04.082989'),(111,'system','REFUND','Refund COMPLETED for order 52 (156)','2026-11-20 19:00:07.847040'),(112,'system','ORDER','Order FD20261121-XYBPPE confirmed (156)','2026-11-20 19:00:10.161454'),(113,'system','REFUND','Refund FAILED for order 53 (156)','2026-11-20 19:00:13.896689'),(114,'system','REFUND','Refund COMPLETED for order 53 (156)','2026-11-20 19:00:16.917236'),(115,'system','ORDER','Order FD20261121-VWHAXW confirmed (156)','2026-11-20 19:00:18.762615'),(116,'system','ORDER','Order FD20261121-GA3JTY confirmed (292.5)','2026-11-20 19:00:21.357323'),(117,'system','ORDER','Order FD20261121-9XC8BG confirmed (292.5)','2026-11-20 19:00:21.395590'),(118,'system','INVENTORY','Low stock \'Basmati rice\' at restaurant 9','2026-11-20 19:00:21.752798'),(119,'system','REFUND','Refund COMPLETED for order 54 (156)','2026-11-20 19:00:23.012629'),(120,'system','REFUND','Refund COMPLETED for order 56 (292.5)','2026-11-20 19:00:23.030940'),(121,'system','REFUND','Refund COMPLETED for order 55 (292.5)','2026-11-20 19:00:32.054812'),(122,'system','ORDER','Order FD20261121-NBY5WH confirmed (292.5)','2026-11-20 19:00:48.156584'),(123,'system','INVENTORY','Low stock \'Basmati rice\' at restaurant 2','2026-11-20 19:00:48.403256'),(124,'system','RESTAURANT','Restaurant \'UI Bistro 1242393\' (Bengaluru) awaits approval','2026-11-20 19:01:00.816547');
/*!40000 ALTER TABLE `activity_feed` ENABLE KEYS */;
UNLOCK TABLES;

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
INSERT INTO `flyway_schema_history` VALUES (1,'1','init','SQL','V1__init.sql',-201669402,'abhig','2026-11-20 11:52:14',121,1);
/*!40000 ALTER TABLE `flyway_schema_history` ENABLE KEYS */;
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
) ENGINE=InnoDB AUTO_INCREMENT=125 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `processed_events`
--

LOCK TABLES `processed_events` WRITE;
/*!40000 ALTER TABLE `processed_events` DISABLE KEYS */;
INSERT INTO `processed_events` VALUES (1,'admin-service-group','345decf1-4b05-4634-b20f-d0937d5dca72','2026-11-20 11:57:22.022357','restaurant.registered'),(2,'admin-service-group','fb9aec19-8fe8-4424-bd84-cd1b1b6acc17','2026-11-20 11:57:23.082212','restaurant.approved'),(3,'admin-service-group','45ae267d-becc-49b4-83af-807a6e65c100','2026-11-20 12:05:47.025566','restaurant.registered'),(4,'admin-service-group','88ae3437-c37c-42c3-b54b-b6de9bc2967e','2026-11-20 12:05:48.817849','restaurant.approved'),(5,'admin-service-group','baecd2b4-a6c9-4a7c-b682-31035edeb2ab','2026-11-20 12:06:06.159132','order.confirmed'),(6,'admin-service-group','fd6570fd-0d16-4f67-8833-50d1e42d6973','2026-11-20 12:06:09.361711','delivery.completed'),(7,'admin-service-group','88cac32d-0e3a-4862-a215-d26de6c82bf1','2026-11-20 12:06:15.701720','payment.failed'),(8,'admin-service-group','c44e8364-1c4b-4e06-b938-275f227db173','2026-11-20 12:07:38.735668','restaurant.registered'),(9,'admin-service-group','9b04be56-172a-46dc-9f3c-c4adf57f5a55','2026-11-20 12:07:38.741943','restaurant.approved'),(10,'admin-service-group','c96e9793-fbf1-47fd-9615-7214fe9af35d','2026-11-20 12:08:14.045344','order.confirmed'),(11,'admin-service-group','cb9fa688-46d0-4105-8628-bee2ff398a80','2026-11-20 12:08:17.061275','delivery.completed'),(12,'admin-service-group','989ed924-1f58-4233-a65e-149722bd02cd','2026-11-20 12:08:20.852766','payment.failed'),(13,'admin-service-group','c830694a-c49a-488c-b81f-ec3c8a672fbe','2026-11-20 12:08:25.858278','order.confirmed'),(14,'admin-service-group','4e5932bd-2e55-4889-9fde-36e7d3731c3a','2026-11-20 12:08:27.466442','refund.completed'),(15,'admin-service-group','c91785f9-8df2-4269-960f-958c830881c6','2026-11-20 12:08:30.505142','order.confirmed'),(16,'admin-service-group','230c2e4f-f173-4690-bc29-6115656f3c5d','2026-11-20 12:08:33.529441','refund.completed'),(17,'admin-service-group','13d7e9bd-7369-4ce2-876f-9d51aa174312','2026-11-20 12:08:35.734045','order.confirmed'),(18,'admin-service-group','eef8b283-de88-45fe-ba4e-18c469348d60','2026-11-20 12:08:39.654018','refund.completed'),(19,'admin-service-group','70d57652-3aa4-4137-b181-6bd985d23e35','2026-11-20 12:08:42.687478','refund.completed'),(20,'admin-service-group','72676e7d-1d9b-497e-87ad-127b1e2361ba','2026-11-20 12:08:44.926657','order.confirmed'),(21,'admin-service-group','4c6a3e27-eadb-4f11-a684-ff50d5bf44aa','2026-11-20 12:08:46.539804','order.confirmed'),(22,'admin-service-group','1ac06779-4cd3-4e00-b74c-64213a94e93d','2026-11-20 12:08:46.818663','inventory.low-stock'),(23,'admin-service-group','ec8b270d-6553-4ffb-9558-ebb7de3c2b8f','2026-11-20 12:08:48.101272','order.confirmed'),(24,'admin-service-group','ddeaf507-00de-4c7b-be4b-d2f8a4371663','2026-11-20 12:08:48.773081','refund.completed'),(25,'admin-service-group','ebd86e17-b7f6-412f-9672-8232cc691972','2026-11-20 12:08:51.794449','refund.completed'),(26,'admin-service-group','8d757d0b-634a-4db3-b3aa-a5c2ae652f03','2026-11-20 12:09:00.849701','refund.completed'),(27,'admin-service-group','494a1e10-9f38-427b-a29c-3f78ad4cc045','2026-11-20 12:27:00.094969','restaurant.registered'),(28,'admin-service-group','ebb858ff-e1b1-40a7-ab97-112d9a56c893','2026-11-20 12:27:00.589949','restaurant.approved'),(29,'admin-service-group','d83f512e-1b6f-434f-8237-5b8da30497bc','2026-11-20 12:28:34.875867','order.confirmed'),(30,'admin-service-group','c71201d0-457e-488d-8106-11c70d96dfc6','2026-11-20 12:28:52.259872','delivery.completed'),(31,'admin-service-group','50b5e930-2186-4188-9a79-8c20255a51b0','2026-11-20 12:29:12.516953','payment.failed'),(32,'admin-service-group','f3efc16c-495d-45cf-a6a8-d01bacd5111f','2026-11-20 12:29:27.617517','order.confirmed'),(33,'admin-service-group','3eb0c61f-6965-4413-8df3-c520ee04e353','2026-11-20 12:29:31.337694','refund.completed'),(34,'admin-service-group','e19d87b7-6095-400a-9378-37c0004319f2','2026-11-20 12:29:36.748544','order.confirmed'),(35,'admin-service-group','12c308e1-7797-4738-9744-5cb12926a50c','2026-11-20 12:29:40.292100','refund.completed'),(36,'admin-service-group','28df6863-4cb5-4588-a619-7544db9515c2','2026-11-20 12:29:45.804297','order.confirmed'),(37,'admin-service-group','e829ac8c-2a33-448d-bd7f-18b73c63a039','2026-11-20 12:29:49.484576','refund.completed'),(38,'admin-service-group','2fffb1bc-de0c-43fd-8610-e101660067b2','2026-11-20 12:29:52.618143','refund.completed'),(39,'admin-service-group','daa9f73c-f3b5-42fc-9962-177f6cc099e1','2026-11-20 12:29:56.699716','order.confirmed'),(40,'admin-service-group','189fcda5-3491-41a0-a253-4494d2b51c2f','2026-11-20 12:29:58.569674','refund.completed'),(41,'admin-service-group','24d3337f-4658-4b68-b75a-0f94c3302d4f','2026-11-20 12:30:02.614376','order.confirmed'),(42,'admin-service-group','7c819c82-130d-407a-9688-84e708d68742','2026-11-20 12:30:03.338731','inventory.low-stock'),(43,'admin-service-group','8254ce66-7ec2-4e5d-be6f-25cf52ca2926','2026-11-20 12:30:03.778641','order.confirmed'),(44,'admin-service-group','73c47e10-7c9d-43d1-a0a0-2f8bd1e74c4b','2026-11-20 12:30:07.821497','refund.completed'),(45,'admin-service-group','9156491f-7452-4240-b224-d08fe13690c7','2026-11-20 12:30:17.275160','refund.completed'),(46,'admin-service-group','3e5ab3ca-aefc-4e31-8a37-ee3ad4049909','2026-11-20 12:34:52.186652','restaurant.registered'),(47,'admin-service-group','25fbacbe-c076-4d9b-8524-85a626329108','2026-11-20 12:34:52.775043','restaurant.approved'),(48,'admin-service-group','ea165b8d-9c28-4b3f-8e1d-35ae58e94c9a','2026-11-20 12:35:02.303306','order.confirmed'),(49,'admin-service-group','2cc7f5c3-4302-4d14-8e6c-af9aabfe0354','2026-11-20 12:35:08.833560','delivery.completed'),(50,'admin-service-group','a9d89a68-f9e3-4c57-82f2-4c0dfab6bca6','2026-11-20 12:35:16.297864','payment.failed'),(51,'admin-service-group','e50c4e94-561b-47a8-8a74-b40698980760','2026-11-20 12:35:26.473379','order.confirmed'),(52,'admin-service-group','aa0889f3-a65a-4ba0-b329-13adca9131d3','2026-11-20 12:35:28.078727','refund.completed'),(53,'admin-service-group','407eea8c-da9f-4153-80b6-4b80127cc776','2026-11-20 12:35:33.108442','order.confirmed'),(54,'admin-service-group','5dc92b2b-f740-46a6-865c-83f079e1b6f8','2026-11-20 12:35:37.343929','refund.completed'),(55,'admin-service-group','64bcc78b-3389-44d9-b1c9-1d16d706b778','2026-11-20 12:35:40.411412','order.confirmed'),(56,'admin-service-group','82e79d59-dbd7-4272-bd9c-349af9b41c46','2026-11-20 12:35:43.274041','refund.completed'),(57,'admin-service-group','59751c42-0f5f-4895-958b-465491d651ac','2026-11-20 12:35:46.285890','refund.completed'),(58,'admin-service-group','13851583-bef6-4c69-9096-6c0c3bdacb8f','2026-11-20 12:35:50.442201','order.confirmed'),(59,'admin-service-group','ef67da7c-8112-4cdc-a20a-5e48b575309b','2026-11-20 12:35:52.641208','refund.completed'),(60,'admin-service-group','5a8061c7-8db5-4553-b415-cd5ec25c98c2','2026-11-20 12:35:55.406902','order.confirmed'),(61,'admin-service-group','e0a4b6a2-e4ad-4924-94aa-16b1440503ff','2026-11-20 12:35:55.641728','order.confirmed'),(62,'admin-service-group','f413d3c7-f7cf-48a6-8075-183b4247caed','2026-11-20 12:35:56.207757','inventory.low-stock'),(63,'admin-service-group','63971f34-7bfb-4386-835f-7c09b08356af','2026-11-20 12:35:58.484492','refund.completed'),(64,'admin-service-group','b1141095-afe4-4d3c-b8c9-9fdf34c52c7f','2026-11-20 12:36:07.359921','refund.completed'),(65,'admin-service-group','5bb739bd-8a04-4346-8aba-96c361a20f06','2026-11-20 18:24:22.391303','restaurant.approved'),(66,'admin-service-group','5c6398a3-0c5a-48c3-9bbf-8c9dd91c5ce0','2026-11-20 18:24:22.383959','restaurant.registered'),(67,'admin-service-group','fe832ea3-d15f-4780-bd5c-b53039234894','2026-11-20 18:24:43.253647','order.confirmed'),(68,'admin-service-group','46934f91-9362-449a-84b2-a64f6d09a41c','2026-11-20 18:24:46.341928','delivery.completed'),(69,'admin-service-group','1325b68c-d8df-4799-a959-1e1fe940341e','2026-11-20 18:24:50.811657','payment.failed'),(70,'admin-service-group','62ca2521-40a2-4cee-b46f-749a642c13c7','2026-11-20 18:24:55.480711','order.confirmed'),(71,'admin-service-group','0f8c7b9c-e033-429f-817e-a3e27940b47e','2026-11-20 18:24:58.915417','refund.completed'),(72,'admin-service-group','ff916d02-13f5-48ca-b631-3eb453f785f5','2026-11-20 18:25:01.093104','order.confirmed'),(73,'admin-service-group','4dabefb1-f9b2-4422-8a1c-06da3cb4906d','2026-11-20 18:25:04.962419','refund.completed'),(74,'admin-service-group','97b3f43c-8931-4efe-a380-a2ec4ea47b41','2026-11-20 18:25:07.721395','order.confirmed'),(75,'admin-service-group','2f04e985-af44-4e2a-bdbc-255817e0421b','2026-11-20 18:25:11.023221','refund.completed'),(76,'admin-service-group','34d66773-de0e-4753-9ca1-04138614c177','2026-11-20 18:25:14.045621','refund.completed'),(77,'admin-service-group','885870ed-35cf-43a1-86cb-ddee03f15ebd','2026-11-20 18:25:16.369902','order.confirmed'),(78,'admin-service-group','4a0cba22-fdd7-45dc-9c22-1c2b33f96c00','2026-11-20 18:25:18.571119','order.confirmed'),(79,'admin-service-group','7754a3ab-f6ac-4430-b8f3-c05dad6224bd','2026-11-20 18:25:18.784638','inventory.low-stock'),(80,'admin-service-group','c3b1f74e-699d-4126-9c98-9caf13806ae2','2026-11-20 18:25:19.595712','order.confirmed'),(81,'admin-service-group','73ad1707-7fff-4fd3-8c3c-28190a5c4ddc','2026-11-20 18:25:20.184416','refund.completed'),(82,'admin-service-group','ea146136-f2fa-457b-9e1a-08fa0d889ade','2026-11-20 18:25:22.697249','refund.completed'),(83,'admin-service-group','a2616bf9-fe35-428c-b2b7-fbb81e91507f','2026-11-20 18:25:31.760297','refund.completed'),(84,'admin-service-group','4048492a-7665-43bd-b2df-700a906fc8fd','2026-11-20 18:33:17.835377','restaurant.registered'),(85,'admin-service-group','d340e63e-8331-441e-a7d9-d908cc77af87','2026-11-20 18:53:57.995761','restaurant.registered'),(86,'admin-service-group','27c0b860-5e89-4c54-be10-cdc13edb2804','2026-11-20 18:53:58.682356','restaurant.approved'),(87,'admin-service-group','cf05197d-edb6-45c9-bd3d-c28a7b9eb420','2026-11-20 18:54:59.733706','order.confirmed'),(88,'admin-service-group','da6d5214-9df6-4097-ba93-c07facb3754a','2026-11-20 18:58:40.279041','payment.failed'),(89,'admin-service-group','b8d21d0f-900b-40d9-869e-62a175a89edf','2026-11-20 18:58:46.528629','order.confirmed'),(90,'admin-service-group','5d1191ef-5341-4dd1-a146-3e8e60cbb6e1','2026-11-20 18:58:49.650012','refund.completed'),(91,'admin-service-group','3ed34309-3779-453d-bed4-dceb3b20f5e9','2026-11-20 18:58:53.512136','order.confirmed'),(92,'admin-service-group','1c0274e0-80c0-4092-b252-a20146ae75b6','2026-11-20 18:58:55.843960','refund.completed'),(93,'admin-service-group','3f11d186-df3f-4c03-bd5f-c0c75e505c95','2026-11-20 18:58:58.244711','order.confirmed'),(94,'admin-service-group','2a8e1d05-5364-44a3-8a17-569058568d05','2026-11-20 18:59:01.888531','refund.completed'),(95,'admin-service-group','5cf60690-105e-4b4e-b4f3-2c967a45426b','2026-11-20 18:59:04.903657','refund.completed'),(96,'admin-service-group','af86f229-4f32-4a68-a4da-32e462c354b4','2026-11-20 18:59:07.870029','order.confirmed'),(97,'admin-service-group','3434925f-5bf9-4cd5-8ec3-696c3f31f7db','2026-11-20 18:59:09.448850','order.confirmed'),(98,'admin-service-group','05a84c2f-1631-4e42-b489-ed1c29e3735c','2026-11-20 18:59:09.865000','inventory.low-stock'),(99,'admin-service-group','7b76dba7-26a0-4b9d-9760-7f54cc59a2c5','2026-11-20 18:59:10.483351','order.confirmed'),(100,'admin-service-group','6adfcaa3-ac39-4bc0-ae90-aef60acc84d4','2026-11-20 18:59:10.504514','refund.completed'),(101,'admin-service-group','c5856630-c952-4750-b7c6-55cfcc16b6fc','2026-11-20 18:59:13.532289','refund.completed'),(102,'admin-service-group','0877b243-74af-4587-9c33-968ea9796574','2026-11-20 18:59:22.593035','refund.completed'),(103,'admin-service-group','5818c44f-55ad-445f-a154-a0e3f9761f5f','2026-11-20 18:59:45.484641','restaurant.registered'),(104,'admin-service-group','a93e49e3-ebcd-4436-9680-0b5a6ace2465','2026-11-20 18:59:45.486661','restaurant.approved'),(105,'admin-service-group','3cd4c6fe-1dbe-4258-8554-2ae7ff590aca','2026-11-20 18:59:48.799256','order.confirmed'),(106,'admin-service-group','395df9dc-f75c-4c6b-94fe-0d9565e261d3','2026-11-20 18:59:51.958455','delivery.completed'),(107,'admin-service-group','b67bef2d-4d25-4f7d-bc1a-9fa9f857820c','2026-11-20 18:59:55.750190','payment.failed'),(108,'admin-service-group','fdda446c-032c-4fc5-9474-0fffacbb8501','2026-11-20 19:00:00.492129','order.confirmed'),(109,'admin-service-group','4c77ab29-dd2f-46f5-96c4-00d3e4b5779a','2026-11-20 19:00:01.801748','refund.completed'),(110,'admin-service-group','881b3bc8-e7c3-48ce-a127-657ae393abd5','2026-11-20 19:00:04.077468','order.confirmed'),(111,'admin-service-group','578a9f32-9d2f-40bd-bc3d-fe79928d589e','2026-11-20 19:00:07.845328','refund.completed'),(112,'admin-service-group','4cbf2668-6c02-4424-ace0-bf403d132673','2026-11-20 19:00:10.154317','order.confirmed'),(113,'admin-service-group','ff62ba7b-6c72-4dbe-92d8-af4e0c0ba040','2026-11-20 19:00:13.892122','refund.completed'),(114,'admin-service-group','bfba5bb2-6aa0-4735-86ba-f36363291220','2026-11-20 19:00:16.915065','refund.completed'),(115,'admin-service-group','a5d7d401-32b2-4c3e-b72d-d00e3b13db3c','2026-11-20 19:00:18.751116','order.confirmed'),(116,'admin-service-group','adf670d6-7be3-4b92-906e-2a051207b623','2026-11-20 19:00:21.350312','order.confirmed'),(117,'admin-service-group','a852d55d-08e4-4c1f-8604-6df551752cc5','2026-11-20 19:00:21.393173','order.confirmed'),(118,'admin-service-group','9415d403-1889-47b8-80d1-975ae2547648','2026-11-20 19:00:21.750496','inventory.low-stock'),(119,'admin-service-group','2fab5068-b13f-4938-8389-395dcb2b3714','2026-11-20 19:00:23.010625','refund.completed'),(120,'admin-service-group','2b8f8987-29e5-47ac-ad43-6be4b9f3afe6','2026-11-20 19:00:23.029080','refund.completed'),(121,'admin-service-group','ffa83e23-4b79-4944-b236-530cb2b12b0e','2026-11-20 19:00:32.052279','refund.completed'),(122,'admin-service-group','e4958091-6f83-4ab6-a6fa-046a8633de8b','2026-11-20 19:00:48.133419','order.confirmed'),(123,'admin-service-group','690d773d-47e5-4bba-af78-a6d9f2769a1f','2026-11-20 19:00:48.397956','inventory.low-stock'),(124,'admin-service-group','d23c7a12-7572-4b48-8274-59a20ab09ffb','2026-11-20 19:01:00.814474','restaurant.registered');
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `system_config`
--

DROP TABLE IF EXISTS `system_config`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `system_config` (
  `config_key` varchar(80) NOT NULL,
  `description` varchar(200) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `config_value` varchar(500) NOT NULL,
  `version` bigint DEFAULT NULL,
  PRIMARY KEY (`config_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `system_config`
--

LOCK TABLES `system_config` WRITE;
/*!40000 ALTER TABLE `system_config` DISABLE KEYS */;
INSERT INTO `system_config` VALUES ('delivery.offer-timeout-note','Documented delivery offer timeout (configured in delivery-service)','2026-11-20 11:52:29.975354','system','2 minutes',0),('orders.cancellation-window-note','Policy text shown at checkout','2026-11-20 11:52:29.985637','system','Orders can be cancelled until the restaurant starts preparing',0),('platform.maintenance-banner','Banner shown to all users during maintenance (empty = none)','2026-11-20 11:52:29.940431','system','',0),('support.contact-email','Support contact shown in the apps','2026-11-20 11:52:29.667801','system','support@fooddelivery.example',0);
/*!40000 ALTER TABLE `system_config` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'food_admin_db'
--

--
-- Dumping routines for database 'food_admin_db'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-25 17:59:33
