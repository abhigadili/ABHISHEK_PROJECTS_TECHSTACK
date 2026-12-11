-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: 127.0.0.1    Database: ecom_payment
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
-- Current Database: `ecom_payment`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `ecom_payment` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `ecom_payment`;

--
-- Table structure for table `Payments`
--

DROP TABLE IF EXISTS `Payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Payments` (
  `Id` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `OrderId` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `UserId` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `Amount` decimal(12,2) NOT NULL,
  `Currency` varchar(3) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Method` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Status` varchar(24) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `TransactionRef` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `FailureReason` varchar(300) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `RefundedAmount` decimal(12,2) NOT NULL,
  `CreatedAt` datetime(6) NOT NULL,
  `UpdatedAt` datetime(6) DEFAULT NULL,
  `IsDeleted` tinyint(1) NOT NULL,
  `DeletedAt` datetime(6) DEFAULT NULL,
  `ConcurrencyStamp` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `IX_Payments_OrderId` (`OrderId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Payments`
--

LOCK TABLES `Payments` WRITE;
/*!40000 ALTER TABLE `Payments` DISABLE KEYS */;
INSERT INTO `Payments` VALUES ('0a7565f5-9fd4-42f7-9378-8d115284219e','dc7e632e-9215-4443-9fa5-3522a7715f9b','08df55c5-640b-417e-8714-b78ace151b16',979.00,'INR','card','Failed',NULL,'card payment was declined by the issuer',0.00,'2026-12-09 07:58:21.409751',NULL,0,NULL,'7eda3c69-b725-4615-badf-e368288e8475'),('260f06bd-f520-4393-bceb-ac96c6aad2e3','649677dd-ad4e-45d0-848e-79ce265ee4bb','08df55ca-1c8c-4705-8b29-67d368f588c3',9228.00,'INR','card','PartiallyRefunded','ch_bbeab640c2c843c790d9d7fed',NULL,8525.27,'2026-12-09 07:58:12.699561','2026-12-09 07:59:03.500038',0,NULL,'ce67abdd-2ce3-43ad-9246-2a6b12caff74'),('31ccf022-cf26-4b75-9685-ec74653002ce','41391d7b-4891-47d0-a65a-611190aa2d6d','08df55cb-0483-42ff-89af-f809f2b74909',9228.00,'INR','card','PartiallyRefunded','ch_a389c27b50aa45d092f4ce6e4',NULL,8525.27,'2026-12-09 08:04:24.119419','2026-12-09 08:04:48.901421',0,NULL,'42621000-2f7b-4e3e-9515-73e302a4c32d'),('404a4089-64db-4355-b785-1bf132d825f2','f6a218f5-da6f-490d-a638-8f012ca071b2','08df55c5-640b-417e-8714-b78ace151b16',979.00,'INR','upi','Refunded','upi_cfc9b330ae9749869213b57d',NULL,979.00,'2026-12-09 08:22:10.413415','2026-12-09 08:22:12.580187',0,NULL,'f730c2cd-3f15-4bd0-a57a-ec46da678cff'),('6027def6-b888-434c-b52e-3323486dc34e','0aacd334-b85b-4ddb-82e2-57b38afabca6','08df55c5-640b-417e-8714-b78ace151b16',979.00,'INR','upi','Refunded','upi_de9f053015de4f0ca1bed060',NULL,979.00,'2026-12-09 07:58:25.129021','2026-12-09 07:58:26.906828',0,NULL,'4200741a-32db-49c2-91a1-18f14737d6fa'),('634b3816-58a6-43f8-ab94-e6a4d45aed01','887efce2-1a14-4cd3-836f-a4666d3568af','08df55c5-640b-417e-8714-b78ace151b16',979.00,'INR','upi','Refunded','upi_9760d61e6cbf4996995ec816',NULL,979.00,'2026-12-09 08:04:32.520714','2026-12-09 08:04:34.707346',0,NULL,'7078d5a9-5a53-4071-af5d-9567a1aa206d'),('77d3a03f-ab13-493e-b1f5-a5327a391cd6','491b1f3d-c7a7-4566-a042-a51597986468','08df55cd-7b90-41d7-89da-a0dea4beacf2',9228.00,'INR','card','PartiallyRefunded','ch_f2aaca76a05541a09dc22379b',NULL,8525.27,'2026-12-09 08:22:03.042463','2026-12-09 08:22:17.811254',0,NULL,'0a0a51c4-252c-4c3e-9b9b-a2f77ad0a266'),('7a24bde8-6183-4ece-9f52-8ab44b7cbcdd','4e2afc11-0184-4f03-8d2e-0d1ffbbc93d5','08df55c5-640b-417e-8714-b78ace151b16',979.00,'INR','card','Failed',NULL,'card payment was declined by the issuer',0.00,'2026-12-09 08:04:28.013769',NULL,0,NULL,'c84f4098-5427-4129-aed6-bd406e798821'),('886af81b-ec73-496b-84d2-99a333442b8a','64d42cba-ef08-43b8-9de1-177f23fda2df','08df55ca-bfc7-4ee6-860f-0b54f105ca54',9228.00,'INR','card','PartiallyRefunded','ch_0c990bf914684673922256c54',NULL,8525.27,'2026-12-09 08:02:44.773589','2026-12-09 08:03:02.471868',0,NULL,'d1afcae9-c22b-4f78-8c45-ca41d7fdfd42'),('9073b5fb-856f-4b79-9f5d-233f2f95a508','d71acaca-ebf5-4d3c-a503-df4ab2330d9a','08df55c5-640b-417e-8714-b78ace151b16',979.00,'INR','card','Failed',NULL,'card payment was declined by the issuer',0.00,'2026-12-09 08:02:51.233937',NULL,0,NULL,'9c7ebeae-5fba-46d9-a250-be57483db396'),('a07bc893-9ecd-4283-9e55-c4af8d0978a0','bf9b2856-81d6-4cd2-b4db-3a7240edc35f','08df55c5-640b-417e-8714-b78ace151b16',67017.00,'INR','card','Failed',NULL,'card payment was declined by the issuer',0.00,'2026-12-09 08:22:06.893872',NULL,0,NULL,'c10bd966-1c25-44cd-9607-6efd1368face'),('e4c038b7-88ae-4ae9-86f4-12e2c1c436f6','88a744f9-823d-40ca-98c5-aa2c43e1d8cc','08df55c5-640b-417e-8714-b78ace151b16',979.00,'INR','upi','Refunded','upi_73f43eb786c44e5089d76a7d',NULL,979.00,'2026-12-09 08:02:54.698998','2026-12-09 08:02:56.540918',0,NULL,'67cfe9cb-e8c7-4ed1-b961-2faef14c23f2');
/*!40000 ALTER TABLE `Payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Refunds`
--

DROP TABLE IF EXISTS `Refunds`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Refunds` (
  `Id` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `PaymentId` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `ReturnId` char(36) CHARACTER SET ascii COLLATE ascii_general_ci DEFAULT NULL,
  `Amount` decimal(12,2) NOT NULL,
  `Reason` varchar(300) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Reference` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `CreatedAt` datetime(6) NOT NULL,
  `UpdatedAt` datetime(6) DEFAULT NULL,
  `IsDeleted` tinyint(1) NOT NULL,
  `DeletedAt` datetime(6) DEFAULT NULL,
  `ConcurrencyStamp` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  PRIMARY KEY (`Id`),
  KEY `IX_Refunds_PaymentId` (`PaymentId`),
  CONSTRAINT `FK_Refunds_Payments_PaymentId` FOREIGN KEY (`PaymentId`) REFERENCES `Payments` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Refunds`
--

LOCK TABLES `Refunds` WRITE;
/*!40000 ALTER TABLE `Refunds` DISABLE KEYS */;
INSERT INTO `Refunds` VALUES ('2e096c98-aa1a-4f9b-864c-6f98c4463c8d','e4c038b7-88ae-4ae9-86f4-12e2c1c436f6','f3073658-22a2-434a-81d3-128616bd9a02',979.00,'Order cancelled','rf_upi_a25e523871974b30a8083','2026-12-09 08:02:56.540918',NULL,0,NULL,'b178b5d4-7816-4a85-9554-81c4153ae8b2'),('346fcd40-ac5d-49d2-b012-bcc83b118ecc','634b3816-58a6-43f8-ab94-e6a4d45aed01','40e48ec3-1a9b-4e14-a4ec-2fa1fd642378',979.00,'Order cancelled','rf_upi_5ed950b2b2c74cacbde70','2026-12-09 08:04:34.707346',NULL,0,NULL,'4ef9ac7a-aaf0-46ad-82b9-699b129869e7'),('477f9074-0155-4de4-bc4d-1d4100af3521','404a4089-64db-4355-b785-1bf132d825f2','53d95d73-1451-4bf0-b7dc-266a5abb8c16',979.00,'Order cancelled','rf_upi_77d79a0c817342c6837ce','2026-12-09 08:22:12.580187',NULL,0,NULL,'3fca6941-b2c9-487a-8416-17dfd069ca77'),('7922c891-f597-4242-a53e-02d57048dbcf','6027def6-b888-434c-b52e-3323486dc34e','fa2e9875-aa0c-446b-bcaa-c4e3a908137a',979.00,'Order cancelled','rf_upi_0d209c099dd64b35bcc41','2026-12-09 07:58:26.906828',NULL,0,NULL,'6abd7984-3e98-4f1b-baec-93126c0f3e00'),('a8cd5c17-abf5-4f4e-b9d1-99a65b907936','77d3a03f-ab13-493e-b1f5-a5327a391cd6','53811db5-009b-45ba-871d-cdbd3552a26b',8525.27,'Customer return','rf_ch_6043d13a8369451c88289c','2026-12-09 08:22:17.811254',NULL,0,NULL,'9bc65dd2-0da1-456d-95eb-5a6297e1d99b'),('b04e1ef3-3c5a-440d-b021-2393d9e96235','260f06bd-f520-4393-bceb-ac96c6aad2e3','f1a727f3-5619-4bbe-aeea-aaaa0349e41c',8525.27,'Customer return','rf_ch_8572cc07c8334a8583e215','2026-12-09 07:59:03.500038',NULL,0,NULL,'7b06186c-8dd7-4b84-aa8d-92ea81e1c85a'),('d620943f-cd25-41d8-b61e-fe53f6d1b77f','31ccf022-cf26-4b75-9685-ec74653002ce','f0a64910-fb1d-4aad-a2c1-7ef2e4887b05',8525.27,'Customer return','rf_ch_9b6140627fdf4131b91085','2026-12-09 08:04:48.901421',NULL,0,NULL,'65608bfd-6f3b-4f8d-a04b-c7d2a4fea66b'),('ed9ed473-6bf3-46ad-8674-5c029ccbdf48','886af81b-ec73-496b-84d2-99a333442b8a','b129e742-9f83-4649-a310-bf263d8969e7',8525.27,'Customer return','rf_ch_44505033fbc24785857d92','2026-12-09 08:03:02.471868',NULL,0,NULL,'f21abf48-9913-423b-ad33-ad8177868385');
/*!40000 ALTER TABLE `Refunds` ENABLE KEYS */;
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
INSERT INTO `__EFMigrationsHistory` VALUES ('20261209074000_InitialCreate','8.0.10');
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
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `inbox_messages`
--

LOCK TABLES `inbox_messages` WRITE;
/*!40000 ALTER TABLE `inbox_messages` DISABLE KEYS */;
INSERT INTO `inbox_messages` VALUES (1,'f146343a-9a14-4877-92f0-fdd4f4d25195','payment.commands','ProcessPaymentCommand','2026-12-09 07:58:11.855824'),(2,'e9527522-f50e-4f76-952e-a89259afb552','payment.commands','ProcessPaymentCommand','2026-12-09 07:58:21.386273'),(3,'b6f44ea5-cfee-405b-95ca-2c6cf0fd3759','payment.commands','ProcessPaymentCommand','2026-12-09 07:58:24.639725'),(4,'38a5ff82-286d-49f5-a9a9-19504a16fd35','payment.commands','RefundPaymentCommand','2026-12-09 07:58:26.775384'),(5,'60a63066-e6a9-41ed-9932-0011bf0f24d8','payment.commands','RefundPaymentCommand','2026-12-09 07:59:03.495075'),(6,'b16fda7c-88ac-4a49-b174-3c8d9e33617b','payment.commands','ProcessPaymentCommand','2026-12-09 08:02:44.227859'),(7,'a7de0d3c-eb70-462b-bf29-819358296e22','payment.commands','ProcessPaymentCommand','2026-12-09 08:02:51.213759'),(8,'2524c9ae-d7fd-43b4-83af-3562fc309ac9','payment.commands','ProcessPaymentCommand','2026-12-09 08:02:54.392471'),(9,'fc805759-77e2-414a-9363-a5abf0f83753','payment.commands','RefundPaymentCommand','2026-12-09 08:02:56.448358'),(10,'b5dc7e38-13bc-42cd-95c1-c6a26de3e698','payment.commands','RefundPaymentCommand','2026-12-09 08:03:02.462770'),(11,'6c346f3f-30d6-4c6f-8c26-a8509a002528','payment.commands','ProcessPaymentCommand','2026-12-09 08:04:23.978090'),(12,'3e26a6c5-3731-4de4-9bc1-01b699c8fbd0','payment.commands','ProcessPaymentCommand','2026-12-09 08:04:28.009663'),(13,'feb252c0-dce5-40dc-a82b-3b4f170433d8','payment.commands','ProcessPaymentCommand','2026-12-09 08:04:32.122602'),(14,'88744ba3-7ad9-4777-ac00-c80070d984f3','payment.commands','RefundPaymentCommand','2026-12-09 08:04:34.672170'),(15,'0012d313-9858-437d-a2f1-509de96d54c5','payment.commands','RefundPaymentCommand','2026-12-09 08:04:48.899124'),(16,'2f449f5a-df5c-4cbc-a4f5-0efe4c98c82b','payment.commands','ProcessPaymentCommand','2026-12-09 08:22:02.901695'),(17,'1c439b89-d265-470e-9bae-e6ae09e9bf16','payment.commands','ProcessPaymentCommand','2026-12-09 08:22:06.889111'),(18,'a43206b9-3b78-4fcf-9cc8-8d60594a8af4','payment.commands','ProcessPaymentCommand','2026-12-09 08:22:10.004714'),(19,'2c117efc-6ff1-40ac-984e-e2f17b69be72','payment.commands','RefundPaymentCommand','2026-12-09 08:22:12.541878'),(20,'1d39a38f-5ee4-4bdd-b2a8-5c742b110c00','payment.commands','RefundPaymentCommand','2026-12-09 08:22:17.808355');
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
INSERT INTO `outbox_messages` VALUES ('064b8557-2f5d-4ed3-aad6-a45d8bd61913','rabbit','ecom.replies','order.saga','PaymentRefunded','{\"OrderId\":\"f6a218f5-da6f-490d-a638-8f012ca071b2\",\"ReturnId\":\"53d95d73-1451-4bf0-b7dc-266a5abb8c16\",\"PaymentId\":\"404a4089-64db-4355-b785-1bf132d825f2\",\"Amount\":979.00,\"MessageId\":\"064b8557-2f5d-4ed3-aad6-a45d8bd61913\",\"OccurredOn\":\"2026-12-09T08:22:12.577366Z\",\"CorrelationId\":\"aca24245b3b647f78f44f018f55f7c0b\"}','aca24245b3b647f78f44f018f55f7c0b','2026-12-09 08:22:12.580078','2026-12-09 08:22:12.792609',0,'2026-12-09 08:22:12.580078',NULL),('0cf86028-8996-468f-9f01-16758c7b7ec6','rabbit','ecom.replies','order.saga','PaymentRefunded','{\"OrderId\":\"491b1f3d-c7a7-4566-a042-a51597986468\",\"ReturnId\":\"53811db5-009b-45ba-871d-cdbd3552a26b\",\"PaymentId\":\"77d3a03f-ab13-493e-b1f5-a5327a391cd6\",\"Amount\":8525.27,\"MessageId\":\"0cf86028-8996-468f-9f01-16758c7b7ec6\",\"OccurredOn\":\"2026-12-09T08:22:17.8110492Z\",\"CorrelationId\":\"07b069edb6a2470288d0b33ca9c08423\"}','07b069edb6a2470288d0b33ca9c08423','2026-12-09 08:22:17.811165','2026-12-09 08:22:17.820760',0,'2026-12-09 08:22:17.811165',NULL),('31b84a13-9f84-4974-afa5-9bf12c226be7','rabbit','ecom.replies','order.saga','PaymentRefunded','{\"OrderId\":\"0aacd334-b85b-4ddb-82e2-57b38afabca6\",\"ReturnId\":\"fa2e9875-aa0c-446b-bcaa-c4e3a908137a\",\"PaymentId\":\"6027def6-b888-434c-b52e-3323486dc34e\",\"Amount\":979.00,\"MessageId\":\"31b84a13-9f84-4974-afa5-9bf12c226be7\",\"OccurredOn\":\"2026-12-09T07:58:26.8979855Z\",\"CorrelationId\":\"286694d338d04d15af1dda95eca3fde5\"}','286694d338d04d15af1dda95eca3fde5','2026-12-09 07:58:26.906584','2026-12-09 07:58:27.255209',0,'2026-12-09 07:58:26.906585',NULL),('326c39fe-4b69-49a6-89f8-76dc5bd4ee2b','rabbit','ecom.replies','order.saga','PaymentFailed','{\"OrderId\":\"d71acaca-ebf5-4d3c-a503-df4ab2330d9a\",\"Reason\":\"card payment was declined by the issuer\",\"MessageId\":\"326c39fe-4b69-49a6-89f8-76dc5bd4ee2b\",\"OccurredOn\":\"2026-12-09T08:02:51.2235985Z\",\"CorrelationId\":\"dd33b35824ef46de90fd3d3d5e919faf\"}','dd33b35824ef46de90fd3d3d5e919faf','2026-12-09 08:02:51.232874','2026-12-09 08:02:51.331589',0,'2026-12-09 08:02:51.232874',NULL),('37117e16-7d8a-44a2-8e25-0c7f481aacb1','rabbit','ecom.replies','order.saga','PaymentRefunded','{\"OrderId\":\"88a744f9-823d-40ca-98c5-aa2c43e1d8cc\",\"ReturnId\":\"f3073658-22a2-434a-81d3-128616bd9a02\",\"PaymentId\":\"e4c038b7-88ae-4ae9-86f4-12e2c1c436f6\",\"Amount\":979.00,\"MessageId\":\"37117e16-7d8a-44a2-8e25-0c7f481aacb1\",\"OccurredOn\":\"2026-12-09T08:02:56.5340402Z\",\"CorrelationId\":\"759d65ae9cf04c028610442f4d355334\"}','759d65ae9cf04c028610442f4d355334','2026-12-09 08:02:56.540714','2026-12-09 08:02:56.922506',0,'2026-12-09 08:02:56.540714',NULL),('3b9a4736-9193-49e9-82f3-ffc3ceb38f55','rabbit','ecom.replies','order.saga','PaymentFailed','{\"OrderId\":\"dc7e632e-9215-4443-9fa5-3522a7715f9b\",\"Reason\":\"card payment was declined by the issuer\",\"MessageId\":\"3b9a4736-9193-49e9-82f3-ffc3ceb38f55\",\"OccurredOn\":\"2026-12-09T07:58:21.3981214Z\",\"CorrelationId\":\"c1d4e5a9aebd48a0b2f074214f1f375d\"}','c1d4e5a9aebd48a0b2f074214f1f375d','2026-12-09 07:58:21.408401','2026-12-09 07:58:21.674875',0,'2026-12-09 07:58:21.408401',NULL),('40e49731-2f62-4168-9237-462b717babe7','rabbit','ecom.replies','order.saga','PaymentRefunded','{\"OrderId\":\"887efce2-1a14-4cd3-836f-a4666d3568af\",\"ReturnId\":\"40e48ec3-1a9b-4e14-a4ec-2fa1fd642378\",\"PaymentId\":\"634b3816-58a6-43f8-ab94-e6a4d45aed01\",\"Amount\":979.00,\"MessageId\":\"40e49731-2f62-4168-9237-462b717babe7\",\"OccurredOn\":\"2026-12-09T08:04:34.7048174Z\",\"CorrelationId\":\"1ddb8cca0bc942428c3bfee77958fb41\"}','1ddb8cca0bc942428c3bfee77958fb41','2026-12-09 08:04:34.707244','2026-12-09 08:04:35.064576',0,'2026-12-09 08:04:34.707244',NULL),('55a40a15-7dc2-470d-b61e-bba8b831c9f5','rabbit','ecom.replies','order.saga','PaymentSucceeded','{\"OrderId\":\"88a744f9-823d-40ca-98c5-aa2c43e1d8cc\",\"PaymentId\":\"e4c038b7-88ae-4ae9-86f4-12e2c1c436f6\",\"TransactionRef\":\"upi_73f43eb786c44e5089d76a7d\",\"MessageId\":\"55a40a15-7dc2-470d-b61e-bba8b831c9f5\",\"OccurredOn\":\"2026-12-09T08:02:54.6984384Z\",\"CorrelationId\":\"f0452d04993a45f38af1459a12dc73da\"}','f0452d04993a45f38af1459a12dc73da','2026-12-09 08:02:54.698559','2026-12-09 08:02:54.884945',0,'2026-12-09 08:02:54.698559',NULL),('5c77a6d1-e7f2-4d3a-a08a-876e317fffac','rabbit','ecom.replies','order.saga','PaymentSucceeded','{\"OrderId\":\"491b1f3d-c7a7-4566-a042-a51597986468\",\"PaymentId\":\"77d3a03f-ab13-493e-b1f5-a5327a391cd6\",\"TransactionRef\":\"ch_f2aaca76a05541a09dc22379b\",\"MessageId\":\"5c77a6d1-e7f2-4d3a-a08a-876e317fffac\",\"OccurredOn\":\"2026-12-09T08:22:03.0158881Z\",\"CorrelationId\":\"851bb367576946549fc345e1170d4eda\"}','851bb367576946549fc345e1170d4eda','2026-12-09 08:22:03.020236','2026-12-09 08:22:03.205984',0,'2026-12-09 08:22:03.020261',NULL),('a5196f48-0f04-42a2-8469-5eb2eba3dcd5','rabbit','ecom.replies','order.saga','PaymentFailed','{\"OrderId\":\"4e2afc11-0184-4f03-8d2e-0d1ffbbc93d5\",\"Reason\":\"card payment was declined by the issuer\",\"MessageId\":\"a5196f48-0f04-42a2-8469-5eb2eba3dcd5\",\"OccurredOn\":\"2026-12-09T08:04:28.0114655Z\",\"CorrelationId\":\"1c29a46aa5374932a00ff5998014e7a0\"}','1c29a46aa5374932a00ff5998014e7a0','2026-12-09 08:04:28.013446','2026-12-09 08:04:28.510383',0,'2026-12-09 08:04:28.013446',NULL),('a54ca9c9-c328-4230-8170-9001ae6876ee','rabbit','ecom.replies','order.saga','PaymentSucceeded','{\"OrderId\":\"f6a218f5-da6f-490d-a638-8f012ca071b2\",\"PaymentId\":\"404a4089-64db-4355-b785-1bf132d825f2\",\"TransactionRef\":\"upi_cfc9b330ae9749869213b57d\",\"MessageId\":\"a54ca9c9-c328-4230-8170-9001ae6876ee\",\"OccurredOn\":\"2026-12-09T08:22:10.4129605Z\",\"CorrelationId\":\"0cabe5de6879443e8d1772fc37c23001\"}','0cabe5de6879443e8d1772fc37c23001','2026-12-09 08:22:10.413058','2026-12-09 08:22:10.778039',0,'2026-12-09 08:22:10.413058',NULL),('b010f35f-8bd5-41e7-8114-1526a8189525','rabbit','ecom.replies','order.saga','PaymentSucceeded','{\"OrderId\":\"64d42cba-ef08-43b8-9de1-177f23fda2df\",\"PaymentId\":\"886af81b-ec73-496b-84d2-99a333442b8a\",\"TransactionRef\":\"ch_0c990bf914684673922256c54\",\"MessageId\":\"b010f35f-8bd5-41e7-8114-1526a8189525\",\"OccurredOn\":\"2026-12-09T08:02:44.6954306Z\",\"CorrelationId\":\"51e8094015ae451daba157269a3ff696\"}','51e8094015ae451daba157269a3ff696','2026-12-09 08:02:44.706498','2026-12-09 08:02:45.239570',0,'2026-12-09 08:02:44.706580',NULL),('bb70ac01-5c96-4fb3-af3b-b62d91dcf1f0','rabbit','ecom.replies','order.saga','PaymentSucceeded','{\"OrderId\":\"41391d7b-4891-47d0-a65a-611190aa2d6d\",\"PaymentId\":\"31ccf022-cf26-4b75-9685-ec74653002ce\",\"TransactionRef\":\"ch_a389c27b50aa45d092f4ce6e4\",\"MessageId\":\"bb70ac01-5c96-4fb3-af3b-b62d91dcf1f0\",\"OccurredOn\":\"2026-12-09T08:04:24.093774Z\",\"CorrelationId\":\"7eacea0ebfee4437b86bd56a77d2d2fc\"}','7eacea0ebfee4437b86bd56a77d2d2fc','2026-12-09 08:04:24.098135','2026-12-09 08:04:24.464607',0,'2026-12-09 08:04:24.098161',NULL),('bc621666-9845-4f52-975a-095d02b91a91','rabbit','ecom.replies','order.saga','PaymentSucceeded','{\"OrderId\":\"0aacd334-b85b-4ddb-82e2-57b38afabca6\",\"PaymentId\":\"6027def6-b888-434c-b52e-3323486dc34e\",\"TransactionRef\":\"upi_de9f053015de4f0ca1bed060\",\"MessageId\":\"bc621666-9845-4f52-975a-095d02b91a91\",\"OccurredOn\":\"2026-12-09T07:58:25.1279629Z\",\"CorrelationId\":\"cae03420ed234988b904453d34ee4cd8\"}','cae03420ed234988b904453d34ee4cd8','2026-12-09 07:58:25.128215','2026-12-09 07:58:25.220595',0,'2026-12-09 07:58:25.128215',NULL),('d115e621-f7c3-4ff6-8418-1fc39c9db6a6','rabbit','ecom.replies','order.saga','PaymentRefunded','{\"OrderId\":\"649677dd-ad4e-45d0-848e-79ce265ee4bb\",\"ReturnId\":\"f1a727f3-5619-4bbe-aeea-aaaa0349e41c\",\"PaymentId\":\"260f06bd-f520-4393-bceb-ac96c6aad2e3\",\"Amount\":8525.27,\"MessageId\":\"d115e621-f7c3-4ff6-8418-1fc39c9db6a6\",\"OccurredOn\":\"2026-12-09T07:59:03.4997008Z\",\"CorrelationId\":\"5ec866780fef4e8ca64fb08d34ae4e3b\"}','5ec866780fef4e8ca64fb08d34ae4e3b','2026-12-09 07:59:03.499855','2026-12-09 07:59:03.952991',0,'2026-12-09 07:59:03.499855',NULL),('e31bbb2b-5de7-40cd-b6a0-fb19b2d909c7','rabbit','ecom.replies','order.saga','PaymentSucceeded','{\"OrderId\":\"649677dd-ad4e-45d0-848e-79ce265ee4bb\",\"PaymentId\":\"260f06bd-f520-4393-bceb-ac96c6aad2e3\",\"TransactionRef\":\"ch_bbeab640c2c843c790d9d7fed\",\"MessageId\":\"e31bbb2b-5de7-40cd-b6a0-fb19b2d909c7\",\"OccurredOn\":\"2026-12-09T07:58:12.5573344Z\",\"CorrelationId\":\"30263e1eb8b8468a8b102722f447e206\"}','30263e1eb8b8468a8b102722f447e206','2026-12-09 07:58:12.577542','2026-12-09 07:58:13.508359',0,'2026-12-09 07:58:12.577730',NULL),('ec22d7e1-5983-4866-89cb-09376e706152','rabbit','ecom.replies','order.saga','PaymentRefunded','{\"OrderId\":\"64d42cba-ef08-43b8-9de1-177f23fda2df\",\"ReturnId\":\"b129e742-9f83-4649-a310-bf263d8969e7\",\"PaymentId\":\"886af81b-ec73-496b-84d2-99a333442b8a\",\"Amount\":8525.27,\"MessageId\":\"ec22d7e1-5983-4866-89cb-09376e706152\",\"OccurredOn\":\"2026-12-09T08:03:02.4714197Z\",\"CorrelationId\":\"827e430c9f7642ddb657a51bbbde3ee1\"}','827e430c9f7642ddb657a51bbbde3ee1','2026-12-09 08:03:02.471662','2026-12-09 08:03:02.981100',0,'2026-12-09 08:03:02.471662',NULL),('eef847f5-5b92-42be-8eb6-aa09856d22d4','rabbit','ecom.replies','order.saga','PaymentRefunded','{\"OrderId\":\"41391d7b-4891-47d0-a65a-611190aa2d6d\",\"ReturnId\":\"f0a64910-fb1d-4aad-a2c1-7ef2e4887b05\",\"PaymentId\":\"31ccf022-cf26-4b75-9685-ec74653002ce\",\"Amount\":8525.27,\"MessageId\":\"eef847f5-5b92-42be-8eb6-aa09856d22d4\",\"OccurredOn\":\"2026-12-09T08:04:48.9012591Z\",\"CorrelationId\":\"da252a1647dc4016a9d1caab4bec332c\"}','da252a1647dc4016a9d1caab4bec332c','2026-12-09 08:04:48.901344','2026-12-09 08:04:49.111521',0,'2026-12-09 08:04:48.901345',NULL),('f05159ab-9046-4f01-a310-8f181cfa333b','rabbit','ecom.replies','order.saga','PaymentSucceeded','{\"OrderId\":\"887efce2-1a14-4cd3-836f-a4666d3568af\",\"PaymentId\":\"634b3816-58a6-43f8-ab94-e6a4d45aed01\",\"TransactionRef\":\"upi_9760d61e6cbf4996995ec816\",\"MessageId\":\"f05159ab-9046-4f01-a310-8f181cfa333b\",\"OccurredOn\":\"2026-12-09T08:04:32.5203483Z\",\"CorrelationId\":\"bef315461f244c32839033c234e84aae\"}','bef315461f244c32839033c234e84aae','2026-12-09 08:04:32.520438','2026-12-09 08:04:33.041634',0,'2026-12-09 08:04:32.520438',NULL),('f1321541-aa78-470d-826d-de04d1192d6c','rabbit','ecom.replies','order.saga','PaymentFailed','{\"OrderId\":\"bf9b2856-81d6-4cd2-b4db-3a7240edc35f\",\"Reason\":\"card payment was declined by the issuer\",\"MessageId\":\"f1321541-aa78-470d-826d-de04d1192d6c\",\"OccurredOn\":\"2026-12-09T08:22:06.891072Z\",\"CorrelationId\":\"2ec1efa8552e4aacb4a78d9ce547dff3\"}','2ec1efa8552e4aacb4a78d9ce547dff3','2026-12-09 08:22:06.893531','2026-12-09 08:22:07.258327',0,'2026-12-09 08:22:06.893531',NULL);
/*!40000 ALTER TABLE `outbox_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'ecom_payment'
--

--
-- Dumping routines for database 'ecom_payment'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-09 13:55:12
