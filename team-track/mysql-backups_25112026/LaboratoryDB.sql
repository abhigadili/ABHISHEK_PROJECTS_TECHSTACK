-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: LaboratoryDB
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
-- Current Database: `LaboratoryDB`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `LaboratoryDB` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `LaboratoryDB`;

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
INSERT INTO `__hdn_migrations_history` VALUES ('20261111125212_InitialCreate','8.0.10');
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
INSERT INTO `_prisma_migrations` VALUES ('04bf6f83-7857-4bf9-9d60-352ffc238342','4798651b9c123003f23c8a31e11e5cd0299c0cd9e0a59ac9e6f3ea834296f903','2026-11-11 13:33:54.661','20261111000000_init','',NULL,'2026-11-11 13:33:54.661',0);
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
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hdn_inbox_messages`
--

LOCK TABLES `hdn_inbox_messages` WRITE;
/*!40000 ALTER TABLE `hdn_inbox_messages` DISABLE KEYS */;
INSERT INTO `hdn_inbox_messages` VALUES (1,'387c740b-3a9c-4642-8f63-bb17002094ca','laboratory-service:LabTestRequestedHandler','2026-11-11 13:03:33.812274'),(2,'c3f81f0e-8e66-4174-be60-628b25d959c2','laboratory-service:LabTestRequestedHandler','2026-11-11 13:10:27.990431');
/*!40000 ALTER TABLE `hdn_inbox_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hdn_lab_reports`
--

DROP TABLE IF EXISTS `hdn_lab_reports`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hdn_lab_reports` (
  `Id` bigint NOT NULL AUTO_INCREMENT,
  `RequestId` bigint NOT NULL,
  `ResultSummary` varchar(1000) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ResultDetails` varchar(4000) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `ReferenceRange` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `Abnormal` tinyint(1) NOT NULL,
  `ReportedBy` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ReportedAt` datetime(6) NOT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `uk_report_request` (`RequestId`),
  CONSTRAINT `fk_hdn_report_request` FOREIGN KEY (`RequestId`) REFERENCES `hdn_lab_requests` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hdn_lab_reports`
--

LOCK TABLES `hdn_lab_reports` WRITE;
/*!40000 ALTER TABLE `hdn_lab_reports` DISABLE KEYS */;
INSERT INTO `hdn_lab_reports` VALUES (1,1,'Hemoglobin 9.1 g/dL (low)','WBC 6.2, Plt 250','Hb 12-16',1,'labstaff1','2026-11-11 13:03:34.650620'),(2,2,'Hemoglobin 9.1 g/dL (low)','WBC 6.2, Plt 250','Hb 12-16',1,'labstaff1','2026-11-11 13:10:28.336714');
/*!40000 ALTER TABLE `hdn_lab_reports` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hdn_lab_requests`
--

DROP TABLE IF EXISTS `hdn_lab_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hdn_lab_requests` (
  `Id` bigint NOT NULL AUTO_INCREMENT,
  `PatientId` bigint NOT NULL,
  `PatientName` varchar(121) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `PatientEmail` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `DoctorId` bigint NOT NULL,
  `AppointmentId` bigint DEFAULT NULL,
  `TestId` bigint NOT NULL,
  `TestName` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Price` decimal(10,2) NOT NULL,
  `Priority` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ClinicalNotes` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `AccessionNumber` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `QueuedAt` datetime(6) DEFAULT NULL,
  `RequestedAt` datetime(6) NOT NULL,
  `UpdatedAt` datetime(6) NOT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `uk_lab_accession` (`AccessionNumber`),
  KEY `IX_hdn_lab_requests_TestId` (`TestId`),
  KEY `idx_lab_patient` (`PatientId`,`RequestedAt`),
  KEY `idx_lab_status` (`Status`,`Priority`),
  CONSTRAINT `fk_hdn_lab_request_test` FOREIGN KEY (`TestId`) REFERENCES `hdn_lab_tests` (`Id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hdn_lab_requests`
--

LOCK TABLES `hdn_lab_requests` WRITE;
/*!40000 ALTER TABLE `hdn_lab_requests` DISABLE KEYS */;
INSERT INTO `hdn_lab_requests` VALUES (1,4,'Asha Rao','asha.02e7ce89@mail.local',3,NULL,1,'Complete Blood Count',350.00,'URGENT','COMPLETED','Fatigue','LAB-20261111-000001','2026-11-11 13:03:33.808219','2026-11-11 13:03:32.343123','2026-11-11 13:03:34.659708'),(2,5,'Asha Rao','asha.bf2a6c46@mail.local',4,NULL,1,'Complete Blood Count',350.00,'URGENT','COMPLETED','Fatigue','LAB-20261111-000002','2026-11-11 13:10:27.986684','2026-11-11 13:10:26.062188','2026-11-11 13:10:28.345143');
/*!40000 ALTER TABLE `hdn_lab_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hdn_lab_tests`
--

DROP TABLE IF EXISTS `hdn_lab_tests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hdn_lab_tests` (
  `Id` bigint NOT NULL AUTO_INCREMENT,
  `Code` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Name` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `SampleType` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `Price` decimal(10,2) NOT NULL,
  `TurnaroundHours` int DEFAULT NULL,
  `Active` tinyint(1) NOT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `uk_lab_test_code` (`Code`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hdn_lab_tests`
--

LOCK TABLES `hdn_lab_tests` WRITE;
/*!40000 ALTER TABLE `hdn_lab_tests` DISABLE KEYS */;
INSERT INTO `hdn_lab_tests` VALUES (1,'CBC','Complete Blood Count','Blood',350.00,6,1),(2,'LIPID','Lipid Profile','Blood',600.00,12,1),(3,'HBA1C','HbA1c (Glycated Hemoglobin)','Blood',550.00,12,1),(4,'TSH','Thyroid Stimulating Hormone','Blood',450.00,12,1),(5,'UA','Urine Analysis','Urine',200.00,4,1),(6,'LFT','Liver Function Test','Blood',700.00,12,1);
/*!40000 ALTER TABLE `hdn_lab_tests` ENABLE KEYS */;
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
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hdn_outbox_messages`
--

LOCK TABLES `hdn_outbox_messages` WRITE;
/*!40000 ALTER TABLE `hdn_outbox_messages` DISABLE KEYS */;
INSERT INTO `hdn_outbox_messages` VALUES (1,'hospital.lab.test-requested','1','{\"requestId\":1,\"patientId\":4,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.02e7ce89@mail.local\",\"doctorId\":3,\"testCode\":\"CBC\",\"testName\":\"Complete Blood Count\",\"price\":350.00,\"priority\":\"URGENT\",\"eventId\":\"387c740b-3a9c-4642-8f63-bb17002094ca\",\"occurredAt\":\"2026-11-11T13:03:32.4757746+00:00\"}','LabTestRequested','c7313765a2a5429f','2026-11-11 13:03:32.475908','2026-11-11 13:03:33.780791',1),(2,'hospital.lab.report-generated','1','{\"reportId\":1,\"requestId\":1,\"patientId\":4,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.02e7ce89@mail.local\",\"doctorId\":3,\"testName\":\"Complete Blood Count\",\"summary\":\"Hemoglobin 9.1 g/dL (low)\",\"abnormal\":true,\"eventId\":\"78a0d6f0-c36a-466f-b080-627adab5243d\",\"occurredAt\":\"2026-11-11T13:03:34.6665127+00:00\"}','LabReportGenerated','71f630098a4f4d09','2026-11-11 13:03:34.666562','2026-11-11 13:03:34.780982',1),(3,'hospital.lab.test-requested','2','{\"requestId\":2,\"patientId\":5,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.bf2a6c46@mail.local\",\"doctorId\":4,\"testCode\":\"CBC\",\"testName\":\"Complete Blood Count\",\"price\":350.00,\"priority\":\"URGENT\",\"eventId\":\"c3f81f0e-8e66-4174-be60-628b25d959c2\",\"occurredAt\":\"2026-11-11T13:10:26.1761775+00:00\"}','LabTestRequested','575d05ed7e2e4bb7','2026-11-11 13:10:26.176336','2026-11-11 13:10:27.960517',1),(4,'hospital.lab.report-generated','2','{\"reportId\":2,\"requestId\":2,\"patientId\":5,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.bf2a6c46@mail.local\",\"doctorId\":4,\"testName\":\"Complete Blood Count\",\"summary\":\"Hemoglobin 9.1 g/dL (low)\",\"abnormal\":true,\"eventId\":\"419a4225-9c42-42fa-84b6-9eaaef005d26\",\"occurredAt\":\"2026-11-11T13:10:28.3518618+00:00\"}','LabReportGenerated','1c2633a48a324d44','2026-11-11 13:10:28.351905','2026-11-11 13:10:28.955502',1);
/*!40000 ALTER TABLE `hdn_outbox_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hjs_lab_reports`
--

DROP TABLE IF EXISTS `hjs_lab_reports`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hjs_lab_reports` (
  `id` int NOT NULL AUTO_INCREMENT,
  `requestId` int NOT NULL,
  `resultSummary` varchar(1000) COLLATE utf8mb4_unicode_ci NOT NULL,
  `resultDetails` varchar(4000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `referenceRange` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `abnormal` tinyint(1) NOT NULL DEFAULT '0',
  `reportedBy` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `reportedAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `attachmentName` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `attachmentPath` varchar(300) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `attachmentMime` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `attachmentSize` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_report_request` (`requestId`),
  CONSTRAINT `hjs_lab_reports_requestId_fkey` FOREIGN KEY (`requestId`) REFERENCES `hjs_lab_requests` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_lab_reports`
--

LOCK TABLES `hjs_lab_reports` WRITE;
/*!40000 ALTER TABLE `hjs_lab_reports` DISABLE KEYS */;
INSERT INTO `hjs_lab_reports` VALUES (1,1,'Hemoglobin 9.1 g/dL (low)','WBC 6.2, Plt 250','Hb 12-16',1,'labstaff1','2026-11-11 13:43:00.459','r.pdf','1b9f6499-ac0e-425b-8291-a226b004e0ce.pdf','application/pdf',20),(2,2,'Hemoglobin 9.1 g/dL (low)','WBC 6.2, Plt 250','Hb 12-16',1,'labstaff1','2026-11-11 13:45:54.806',NULL,NULL,NULL,NULL),(3,3,'Hemoglobin 9.1 g/dL (low)','WBC 6.2, Plt 250','Hb 12-16',1,'labstaff1','2026-11-11 13:50:51.029',NULL,NULL,NULL,NULL),(4,4,'Hemoglobin 9.1 g/dL (low)','WBC 6.2, Plt 250','Hb 12-16',1,'labstaff1','2026-11-12 05:50:28.854',NULL,NULL,NULL,NULL),(5,5,'Hemoglobin 9.4 g/dL (low)','WBC 6.1, Plt 240','Hb 12-16',1,'labstaff1','2026-11-12 10:24:20.093','report.pdf','5e0b8fc0-1d25-403a-ae9f-f13972dca3ab.pdf','application/pdf',69),(6,6,'Total cholesterol 210 mg/dL',NULL,NULL,0,'labstaff1','2026-11-12 10:24:51.644',NULL,NULL,NULL,NULL),(7,7,'Hemoglobin 9.4 g/dL (low)','WBC 6.1, Plt 240','Hb 12-16',1,'labstaff1','2026-11-12 10:28:19.539','report.pdf','3b672068-3077-465b-bdaa-86c7ad7c7e9c.pdf','application/pdf',69),(8,9,'Hemoglobin 9.4 g/dL (low)','WBC 6.1, Plt 240','Hb 12-16',1,'labstaff1','2026-11-12 10:40:03.256','report.pdf','5900086f-4eb5-42f4-9052-afce86848f0d.pdf','application/pdf',69),(9,11,'Hemoglobin 9.4 g/dL (low)','WBC 6.1, Plt 240','Hb 12-16',1,'labstaff1','2026-11-12 10:41:19.586','report.pdf','3b314e5b-3d64-4062-852b-98f0e36d921f.pdf','application/pdf',69),(10,13,'Hemoglobin 9.4 g/dL (low)','WBC 6.1, Plt 240','Hb 12-16',1,'labstaff1','2026-11-12 10:48:07.419','report.pdf','1ea38f6c-0cd4-457a-922b-5f78698500fe.pdf','application/pdf',69),(11,15,'Hemoglobin 9.4 g/dL (low)','WBC 6.1, Plt 240','Hb 12-16',1,'labstaff1','2026-11-12 10:50:33.513','report.pdf','f59532b4-16bb-4822-95e3-6927fef4f99a.pdf','application/pdf',69),(12,17,'Within normal limits',NULL,NULL,0,'admin','2026-11-12 14:38:35.092',NULL,NULL,NULL,NULL),(13,18,'Within normal limits',NULL,NULL,0,'admin','2026-11-12 14:40:30.911',NULL,NULL,NULL,NULL),(14,19,'Within normal limits',NULL,NULL,0,'admin','2026-11-12 15:12:44.269',NULL,NULL,NULL,NULL),(15,22,'Hb 13.5 g/dL, normal',NULL,'12-16',0,'labstaff1','2026-11-13 06:19:41.083','report.png','3e547402-57d4-4737-a634-36dfecece51b.png','image/png',75),(16,23,'Hb 13.5 g/dL, normal',NULL,'12-16',0,'labstaff1','2026-11-13 06:20:17.970','report.png','25db88cc-ec0a-4ce3-ac19-163d47138c2f.png','image/png',75),(17,26,'Hb 13.5 g/dL, normal',NULL,'12-16',0,'labstaff1','2026-11-13 06:24:41.110','report.png','7943a673-4fff-4628-aa0d-9ff2b5af3d0d.png','image/png',75);
/*!40000 ALTER TABLE `hjs_lab_reports` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hjs_lab_requests`
--

DROP TABLE IF EXISTS `hjs_lab_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hjs_lab_requests` (
  `id` int NOT NULL AUTO_INCREMENT,
  `patientId` int NOT NULL,
  `patientName` varchar(121) COLLATE utf8mb4_unicode_ci NOT NULL,
  `patientEmail` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `doctorId` int NOT NULL,
  `appointmentId` int DEFAULT NULL,
  `testId` int NOT NULL,
  `testName` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `priority` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ROUTINE',
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'REQUESTED',
  `clinicalNotes` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `accessionNumber` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `queuedAt` datetime(3) DEFAULT NULL,
  `requestedAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_lab_accession` (`accessionNumber`),
  KEY `idx_lab_patient` (`patientId`,`requestedAt`),
  KEY `idx_lab_status` (`status`,`priority`),
  KEY `hjs_lab_requests_testId_fkey` (`testId`),
  CONSTRAINT `hjs_lab_requests_testId_fkey` FOREIGN KEY (`testId`) REFERENCES `hjs_lab_tests` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=29 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_lab_requests`
--

LOCK TABLES `hjs_lab_requests` WRITE;
/*!40000 ALTER TABLE `hjs_lab_requests` DISABLE KEYS */;
INSERT INTO `hjs_lab_requests` VALUES (1,2,'Asha Rao','asha.a6345ee3@mail.local',1,NULL,1,'Complete Blood Count',350.00,'URGENT','COMPLETED','Fatigue','LAB-20261111-000001','2026-11-11 13:43:00.304','2026-11-11 13:42:59.405','2026-11-11 13:43:00.460'),(2,3,'Asha Rao','asha.5c71ae27@mail.local',2,NULL,1,'Complete Blood Count',350.00,'URGENT','COMPLETED','Fatigue','LAB-20261111-000002','2026-11-11 13:45:54.083','2026-11-11 13:45:53.733','2026-11-11 13:45:54.807'),(3,4,'Asha Rao','asha.42c18785@mail.local',3,NULL,1,'Complete Blood Count',350.00,'URGENT','COMPLETED','Fatigue','LAB-20261111-000003','2026-11-11 13:50:50.465','2026-11-11 13:50:49.975','2026-11-11 13:50:51.030'),(4,5,'Asha Rao','asha.61abfe44@mail.local',4,NULL,1,'Complete Blood Count',350.00,'URGENT','COMPLETED','Fatigue','LAB-20261112-000004','2026-11-12 05:50:27.944','2026-11-12 05:50:27.784','2026-11-12 05:50:28.855'),(5,6,'Meera Nair','rpatdedqey@mail.local',5,NULL,1,'Complete Blood Count',350.00,'URGENT','COMPLETED','Fatigue and pallor','LAB-20261112-000005','2026-11-12 10:24:19.342','2026-11-12 10:24:18.571','2026-11-12 10:24:20.094'),(6,6,'Meera Nair','rpatdedqey@mail.local',5,NULL,2,'Lipid Profile',600.00,'URGENT','COMPLETED','Fatigue and pallor','LAB-20261112-000006','2026-11-12 10:24:19.351','2026-11-12 10:24:18.572','2026-11-12 10:24:51.645'),(7,9,'Meera Nairdemmgo','rpatdemm6o@mail.local',7,NULL,1,'Complete Blood Count',350.00,'URGENT','COMPLETED','Fatigue and pallor','LAB-20261112-000007','2026-11-12 10:28:19.353','2026-11-12 10:28:18.488','2026-11-12 10:28:19.540'),(8,9,'Meera Nairdemmgo','rpatdemm6o@mail.local',7,NULL,2,'Lipid Profile',600.00,'URGENT','REQUESTED','Fatigue and pallor','LAB-20261112-000008','2026-11-12 10:28:19.364','2026-11-12 10:28:18.489','2026-11-12 10:28:19.365'),(9,9,'Meera Nairdemmgo','rpatdemm6o@mail.local',7,NULL,1,'Complete Blood Count',350.00,'URGENT','COMPLETED','Fatigue and pallor','LAB-20261112-000009','2026-11-12 10:40:02.416','2026-11-12 10:40:01.743','2026-11-12 10:40:03.257'),(10,9,'Meera Nairdemmgo','rpatdemm6o@mail.local',7,NULL,2,'Lipid Profile',600.00,'URGENT','REQUESTED','Fatigue and pallor','LAB-20261112-000010','2026-11-12 10:40:02.432','2026-11-12 10:40:01.744','2026-11-12 10:40:02.432'),(11,9,'Meera Nairdemmgo','rpatdemm6o@mail.local',7,NULL,1,'Complete Blood Count',350.00,'URGENT','COMPLETED','Fatigue and pallor','LAB-20261112-000011','2026-11-12 10:41:18.419','2026-11-12 10:41:18.124','2026-11-12 10:41:19.587'),(12,9,'Meera Nairdemmgo','rpatdemm6o@mail.local',7,NULL,2,'Lipid Profile',600.00,'URGENT','REQUESTED','Fatigue and pallor','LAB-20261112-000012','2026-11-12 10:41:18.434','2026-11-12 10:41:18.124','2026-11-12 10:41:18.435'),(13,10,'Meera Nairdfccpr','rpatdfc2pr@mail.local',8,NULL,1,'Complete Blood Count',350.00,'URGENT','COMPLETED','Fatigue and pallor','LAB-20261112-000013','2026-11-12 10:48:06.457','2026-11-12 10:48:06.310','2026-11-12 10:48:07.420'),(14,10,'Meera Nairdfccpr','rpatdfc2pr@mail.local',8,NULL,2,'Lipid Profile',600.00,'URGENT','REQUESTED','Fatigue and pallor','LAB-20261112-000014','2026-11-12 10:48:06.472','2026-11-12 10:48:06.310','2026-11-12 10:48:06.473'),(15,11,'Meera Nairdffgcz','rpatdff6cz@mail.local',9,NULL,1,'Complete Blood Count',350.00,'URGENT','COMPLETED','Fatigue and pallor','LAB-20261112-000015','2026-11-12 10:50:32.470','2026-11-12 10:50:31.983','2026-11-12 10:50:33.514'),(16,11,'Meera Nairdffgcz','rpatdff6cz@mail.local',9,NULL,2,'Lipid Profile',600.00,'URGENT','REQUESTED','Fatigue and pallor','LAB-20261112-000016','2026-11-12 10:50:32.486','2026-11-12 10:50:31.983','2026-11-12 10:50:32.486'),(17,6,'Meera Nair','rpatdedqey@mail.local',1,NULL,1,'Complete Blood Count',350.00,'ROUTINE','COMPLETED',NULL,'LAB-20261112-000017','2026-11-12 14:38:27.141','2026-11-12 14:38:27.054','2026-11-12 14:38:35.093'),(18,6,'Meera Nair','rpatdedqey@mail.local',1,NULL,1,'Complete Blood Count',350.00,'ROUTINE','COMPLETED',NULL,'LAB-20261112-000018','2026-11-12 14:40:23.157','2026-11-12 14:40:22.864','2026-11-12 14:40:30.912'),(19,6,'Meera Nair','rpatdedqey@mail.local',1,NULL,1,'Complete Blood Count',350.00,'ROUTINE','COMPLETED',NULL,'LAB-20261112-000019','2026-11-12 15:12:29.552','2026-11-12 15:12:28.772','2026-11-12 15:12:44.280'),(20,17,'Test Patientytgbw','pat_ytgbw@example.com',1,NULL,1,'Complete Blood Count',350.00,'ROUTINE','REQUESTED',NULL,'LAB-20261113-000020','2026-11-13 06:17:13.382','2026-11-13 06:17:12.342','2026-11-13 06:17:13.384'),(21,17,'Test Patientytgbw','pat_ytgbw@example.com',1,NULL,3,'HbA1c (Glycated Hemoglobin)',550.00,'ROUTINE','REQUESTED',NULL,'LAB-20261113-000021','2026-11-13 06:17:13.448','2026-11-13 06:17:12.344','2026-11-13 06:17:13.450'),(22,18,'E2E Patient31177','e2e_pat_31177@example.com',1,NULL,1,'Complete Blood Count',350.00,'ROUTINE','COMPLETED',NULL,'LAB-20261113-000022','2026-11-13 06:19:39.328','2026-11-13 06:19:39.047','2026-11-13 06:19:41.084'),(23,18,'E2E Patient31177','e2e_pat_31177@example.com',1,NULL,1,'Complete Blood Count',350.00,'ROUTINE','COMPLETED',NULL,'LAB-20261113-000023','2026-11-13 06:20:16.334','2026-11-13 06:20:15.534','2026-11-13 06:20:17.971'),(24,19,'Test Patient0sef5','pat_0sef5@example.com',1,NULL,1,'Complete Blood Count',350.00,'ROUTINE','REQUESTED',NULL,'LAB-20261113-000024','2026-11-13 06:24:18.374','2026-11-13 06:24:18.230','2026-11-13 06:24:18.375'),(25,19,'Test Patient0sef5','pat_0sef5@example.com',1,NULL,3,'HbA1c (Glycated Hemoglobin)',550.00,'ROUTINE','REQUESTED',NULL,'LAB-20261113-000025','2026-11-13 06:24:18.433','2026-11-13 06:24:18.233','2026-11-13 06:24:18.435'),(26,18,'E2E Patient31177','e2e_pat_31177@example.com',1,NULL,1,'Complete Blood Count',350.00,'ROUTINE','COMPLETED',NULL,'LAB-20261113-000026','2026-11-13 06:24:37.389','2026-11-13 06:24:36.889','2026-11-13 06:24:41.114'),(27,20,'Test Patientz3tlw','pat_z3tlw@example.com',1,NULL,1,'Complete Blood Count',350.00,'ROUTINE','REQUESTED',NULL,'LAB-20261113-000027','2026-11-13 06:26:19.390','2026-11-13 06:26:18.932','2026-11-13 06:26:19.391'),(28,20,'Test Patientz3tlw','pat_z3tlw@example.com',1,NULL,3,'HbA1c (Glycated Hemoglobin)',550.00,'ROUTINE','REQUESTED',NULL,'LAB-20261113-000028','2026-11-13 06:26:19.433','2026-11-13 06:26:18.934','2026-11-13 06:26:19.434');
/*!40000 ALTER TABLE `hjs_lab_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hjs_lab_tests`
--

DROP TABLE IF EXISTS `hjs_lab_tests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hjs_lab_tests` (
  `id` int NOT NULL AUTO_INCREMENT,
  `code` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sampleType` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `turnaroundHours` int DEFAULT NULL,
  `active` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_lab_test_code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_lab_tests`
--

LOCK TABLES `hjs_lab_tests` WRITE;
/*!40000 ALTER TABLE `hjs_lab_tests` DISABLE KEYS */;
INSERT INTO `hjs_lab_tests` VALUES (1,'CBC','Complete Blood Count','Blood',350.00,6,1),(2,'LIPID','Lipid Profile','Blood',600.00,12,1),(3,'HBA1C','HbA1c (Glycated Hemoglobin)','Blood',550.00,12,1),(4,'TSH','Thyroid Stimulating Hormone','Blood',450.00,12,1),(5,'UA','Urine Analysis','Urine',200.00,4,1),(6,'LFT','Liver Function Test','Blood',700.00,12,1);
/*!40000 ALTER TABLE `hjs_lab_tests` ENABLE KEYS */;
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
) ENGINE=InnoDB AUTO_INCREMENT=46 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_outbox_events`
--

LOCK TABLES `hjs_outbox_events` WRITE;
/*!40000 ALTER TABLE `hjs_outbox_events` DISABLE KEYS */;
INSERT INTO `hjs_outbox_events` VALUES (1,'hospital.lab.test-requested','1','{\"eventId\":\"fc16c11f-604f-4d93-a627-f8eddf766185\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-11T13:42:59.407Z\",\"correlationId\":\"46c9cc73dd214730\",\"payload\":{\"requestId\":1,\"patientId\":2,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.a6345ee3@mail.local\",\"doctorId\":1,\"testCode\":\"CBC\",\"testName\":\"Complete Blood Count\",\"price\":350,\"priority\":\"URGENT\"}}','46c9cc73dd214730','2026-11-11 13:42:59.408','2026-11-11 13:43:00.298',1),(2,'hospital.lab.report-generated','1','{\"eventId\":\"15e46fcd-00ba-4914-a2b0-342a204b06c1\",\"type\":\"LabReportGenerated\",\"occurredAt\":\"2026-11-11T13:43:00.460Z\",\"correlationId\":\"23687e42ea63467a\",\"payload\":{\"reportId\":1,\"requestId\":1,\"patientId\":2,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.a6345ee3@mail.local\",\"doctorId\":1,\"testName\":\"Complete Blood Count\",\"summary\":\"Hemoglobin 9.1 g/dL (low)\",\"abnormal\":true}}','23687e42ea63467a','2026-11-11 13:43:00.461','2026-11-11 13:43:01.292',1),(3,'hospital.lab.test-requested','2','{\"eventId\":\"6ef3ac60-0378-42b1-9608-65309371d85b\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-11T13:45:53.734Z\",\"correlationId\":\"90925a4a35014c75\",\"payload\":{\"requestId\":2,\"patientId\":3,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.5c71ae27@mail.local\",\"doctorId\":2,\"testCode\":\"CBC\",\"testName\":\"Complete Blood Count\",\"price\":350,\"priority\":\"URGENT\"}}','90925a4a35014c75','2026-11-11 13:45:53.736','2026-11-11 13:45:54.076',1),(4,'hospital.lab.report-generated','2','{\"eventId\":\"c1e12cb2-e2c5-4e68-ae60-da7223bb8463\",\"type\":\"LabReportGenerated\",\"occurredAt\":\"2026-11-11T13:45:54.807Z\",\"correlationId\":\"d138708e93fa4b4e\",\"payload\":{\"reportId\":2,\"requestId\":2,\"patientId\":3,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.5c71ae27@mail.local\",\"doctorId\":2,\"testName\":\"Complete Blood Count\",\"summary\":\"Hemoglobin 9.1 g/dL (low)\",\"abnormal\":true}}','d138708e93fa4b4e','2026-11-11 13:45:54.809','2026-11-11 13:45:55.071',1),(5,'hospital.lab.test-requested','3','{\"eventId\":\"fa8ed853-1fa7-4096-b6dc-58aa72cb73bf\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-11T13:50:49.976Z\",\"correlationId\":\"531847d1d0f4427e\",\"payload\":{\"requestId\":3,\"patientId\":4,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.42c18785@mail.local\",\"doctorId\":3,\"testCode\":\"CBC\",\"testName\":\"Complete Blood Count\",\"price\":350,\"priority\":\"URGENT\"}}','531847d1d0f4427e','2026-11-11 13:50:49.977','2026-11-11 13:50:50.455',1),(6,'hospital.lab.report-generated','3','{\"eventId\":\"27516c3d-733a-4d35-a731-0a0cef48f8eb\",\"type\":\"LabReportGenerated\",\"occurredAt\":\"2026-11-11T13:50:51.030Z\",\"correlationId\":\"bc45a924e5b949c6\",\"payload\":{\"reportId\":3,\"requestId\":3,\"patientId\":4,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.42c18785@mail.local\",\"doctorId\":3,\"testName\":\"Complete Blood Count\",\"summary\":\"Hemoglobin 9.1 g/dL (low)\",\"abnormal\":true}}','bc45a924e5b949c6','2026-11-11 13:50:51.032','2026-11-11 13:50:51.454',1),(7,'hospital.lab.test-requested','4','{\"eventId\":\"bdfec6c2-03ee-4fc1-96b5-4cd41282b941\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-12T05:50:27.786Z\",\"correlationId\":\"78e631dfc274404b\",\"payload\":{\"requestId\":4,\"patientId\":5,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.61abfe44@mail.local\",\"doctorId\":4,\"testCode\":\"CBC\",\"testName\":\"Complete Blood Count\",\"price\":350,\"priority\":\"URGENT\"}}','78e631dfc274404b','2026-11-12 05:50:27.788','2026-11-12 05:50:27.935',1),(8,'hospital.lab.report-generated','4','{\"eventId\":\"b754bbff-fbff-46e6-905a-7bbd1c3de44f\",\"type\":\"LabReportGenerated\",\"occurredAt\":\"2026-11-12T05:50:28.855Z\",\"correlationId\":\"4eff4b28b5974dc1\",\"payload\":{\"reportId\":4,\"requestId\":4,\"patientId\":5,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.61abfe44@mail.local\",\"doctorId\":4,\"testName\":\"Complete Blood Count\",\"summary\":\"Hemoglobin 9.1 g/dL (low)\",\"abnormal\":true}}','4eff4b28b5974dc1','2026-11-12 05:50:28.857','2026-11-12 05:50:28.930',1),(9,'hospital.lab.test-requested','5','{\"eventId\":\"4aab8405-d529-40b0-a20e-125f3980e86c\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-12T10:24:18.572Z\",\"correlationId\":\"0aaecf1c-dfba-4db8-a88c-2a99968a7fee\",\"payload\":{\"requestId\":5,\"patientId\":6,\"patientName\":\"Meera Nair\",\"patientEmail\":\"rpatdedqey@mail.local\",\"doctorId\":5,\"testCode\":\"CBC\",\"testName\":\"Complete Blood Count\",\"price\":350,\"priority\":\"URGENT\"}}','0aaecf1c-dfba-4db8-a88c-2a99968a7fee','2026-11-12 10:24:18.573','2026-11-12 10:24:19.338',1),(10,'hospital.lab.test-requested','6','{\"eventId\":\"f2902a22-69c7-4c0f-9a18-de2bd7b4b58f\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-12T10:24:18.573Z\",\"correlationId\":\"0fbdf49c-53b5-4be7-b739-4a534203263e\",\"payload\":{\"requestId\":6,\"patientId\":6,\"patientName\":\"Meera Nair\",\"patientEmail\":\"rpatdedqey@mail.local\",\"doctorId\":5,\"testCode\":\"LIPID\",\"testName\":\"Lipid Profile\",\"price\":600,\"priority\":\"URGENT\"}}','0fbdf49c-53b5-4be7-b739-4a534203263e','2026-11-12 10:24:18.573','2026-11-12 10:24:19.343',1),(11,'hospital.lab.report-generated','5','{\"eventId\":\"1eaf3702-c2e3-48d8-adf2-9ba268920487\",\"type\":\"LabReportGenerated\",\"occurredAt\":\"2026-11-12T10:24:20.095Z\",\"correlationId\":\"3eb93246-32a4-414d-9d9a-7acfa1e36c0c\",\"payload\":{\"reportId\":5,\"requestId\":5,\"patientId\":6,\"patientName\":\"Meera Nair\",\"patientEmail\":\"rpatdedqey@mail.local\",\"doctorId\":5,\"testName\":\"Complete Blood Count\",\"summary\":\"Hemoglobin 9.4 g/dL (low)\",\"abnormal\":true}}','3eb93246-32a4-414d-9d9a-7acfa1e36c0c','2026-11-12 10:24:20.096','2026-11-12 10:24:20.330',1),(12,'hospital.lab.report-generated','6','{\"eventId\":\"00c44684-b90e-4702-add2-c7c476a506aa\",\"type\":\"LabReportGenerated\",\"occurredAt\":\"2026-11-12T10:24:51.645Z\",\"correlationId\":\"a172c5ee-eb65-46e7-b9ad-bed23952c67b\",\"payload\":{\"reportId\":6,\"requestId\":6,\"patientId\":6,\"patientName\":\"Meera Nair\",\"patientEmail\":\"rpatdedqey@mail.local\",\"doctorId\":5,\"testName\":\"Lipid Profile\",\"summary\":\"Total cholesterol 210 mg/dL\",\"abnormal\":false}}','a172c5ee-eb65-46e7-b9ad-bed23952c67b','2026-11-12 10:24:51.646','2026-11-12 10:24:52.338',1),(13,'hospital.lab.test-requested','7','{\"eventId\":\"8b236320-6aeb-4706-ad0f-445d068bb966\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-12T10:28:18.489Z\",\"correlationId\":\"b5f23b96-f261-4a42-a2f3-9c0e71d3d6dc\",\"payload\":{\"requestId\":7,\"patientId\":9,\"patientName\":\"Meera Nairdemmgo\",\"patientEmail\":\"rpatdemm6o@mail.local\",\"doctorId\":7,\"testCode\":\"CBC\",\"testName\":\"Complete Blood Count\",\"price\":350,\"priority\":\"URGENT\"}}','b5f23b96-f261-4a42-a2f3-9c0e71d3d6dc','2026-11-12 10:28:18.490','2026-11-12 10:28:19.350',1),(14,'hospital.lab.test-requested','8','{\"eventId\":\"2713c463-11d6-49f6-991e-4fa917d6371e\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-12T10:28:18.489Z\",\"correlationId\":\"c2d88685-0f93-4a7c-8df9-3917122deb69\",\"payload\":{\"requestId\":8,\"patientId\":9,\"patientName\":\"Meera Nairdemmgo\",\"patientEmail\":\"rpatdemm6o@mail.local\",\"doctorId\":7,\"testCode\":\"LIPID\",\"testName\":\"Lipid Profile\",\"price\":600,\"priority\":\"URGENT\"}}','c2d88685-0f93-4a7c-8df9-3917122deb69','2026-11-12 10:28:18.490','2026-11-12 10:28:19.355',1),(15,'hospital.lab.report-generated','7','{\"eventId\":\"88389361-89c1-4fee-b224-9ca690b6f7b2\",\"type\":\"LabReportGenerated\",\"occurredAt\":\"2026-11-12T10:28:19.541Z\",\"correlationId\":\"34cc064d-0dfc-4378-82e6-b8a6a651878d\",\"payload\":{\"reportId\":7,\"requestId\":7,\"patientId\":9,\"patientName\":\"Meera Nairdemmgo\",\"patientEmail\":\"rpatdemm6o@mail.local\",\"doctorId\":7,\"testName\":\"Complete Blood Count\",\"summary\":\"Hemoglobin 9.4 g/dL (low)\",\"abnormal\":true}}','34cc064d-0dfc-4378-82e6-b8a6a651878d','2026-11-12 10:28:19.542','2026-11-12 10:28:20.351',1),(16,'hospital.lab.test-requested','9','{\"eventId\":\"dfe5e7d2-38ea-496b-b36a-2186625544fd\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-12T10:40:01.744Z\",\"correlationId\":\"dd06217c-fd79-4cec-8688-99c1989df28c\",\"payload\":{\"requestId\":9,\"patientId\":9,\"patientName\":\"Meera Nairdemmgo\",\"patientEmail\":\"rpatdemm6o@mail.local\",\"doctorId\":7,\"testCode\":\"CBC\",\"testName\":\"Complete Blood Count\",\"price\":350,\"priority\":\"URGENT\"}}','dd06217c-fd79-4cec-8688-99c1989df28c','2026-11-12 10:40:01.745','2026-11-12 10:40:02.413',1),(17,'hospital.lab.test-requested','10','{\"eventId\":\"77643269-227f-4384-82ac-5ba4618a76c2\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-12T10:40:01.745Z\",\"correlationId\":\"dd2477bb-deb9-4e80-8911-f314f2163b40\",\"payload\":{\"requestId\":10,\"patientId\":9,\"patientName\":\"Meera Nairdemmgo\",\"patientEmail\":\"rpatdemm6o@mail.local\",\"doctorId\":7,\"testCode\":\"LIPID\",\"testName\":\"Lipid Profile\",\"price\":600,\"priority\":\"URGENT\"}}','dd2477bb-deb9-4e80-8911-f314f2163b40','2026-11-12 10:40:01.745','2026-11-12 10:40:02.429',1),(18,'hospital.lab.report-generated','8','{\"eventId\":\"cbad93f2-575d-4d1a-b49e-2584eca50372\",\"type\":\"LabReportGenerated\",\"occurredAt\":\"2026-11-12T10:40:03.257Z\",\"correlationId\":\"de4e5c71-c480-41b2-bf06-84088d5fffd6\",\"payload\":{\"reportId\":8,\"requestId\":9,\"patientId\":9,\"patientName\":\"Meera Nairdemmgo\",\"patientEmail\":\"rpatdemm6o@mail.local\",\"doctorId\":7,\"testName\":\"Complete Blood Count\",\"summary\":\"Hemoglobin 9.4 g/dL (low)\",\"abnormal\":true}}','de4e5c71-c480-41b2-bf06-84088d5fffd6','2026-11-12 10:40:03.258','2026-11-12 10:40:03.413',1),(19,'hospital.lab.test-requested','11','{\"eventId\":\"286326eb-d93f-46f6-b7e0-5336dea5de0b\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-12T10:41:18.124Z\",\"correlationId\":\"eff61165-0fd7-4f02-9488-e769fa8997e3\",\"payload\":{\"requestId\":11,\"patientId\":9,\"patientName\":\"Meera Nairdemmgo\",\"patientEmail\":\"rpatdemm6o@mail.local\",\"doctorId\":7,\"testCode\":\"CBC\",\"testName\":\"Complete Blood Count\",\"price\":350,\"priority\":\"URGENT\"}}','eff61165-0fd7-4f02-9488-e769fa8997e3','2026-11-12 10:41:18.125','2026-11-12 10:41:18.416',1),(20,'hospital.lab.test-requested','12','{\"eventId\":\"7c55ca67-2415-4600-9317-dfdb79db0aa1\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-12T10:41:18.124Z\",\"correlationId\":\"fdcd7139-5be3-4b49-8814-bde578e86580\",\"payload\":{\"requestId\":12,\"patientId\":9,\"patientName\":\"Meera Nairdemmgo\",\"patientEmail\":\"rpatdemm6o@mail.local\",\"doctorId\":7,\"testCode\":\"LIPID\",\"testName\":\"Lipid Profile\",\"price\":600,\"priority\":\"URGENT\"}}','fdcd7139-5be3-4b49-8814-bde578e86580','2026-11-12 10:41:18.125','2026-11-12 10:41:18.431',1),(21,'hospital.lab.report-generated','9','{\"eventId\":\"277c4e5b-42fe-4592-bcd4-932c4636a1d5\",\"type\":\"LabReportGenerated\",\"occurredAt\":\"2026-11-12T10:41:19.587Z\",\"correlationId\":\"2811d7a6-5c92-4e3f-9163-bb7663335b80\",\"payload\":{\"reportId\":9,\"requestId\":11,\"patientId\":9,\"patientName\":\"Meera Nairdemmgo\",\"patientEmail\":\"rpatdemm6o@mail.local\",\"doctorId\":7,\"testName\":\"Complete Blood Count\",\"summary\":\"Hemoglobin 9.4 g/dL (low)\",\"abnormal\":true}}','2811d7a6-5c92-4e3f-9163-bb7663335b80','2026-11-12 10:41:19.588','2026-11-12 10:41:20.417',1),(22,'hospital.lab.test-requested','13','{\"eventId\":\"7d1e2a21-d778-423c-b15b-46cf8ca71e5e\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-12T10:48:06.310Z\",\"correlationId\":\"b05d91df-d126-4f40-8cb1-902e6ad81985\",\"payload\":{\"requestId\":13,\"patientId\":10,\"patientName\":\"Meera Nairdfccpr\",\"patientEmail\":\"rpatdfc2pr@mail.local\",\"doctorId\":8,\"testCode\":\"CBC\",\"testName\":\"Complete Blood Count\",\"price\":350,\"priority\":\"URGENT\"}}','b05d91df-d126-4f40-8cb1-902e6ad81985','2026-11-12 10:48:06.311','2026-11-12 10:48:06.451',1),(23,'hospital.lab.test-requested','14','{\"eventId\":\"afc27c08-a6f3-41cd-b3ba-4ee50da47d8c\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-12T10:48:06.311Z\",\"correlationId\":\"ec0edb07-b265-4baa-b839-823a7dc05e06\",\"payload\":{\"requestId\":14,\"patientId\":10,\"patientName\":\"Meera Nairdfccpr\",\"patientEmail\":\"rpatdfc2pr@mail.local\",\"doctorId\":8,\"testCode\":\"LIPID\",\"testName\":\"Lipid Profile\",\"price\":600,\"priority\":\"URGENT\"}}','ec0edb07-b265-4baa-b839-823a7dc05e06','2026-11-12 10:48:06.311','2026-11-12 10:48:06.459',1),(24,'hospital.lab.report-generated','10','{\"eventId\":\"f66e708a-a92f-4443-8316-a21733c39f22\",\"type\":\"LabReportGenerated\",\"occurredAt\":\"2026-11-12T10:48:07.420Z\",\"correlationId\":\"3b514a7d-cb4b-4a49-88c2-fb56bd7cf3ba\",\"payload\":{\"reportId\":10,\"requestId\":13,\"patientId\":10,\"patientName\":\"Meera Nairdfccpr\",\"patientEmail\":\"rpatdfc2pr@mail.local\",\"doctorId\":8,\"testName\":\"Complete Blood Count\",\"summary\":\"Hemoglobin 9.4 g/dL (low)\",\"abnormal\":true}}','3b514a7d-cb4b-4a49-88c2-fb56bd7cf3ba','2026-11-12 10:48:07.421','2026-11-12 10:48:07.450',1),(25,'hospital.lab.test-requested','15','{\"eventId\":\"348e3445-f3af-4f7d-8197-af0b0cf16b10\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-12T10:50:31.983Z\",\"correlationId\":\"19133f09-6333-44d4-aa3e-f9a88f830d92\",\"payload\":{\"requestId\":15,\"patientId\":11,\"patientName\":\"Meera Nairdffgcz\",\"patientEmail\":\"rpatdff6cz@mail.local\",\"doctorId\":9,\"testCode\":\"CBC\",\"testName\":\"Complete Blood Count\",\"price\":350,\"priority\":\"URGENT\"}}','19133f09-6333-44d4-aa3e-f9a88f830d92','2026-11-12 10:50:31.984','2026-11-12 10:50:32.468',1),(26,'hospital.lab.test-requested','16','{\"eventId\":\"6565cf08-1d16-4402-8812-b4fc10a86518\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-12T10:50:31.984Z\",\"correlationId\":\"a6c9f2ed-2771-4913-bb38-d2cb2d862c21\",\"payload\":{\"requestId\":16,\"patientId\":11,\"patientName\":\"Meera Nairdffgcz\",\"patientEmail\":\"rpatdff6cz@mail.local\",\"doctorId\":9,\"testCode\":\"LIPID\",\"testName\":\"Lipid Profile\",\"price\":600,\"priority\":\"URGENT\"}}','a6c9f2ed-2771-4913-bb38-d2cb2d862c21','2026-11-12 10:50:31.984','2026-11-12 10:50:32.483',1),(27,'hospital.lab.report-generated','11','{\"eventId\":\"59c7c328-b07a-4432-b309-fa25645d4ea7\",\"type\":\"LabReportGenerated\",\"occurredAt\":\"2026-11-12T10:50:33.514Z\",\"correlationId\":\"de9a52fe-c3d6-4b9a-8910-f34ee67531f7\",\"payload\":{\"reportId\":11,\"requestId\":15,\"patientId\":11,\"patientName\":\"Meera Nairdffgcz\",\"patientEmail\":\"rpatdff6cz@mail.local\",\"doctorId\":9,\"testName\":\"Complete Blood Count\",\"summary\":\"Hemoglobin 9.4 g/dL (low)\",\"abnormal\":true}}','de9a52fe-c3d6-4b9a-8910-f34ee67531f7','2026-11-12 10:50:33.515','2026-11-12 10:50:34.469',1),(28,'hospital.lab.test-requested','17','{\"eventId\":\"fb12df75-0f63-451b-819c-c466c961ef38\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-12T14:38:27.054Z\",\"correlationId\":\"c78570ca-49c7-4f39-a5ea-518c4ccc33f3\",\"payload\":{\"requestId\":17,\"patientId\":6,\"patientName\":\"Meera Nair\",\"patientEmail\":\"rpatdedqey@mail.local\",\"doctorId\":1,\"testCode\":\"CBC\",\"testName\":\"Complete Blood Count\",\"price\":350,\"priority\":\"ROUTINE\"}}','c78570ca-49c7-4f39-a5ea-518c4ccc33f3','2026-11-12 14:38:27.055','2026-11-12 14:38:27.138',1),(29,'hospital.lab.report-generated','12','{\"eventId\":\"c92ea98c-5452-47fa-8166-02c9849c6f1d\",\"type\":\"LabReportGenerated\",\"occurredAt\":\"2026-11-12T14:38:35.094Z\",\"correlationId\":\"8986f6fe-e6d5-458b-88cb-025151667484\",\"payload\":{\"reportId\":12,\"requestId\":17,\"patientId\":6,\"patientName\":\"Meera Nair\",\"patientEmail\":\"rpatdedqey@mail.local\",\"doctorId\":1,\"testName\":\"Complete Blood Count\",\"summary\":\"Within normal limits\",\"abnormal\":false}}','8986f6fe-e6d5-458b-88cb-025151667484','2026-11-12 14:38:35.095','2026-11-12 14:38:35.138',1),(30,'hospital.lab.test-requested','18','{\"eventId\":\"1954c0a0-6c95-4ece-b3b0-b7a69e9f4fce\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-12T14:40:22.864Z\",\"correlationId\":\"ce9d2f27-1851-4ec5-a5d9-44c5986f2739\",\"payload\":{\"requestId\":18,\"patientId\":6,\"patientName\":\"Meera Nair\",\"patientEmail\":\"rpatdedqey@mail.local\",\"doctorId\":1,\"testCode\":\"CBC\",\"testName\":\"Complete Blood Count\",\"price\":350,\"priority\":\"ROUTINE\"}}','ce9d2f27-1851-4ec5-a5d9-44c5986f2739','2026-11-12 14:40:22.865','2026-11-12 14:40:23.150',1),(31,'hospital.lab.report-generated','13','{\"eventId\":\"f31ec3c1-8b0f-4b03-82e2-f42d08f87892\",\"type\":\"LabReportGenerated\",\"occurredAt\":\"2026-11-12T14:40:30.912Z\",\"correlationId\":\"916e703f-ea7c-4eb8-aa6c-c11edd95fd96\",\"payload\":{\"reportId\":13,\"requestId\":18,\"patientId\":6,\"patientName\":\"Meera Nair\",\"patientEmail\":\"rpatdedqey@mail.local\",\"doctorId\":1,\"testName\":\"Complete Blood Count\",\"summary\":\"Within normal limits\",\"abnormal\":false}}','916e703f-ea7c-4eb8-aa6c-c11edd95fd96','2026-11-12 14:40:30.912','2026-11-12 14:40:31.150',1),(32,'hospital.lab.test-requested','19','{\"eventId\":\"be1b1196-aef7-455b-833e-1a3b20b0461c\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-12T15:12:28.807Z\",\"correlationId\":\"4e67bffe-fda7-426a-b16e-ed9c182a16fc\",\"payload\":{\"requestId\":19,\"patientId\":6,\"patientName\":\"Meera Nair\",\"patientEmail\":\"rpatdedqey@mail.local\",\"doctorId\":1,\"testCode\":\"CBC\",\"testName\":\"Complete Blood Count\",\"price\":350,\"priority\":\"ROUTINE\"}}','4e67bffe-fda7-426a-b16e-ed9c182a16fc','2026-11-12 15:12:28.813','2026-11-12 15:12:29.455',1),(33,'hospital.lab.report-generated','14','{\"eventId\":\"16f0fe9f-6bf7-4dc4-a97b-0a7e169724c9\",\"type\":\"LabReportGenerated\",\"occurredAt\":\"2026-11-12T15:12:44.289Z\",\"correlationId\":\"07b8a503-127c-4f75-971a-f318a00d6661\",\"payload\":{\"reportId\":14,\"requestId\":19,\"patientId\":6,\"patientName\":\"Meera Nair\",\"patientEmail\":\"rpatdedqey@mail.local\",\"doctorId\":1,\"testName\":\"Complete Blood Count\",\"summary\":\"Within normal limits\",\"abnormal\":false}}','07b8a503-127c-4f75-971a-f318a00d6661','2026-11-12 15:12:44.295','2026-11-12 15:12:44.562',1),(34,'hospital.lab.test-requested','20','{\"eventId\":\"2bc8c78d-757f-4efe-9555-b9edf8989418\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-13T06:17:12.352Z\",\"correlationId\":\"c6196d62992d4535\",\"payload\":{\"requestId\":20,\"patientId\":17,\"patientName\":\"Test Patientytgbw\",\"patientEmail\":\"pat_ytgbw@example.com\",\"doctorId\":1,\"testCode\":\"CBC\",\"testName\":\"Complete Blood Count\",\"price\":350,\"priority\":\"ROUTINE\"}}','c6196d62992d4535','2026-11-13 06:17:12.361','2026-11-13 06:17:13.320',1),(35,'hospital.lab.test-requested','21','{\"eventId\":\"263af939-b3e6-483d-aa51-9c97b7d8a294\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-13T06:17:12.360Z\",\"correlationId\":\"c8522e70b3ba43d6\",\"payload\":{\"requestId\":21,\"patientId\":17,\"patientName\":\"Test Patientytgbw\",\"patientEmail\":\"pat_ytgbw@example.com\",\"doctorId\":1,\"testCode\":\"HBA1C\",\"testName\":\"HbA1c (Glycated Hemoglobin)\",\"price\":550,\"priority\":\"ROUTINE\"}}','c8522e70b3ba43d6','2026-11-13 06:17:12.362','2026-11-13 06:17:13.378',1),(36,'hospital.lab.test-requested','22','{\"eventId\":\"bb5018e4-0c14-47b5-a1e5-763ae1ecf29c\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-13T06:19:39.048Z\",\"correlationId\":\"a6f2ccfd529d445d\",\"payload\":{\"requestId\":22,\"patientId\":18,\"patientName\":\"E2E Patient31177\",\"patientEmail\":\"e2e_pat_31177@example.com\",\"doctorId\":1,\"testCode\":\"CBC\",\"testName\":\"Complete Blood Count\",\"price\":350,\"priority\":\"ROUTINE\"}}','a6f2ccfd529d445d','2026-11-13 06:19:39.048','2026-11-13 06:19:39.326',1),(37,'hospital.lab.report-generated','15','{\"eventId\":\"9dcc8eb0-c51b-437d-8b52-c41ca2277731\",\"type\":\"LabReportGenerated\",\"occurredAt\":\"2026-11-13T06:19:41.085Z\",\"correlationId\":\"f45876dddd1c4c57\",\"payload\":{\"reportId\":15,\"requestId\":22,\"patientId\":18,\"patientName\":\"E2E Patient31177\",\"patientEmail\":\"e2e_pat_31177@example.com\",\"doctorId\":1,\"testName\":\"Complete Blood Count\",\"summary\":\"Hb 13.5 g/dL, normal\",\"abnormal\":false}}','f45876dddd1c4c57','2026-11-13 06:19:41.086','2026-11-13 06:19:41.326',1),(38,'hospital.lab.test-requested','23','{\"eventId\":\"a1363a98-91ba-4a13-88c7-71c405983b26\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-13T06:20:15.536Z\",\"correlationId\":\"0edd9c63d2ff45c7\",\"payload\":{\"requestId\":23,\"patientId\":18,\"patientName\":\"E2E Patient31177\",\"patientEmail\":\"e2e_pat_31177@example.com\",\"doctorId\":1,\"testCode\":\"CBC\",\"testName\":\"Complete Blood Count\",\"price\":350,\"priority\":\"ROUTINE\"}}','0edd9c63d2ff45c7','2026-11-13 06:20:15.537','2026-11-13 06:20:16.330',1),(39,'hospital.lab.report-generated','16','{\"eventId\":\"4063ee2f-6f28-4895-b980-ea04dce8e76e\",\"type\":\"LabReportGenerated\",\"occurredAt\":\"2026-11-13T06:20:17.972Z\",\"correlationId\":\"8b309f96958843e0\",\"payload\":{\"reportId\":16,\"requestId\":23,\"patientId\":18,\"patientName\":\"E2E Patient31177\",\"patientEmail\":\"e2e_pat_31177@example.com\",\"doctorId\":1,\"testName\":\"Complete Blood Count\",\"summary\":\"Hb 13.5 g/dL, normal\",\"abnormal\":false}}','8b309f96958843e0','2026-11-13 06:20:17.973','2026-11-13 06:20:18.339',1),(40,'hospital.lab.test-requested','24','{\"eventId\":\"8a06feb2-b906-4374-989b-c7aa614bffa1\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-13T06:24:18.235Z\",\"correlationId\":\"1d14cb3d7e2e4b1d\",\"payload\":{\"requestId\":24,\"patientId\":19,\"patientName\":\"Test Patient0sef5\",\"patientEmail\":\"pat_0sef5@example.com\",\"doctorId\":1,\"testCode\":\"CBC\",\"testName\":\"Complete Blood Count\",\"price\":350,\"priority\":\"ROUTINE\"}}','1d14cb3d7e2e4b1d','2026-11-13 06:24:18.237','2026-11-13 06:24:18.355',1),(41,'hospital.lab.test-requested','25','{\"eventId\":\"06cfd20b-0fae-4fbb-8f4c-06294cb88a46\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-13T06:24:18.238Z\",\"correlationId\":\"fa6006dcadae4993\",\"payload\":{\"requestId\":25,\"patientId\":19,\"patientName\":\"Test Patient0sef5\",\"patientEmail\":\"pat_0sef5@example.com\",\"doctorId\":1,\"testCode\":\"HBA1C\",\"testName\":\"HbA1c (Glycated Hemoglobin)\",\"price\":550,\"priority\":\"ROUTINE\"}}','fa6006dcadae4993','2026-11-13 06:24:18.240','2026-11-13 06:24:18.377',1),(42,'hospital.lab.test-requested','26','{\"eventId\":\"f564c24d-589c-44ed-a7a2-88ee7c45c67a\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-13T06:24:36.894Z\",\"correlationId\":\"d7defce3e1c04f6b\",\"payload\":{\"requestId\":26,\"patientId\":18,\"patientName\":\"E2E Patient31177\",\"patientEmail\":\"e2e_pat_31177@example.com\",\"doctorId\":1,\"testCode\":\"CBC\",\"testName\":\"Complete Blood Count\",\"price\":350,\"priority\":\"ROUTINE\"}}','d7defce3e1c04f6b','2026-11-13 06:24:36.895','2026-11-13 06:24:37.359',1),(43,'hospital.lab.report-generated','17','{\"eventId\":\"c2c62941-3554-4029-a96f-609bee672ee7\",\"type\":\"LabReportGenerated\",\"occurredAt\":\"2026-11-13T06:24:41.117Z\",\"correlationId\":\"0ac63c2ff1e244be\",\"payload\":{\"reportId\":17,\"requestId\":26,\"patientId\":18,\"patientName\":\"E2E Patient31177\",\"patientEmail\":\"e2e_pat_31177@example.com\",\"doctorId\":1,\"testName\":\"Complete Blood Count\",\"summary\":\"Hb 13.5 g/dL, normal\",\"abnormal\":false}}','0ac63c2ff1e244be','2026-11-13 06:24:41.118','2026-11-13 06:24:41.359',1),(44,'hospital.lab.test-requested','27','{\"eventId\":\"e9dc92c6-2bac-49b5-a7dd-787877b154a9\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-13T06:26:18.937Z\",\"correlationId\":\"32efc86d6e0e4a7d\",\"payload\":{\"requestId\":27,\"patientId\":20,\"patientName\":\"Test Patientz3tlw\",\"patientEmail\":\"pat_z3tlw@example.com\",\"doctorId\":1,\"testCode\":\"CBC\",\"testName\":\"Complete Blood Count\",\"price\":350,\"priority\":\"ROUTINE\"}}','32efc86d6e0e4a7d','2026-11-13 06:26:18.939','2026-11-13 06:26:19.374',1),(45,'hospital.lab.test-requested','28','{\"eventId\":\"7b246efa-62ed-4814-8c4f-f0d2cb9bd356\",\"type\":\"LabTestRequested\",\"occurredAt\":\"2026-11-13T06:26:18.938Z\",\"correlationId\":\"2fa9ef033cf54b9b\",\"payload\":{\"requestId\":28,\"patientId\":20,\"patientName\":\"Test Patientz3tlw\",\"patientEmail\":\"pat_z3tlw@example.com\",\"doctorId\":1,\"testCode\":\"HBA1C\",\"testName\":\"HbA1c (Glycated Hemoglobin)\",\"price\":550,\"priority\":\"ROUTINE\"}}','2fa9ef033cf54b9b','2026-11-13 06:26:18.940','2026-11-13 06:26:19.413',1);
/*!40000 ALTER TABLE `hjs_outbox_events` ENABLE KEYS */;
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
) ENGINE=InnoDB AUTO_INCREMENT=29 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_processed_events`
--

LOCK TABLES `hjs_processed_events` WRITE;
/*!40000 ALTER TABLE `hjs_processed_events` DISABLE KEYS */;
INSERT INTO `hjs_processed_events` VALUES (1,'fc16c11f-604f-4d93-a627-f8eddf766185','laboratory-service:hospital.lab.test-requested','2026-11-11 13:43:00.307'),(2,'6ef3ac60-0378-42b1-9608-65309371d85b','laboratory-service:hospital.lab.test-requested','2026-11-11 13:45:54.085'),(3,'fa8ed853-1fa7-4096-b6dc-58aa72cb73bf','laboratory-service:hospital.lab.test-requested','2026-11-11 13:50:50.468'),(4,'bdfec6c2-03ee-4fc1-96b5-4cd41282b941','laboratory-service:hospital.lab.test-requested','2026-11-12 05:50:27.947'),(5,'4aab8405-d529-40b0-a20e-125f3980e86c','laboratory-service:hospital.lab.test-requested','2026-11-12 10:24:19.345'),(6,'f2902a22-69c7-4c0f-9a18-de2bd7b4b58f','laboratory-service:hospital.lab.test-requested','2026-11-12 10:24:19.353'),(7,'8b236320-6aeb-4706-ad0f-445d068bb966','laboratory-service:hospital.lab.test-requested','2026-11-12 10:28:19.358'),(8,'2713c463-11d6-49f6-991e-4fa917d6371e','laboratory-service:hospital.lab.test-requested','2026-11-12 10:28:19.367'),(9,'dfe5e7d2-38ea-496b-b36a-2186625544fd','laboratory-service:hospital.lab.test-requested','2026-11-12 10:40:02.418'),(10,'77643269-227f-4384-82ac-5ba4618a76c2','laboratory-service:hospital.lab.test-requested','2026-11-12 10:40:02.433'),(11,'286326eb-d93f-46f6-b7e0-5336dea5de0b','laboratory-service:hospital.lab.test-requested','2026-11-12 10:41:18.422'),(12,'7c55ca67-2415-4600-9317-dfdb79db0aa1','laboratory-service:hospital.lab.test-requested','2026-11-12 10:41:18.436'),(13,'7d1e2a21-d778-423c-b15b-46cf8ca71e5e','laboratory-service:hospital.lab.test-requested','2026-11-12 10:48:06.462'),(14,'afc27c08-a6f3-41cd-b3ba-4ee50da47d8c','laboratory-service:hospital.lab.test-requested','2026-11-12 10:48:06.475'),(15,'348e3445-f3af-4f7d-8197-af0b0cf16b10','laboratory-service:hospital.lab.test-requested','2026-11-12 10:50:32.472'),(16,'6565cf08-1d16-4402-8812-b4fc10a86518','laboratory-service:hospital.lab.test-requested','2026-11-12 10:50:32.488'),(17,'fb12df75-0f63-451b-819c-c466c961ef38','laboratory-service:hospital.lab.test-requested','2026-11-12 14:38:27.143'),(18,'1954c0a0-6c95-4ece-b3b0-b7a69e9f4fce','laboratory-service:hospital.lab.test-requested','2026-11-12 14:40:23.162'),(19,'be1b1196-aef7-455b-833e-1a3b20b0461c','laboratory-service:hospital.lab.test-requested','2026-11-12 15:12:29.568'),(20,'2bc8c78d-757f-4efe-9555-b9edf8989418','laboratory-service:hospital.lab.test-requested','2026-11-13 06:17:13.398'),(21,'263af939-b3e6-483d-aa51-9c97b7d8a294','laboratory-service:hospital.lab.test-requested','2026-11-13 06:17:13.459'),(22,'bb5018e4-0c14-47b5-a1e5-763ae1ecf29c','laboratory-service:hospital.lab.test-requested','2026-11-13 06:19:39.330'),(23,'a1363a98-91ba-4a13-88c7-71c405983b26','laboratory-service:hospital.lab.test-requested','2026-11-13 06:20:16.338'),(24,'8a06feb2-b906-4374-989b-c7aa614bffa1','laboratory-service:hospital.lab.test-requested','2026-11-13 06:24:18.384'),(25,'06cfd20b-0fae-4fbb-8f4c-06294cb88a46','laboratory-service:hospital.lab.test-requested','2026-11-13 06:24:18.445'),(26,'f564c24d-589c-44ed-a7a2-88ee7c45c67a','laboratory-service:hospital.lab.test-requested','2026-11-13 06:24:37.403'),(27,'e9dc92c6-2bac-49b5-a7dd-787877b154a9','laboratory-service:hospital.lab.test-requested','2026-11-13 06:26:19.403'),(28,'7b246efa-62ed-4814-8c4f-f0d2cb9bd356','laboratory-service:hospital.lab.test-requested','2026-11-13 06:26:19.441');
/*!40000 ALTER TABLE `hjs_processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lab_reports`
--

DROP TABLE IF EXISTS `lab_reports`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lab_reports` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `abnormal` bit(1) NOT NULL,
  `reference_range` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reported_at` datetime(6) NOT NULL,
  `reported_by` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `result_details` varchar(4000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `result_summary` varchar(1000) COLLATE utf8mb4_unicode_ci NOT NULL,
  `request_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_report_request` (`request_id`),
  CONSTRAINT `fk_report_request` FOREIGN KEY (`request_id`) REFERENCES `lab_requests` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lab_reports`
--

LOCK TABLES `lab_reports` WRITE;
/*!40000 ALTER TABLE `lab_reports` DISABLE KEYS */;
INSERT INTO `lab_reports` VALUES (1,0x01,'Hb 12-16','2026-11-11 12:11:25.213115','labstaff1','WBC 6.2, Plt 250','Hemoglobin 9.1 g/dL (low)',1),(2,0x01,'Hb 12-16','2026-11-11 12:27:17.935634','labstaff1','WBC 6.2, Plt 250','Hemoglobin 9.1 g/dL (low)',2);
/*!40000 ALTER TABLE `lab_reports` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lab_requests`
--

DROP TABLE IF EXISTS `lab_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lab_requests` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `accession_number` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `appointment_id` bigint DEFAULT NULL,
  `clinical_notes` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `doctor_id` bigint NOT NULL,
  `patient_email` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `patient_id` bigint NOT NULL,
  `patient_name` varchar(121) COLLATE utf8mb4_unicode_ci NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `priority` enum('ROUTINE','STAT','URGENT') COLLATE utf8mb4_unicode_ci NOT NULL,
  `queued_at` datetime(6) DEFAULT NULL,
  `requested_at` datetime(6) NOT NULL,
  `status` enum('CANCELLED','COMPLETED','IN_PROGRESS','REQUESTED','SAMPLE_COLLECTED') COLLATE utf8mb4_unicode_ci NOT NULL,
  `test_name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  `version` bigint DEFAULT NULL,
  `test_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_lab_accession` (`accession_number`),
  KEY `idx_lab_patient` (`patient_id`,`requested_at`),
  KEY `idx_lab_status` (`status`,`priority`),
  KEY `fk_lab_request_test` (`test_id`),
  CONSTRAINT `fk_lab_request_test` FOREIGN KEY (`test_id`) REFERENCES `lab_tests` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lab_requests`
--

LOCK TABLES `lab_requests` WRITE;
/*!40000 ALTER TABLE `lab_requests` DISABLE KEYS */;
INSERT INTO `lab_requests` VALUES (1,'LAB-20261111-000001',NULL,'Fatigue',2,'asha.cc3494b7@mail.local',2,'Asha Rao',350.00,'URGENT','2026-11-11 12:11:24.108364','2026-11-11 12:11:23.973439','COMPLETED','Complete Blood Count','2026-11-11 12:11:25.218356',4,1),(2,'LAB-20261111-000002',NULL,'Fatigue',3,'asha.f1da9481@mail.local',3,'Asha Rao',350.00,'URGENT','2026-11-11 12:27:16.812460','2026-11-11 12:27:16.663618','COMPLETED','Complete Blood Count','2026-11-11 12:27:17.940701',4,1);
/*!40000 ALTER TABLE `lab_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lab_tests`
--

DROP TABLE IF EXISTS `lab_tests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lab_tests` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `active` bit(1) NOT NULL,
  `code` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `sample_type` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `turnaround_hours` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_lab_test_code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lab_tests`
--

LOCK TABLES `lab_tests` WRITE;
/*!40000 ALTER TABLE `lab_tests` DISABLE KEYS */;
INSERT INTO `lab_tests` VALUES (1,0x01,'CBC','Complete Blood Count',350.00,'Blood',6),(2,0x01,'LIPID','Lipid Profile',600.00,'Blood',12),(3,0x01,'HBA1C','HbA1c (Glycated Hemoglobin)',550.00,'Blood',12),(4,0x01,'TSH','Thyroid Stimulating Hormone',450.00,'Blood',12),(5,0x01,'UA','Urine Analysis',200.00,'Urine',4),(6,0x01,'LFT','Liver Function Test',700.00,'Blood',12);
/*!40000 ALTER TABLE `lab_tests` ENABLE KEYS */;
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
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outbox_events`
--

LOCK TABLES `outbox_events` WRITE;
/*!40000 ALTER TABLE `outbox_events` DISABLE KEYS */;
INSERT INTO `outbox_events` VALUES (1,1,'2026-11-11 12:11:23.996749','1','{\"eventId\":\"d371802d-c5fe-45e3-b7f3-d8555c36430c\",\"occurredAt\":\"2026-11-11T12:11:23.996154752Z\",\"requestId\":1,\"patientId\":2,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.cc3494b7@mail.local\",\"doctorId\":2,\"testCode\":\"CBC\",\"testName\":\"Complete Blood Count\",\"price\":350.00,\"priority\":\"URGENT\"}','2026-11-11 12:11:24.096912','hospital.lab.test-requested'),(2,1,'2026-11-11 12:11:25.215350','1','{\"eventId\":\"00442634-f2a4-49e2-a281-214cef77c47e\",\"occurredAt\":\"2026-11-11T12:11:25.215290812Z\",\"reportId\":1,\"requestId\":1,\"patientId\":2,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.cc3494b7@mail.local\",\"doctorId\":2,\"testName\":\"Complete Blood Count\",\"summary\":\"Hemoglobin 9.1 g/dL (low)\",\"abnormal\":true}','2026-11-11 12:11:25.230631','hospital.lab.report-generated'),(3,1,'2026-11-11 12:27:16.694224','2','{\"eventId\":\"16721dbe-d538-40df-a53b-48532de45968\",\"occurredAt\":\"2026-11-11T12:27:16.693530605Z\",\"requestId\":2,\"patientId\":3,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.f1da9481@mail.local\",\"doctorId\":3,\"testCode\":\"CBC\",\"testName\":\"Complete Blood Count\",\"price\":350.00,\"priority\":\"URGENT\"}','2026-11-11 12:27:16.792371','hospital.lab.test-requested'),(4,1,'2026-11-11 12:27:17.938006','2','{\"eventId\":\"f278f9d9-5159-47f1-ac5e-449c3034f28c\",\"occurredAt\":\"2026-11-11T12:27:17.937953296Z\",\"reportId\":2,\"requestId\":2,\"patientId\":3,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.f1da9481@mail.local\",\"doctorId\":3,\"testName\":\"Complete Blood Count\",\"summary\":\"Hemoglobin 9.1 g/dL (low)\",\"abnormal\":true}','2026-11-11 12:27:17.952765','hospital.lab.report-generated');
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
  `consumer` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `event_id` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `processed_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_processed_event_consumer` (`event_id`,`consumer`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `processed_events`
--

LOCK TABLES `processed_events` WRITE;
/*!40000 ALTER TABLE `processed_events` DISABLE KEYS */;
INSERT INTO `processed_events` VALUES (1,'laboratory-service:lab-test-requested','d371802d-c5fe-45e3-b7f3-d8555c36430c','2026-11-11 12:11:24.108799'),(2,'laboratory-service:lab-test-requested','16721dbe-d538-40df-a53b-48532de45968','2026-11-11 12:27:16.812803');
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'LaboratoryDB'
--

--
-- Dumping routines for database 'LaboratoryDB'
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
