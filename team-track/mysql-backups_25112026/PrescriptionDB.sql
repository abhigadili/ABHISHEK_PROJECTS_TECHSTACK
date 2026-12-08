-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: PrescriptionDB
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
-- Current Database: `PrescriptionDB`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `PrescriptionDB` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `PrescriptionDB`;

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
INSERT INTO `__hdn_migrations_history` VALUES ('20261111125118_InitialCreate','8.0.10');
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
INSERT INTO `_prisma_migrations` VALUES ('7b40b7e3-219b-456a-af17-1ba006a32c04','b7fdc6ff3e5bf838ef492a9a59f52bdc0aa66a9611eaae3ffcfad37b8f62768e','2026-11-11 13:33:52.804','20261111000000_init','',NULL,'2026-11-11 13:33:52.804',0);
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
INSERT INTO `hdn_inbox_messages` VALUES (1,'c175f019-cdcc-4198-8f24-c38e173cd141','prescription-service:MedicineDispensedHandler','2026-11-11 13:03:39.810104'),(2,'6be6f1a5-6225-4744-947a-959c727ac717','prescription-service:MedicineDispensedHandler','2026-11-11 13:10:34.224510');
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
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hdn_outbox_messages`
--

LOCK TABLES `hdn_outbox_messages` WRITE;
/*!40000 ALTER TABLE `hdn_outbox_messages` DISABLE KEYS */;
INSERT INTO `hdn_outbox_messages` VALUES (1,'hospital.prescription.created','1','{\"prescriptionId\":1,\"patientId\":4,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.02e7ce89@mail.local\",\"doctorId\":3,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-12-11\",\"diagnosis\":\"Mild anaemia\",\"items\":[{\"medicineName\":\"Paracetamol\",\"dosage\":\"500mg\",\"frequency\":\"TID\",\"durationDays\":5,\"quantity\":15},{\"medicineName\":\"Cetirizine\",\"dosage\":\"10mg\",\"frequency\":\"OD\",\"durationDays\":5,\"quantity\":5}],\"eventId\":\"3b3e731b-cacd-44aa-905f-88ebf3c34e0b\",\"occurredAt\":\"2026-11-11T13:03:36.1706554+00:00\"}','PrescriptionCreated','a30bdf227d0a45e8','2026-11-11 13:03:36.170792','2026-11-11 13:03:37.561054',1),(2,'hospital.prescription.created','2','{\"prescriptionId\":2,\"patientId\":4,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.02e7ce89@mail.local\",\"doctorId\":3,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-12-11\",\"diagnosis\":\"Mild anaemia\",\"items\":[{\"medicineName\":\"Unobtainium\",\"dosage\":\"1mg\",\"frequency\":\"OD\",\"durationDays\":1,\"quantity\":1}],\"eventId\":\"d53e25fd-6068-47de-8f2d-4b5b315969ee\",\"occurredAt\":\"2026-11-11T13:03:40.7987148+00:00\"}','PrescriptionCreated','1edc57181b584efd','2026-11-11 13:03:40.798756','2026-11-11 13:03:41.556269',1),(3,'hospital.prescription.created','3','{\"prescriptionId\":3,\"patientId\":5,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.bf2a6c46@mail.local\",\"doctorId\":4,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-12-11\",\"diagnosis\":\"Mild anaemia\",\"items\":[{\"medicineName\":\"Paracetamol\",\"dosage\":\"500mg\",\"frequency\":\"TID\",\"durationDays\":5,\"quantity\":15},{\"medicineName\":\"Cetirizine\",\"dosage\":\"10mg\",\"frequency\":\"OD\",\"durationDays\":5,\"quantity\":5}],\"eventId\":\"340c9ad0-d0c8-48df-9f7f-985867c9980d\",\"occurredAt\":\"2026-11-11T13:10:29.8125436+00:00\"}','PrescriptionCreated','d2c85a88b9964adc','2026-11-11 13:10:29.812660','2026-11-11 13:10:30.856068',1),(4,'hospital.prescription.created','4','{\"prescriptionId\":4,\"patientId\":5,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.bf2a6c46@mail.local\",\"doctorId\":4,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-12-11\",\"diagnosis\":\"Mild anaemia\",\"items\":[{\"medicineName\":\"Unobtainium\",\"dosage\":\"1mg\",\"frequency\":\"OD\",\"durationDays\":1,\"quantity\":1}],\"eventId\":\"9dae38f3-b84e-4088-9991-e186f96cbb2c\",\"occurredAt\":\"2026-11-11T13:10:34.3932767+00:00\"}','PrescriptionCreated','e1932479de0f42d1','2026-11-11 13:10:34.393307','2026-11-11 13:10:34.843107',1);
/*!40000 ALTER TABLE `hdn_outbox_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hdn_prescription_items`
--

DROP TABLE IF EXISTS `hdn_prescription_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hdn_prescription_items` (
  `Id` bigint NOT NULL AUTO_INCREMENT,
  `PrescriptionId` bigint NOT NULL,
  `MedicineName` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Dosage` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Frequency` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `DurationDays` int NOT NULL,
  `Quantity` int NOT NULL,
  `Instructions` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  PRIMARY KEY (`Id`),
  KEY `IX_hdn_prescription_items_PrescriptionId` (`PrescriptionId`),
  CONSTRAINT `fk_hdn_rx_item_prescription` FOREIGN KEY (`PrescriptionId`) REFERENCES `hdn_prescriptions` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hdn_prescription_items`
--

LOCK TABLES `hdn_prescription_items` WRITE;
/*!40000 ALTER TABLE `hdn_prescription_items` DISABLE KEYS */;
INSERT INTO `hdn_prescription_items` VALUES (1,1,'Paracetamol','500mg','TID',5,15,'after food'),(2,1,'Cetirizine','10mg','OD',5,5,NULL),(3,2,'Unobtainium','1mg','OD',1,1,NULL),(4,3,'Paracetamol','500mg','TID',5,15,'after food'),(5,3,'Cetirizine','10mg','OD',5,5,NULL),(6,4,'Unobtainium','1mg','OD',1,1,NULL);
/*!40000 ALTER TABLE `hdn_prescription_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hdn_prescriptions`
--

DROP TABLE IF EXISTS `hdn_prescriptions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hdn_prescriptions` (
  `Id` bigint NOT NULL AUTO_INCREMENT,
  `PatientId` bigint NOT NULL,
  `DoctorId` bigint NOT NULL,
  `AppointmentId` bigint DEFAULT NULL,
  `PatientName` varchar(121) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `PatientEmail` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `DoctorName` varchar(125) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Diagnosis` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `Notes` varchar(1000) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `Status` varchar(12) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ValidUntil` date NOT NULL,
  `IssuedAt` datetime(6) NOT NULL,
  `StatusChangedAt` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`Id`),
  KEY `idx_rx_patient` (`PatientId`,`IssuedAt`),
  KEY `idx_rx_status_valid` (`Status`,`ValidUntil`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hdn_prescriptions`
--

LOCK TABLES `hdn_prescriptions` WRITE;
/*!40000 ALTER TABLE `hdn_prescriptions` DISABLE KEYS */;
INSERT INTO `hdn_prescriptions` VALUES (1,4,3,NULL,'Asha Rao','asha.02e7ce89@mail.local','Dr. Ravi Kumar','Mild anaemia',NULL,'DISPENSED','2026-12-11','2026-11-11 13:03:36.010910','2026-11-11 13:03:39.807944'),(2,4,3,NULL,'Asha Rao','asha.02e7ce89@mail.local','Dr. Ravi Kumar','Mild anaemia',NULL,'ACTIVE','2026-12-11','2026-11-11 13:03:40.795334',NULL),(3,5,4,NULL,'Asha Rao','asha.bf2a6c46@mail.local','Dr. Ravi Kumar','Mild anaemia',NULL,'DISPENSED','2026-12-11','2026-11-11 13:10:29.667564','2026-11-11 13:10:34.223004'),(4,5,4,NULL,'Asha Rao','asha.bf2a6c46@mail.local','Dr. Ravi Kumar','Mild anaemia',NULL,'ACTIVE','2026-12-11','2026-11-11 13:10:34.390087',NULL);
/*!40000 ALTER TABLE `hdn_prescriptions` ENABLE KEYS */;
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
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_outbox_events`
--

LOCK TABLES `hjs_outbox_events` WRITE;
/*!40000 ALTER TABLE `hjs_outbox_events` DISABLE KEYS */;
INSERT INTO `hjs_outbox_events` VALUES (1,'hospital.prescription.created','1','{\"eventId\":\"1f20fb2c-8a4b-4237-aa3c-2e159ab79a45\",\"type\":\"PrescriptionCreated\",\"occurredAt\":\"2026-11-11T13:43:01.543Z\",\"correlationId\":\"a2f721d299024814\",\"payload\":{\"prescriptionId\":1,\"patientId\":2,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.a6345ee3@mail.local\",\"doctorId\":1,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-12-11\",\"diagnosis\":\"Mild anaemia\",\"items\":[{\"medicineName\":\"Paracetamol\",\"dosage\":\"500mg\",\"frequency\":\"TID\",\"durationDays\":5,\"quantity\":15},{\"medicineName\":\"Cetirizine\",\"dosage\":\"10mg\",\"frequency\":\"OD\",\"durationDays\":5,\"quantity\":5}]}}','a2f721d299024814','2026-11-11 13:43:01.545','2026-11-11 13:43:02.113',1),(2,'hospital.prescription.created','2','{\"eventId\":\"a9b72643-af60-402b-9fa1-7d087feb1e5f\",\"type\":\"PrescriptionCreated\",\"occurredAt\":\"2026-11-11T13:43:03.670Z\",\"correlationId\":\"c4d9bcc0d83f4f31\",\"payload\":{\"prescriptionId\":2,\"patientId\":2,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.a6345ee3@mail.local\",\"doctorId\":1,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-12-11\",\"diagnosis\":\"Mild anaemia\",\"items\":[{\"medicineName\":\"Unobtainium\",\"dosage\":\"1mg\",\"frequency\":\"OD\",\"durationDays\":1,\"quantity\":1}]}}','c4d9bcc0d83f4f31','2026-11-11 13:43:03.671','2026-11-11 13:43:04.109',1),(3,'hospital.prescription.created','3','{\"eventId\":\"f754419c-17f2-4faa-abdc-4540c7f6aaf0\",\"type\":\"PrescriptionCreated\",\"occurredAt\":\"2026-11-11T13:45:55.898Z\",\"correlationId\":\"dfc20d2a8e3e4fe5\",\"payload\":{\"prescriptionId\":3,\"patientId\":3,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.5c71ae27@mail.local\",\"doctorId\":2,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-12-11\",\"diagnosis\":\"Mild anaemia\",\"items\":[{\"medicineName\":\"Paracetamol\",\"dosage\":\"500mg\",\"frequency\":\"TID\",\"durationDays\":5,\"quantity\":15},{\"medicineName\":\"Cetirizine\",\"dosage\":\"10mg\",\"frequency\":\"OD\",\"durationDays\":5,\"quantity\":5}]}}','dfc20d2a8e3e4fe5','2026-11-11 13:45:55.900','2026-11-11 13:45:56.898',1),(4,'hospital.prescription.created','4','{\"eventId\":\"ba86463a-5804-4df4-b645-1c8d77af7d7d\",\"type\":\"PrescriptionCreated\",\"occurredAt\":\"2026-11-11T13:45:58.023Z\",\"correlationId\":\"200b727af182420e\",\"payload\":{\"prescriptionId\":4,\"patientId\":3,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.5c71ae27@mail.local\",\"doctorId\":2,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-12-11\",\"diagnosis\":\"Mild anaemia\",\"items\":[{\"medicineName\":\"Unobtainium\",\"dosage\":\"1mg\",\"frequency\":\"OD\",\"durationDays\":1,\"quantity\":1}]}}','200b727af182420e','2026-11-11 13:45:58.024','2026-11-11 13:45:58.893',1),(5,'hospital.prescription.created','5','{\"eventId\":\"1ccc4fd7-877b-414a-b432-9a8b3871c900\",\"type\":\"PrescriptionCreated\",\"occurredAt\":\"2026-11-11T13:50:52.114Z\",\"correlationId\":\"8f307594ada54e10\",\"payload\":{\"prescriptionId\":5,\"patientId\":4,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.42c18785@mail.local\",\"doctorId\":3,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-12-11\",\"diagnosis\":\"Mild anaemia\",\"items\":[{\"medicineName\":\"Paracetamol\",\"dosage\":\"500mg\",\"frequency\":\"TID\",\"durationDays\":5,\"quantity\":15},{\"medicineName\":\"Cetirizine\",\"dosage\":\"10mg\",\"frequency\":\"OD\",\"durationDays\":5,\"quantity\":5}]}}','8f307594ada54e10','2026-11-11 13:50:52.116','2026-11-11 13:50:52.565',1),(6,'hospital.prescription.created','6','{\"eventId\":\"899d04ac-de01-4710-88df-4d368329394f\",\"type\":\"PrescriptionCreated\",\"occurredAt\":\"2026-11-11T13:50:54.242Z\",\"correlationId\":\"d99f697feceb4cfe\",\"payload\":{\"prescriptionId\":6,\"patientId\":4,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.42c18785@mail.local\",\"doctorId\":3,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-12-11\",\"diagnosis\":\"Mild anaemia\",\"items\":[{\"medicineName\":\"Unobtainium\",\"dosage\":\"1mg\",\"frequency\":\"OD\",\"durationDays\":1,\"quantity\":1}]}}','d99f697feceb4cfe','2026-11-11 13:50:54.243','2026-11-11 13:50:54.561',1),(7,'hospital.prescription.created','7','{\"eventId\":\"7b9e721e-13e1-4579-9c4a-f2839d781d3f\",\"type\":\"PrescriptionCreated\",\"occurredAt\":\"2026-11-12T05:50:29.969Z\",\"correlationId\":\"3ef9e21e97384980\",\"payload\":{\"prescriptionId\":7,\"patientId\":5,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.61abfe44@mail.local\",\"doctorId\":4,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-12-12\",\"diagnosis\":\"Mild anaemia\",\"items\":[{\"medicineName\":\"Paracetamol\",\"dosage\":\"500mg\",\"frequency\":\"TID\",\"durationDays\":5,\"quantity\":15},{\"medicineName\":\"Cetirizine\",\"dosage\":\"10mg\",\"frequency\":\"OD\",\"durationDays\":5,\"quantity\":5}]}}','3ef9e21e97384980','2026-11-12 05:50:29.971','2026-11-12 05:50:30.947',1),(8,'hospital.prescription.created','8','{\"eventId\":\"d42ac0e2-f382-4cc6-a701-b2815cbe59a6\",\"type\":\"PrescriptionCreated\",\"occurredAt\":\"2026-11-12T05:50:32.112Z\",\"correlationId\":\"a2ee2044e65c469a\",\"payload\":{\"prescriptionId\":8,\"patientId\":5,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.61abfe44@mail.local\",\"doctorId\":4,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-12-12\",\"diagnosis\":\"Mild anaemia\",\"items\":[{\"medicineName\":\"Unobtainium\",\"dosage\":\"1mg\",\"frequency\":\"OD\",\"durationDays\":1,\"quantity\":1}]}}','a2ee2044e65c469a','2026-11-12 05:50:32.113','2026-11-12 05:50:32.942',1),(9,'hospital.prescription.created','9','{\"eventId\":\"097c1117-15f3-4f46-a475-b7cebde2aa91\",\"type\":\"PrescriptionCreated\",\"occurredAt\":\"2026-11-12T10:23:03.008Z\",\"correlationId\":\"fbadec3e-db23-4e0b-854f-102f1d506eab\",\"payload\":{\"prescriptionId\":9,\"patientId\":6,\"patientName\":\"Meera Nair\",\"patientEmail\":\"rpatdedqey@mail.local\",\"doctorId\":5,\"doctorName\":\"Dr. Sunil Verma\",\"validUntil\":\"2026-12-12\",\"diagnosis\":\"Acute pharyngitis\",\"items\":[{\"medicineName\":\"Paracetamol\",\"dosage\":\"500mg\",\"frequency\":\"OD\",\"durationDays\":3,\"quantity\":6},{\"medicineName\":\"Cetirizine\",\"dosage\":\"10mg\",\"frequency\":\"OD\",\"durationDays\":5,\"quantity\":5}]}}','fbadec3e-db23-4e0b-854f-102f1d506eab','2026-11-12 10:23:03.010','2026-11-12 10:23:03.392',1),(10,'hospital.prescription.created','10','{\"eventId\":\"b53a8565-f9ae-441d-9966-871e624e1ee8\",\"type\":\"PrescriptionCreated\",\"occurredAt\":\"2026-11-12T10:23:16.701Z\",\"correlationId\":\"9b886cce-c6b5-4602-9542-3d9ca315fe27\",\"payload\":{\"prescriptionId\":10,\"patientId\":6,\"patientName\":\"Meera Nair\",\"patientEmail\":\"rpatdedqey@mail.local\",\"doctorId\":5,\"doctorName\":\"Dr. Sunil Verma\",\"validUntil\":\"2026-12-12\",\"diagnosis\":\"Acute pharyngitis\",\"items\":[{\"medicineName\":\"Paracetamol\",\"dosage\":\"500mg\",\"frequency\":\"OD\",\"durationDays\":3,\"quantity\":6},{\"medicineName\":\"Cetirizine\",\"dosage\":\"10mg\",\"frequency\":\"OD\",\"durationDays\":5,\"quantity\":5}]}}','9b886cce-c6b5-4602-9542-3d9ca315fe27','2026-11-12 10:23:16.702','2026-11-12 10:23:17.386',1),(11,'hospital.prescription.created','11','{\"eventId\":\"9d0d5e92-173b-4dd0-82ed-d0b940ad280b\",\"type\":\"PrescriptionCreated\",\"occurredAt\":\"2026-11-12T10:23:52.017Z\",\"correlationId\":\"f7be42fb-d6e5-4543-a849-112b69b08a28\",\"payload\":{\"prescriptionId\":11,\"patientId\":6,\"patientName\":\"Meera Nair\",\"patientEmail\":\"rpatdedqey@mail.local\",\"doctorId\":5,\"doctorName\":\"Dr. Sunil Verma\",\"validUntil\":\"2026-12-12\",\"diagnosis\":\"Acute pharyngitis\",\"items\":[{\"medicineName\":\"Paracetamol\",\"dosage\":\"500mg\",\"frequency\":\"OD\",\"durationDays\":3,\"quantity\":6},{\"medicineName\":\"Cetirizine\",\"dosage\":\"10mg\",\"frequency\":\"OD\",\"durationDays\":5,\"quantity\":5}]}}','f7be42fb-d6e5-4543-a849-112b69b08a28','2026-11-12 10:23:52.018','2026-11-12 10:23:52.387',1),(12,'hospital.prescription.created','12','{\"eventId\":\"52739bb6-6e8c-4ec0-aeda-97c36c2fecc6\",\"type\":\"PrescriptionCreated\",\"occurredAt\":\"2026-11-12T10:28:17.523Z\",\"correlationId\":\"b8bf536d-d846-4555-a429-6cc54e2d87a3\",\"payload\":{\"prescriptionId\":12,\"patientId\":9,\"patientName\":\"Meera Nairdemmgo\",\"patientEmail\":\"rpatdemm6o@mail.local\",\"doctorId\":7,\"doctorName\":\"Dr. Sunil Vermademmgo\",\"validUntil\":\"2026-12-12\",\"diagnosis\":\"Acute pharyngitis\",\"items\":[{\"medicineName\":\"Paracetamol\",\"dosage\":\"500mg\",\"frequency\":\"OD\",\"durationDays\":3,\"quantity\":6},{\"medicineName\":\"Cetirizine\",\"dosage\":\"10mg\",\"frequency\":\"OD\",\"durationDays\":5,\"quantity\":5}]}}','b8bf536d-d846-4555-a429-6cc54e2d87a3','2026-11-12 10:28:17.523','2026-11-12 10:28:18.417',1),(13,'hospital.prescription.created','13','{\"eventId\":\"926d542e-b99b-45b9-a87d-e226e24035b6\",\"type\":\"PrescriptionCreated\",\"occurredAt\":\"2026-11-12T10:48:05.407Z\",\"correlationId\":\"e2550bf0-1c16-414b-a43d-7e8481eff7de\",\"payload\":{\"prescriptionId\":13,\"patientId\":10,\"patientName\":\"Meera Nairdfccpr\",\"patientEmail\":\"rpatdfc2pr@mail.local\",\"doctorId\":8,\"doctorName\":\"Dr. Sunil Vermadfccpr\",\"validUntil\":\"2026-12-12\",\"diagnosis\":\"Acute pharyngitis\",\"items\":[{\"medicineName\":\"Paracetamol\",\"dosage\":\"500mg\",\"frequency\":\"OD\",\"durationDays\":3,\"quantity\":6},{\"medicineName\":\"Cetirizine\",\"dosage\":\"10mg\",\"frequency\":\"OD\",\"durationDays\":5,\"quantity\":5}]}}','e2550bf0-1c16-414b-a43d-7e8481eff7de','2026-11-12 10:48:05.408','2026-11-12 10:48:05.511',1),(14,'hospital.prescription.created','14','{\"eventId\":\"ea1147dd-286c-4ac1-bf33-b2165cb18341\",\"type\":\"PrescriptionCreated\",\"occurredAt\":\"2026-11-12T10:50:30.968Z\",\"correlationId\":\"a96161ca-8142-4305-87c4-8c4ee6082c40\",\"payload\":{\"prescriptionId\":14,\"patientId\":11,\"patientName\":\"Meera Nairdffgcz\",\"patientEmail\":\"rpatdff6cz@mail.local\",\"doctorId\":9,\"doctorName\":\"Dr. Sunil Vermadffgcz\",\"validUntil\":\"2026-12-12\",\"diagnosis\":\"Acute pharyngitis\",\"items\":[{\"medicineName\":\"Paracetamol\",\"dosage\":\"500mg\",\"frequency\":\"OD\",\"durationDays\":3,\"quantity\":6},{\"medicineName\":\"Cetirizine\",\"dosage\":\"10mg\",\"frequency\":\"OD\",\"durationDays\":5,\"quantity\":5}]}}','a96161ca-8142-4305-87c4-8c4ee6082c40','2026-11-12 10:50:30.968','2026-11-12 10:50:31.517',1),(15,'hospital.prescription.created','15','{\"eventId\":\"119c3a75-1519-406c-8b97-47a636244465\",\"type\":\"PrescriptionCreated\",\"occurredAt\":\"2026-11-12T14:38:17.520Z\",\"correlationId\":\"25af48cc-bc2d-4c0d-8472-3d0ebde39b2f\",\"payload\":{\"prescriptionId\":15,\"patientId\":6,\"patientName\":\"Meera Nair\",\"patientEmail\":\"rpatdedqey@mail.local\",\"doctorId\":1,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-12-12\",\"diagnosis\":\"Acute pharyngitis\",\"items\":[{\"medicineName\":\"Amoxicillin 500mg\",\"dosage\":\"500mg\",\"frequency\":\"OD\",\"durationDays\":5,\"quantity\":5}]}}','25af48cc-bc2d-4c0d-8472-3d0ebde39b2f','2026-11-12 14:38:17.520','2026-11-12 14:38:18.148',1),(16,'hospital.prescription.created','16','{\"eventId\":\"ab404587-5748-4f9c-8ab6-8211a441946d\",\"type\":\"PrescriptionCreated\",\"occurredAt\":\"2026-11-12T14:40:13.300Z\",\"correlationId\":\"2521239d-ab72-42b2-adfe-d745e2f46f1d\",\"payload\":{\"prescriptionId\":16,\"patientId\":6,\"patientName\":\"Meera Nair\",\"patientEmail\":\"rpatdedqey@mail.local\",\"doctorId\":1,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-12-12\",\"diagnosis\":\"Acute pharyngitis\",\"items\":[{\"medicineName\":\"Amoxicillin 500mg\",\"dosage\":\"500mg\",\"frequency\":\"OD\",\"durationDays\":5,\"quantity\":5}]}}','2521239d-ab72-42b2-adfe-d745e2f46f1d','2026-11-12 14:40:13.301','2026-11-12 14:40:14.161',1),(17,'hospital.prescription.created','17','{\"eventId\":\"138d7c94-5d09-4203-9d9f-ba37e9af5c81\",\"type\":\"PrescriptionCreated\",\"occurredAt\":\"2026-11-12T15:12:11.985Z\",\"correlationId\":\"4eed989e-8661-487a-a030-4353777e265c\",\"payload\":{\"prescriptionId\":17,\"patientId\":6,\"patientName\":\"Meera Nair\",\"patientEmail\":\"rpatdedqey@mail.local\",\"doctorId\":1,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-12-12\",\"diagnosis\":\"Acute pharyngitis\",\"items\":[{\"medicineName\":\"Amoxicillin 500mg\",\"dosage\":\"500mg\",\"frequency\":\"OD\",\"durationDays\":5,\"quantity\":5}]}}','4eed989e-8661-487a-a030-4353777e265c','2026-11-12 15:12:11.988','2026-11-12 15:12:12.702',1),(18,'hospital.prescription.created','18','{\"eventId\":\"ac7c20cd-4ab0-43f9-b944-e9f3338958b8\",\"type\":\"PrescriptionCreated\",\"occurredAt\":\"2026-11-13T06:17:22.859Z\",\"correlationId\":\"18a15c3f0607404d\",\"payload\":{\"prescriptionId\":18,\"patientId\":17,\"patientName\":\"Test Patientytgbw\",\"patientEmail\":\"pat_ytgbw@example.com\",\"doctorId\":1,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-12-13\",\"diagnosis\":\"Viral fever\",\"items\":[{\"medicineName\":\"Paracetamol 500mg\",\"dosage\":\"500mg\",\"frequency\":\"OD\",\"durationDays\":5,\"quantity\":5},{\"medicineName\":\"Amoxicillin 500mg\",\"dosage\":\"500mg\",\"frequency\":\"OD\",\"durationDays\":5,\"quantity\":5}]}}','18a15c3f0607404d','2026-11-13 06:17:22.876','2026-11-13 06:17:23.258',1),(19,'hospital.prescription.created','19','{\"eventId\":\"8a974881-77af-4bca-9fac-6270735e0e5e\",\"type\":\"PrescriptionCreated\",\"occurredAt\":\"2026-11-13T06:19:48.020Z\",\"correlationId\":\"11b1adc0fb534793\",\"payload\":{\"prescriptionId\":19,\"patientId\":18,\"patientName\":\"E2E Patient31177\",\"patientEmail\":\"e2e_pat_31177@example.com\",\"doctorId\":1,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-11-23\",\"diagnosis\":\"E2E\",\"items\":[{\"medicineName\":\"Paracetamol 500mg\",\"dosage\":\"500mg\",\"frequency\":\"BD\",\"durationDays\":3,\"quantity\":6}]}}','11b1adc0fb534793','2026-11-13 06:19:48.021','2026-11-13 06:19:48.241',1),(20,'hospital.prescription.created','20','{\"eventId\":\"a6a51da8-aba3-4d6c-a3dd-186cbf47b3c9\",\"type\":\"PrescriptionCreated\",\"occurredAt\":\"2026-11-13T06:20:24.679Z\",\"correlationId\":\"41bd13cebfe24566\",\"payload\":{\"prescriptionId\":20,\"patientId\":18,\"patientName\":\"E2E Patient31177\",\"patientEmail\":\"e2e_pat_31177@example.com\",\"doctorId\":1,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-11-23\",\"diagnosis\":\"E2E\",\"items\":[{\"medicineName\":\"Paracetamol 500mg\",\"dosage\":\"500mg\",\"frequency\":\"BD\",\"durationDays\":3,\"quantity\":6}]}}','41bd13cebfe24566','2026-11-13 06:20:24.680','2026-11-13 06:20:25.244',1),(21,'hospital.prescription.created','21','{\"eventId\":\"46972838-bec6-4e4d-9e81-2175087bfb30\",\"type\":\"PrescriptionCreated\",\"occurredAt\":\"2026-11-13T06:24:24.672Z\",\"correlationId\":\"138a30ab2771484e\",\"payload\":{\"prescriptionId\":21,\"patientId\":19,\"patientName\":\"Test Patient0sef5\",\"patientEmail\":\"pat_0sef5@example.com\",\"doctorId\":1,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-12-13\",\"diagnosis\":\"Viral fever\",\"items\":[{\"medicineName\":\"Paracetamol 500mg\",\"dosage\":\"500mg\",\"frequency\":\"OD\",\"durationDays\":5,\"quantity\":5},{\"medicineName\":\"Amoxicillin 500mg\",\"dosage\":\"500mg\",\"frequency\":\"OD\",\"durationDays\":5,\"quantity\":5}]}}','138a30ab2771484e','2026-11-13 06:24:24.674','2026-11-13 06:24:25.307',1),(22,'hospital.prescription.created','22','{\"eventId\":\"ce8a7d9c-7454-48a7-8a2b-1ffd13871947\",\"type\":\"PrescriptionCreated\",\"occurredAt\":\"2026-11-13T06:24:48.289Z\",\"correlationId\":\"d2a923b3e6eb43fe\",\"payload\":{\"prescriptionId\":22,\"patientId\":18,\"patientName\":\"E2E Patient31177\",\"patientEmail\":\"e2e_pat_31177@example.com\",\"doctorId\":1,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-11-23\",\"diagnosis\":\"E2E\",\"items\":[{\"medicineName\":\"Paracetamol 500mg\",\"dosage\":\"500mg\",\"frequency\":\"BD\",\"durationDays\":3,\"quantity\":6}]}}','d2a923b3e6eb43fe','2026-11-13 06:24:48.291','2026-11-13 06:24:49.298',1),(23,'hospital.prescription.created','23','{\"eventId\":\"b5385c2c-d774-4de5-80a7-102cd2fcbc83\",\"type\":\"PrescriptionCreated\",\"occurredAt\":\"2026-11-13T06:26:25.162Z\",\"correlationId\":\"bf9a72602d9e45d9\",\"payload\":{\"prescriptionId\":23,\"patientId\":20,\"patientName\":\"Test Patientz3tlw\",\"patientEmail\":\"pat_z3tlw@example.com\",\"doctorId\":1,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-12-13\",\"diagnosis\":\"Viral fever\",\"items\":[{\"medicineName\":\"Paracetamol 500mg\",\"dosage\":\"500mg\",\"frequency\":\"OD\",\"durationDays\":5,\"quantity\":5},{\"medicineName\":\"Amoxicillin 500mg\",\"dosage\":\"500mg\",\"frequency\":\"OD\",\"durationDays\":5,\"quantity\":5}]}}','bf9a72602d9e45d9','2026-11-13 06:26:25.164','2026-11-13 06:26:25.333',1);
/*!40000 ALTER TABLE `hjs_outbox_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hjs_prescription_items`
--

DROP TABLE IF EXISTS `hjs_prescription_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hjs_prescription_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `prescriptionId` int NOT NULL,
  `medicineName` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `dosage` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `frequency` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `durationDays` int NOT NULL,
  `quantity` int NOT NULL,
  `instructions` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `hjs_prescription_items_prescriptionId_fkey` (`prescriptionId`),
  CONSTRAINT `hjs_prescription_items_prescriptionId_fkey` FOREIGN KEY (`prescriptionId`) REFERENCES `hjs_prescriptions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=37 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_prescription_items`
--

LOCK TABLES `hjs_prescription_items` WRITE;
/*!40000 ALTER TABLE `hjs_prescription_items` DISABLE KEYS */;
INSERT INTO `hjs_prescription_items` VALUES (1,1,'Paracetamol','500mg','TID',5,15,'after food'),(2,1,'Cetirizine','10mg','OD',5,5,NULL),(3,2,'Unobtainium','1mg','OD',1,1,NULL),(4,3,'Paracetamol','500mg','TID',5,15,'after food'),(5,3,'Cetirizine','10mg','OD',5,5,NULL),(6,4,'Unobtainium','1mg','OD',1,1,NULL),(7,5,'Paracetamol','500mg','TID',5,15,'after food'),(8,5,'Cetirizine','10mg','OD',5,5,NULL),(9,6,'Unobtainium','1mg','OD',1,1,NULL),(10,7,'Paracetamol','500mg','TID',5,15,'after food'),(11,7,'Cetirizine','10mg','OD',5,5,NULL),(12,8,'Unobtainium','1mg','OD',1,1,NULL),(13,9,'Paracetamol','500mg','OD',3,6,NULL),(14,9,'Cetirizine','10mg','OD',5,5,NULL),(15,10,'Paracetamol','500mg','OD',3,6,NULL),(16,10,'Cetirizine','10mg','OD',5,5,NULL),(17,11,'Paracetamol','500mg','OD',3,6,NULL),(18,11,'Cetirizine','10mg','OD',5,5,NULL),(19,12,'Paracetamol','500mg','OD',3,6,NULL),(20,12,'Cetirizine','10mg','OD',5,5,NULL),(21,13,'Paracetamol','500mg','OD',3,6,NULL),(22,13,'Cetirizine','10mg','OD',5,5,NULL),(23,14,'Paracetamol','500mg','OD',3,6,NULL),(24,14,'Cetirizine','10mg','OD',5,5,NULL),(25,15,'Amoxicillin 500mg','500mg','OD',5,5,NULL),(26,16,'Amoxicillin 500mg','500mg','OD',5,5,NULL),(27,17,'Amoxicillin 500mg','500mg','OD',5,5,NULL),(28,18,'Paracetamol 500mg','500mg','OD',5,5,NULL),(29,18,'Amoxicillin 500mg','500mg','OD',5,5,NULL),(30,19,'Paracetamol 500mg','500mg','BD',3,6,NULL),(31,20,'Paracetamol 500mg','500mg','BD',3,6,NULL),(32,21,'Paracetamol 500mg','500mg','OD',5,5,NULL),(33,21,'Amoxicillin 500mg','500mg','OD',5,5,NULL),(34,22,'Paracetamol 500mg','500mg','BD',3,6,NULL),(35,23,'Paracetamol 500mg','500mg','OD',5,5,NULL),(36,23,'Amoxicillin 500mg','500mg','OD',5,5,NULL);
/*!40000 ALTER TABLE `hjs_prescription_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hjs_prescriptions`
--

DROP TABLE IF EXISTS `hjs_prescriptions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hjs_prescriptions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `patientId` int NOT NULL,
  `doctorId` int NOT NULL,
  `appointmentId` int DEFAULT NULL,
  `patientName` varchar(121) COLLATE utf8mb4_unicode_ci NOT NULL,
  `patientEmail` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `doctorName` varchar(125) COLLATE utf8mb4_unicode_ci NOT NULL,
  `diagnosis` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `notes` varchar(1000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` varchar(12) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `validUntil` date NOT NULL,
  `issuedAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `statusChangedAt` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_rx_patient` (`patientId`,`issuedAt`),
  KEY `idx_rx_status_valid` (`status`,`validUntil`)
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_prescriptions`
--

LOCK TABLES `hjs_prescriptions` WRITE;
/*!40000 ALTER TABLE `hjs_prescriptions` DISABLE KEYS */;
INSERT INTO `hjs_prescriptions` VALUES (1,2,1,NULL,'Asha Rao','asha.a6345ee3@mail.local','Dr. Ravi Kumar','Mild anaemia',NULL,'DISPENSED','2026-12-11','2026-11-11 13:43:01.541','2026-11-11 13:43:03.552'),(2,2,1,NULL,'Asha Rao','asha.a6345ee3@mail.local','Dr. Ravi Kumar','Mild anaemia',NULL,'ACTIVE','2026-12-11','2026-11-11 13:43:03.670',NULL),(3,3,2,NULL,'Asha Rao','asha.5c71ae27@mail.local','Dr. Ravi Kumar','Mild anaemia',NULL,'DISPENSED','2026-12-11','2026-11-11 13:45:55.896','2026-11-11 13:45:57.969'),(4,3,2,NULL,'Asha Rao','asha.5c71ae27@mail.local','Dr. Ravi Kumar','Mild anaemia',NULL,'ACTIVE','2026-12-11','2026-11-11 13:45:58.023',NULL),(5,4,3,NULL,'Asha Rao','asha.42c18785@mail.local','Dr. Ravi Kumar','Mild anaemia',NULL,'DISPENSED','2026-12-11','2026-11-11 13:50:52.113','2026-11-11 13:50:53.221'),(6,4,3,NULL,'Asha Rao','asha.42c18785@mail.local','Dr. Ravi Kumar','Mild anaemia',NULL,'ACTIVE','2026-12-11','2026-11-11 13:50:54.241',NULL),(7,5,4,NULL,'Asha Rao','asha.61abfe44@mail.local','Dr. Ravi Kumar','Mild anaemia',NULL,'DISPENSED','2026-12-12','2026-11-12 05:50:29.963','2026-11-12 05:50:31.918'),(8,5,4,NULL,'Asha Rao','asha.61abfe44@mail.local','Dr. Ravi Kumar','Mild anaemia',NULL,'ACTIVE','2026-12-12','2026-11-12 05:50:32.111',NULL),(9,6,5,NULL,'Meera Nair','rpatdedqey@mail.local','Dr. Sunil Verma','Acute pharyngitis',NULL,'ACTIVE','2026-12-12','2026-11-12 10:23:03.007',NULL),(10,6,5,NULL,'Meera Nair','rpatdedqey@mail.local','Dr. Sunil Verma','Acute pharyngitis',NULL,'ACTIVE','2026-12-12','2026-11-12 10:23:16.701',NULL),(11,6,5,NULL,'Meera Nair','rpatdedqey@mail.local','Dr. Sunil Verma','Acute pharyngitis',NULL,'ACTIVE','2026-12-12','2026-11-12 10:23:52.016',NULL),(12,9,7,NULL,'Meera Nairdemmgo','rpatdemm6o@mail.local','Dr. Sunil Vermademmgo','Acute pharyngitis',NULL,'DISPENSED','2026-12-12','2026-11-12 10:28:17.522','2026-11-12 10:28:22.380'),(13,10,8,NULL,'Meera Nairdfccpr','rpatdfc2pr@mail.local','Dr. Sunil Vermadfccpr','Acute pharyngitis',NULL,'DISPENSED','2026-12-12','2026-11-12 10:48:05.406','2026-11-12 10:48:09.545'),(14,11,9,NULL,'Meera Nairdffgcz','rpatdff6cz@mail.local','Dr. Sunil Vermadffgcz','Acute pharyngitis',NULL,'DISPENSED','2026-12-12','2026-11-12 10:50:30.967','2026-11-12 10:50:35.561'),(15,6,1,NULL,'Meera Nair','rpatdedqey@mail.local','Dr. Ravi Kumar','Acute pharyngitis',NULL,'ACTIVE','2026-12-12','2026-11-12 14:38:17.519',NULL),(16,6,1,NULL,'Meera Nair','rpatdedqey@mail.local','Dr. Ravi Kumar','Acute pharyngitis',NULL,'DISPENSED','2026-12-12','2026-11-12 14:40:13.299','2026-11-12 15:01:07.516'),(17,6,1,NULL,'Meera Nair','rpatdedqey@mail.local','Dr. Ravi Kumar','Acute pharyngitis',NULL,'ACTIVE','2026-12-12','2026-11-12 15:12:11.972',NULL),(18,17,1,NULL,'Test Patientytgbw','pat_ytgbw@example.com','Dr. Ravi Kumar','Viral fever',NULL,'ACTIVE','2026-12-13','2026-11-13 06:17:22.837',NULL),(19,18,1,NULL,'E2E Patient31177','e2e_pat_31177@example.com','Dr. Ravi Kumar','E2E',NULL,'DISPENSED','2026-11-23','2026-11-13 06:19:48.019','2026-11-13 06:19:54.354'),(20,18,1,NULL,'E2E Patient31177','e2e_pat_31177@example.com','Dr. Ravi Kumar','E2E',NULL,'DISPENSED','2026-11-23','2026-11-13 06:20:24.677','2026-11-13 06:20:31.346'),(21,19,1,NULL,'Test Patient0sef5','pat_0sef5@example.com','Dr. Ravi Kumar','Viral fever',NULL,'ACTIVE','2026-12-13','2026-11-13 06:24:24.666',NULL),(22,18,1,NULL,'E2E Patient31177','e2e_pat_31177@example.com','Dr. Ravi Kumar','E2E',NULL,'DISPENSED','2026-11-23','2026-11-13 06:24:48.287','2026-11-13 06:24:55.447'),(23,20,1,NULL,'Test Patientz3tlw','pat_z3tlw@example.com','Dr. Ravi Kumar','Viral fever',NULL,'ACTIVE','2026-12-13','2026-11-13 06:26:25.156',NULL);
/*!40000 ALTER TABLE `hjs_prescriptions` ENABLE KEYS */;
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
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_processed_events`
--

LOCK TABLES `hjs_processed_events` WRITE;
/*!40000 ALTER TABLE `hjs_processed_events` DISABLE KEYS */;
INSERT INTO `hjs_processed_events` VALUES (1,'0777ef96-b04e-4620-a161-1232880780fe','prescription-service:hospital.medicine.dispensed','2026-11-11 13:43:03.554'),(2,'74624613-2fd2-421f-be9f-0a8af868e69b','prescription-service:hospital.medicine.dispensed','2026-11-11 13:45:57.971'),(3,'ee0c476e-20c8-4336-9d38-edd08918be8d','prescription-service:hospital.medicine.dispensed','2026-11-11 13:50:53.223'),(4,'dbfec0f9-d98f-4f2d-8eb2-f5027da82c90','prescription-service:hospital.medicine.dispensed','2026-11-12 05:50:31.921'),(5,'916bc0d4-0c52-4854-8ed3-72aeedc230f4','prescription-service:hospital.medicine.dispensed','2026-11-12 10:28:22.382'),(6,'fea8a2ce-c7c5-4fdb-8dfd-65fb3d5ca1ad','prescription-service:hospital.medicine.dispensed','2026-11-12 10:48:09.547'),(7,'2c5683fa-bd88-486c-bb2a-9981023919bd','prescription-service:hospital.medicine.dispensed','2026-11-12 10:50:35.564'),(8,'e1dd0185-a68f-4f50-9598-bac2960bc3b7','prescription-service:hospital.medicine.dispensed','2026-11-12 15:01:07.523'),(9,'90e75ec3-c1fb-40a7-811e-0df5bbb66f16','prescription-service:hospital.medicine.dispensed','2026-11-13 06:19:54.357'),(10,'f2cf9825-307b-46e9-8b0b-25e7a496d2eb','prescription-service:hospital.medicine.dispensed','2026-11-13 06:20:31.349'),(11,'cd4eab53-e73f-467f-a27a-3852814dda77','prescription-service:hospital.medicine.dispensed','2026-11-13 06:24:55.452');
/*!40000 ALTER TABLE `hjs_processed_events` ENABLE KEYS */;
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
INSERT INTO `outbox_events` VALUES (1,1,'2026-11-11 12:11:25.834634','1','{\"eventId\":\"9106f816-6578-497f-84a7-fca195c12003\",\"occurredAt\":\"2026-11-11T12:11:25.833778405Z\",\"prescriptionId\":1,\"patientId\":2,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.cc3494b7@mail.local\",\"doctorId\":2,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-12-11\",\"diagnosis\":\"Mild anaemia\",\"items\":[{\"medicineName\":\"Paracetamol\",\"dosage\":\"500mg\",\"frequency\":\"TID\",\"durationDays\":5,\"quantity\":15},{\"medicineName\":\"Cetirizine\",\"dosage\":\"10mg\",\"frequency\":\"OD\",\"durationDays\":5,\"quantity\":5}]}','2026-11-11 12:11:25.986708','hospital.prescription.created'),(2,1,'2026-11-11 12:11:28.371057','2','{\"eventId\":\"699f4db5-7991-4ae1-9b39-6f90d8bc441c\",\"occurredAt\":\"2026-11-11T12:11:28.371007775Z\",\"prescriptionId\":2,\"patientId\":2,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.cc3494b7@mail.local\",\"doctorId\":2,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-12-11\",\"diagnosis\":\"Mild anaemia\",\"items\":[{\"medicineName\":\"Unobtainium\",\"dosage\":\"1mg\",\"frequency\":\"OD\",\"durationDays\":1,\"quantity\":1}]}','2026-11-11 12:11:28.383696','hospital.prescription.created'),(3,1,'2026-11-11 12:27:18.622324','3','{\"eventId\":\"d7ad8c5d-b931-4f60-9be7-e1d822981732\",\"occurredAt\":\"2026-11-11T12:27:18.621655425Z\",\"prescriptionId\":3,\"patientId\":3,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.f1da9481@mail.local\",\"doctorId\":3,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-12-11\",\"diagnosis\":\"Mild anaemia\",\"items\":[{\"medicineName\":\"Paracetamol\",\"dosage\":\"500mg\",\"frequency\":\"TID\",\"durationDays\":5,\"quantity\":15},{\"medicineName\":\"Cetirizine\",\"dosage\":\"10mg\",\"frequency\":\"OD\",\"durationDays\":5,\"quantity\":5}]}','2026-11-11 12:27:18.736678','hospital.prescription.created'),(4,1,'2026-11-11 12:27:21.227687','4','{\"eventId\":\"0550a117-a40a-4f5b-afc7-39afe1eed06d\",\"occurredAt\":\"2026-11-11T12:27:21.227642546Z\",\"prescriptionId\":4,\"patientId\":3,\"patientName\":\"Asha Rao\",\"patientEmail\":\"asha.f1da9481@mail.local\",\"doctorId\":3,\"doctorName\":\"Dr. Ravi Kumar\",\"validUntil\":\"2026-12-11\",\"diagnosis\":\"Mild anaemia\",\"items\":[{\"medicineName\":\"Unobtainium\",\"dosage\":\"1mg\",\"frequency\":\"OD\",\"durationDays\":1,\"quantity\":1}]}','2026-11-11 12:27:21.245612','hospital.prescription.created');
/*!40000 ALTER TABLE `outbox_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `prescription_items`
--

DROP TABLE IF EXISTS `prescription_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `prescription_items` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `dosage` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `duration_days` int NOT NULL,
  `frequency` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `instructions` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `medicine_name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity` int NOT NULL,
  `prescription_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_rx_item_prescription` (`prescription_id`),
  CONSTRAINT `fk_rx_item_prescription` FOREIGN KEY (`prescription_id`) REFERENCES `prescriptions` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `prescription_items`
--

LOCK TABLES `prescription_items` WRITE;
/*!40000 ALTER TABLE `prescription_items` DISABLE KEYS */;
INSERT INTO `prescription_items` VALUES (1,'500mg',5,'TID','after food','Paracetamol',15,1),(2,'10mg',5,'OD',NULL,'Cetirizine',5,1),(3,'1mg',1,'OD',NULL,'Unobtainium',1,2),(4,'500mg',5,'TID','after food','Paracetamol',15,3),(5,'10mg',5,'OD',NULL,'Cetirizine',5,3),(6,'1mg',1,'OD',NULL,'Unobtainium',1,4);
/*!40000 ALTER TABLE `prescription_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `prescriptions`
--

DROP TABLE IF EXISTS `prescriptions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `prescriptions` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `appointment_id` bigint DEFAULT NULL,
  `diagnosis` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `doctor_id` bigint NOT NULL,
  `doctor_name` varchar(125) COLLATE utf8mb4_unicode_ci NOT NULL,
  `issued_at` datetime(6) NOT NULL,
  `notes` varchar(1000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `patient_email` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `patient_id` bigint NOT NULL,
  `patient_name` varchar(121) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('ACTIVE','CANCELLED','DISPENSED','EXPIRED') COLLATE utf8mb4_unicode_ci NOT NULL,
  `status_changed_at` datetime(6) DEFAULT NULL,
  `valid_until` date NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_rx_patient` (`patient_id`,`issued_at`),
  KEY `idx_rx_status_valid` (`status`,`valid_until`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `prescriptions`
--

LOCK TABLES `prescriptions` WRITE;
/*!40000 ALTER TABLE `prescriptions` DISABLE KEYS */;
INSERT INTO `prescriptions` VALUES (1,NULL,'Mild anaemia',2,'Dr. Ravi Kumar','2026-11-11 12:11:25.797260',NULL,'asha.cc3494b7@mail.local',2,'Asha Rao','DISPENSED','2026-11-11 12:11:27.262676','2026-12-11'),(2,NULL,'Mild anaemia',2,'Dr. Ravi Kumar','2026-11-11 12:11:28.368541',NULL,'asha.cc3494b7@mail.local',2,'Asha Rao','ACTIVE',NULL,'2026-12-11'),(3,NULL,'Mild anaemia',3,'Dr. Ravi Kumar','2026-11-11 12:27:18.569067',NULL,'asha.f1da9481@mail.local',3,'Asha Rao','DISPENSED','2026-11-11 12:27:20.113586','2026-12-11'),(4,NULL,'Mild anaemia',3,'Dr. Ravi Kumar','2026-11-11 12:27:21.225257',NULL,'asha.f1da9481@mail.local',3,'Asha Rao','ACTIVE',NULL,'2026-12-11');
/*!40000 ALTER TABLE `prescriptions` ENABLE KEYS */;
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
INSERT INTO `processed_events` VALUES (1,'prescription-service:medicine-dispensed','f753613a-08b2-4181-b039-34c46a52fa0c','2026-11-11 12:11:27.262696'),(2,'prescription-service:medicine-dispensed','c1e5d0a3-6da4-49f6-8b27-f50f195db9fd','2026-11-11 12:27:20.113612');
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'PrescriptionDB'
--

--
-- Dumping routines for database 'PrescriptionDB'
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
