-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: PharmacyDB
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
-- Current Database: `PharmacyDB`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `PharmacyDB` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `PharmacyDB`;

--
-- Table structure for table `__hdn_migrations_history`
--

DROP TABLE IF EXISTS `__hdn_migrations_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `__hdn_migrations_history` (
  `MigrationId` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ProductVersion` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  PRIMARY KEY (`MigrationId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `__hdn_migrations_history`
--

LOCK TABLES `__hdn_migrations_history` WRITE;
/*!40000 ALTER TABLE `__hdn_migrations_history` DISABLE KEYS */;
INSERT INTO `__hdn_migrations_history` VALUES ('20261111125436_InitialCreate','8.0.10');
/*!40000 ALTER TABLE `__hdn_migrations_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `_prisma_migrations`
--

DROP TABLE IF EXISTS `_prisma_migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `_prisma_migrations` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `checksum` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `finished_at` datetime(3) DEFAULT NULL,
  `migration_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `logs` text COLLATE utf8mb4_unicode_ci,
  `rolled_back_at` datetime(3) DEFAULT NULL,
  `started_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `applied_steps_count` int unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `_prisma_migrations`
--

LOCK TABLES `_prisma_migrations` WRITE;
/*!40000 ALTER TABLE `_prisma_migrations` DISABLE KEYS */;
INSERT INTO `_prisma_migrations` VALUES ('b0efeebf-081d-491d-b187-8d851d0f01e3','cc792f16db1a550d5dee204846713121b60dba1789c6c82624e4c29182a48952','2026-11-11 13:33:58.383','20261111000000_init','',NULL,'2026-11-11 13:33:58.383',0);
/*!40000 ALTER TABLE `_prisma_migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hdn_inbox_messages`
--

DROP TABLE IF EXISTS `hdn_inbox_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hdn_inbox_messages` (
  `Id` bigint NOT NULL AUTO_INCREMENT,
  `EventId` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `Consumer` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ProcessedAt` datetime(6) NOT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `uk_inbox_event_consumer` (`EventId`,`Consumer`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hdn_inbox_messages`
--

LOCK TABLES `hdn_inbox_messages` WRITE;
/*!40000 ALTER TABLE `hdn_inbox_messages` DISABLE KEYS */;
INSERT INTO `hdn_inbox_messages` VALUES (1,'3b3e731b-cacd-44aa-905f-88ebf3c34e0b','pharmacy-service:PrescriptionCreatedHandler','2026-11-11 13:03:37.777825'),(2,'d53e25fd-6068-47de-8f2d-4b5b315969ee','pharmacy-service:PrescriptionCreatedHandler','2026-11-11 13:03:41.569274'),(3,'340c9ad0-d0c8-48df-9f7f-985867c9980d','pharmacy-service:PrescriptionCreatedHandler','2026-11-11 13:10:31.065671'),(4,'9dae38f3-b84e-4088-9991-e186f96cbb2c','pharmacy-service:PrescriptionCreatedHandler','2026-11-11 13:10:34.852354');
/*!40000 ALTER TABLE `hdn_inbox_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hdn_medicines`
--

DROP TABLE IF EXISTS `hdn_medicines`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hdn_medicines` (
  `Id` bigint NOT NULL AUTO_INCREMENT,
  `Sku` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Name` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `GenericName` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `UnitPrice` decimal(10,2) NOT NULL,
  `StockQuantity` int NOT NULL,
  `ReorderLevel` int NOT NULL,
  `Active` tinyint(1) NOT NULL,
  `LastLowStockAlertAt` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `uk_medicine_sku` (`Sku`),
  KEY `idx_medicine_generic` (`GenericName`),
  KEY `idx_medicine_name` (`Name`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hdn_medicines`
--

LOCK TABLES `hdn_medicines` WRITE;
/*!40000 ALTER TABLE `hdn_medicines` DISABLE KEYS */;
INSERT INTO `hdn_medicines` VALUES (1,'MED-PARA500','Paracetamol 500mg','Paracetamol',2.50,470,20,1,NULL),(2,'MED-AMOX500','Amoxicillin 500mg','Amoxicillin',8.00,300,20,1,NULL),(3,'MED-IBU400','Ibuprofen 400mg','Ibuprofen',4.00,400,20,1,NULL),(4,'MED-METF500','Metformin 500mg','Metformin',3.50,350,20,1,NULL),(5,'MED-ATOR10','Atorvastatin 10mg','Atorvastatin',6.00,250,20,1,NULL),(6,'MED-CETI10','Cetirizine 10mg','Cetirizine',1.50,595,20,1,'2026-11-11 13:05:25.058861');
/*!40000 ALTER TABLE `hdn_medicines` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hdn_outbox_messages`
--

DROP TABLE IF EXISTS `hdn_outbox_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hdn_outbox_messages` (
  `Id` bigint NOT NULL AUTO_INCREMENT,
  `Topic` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Key` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Payload` mediumtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `EventType` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `CorrelationId` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `CreatedAt` datetime(6) NOT NULL,
  `SentAt` datetime(6) DEFAULT NULL,
  `Attempts` int NOT NULL,
  PRIMARY KEY (`Id`),
  KEY `idx_outbox_unsent` (`SentAt`,`Id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hdn_outbox_messages`
--

LOCK TABLES `hdn_outbox_messages` WRITE;
/*!40000 ALTER TABLE `hdn_outbox_messages` DISABLE KEYS */;
INSERT INTO `hdn_outbox_messages` VALUES (1,'hospital.medicine.dispensed','1','{\"orderId\":1,\"prescriptionId\":1,\"patientId\":4,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.02e7ce89@mail.local\",\"totalAmount\":45.00,\"items\":[{\"medicineName\":\"Paracetamol\",\"quantity\":15,\"unitPrice\":2.50},{\"medicineName\":\"Cetirizine\",\"quantity\":5,\"unitPrice\":1.50}],\"eventId\":\"c175f019-cdcc-4198-8f24-c38e173cd141\",\"occurredAt\":\"2026-11-11T13:03:38.587553+00:00\"}','MedicineDispensed','0e0ac52076de4481','2026-11-11 13:03:38.587704','2026-11-11 13:03:39.769641',1),(2,'hospital.notification.requested','low-stock-6','{\"recipientEmail\":\"pharmacy.admin@hospital.local\",\"recipientPhone\":null,\"channel\":\"EMAIL\",\"subject\":\"Low stock: Cetirizine 10mg\",\"message\":\"Cetirizine 10mg (MED-CETI10) has only 3 unit(s) left (reorder level 10).\",\"eventType\":\"LOW_STOCK\",\"referenceId\":\"6\",\"eventId\":\"65ed3f84-f2e6-4dcf-8405-bbdf12684aa4\",\"occurredAt\":\"2026-11-11T13:05:25.0351439+00:00\"}','NotificationRequested',NULL,'2026-11-11 13:05:25.035309','2026-11-11 13:05:27.037632',1),(3,'hospital.medicine.dispensed','3','{\"orderId\":3,\"prescriptionId\":3,\"patientId\":5,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.bf2a6c46@mail.local\",\"totalAmount\":45.00,\"items\":[{\"medicineName\":\"Paracetamol\",\"quantity\":15,\"unitPrice\":2.50},{\"medicineName\":\"Cetirizine\",\"quantity\":5,\"unitPrice\":1.50}],\"eventId\":\"6be6f1a5-6225-4744-947a-959c727ac717\",\"occurredAt\":\"2026-11-11T13:10:32.2154421+00:00\"}','MedicineDispensed','13e483d6ce994474','2026-11-11 13:10:32.215558','2026-11-11 13:10:34.191366',1);
/*!40000 ALTER TABLE `hdn_outbox_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hdn_pharmacy_order_items`
--

DROP TABLE IF EXISTS `hdn_pharmacy_order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hdn_pharmacy_order_items` (
  `Id` bigint NOT NULL AUTO_INCREMENT,
  `OrderId` bigint NOT NULL,
  `MedicineName` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Dosage` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `Quantity` int NOT NULL,
  `MedicineId` bigint DEFAULT NULL,
  `UnitPrice` decimal(10,2) DEFAULT NULL,
  PRIMARY KEY (`Id`),
  KEY `IX_hdn_pharmacy_order_items_MedicineId` (`MedicineId`),
  KEY `IX_hdn_pharmacy_order_items_OrderId` (`OrderId`),
  CONSTRAINT `fk_hdn_order_item_medicine` FOREIGN KEY (`MedicineId`) REFERENCES `hdn_medicines` (`Id`) ON DELETE SET NULL,
  CONSTRAINT `fk_hdn_order_item_order` FOREIGN KEY (`OrderId`) REFERENCES `hdn_pharmacy_orders` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hdn_pharmacy_order_items`
--

LOCK TABLES `hdn_pharmacy_order_items` WRITE;
/*!40000 ALTER TABLE `hdn_pharmacy_order_items` DISABLE KEYS */;
INSERT INTO `hdn_pharmacy_order_items` VALUES (1,1,'Paracetamol','500mg',15,1,2.50),(2,1,'Cetirizine','10mg',5,6,1.50),(3,2,'Unobtainium','1mg',1,NULL,NULL),(4,3,'Paracetamol','500mg',15,1,2.50),(5,3,'Cetirizine','10mg',5,6,1.50),(6,4,'Unobtainium','1mg',1,NULL,NULL);
/*!40000 ALTER TABLE `hdn_pharmacy_order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hdn_pharmacy_orders`
--

DROP TABLE IF EXISTS `hdn_pharmacy_orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hdn_pharmacy_orders` (
  `Id` bigint NOT NULL AUTO_INCREMENT,
  `PrescriptionId` bigint NOT NULL,
  `PatientId` bigint NOT NULL,
  `PatientName` varchar(121) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `PatientEmail` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `DoctorName` varchar(125) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `Status` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `TotalAmount` decimal(12,2) NOT NULL,
  `DispensedBy` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `DispensedAt` datetime(6) DEFAULT NULL,
  `RejectionReason` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `CreatedAt` datetime(6) NOT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `uk_order_prescription` (`PrescriptionId`),
  KEY `idx_order_status` (`Status`,`CreatedAt`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hdn_pharmacy_orders`
--

LOCK TABLES `hdn_pharmacy_orders` WRITE;
/*!40000 ALTER TABLE `hdn_pharmacy_orders` DISABLE KEYS */;
INSERT INTO `hdn_pharmacy_orders` VALUES (1,1,4,'Asha Rao','asha.02e7ce89@mail.local','Dr. Ravi Kumar','DISPENSED',45.00,'pharmacist1','2026-11-11 13:03:38.587441',NULL,'2026-11-11 13:03:37.599852'),(2,2,4,'Asha Rao','asha.02e7ce89@mail.local','Dr. Ravi Kumar','PENDING',0.00,NULL,NULL,NULL,'2026-11-11 13:03:41.564711'),(3,3,5,'Asha Rao','asha.bf2a6c46@mail.local','Dr. Ravi Kumar','DISPENSED',45.00,'pharmacist1','2026-11-11 13:10:32.215351',NULL,'2026-11-11 13:10:30.898492'),(4,4,5,'Asha Rao','asha.bf2a6c46@mail.local','Dr. Ravi Kumar','PENDING',0.00,NULL,NULL,NULL,'2026-11-11 13:10:34.847671');
/*!40000 ALTER TABLE `hdn_pharmacy_orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hjs_medicines`
--

DROP TABLE IF EXISTS `hjs_medicines`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hjs_medicines` (
  `id` int NOT NULL AUTO_INCREMENT,
  `sku` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `genericName` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `unitPrice` decimal(10,2) NOT NULL,
  `stockQuantity` int NOT NULL,
  `reorderLevel` int NOT NULL DEFAULT '20',
  `active` tinyint(1) NOT NULL DEFAULT '1',
  `lastLowStockAlertAt` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_medicine_sku` (`sku`),
  KEY `idx_medicine_name` (`name`),
  KEY `idx_medicine_generic` (`genericName`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_medicines`
--

LOCK TABLES `hjs_medicines` WRITE;
/*!40000 ALTER TABLE `hjs_medicines` DISABLE KEYS */;
INSERT INTO `hjs_medicines` VALUES (1,'MED-PARA500','Paracetamol 500mg','Paracetamol',2.50,439,20,1,NULL),(2,'MED-AMOX500','Amoxicillin 500mg','Amoxicillin',8.00,310,20,1,NULL),(3,'MED-IBU400','Ibuprofen 400mg','Ibuprofen',4.00,400,20,1,NULL),(4,'MED-METF500','Metformin 500mg','Metformin',3.50,350,20,1,NULL),(5,'MED-ATOR10','Atorvastatin 10mg','Atorvastatin',6.00,250,20,1,NULL),(6,'MED-CETI10','Cetirizine 10mg','Cetirizine',1.50,575,20,1,'2026-11-11 13:46:15.304');
/*!40000 ALTER TABLE `hjs_medicines` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hjs_outbox_events`
--

DROP TABLE IF EXISTS `hjs_outbox_events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hjs_outbox_events` (
  `id` int NOT NULL AUTO_INCREMENT,
  `topic` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `key` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` mediumtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `correlationId` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `sentAt` datetime(3) DEFAULT NULL,
  `attempts` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `idx_outbox_unsent` (`sentAt`,`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_outbox_events`
--

LOCK TABLES `hjs_outbox_events` WRITE;
/*!40000 ALTER TABLE `hjs_outbox_events` DISABLE KEYS */;
INSERT INTO `hjs_outbox_events` VALUES (1,'hospital.medicine.dispensed','1','{\"eventId\":\"0777ef96-b04e-4620-a161-1232880780fe\",\"type\":\"MedicineDispensed\",\"occurredAt\":\"2026-11-11T13:43:02.613Z\",\"correlationId\":\"279b5c2e31cf48f8\",\"payload\":{\"orderId\":1,\"prescriptionId\":1,\"patientId\":2,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.a6345ee3@mail.local\",\"totalAmount\":45,\"items\":[{\"medicineName\":\"Paracetamol\",\"quantity\":15,\"unitPrice\":2.5},{\"medicineName\":\"Cetirizine\",\"quantity\":5,\"unitPrice\":1.5}]}}','279b5c2e31cf48f8','2026-11-11 13:43:02.615','2026-11-11 13:43:03.542',1),(2,'hospital.medicine.dispensed','3','{\"eventId\":\"74624613-2fd2-421f-be9f-0a8af868e69b\",\"type\":\"MedicineDispensed\",\"occurredAt\":\"2026-11-11T13:45:56.963Z\",\"correlationId\":\"8085acc8b3a5495e\",\"payload\":{\"orderId\":3,\"prescriptionId\":3,\"patientId\":3,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.5c71ae27@mail.local\",\"totalAmount\":45,\"items\":[{\"medicineName\":\"Paracetamol\",\"quantity\":15,\"unitPrice\":2.5},{\"medicineName\":\"Cetirizine\",\"quantity\":5,\"unitPrice\":1.5}]}}','8085acc8b3a5495e','2026-11-11 13:45:56.965','2026-11-11 13:45:57.962',1),(3,'hospital.notification.requested','low-stock-6','{\"eventId\":\"a36d99f0-03c1-4b76-8a80-85033afd6c49\",\"type\":\"NotificationRequested\",\"occurredAt\":\"2026-11-11T13:46:15.299Z\",\"correlationId\":\"276b600bc2424722\",\"payload\":{\"recipientEmail\":\"pharmacy.admin@hospital.local\",\"channel\":\"EMAIL\",\"subject\":\"Low stock: Cetirizine 10mg\",\"message\":\"Cetirizine 10mg (MED-CETI10) has only 3 unit(s) left (reorder level 10).\",\"eventType\":\"LOW_STOCK\",\"referenceId\":\"6\"}}','276b600bc2424722','2026-11-11 13:46:15.303','2026-11-11 13:46:16.305',1),(4,'hospital.medicine.dispensed','5','{\"eventId\":\"ee0c476e-20c8-4336-9d38-edd08918be8d\",\"type\":\"MedicineDispensed\",\"occurredAt\":\"2026-11-11T13:50:53.174Z\",\"correlationId\":\"5e46d818ae9043a2\",\"payload\":{\"orderId\":5,\"prescriptionId\":5,\"patientId\":4,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.42c18785@mail.local\",\"totalAmount\":45,\"items\":[{\"medicineName\":\"Paracetamol\",\"quantity\":15,\"unitPrice\":2.5},{\"medicineName\":\"Cetirizine\",\"quantity\":5,\"unitPrice\":1.5}]}}','5e46d818ae9043a2','2026-11-11 13:50:53.176','2026-11-11 13:50:53.214',1),(5,'hospital.medicine.dispensed','7','{\"eventId\":\"dbfec0f9-d98f-4f2d-8eb2-f5027da82c90\",\"type\":\"MedicineDispensed\",\"occurredAt\":\"2026-11-12T05:50:31.043Z\",\"correlationId\":\"bc5bcf331ba244ff\",\"payload\":{\"orderId\":7,\"prescriptionId\":7,\"patientId\":5,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.61abfe44@mail.local\",\"totalAmount\":45,\"items\":[{\"medicineName\":\"Paracetamol\",\"quantity\":15,\"unitPrice\":2.5},{\"medicineName\":\"Cetirizine\",\"quantity\":5,\"unitPrice\":1.5}]}}','bc5bcf331ba244ff','2026-11-12 05:50:31.045','2026-11-12 05:50:31.910',1),(6,'hospital.medicine.dispensed','12','{\"eventId\":\"916bc0d4-0c52-4854-8ed3-72aeedc230f4\",\"type\":\"MedicineDispensed\",\"occurredAt\":\"2026-11-12T10:28:21.573Z\",\"correlationId\":\"fe72a755-e151-4c6b-91a9-1c5ccb8d3b70\",\"payload\":{\"orderId\":12,\"prescriptionId\":12,\"patientId\":9,\"patientName\":\"Meera Nairdemmgo\",\"patientEmail\":\"rpatdemm6o@mail.local\",\"totalAmount\":22.5,\"items\":[{\"medicineName\":\"Paracetamol\",\"quantity\":6,\"unitPrice\":2.5},{\"medicineName\":\"Cetirizine\",\"quantity\":5,\"unitPrice\":1.5}]}}','fe72a755-e151-4c6b-91a9-1c5ccb8d3b70','2026-11-12 10:28:21.575','2026-11-12 10:28:22.374',1),(7,'hospital.medicine.dispensed','13','{\"eventId\":\"fea8a2ce-c7c5-4fdb-8dfd-65fb3d5ca1ad\",\"type\":\"MedicineDispensed\",\"occurredAt\":\"2026-11-12T10:48:08.888Z\",\"correlationId\":\"1b52cfca-d02a-431b-97b6-e4c986915384\",\"payload\":{\"orderId\":13,\"prescriptionId\":13,\"patientId\":10,\"patientName\":\"Meera Nairdfccpr\",\"patientEmail\":\"rpatdfc2pr@mail.local\",\"totalAmount\":22.5,\"items\":[{\"medicineName\":\"Paracetamol\",\"quantity\":6,\"unitPrice\":2.5},{\"medicineName\":\"Cetirizine\",\"quantity\":5,\"unitPrice\":1.5}]}}','1b52cfca-d02a-431b-97b6-e4c986915384','2026-11-12 10:48:08.889','2026-11-12 10:48:09.542',1),(8,'hospital.medicine.dispensed','14','{\"eventId\":\"2c5683fa-bd88-486c-bb2a-9981023919bd\",\"type\":\"MedicineDispensed\",\"occurredAt\":\"2026-11-12T10:50:35.016Z\",\"correlationId\":\"9f0b8fee-38a1-48fb-8273-2d4c1a3048f6\",\"payload\":{\"orderId\":14,\"prescriptionId\":14,\"patientId\":11,\"patientName\":\"Meera Nairdffgcz\",\"patientEmail\":\"rpatdff6cz@mail.local\",\"totalAmount\":22.5,\"items\":[{\"medicineName\":\"Paracetamol\",\"quantity\":6,\"unitPrice\":2.5},{\"medicineName\":\"Cetirizine\",\"quantity\":5,\"unitPrice\":1.5}]}}','9f0b8fee-38a1-48fb-8273-2d4c1a3048f6','2026-11-12 10:50:35.017','2026-11-12 10:50:35.555',1),(9,'hospital.medicine.dispensed','16','{\"eventId\":\"e1dd0185-a68f-4f50-9598-bac2960bc3b7\",\"type\":\"MedicineDispensed\",\"occurredAt\":\"2026-11-12T15:01:06.946Z\",\"correlationId\":\"829d62b4-42e5-4924-8401-0061998eb0b7\",\"payload\":{\"orderId\":16,\"prescriptionId\":16,\"patientId\":6,\"patientName\":\"Meera Nair\",\"patientEmail\":\"rpatdedqey@mail.local\",\"totalAmount\":40,\"items\":[{\"medicineName\":\"Amoxicillin 500mg\",\"quantity\":5,\"unitPrice\":8}]}}','829d62b4-42e5-4924-8401-0061998eb0b7','2026-11-12 15:01:06.949','2026-11-12 15:01:07.499',1),(10,'hospital.medicine.dispensed','19','{\"eventId\":\"90e75ec3-c1fb-40a7-811e-0df5bbb66f16\",\"type\":\"MedicineDispensed\",\"occurredAt\":\"2026-11-13T06:19:53.607Z\",\"correlationId\":\"f7cac3491679466e\",\"payload\":{\"orderId\":19,\"prescriptionId\":19,\"patientId\":18,\"patientName\":\"E2E Patient31177\",\"patientEmail\":\"e2e_pat_31177@example.com\",\"totalAmount\":15,\"items\":[{\"medicineName\":\"Paracetamol 500mg\",\"quantity\":6,\"unitPrice\":2.5}]}}','f7cac3491679466e','2026-11-13 06:19:53.609','2026-11-13 06:19:54.344',1),(11,'hospital.medicine.dispensed','20','{\"eventId\":\"f2cf9825-307b-46e9-8b0b-25e7a496d2eb\",\"type\":\"MedicineDispensed\",\"occurredAt\":\"2026-11-13T06:20:30.586Z\",\"correlationId\":\"9b648f01b9744c44\",\"payload\":{\"orderId\":20,\"prescriptionId\":20,\"patientId\":18,\"patientName\":\"E2E Patient31177\",\"patientEmail\":\"e2e_pat_31177@example.com\",\"totalAmount\":15,\"items\":[{\"medicineName\":\"Paracetamol 500mg\",\"quantity\":6,\"unitPrice\":2.5}]}}','9b648f01b9744c44','2026-11-13 06:20:30.587','2026-11-13 06:20:31.340',1),(12,'hospital.medicine.dispensed','22','{\"eventId\":\"cd4eab53-e73f-467f-a27a-3852814dda77\",\"type\":\"MedicineDispensed\",\"occurredAt\":\"2026-11-13T06:24:55.223Z\",\"correlationId\":\"04cbcb6bf84e4f50\",\"payload\":{\"orderId\":22,\"prescriptionId\":22,\"patientId\":18,\"patientName\":\"E2E Patient31177\",\"patientEmail\":\"e2e_pat_31177@example.com\",\"totalAmount\":15,\"items\":[{\"medicineName\":\"Paracetamol 500mg\",\"quantity\":6,\"unitPrice\":2.5}]}}','04cbcb6bf84e4f50','2026-11-13 06:24:55.224','2026-11-13 06:24:55.438',1);
/*!40000 ALTER TABLE `hjs_outbox_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hjs_pharmacy_order_items`
--

DROP TABLE IF EXISTS `hjs_pharmacy_order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hjs_pharmacy_order_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `orderId` int NOT NULL,
  `medicineName` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `dosage` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `quantity` int NOT NULL,
  `medicineId` int DEFAULT NULL,
  `unitPrice` decimal(10,2) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `hjs_pharmacy_order_items_orderId_fkey` (`orderId`),
  KEY `hjs_pharmacy_order_items_medicineId_fkey` (`medicineId`),
  CONSTRAINT `hjs_pharmacy_order_items_medicineId_fkey` FOREIGN KEY (`medicineId`) REFERENCES `hjs_medicines` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `hjs_pharmacy_order_items_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `hjs_pharmacy_orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=37 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_pharmacy_order_items`
--

LOCK TABLES `hjs_pharmacy_order_items` WRITE;
/*!40000 ALTER TABLE `hjs_pharmacy_order_items` DISABLE KEYS */;
INSERT INTO `hjs_pharmacy_order_items` VALUES (1,1,'Paracetamol','500mg',15,1,2.50),(2,1,'Cetirizine','10mg',5,6,1.50),(3,2,'Unobtainium','1mg',1,NULL,NULL),(4,3,'Paracetamol','500mg',15,1,2.50),(5,3,'Cetirizine','10mg',5,6,1.50),(6,4,'Unobtainium','1mg',1,NULL,NULL),(7,5,'Paracetamol','500mg',15,1,2.50),(8,5,'Cetirizine','10mg',5,6,1.50),(9,6,'Unobtainium','1mg',1,NULL,NULL),(10,7,'Paracetamol','500mg',15,1,2.50),(11,7,'Cetirizine','10mg',5,6,1.50),(12,8,'Unobtainium','1mg',1,NULL,NULL),(13,9,'Paracetamol','500mg',6,1,2.50),(14,9,'Cetirizine','10mg',5,6,1.50),(15,10,'Paracetamol','500mg',6,1,2.50),(16,10,'Cetirizine','10mg',5,6,1.50),(17,11,'Paracetamol','500mg',6,1,2.50),(18,11,'Cetirizine','10mg',5,6,1.50),(19,12,'Paracetamol','500mg',6,1,2.50),(20,12,'Cetirizine','10mg',5,6,1.50),(21,13,'Paracetamol','500mg',6,1,2.50),(22,13,'Cetirizine','10mg',5,6,1.50),(23,14,'Paracetamol','500mg',6,1,2.50),(24,14,'Cetirizine','10mg',5,6,1.50),(25,15,'Amoxicillin 500mg','500mg',5,2,8.00),(26,16,'Amoxicillin 500mg','500mg',5,2,8.00),(27,17,'Amoxicillin 500mg','500mg',5,2,8.00),(28,18,'Paracetamol 500mg','500mg',5,1,2.50),(29,18,'Amoxicillin 500mg','500mg',5,2,8.00),(30,19,'Paracetamol 500mg','500mg',6,1,2.50),(31,20,'Paracetamol 500mg','500mg',6,1,2.50),(32,21,'Paracetamol 500mg','500mg',5,1,2.50),(33,21,'Amoxicillin 500mg','500mg',5,2,8.00),(34,22,'Paracetamol 500mg','500mg',6,1,2.50),(35,23,'Paracetamol 500mg','500mg',5,1,2.50),(36,23,'Amoxicillin 500mg','500mg',5,2,8.00);
/*!40000 ALTER TABLE `hjs_pharmacy_order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hjs_pharmacy_orders`
--

DROP TABLE IF EXISTS `hjs_pharmacy_orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hjs_pharmacy_orders` (
  `id` int NOT NULL AUTO_INCREMENT,
  `prescriptionId` int NOT NULL,
  `patientId` int NOT NULL,
  `patientName` varchar(121) COLLATE utf8mb4_unicode_ci NOT NULL,
  `patientEmail` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `doctorName` varchar(125) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `totalAmount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `dispensedBy` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `dispensedAt` datetime(3) DEFAULT NULL,
  `rejectionReason` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_order_prescription` (`prescriptionId`),
  KEY `idx_order_status` (`status`,`createdAt`)
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_pharmacy_orders`
--

LOCK TABLES `hjs_pharmacy_orders` WRITE;
/*!40000 ALTER TABLE `hjs_pharmacy_orders` DISABLE KEYS */;
INSERT INTO `hjs_pharmacy_orders` VALUES (1,1,2,'Asha Rao','asha.a6345ee3@mail.local','Dr. Ravi Kumar','DISPENSED',45.00,'pharmacist1','2026-11-11 13:43:02.612',NULL,'2026-11-11 13:43:02.124'),(2,2,2,'Asha Rao','asha.a6345ee3@mail.local','Dr. Ravi Kumar','PENDING',0.00,NULL,NULL,NULL,'2026-11-11 13:43:04.114'),(3,3,3,'Asha Rao','asha.5c71ae27@mail.local','Dr. Ravi Kumar','DISPENSED',45.00,'pharmacist1','2026-11-11 13:45:56.962',NULL,'2026-11-11 13:45:56.910'),(4,4,3,'Asha Rao','asha.5c71ae27@mail.local','Dr. Ravi Kumar','PENDING',0.00,NULL,NULL,NULL,'2026-11-11 13:45:58.900'),(5,5,4,'Asha Rao','asha.42c18785@mail.local','Dr. Ravi Kumar','DISPENSED',45.00,'pharmacist1','2026-11-11 13:50:53.173',NULL,'2026-11-11 13:50:52.575'),(6,6,4,'Asha Rao','asha.42c18785@mail.local','Dr. Ravi Kumar','PENDING',0.00,NULL,NULL,NULL,'2026-11-11 13:50:54.566'),(7,7,5,'Asha Rao','asha.61abfe44@mail.local','Dr. Ravi Kumar','DISPENSED',45.00,'pharmacist1','2026-11-12 05:50:31.041',NULL,'2026-11-12 05:50:30.963'),(8,8,5,'Asha Rao','asha.61abfe44@mail.local','Dr. Ravi Kumar','PENDING',0.00,NULL,NULL,NULL,'2026-11-12 05:50:32.948'),(9,9,6,'Meera Nair','rpatdedqey@mail.local','Dr. Sunil Verma','PENDING',0.00,NULL,NULL,NULL,'2026-11-12 10:23:03.407'),(10,10,6,'Meera Nair','rpatdedqey@mail.local','Dr. Sunil Verma','PENDING',0.00,NULL,NULL,NULL,'2026-11-12 10:23:17.398'),(11,11,6,'Meera Nair','rpatdedqey@mail.local','Dr. Sunil Verma','PENDING',0.00,NULL,NULL,NULL,'2026-11-12 10:23:52.392'),(12,12,9,'Meera Nairdemmgo','rpatdemm6o@mail.local','Dr. Sunil Vermademmgo','DISPENSED',22.50,'pharmacist1','2026-11-12 10:28:21.572',NULL,'2026-11-12 10:28:18.424'),(13,13,10,'Meera Nairdfccpr','rpatdfc2pr@mail.local','Dr. Sunil Vermadfccpr','DISPENSED',22.50,'pharmacist1','2026-11-12 10:48:08.887',NULL,'2026-11-12 10:48:05.518'),(14,14,11,'Meera Nairdffgcz','rpatdff6cz@mail.local','Dr. Sunil Vermadffgcz','DISPENSED',22.50,'pharmacist1','2026-11-12 10:50:35.015',NULL,'2026-11-12 10:50:31.523'),(15,15,6,'Meera Nair','rpatdedqey@mail.local','Dr. Ravi Kumar','PENDING',0.00,NULL,NULL,NULL,'2026-11-12 14:38:18.165'),(16,16,6,'Meera Nair','rpatdedqey@mail.local','Dr. Ravi Kumar','DISPENSED',40.00,'pharmacist1','2026-11-12 15:01:06.941',NULL,'2026-11-12 14:40:14.172'),(17,17,6,'Meera Nair','rpatdedqey@mail.local','Dr. Ravi Kumar','PENDING',0.00,NULL,NULL,NULL,'2026-11-12 15:12:12.731'),(18,18,17,'Test Patientytgbw','pat_ytgbw@example.com','Dr. Ravi Kumar','PENDING',0.00,NULL,NULL,NULL,'2026-11-13 06:17:23.565'),(19,19,18,'E2E Patient31177','e2e_pat_31177@example.com','Dr. Ravi Kumar','DISPENSED',15.00,'pharmacist1','2026-11-13 06:19:53.605',NULL,'2026-11-13 06:19:48.249'),(20,20,18,'E2E Patient31177','e2e_pat_31177@example.com','Dr. Ravi Kumar','DISPENSED',15.00,'pharmacist1','2026-11-13 06:20:30.585',NULL,'2026-11-13 06:20:25.252'),(21,21,19,'Test Patient0sef5','pat_0sef5@example.com','Dr. Ravi Kumar','PENDING',0.00,NULL,NULL,NULL,'2026-11-13 06:24:25.367'),(22,22,18,'E2E Patient31177','e2e_pat_31177@example.com','Dr. Ravi Kumar','DISPENSED',15.00,'pharmacist1','2026-11-13 06:24:55.219',NULL,'2026-11-13 06:24:49.310'),(23,23,20,'Test Patientz3tlw','pat_z3tlw@example.com','Dr. Ravi Kumar','PENDING',0.00,NULL,NULL,NULL,'2026-11-13 06:26:25.368');
/*!40000 ALTER TABLE `hjs_pharmacy_orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hjs_processed_events`
--

DROP TABLE IF EXISTS `hjs_processed_events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hjs_processed_events` (
  `id` int NOT NULL AUTO_INCREMENT,
  `eventId` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `consumer` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `processedAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_processed_event_consumer` (`eventId`,`consumer`)
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_processed_events`
--

LOCK TABLES `hjs_processed_events` WRITE;
/*!40000 ALTER TABLE `hjs_processed_events` DISABLE KEYS */;
INSERT INTO `hjs_processed_events` VALUES (1,'1f20fb2c-8a4b-4237-aa3c-2e159ab79a45','pharmacy-service:hospital.prescription.created','2026-11-11 13:43:02.126'),(2,'a9b72643-af60-402b-9fa1-7d087feb1e5f','pharmacy-service:hospital.prescription.created','2026-11-11 13:43:04.115'),(3,'f754419c-17f2-4faa-abdc-4540c7f6aaf0','pharmacy-service:hospital.prescription.created','2026-11-11 13:45:56.912'),(4,'ba86463a-5804-4df4-b645-1c8d77af7d7d','pharmacy-service:hospital.prescription.created','2026-11-11 13:45:58.901'),(5,'1ccc4fd7-877b-414a-b432-9a8b3871c900','pharmacy-service:hospital.prescription.created','2026-11-11 13:50:52.577'),(6,'899d04ac-de01-4710-88df-4d368329394f','pharmacy-service:hospital.prescription.created','2026-11-11 13:50:54.567'),(7,'7b9e721e-13e1-4579-9c4a-f2839d781d3f','pharmacy-service:hospital.prescription.created','2026-11-12 05:50:30.965'),(8,'d42ac0e2-f382-4cc6-a701-b2815cbe59a6','pharmacy-service:hospital.prescription.created','2026-11-12 05:50:32.950'),(9,'097c1117-15f3-4f46-a475-b7cebde2aa91','pharmacy-service:hospital.prescription.created','2026-11-12 10:23:03.409'),(10,'b53a8565-f9ae-441d-9966-871e624e1ee8','pharmacy-service:hospital.prescription.created','2026-11-12 10:23:17.400'),(11,'9d0d5e92-173b-4dd0-82ed-d0b940ad280b','pharmacy-service:hospital.prescription.created','2026-11-12 10:23:52.394'),(12,'52739bb6-6e8c-4ec0-aeda-97c36c2fecc6','pharmacy-service:hospital.prescription.created','2026-11-12 10:28:18.426'),(13,'926d542e-b99b-45b9-a87d-e226e24035b6','pharmacy-service:hospital.prescription.created','2026-11-12 10:48:05.520'),(14,'ea1147dd-286c-4ac1-bf33-b2165cb18341','pharmacy-service:hospital.prescription.created','2026-11-12 10:50:31.525'),(15,'119c3a75-1519-406c-8b97-47a636244465','pharmacy-service:hospital.prescription.created','2026-11-12 14:38:18.168'),(16,'ab404587-5748-4f9c-8ab6-8211a441946d','pharmacy-service:hospital.prescription.created','2026-11-12 14:40:14.176'),(17,'138d7c94-5d09-4203-9d9f-ba37e9af5c81','pharmacy-service:hospital.prescription.created','2026-11-12 15:12:12.749'),(18,'ac7c20cd-4ab0-43f9-b944-e9f3338958b8','pharmacy-service:hospital.prescription.created','2026-11-13 06:17:23.707'),(19,'8a974881-77af-4bca-9fac-6270735e0e5e','pharmacy-service:hospital.prescription.created','2026-11-13 06:19:48.251'),(20,'a6a51da8-aba3-4d6c-a3dd-186cbf47b3c9','pharmacy-service:hospital.prescription.created','2026-11-13 06:20:25.255'),(21,'46972838-bec6-4e4d-9e81-2175087bfb30','pharmacy-service:hospital.prescription.created','2026-11-13 06:24:25.380'),(22,'ce8a7d9c-7454-48a7-8a2b-1ffd13871947','pharmacy-service:hospital.prescription.created','2026-11-13 06:24:49.313'),(23,'b5385c2c-d774-4de5-80a7-102cd2fcbc83','pharmacy-service:hospital.prescription.created','2026-11-13 06:26:25.377');
/*!40000 ALTER TABLE `hjs_processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `medicines`
--

DROP TABLE IF EXISTS `medicines`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `medicines` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `active` bit(1) NOT NULL,
  `generic_name` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `last_low_stock_alert_at` datetime(6) DEFAULT NULL,
  `name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `reorder_level` int NOT NULL,
  `sku` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `stock_quantity` int NOT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  `version` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_medicine_sku` (`sku`),
  KEY `idx_medicine_name` (`name`),
  KEY `idx_medicine_generic` (`generic_name`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `medicines`
--

LOCK TABLES `medicines` WRITE;
/*!40000 ALTER TABLE `medicines` DISABLE KEYS */;
INSERT INTO `medicines` VALUES (1,0x01,'Paracetamol',NULL,'Paracetamol 500mg',20,'MED-PARA500',470,2.50,2),(2,0x01,'Amoxicillin',NULL,'Amoxicillin 500mg',20,'MED-AMOX500',300,8.00,0),(3,0x01,'Ibuprofen',NULL,'Ibuprofen 400mg',20,'MED-IBU400',400,4.00,0),(4,0x01,'Metformin',NULL,'Metformin 500mg',20,'MED-METF500',350,3.50,0),(5,0x01,'Atorvastatin',NULL,'Atorvastatin 10mg',20,'MED-ATOR10',250,6.00,0),(6,0x01,'Cetirizine','2026-11-11 12:23:34.653046','Cetirizine 10mg',20,'MED-CETI10',595,1.50,5);
/*!40000 ALTER TABLE `medicines` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outbox_events`
--

DROP TABLE IF EXISTS `outbox_events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `outbox_events` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `attempts` int NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `event_key` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `payload` mediumtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `sent_at` datetime(6) DEFAULT NULL,
  `topic` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_outbox_unsent` (`sent_at`,`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outbox_events`
--

LOCK TABLES `outbox_events` WRITE;
/*!40000 ALTER TABLE `outbox_events` DISABLE KEYS */;
INSERT INTO `outbox_events` VALUES (1,1,'2026-11-11 12:11:27.166628','1','{\"eventId\":\"f753613a-08b2-4181-b039-34c46a52fa0c\",\"occurredAt\":\"2026-11-11T12:11:27.166029985Z\",\"orderId\":1,\"prescriptionId\":1,\"patientId\":2,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.cc3494b7@mail.local\",\"totalAmount\":45.00,\"items\":[{\"medicineName\":\"Paracetamol\",\"quantity\":15,\"unitPrice\":2.50},{\"medicineName\":\"Cetirizine\",\"quantity\":5,\"unitPrice\":1.50}]}','2026-11-11 12:11:27.241689','hospital.medicine.dispensed'),(2,1,'2026-11-11 12:23:34.670969','low-stock-6','{\"eventId\":\"67970466-a190-4cf8-a639-4335f0620bca\",\"occurredAt\":\"2026-11-11T12:23:34.653046148Z\",\"recipientEmail\":\"pharmacy.admin@hospital.local\",\"channel\":\"EMAIL\",\"subject\":\"Low stock: Cetirizine 10mg\",\"message\":\"Cetirizine 10mg (MED-CETI10) has only 3 unit(s) left (reorder level 10).\",\"eventType\":\"LOW_STOCK\",\"referenceId\":\"6\"}','2026-11-11 12:23:34.758162','hospital.notification.requested'),(3,1,'2026-11-11 12:27:20.003576','3','{\"eventId\":\"c1e5d0a3-6da4-49f6-8b27-f50f195db9fd\",\"occurredAt\":\"2026-11-11T12:27:20.003001354Z\",\"orderId\":3,\"prescriptionId\":3,\"patientId\":3,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.f1da9481@mail.local\",\"totalAmount\":45.00,\"items\":[{\"medicineName\":\"Paracetamol\",\"quantity\":15,\"unitPrice\":2.50},{\"medicineName\":\"Cetirizine\",\"quantity\":5,\"unitPrice\":1.50}]}','2026-11-11 12:27:20.079993','hospital.medicine.dispensed');
/*!40000 ALTER TABLE `outbox_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pharmacy_order_items`
--

DROP TABLE IF EXISTS `pharmacy_order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pharmacy_order_items` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `dosage` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `medicine_name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity` int NOT NULL,
  `unit_price` decimal(10,2) DEFAULT NULL,
  `medicine_id` bigint DEFAULT NULL,
  `order_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_order_item_medicine` (`medicine_id`),
  KEY `fk_order_item_order` (`order_id`),
  CONSTRAINT `fk_order_item_medicine` FOREIGN KEY (`medicine_id`) REFERENCES `medicines` (`id`),
  CONSTRAINT `fk_order_item_order` FOREIGN KEY (`order_id`) REFERENCES `pharmacy_orders` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pharmacy_order_items`
--

LOCK TABLES `pharmacy_order_items` WRITE;
/*!40000 ALTER TABLE `pharmacy_order_items` DISABLE KEYS */;
INSERT INTO `pharmacy_order_items` VALUES (1,'500mg','Paracetamol',15,2.50,1,1),(2,'10mg','Cetirizine',5,1.50,6,1),(3,'1mg','Unobtainium',1,NULL,NULL,2),(4,'500mg','Paracetamol',15,2.50,1,3),(5,'10mg','Cetirizine',5,1.50,6,3),(6,'1mg','Unobtainium',1,NULL,NULL,4);
/*!40000 ALTER TABLE `pharmacy_order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pharmacy_orders`
--

DROP TABLE IF EXISTS `pharmacy_orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pharmacy_orders` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `created_at` datetime(6) NOT NULL,
  `dispensed_at` datetime(6) DEFAULT NULL,
  `dispensed_by` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `doctor_name` varchar(125) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `patient_email` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `patient_id` bigint NOT NULL,
  `patient_name` varchar(121) COLLATE utf8mb4_unicode_ci NOT NULL,
  `prescription_id` bigint NOT NULL,
  `rejection_reason` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('DISPENSED','PENDING','REJECTED') COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_amount` decimal(12,2) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_order_prescription` (`prescription_id`),
  KEY `idx_order_status` (`status`,`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pharmacy_orders`
--

LOCK TABLES `pharmacy_orders` WRITE;
/*!40000 ALTER TABLE `pharmacy_orders` DISABLE KEYS */;
INSERT INTO `pharmacy_orders` VALUES (1,'2026-11-11 12:11:26.037711','2026-11-11 12:11:27.165716','pharmacist1','Dr. Ravi Kumar','asha.cc3494b7@mail.local',2,'Asha Rao',1,NULL,'DISPENSED',45.00),(2,'2026-11-11 12:11:28.391408',NULL,NULL,'Dr. Ravi Kumar','asha.cc3494b7@mail.local',2,'Asha Rao',2,NULL,'PENDING',0.00),(3,'2026-11-11 12:27:18.788862','2026-11-11 12:27:20.002700','pharmacist1','Dr. Ravi Kumar','asha.f1da9481@mail.local',3,'Asha Rao',3,NULL,'DISPENSED',45.00),(4,'2026-11-11 12:27:21.253918',NULL,NULL,'Dr. Ravi Kumar','asha.f1da9481@mail.local',3,'Asha Rao',4,NULL,'PENDING',0.00);
/*!40000 ALTER TABLE `pharmacy_orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `processed_events`
--

DROP TABLE IF EXISTS `processed_events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `processed_events` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `consumer` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `event_id` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `processed_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_processed_event_consumer` (`event_id`,`consumer`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `processed_events`
--

LOCK TABLES `processed_events` WRITE;
/*!40000 ALTER TABLE `processed_events` DISABLE KEYS */;
INSERT INTO `processed_events` VALUES (1,'pharmacy-service:prescription-created','9106f816-6578-497f-84a7-fca195c12003','2026-11-11 12:11:26.087606'),(2,'pharmacy-service:prescription-created','699f4db5-7991-4ae1-9b39-6f90d8bc441c','2026-11-11 12:11:28.397772'),(3,'pharmacy-service:prescription-created','d7ad8c5d-b931-4f60-9be7-e1d822981732','2026-11-11 12:27:18.860255'),(4,'pharmacy-service:prescription-created','0550a117-a40a-4f5b-afc7-39afe1eed06d','2026-11-11 12:27:21.259963');
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'PharmacyDB'
--

--
-- Dumping routines for database 'PharmacyDB'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-25 17:59:32
