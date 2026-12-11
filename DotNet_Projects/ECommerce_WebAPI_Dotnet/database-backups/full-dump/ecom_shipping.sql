-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: 127.0.0.1    Database: ecom_shipping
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
-- Current Database: `ecom_shipping`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `ecom_shipping` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `ecom_shipping`;

--
-- Table structure for table `ShipmentEvents`
--

DROP TABLE IF EXISTS `ShipmentEvents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ShipmentEvents` (
  `Id` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `ShipmentId` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `Status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Note` varchar(300) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `CreatedAt` datetime(6) NOT NULL,
  `UpdatedAt` datetime(6) DEFAULT NULL,
  `IsDeleted` tinyint(1) NOT NULL,
  `DeletedAt` datetime(6) DEFAULT NULL,
  `ConcurrencyStamp` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  PRIMARY KEY (`Id`),
  KEY `IX_ShipmentEvents_ShipmentId` (`ShipmentId`),
  CONSTRAINT `FK_ShipmentEvents_Shipments_ShipmentId` FOREIGN KEY (`ShipmentId`) REFERENCES `Shipments` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ShipmentEvents`
--

LOCK TABLES `ShipmentEvents` WRITE;
/*!40000 ALTER TABLE `ShipmentEvents` DISABLE KEYS */;
INSERT INTO `ShipmentEvents` VALUES ('13e2d1b7-0d3f-4f31-9aed-2ed0d6a233ba','a54fa4e0-3a56-4727-8dbb-426505752acd','Packed','e2e','2026-12-09 08:04:35.422737',NULL,0,NULL,'43704981-09a4-4635-9a51-4de14b2a1e97'),('26236254-49e4-4c67-bbdf-68d88a4574ed','390ef9a5-e709-4c4c-9c7a-32675c20c6a6','OutForDelivery','e2e','2026-12-09 07:58:28.945335',NULL,0,NULL,'da452195-ec4a-407d-9fb3-9a910fefd60a'),('276e114a-d8b7-4157-a803-af16ca3136d0','a54fa4e0-3a56-4727-8dbb-426505752acd','OutForDelivery','e2e','2026-12-09 08:04:35.448076',NULL,0,NULL,'4f9f7360-f3ae-4b48-b53b-8522cf531df1'),('2807e28f-70bc-42a0-ba6b-76c3499798cd','e5909710-3e88-4bcb-a350-ad19a15096e2','Created','Shipment created','2026-12-09 08:22:03.548131',NULL,0,NULL,'22147053-619e-4d57-b7fb-21b6fd32b00d'),('34be9da2-97f5-4ea3-a9df-43e0ab0420c8','a54fa4e0-3a56-4727-8dbb-426505752acd','Created','Shipment created','2026-12-09 08:04:25.138753',NULL,0,NULL,'81660f41-7f71-415c-8749-e1a0687cb9e7'),('4375c734-4781-43e8-9b91-7e8e0c16cfa4','8b7e3cdb-919a-4a98-8a3a-78b61a419bde','Created','Shipment created','2026-12-09 08:22:11.018685',NULL,0,NULL,'e1ce50ab-d16e-4dc3-ac39-0b7a3dddc46d'),('4a1d0e67-c432-44d4-9af2-59731f1efae5','a54fa4e0-3a56-4727-8dbb-426505752acd','Shipped','e2e','2026-12-09 08:04:35.437879',NULL,0,NULL,'26548dc3-fcf3-41e1-bd70-8f2e7c49e88f'),('535ea978-d8f6-4bf8-8bd9-d665adb14411','390ef9a5-e709-4c4c-9c7a-32675c20c6a6','Created','Shipment created','2026-12-09 07:58:14.847156',NULL,0,NULL,'1325c4a5-0acc-4547-829a-b56971a16fe9'),('6fc6d356-5648-46e2-9289-4eebaad3d23b','f10156b3-8e01-4bc5-bb8b-c7979cd79bf1','Delivered','e2e','2026-12-09 08:02:58.455416',NULL,0,NULL,'9a39bdb5-f42f-4fe8-831a-68a381c7bd6f'),('79bd27fc-e967-4bd2-b340-82ed76b21262','e5909710-3e88-4bcb-a350-ad19a15096e2','OutForDelivery','e2e','2026-12-09 08:22:13.404935',NULL,0,NULL,'87e21e61-1032-4165-993f-ad1ad6801ae0'),('9147e236-ff39-45ed-9fbc-6f8172232a4d','f10156b3-8e01-4bc5-bb8b-c7979cd79bf1','Shipped','e2e','2026-12-09 08:02:58.414665',NULL,0,NULL,'6bcabb22-bbf5-4c85-b989-59fae0eb27cf'),('946363bf-6a35-4a4c-8719-d2bbe6366465','390ef9a5-e709-4c4c-9c7a-32675c20c6a6','Delivered','e2e','2026-12-09 07:58:28.972138',NULL,0,NULL,'4d3a5371-f542-4a5e-a3b1-56b25eab6933'),('987dd2ad-4803-4746-ad4e-e3034618d135','7245db1c-b0ce-4b6e-af21-4d6fc977f3a1','Created','Shipment created','2026-12-09 07:58:25.681313',NULL,0,NULL,'10268b7a-a859-4a64-928f-101ad7031f28'),('9bff35e8-4708-423e-9e31-8a7c407c4191','f10156b3-8e01-4bc5-bb8b-c7979cd79bf1','Packed','e2e','2026-12-09 08:02:58.369492',NULL,0,NULL,'b7331d80-cf7c-4d2a-91ea-98f00549c795'),('9fe65bab-c180-4137-b1c0-1ff30f88ab45','f10156b3-8e01-4bc5-bb8b-c7979cd79bf1','OutForDelivery','e2e','2026-12-09 08:02:58.436396',NULL,0,NULL,'fd62d96b-80a4-4d5b-8d70-6cdfb9e27845'),('a2d79e26-e817-44f0-af5a-f05d3303b214','390ef9a5-e709-4c4c-9c7a-32675c20c6a6','Shipped','e2e','2026-12-09 07:58:28.917015',NULL,0,NULL,'a964a337-d039-4971-9c38-09a36903b98a'),('b4bf5d4c-8072-464f-b106-a265a993a5cf','d6b2bb57-058f-4a34-8845-292dd1887373','Created','Shipment created','2026-12-09 08:04:33.139636',NULL,0,NULL,'8e7656f0-0264-4720-80a4-bfc974c14124'),('ba4b4cfd-2e04-4b86-b92f-5670ceb8edb1','f10156b3-8e01-4bc5-bb8b-c7979cd79bf1','Created','Shipment created','2026-12-09 08:02:46.364587',NULL,0,NULL,'6b692646-7098-42b2-9f3d-1805bb61dd35'),('c7330e80-74c4-4c0c-a4af-b649d223c770','f2bf0417-ce26-45c2-ab54-382fdb554626','Created','Shipment created','2026-12-09 08:02:54.906036',NULL,0,NULL,'20b8b2e3-03b5-42cf-a69a-f6df0c1f4ccf'),('c859a96e-f8c6-4c74-bf87-09d0c8aeeaf3','390ef9a5-e709-4c4c-9c7a-32675c20c6a6','Packed','e2e','2026-12-09 07:58:28.865191',NULL,0,NULL,'a7dd383f-b7b7-4dd9-a7f8-27c4578d77ea'),('e8a7e4a1-dc4b-44f2-be92-7d6de9184253','e5909710-3e88-4bcb-a350-ad19a15096e2','Packed','e2e','2026-12-09 08:22:13.371276',NULL,0,NULL,'1e6c7e84-00c3-48a6-a634-91e3968773eb'),('f595bf89-ab00-4f19-9755-9a763a6bacb6','e5909710-3e88-4bcb-a350-ad19a15096e2','Shipped','e2e','2026-12-09 08:22:13.390263',NULL,0,NULL,'4e4c45da-7795-4b67-a35a-f3c004760a9d'),('fbfe84b1-4cfc-4b97-9bef-2da5350cb0bd','e5909710-3e88-4bcb-a350-ad19a15096e2','Delivered','e2e','2026-12-09 08:22:13.416475',NULL,0,NULL,'3054d6cd-dbdb-4f68-bb93-2cc4f3aa77db'),('fc12a38f-ebfc-41f1-8412-43d82edc39b3','a54fa4e0-3a56-4727-8dbb-426505752acd','Delivered','e2e','2026-12-09 08:04:35.457895',NULL,0,NULL,'a0f6a063-698d-4c18-9147-0e525f79430c');
/*!40000 ALTER TABLE `ShipmentEvents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Shipments`
--

DROP TABLE IF EXISTS `Shipments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Shipments` (
  `Id` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `OrderId` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `UserId` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `TrackingNumber` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Carrier` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ShippingMethod` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Cost` decimal(10,2) NOT NULL,
  `EstimatedDelivery` datetime(6) NOT NULL,
  `ShippedAt` datetime(6) DEFAULT NULL,
  `DeliveredAt` datetime(6) DEFAULT NULL,
  `Address_FullName` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Address_Line1` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Address_Line2` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `Address_City` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Address_State` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Address_PostalCode` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Address_Country` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Address_Phone` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `CreatedAt` datetime(6) NOT NULL,
  `UpdatedAt` datetime(6) DEFAULT NULL,
  `IsDeleted` tinyint(1) NOT NULL,
  `DeletedAt` datetime(6) DEFAULT NULL,
  `ConcurrencyStamp` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `IX_Shipments_OrderId` (`OrderId`),
  UNIQUE KEY `IX_Shipments_TrackingNumber` (`TrackingNumber`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Shipments`
--

LOCK TABLES `Shipments` WRITE;
/*!40000 ALTER TABLE `Shipments` DISABLE KEYS */;
INSERT INTO `Shipments` VALUES ('390ef9a5-e709-4c4c-9c7a-32675c20c6a6','649677dd-ad4e-45d0-848e-79ce265ee4bb','08df55ca-1c8c-4705-8b29-67d368f588c3','ECM261209825349','FedEx','express','Delivered',230.00,'2026-12-11 07:58:14.277935','2026-12-09 07:58:28.916273','2026-12-09 07:58:28.971360','Test Customer','12 MG Road',NULL,'Bengaluru','KA','560001','India','9999999999','2026-12-09 07:58:14.847156','2026-12-09 07:58:28.972138',0,NULL,'0c138a05-99af-4cc8-9622-ccc028e73512'),('7245db1c-b0ce-4b6e-af21-4d6fc977f3a1','0aacd334-b85b-4ddb-82e2-57b38afabca6','08df55c5-640b-417e-8714-b78ace151b16','ECM261209829979','BlueDart','standard','Created',80.00,'2026-12-14 07:58:25.674784',NULL,NULL,'Test Customer','12 MG Road',NULL,'Bengaluru','KA','560001','India','9999999999','2026-12-09 07:58:25.681313',NULL,0,NULL,'553ca3fb-4921-4548-a932-1bc86f8bfe11'),('8b7e3cdb-919a-4a98-8a3a-78b61a419bde','f6a218f5-da6f-490d-a638-8f012ca071b2','08df55c5-640b-417e-8714-b78ace151b16','ECM261209466278','BlueDart','standard','Created',80.00,'2026-12-14 08:22:11.017987',NULL,NULL,'Test Customer','12 MG Road',NULL,'Bengaluru','KA','560001','India','9999999999','2026-12-09 08:22:11.018685',NULL,0,NULL,'db48422a-bc06-468e-8113-6ed20ef65cf6'),('a54fa4e0-3a56-4727-8dbb-426505752acd','41391d7b-4891-47d0-a65a-611190aa2d6d','08df55cb-0483-42ff-89af-f809f2b74909','ECM261209489460','FedEx','express','Delivered',230.00,'2026-12-11 08:04:25.033395','2026-12-09 08:04:35.437493','2026-12-09 08:04:35.457591','Test Customer','12 MG Road',NULL,'Bengaluru','KA','560001','India','9999999999','2026-12-09 08:04:25.138753','2026-12-09 08:04:35.457895',0,NULL,'e331a3ca-89b7-4ca6-bff8-0ec6a1c90c1b'),('d6b2bb57-058f-4a34-8845-292dd1887373','887efce2-1a14-4cd3-836f-a4666d3568af','08df55c5-640b-417e-8714-b78ace151b16','ECM261209628756','BlueDart','standard','Created',80.00,'2026-12-14 08:04:33.139065',NULL,NULL,'Test Customer','12 MG Road',NULL,'Bengaluru','KA','560001','India','9999999999','2026-12-09 08:04:33.139636',NULL,0,NULL,'98f38292-754b-451a-a87d-fa110a22437b'),('e5909710-3e88-4bcb-a350-ad19a15096e2','491b1f3d-c7a7-4566-a042-a51597986468','08df55cd-7b90-41d7-89da-a0dea4beacf2','ECM261209148030','FedEx','express','Delivered',230.00,'2026-12-11 08:22:03.438118','2026-12-09 08:22:13.389874','2026-12-09 08:22:13.416166','Test Customer','12 MG Road',NULL,'Bengaluru','KA','560001','India','9999999999','2026-12-09 08:22:03.548131','2026-12-09 08:22:13.416475',0,NULL,'93196a0f-4f46-4cd8-ac4d-02710d5a769d'),('f10156b3-8e01-4bc5-bb8b-c7979cd79bf1','64d42cba-ef08-43b8-9de1-177f23fda2df','08df55ca-bfc7-4ee6-860f-0b54f105ca54','ECM261209274018','FedEx','express','Delivered',230.00,'2026-12-11 08:02:45.998262','2026-12-09 08:02:58.414048','2026-12-09 08:02:58.454758','Test Customer','12 MG Road',NULL,'Bengaluru','KA','560001','India','9999999999','2026-12-09 08:02:46.364587','2026-12-09 08:02:58.455416',0,NULL,'157bdb1e-0431-45eb-977a-39b2c4683277'),('f2bf0417-ce26-45c2-ab54-382fdb554626','88a744f9-823d-40ca-98c5-aa2c43e1d8cc','08df55c5-640b-417e-8714-b78ace151b16','ECM261209274554','BlueDart','standard','Created',80.00,'2026-12-14 08:02:54.904955',NULL,NULL,'Test Customer','12 MG Road',NULL,'Bengaluru','KA','560001','India','9999999999','2026-12-09 08:02:54.906036',NULL,0,NULL,'4657fe13-2963-4769-ad89-06e6cb07cf77');
/*!40000 ALTER TABLE `Shipments` ENABLE KEYS */;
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
INSERT INTO `__EFMigrationsHistory` VALUES ('20261209074005_InitialCreate','8.0.10');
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
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `inbox_messages`
--

LOCK TABLES `inbox_messages` WRITE;
/*!40000 ALTER TABLE `inbox_messages` DISABLE KEYS */;
INSERT INTO `inbox_messages` VALUES (1,'800987d5-dc30-443f-a5bb-e89a4248df9e','shipping.commands','CreateShipmentCommand','2026-12-09 07:58:13.798609'),(2,'9ec80407-bf8e-4217-af7b-0b9dfc423732','shipping.commands','CreateShipmentCommand','2026-12-09 07:58:25.663182'),(3,'0a57f548-dbf3-44d6-95fa-66cf47371c39','shipping.commands','CreateShipmentCommand','2026-12-09 08:02:45.686102'),(4,'b6f1a69a-f65e-4499-b14c-0c4943ec35ee','shipping.commands','CreateShipmentCommand','2026-12-09 08:02:54.901277'),(5,'27ea9266-bd84-40d5-a9b2-afb62a7d7386','shipping.commands','CreateShipmentCommand','2026-12-09 08:04:24.956389'),(6,'b2eb05cc-6010-48a4-ae32-bfb836c3a252','shipping.commands','CreateShipmentCommand','2026-12-09 08:04:33.137733'),(7,'3408485d-4bf2-4999-b7b2-984b5ef3467c','shipping.commands','CreateShipmentCommand','2026-12-09 08:22:03.362586'),(8,'55f27e1e-3f56-42c1-a51a-ac2489493f87','shipping.commands','CreateShipmentCommand','2026-12-09 08:22:11.015753');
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
INSERT INTO `outbox_messages` VALUES ('0254e321-5224-4dcf-b54e-689a046b0bd6','kafka','ecom.shipping-events','41391d7b-4891-47d0-a65a-611190aa2d6d','ShipmentStatusChanged','{\"ShipmentId\":\"a54fa4e0-3a56-4727-8dbb-426505752acd\",\"OrderId\":\"41391d7b-4891-47d0-a65a-611190aa2d6d\",\"UserId\":\"08df55cb-0483-42ff-89af-f809f2b74909\",\"TrackingNumber\":\"ECM261209489460\",\"Status\":\"OutForDelivery\",\"MessageId\":\"0254e321-5224-4dcf-b54e-689a046b0bd6\",\"OccurredOn\":\"2026-12-09T08:04:35.4480003Z\",\"CorrelationId\":\"95371f10220541b3a88f0b36ff1d0716\"}','95371f10220541b3a88f0b36ff1d0716','2026-12-09 08:04:35.448043','2026-12-09 08:04:35.850252',0,'2026-12-09 08:04:35.448043',NULL),('0b6128de-efbc-4ff3-a66f-c059c431b496','rabbit','ecom.replies','order.saga','ShipmentCreated','{\"OrderId\":\"f6a218f5-da6f-490d-a638-8f012ca071b2\",\"ShipmentId\":\"8b7e3cdb-919a-4a98-8a3a-78b61a419bde\",\"TrackingNumber\":\"ECM261209466278\",\"Carrier\":\"BlueDart\",\"Cost\":80,\"EstimatedDelivery\":\"2026-12-14T08:22:11.0179878Z\",\"MessageId\":\"0b6128de-efbc-4ff3-a66f-c059c431b496\",\"OccurredOn\":\"2026-12-09T08:22:11.0185211Z\",\"CorrelationId\":\"0cabe5de6879443e8d1772fc37c23001\"}','0cabe5de6879443e8d1772fc37c23001','2026-12-09 08:22:11.018596','2026-12-09 08:22:11.464176',0,'2026-12-09 08:22:11.018596',NULL),('0e8df3e1-7e51-4e85-ab18-97e0919de540','rabbit','ecom.replies','order.saga','ShipmentCreated','{\"OrderId\":\"64d42cba-ef08-43b8-9de1-177f23fda2df\",\"ShipmentId\":\"f10156b3-8e01-4bc5-bb8b-c7979cd79bf1\",\"TrackingNumber\":\"ECM261209274018\",\"Carrier\":\"FedEx\",\"Cost\":230,\"EstimatedDelivery\":\"2026-12-11T08:02:45.9982626Z\",\"MessageId\":\"0e8df3e1-7e51-4e85-ab18-97e0919de540\",\"OccurredOn\":\"2026-12-09T08:02:46.2902584Z\",\"CorrelationId\":\"51e8094015ae451daba157269a3ff696\"}','51e8094015ae451daba157269a3ff696','2026-12-09 08:02:46.300259','2026-12-09 08:02:46.979906',0,'2026-12-09 08:02:46.300334',NULL),('158fe893-94c0-4c30-a5b6-682481ec24a7','kafka','ecom.shipping-events','649677dd-ad4e-45d0-848e-79ce265ee4bb','ShipmentStatusChanged','{\"ShipmentId\":\"390ef9a5-e709-4c4c-9c7a-32675c20c6a6\",\"OrderId\":\"649677dd-ad4e-45d0-848e-79ce265ee4bb\",\"UserId\":\"08df55ca-1c8c-4705-8b29-67d368f588c3\",\"TrackingNumber\":\"ECM261209825349\",\"Status\":\"Delivered\",\"MessageId\":\"158fe893-94c0-4c30-a5b6-682481ec24a7\",\"OccurredOn\":\"2026-12-09T07:58:28.9718871Z\",\"CorrelationId\":\"8e0db6e3bc9842e2a005cf112eb68172\"}','8e0db6e3bc9842e2a005cf112eb68172','2026-12-09 07:58:28.972009','2026-12-09 07:58:29.386399',0,'2026-12-09 07:58:28.972009',NULL),('1905d1d3-cc09-4dc1-b3ef-487576544dc1','kafka','ecom.shipping-events','41391d7b-4891-47d0-a65a-611190aa2d6d','ShipmentStatusChanged','{\"ShipmentId\":\"a54fa4e0-3a56-4727-8dbb-426505752acd\",\"OrderId\":\"41391d7b-4891-47d0-a65a-611190aa2d6d\",\"UserId\":\"08df55cb-0483-42ff-89af-f809f2b74909\",\"TrackingNumber\":\"ECM261209489460\",\"Status\":\"Packed\",\"MessageId\":\"1905d1d3-cc09-4dc1-b3ef-487576544dc1\",\"OccurredOn\":\"2026-12-09T08:04:35.4226341Z\",\"CorrelationId\":\"ec87c8a46bbe4f239822aae5de7f498a\"}','ec87c8a46bbe4f239822aae5de7f498a','2026-12-09 08:04:35.422688','2026-12-09 08:04:35.828332',0,'2026-12-09 08:04:35.422688',NULL),('1d94e12d-7189-4c7a-b68b-0cf49f5c931e','rabbit','ecom.replies','order.saga','ShipmentCreated','{\"OrderId\":\"887efce2-1a14-4cd3-836f-a4666d3568af\",\"ShipmentId\":\"d6b2bb57-058f-4a34-8845-292dd1887373\",\"TrackingNumber\":\"ECM261209628756\",\"Carrier\":\"BlueDart\",\"Cost\":80,\"EstimatedDelivery\":\"2026-12-14T08:04:33.1390659Z\",\"MessageId\":\"1d94e12d-7189-4c7a-b68b-0cf49f5c931e\",\"OccurredOn\":\"2026-12-09T08:04:33.1394428Z\",\"CorrelationId\":\"bef315461f244c32839033c234e84aae\"}','bef315461f244c32839033c234e84aae','2026-12-09 08:04:33.139517','2026-12-09 08:04:33.301533',0,'2026-12-09 08:04:33.139517',NULL),('1de2cab4-ceba-4ff6-9902-600c84f3769f','rabbit','ecom.replies','order.saga','ShipmentCreated','{\"OrderId\":\"88a744f9-823d-40ca-98c5-aa2c43e1d8cc\",\"ShipmentId\":\"f2bf0417-ce26-45c2-ab54-382fdb554626\",\"TrackingNumber\":\"ECM261209274554\",\"Carrier\":\"BlueDart\",\"Cost\":80,\"EstimatedDelivery\":\"2026-12-14T08:02:54.9049559Z\",\"MessageId\":\"1de2cab4-ceba-4ff6-9902-600c84f3769f\",\"OccurredOn\":\"2026-12-09T08:02:54.9057608Z\",\"CorrelationId\":\"f0452d04993a45f38af1459a12dc73da\"}','f0452d04993a45f38af1459a12dc73da','2026-12-09 08:02:54.905866','2026-12-09 08:02:55.021736',0,'2026-12-09 08:02:54.905866',NULL),('33acd72c-0cb4-4f69-a4dd-a48e9b03da1a','kafka','ecom.shipping-events','64d42cba-ef08-43b8-9de1-177f23fda2df','ShipmentStatusChanged','{\"ShipmentId\":\"f10156b3-8e01-4bc5-bb8b-c7979cd79bf1\",\"OrderId\":\"64d42cba-ef08-43b8-9de1-177f23fda2df\",\"UserId\":\"08df55ca-bfc7-4ee6-860f-0b54f105ca54\",\"TrackingNumber\":\"ECM261209274018\",\"Status\":\"Packed\",\"MessageId\":\"33acd72c-0cb4-4f69-a4dd-a48e9b03da1a\",\"OccurredOn\":\"2026-12-09T08:02:58.3692703Z\",\"CorrelationId\":\"621e77471c8f462db220eaa9f9251b27\"}','621e77471c8f462db220eaa9f9251b27','2026-12-09 08:02:58.369375','2026-12-09 08:02:58.588338',0,'2026-12-09 08:02:58.369375',NULL),('3a50a8f7-08c2-4e77-a9bf-1e77ebc96bab','kafka','ecom.shipping-events','f6a218f5-da6f-490d-a638-8f012ca071b2','ShipmentStatusChanged','{\"ShipmentId\":\"8b7e3cdb-919a-4a98-8a3a-78b61a419bde\",\"OrderId\":\"f6a218f5-da6f-490d-a638-8f012ca071b2\",\"UserId\":\"08df55c5-640b-417e-8714-b78ace151b16\",\"TrackingNumber\":\"ECM261209466278\",\"Status\":\"Created\",\"MessageId\":\"3a50a8f7-08c2-4e77-a9bf-1e77ebc96bab\",\"OccurredOn\":\"2026-12-09T08:22:11.0186334Z\",\"CorrelationId\":\"0cabe5de6879443e8d1772fc37c23001\"}','0cabe5de6879443e8d1772fc37c23001','2026-12-09 08:22:11.018647','2026-12-09 08:22:11.473968',0,'2026-12-09 08:22:11.018647',NULL),('41afab5d-86e3-435d-8899-5407c308db41','kafka','ecom.shipping-events','88a744f9-823d-40ca-98c5-aa2c43e1d8cc','ShipmentStatusChanged','{\"ShipmentId\":\"f2bf0417-ce26-45c2-ab54-382fdb554626\",\"OrderId\":\"88a744f9-823d-40ca-98c5-aa2c43e1d8cc\",\"UserId\":\"08df55c5-640b-417e-8714-b78ace151b16\",\"TrackingNumber\":\"ECM261209274554\",\"Status\":\"Created\",\"MessageId\":\"41afab5d-86e3-435d-8899-5407c308db41\",\"OccurredOn\":\"2026-12-09T08:02:54.9059381Z\",\"CorrelationId\":\"f0452d04993a45f38af1459a12dc73da\"}','f0452d04993a45f38af1459a12dc73da','2026-12-09 08:02:54.905966','2026-12-09 08:02:55.039627',0,'2026-12-09 08:02:54.905967',NULL),('4348994f-163d-42c9-8a69-a3f88f522861','rabbit','ecom.replies','order.saga','ShipmentCreated','{\"OrderId\":\"649677dd-ad4e-45d0-848e-79ce265ee4bb\",\"ShipmentId\":\"390ef9a5-e709-4c4c-9c7a-32675c20c6a6\",\"TrackingNumber\":\"ECM261209825349\",\"Carrier\":\"FedEx\",\"Cost\":230,\"EstimatedDelivery\":\"2026-12-11T07:58:14.2779358Z\",\"MessageId\":\"4348994f-163d-42c9-8a69-a3f88f522861\",\"OccurredOn\":\"2026-12-09T07:58:14.7109789Z\",\"CorrelationId\":\"30263e1eb8b8468a8b102722f447e206\"}','30263e1eb8b8468a8b102722f447e206','2026-12-09 07:58:14.730234','2026-12-09 07:58:15.742089',0,'2026-12-09 07:58:14.730351',NULL),('46a3e9e2-1021-4f80-bdf1-b97cd52c8f03','rabbit','ecom.replies','order.saga','ShipmentCreated','{\"OrderId\":\"0aacd334-b85b-4ddb-82e2-57b38afabca6\",\"ShipmentId\":\"7245db1c-b0ce-4b6e-af21-4d6fc977f3a1\",\"TrackingNumber\":\"ECM261209829979\",\"Carrier\":\"BlueDart\",\"Cost\":80,\"EstimatedDelivery\":\"2026-12-14T07:58:25.6747843Z\",\"MessageId\":\"46a3e9e2-1021-4f80-bdf1-b97cd52c8f03\",\"OccurredOn\":\"2026-12-09T07:58:25.6807221Z\",\"CorrelationId\":\"cae03420ed234988b904453d34ee4cd8\"}','cae03420ed234988b904453d34ee4cd8','2026-12-09 07:58:25.680904','2026-12-09 07:58:25.752049',0,'2026-12-09 07:58:25.680905',NULL),('60812ec4-067a-44f8-80c0-d0a4dfc6e556','kafka','ecom.shipping-events','491b1f3d-c7a7-4566-a042-a51597986468','ShipmentStatusChanged','{\"ShipmentId\":\"e5909710-3e88-4bcb-a350-ad19a15096e2\",\"OrderId\":\"491b1f3d-c7a7-4566-a042-a51597986468\",\"UserId\":\"08df55cd-7b90-41d7-89da-a0dea4beacf2\",\"TrackingNumber\":\"ECM261209148030\",\"Status\":\"Packed\",\"MessageId\":\"60812ec4-067a-44f8-80c0-d0a4dfc6e556\",\"OccurredOn\":\"2026-12-09T08:22:13.371133Z\",\"CorrelationId\":\"34412845a1af4993bf446b10d1335349\"}','34412845a1af4993bf446b10d1335349','2026-12-09 08:22:13.371207','2026-12-09 08:22:13.498441',0,'2026-12-09 08:22:13.371207',NULL),('60f20535-7284-4615-83c1-b7b467e80ce6','kafka','ecom.shipping-events','649677dd-ad4e-45d0-848e-79ce265ee4bb','ShipmentStatusChanged','{\"ShipmentId\":\"390ef9a5-e709-4c4c-9c7a-32675c20c6a6\",\"OrderId\":\"649677dd-ad4e-45d0-848e-79ce265ee4bb\",\"UserId\":\"08df55ca-1c8c-4705-8b29-67d368f588c3\",\"TrackingNumber\":\"ECM261209825349\",\"Status\":\"Packed\",\"MessageId\":\"60f20535-7284-4615-83c1-b7b467e80ce6\",\"OccurredOn\":\"2026-12-09T07:58:28.8648622Z\",\"CorrelationId\":\"f2c3faf569084ffe8ce900f151ae56bc\"}','f2c3faf569084ffe8ce900f151ae56bc','2026-12-09 07:58:28.864998','2026-12-09 07:58:29.314440',0,'2026-12-09 07:58:28.864998',NULL),('66972486-f0ba-4be7-ad3e-4d687ed256c9','kafka','ecom.shipping-events','64d42cba-ef08-43b8-9de1-177f23fda2df','ShipmentStatusChanged','{\"ShipmentId\":\"f10156b3-8e01-4bc5-bb8b-c7979cd79bf1\",\"OrderId\":\"64d42cba-ef08-43b8-9de1-177f23fda2df\",\"UserId\":\"08df55ca-bfc7-4ee6-860f-0b54f105ca54\",\"TrackingNumber\":\"ECM261209274018\",\"Status\":\"OutForDelivery\",\"MessageId\":\"66972486-f0ba-4be7-ad3e-4d687ed256c9\",\"OccurredOn\":\"2026-12-09T08:02:58.4362182Z\",\"CorrelationId\":\"02cea6c1ac3244eea0717a573d00efc5\"}','02cea6c1ac3244eea0717a573d00efc5','2026-12-09 08:02:58.436304','2026-12-09 08:02:58.648433',0,'2026-12-09 08:02:58.436305',NULL),('6ae4bb9d-74fa-4532-b014-ac540a965f8e','kafka','ecom.shipping-events','41391d7b-4891-47d0-a65a-611190aa2d6d','ShipmentStatusChanged','{\"ShipmentId\":\"a54fa4e0-3a56-4727-8dbb-426505752acd\",\"OrderId\":\"41391d7b-4891-47d0-a65a-611190aa2d6d\",\"UserId\":\"08df55cb-0483-42ff-89af-f809f2b74909\",\"TrackingNumber\":\"ECM261209489460\",\"Status\":\"Shipped\",\"MessageId\":\"6ae4bb9d-74fa-4532-b014-ac540a965f8e\",\"OccurredOn\":\"2026-12-09T08:04:35.4377637Z\",\"CorrelationId\":\"8475525f23cc409aa27a7e24a8592261\"}','8475525f23cc409aa27a7e24a8592261','2026-12-09 08:04:35.437823','2026-12-09 08:04:35.839210',0,'2026-12-09 08:04:35.437823',NULL),('7cdf33c0-0158-496f-a890-0870d8433ad7','kafka','ecom.shipping-events','491b1f3d-c7a7-4566-a042-a51597986468','ShipmentStatusChanged','{\"ShipmentId\":\"e5909710-3e88-4bcb-a350-ad19a15096e2\",\"OrderId\":\"491b1f3d-c7a7-4566-a042-a51597986468\",\"UserId\":\"08df55cd-7b90-41d7-89da-a0dea4beacf2\",\"TrackingNumber\":\"ECM261209148030\",\"Status\":\"OutForDelivery\",\"MessageId\":\"7cdf33c0-0158-496f-a890-0870d8433ad7\",\"OccurredOn\":\"2026-12-09T08:22:13.4048197Z\",\"CorrelationId\":\"5f0d98c715334dbda65383c16cb9e984\"}','5f0d98c715334dbda65383c16cb9e984','2026-12-09 08:22:13.404883','2026-12-09 08:22:13.520216',0,'2026-12-09 08:22:13.404883',NULL),('7f9f7703-a7c3-41f8-95f3-14a722545500','kafka','ecom.shipping-events','491b1f3d-c7a7-4566-a042-a51597986468','ShipmentStatusChanged','{\"ShipmentId\":\"e5909710-3e88-4bcb-a350-ad19a15096e2\",\"OrderId\":\"491b1f3d-c7a7-4566-a042-a51597986468\",\"UserId\":\"08df55cd-7b90-41d7-89da-a0dea4beacf2\",\"TrackingNumber\":\"ECM261209148030\",\"Status\":\"Shipped\",\"MessageId\":\"7f9f7703-a7c3-41f8-95f3-14a722545500\",\"OccurredOn\":\"2026-12-09T08:22:13.3901106Z\",\"CorrelationId\":\"cf44910932e44124bf74216d92ba524e\"}','cf44910932e44124bf74216d92ba524e','2026-12-09 08:22:13.390198','2026-12-09 08:22:13.508720',0,'2026-12-09 08:22:13.390198',NULL),('9b18a00e-ada5-4bb2-9e4a-98719b787de2','kafka','ecom.shipping-events','649677dd-ad4e-45d0-848e-79ce265ee4bb','ShipmentStatusChanged','{\"ShipmentId\":\"390ef9a5-e709-4c4c-9c7a-32675c20c6a6\",\"OrderId\":\"649677dd-ad4e-45d0-848e-79ce265ee4bb\",\"UserId\":\"08df55ca-1c8c-4705-8b29-67d368f588c3\",\"TrackingNumber\":\"ECM261209825349\",\"Status\":\"Shipped\",\"MessageId\":\"9b18a00e-ada5-4bb2-9e4a-98719b787de2\",\"OccurredOn\":\"2026-12-09T07:58:28.9167766Z\",\"CorrelationId\":\"eb6e1f3cccc84e0daaf515de9a81ae27\"}','eb6e1f3cccc84e0daaf515de9a81ae27','2026-12-09 07:58:28.916883','2026-12-09 07:58:29.352082',0,'2026-12-09 07:58:28.916883',NULL),('a2e713d6-aeb4-4016-8c5e-62c3ffdf1e36','kafka','ecom.shipping-events','491b1f3d-c7a7-4566-a042-a51597986468','ShipmentStatusChanged','{\"ShipmentId\":\"e5909710-3e88-4bcb-a350-ad19a15096e2\",\"OrderId\":\"491b1f3d-c7a7-4566-a042-a51597986468\",\"UserId\":\"08df55cd-7b90-41d7-89da-a0dea4beacf2\",\"TrackingNumber\":\"ECM261209148030\",\"Status\":\"Created\",\"MessageId\":\"a2e713d6-aeb4-4016-8c5e-62c3ffdf1e36\",\"OccurredOn\":\"2026-12-09T08:22:03.543784Z\",\"CorrelationId\":\"851bb367576946549fc345e1170d4eda\"}','851bb367576946549fc345e1170d4eda','2026-12-09 08:22:03.545083','2026-12-09 08:22:05.417501',0,'2026-12-09 08:22:03.545083',NULL),('a61bbda7-76dd-4586-8f5d-26720456be0b','kafka','ecom.shipping-events','41391d7b-4891-47d0-a65a-611190aa2d6d','ShipmentStatusChanged','{\"ShipmentId\":\"a54fa4e0-3a56-4727-8dbb-426505752acd\",\"OrderId\":\"41391d7b-4891-47d0-a65a-611190aa2d6d\",\"UserId\":\"08df55cb-0483-42ff-89af-f809f2b74909\",\"TrackingNumber\":\"ECM261209489460\",\"Status\":\"Delivered\",\"MessageId\":\"a61bbda7-76dd-4586-8f5d-26720456be0b\",\"OccurredOn\":\"2026-12-09T08:04:35.4577969Z\",\"CorrelationId\":\"40827ba850134c3d81710b2a99f24324\"}','40827ba850134c3d81710b2a99f24324','2026-12-09 08:04:35.457854','2026-12-09 08:04:35.861499',0,'2026-12-09 08:04:35.457854',NULL),('a8a5f4fc-289a-4ae8-af5b-dbdeda259faf','kafka','ecom.shipping-events','64d42cba-ef08-43b8-9de1-177f23fda2df','ShipmentStatusChanged','{\"ShipmentId\":\"f10156b3-8e01-4bc5-bb8b-c7979cd79bf1\",\"OrderId\":\"64d42cba-ef08-43b8-9de1-177f23fda2df\",\"UserId\":\"08df55ca-bfc7-4ee6-860f-0b54f105ca54\",\"TrackingNumber\":\"ECM261209274018\",\"Status\":\"Created\",\"MessageId\":\"a8a5f4fc-289a-4ae8-af5b-dbdeda259faf\",\"OccurredOn\":\"2026-12-09T08:02:46.3531839Z\",\"CorrelationId\":\"51e8094015ae451daba157269a3ff696\"}','51e8094015ae451daba157269a3ff696','2026-12-09 08:02:46.356489','2026-12-09 08:02:48.446016',0,'2026-12-09 08:02:46.356489',NULL),('a8aaa227-f143-44f7-850e-2257ccf2508a','rabbit','ecom.replies','order.saga','ShipmentCreated','{\"OrderId\":\"41391d7b-4891-47d0-a65a-611190aa2d6d\",\"ShipmentId\":\"a54fa4e0-3a56-4727-8dbb-426505752acd\",\"TrackingNumber\":\"ECM261209489460\",\"Carrier\":\"FedEx\",\"Cost\":230,\"EstimatedDelivery\":\"2026-12-11T08:04:25.033395Z\",\"MessageId\":\"a8aaa227-f143-44f7-850e-2257ccf2508a\",\"OccurredOn\":\"2026-12-09T08:04:25.1129597Z\",\"CorrelationId\":\"7eacea0ebfee4437b86bd56a77d2d2fc\"}','7eacea0ebfee4437b86bd56a77d2d2fc','2026-12-09 08:04:25.117163','2026-12-09 08:04:25.474849',0,'2026-12-09 08:04:25.117187',NULL),('aaffd6ea-084b-4a1c-9ad1-d693f89ae52d','kafka','ecom.shipping-events','0aacd334-b85b-4ddb-82e2-57b38afabca6','ShipmentStatusChanged','{\"ShipmentId\":\"7245db1c-b0ce-4b6e-af21-4d6fc977f3a1\",\"OrderId\":\"0aacd334-b85b-4ddb-82e2-57b38afabca6\",\"UserId\":\"08df55c5-640b-417e-8714-b78ace151b16\",\"TrackingNumber\":\"ECM261209829979\",\"Status\":\"Created\",\"MessageId\":\"aaffd6ea-084b-4a1c-9ad1-d693f89ae52d\",\"OccurredOn\":\"2026-12-09T07:58:25.6810898Z\",\"CorrelationId\":\"cae03420ed234988b904453d34ee4cd8\"}','cae03420ed234988b904453d34ee4cd8','2026-12-09 07:58:25.681155','2026-12-09 07:58:25.767557',0,'2026-12-09 07:58:25.681155',NULL),('c9befec8-4b38-4cd8-9a44-9673fc2748f1','kafka','ecom.shipping-events','491b1f3d-c7a7-4566-a042-a51597986468','ShipmentStatusChanged','{\"ShipmentId\":\"e5909710-3e88-4bcb-a350-ad19a15096e2\",\"OrderId\":\"491b1f3d-c7a7-4566-a042-a51597986468\",\"UserId\":\"08df55cd-7b90-41d7-89da-a0dea4beacf2\",\"TrackingNumber\":\"ECM261209148030\",\"Status\":\"Delivered\",\"MessageId\":\"c9befec8-4b38-4cd8-9a44-9673fc2748f1\",\"OccurredOn\":\"2026-12-09T08:22:13.4163774Z\",\"CorrelationId\":\"7328efd1844f4b7c81518d41f1754544\"}','7328efd1844f4b7c81518d41f1754544','2026-12-09 08:22:13.416435','2026-12-09 08:22:13.532600',0,'2026-12-09 08:22:13.416435',NULL),('ca19117e-486b-4364-8b0f-f5019099db76','kafka','ecom.shipping-events','64d42cba-ef08-43b8-9de1-177f23fda2df','ShipmentStatusChanged','{\"ShipmentId\":\"f10156b3-8e01-4bc5-bb8b-c7979cd79bf1\",\"OrderId\":\"64d42cba-ef08-43b8-9de1-177f23fda2df\",\"UserId\":\"08df55ca-bfc7-4ee6-860f-0b54f105ca54\",\"TrackingNumber\":\"ECM261209274018\",\"Status\":\"Delivered\",\"MessageId\":\"ca19117e-486b-4364-8b0f-f5019099db76\",\"OccurredOn\":\"2026-12-09T08:02:58.4552146Z\",\"CorrelationId\":\"10b543aed4b544a4b19db645be345b8c\"}','10b543aed4b544a4b19db645be345b8c','2026-12-09 08:02:58.455310','2026-12-09 08:02:58.675285',0,'2026-12-09 08:02:58.455311',NULL),('cad157fc-1a3f-482f-b1e0-3b55cd53d7d6','rabbit','ecom.replies','order.saga','ShipmentCreated','{\"OrderId\":\"491b1f3d-c7a7-4566-a042-a51597986468\",\"ShipmentId\":\"e5909710-3e88-4bcb-a350-ad19a15096e2\",\"TrackingNumber\":\"ECM261209148030\",\"Carrier\":\"FedEx\",\"Cost\":230,\"EstimatedDelivery\":\"2026-12-11T08:22:03.4381181Z\",\"MessageId\":\"cad157fc-1a3f-482f-b1e0-3b55cd53d7d6\",\"OccurredOn\":\"2026-12-09T08:22:03.5220493Z\",\"CorrelationId\":\"851bb367576946549fc345e1170d4eda\"}','851bb367576946549fc345e1170d4eda','2026-12-09 08:22:03.526047','2026-12-09 08:22:04.129515',0,'2026-12-09 08:22:03.526071',NULL),('d72f8d69-6fd3-4a1e-a174-091fe6d7605a','kafka','ecom.shipping-events','41391d7b-4891-47d0-a65a-611190aa2d6d','ShipmentStatusChanged','{\"ShipmentId\":\"a54fa4e0-3a56-4727-8dbb-426505752acd\",\"OrderId\":\"41391d7b-4891-47d0-a65a-611190aa2d6d\",\"UserId\":\"08df55cb-0483-42ff-89af-f809f2b74909\",\"TrackingNumber\":\"ECM261209489460\",\"Status\":\"Created\",\"MessageId\":\"d72f8d69-6fd3-4a1e-a174-091fe6d7605a\",\"OccurredOn\":\"2026-12-09T08:04:25.1345614Z\",\"CorrelationId\":\"7eacea0ebfee4437b86bd56a77d2d2fc\"}','7eacea0ebfee4437b86bd56a77d2d2fc','2026-12-09 08:04:25.135843','2026-12-09 08:04:26.759679',0,'2026-12-09 08:04:25.135843',NULL),('ed160c51-3c93-46be-b767-fca2933aee6d','kafka','ecom.shipping-events','887efce2-1a14-4cd3-836f-a4666d3568af','ShipmentStatusChanged','{\"ShipmentId\":\"d6b2bb57-058f-4a34-8845-292dd1887373\",\"OrderId\":\"887efce2-1a14-4cd3-836f-a4666d3568af\",\"UserId\":\"08df55c5-640b-417e-8714-b78ace151b16\",\"TrackingNumber\":\"ECM261209628756\",\"Status\":\"Created\",\"MessageId\":\"ed160c51-3c93-46be-b767-fca2933aee6d\",\"OccurredOn\":\"2026-12-09T08:04:33.1395663Z\",\"CorrelationId\":\"bef315461f244c32839033c234e84aae\"}','bef315461f244c32839033c234e84aae','2026-12-09 08:04:33.139594','2026-12-09 08:04:33.311071',0,'2026-12-09 08:04:33.139594',NULL),('eec7f522-c396-4f47-951d-83efd8e71c05','kafka','ecom.shipping-events','649677dd-ad4e-45d0-848e-79ce265ee4bb','ShipmentStatusChanged','{\"ShipmentId\":\"390ef9a5-e709-4c4c-9c7a-32675c20c6a6\",\"OrderId\":\"649677dd-ad4e-45d0-848e-79ce265ee4bb\",\"UserId\":\"08df55ca-1c8c-4705-8b29-67d368f588c3\",\"TrackingNumber\":\"ECM261209825349\",\"Status\":\"OutForDelivery\",\"MessageId\":\"eec7f522-c396-4f47-951d-83efd8e71c05\",\"OccurredOn\":\"2026-12-09T07:58:28.9449793Z\",\"CorrelationId\":\"76d3440bdb4343bb953baa2eb24d2b39\"}','76d3440bdb4343bb953baa2eb24d2b39','2026-12-09 07:58:28.945106','2026-12-09 07:58:29.369062',0,'2026-12-09 07:58:28.945106',NULL),('f4caf830-8b82-4da0-8697-3fbffd417723','kafka','ecom.shipping-events','64d42cba-ef08-43b8-9de1-177f23fda2df','ShipmentStatusChanged','{\"ShipmentId\":\"f10156b3-8e01-4bc5-bb8b-c7979cd79bf1\",\"OrderId\":\"64d42cba-ef08-43b8-9de1-177f23fda2df\",\"UserId\":\"08df55ca-bfc7-4ee6-860f-0b54f105ca54\",\"TrackingNumber\":\"ECM261209274018\",\"Status\":\"Shipped\",\"MessageId\":\"f4caf830-8b82-4da0-8697-3fbffd417723\",\"OccurredOn\":\"2026-12-09T08:02:58.4144623Z\",\"CorrelationId\":\"3dbef3e575dc45e0be46489cb408ead7\"}','3dbef3e575dc45e0be46489cb408ead7','2026-12-09 08:02:58.414558','2026-12-09 08:02:58.630100',0,'2026-12-09 08:02:58.414558',NULL),('f8a660ed-197c-47b2-ae73-e77635d89358','kafka','ecom.shipping-events','649677dd-ad4e-45d0-848e-79ce265ee4bb','ShipmentStatusChanged','{\"ShipmentId\":\"390ef9a5-e709-4c4c-9c7a-32675c20c6a6\",\"OrderId\":\"649677dd-ad4e-45d0-848e-79ce265ee4bb\",\"UserId\":\"08df55ca-1c8c-4705-8b29-67d368f588c3\",\"TrackingNumber\":\"ECM261209825349\",\"Status\":\"Created\",\"MessageId\":\"f8a660ed-197c-47b2-ae73-e77635d89358\",\"OccurredOn\":\"2026-12-09T07:58:14.8246236Z\",\"CorrelationId\":\"30263e1eb8b8468a8b102722f447e206\"}','30263e1eb8b8468a8b102722f447e206','2026-12-09 07:58:14.830869','2026-12-09 07:58:17.597336',0,'2026-12-09 07:58:14.830870',NULL);
/*!40000 ALTER TABLE `outbox_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'ecom_shipping'
--

--
-- Dumping routines for database 'ecom_shipping'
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
