-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: food_cart_db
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
-- Current Database: `food_cart_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `food_cart_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `food_cart_db`;

--
-- Table structure for table `cart_items`
--

DROP TABLE IF EXISTS `cart_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cart_items` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `add_on_ids` varchar(200) DEFAULT NULL,
  `instructions` varchar(300) DEFAULT NULL,
  `menu_item_id` bigint NOT NULL,
  `name` varchar(120) NOT NULL,
  `quantity` int NOT NULL,
  `unit_price_snapshot` decimal(10,2) NOT NULL,
  `variant` varchar(40) DEFAULT NULL,
  `cart_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_cart_items_cart` (`cart_id`),
  CONSTRAINT `FKpcttvuq4mxppo8sxggjtn5i2c` FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=59 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart_items`
--

LOCK TABLES `cart_items` WRITE;
/*!40000 ALTER TABLE `cart_items` DISABLE KEYS */;
INSERT INTO `cart_items` VALUES (3,NULL,NULL,4,'Masala Chai',1,60.00,NULL,4);
/*!40000 ALTER TABLE `cart_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `carts`
--

DROP TABLE IF EXISTS `carts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `carts` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `coupon_code` varchar(40) DEFAULT NULL,
  `customer_id` bigint NOT NULL,
  `restaurant_id` bigint DEFAULT NULL,
  `version` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_cart_customer` (`customer_id`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `carts`
--

LOCK TABLES `carts` WRITE;
/*!40000 ALTER TABLE `carts` DISABLE KEYS */;
INSERT INTO `carts` VALUES (3,'2026-11-20 12:06:00.235723','cust5176331','2026-11-20 12:06:04.191039','system',NULL,10,NULL,5),(4,'2026-11-20 12:06:13.953368','cust25176331','2026-11-20 12:06:16.890103','cust25176331',NULL,11,2,3),(5,'2026-11-20 12:08:10.284737','cust5176456','2026-11-20 12:08:46.038789','system',NULL,14,NULL,7),(6,'2026-11-20 12:08:19.486684','cust25176456','2026-11-20 12:08:46.562830','system',NULL,15,NULL,14),(7,'2026-11-20 12:27:55.431467','cust5177612','2026-11-20 12:30:00.180366','system',NULL,22,NULL,7),(8,'2026-11-20 12:29:05.765438','cust25177612','2026-11-20 12:30:01.948476','system',NULL,23,NULL,14),(9,'2026-11-20 12:34:56.031364','cust5178080','2026-11-20 12:35:53.303637','system',NULL,26,NULL,7),(10,'2026-11-20 12:35:13.865983','cust25178080','2026-11-20 12:35:54.422600','system',NULL,27,NULL,14),(11,'2026-11-20 18:24:36.758923','cust5199054','2026-11-20 18:25:17.510051','system',NULL,32,NULL,7),(12,'2026-11-20 18:24:49.065112','cust25199054','2026-11-20 18:25:18.036469','system',NULL,33,NULL,14),(13,'2026-11-20 18:54:31.501947','cust5200811','2026-11-20 18:59:08.438122','system',NULL,41,NULL,7),(14,'2026-11-20 18:58:38.290554','cust25200811','2026-11-20 18:59:08.941808','system',NULL,42,NULL,14),(15,'2026-11-20 18:59:46.590079','cust5201182','2026-11-20 19:00:19.836766','system',NULL,46,NULL,7),(16,'2026-11-20 18:59:54.255960','cust25201182','2026-11-20 19:00:19.870577','system',NULL,47,NULL,14),(17,'2026-11-20 19:00:46.093418','uicust1242393','2026-11-20 19:00:47.062647','system',NULL,51,NULL,2);
/*!40000 ALTER TABLE `carts` ENABLE KEYS */;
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
INSERT INTO `flyway_schema_history` VALUES (1,'1','init','SQL','V1__init.sql',313706200,'abhig','2026-11-20 11:49:07',144,1);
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
) ENGINE=InnoDB AUTO_INCREMENT=58 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `processed_events`
--

LOCK TABLES `processed_events` WRITE;
/*!40000 ALTER TABLE `processed_events` DISABLE KEYS */;
INSERT INTO `processed_events` VALUES (1,'cart-service-group','38141754-11a5-4dee-81b7-4f30f5e3151d','2026-11-20 12:06:04.155914','order.created'),(2,'cart-service-group','92a58618-81eb-4bff-a9af-3b8439fdec04','2026-11-20 12:06:14.362515','order.created'),(3,'cart-service-group','d0135d93-5baf-41d3-847a-e6a0db03be55','2026-11-20 12:08:12.613493','order.created'),(4,'cart-service-group','baf021bc-ef02-4c39-b449-fb26dd1cd1a3','2026-11-20 12:08:19.741681','order.created'),(5,'cart-service-group','2edfc66f-4012-4b6f-877b-600de33156b9','2026-11-20 12:08:22.265784','order.created'),(6,'cart-service-group','a5c4be61-5961-43be-8763-6565e4dc21ee','2026-11-20 12:08:24.315308','order.created'),(7,'cart-service-group','6ca97ff2-91b1-40d3-8506-971b8c157d53','2026-11-20 12:08:28.981561','order.created'),(8,'cart-service-group','9823bdc7-ff1a-4ad3-a953-bc855b41af5b','2026-11-20 12:08:34.675977','order.created'),(9,'cart-service-group','eaf1c181-5cf7-4f1d-b40c-679966658f48','2026-11-20 12:08:43.381009','order.created'),(10,'cart-service-group','69829179-2659-44bb-9f42-66a8c1fdbdb8','2026-11-20 12:08:45.993372','order.created'),(11,'cart-service-group','72228e5e-ef6b-4388-a2b9-4c9213f8a442','2026-11-20 12:08:46.542432','order.created'),(12,'cart-service-group','a18f9ba6-5053-4195-a0cd-f416475cc1af','2026-11-20 12:28:23.650953','order.created'),(13,'cart-service-group','eaf0a04f-c9e6-494c-8424-cad172a72533','2026-11-20 12:29:10.131707','order.created'),(14,'cart-service-group','348a5f37-08c8-431c-a0c6-6a3c3f3fb203','2026-11-20 12:29:17.689529','order.created'),(15,'cart-service-group','0d44a81a-419c-4e5c-8d29-80a75c356f7c','2026-11-20 12:29:24.178687','order.created'),(16,'cart-service-group','be157167-2d51-491f-a4ee-dcb86b3419e0','2026-11-20 12:29:34.980590','order.created'),(17,'cart-service-group','9d1b580e-a427-4ce3-a897-f3a9c1265b28','2026-11-20 12:29:43.410350','order.created'),(18,'cart-service-group','b506660b-0c43-446b-8fe9-2e898c831318','2026-11-20 12:29:54.846772','order.created'),(19,'cart-service-group','a720a5b9-ad49-47a0-9bd0-38345a8480a2','2026-11-20 12:30:00.070239','order.created'),(20,'cart-service-group','8bb42cf2-009a-4ac1-a8ab-32e7933b5a16','2026-11-20 12:30:01.849682','order.created'),(21,'cart-service-group','153654bb-72c2-48e3-bf5b-c951e1c2511a','2026-11-20 12:35:00.223149','order.created'),(22,'cart-service-group','01cbac96-d0f6-4657-9846-e2183502985e','2026-11-20 12:35:14.809535','order.created'),(23,'cart-service-group','8a34b203-6b3f-4f5e-bea9-9f94b256d2fd','2026-11-20 12:35:18.999786','order.created'),(24,'cart-service-group','65b13708-f574-428c-bf5b-1dba52d17715','2026-11-20 12:35:24.420255','order.created'),(25,'cart-service-group','726bcfde-0e6a-4f05-a640-4e6ef3f0f246','2026-11-20 12:35:31.336306','order.created'),(26,'cart-service-group','d73dd7b3-ee87-40e6-bdef-5aace47f5848','2026-11-20 12:35:38.812418','order.created'),(27,'cart-service-group','b034a864-0733-482f-aafa-a2891482f9a1','2026-11-20 12:35:48.842218','order.created'),(28,'cart-service-group','cd38667b-4e7e-4477-a426-39cf75d564db','2026-11-20 12:35:53.254052','order.created'),(29,'cart-service-group','5aa722d2-e390-4f32-ac3e-b869b827c546','2026-11-20 12:35:54.271481','order.created'),(30,'cart-service-group','7f4723d9-a0a2-4925-a756-eb3ba444b1d2','2026-11-20 18:24:40.225062','order.created'),(31,'cart-service-group','1aa9dddc-9cc0-492d-b3de-650bcd9c0336','2026-11-20 18:24:49.801273','order.created'),(32,'cart-service-group','7ca87272-0550-4a57-b010-6f37e1f418ae','2026-11-20 18:24:51.838646','order.created'),(33,'cart-service-group','0a74e941-a04c-42a0-af8c-40b1d48abbd4','2026-11-20 18:24:54.415155','order.created'),(34,'cart-service-group','939ace60-024e-401b-9496-9c4850370501','2026-11-20 18:25:00.049013','order.created'),(35,'cart-service-group','97bde2ff-bce1-490e-b0fa-19965ea3bd4f','2026-11-20 18:25:06.181810','order.created'),(36,'cart-service-group','44148afa-8939-43f9-ba15-c5fa630140c9','2026-11-20 18:25:14.835202','order.created'),(37,'cart-service-group','38a35960-5e93-4b17-b570-a4230c6eca63','2026-11-20 18:25:17.499957','order.created'),(38,'cart-service-group','ef95dd73-c90a-4564-896c-d22cdfc4358a','2026-11-20 18:25:18.011669','order.created'),(39,'cart-service-group','5b1cf1f5-97cb-4c6a-b818-226c4311b1c6','2026-11-20 18:54:50.168409','order.created'),(40,'cart-service-group','de2557a5-bad8-4134-90e8-ffd26769dcc6','2026-11-20 18:58:38.976389','order.created'),(41,'cart-service-group','6151ea57-38f8-4707-9ce7-e2c4bdb5eba3','2026-11-20 18:58:41.626070','order.created'),(42,'cart-service-group','83fa2438-c08c-4ff9-98e1-f12fc5837933','2026-11-20 18:58:44.723272','order.created'),(43,'cart-service-group','8214486f-9c60-44cc-9f0a-8b5088d6deea','2026-11-20 18:58:52.044872','order.created'),(44,'cart-service-group','4ee855ec-76b5-4431-9527-2c036b89d076','2026-11-20 18:58:56.675449','order.created'),(45,'cart-service-group','6109e8c8-4e66-4ce3-bc4a-cd0e38f5c824','2026-11-20 18:59:06.336179','order.created'),(46,'cart-service-group','de64d063-544f-4995-8a68-a4ee8a7c24a8','2026-11-20 18:59:08.408039','order.created'),(47,'cart-service-group','85f834f4-977c-4feb-bb77-b7dd5dacc1a6','2026-11-20 18:59:08.916539','order.created'),(48,'cart-service-group','c5480cd8-c5ef-46fb-8fc9-a33c3a11f603','2026-11-20 18:59:47.762289','order.created'),(49,'cart-service-group','af1bc628-23a9-4be5-958c-d1f75f54d8fa','2026-11-20 18:59:54.891089','order.created'),(50,'cart-service-group','958987c0-a5ec-43eb-8656-676c2b79b139','2026-11-20 18:59:56.919024','order.created'),(51,'cart-service-group','ee9c99b1-de83-4014-acdb-56d7ce8b18a3','2026-11-20 18:59:58.946240','order.created'),(52,'cart-service-group','33e0bbe6-bdc3-4fa3-8470-57bf719671da','2026-11-20 19:00:02.576155','order.created'),(53,'cart-service-group','20ea3759-59ed-47aa-b247-b2e1dd4c80b4','2026-11-20 19:00:09.136472','order.created'),(54,'cart-service-group','3ea7cdbb-be12-421f-a4ab-c3db3c8b0280','2026-11-20 19:00:17.724127','order.created'),(55,'cart-service-group','98027ea3-bc21-4fe9-a987-9c82b0beaa6f','2026-11-20 19:00:19.803721','order.created'),(56,'cart-service-group','5dc15576-1544-4e17-b3ab-9772c80b7971','2026-11-20 19:00:19.860672','order.created'),(57,'cart-service-group','17f1b991-bebf-4d73-ada4-63e45a261bde','2026-11-20 19:00:47.034982','order.created');
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'food_cart_db'
--

--
-- Dumping routines for database 'food_cart_db'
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
