-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: 127.0.0.1    Database: ecomjs_cart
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
-- Current Database: `ecomjs_cart`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `ecomjs_cart` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `ecomjs_cart`;

--
-- Table structure for table `ecomjs_carts`
--

DROP TABLE IF EXISTS `ecomjs_carts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_carts` (
  `user_id` char(36) NOT NULL,
  `user_email` varchar(190) DEFAULT NULL,
  `items` json NOT NULL,
  `coupon_code` varchar(40) DEFAULT NULL,
  `discount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `reminded_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`user_id`),
  KEY `ix_cart_updated` (`updated_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_carts`
--

LOCK TABLES `ecomjs_carts` WRITE;
/*!40000 ALTER TABLE `ecomjs_carts` DISABLE KEYS */;
/*!40000 ALTER TABLE `ecomjs_carts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ecomjs_inbox`
--

DROP TABLE IF EXISTS `ecomjs_inbox`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_inbox` (
  `message_id` varchar(64) NOT NULL,
  `consumer` varchar(80) NOT NULL,
  `processed_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`message_id`,`consumer`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_inbox`
--

LOCK TABLES `ecomjs_inbox` WRITE;
/*!40000 ALTER TABLE `ecomjs_inbox` DISABLE KEYS */;
INSERT INTO `ecomjs_inbox` VALUES ('036abeae-10cb-4f8d-b7a4-2d739e648cdb','cart.order-placed','2026-12-09 19:26:45.201'),('0610e131-d202-4306-a491-e8e1ca0ad405','cart.order-placed','2026-12-09 19:26:13.995'),('0acb2b1f-f881-4d1d-a70c-749530838947','cart.order-placed','2026-12-09 19:36:55.606'),('0ee6531c-1630-40df-83cc-90434353aa69','cart.order-placed','2026-12-09 19:26:42.956'),('100765f1-454b-42f5-befe-a93f6de59db2','cart.order-placed','2026-12-09 19:36:57.906'),('19943635-f3cd-409f-ad3d-625ddc27f0c8','cart.order-placed','2026-12-09 19:25:41.598'),('2a2a6f17-36b6-459d-bee7-b17441d2d0c3','cart.order-placed','2026-12-09 19:26:17.096'),('2ea9ad76-4540-40bb-8132-f93526dd6942','cart.order-placed','2026-12-09 19:27:44.216'),('36adcfe4-9e70-49ae-a4fd-e19ead69c1c6','cart.order-placed','2026-12-09 19:26:48.324'),('5fb6fc81-810b-425c-9b06-5dea11d2d1d9','cart.order-placed','2026-12-09 19:49:23.925'),('67d3fb07-52e1-467f-a47c-23f230d29b8e','cart.order-placed','2026-12-09 19:49:22.600'),('885ce9fa-bfed-4386-9be3-85002dfcf477','cart.order-placed','2026-12-09 19:36:59.692'),('930f7853-6512-4170-aba0-83d65fee3496','cart.order-placed','2026-12-09 19:27:42.867'),('a1b3358c-6d85-4eea-9fa5-826327bd1b1d','cart.order-placed','2026-12-09 19:49:20.823'),('afbe1ee0-e339-432c-8659-0cccca7b9f6f','cart.order-placed','2026-12-09 19:37:01.012'),('b1e465af-e7aa-46a2-b1eb-af2918f47e7d','cart.order-placed','2026-12-09 19:26:47.003'),('d9a63092-9ae1-4f37-879a-d8235b8d1e6b','cart.order-placed','2026-12-09 19:27:38.314'),('e8a8b24e-5ce0-401e-810f-5d3a3ef4002f','cart.order-placed','2026-12-09 19:27:40.648'),('ea8aebce-421b-44de-b2ea-91c3c5eafe87','cart.order-placed','2026-12-09 19:49:18.525'),('fd8298ae-2288-4d7b-bb3d-61c03e87b2b8','cart.order-placed','2026-12-09 19:26:16.177');
/*!40000 ALTER TABLE `ecomjs_inbox` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ecomjs_migrations`
--

DROP TABLE IF EXISTS `ecomjs_migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_migrations` (
  `id` varchar(120) NOT NULL,
  `applied_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_migrations`
--

LOCK TABLES `ecomjs_migrations` WRITE;
/*!40000 ALTER TABLE `ecomjs_migrations` DISABLE KEYS */;
INSERT INTO `ecomjs_migrations` VALUES ('000_outbox_inbox','2026-12-09 19:24:03'),('001_cart_schema','2026-12-09 19:24:03');
/*!40000 ALTER TABLE `ecomjs_migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ecomjs_outbox`
--

DROP TABLE IF EXISTS `ecomjs_outbox`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_outbox` (
  `id` char(36) NOT NULL,
  `route` varchar(10) NOT NULL,
  `destination` varchar(160) NOT NULL,
  `msg_key` varchar(160) DEFAULT NULL,
  `type` varchar(80) NOT NULL,
  `payload` json NOT NULL,
  `correlation_id` varchar(64) DEFAULT NULL,
  `status` varchar(12) NOT NULL DEFAULT 'pending',
  `attempts` int NOT NULL DEFAULT '0',
  `last_error` varchar(500) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `sent_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_outbox_status` (`status`,`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_outbox`
--

LOCK TABLES `ecomjs_outbox` WRITE;
/*!40000 ALTER TABLE `ecomjs_outbox` DISABLE KEYS */;
/*!40000 ALTER TABLE `ecomjs_outbox` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'ecomjs_cart'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-09 19:50:37
