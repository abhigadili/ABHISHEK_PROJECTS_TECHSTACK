-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: MedicalRecordsDB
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
-- Current Database: `MedicalRecordsDB`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `MedicalRecordsDB` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `MedicalRecordsDB`;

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
INSERT INTO `__hdn_migrations_history` VALUES ('20261111125034_InitialCreate','8.0.10');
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
INSERT INTO `_prisma_migrations` VALUES ('7835c287-3234-4197-96b2-b8ee2996371d','db4f26fc31b9f62632c0f1bfb9a686af1b82267e3949cc63522940a7a90e2a3a','2026-11-11 13:33:51.001','20261111000000_init','',NULL,'2026-11-11 13:33:51.001',0);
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
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hdn_inbox_messages`
--

LOCK TABLES `hdn_inbox_messages` WRITE;
/*!40000 ALTER TABLE `hdn_inbox_messages` DISABLE KEYS */;
INSERT INTO `hdn_inbox_messages` VALUES (1,'69c1e35b-08d1-437d-a033-c90edc3b3b83','medical-records-service:PatientRegisteredHandler','2026-11-11 12:58:58.991624'),(2,'0c219098-97aa-4d2d-93a5-5944a96241a8','medical-records-service:PatientRegisteredHandler','2026-11-11 13:01:19.706445'),(3,'7a72a268-697e-4f97-b0ed-b55585bb26af','medical-records-service:PatientRegisteredHandler','2026-11-11 13:01:59.542467'),(4,'c200cadc-d34a-4a23-a04f-168ad17de58d','medical-records-service:PatientRegisteredHandler','2026-11-11 13:03:20.781636'),(5,'78a0d6f0-c36a-466f-b080-627adab5243d','medical-records-service:LabReportHandler','2026-11-11 13:03:34.830153'),(6,'3b3e731b-cacd-44aa-905f-88ebf3c34e0b','medical-records-service:PrescriptionHandler','2026-11-11 13:03:37.571884'),(7,'d53e25fd-6068-47de-8f2d-4b5b315969ee','medical-records-service:PrescriptionHandler','2026-11-11 13:03:41.566246'),(8,'f1ab8baf-2650-42e1-ba91-d38e9b9db360','medical-records-service:PatientRegisteredHandler','2026-11-11 13:10:14.752148'),(9,'419a4225-9c42-42fa-84b6-9eaaef005d26','medical-records-service:LabReportHandler','2026-11-11 13:10:29.002270'),(10,'340c9ad0-d0c8-48df-9f7f-985867c9980d','medical-records-service:PrescriptionHandler','2026-11-11 13:10:30.869955'),(11,'9dae38f3-b84e-4088-9991-e186f96cbb2c','medical-records-service:PrescriptionHandler','2026-11-11 13:10:34.848412');
/*!40000 ALTER TABLE `hdn_inbox_messages` ENABLE KEYS */;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hdn_outbox_messages`
--

LOCK TABLES `hdn_outbox_messages` WRITE;
/*!40000 ALTER TABLE `hdn_outbox_messages` DISABLE KEYS */;
/*!40000 ALTER TABLE `hdn_outbox_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hdn_patient_records`
--

DROP TABLE IF EXISTS `hdn_patient_records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hdn_patient_records` (
  `Id` bigint NOT NULL AUTO_INCREMENT,
  `PatientId` bigint NOT NULL,
  `PatientName` varchar(121) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ChronicConditions` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `CreatedAt` datetime(6) NOT NULL,
  `UpdatedAt` datetime(6) NOT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `uk_record_patient` (`PatientId`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hdn_patient_records`
--

LOCK TABLES `hdn_patient_records` WRITE;
/*!40000 ALTER TABLE `hdn_patient_records` DISABLE KEYS */;
INSERT INTO `hdn_patient_records` VALUES (1,1,'A B',NULL,'2026-11-11 12:58:58.891795','2026-11-11 12:58:58.891795'),(2,2,'Asha Rao',NULL,'2026-11-11 13:01:19.704296','2026-11-11 13:01:19.704296'),(3,3,'Asha Rao',NULL,'2026-11-11 13:01:59.382179','2026-11-11 13:01:59.382179'),(4,4,'Asha Rao',NULL,'2026-11-11 13:03:20.613423','2026-11-11 13:03:20.613423'),(5,5,'Asha Rao',NULL,'2026-11-11 13:10:14.633393','2026-11-11 13:10:14.633393');
/*!40000 ALTER TABLE `hdn_patient_records` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hdn_record_entries`
--

DROP TABLE IF EXISTS `hdn_record_entries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hdn_record_entries` (
  `Id` bigint NOT NULL AUTO_INCREMENT,
  `RecordId` bigint NOT NULL,
  `PatientId` bigint NOT NULL,
  `EntryType` varchar(15) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Title` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Details` varchar(4000) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `DoctorId` bigint DEFAULT NULL,
  `ReferenceType` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `ReferenceId` bigint DEFAULT NULL,
  `Source` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `RecordedAt` datetime(6) NOT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `uk_entry_reference` (`EntryType`,`ReferenceType`,`ReferenceId`),
  KEY `IX_hdn_record_entries_RecordId` (`RecordId`),
  KEY `idx_entry_patient_time` (`PatientId`,`RecordedAt`),
  CONSTRAINT `fk_hdn_entry_record` FOREIGN KEY (`RecordId`) REFERENCES `hdn_patient_records` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hdn_record_entries`
--

LOCK TABLES `hdn_record_entries` WRITE;
/*!40000 ALTER TABLE `hdn_record_entries` DISABLE KEYS */;
INSERT INTO `hdn_record_entries` VALUES (1,4,4,'LAB_REPORT','Lab report: Complete Blood Count (ABNORMAL)','Hemoglobin 9.1 g/dL (low)',3,'LAB_REPORT',1,'EVENT','2026-11-11 13:03:34.797594'),(2,4,4,'PRESCRIPTION','Prescription #1 by Dr. Ravi Kumar','Diagnosis: Mild anaemia\n- Paracetamol 500mg, TID, 5 days\n- Cetirizine 10mg, OD, 5 days\n',3,'PRESCRIPTION',1,'EVENT','2026-11-11 13:03:37.569748'),(3,4,4,'PRESCRIPTION','Prescription #2 by Dr. Ravi Kumar','Diagnosis: Mild anaemia\n- Unobtainium 1mg, OD, 1 days\n',3,'PRESCRIPTION',2,'EVENT','2026-11-11 13:03:41.564138'),(4,5,5,'LAB_REPORT','Lab report: Complete Blood Count (ABNORMAL)','Hemoglobin 9.1 g/dL (low)',4,'LAB_REPORT',2,'EVENT','2026-11-11 13:10:28.974095'),(5,5,5,'PRESCRIPTION','Prescription #3 by Dr. Ravi Kumar','Diagnosis: Mild anaemia\n- Paracetamol 500mg, TID, 5 days\n- Cetirizine 10mg, OD, 5 days\n',4,'PRESCRIPTION',3,'EVENT','2026-11-11 13:10:30.868371'),(6,5,5,'PRESCRIPTION','Prescription #4 by Dr. Ravi Kumar','Diagnosis: Mild anaemia\n- Unobtainium 1mg, OD, 1 days\n',4,'PRESCRIPTION',4,'EVENT','2026-11-11 13:10:34.847073');
/*!40000 ALTER TABLE `hdn_record_entries` ENABLE KEYS */;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_outbox_events`
--

LOCK TABLES `hjs_outbox_events` WRITE;
/*!40000 ALTER TABLE `hjs_outbox_events` DISABLE KEYS */;
/*!40000 ALTER TABLE `hjs_outbox_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hjs_patient_records`
--

DROP TABLE IF EXISTS `hjs_patient_records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hjs_patient_records` (
  `id` int NOT NULL AUTO_INCREMENT,
  `patientId` int NOT NULL,
  `patientName` varchar(121) COLLATE utf8mb4_unicode_ci NOT NULL,
  `chronicConditions` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_record_patient` (`patientId`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_patient_records`
--

LOCK TABLES `hjs_patient_records` WRITE;
/*!40000 ALTER TABLE `hjs_patient_records` DISABLE KEYS */;
INSERT INTO `hjs_patient_records` VALUES (1,1,'A B',NULL,'2026-11-11 13:42:37.727','2026-11-11 13:42:37.727'),(2,2,'Asha Rao',NULL,'2026-11-11 13:42:53.001','2026-11-11 13:42:53.001'),(3,3,'Asha Rao',NULL,'2026-11-11 13:45:47.942','2026-11-11 13:45:47.942'),(4,4,'Asha Rao',NULL,'2026-11-11 13:50:44.160','2026-11-11 13:50:44.160'),(5,5,'Asha Rao',NULL,'2026-11-12 05:50:21.644','2026-11-12 05:50:21.644'),(6,6,'Meera Nair',NULL,'2026-11-12 10:21:01.972','2026-11-12 10:21:01.972'),(7,7,'Meera Nair',NULL,'2026-11-12 10:22:10.969','2026-11-12 10:22:10.969'),(8,8,'Meera Nairdekiev',NULL,'2026-11-12 10:26:04.984','2026-11-12 10:26:04.984'),(9,9,'Meera Nairdemmgo',NULL,'2026-11-12 10:27:56.993','2026-11-12 10:27:56.993'),(10,10,'Meera Nairdfccpr',NULL,'2026-11-12 10:47:44.548','2026-11-12 10:47:44.548'),(11,11,'Meera Nairdffgcz',NULL,'2026-11-12 10:50:09.547','2026-11-12 10:50:09.547'),(12,12,'Abhi Gggg',NULL,'2026-11-12 11:19:31.528','2026-11-12 11:19:31.528'),(13,13,'Nila Patel',NULL,'2026-11-12 14:41:26.720','2026-11-12 14:41:26.720'),(14,14,'Test Patientxjzk4',NULL,'2026-11-13 06:12:28.236','2026-11-13 06:12:28.236'),(15,15,'Test Patientloj3g',NULL,'2026-11-13 06:13:58.142','2026-11-13 06:13:58.142'),(16,16,'Test Patientr4nnd',NULL,'2026-11-13 06:15:06.151','2026-11-13 06:15:06.151'),(17,17,'Test Patientytgbw',NULL,'2026-11-13 06:16:48.231','2026-11-13 06:16:48.231'),(18,18,'E2E Patient31177',NULL,'2026-11-13 06:18:10.285','2026-11-13 06:18:10.285'),(19,19,'Test Patient0sef5',NULL,'2026-11-13 06:23:51.437','2026-11-13 06:23:51.437'),(20,20,'Test Patientz3tlw',NULL,'2026-11-13 06:26:05.398','2026-11-13 06:26:05.398');
/*!40000 ALTER TABLE `hjs_patient_records` ENABLE KEYS */;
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
) ENGINE=InnoDB AUTO_INCREMENT=61 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_processed_events`
--

LOCK TABLES `hjs_processed_events` WRITE;
/*!40000 ALTER TABLE `hjs_processed_events` DISABLE KEYS */;
INSERT INTO `hjs_processed_events` VALUES (1,'0e7c5850-6853-46e0-899d-8b122c7fa520','medical-records-service:hospital.patient.registered','2026-11-11 13:42:37.728'),(2,'c3da28f4-4466-4286-acc2-57222075f2d6','medical-records-service:hospital.patient.registered','2026-11-11 13:42:53.003'),(3,'15e46fcd-00ba-4914-a2b0-342a204b06c1','medical-records-service:hospital.lab.report-generated','2026-11-11 13:43:01.299'),(4,'1f20fb2c-8a4b-4237-aa3c-2e159ab79a45','medical-records-service:hospital.prescription.created','2026-11-11 13:43:02.121'),(5,'a9b72643-af60-402b-9fa1-7d087feb1e5f','medical-records-service:hospital.prescription.created','2026-11-11 13:43:04.115'),(6,'1070c5cd-fa74-4245-a44c-69ffb8ced034','medical-records-service:hospital.patient.registered','2026-11-11 13:45:47.943'),(7,'c1e12cb2-e2c5-4e68-ae60-da7223bb8463','medical-records-service:hospital.lab.report-generated','2026-11-11 13:45:55.079'),(8,'f754419c-17f2-4faa-abdc-4540c7f6aaf0','medical-records-service:hospital.prescription.created','2026-11-11 13:45:56.908'),(9,'ba86463a-5804-4df4-b645-1c8d77af7d7d','medical-records-service:hospital.prescription.created','2026-11-11 13:45:58.900'),(10,'f49f7aa6-098b-4452-aaf8-828118ac34c3','medical-records-service:hospital.patient.registered','2026-11-11 13:50:44.161'),(11,'27516c3d-733a-4d35-a731-0a0cef48f8eb','medical-records-service:hospital.lab.report-generated','2026-11-11 13:50:51.470'),(12,'1ccc4fd7-877b-414a-b432-9a8b3871c900','medical-records-service:hospital.prescription.created','2026-11-11 13:50:52.573'),(13,'899d04ac-de01-4710-88df-4d368329394f','medical-records-service:hospital.prescription.created','2026-11-11 13:50:54.566'),(14,'e6a96a68-ebcf-4e36-b916-ed2b7c625008','medical-records-service:hospital.patient.registered','2026-11-12 05:50:21.645'),(15,'b754bbff-fbff-46e6-905a-7bbd1c3de44f','medical-records-service:hospital.lab.report-generated','2026-11-12 05:50:28.940'),(16,'7b9e721e-13e1-4579-9c4a-f2839d781d3f','medical-records-service:hospital.prescription.created','2026-11-12 05:50:30.959'),(17,'d42ac0e2-f382-4cc6-a701-b2815cbe59a6','medical-records-service:hospital.prescription.created','2026-11-12 05:50:32.950'),(18,'85b91df4-33bd-4820-99ad-e5accf06e724','medical-records-service:hospital.patient.registered','2026-11-12 10:21:01.973'),(19,'33888259-5a7c-4060-9ba6-709a33a66823','medical-records-service:hospital.patient.registered','2026-11-12 10:22:10.970'),(20,'097c1117-15f3-4f46-a475-b7cebde2aa91','medical-records-service:hospital.prescription.created','2026-11-12 10:23:03.406'),(21,'b53a8565-f9ae-441d-9966-871e624e1ee8','medical-records-service:hospital.prescription.created','2026-11-12 10:23:17.397'),(22,'9d0d5e92-173b-4dd0-82ed-d0b940ad280b','medical-records-service:hospital.prescription.created','2026-11-12 10:23:52.392'),(23,'1eaf3702-c2e3-48d8-adf2-9ba268920487','medical-records-service:hospital.lab.report-generated','2026-11-12 10:24:20.338'),(24,'00c44684-b90e-4702-add2-c7c476a506aa','medical-records-service:hospital.lab.report-generated','2026-11-12 10:24:52.349'),(25,'9a829e20-55c7-4bc8-b2bd-11cca1c197e8','medical-records-service:hospital.patient.registered','2026-11-12 10:26:04.986'),(26,'c9363baa-3345-4ed9-92cc-958eafb9ec1e','medical-records-service:hospital.patient.registered','2026-11-12 10:27:56.994'),(27,'52739bb6-6e8c-4ec0-aeda-97c36c2fecc6','medical-records-service:hospital.prescription.created','2026-11-12 10:28:18.423'),(28,'88389361-89c1-4fee-b224-9ca690b6f7b2','medical-records-service:hospital.lab.report-generated','2026-11-12 10:28:20.359'),(29,'cbad93f2-575d-4d1a-b49e-2584eca50372','medical-records-service:hospital.lab.report-generated','2026-11-12 10:40:03.422'),(30,'277c4e5b-42fe-4592-bcd4-932c4636a1d5','medical-records-service:hospital.lab.report-generated','2026-11-12 10:41:20.426'),(31,'8de65e6a-f0b2-4847-9620-0043eae9bd8e','medical-records-service:hospital.patient.registered','2026-11-12 10:47:44.549'),(32,'926d542e-b99b-45b9-a87d-e226e24035b6','medical-records-service:hospital.prescription.created','2026-11-12 10:48:05.516'),(33,'f66e708a-a92f-4443-8316-a21733c39f22','medical-records-service:hospital.lab.report-generated','2026-11-12 10:48:07.455'),(34,'eea17036-14a6-4167-8f6a-ff49fa626ead','medical-records-service:hospital.patient.registered','2026-11-12 10:50:09.547'),(35,'ea1147dd-286c-4ac1-bf33-b2165cb18341','medical-records-service:hospital.prescription.created','2026-11-12 10:50:31.523'),(36,'59c7c328-b07a-4432-b309-fa25645d4ea7','medical-records-service:hospital.lab.report-generated','2026-11-12 10:50:34.475'),(37,'962493ff-f128-4734-98e9-48b7a2cec117','medical-records-service:hospital.patient.registered','2026-11-12 11:19:31.529'),(38,'119c3a75-1519-406c-8b97-47a636244465','medical-records-service:hospital.prescription.created','2026-11-12 14:38:18.164'),(39,'c92ea98c-5452-47fa-8166-02c9849c6f1d','medical-records-service:hospital.lab.report-generated','2026-11-12 14:38:35.142'),(40,'ab404587-5748-4f9c-8ab6-8211a441946d','medical-records-service:hospital.prescription.created','2026-11-12 14:40:14.176'),(41,'f31ec3c1-8b0f-4b03-82e2-f42d08f87892','medical-records-service:hospital.lab.report-generated','2026-11-12 14:40:31.161'),(42,'88036c21-883b-49b4-9412-82b31bcaceef','medical-records-service:hospital.patient.registered','2026-11-12 14:41:26.721'),(43,'138d7c94-5d09-4203-9d9f-ba37e9af5c81','medical-records-service:hospital.prescription.created','2026-11-12 15:12:12.828'),(44,'16f0fe9f-6bf7-4dc4-a97b-0a7e169724c9','medical-records-service:hospital.lab.report-generated','2026-11-12 15:12:44.614'),(45,'6445d0df-04bc-4c18-9ba3-db9804288acb','medical-records-service:hospital.patient.registered','2026-11-13 06:12:28.243'),(46,'487d520c-f866-4872-bdbd-23233007cbe9','medical-records-service:hospital.patient.registered','2026-11-13 06:13:58.147'),(47,'18542332-3318-4ad7-93d4-5bdbb0d62aeb','medical-records-service:hospital.patient.registered','2026-11-13 06:15:06.155'),(48,'c113ae43-a218-437b-8a4f-cde95e03d1ba','medical-records-service:hospital.patient.registered','2026-11-13 06:16:48.236'),(49,'ac7c20cd-4ab0-43f9-b944-e9f3338958b8','medical-records-service:hospital.prescription.created','2026-11-13 06:17:23.376'),(50,'ac61a48a-60e8-4009-92a8-eb7a2ff4dc62','medical-records-service:hospital.patient.registered','2026-11-13 06:18:10.286'),(51,'9dcc8eb0-c51b-437d-8b52-c41ca2277731','medical-records-service:hospital.lab.report-generated','2026-11-13 06:19:41.335'),(52,'8a974881-77af-4bca-9fac-6270735e0e5e','medical-records-service:hospital.prescription.created','2026-11-13 06:19:48.248'),(53,'4063ee2f-6f28-4895-b980-ea04dce8e76e','medical-records-service:hospital.lab.report-generated','2026-11-13 06:20:18.350'),(54,'a6a51da8-aba3-4d6c-a3dd-186cbf47b3c9','medical-records-service:hospital.prescription.created','2026-11-13 06:20:25.252'),(55,'95f015e1-3745-43cb-9bd7-7a0ac653a0c0','medical-records-service:hospital.patient.registered','2026-11-13 06:23:51.484'),(56,'46972838-bec6-4e4d-9e81-2175087bfb30','medical-records-service:hospital.prescription.created','2026-11-13 06:24:25.393'),(57,'c2c62941-3554-4029-a96f-609bee672ee7','medical-records-service:hospital.lab.report-generated','2026-11-13 06:24:41.375'),(58,'ce8a7d9c-7454-48a7-8a2b-1ffd13871947','medical-records-service:hospital.prescription.created','2026-11-13 06:24:49.310'),(59,'72888572-ad85-482f-ba4f-146c5ce9df66','medical-records-service:hospital.patient.registered','2026-11-13 06:26:05.403'),(60,'b5385c2c-d774-4de5-80a7-102cd2fcbc83','medical-records-service:hospital.prescription.created','2026-11-13 06:26:25.362');
/*!40000 ALTER TABLE `hjs_processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hjs_record_entries`
--

DROP TABLE IF EXISTS `hjs_record_entries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hjs_record_entries` (
  `id` int NOT NULL AUTO_INCREMENT,
  `recordId` int NOT NULL,
  `patientId` int NOT NULL,
  `entryType` varchar(15) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `details` varchar(4000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `doctorId` int DEFAULT NULL,
  `referenceType` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `referenceId` int DEFAULT NULL,
  `source` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'MANUAL',
  `recordedAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_entry_reference` (`entryType`,`referenceType`,`referenceId`),
  KEY `idx_entry_patient_time` (`patientId`,`recordedAt`),
  KEY `hjs_record_entries_recordId_fkey` (`recordId`),
  CONSTRAINT `hjs_record_entries_recordId_fkey` FOREIGN KEY (`recordId`) REFERENCES `hjs_patient_records` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=41 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_record_entries`
--

LOCK TABLES `hjs_record_entries` WRITE;
/*!40000 ALTER TABLE `hjs_record_entries` DISABLE KEYS */;
INSERT INTO `hjs_record_entries` VALUES (1,2,2,'LAB_REPORT','Lab report: Complete Blood Count (ABNORMAL)','Hemoglobin 9.1 g/dL (low)',1,'LAB_REPORT',1,'EVENT','2026-11-11 13:43:01.298'),(2,2,2,'PRESCRIPTION','Prescription #1 by Dr. Ravi Kumar','Diagnosis: Mild anaemia\n- Paracetamol 500mg, TID, 5 days\n- Cetirizine 10mg, OD, 5 days',1,'PRESCRIPTION',1,'EVENT','2026-11-11 13:43:02.120'),(3,2,2,'PRESCRIPTION','Prescription #2 by Dr. Ravi Kumar','Diagnosis: Mild anaemia\n- Unobtainium 1mg, OD, 1 days',1,'PRESCRIPTION',2,'EVENT','2026-11-11 13:43:04.113'),(4,3,3,'LAB_REPORT','Lab report: Complete Blood Count (ABNORMAL)','Hemoglobin 9.1 g/dL (low)',2,'LAB_REPORT',2,'EVENT','2026-11-11 13:45:55.078'),(5,3,3,'PRESCRIPTION','Prescription #3 by Dr. Ravi Kumar','Diagnosis: Mild anaemia\n- Paracetamol 500mg, TID, 5 days\n- Cetirizine 10mg, OD, 5 days',2,'PRESCRIPTION',3,'EVENT','2026-11-11 13:45:56.906'),(6,3,3,'PRESCRIPTION','Prescription #4 by Dr. Ravi Kumar','Diagnosis: Mild anaemia\n- Unobtainium 1mg, OD, 1 days',2,'PRESCRIPTION',4,'EVENT','2026-11-11 13:45:58.899'),(7,4,4,'LAB_REPORT','Lab report: Complete Blood Count (ABNORMAL)','Hemoglobin 9.1 g/dL (low)',3,'LAB_REPORT',3,'EVENT','2026-11-11 13:50:51.469'),(8,4,4,'PRESCRIPTION','Prescription #5 by Dr. Ravi Kumar','Diagnosis: Mild anaemia\n- Paracetamol 500mg, TID, 5 days\n- Cetirizine 10mg, OD, 5 days',3,'PRESCRIPTION',5,'EVENT','2026-11-11 13:50:52.572'),(9,4,4,'PRESCRIPTION','Prescription #6 by Dr. Ravi Kumar','Diagnosis: Mild anaemia\n- Unobtainium 1mg, OD, 1 days',3,'PRESCRIPTION',6,'EVENT','2026-11-11 13:50:54.565'),(10,5,5,'LAB_REPORT','Lab report: Complete Blood Count (ABNORMAL)','Hemoglobin 9.1 g/dL (low)',4,'LAB_REPORT',4,'EVENT','2026-11-12 05:50:28.938'),(11,5,5,'PRESCRIPTION','Prescription #7 by Dr. Ravi Kumar','Diagnosis: Mild anaemia\n- Paracetamol 500mg, TID, 5 days\n- Cetirizine 10mg, OD, 5 days',4,'PRESCRIPTION',7,'EVENT','2026-11-12 05:50:30.957'),(12,5,5,'PRESCRIPTION','Prescription #8 by Dr. Ravi Kumar','Diagnosis: Mild anaemia\n- Unobtainium 1mg, OD, 1 days',4,'PRESCRIPTION',8,'EVENT','2026-11-12 05:50:32.949'),(13,6,6,'PRESCRIPTION','Prescription #9 by Dr. Sunil Verma','Diagnosis: Acute pharyngitis\n- Paracetamol 500mg, OD, 3 days\n- Cetirizine 10mg, OD, 5 days',5,'PRESCRIPTION',9,'EVENT','2026-11-12 10:23:03.403'),(14,6,6,'PRESCRIPTION','Prescription #10 by Dr. Sunil Verma','Diagnosis: Acute pharyngitis\n- Paracetamol 500mg, OD, 3 days\n- Cetirizine 10mg, OD, 5 days',5,'PRESCRIPTION',10,'EVENT','2026-11-12 10:23:17.395'),(15,6,6,'PRESCRIPTION','Prescription #11 by Dr. Sunil Verma','Diagnosis: Acute pharyngitis\n- Paracetamol 500mg, OD, 3 days\n- Cetirizine 10mg, OD, 5 days',5,'PRESCRIPTION',11,'EVENT','2026-11-12 10:23:52.391'),(16,6,6,'LAB_REPORT','Lab report: Complete Blood Count (ABNORMAL)','Hemoglobin 9.4 g/dL (low)',5,'LAB_REPORT',5,'EVENT','2026-11-12 10:24:20.337'),(17,6,6,'LAB_REPORT','Lab report: Lipid Profile','Total cholesterol 210 mg/dL',5,'LAB_REPORT',6,'EVENT','2026-11-12 10:24:52.347'),(18,9,9,'PRESCRIPTION','Prescription #12 by Dr. Sunil Vermademmgo','Diagnosis: Acute pharyngitis\n- Paracetamol 500mg, OD, 3 days\n- Cetirizine 10mg, OD, 5 days',7,'PRESCRIPTION',12,'EVENT','2026-11-12 10:28:18.422'),(19,9,9,'LAB_REPORT','Lab report: Complete Blood Count (ABNORMAL)','Hemoglobin 9.4 g/dL (low)',7,'LAB_REPORT',7,'EVENT','2026-11-12 10:28:20.357'),(20,9,9,'LAB_REPORT','Lab report: Complete Blood Count (ABNORMAL)','Hemoglobin 9.4 g/dL (low)',7,'LAB_REPORT',8,'EVENT','2026-11-12 10:40:03.420'),(21,9,9,'LAB_REPORT','Lab report: Complete Blood Count (ABNORMAL)','Hemoglobin 9.4 g/dL (low)',7,'LAB_REPORT',9,'EVENT','2026-11-12 10:41:20.425'),(22,10,10,'PRESCRIPTION','Prescription #13 by Dr. Sunil Vermadfccpr','Diagnosis: Acute pharyngitis\n- Paracetamol 500mg, OD, 3 days\n- Cetirizine 10mg, OD, 5 days',8,'PRESCRIPTION',13,'EVENT','2026-11-12 10:48:05.515'),(23,10,10,'LAB_REPORT','Lab report: Complete Blood Count (ABNORMAL)','Hemoglobin 9.4 g/dL (low)',8,'LAB_REPORT',10,'EVENT','2026-11-12 10:48:07.454'),(24,11,11,'PRESCRIPTION','Prescription #14 by Dr. Sunil Vermadffgcz','Diagnosis: Acute pharyngitis\n- Paracetamol 500mg, OD, 3 days\n- Cetirizine 10mg, OD, 5 days',9,'PRESCRIPTION',14,'EVENT','2026-11-12 10:50:31.521'),(25,11,11,'LAB_REPORT','Lab report: Complete Blood Count (ABNORMAL)','Hemoglobin 9.4 g/dL (low)',9,'LAB_REPORT',11,'EVENT','2026-11-12 10:50:34.474'),(26,6,6,'PRESCRIPTION','Prescription #15 by Dr. Ravi Kumar','Diagnosis: Acute pharyngitis\n- Amoxicillin 500mg 500mg, OD, 5 days',1,'PRESCRIPTION',15,'EVENT','2026-11-12 14:38:18.162'),(27,6,6,'LAB_REPORT','Lab report: Complete Blood Count','Within normal limits',1,'LAB_REPORT',12,'EVENT','2026-11-12 14:38:35.141'),(28,6,6,'PRESCRIPTION','Prescription #16 by Dr. Ravi Kumar','Diagnosis: Acute pharyngitis\n- Amoxicillin 500mg 500mg, OD, 5 days',1,'PRESCRIPTION',16,'EVENT','2026-11-12 14:40:14.174'),(29,6,6,'LAB_REPORT','Lab report: Complete Blood Count','Within normal limits',1,'LAB_REPORT',13,'EVENT','2026-11-12 14:40:31.158'),(30,6,6,'PRESCRIPTION','Prescription #17 by Dr. Ravi Kumar','Diagnosis: Acute pharyngitis\n- Amoxicillin 500mg 500mg, OD, 5 days',1,'PRESCRIPTION',17,'EVENT','2026-11-12 15:12:12.805'),(31,6,6,'LAB_REPORT','Lab report: Complete Blood Count','Within normal limits',1,'LAB_REPORT',14,'EVENT','2026-11-12 15:12:44.593'),(32,17,17,'PRESCRIPTION','Prescription #18 by Dr. Ravi Kumar','Diagnosis: Viral fever\n- Paracetamol 500mg 500mg, OD, 5 days\n- Amoxicillin 500mg 500mg, OD, 5 days',1,'PRESCRIPTION',18,'EVENT','2026-11-13 06:17:23.356'),(33,18,18,'LAB_REPORT','Lab report: Complete Blood Count','Hb 13.5 g/dL, normal',1,'LAB_REPORT',15,'EVENT','2026-11-13 06:19:41.333'),(34,18,18,'PRESCRIPTION','Prescription #19 by Dr. Ravi Kumar','Diagnosis: E2E\n- Paracetamol 500mg 500mg, BD, 3 days',1,'PRESCRIPTION',19,'EVENT','2026-11-13 06:19:48.247'),(35,18,18,'LAB_REPORT','Lab report: Complete Blood Count','Hb 13.5 g/dL, normal',1,'LAB_REPORT',16,'EVENT','2026-11-13 06:20:18.348'),(36,18,18,'PRESCRIPTION','Prescription #20 by Dr. Ravi Kumar','Diagnosis: E2E\n- Paracetamol 500mg 500mg, BD, 3 days',1,'PRESCRIPTION',20,'EVENT','2026-11-13 06:20:25.251'),(37,19,19,'PRESCRIPTION','Prescription #21 by Dr. Ravi Kumar','Diagnosis: Viral fever\n- Paracetamol 500mg 500mg, OD, 5 days\n- Amoxicillin 500mg 500mg, OD, 5 days',1,'PRESCRIPTION',21,'EVENT','2026-11-13 06:24:25.376'),(38,18,18,'LAB_REPORT','Lab report: Complete Blood Count','Hb 13.5 g/dL, normal',1,'LAB_REPORT',17,'EVENT','2026-11-13 06:24:41.372'),(39,18,18,'PRESCRIPTION','Prescription #22 by Dr. Ravi Kumar','Diagnosis: E2E\n- Paracetamol 500mg 500mg, BD, 3 days',1,'PRESCRIPTION',22,'EVENT','2026-11-13 06:24:49.308'),(40,20,20,'PRESCRIPTION','Prescription #23 by Dr. Ravi Kumar','Diagnosis: Viral fever\n- Paracetamol 500mg 500mg, OD, 5 days\n- Amoxicillin 500mg 500mg, OD, 5 days',1,'PRESCRIPTION',23,'EVENT','2026-11-13 06:26:25.356');
/*!40000 ALTER TABLE `hjs_record_entries` ENABLE KEYS */;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outbox_events`
--

LOCK TABLES `outbox_events` WRITE;
/*!40000 ALTER TABLE `outbox_events` DISABLE KEYS */;
/*!40000 ALTER TABLE `outbox_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `patient_records`
--

DROP TABLE IF EXISTS `patient_records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `patient_records` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `chronic_conditions` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `patient_id` bigint NOT NULL,
  `patient_name` varchar(121) COLLATE utf8mb4_unicode_ci NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_record_patient` (`patient_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `patient_records`
--

LOCK TABLES `patient_records` WRITE;
/*!40000 ALTER TABLE `patient_records` DISABLE KEYS */;
INSERT INTO `patient_records` VALUES (1,NULL,'2026-11-11 12:11:08.559037',1,'Asha Rao','2026-11-11 12:11:08.559038'),(2,NULL,'2026-11-11 12:11:19.779632',2,'Asha Rao','2026-11-11 12:11:19.779633'),(3,NULL,'2026-11-11 12:27:11.250272',3,'Asha Rao','2026-11-11 12:27:11.250274');
/*!40000 ALTER TABLE `patient_records` ENABLE KEYS */;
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
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `processed_events`
--

LOCK TABLES `processed_events` WRITE;
/*!40000 ALTER TABLE `processed_events` DISABLE KEYS */;
INSERT INTO `processed_events` VALUES (1,'medical-records-service:patient-registered','47163ef5-9259-426e-96e0-030393515f80','2026-11-11 12:11:08.593080'),(2,'medical-records-service:patient-registered','ddccb953-5bf7-4999-b9c4-712456706bf7','2026-11-11 12:11:19.781939'),(3,'medical-records-service:lab-report','00442634-f2a4-49e2-a281-214cef77c47e','2026-11-11 12:11:25.257656'),(4,'medical-records-service:prescription','9106f816-6578-497f-84a7-fca195c12003','2026-11-11 12:11:25.971352'),(5,'medical-records-service:prescription','699f4db5-7991-4ae1-9b39-6f90d8bc441c','2026-11-11 12:11:28.392376'),(6,'medical-records-service:patient-registered','86eaa3e3-deae-4f1d-a03b-2995c89ce66d','2026-11-11 12:27:11.312075'),(7,'medical-records-service:lab-report','f278f9d9-5159-47f1-ac5e-449c3034f28c','2026-11-11 12:27:17.971280'),(8,'medical-records-service:prescription','d7ad8c5d-b931-4f60-9be7-e1d822981732','2026-11-11 12:27:18.717984'),(9,'medical-records-service:prescription','0550a117-a40a-4f5b-afc7-39afe1eed06d','2026-11-11 12:27:21.257914');
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `record_entries`
--

DROP TABLE IF EXISTS `record_entries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `record_entries` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `details` varchar(4000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `doctor_id` bigint DEFAULT NULL,
  `entry_type` enum('ALLERGY','DIAGNOSIS','LAB_REPORT','NOTE','PRESCRIPTION','VISIT') COLLATE utf8mb4_unicode_ci NOT NULL,
  `patient_id` bigint NOT NULL,
  `recorded_at` datetime(6) NOT NULL,
  `reference_id` bigint DEFAULT NULL,
  `reference_type` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `source` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `record_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_entry_reference` (`entry_type`,`reference_type`,`reference_id`),
  KEY `idx_entry_patient_time` (`patient_id`,`recorded_at`),
  KEY `fk_entry_record` (`record_id`),
  CONSTRAINT `fk_entry_record` FOREIGN KEY (`record_id`) REFERENCES `patient_records` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `record_entries`
--

LOCK TABLES `record_entries` WRITE;
/*!40000 ALTER TABLE `record_entries` DISABLE KEYS */;
INSERT INTO `record_entries` VALUES (1,'Hemoglobin 9.1 g/dL (low)',2,'LAB_REPORT',2,'2026-11-11 12:11:25.250671',1,'LAB_REPORT','EVENT','Lab report: Complete Blood Count (ABNORMAL)',2),(2,'Diagnosis: Mild anaemia\n- Paracetamol 500mg, TID, 5 days\n- Cetirizine 10mg, OD, 5 days\n',2,'PRESCRIPTION',2,'2026-11-11 12:11:25.964972',1,'PRESCRIPTION','EVENT','Prescription #1 by Dr. Ravi Kumar',2),(3,'Diagnosis: Mild anaemia\n- Unobtainium 1mg, OD, 1 days\n',2,'PRESCRIPTION',2,'2026-11-11 12:11:28.386508',2,'PRESCRIPTION','EVENT','Prescription #2 by Dr. Ravi Kumar',2),(4,'Hemoglobin 9.1 g/dL (low)',3,'LAB_REPORT',3,'2026-11-11 12:27:17.964099',2,'LAB_REPORT','EVENT','Lab report: Complete Blood Count (ABNORMAL)',3),(5,'Diagnosis: Mild anaemia\n- Paracetamol 500mg, TID, 5 days\n- Cetirizine 10mg, OD, 5 days\n',3,'PRESCRIPTION',3,'2026-11-11 12:27:18.710332',3,'PRESCRIPTION','EVENT','Prescription #3 by Dr. Ravi Kumar',3),(6,'Diagnosis: Mild anaemia\n- Unobtainium 1mg, OD, 1 days\n',3,'PRESCRIPTION',3,'2026-11-11 12:27:21.253248',4,'PRESCRIPTION','EVENT','Prescription #4 by Dr. Ravi Kumar',3);
/*!40000 ALTER TABLE `record_entries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'MedicalRecordsDB'
--

--
-- Dumping routines for database 'MedicalRecordsDB'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-25 17:59:31
