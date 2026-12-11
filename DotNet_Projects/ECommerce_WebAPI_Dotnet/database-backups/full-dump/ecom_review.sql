-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: 127.0.0.1    Database: ecom_review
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
-- Current Database: `ecom_review`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `ecom_review` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `ecom_review`;

--
-- Table structure for table `Reviews`
--

DROP TABLE IF EXISTS `Reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Reviews` (
  `Id` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `ProductId` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `UserId` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `UserName` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Rating` int NOT NULL,
  `Title` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `Comment` varchar(2000) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `IsVerifiedPurchase` tinyint(1) NOT NULL,
  `IsHidden` tinyint(1) NOT NULL,
  `HelpfulCount` int NOT NULL,
  `CreatedAt` datetime(6) NOT NULL,
  `UpdatedAt` datetime(6) DEFAULT NULL,
  `IsDeleted` tinyint(1) NOT NULL,
  `DeletedAt` datetime(6) DEFAULT NULL,
  `ConcurrencyStamp` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `IX_Reviews_ProductId_UserId` (`ProductId`,`UserId`),
  KEY `IX_Reviews_ProductId_CreatedAt` (`ProductId`,`CreatedAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Reviews`
--

LOCK TABLES `Reviews` WRITE;
/*!40000 ALTER TABLE `Reviews` DISABLE KEYS */;
INSERT INTO `Reviews` VALUES ('52ecaa6e-77f1-441f-8323-09eac9b6b16c','30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f','08df55ca-bfc7-4ee6-860f-0b54f105ca54','cust_10c803',4,'Very good','Verified buyer review',1,0,1,'2026-12-09 08:03:00.648997','2026-12-09 08:03:01.209646',0,NULL,'53e6d2df-2cce-4a87-9e48-e2ea844f1b8c'),('5a093faa-863b-4573-ad4f-df9390e3fa0e','30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f','08df55ca-1c8c-4705-8b29-67d368f588c3','cust_6bb6dd',4,'Very good','Verified buyer review',1,0,1,'2026-12-09 07:58:31.430310','2026-12-09 07:59:02.015572',0,NULL,'8271c156-c03b-4842-83de-234a248ee26d'),('643e0eff-26de-4dec-94f8-788b86ed72d8','30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f','08df55cb-0483-42ff-89af-f809f2b74909','cust_29ee12',4,'Very good','Verified buyer review',1,0,1,'2026-12-09 08:04:36.934638','2026-12-09 08:04:48.108954',0,NULL,'f9c7c8c8-9b7f-425d-99bc-fd8834927916'),('cba7a4eb-7acd-4ee3-8a4a-9548560b7f97','30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f','08df55cd-7b90-41d7-89da-a0dea4beacf2','cust_9746f9',4,'Very good','Verified buyer review',1,0,1,'2026-12-09 08:22:14.874163','2026-12-09 08:22:17.028287',0,NULL,'1220efed-f8ac-4d67-bda2-1f9dfb1e2049');
/*!40000 ALTER TABLE `Reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Votes`
--

DROP TABLE IF EXISTS `Votes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Votes` (
  `Id` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `ReviewId` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `UserId` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `CreatedAt` datetime(6) NOT NULL,
  `UpdatedAt` datetime(6) DEFAULT NULL,
  `IsDeleted` tinyint(1) NOT NULL,
  `DeletedAt` datetime(6) DEFAULT NULL,
  `ConcurrencyStamp` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `IX_Votes_ReviewId_UserId` (`ReviewId`,`UserId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Votes`
--

LOCK TABLES `Votes` WRITE;
/*!40000 ALTER TABLE `Votes` DISABLE KEYS */;
INSERT INTO `Votes` VALUES ('4fb1de15-04ae-4288-95ad-ad81ad747110','643e0eff-26de-4dec-94f8-788b86ed72d8','08df55c5-641a-4e0c-86ce-0759f14966c8','2026-12-09 08:04:48.108954',NULL,0,NULL,'f48b92ac-e5c4-4358-b8bd-c3b8adc45c63'),('69b2573f-c067-43b5-b9b1-4e906d725519','52ecaa6e-77f1-441f-8323-09eac9b6b16c','08df55c5-641a-4e0c-86ce-0759f14966c8','2026-12-09 08:03:01.209646',NULL,0,NULL,'2a2cd0dc-3c7a-4937-b2f4-fb03a72454ab'),('d92a8d39-9046-4df2-b149-5cd9219a0eff','5a093faa-863b-4573-ad4f-df9390e3fa0e','08df55c5-641a-4e0c-86ce-0759f14966c8','2026-12-09 07:59:02.015572',NULL,0,NULL,'b2d0d8a2-2630-4f50-b7e9-0cbe7d9db3b3'),('dda5036c-9e61-4fe0-80bc-3bd02edb56fb','cba7a4eb-7acd-4ee3-8a4a-9548560b7f97','08df55c5-641a-4e0c-86ce-0759f14966c8','2026-12-09 08:22:17.028287',NULL,0,NULL,'c8293d90-100a-4b0e-8911-5da85a5717ab');
/*!40000 ALTER TABLE `Votes` ENABLE KEYS */;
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
INSERT INTO `__EFMigrationsHistory` VALUES ('20261209074014_InitialCreate','8.0.10');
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `inbox_messages`
--

LOCK TABLES `inbox_messages` WRITE;
/*!40000 ALTER TABLE `inbox_messages` DISABLE KEYS */;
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
INSERT INTO `outbox_messages` VALUES ('23512e48-0a01-494f-90d4-c7ac0de2eb30','kafka','ecom.review-events','30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f','ProductRatingChanged','{\"ProductId\":\"30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f\",\"AverageRating\":4,\"RatingCount\":3,\"MessageId\":\"23512e48-0a01-494f-90d4-c7ac0de2eb30\",\"OccurredOn\":\"2026-12-09T08:04:36.9086195Z\",\"CorrelationId\":\"d41a06dcd1564a9da779de94fce997b0\"}','d41a06dcd1564a9da779de94fce997b0','2026-12-09 08:04:36.915138','2026-12-09 08:04:38.608661',0,'2026-12-09 08:04:36.915162',NULL),('2b172e5c-3d95-4315-ac13-7f521790cf41','kafka','ecom.review-events','30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f','ProductRatingChanged','{\"ProductId\":\"30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f\",\"AverageRating\":4,\"RatingCount\":4,\"MessageId\":\"2b172e5c-3d95-4315-ac13-7f521790cf41\",\"OccurredOn\":\"2026-12-09T08:22:14.8482707Z\",\"CorrelationId\":\"8b0a1cfbdea2482db15b922fdff45097\"}','8b0a1cfbdea2482db15b922fdff45097','2026-12-09 08:22:14.854628','2026-12-09 08:22:16.601941',0,'2026-12-09 08:22:14.854651',NULL),('2c0bcb04-313d-4f85-805f-1ec80e92d45b','kafka','ecom.review-events','30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f','ReviewCreated','{\"ReviewId\":\"5a093faa-863b-4573-ad4f-df9390e3fa0e\",\"ProductId\":\"30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f\",\"UserId\":\"08df55ca-1c8c-4705-8b29-67d368f588c3\",\"Rating\":4,\"MessageId\":\"2c0bcb04-313d-4f85-805f-1ec80e92d45b\",\"OccurredOn\":\"2026-12-09T07:58:31.4157759Z\",\"CorrelationId\":\"71f50591399b4b3f9d040e6fec054c51\"}','71f50591399b4b3f9d040e6fec054c51','2026-12-09 07:58:31.421969','2026-12-09 07:58:33.578566',0,'2026-12-09 07:58:31.421969',NULL),('3519fa1b-0c46-49c0-8aae-4e3af050e06d','kafka','ecom.review-events','30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f','ProductRatingChanged','{\"ProductId\":\"30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f\",\"AverageRating\":4,\"RatingCount\":2,\"MessageId\":\"3519fa1b-0c46-49c0-8aae-4e3af050e06d\",\"OccurredOn\":\"2026-12-09T08:03:00.5555724Z\",\"CorrelationId\":\"8813f51f9edc4dbf90a45aede4321a33\"}','8813f51f9edc4dbf90a45aede4321a33','2026-12-09 08:03:00.588218','2026-12-09 08:03:02.765576',0,'2026-12-09 08:03:00.588289',NULL),('ae50e3d4-0fa3-4ec6-8d68-784a49e7327f','kafka','ecom.review-events','30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f','ReviewCreated','{\"ReviewId\":\"52ecaa6e-77f1-441f-8323-09eac9b6b16c\",\"ProductId\":\"30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f\",\"UserId\":\"08df55ca-bfc7-4ee6-860f-0b54f105ca54\",\"Rating\":4,\"MessageId\":\"ae50e3d4-0fa3-4ec6-8d68-784a49e7327f\",\"OccurredOn\":\"2026-12-09T08:03:00.6362392Z\",\"CorrelationId\":\"8813f51f9edc4dbf90a45aede4321a33\"}','8813f51f9edc4dbf90a45aede4321a33','2026-12-09 08:03:00.641534','2026-12-09 08:03:02.784131',0,'2026-12-09 08:03:00.641535',NULL),('b0a9fbef-6f9d-405f-8c1d-ad188405a64d','kafka','ecom.review-events','30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f','ReviewCreated','{\"ReviewId\":\"643e0eff-26de-4dec-94f8-788b86ed72d8\",\"ProductId\":\"30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f\",\"UserId\":\"08df55cb-0483-42ff-89af-f809f2b74909\",\"Rating\":4,\"MessageId\":\"b0a9fbef-6f9d-405f-8c1d-ad188405a64d\",\"OccurredOn\":\"2026-12-09T08:04:36.9302714Z\",\"CorrelationId\":\"d41a06dcd1564a9da779de94fce997b0\"}','d41a06dcd1564a9da779de94fce997b0','2026-12-09 08:04:36.931996','2026-12-09 08:04:38.633587',0,'2026-12-09 08:04:36.931996',NULL),('e00a57c8-d5a8-425a-9f93-e5cdd5052dbf','kafka','ecom.review-events','30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f','ReviewCreated','{\"ReviewId\":\"cba7a4eb-7acd-4ee3-8a4a-9548560b7f97\",\"ProductId\":\"30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f\",\"UserId\":\"08df55cd-7b90-41d7-89da-a0dea4beacf2\",\"Rating\":4,\"MessageId\":\"e00a57c8-d5a8-425a-9f93-e5cdd5052dbf\",\"OccurredOn\":\"2026-12-09T08:22:14.8698985Z\",\"CorrelationId\":\"8b0a1cfbdea2482db15b922fdff45097\"}','8b0a1cfbdea2482db15b922fdff45097','2026-12-09 08:22:14.871556','2026-12-09 08:22:16.617108',0,'2026-12-09 08:22:14.871556',NULL),('f9f06cb4-6412-49a3-9267-45b4c6e53cf3','kafka','ecom.review-events','30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f','ProductRatingChanged','{\"ProductId\":\"30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f\",\"AverageRating\":4,\"RatingCount\":1,\"MessageId\":\"f9f06cb4-6412-49a3-9267-45b4c6e53cf3\",\"OccurredOn\":\"2026-12-09T07:58:31.3222378Z\",\"CorrelationId\":\"71f50591399b4b3f9d040e6fec054c51\"}','71f50591399b4b3f9d040e6fec054c51','2026-12-09 07:58:31.361529','2026-12-09 07:58:33.540695',0,'2026-12-09 07:58:31.361609',NULL);
/*!40000 ALTER TABLE `outbox_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'ecom_review'
--

--
-- Dumping routines for database 'ecom_review'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-09 13:55:13
