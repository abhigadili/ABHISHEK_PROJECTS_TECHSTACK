-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: 127.0.0.1    Database: ecom_cart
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
-- Current Database: `ecom_cart`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `ecom_cart` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `ecom_cart`;

--
-- Table structure for table `CartSnapshots`
--

DROP TABLE IF EXISTS `CartSnapshots`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `CartSnapshots` (
  `Id` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `UserId` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `Json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `CreatedAt` datetime(6) NOT NULL,
  `UpdatedAt` datetime(6) DEFAULT NULL,
  `IsDeleted` tinyint(1) NOT NULL,
  `DeletedAt` datetime(6) DEFAULT NULL,
  `ConcurrencyStamp` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `IX_CartSnapshots_UserId` (`UserId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `CartSnapshots`
--

LOCK TABLES `CartSnapshots` WRITE;
/*!40000 ALTER TABLE `CartSnapshots` DISABLE KEYS */;
INSERT INTO `CartSnapshots` VALUES ('3a092192-5c8d-4a4c-981e-54f5806e3167','08df55ca-bfc7-4ee6-860f-0b54f105ca54','{\"UserId\":\"08df55ca-bfc7-4ee6-860f-0b54f105ca54\",\"Items\":[{\"ProductId\":\"30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f\",\"Sku\":\"EL-1002\",\"Name\":\"Zenith Noise-Cancel Headphones\",\"UnitPrice\":8999.00,\"Quantity\":1,\"LineTotal\":8999.00},{\"ProductId\":\"88a570c6-ce2f-8940-848e-ebbe40917e0f\",\"Sku\":\"MB-3004\",\"Name\":\"Orbit Phone Case\",\"UnitPrice\":499.00,\"Quantity\":1,\"LineTotal\":499.00}],\"CouponCode\":\"WELCOME10\",\"Discount\":500.00,\"Subtotal\":9498.00,\"Total\":8998.00,\"ItemCount\":2,\"UpdatedAt\":\"2026-12-09T08:02:38.958815Z\"}','2026-12-09 08:02:38.229554','2026-12-09 08:02:38.963339',1,'2026-12-09 08:02:43.603601','c77ce457-3abc-4809-ad0a-6070f2df504e'),('3bb7204d-79bc-40ba-a215-98b17a7d68b2','08df55ca-1c8c-4705-8b29-67d368f588c3','{\"UserId\":\"08df55ca-1c8c-4705-8b29-67d368f588c3\",\"Items\":[{\"ProductId\":\"30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f\",\"Sku\":\"EL-1002\",\"Name\":\"Zenith Noise-Cancel Headphones\",\"UnitPrice\":8999.00,\"Quantity\":1,\"LineTotal\":8999.00},{\"ProductId\":\"88a570c6-ce2f-8940-848e-ebbe40917e0f\",\"Sku\":\"MB-3004\",\"Name\":\"Orbit Phone Case\",\"UnitPrice\":499.00,\"Quantity\":1,\"LineTotal\":499.00}],\"CouponCode\":\"WELCOME10\",\"Discount\":500.00,\"Subtotal\":9498.00,\"Total\":8998.00,\"ItemCount\":2,\"UpdatedAt\":\"2026-12-09T07:58:04.8942822Z\"}','2026-12-09 07:58:03.806599','2026-12-09 07:58:04.901255',1,'2026-12-09 07:58:10.785369','ba681e19-59ee-49c6-8db1-aadc61c32563'),('8a3b53cf-05cb-4744-819f-18c539a0a889','08df55cb-0483-42ff-89af-f809f2b74909','{\"UserId\":\"08df55cb-0483-42ff-89af-f809f2b74909\",\"Items\":[{\"ProductId\":\"30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f\",\"Sku\":\"EL-1002\",\"Name\":\"Zenith Noise-Cancel Headphones\",\"UnitPrice\":8999.00,\"Quantity\":1,\"LineTotal\":8999.00},{\"ProductId\":\"88a570c6-ce2f-8940-848e-ebbe40917e0f\",\"Sku\":\"MB-3004\",\"Name\":\"Orbit Phone Case\",\"UnitPrice\":499.00,\"Quantity\":1,\"LineTotal\":499.00}],\"CouponCode\":\"WELCOME10\",\"Discount\":500.00,\"Subtotal\":9498.00,\"Total\":8998.00,\"ItemCount\":2,\"UpdatedAt\":\"2026-12-09T08:04:21.8052607Z\"}','2026-12-09 08:04:21.498678','2026-12-09 08:04:21.807395',1,'2026-12-09 08:04:23.948787','5dec6950-8fc3-49af-8bc5-c9988a8d3a41');
/*!40000 ALTER TABLE `CartSnapshots` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `__EFMigrationsHistory`
--

DROP TABLE IF EXISTS `__EFMigrationsHistory`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `__EFMigrationsHistory` (
  `MigrationId` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ProductVersion` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  PRIMARY KEY (`MigrationId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `__EFMigrationsHistory`
--

LOCK TABLES `__EFMigrationsHistory` WRITE;
/*!40000 ALTER TABLE `__EFMigrationsHistory` DISABLE KEYS */;
INSERT INTO `__EFMigrationsHistory` VALUES ('20261209073950_InitialCreate','8.0.10');
/*!40000 ALTER TABLE `__EFMigrationsHistory` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `inbox_messages`
--

DROP TABLE IF EXISTS `inbox_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `inbox_messages` (
  `Id` bigint NOT NULL AUTO_INCREMENT,
  `MessageId` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `Consumer` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Type` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ProcessedAt` datetime(6) NOT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `IX_inbox_messages_MessageId_Consumer` (`MessageId`,`Consumer`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `inbox_messages`
--

LOCK TABLES `inbox_messages` WRITE;
/*!40000 ALTER TABLE `inbox_messages` DISABLE KEYS */;
INSERT INTO `inbox_messages` VALUES (1,'e7e1cc81-e5bf-4e34-ab98-892cb8da93ec','cart-service','OrderPlaced','2026-12-09 07:58:10.617662'),(2,'dc852026-568c-4269-be5d-f68c52ff68f1','cart-service','OrderPlaced','2026-12-09 07:58:20.872587'),(3,'e91ae36d-9c48-43d7-9045-b70daaa447fd','cart-service','OrderPlaced','2026-12-09 07:58:23.053323'),(4,'ab4145bc-b912-4bb1-9ad9-b6bb7fabdb8c','cart-service','OrderPlaced','2026-12-09 07:58:24.115678'),(5,'616bb57b-40e6-443e-a4d8-5c8e8bd1fd06','cart-service','OrderPlaced','2026-12-09 08:02:43.510740'),(6,'363dcfaf-bb89-46e8-9edd-1cea591f33de','cart-service','OrderPlaced','2026-12-09 08:02:50.706272'),(7,'af3cda03-c019-4838-9f50-3b6d24ef6426','cart-service','OrderPlaced','2026-12-09 08:02:52.816838'),(8,'1fdc8275-cd40-4cd6-bf63-fa52bbd47321','cart-service','OrderPlaced','2026-12-09 08:02:53.868308'),(9,'1e73d5b7-2d4f-4a71-9f4f-8f719c97a0ed','cart-service','OrderPlaced','2026-12-09 08:04:23.913490'),(10,'58d227c8-402c-4e06-a8ab-b3ef3d3385dc','cart-service','OrderPlaced','2026-12-09 08:04:27.488102'),(11,'253d0918-ebe4-4009-bc6c-9ddd7ce37451','cart-service','OrderPlaced','2026-12-09 08:04:30.577544'),(12,'487f11a1-d7aa-4d3b-b47e-06fb6836a5b6','cart-service','OrderPlaced','2026-12-09 08:04:31.613113'),(13,'9ba31be6-4c6a-41b1-9a56-16bd0943caea','cart-service','OrderPlaced','2026-12-09 08:22:02.821884'),(14,'20999961-8d39-44ab-83d4-e63998483797','cart-service','OrderPlaced','2026-12-09 08:22:06.380115'),(15,'2c488dff-56fc-4551-8ffb-7633a54a309f','cart-service','OrderPlaced','2026-12-09 08:22:08.455606'),(16,'71007c3c-6e7e-4761-a716-08064e3cb472','cart-service','OrderPlaced','2026-12-09 08:22:09.494530');
/*!40000 ALTER TABLE `inbox_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outbox_messages`
--

DROP TABLE IF EXISTS `outbox_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `outbox_messages` (
  `Id` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `Transport` varchar(16) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Destination` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `RoutingKey` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Type` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `CorrelationId` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `CreatedAt` datetime(6) NOT NULL,
  `ProcessedAt` datetime(6) DEFAULT NULL,
  `Attempts` int NOT NULL,
  `NextAttemptAt` datetime(6) NOT NULL,
  `Error` varchar(1000) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  PRIMARY KEY (`Id`),
  KEY `IX_outbox_messages_ProcessedAt_NextAttemptAt` (`ProcessedAt`,`NextAttemptAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outbox_messages`
--

LOCK TABLES `outbox_messages` WRITE;
/*!40000 ALTER TABLE `outbox_messages` DISABLE KEYS */;
/*!40000 ALTER TABLE `outbox_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'ecom_cart'
--

--
-- Dumping routines for database 'ecom_cart'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-09 13:55:11
