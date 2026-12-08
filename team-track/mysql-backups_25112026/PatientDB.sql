-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: PatientDB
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
-- Current Database: `PatientDB`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `PatientDB` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `PatientDB`;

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
INSERT INTO `__hdn_migrations_history` VALUES ('20261111124347_InitialCreate','8.0.10');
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
INSERT INTO `_prisma_migrations` VALUES ('677f0620-740e-4fcd-89c3-8ad07be267c9','7c7895e7535e2350bfd2945d314bab0f5f92db605485d004b54c43e9cce363f3','2026-11-11 13:33:45.544','20261111000000_init','',NULL,'2026-11-11 13:33:45.544',0);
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hdn_inbox_messages`
--

LOCK TABLES `hdn_inbox_messages` WRITE;
/*!40000 ALTER TABLE `hdn_inbox_messages` DISABLE KEYS */;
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
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hdn_outbox_messages`
--

LOCK TABLES `hdn_outbox_messages` WRITE;
/*!40000 ALTER TABLE `hdn_outbox_messages` DISABLE KEYS */;
INSERT INTO `hdn_outbox_messages` VALUES (1,'hospital.patient.registered','1','{\"patientId\":1,\"userId\":null,\"firstName\":\"A\",\"lastName\":\"B\",\"email\":\"a@b.com\",\"phone\":\"\\u002B919999999991\",\"eventId\":\"69c1e35b-08d1-437d-a033-c90edc3b3b83\",\"occurredAt\":\"2026-11-11T12:47:03.7069993+00:00\"}','PatientRegistered','6ca21e81ca9b4252','2026-11-11 12:47:03.707142','2026-11-11 12:47:05.564309',1),(2,'hospital.patient.registered','2','{\"patientId\":2,\"userId\":8,\"firstName\":\"Asha\",\"lastName\":\"Rao\",\"email\":\"asha.0b52c6f5@mail.local\",\"phone\":\"\\u002B919889974261\",\"eventId\":\"0c219098-97aa-4d2d-93a5-5944a96241a8\",\"occurredAt\":\"2026-11-11T13:01:18.0017177+00:00\"}','PatientRegistered','a8e34fa0bcf74c5e','2026-11-11 13:01:18.001901','2026-11-11 13:01:19.698218',1),(3,'hospital.patient.registered','3','{\"patientId\":3,\"userId\":11,\"firstName\":\"Asha\",\"lastName\":\"Rao\",\"email\":\"asha.812c54eb@mail.local\",\"phone\":\"\\u002B919867166187\",\"eventId\":\"7a72a268-697e-4f97-b0ed-b55585bb26af\",\"occurredAt\":\"2026-11-11T13:01:57.9613783+00:00\"}','PatientRegistered','08eb215058eb4f40','2026-11-11 13:01:57.961550','2026-11-11 13:01:59.280942',1),(4,'hospital.patient.registered','4','{\"patientId\":4,\"userId\":14,\"firstName\":\"Asha\",\"lastName\":\"Rao\",\"email\":\"asha.02e7ce89@mail.local\",\"phone\":\"\\u002B919848746121\",\"eventId\":\"c200cadc-d34a-4a23-a04f-168ad17de58d\",\"occurredAt\":\"2026-11-11T13:03:18.9166727+00:00\"}','PatientRegistered','b3e684ab50664298','2026-11-11 13:03:18.917028','2026-11-11 13:03:20.457158',1),(5,'hospital.patient.registered','5','{\"patientId\":5,\"userId\":17,\"firstName\":\"Asha\",\"lastName\":\"Rao\",\"email\":\"asha.bf2a6c46@mail.local\",\"phone\":\"\\u002B919807228486\",\"eventId\":\"f1ab8baf-2650-42e1-ba91-d38e9b9db360\",\"occurredAt\":\"2026-11-11T13:10:13.2470583+00:00\"}','PatientRegistered','207e549a73004918','2026-11-11 13:10:13.247270','2026-11-11 13:10:14.563644',1);
/*!40000 ALTER TABLE `hdn_outbox_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hdn_patients`
--

DROP TABLE IF EXISTS `hdn_patients`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hdn_patients` (
  `Id` bigint NOT NULL AUTO_INCREMENT,
  `UserId` bigint DEFAULT NULL,
  `FirstName` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `LastName` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `DateOfBirth` date NOT NULL,
  `Gender` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Email` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `IdentityNumber` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `BloodGroup` varchar(5) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `Address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `EmergencyContactName` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `EmergencyContactPhone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `KnownAllergies` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `Status` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `CreatedAt` datetime(6) NOT NULL,
  `UpdatedAt` datetime(6) NOT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `uk_patient_email` (`Email`),
  UNIQUE KEY `uk_patient_phone` (`Phone`),
  UNIQUE KEY `uk_patient_identity` (`IdentityNumber`),
  UNIQUE KEY `uk_patient_user` (`UserId`),
  KEY `idx_patient_name` (`LastName`,`FirstName`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hdn_patients`
--

LOCK TABLES `hdn_patients` WRITE;
/*!40000 ALTER TABLE `hdn_patients` DISABLE KEYS */;
INSERT INTO `hdn_patients` VALUES (1,NULL,'A','B','1990-01-01','MALE','a@b.com','+919999999991',NULL,NULL,NULL,NULL,NULL,NULL,'ACTIVE','2026-11-11 12:47:03.589650','2026-11-11 12:47:03.589650'),(2,8,'Asha','Rao','1990-05-17','FEMALE','asha.0b52c6f5@mail.local','+919889974261','ID-0b52c6f5','O+','12 Lake Road',NULL,NULL,NULL,'ACTIVE','2026-11-11 13:01:17.868911','2026-11-11 13:01:18.372409'),(3,11,'Asha','Rao','1990-05-17','FEMALE','asha.812c54eb@mail.local','+919867166187','ID-812c54eb','O+','12 Lake Road',NULL,NULL,NULL,'ACTIVE','2026-11-11 13:01:57.773813','2026-11-11 13:01:58.456443'),(4,14,'Asha','Rao','1990-05-17','FEMALE','asha.02e7ce89@mail.local','+919848746121','ID-02e7ce89','O+','12 Lake Road',NULL,NULL,NULL,'ACTIVE','2026-11-11 13:03:18.780954','2026-11-11 13:03:19.328001'),(5,17,'Asha','Rao','1990-05-17','FEMALE','asha.bf2a6c46@mail.local','+919807228486','ID-bf2a6c46','O+','12 Lake Road',NULL,NULL,NULL,'ACTIVE','2026-11-11 13:10:13.112292','2026-11-11 13:10:13.639041');
/*!40000 ALTER TABLE `hdn_patients` ENABLE KEYS */;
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
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_outbox_events`
--

LOCK TABLES `hjs_outbox_events` WRITE;
/*!40000 ALTER TABLE `hjs_outbox_events` DISABLE KEYS */;
INSERT INTO `hjs_outbox_events` VALUES (1,'hospital.patient.registered','1','{\"eventId\":\"0e7c5850-6853-46e0-899d-8b122c7fa520\",\"type\":\"PatientRegistered\",\"occurredAt\":\"2026-11-11T13:37:22.229Z\",\"correlationId\":\"2a9abc09994c48ca\",\"payload\":{\"patientId\":1,\"userId\":null,\"firstName\":\"A\",\"lastName\":\"B\",\"email\":\"n@b.com\",\"phone\":\"+919999999981\"}}','2a9abc09994c48ca','2026-11-11 13:37:22.231','2026-11-11 13:37:22.794',1),(2,'hospital.patient.registered','2','{\"eventId\":\"c3da28f4-4466-4286-acc2-57222075f2d6\",\"type\":\"PatientRegistered\",\"occurredAt\":\"2026-11-11T13:42:52.599Z\",\"correlationId\":\"f0b7df6eb0c44021\",\"payload\":{\"patientId\":2,\"userId\":8,\"firstName\":\"Asha\",\"lastName\":\"Rao\",\"email\":\"asha.a6345ee3@mail.local\",\"phone\":\"+919888450019\"}}','f0b7df6eb0c44021','2026-11-11 13:42:52.600','2026-11-11 13:42:52.995',1),(3,'hospital.patient.registered','3','{\"eventId\":\"1070c5cd-fa74-4245-a44c-69ffb8ced034\",\"type\":\"PatientRegistered\",\"occurredAt\":\"2026-11-11T13:45:46.912Z\",\"correlationId\":\"feccbbed8e1d4fbe\",\"payload\":{\"patientId\":3,\"userId\":11,\"firstName\":\"Asha\",\"lastName\":\"Rao\",\"email\":\"asha.5c71ae27@mail.local\",\"phone\":\"+919850954023\"}}','feccbbed8e1d4fbe','2026-11-11 13:45:46.913','2026-11-11 13:45:47.929',1),(4,'hospital.patient.registered','4','{\"eventId\":\"f49f7aa6-098b-4452-aaf8-828118ac34c3\",\"type\":\"PatientRegistered\",\"occurredAt\":\"2026-11-11T13:50:43.172Z\",\"correlationId\":\"e624ea68214c45fd\",\"payload\":{\"patientId\":4,\"userId\":14,\"firstName\":\"Asha\",\"lastName\":\"Rao\",\"email\":\"asha.42c18785@mail.local\",\"phone\":\"+919819979397\"}}','e624ea68214c45fd','2026-11-11 13:50:43.174','2026-11-11 13:50:44.150',1),(5,'hospital.patient.registered','5','{\"eventId\":\"e6a96a68-ebcf-4e36-b916-ed2b7c625008\",\"type\":\"PatientRegistered\",\"occurredAt\":\"2026-11-12T05:50:16.831Z\",\"correlationId\":\"adf84fdc081a4815\",\"payload\":{\"patientId\":5,\"userId\":17,\"firstName\":\"Asha\",\"lastName\":\"Rao\",\"email\":\"asha.61abfe44@mail.local\",\"phone\":\"+919838661700\"}}','adf84fdc081a4815','2026-11-12 05:50:16.832','2026-11-12 05:50:17.090',1),(6,'hospital.patient.registered','6','{\"eventId\":\"85b91df4-33bd-4820-99ad-e5accf06e724\",\"type\":\"PatientRegistered\",\"occurredAt\":\"2026-11-12T10:21:01.901Z\",\"correlationId\":\"0700fa1f-044f-4bec-bc49-09dce5475e52\",\"payload\":{\"patientId\":6,\"userId\":19,\"firstName\":\"Meera\",\"lastName\":\"Nair\",\"email\":\"rpatdedqey@mail.local\",\"phone\":\"+919978861553\"}}','0700fa1f-044f-4bec-bc49-09dce5475e52','2026-11-12 10:21:01.902','2026-11-12 10:21:01.966',1),(7,'hospital.patient.registered','7','{\"eventId\":\"33888259-5a7c-4060-9ba6-709a33a66823\",\"type\":\"PatientRegistered\",\"occurredAt\":\"2026-11-12T10:22:10.152Z\",\"correlationId\":\"6406ac5b-d9c6-4fc5-bbfe-a3fd75f05b3d\",\"payload\":{\"patientId\":7,\"userId\":20,\"firstName\":\"Meera\",\"lastName\":\"Nair\",\"email\":\"rpatdef6pp@mail.local\",\"phone\":\"+919978929823\"}}','6406ac5b-d9c6-4fc5-bbfe-a3fd75f05b3d','2026-11-12 10:22:10.153','2026-11-12 10:22:10.966',1),(8,'hospital.patient.registered','8','{\"eventId\":\"9a829e20-55c7-4bc8-b2bd-11cca1c197e8\",\"type\":\"PatientRegistered\",\"occurredAt\":\"2026-11-12T10:26:04.738Z\",\"correlationId\":\"45ffa829-2fe4-42b0-b8ef-3f9c4753a994\",\"payload\":{\"patientId\":8,\"userId\":22,\"firstName\":\"Meera\",\"lastName\":\"Nairdekiev\",\"email\":\"rpatdek84v@mail.local\",\"phone\":\"+919979164399\"}}','45ffa829-2fe4-42b0-b8ef-3f9c4753a994','2026-11-12 10:26:04.739','2026-11-12 10:26:04.980',1),(9,'hospital.patient.registered','9','{\"eventId\":\"c9363baa-3345-4ed9-92cc-958eafb9ec1e\",\"type\":\"PatientRegistered\",\"occurredAt\":\"2026-11-12T10:27:56.290Z\",\"correlationId\":\"7d7fdd73-5d69-42cd-971e-7443949eb639\",\"payload\":{\"patientId\":9,\"userId\":24,\"firstName\":\"Meera\",\"lastName\":\"Nairdemmgo\",\"email\":\"rpatdemm6o@mail.local\",\"phone\":\"+919979275962\"}}','7d7fdd73-5d69-42cd-971e-7443949eb639','2026-11-12 10:27:56.291','2026-11-12 10:27:56.990',1),(10,'hospital.patient.registered','10','{\"eventId\":\"8de65e6a-f0b2-4847-9620-0043eae9bd8e\",\"type\":\"PatientRegistered\",\"occurredAt\":\"2026-11-12T10:47:44.143Z\",\"correlationId\":\"47a33524-1ebf-45b3-94d8-b8ddb21ddb3b\",\"payload\":{\"patientId\":10,\"userId\":26,\"firstName\":\"Meera\",\"lastName\":\"Nairdfccpr\",\"email\":\"rpatdfc2pr@mail.local\",\"phone\":\"+919980463816\"}}','47a33524-1ebf-45b3-94d8-b8ddb21ddb3b','2026-11-12 10:47:44.144','2026-11-12 10:47:44.541',1),(11,'hospital.patient.registered','11','{\"eventId\":\"eea17036-14a6-4167-8f6a-ff49fa626ead\",\"type\":\"PatientRegistered\",\"occurredAt\":\"2026-11-12T10:50:08.771Z\",\"correlationId\":\"6fe0ec12-005b-4f2f-8523-3aa6bcc32a45\",\"payload\":{\"patientId\":11,\"userId\":28,\"firstName\":\"Meera\",\"lastName\":\"Nairdffgcz\",\"email\":\"rpatdff6cz@mail.local\",\"phone\":\"+919980608442\"}}','6fe0ec12-005b-4f2f-8523-3aa6bcc32a45','2026-11-12 10:50:08.772','2026-11-12 10:50:09.543',1),(12,'hospital.patient.registered','12','{\"eventId\":\"962493ff-f128-4734-98e9-48b7a2cec117\",\"type\":\"PatientRegistered\",\"occurredAt\":\"2026-11-12T11:19:31.451Z\",\"correlationId\":\"d7d061cc-05f3-4faf-ba2d-330fbc223985\",\"payload\":{\"patientId\":12,\"userId\":30,\"firstName\":\"Abhi\",\"lastName\":\"Gggg\",\"email\":\"abhig@gmil.com\",\"phone\":\"8894434844\"}}','d7d061cc-05f3-4faf-ba2d-330fbc223985','2026-11-12 11:19:31.452','2026-11-12 11:19:31.523',1),(13,'hospital.patient.registered','13','{\"eventId\":\"88036c21-883b-49b4-9412-82b31bcaceef\",\"type\":\"PatientRegistered\",\"occurredAt\":\"2026-11-12T14:41:26.244Z\",\"correlationId\":\"8c30e6f4-bce6-416f-b8b2-76cb4d18d7d9\",\"payload\":{\"patientId\":13,\"userId\":31,\"firstName\":\"Nila\",\"lastName\":\"Patel\",\"email\":\"ngpat4482684@example.com\",\"phone\":\"+919876500011\"}}','8c30e6f4-bce6-416f-b8b2-76cb4d18d7d9','2026-11-12 14:41:26.245','2026-11-12 14:41:26.717',1),(14,'hospital.patient.registered','14','{\"eventId\":\"6445d0df-04bc-4c18-9ba3-db9804288acb\",\"type\":\"PatientRegistered\",\"occurredAt\":\"2026-11-13T06:12:28.035Z\",\"correlationId\":\"5368dcd22c784a64\",\"payload\":{\"patientId\":14,\"userId\":39,\"firstName\":\"Test\",\"lastName\":\"Patientxjzk4\",\"email\":\"pat_xjzk4@example.com\",\"phone\":\"+919886240958\"}}','5368dcd22c784a64','2026-11-13 06:12:28.040','2026-11-13 06:12:28.163',1),(15,'hospital.patient.registered','15','{\"eventId\":\"487d520c-f866-4872-bdbd-23233007cbe9\",\"type\":\"PatientRegistered\",\"occurredAt\":\"2026-11-13T06:13:57.691Z\",\"correlationId\":\"857eb66c9ccd4e88\",\"payload\":{\"patientId\":15,\"userId\":40,\"firstName\":\"Test\",\"lastName\":\"Patientloj3g\",\"email\":\"pat_loj3g@example.com\",\"phone\":\"+919845805762\"}}','857eb66c9ccd4e88','2026-11-13 06:13:57.693','2026-11-13 06:13:58.128',1),(16,'hospital.patient.registered','16','{\"eventId\":\"18542332-3318-4ad7-93d4-5bdbb0d62aeb\",\"type\":\"PatientRegistered\",\"occurredAt\":\"2026-11-13T06:15:05.879Z\",\"correlationId\":\"1ee8c6320e8d4408\",\"payload\":{\"patientId\":16,\"userId\":41,\"firstName\":\"Test\",\"lastName\":\"Patientr4nnd\",\"email\":\"pat_r4nnd@example.com\",\"phone\":\"+919838674090\"}}','1ee8c6320e8d4408','2026-11-13 06:15:05.880','2026-11-13 06:15:06.133',1),(17,'hospital.patient.registered','17','{\"eventId\":\"c113ae43-a218-437b-8a4f-cde95e03d1ba\",\"type\":\"PatientRegistered\",\"occurredAt\":\"2026-11-13T06:16:47.648Z\",\"correlationId\":\"c6ef81170b4643aa\",\"payload\":{\"patientId\":17,\"userId\":42,\"firstName\":\"Test\",\"lastName\":\"Patientytgbw\",\"email\":\"pat_ytgbw@example.com\",\"phone\":\"+919894810626\"}}','c6ef81170b4643aa','2026-11-13 06:16:47.651','2026-11-13 06:16:48.187',1),(18,'hospital.patient.registered','18','{\"eventId\":\"ac61a48a-60e8-4009-92a8-eb7a2ff4dc62\",\"type\":\"PatientRegistered\",\"occurredAt\":\"2026-11-13T06:18:10.023Z\",\"correlationId\":\"8505e1c761744bce\",\"payload\":{\"patientId\":18,\"userId\":43,\"firstName\":\"E2E\",\"lastName\":\"Patient31177\",\"email\":\"e2e_pat_31177@example.com\",\"phone\":\"+919710876300\"}}','8505e1c761744bce','2026-11-13 06:18:10.024','2026-11-13 06:18:10.279',1),(19,'hospital.patient.registered','19','{\"eventId\":\"95f015e1-3745-43cb-9bd7-7a0ac653a0c0\",\"type\":\"PatientRegistered\",\"occurredAt\":\"2026-11-13T06:23:50.844Z\",\"correlationId\":\"2c193fa2878648ad\",\"payload\":{\"patientId\":19,\"userId\":44,\"firstName\":\"Test\",\"lastName\":\"Patient0sef5\",\"email\":\"pat_0sef5@example.com\",\"phone\":\"+919837557836\"}}','2c193fa2878648ad','2026-11-13 06:23:50.848','2026-11-13 06:23:51.367',1),(20,'hospital.patient.registered','20','{\"eventId\":\"72888572-ad85-482f-ba4f-146c5ce9df66\",\"type\":\"PatientRegistered\",\"occurredAt\":\"2026-11-13T06:26:04.821Z\",\"correlationId\":\"ae8aa2931f93419b\",\"payload\":{\"patientId\":20,\"userId\":45,\"firstName\":\"Test\",\"lastName\":\"Patientz3tlw\",\"email\":\"pat_z3tlw@example.com\",\"phone\":\"+919839278137\"}}','ae8aa2931f93419b','2026-11-13 06:26:04.822','2026-11-13 06:26:05.381',1);
/*!40000 ALTER TABLE `hjs_outbox_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hjs_patients`
--

DROP TABLE IF EXISTS `hjs_patients`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hjs_patients` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int DEFAULT NULL,
  `firstName` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lastName` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `dateOfBirth` date NOT NULL,
  `gender` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `identityNumber` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `bloodGroup` varchar(5) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `emergencyContactName` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `emergencyContactPhone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `knownAllergies` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_patient_email` (`email`),
  UNIQUE KEY `uk_patient_phone` (`phone`),
  UNIQUE KEY `uk_patient_user` (`userId`),
  UNIQUE KEY `uk_patient_identity` (`identityNumber`),
  KEY `idx_patient_name` (`lastName`,`firstName`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_patients`
--

LOCK TABLES `hjs_patients` WRITE;
/*!40000 ALTER TABLE `hjs_patients` DISABLE KEYS */;
INSERT INTO `hjs_patients` VALUES (1,NULL,'A','B','1990-01-01','MALE','n@b.com','+919999999981',NULL,NULL,NULL,NULL,NULL,NULL,'ACTIVE','2026-11-11 13:37:22.229','2026-11-11 13:37:22.229'),(2,8,'Asha','Rao','1990-05-17','FEMALE','asha.a6345ee3@mail.local','+919888450019','ID-a6345ee3','O+','12 Lake Road',NULL,NULL,NULL,'ACTIVE','2026-11-11 13:42:52.598','2026-11-11 13:42:52.742'),(3,11,'Asha','Rao','1990-05-17','FEMALE','asha.5c71ae27@mail.local','+919850954023','ID-5c71ae27','O+','12 Lake Road',NULL,NULL,NULL,'ACTIVE','2026-11-11 13:45:46.911','2026-11-11 13:45:47.056'),(4,14,'Asha','Rao','1990-05-17','FEMALE','asha.42c18785@mail.local','+919819979397','ID-42c18785','O+','12 Lake Road',NULL,NULL,NULL,'ACTIVE','2026-11-11 13:50:43.172','2026-11-11 13:50:43.319'),(5,17,'Asha','Rao','1990-05-17','FEMALE','asha.61abfe44@mail.local','+919838661700','ID-61abfe44','O+','12 Lake Road',NULL,NULL,NULL,'ACTIVE','2026-11-12 05:50:16.830','2026-11-12 05:50:17.004'),(6,19,'Meera','Nair','1991-03-14','FEMALE','rpatdedqey@mail.local','+919978861553',NULL,NULL,NULL,'Anil Nair','+919800000001','Penicillin','ACTIVE','2026-11-12 10:21:01.901','2026-11-12 10:21:01.901'),(7,20,'Meera','Nair','1991-03-14','FEMALE','rpatdef6pp@mail.local','+919978929823',NULL,NULL,NULL,'Anil Nair','+919800000001','Penicillin','ACTIVE','2026-11-12 10:22:10.151','2026-11-12 10:22:10.151'),(8,22,'Meera','Nairdekiev','1991-03-14','FEMALE','rpatdek84v@mail.local','+919979164399',NULL,NULL,NULL,'Anil Nair','+919800000001','Penicillin','ACTIVE','2026-11-12 10:26:04.737','2026-11-12 10:26:04.737'),(9,24,'Meera','Nairdemmgo','1991-03-14','FEMALE','rpatdemm6o@mail.local','+919979275962',NULL,NULL,'14 Marine Drive mwdf7544','Anil Nair','+919800000001','Penicillin','ACTIVE','2026-11-12 10:27:56.290','2026-11-12 10:43:52.831'),(10,26,'Meera','Nairdfccpr','1991-03-14','FEMALE','rpatdfc2pr@mail.local','+919980463816',NULL,NULL,NULL,'Anil Nair','+919800000001','Penicillin','ACTIVE','2026-11-12 10:47:44.143','2026-11-12 10:47:44.143'),(11,28,'Meera','Nairdffgcz','1991-03-14','FEMALE','rpatdff6cz@mail.local','+919980608442',NULL,NULL,NULL,'Anil Nair','+919800000001','Penicillin','ACTIVE','2026-11-12 10:50:08.770','2026-11-12 10:50:08.770'),(12,30,'Abhi','Gggg','1990-10-10','MALE','abhig@gmil.com','8894434844',NULL,NULL,NULL,NULL,NULL,NULL,'ACTIVE','2026-11-12 11:19:31.450','2026-11-12 11:19:31.450'),(13,31,'Nila','Patel','1990-05-15','FEMALE','ngpat4482684@example.com','+919876500011',NULL,NULL,'12 Test Street',NULL,NULL,NULL,'ACTIVE','2026-11-12 14:41:26.244','2026-11-12 14:52:46.892'),(14,39,'Test','Patientxjzk4','1990-05-15','FEMALE','pat_xjzk4@example.com','+919886240958',NULL,NULL,NULL,NULL,NULL,NULL,'ACTIVE','2026-11-13 06:12:28.030','2026-11-13 06:12:28.030'),(15,40,'Test','Patientloj3g','1990-05-15','FEMALE','pat_loj3g@example.com','+919845805762',NULL,NULL,'12 Test Street',NULL,NULL,NULL,'ACTIVE','2026-11-13 06:13:57.688','2026-11-13 06:14:00.066'),(16,41,'Test','Patientr4nnd','1990-05-15','FEMALE','pat_r4nnd@example.com','+919838674090',NULL,NULL,'12 Test Street',NULL,NULL,NULL,'ACTIVE','2026-11-13 06:15:05.876','2026-11-13 06:15:07.331'),(17,42,'Test','Patientytgbw','1990-05-15','FEMALE','pat_ytgbw@example.com','+919894810626',NULL,NULL,'12 Test Street',NULL,NULL,NULL,'ACTIVE','2026-11-13 06:16:47.640','2026-11-13 06:16:50.588'),(18,43,'E2E','Patient31177','1991-02-03','MALE','e2e_pat_31177@example.com','+919710876300',NULL,NULL,NULL,NULL,NULL,NULL,'ACTIVE','2026-11-13 06:18:10.022','2026-11-13 06:18:10.022'),(19,44,'Test','Patient0sef5','1990-05-15','FEMALE','pat_0sef5@example.com','+919837557836',NULL,NULL,'12 Test Street',NULL,NULL,NULL,'ACTIVE','2026-11-13 06:23:50.834','2026-11-13 06:23:56.244'),(20,45,'Test','Patientz3tlw','1990-05-15','FEMALE','pat_z3tlw@example.com','+919839278137',NULL,NULL,'12 Test Street',NULL,NULL,NULL,'ACTIVE','2026-11-13 06:26:04.818','2026-11-13 06:26:05.985');
/*!40000 ALTER TABLE `hjs_patients` ENABLE KEYS */;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_processed_events`
--

LOCK TABLES `hjs_processed_events` WRITE;
/*!40000 ALTER TABLE `hjs_processed_events` DISABLE KEYS */;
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
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outbox_events`
--

LOCK TABLES `outbox_events` WRITE;
/*!40000 ALTER TABLE `outbox_events` DISABLE KEYS */;
INSERT INTO `outbox_events` VALUES (1,1,'2026-11-11 12:11:08.293369','1','{\"eventId\":\"47163ef5-9259-426e-96e0-030393515f80\",\"occurredAt\":\"2026-11-11T12:11:08.292563632Z\",\"patientId\":1,\"userId\":7,\"firstName\":\"Asha\",\"lastName\":\"Rao\",\"email\":\"asha.9768dbe4@mail.local\",\"phone\":\"+919840231652\"}','2026-11-11 12:11:08.514266','hospital.patient.registered'),(2,1,'2026-11-11 12:11:19.765154','2','{\"eventId\":\"ddccb953-5bf7-4999-b9c4-712456706bf7\",\"occurredAt\":\"2026-11-11T12:11:19.765106531Z\",\"patientId\":2,\"userId\":10,\"firstName\":\"Asha\",\"lastName\":\"Rao\",\"email\":\"asha.cc3494b7@mail.local\",\"phone\":\"+919825998007\"}','2026-11-11 12:11:19.773333','hospital.patient.registered'),(3,1,'2026-11-11 12:27:10.741259','3','{\"eventId\":\"86eaa3e3-deae-4f1d-a03b-2995c89ce66d\",\"occurredAt\":\"2026-11-11T12:27:10.740544883Z\",\"patientId\":3,\"userId\":13,\"firstName\":\"Asha\",\"lastName\":\"Rao\",\"email\":\"asha.f1da9481@mail.local\",\"phone\":\"+919857633921\"}','2026-11-11 12:27:10.906835','hospital.patient.registered');
/*!40000 ALTER TABLE `outbox_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `patients`
--

DROP TABLE IF EXISTS `patients`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `patients` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `address` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `blood_group` varchar(5) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `date_of_birth` date NOT NULL,
  `email` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `emergency_contact_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `emergency_contact_phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `first_name` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `gender` enum('FEMALE','MALE','OTHER') COLLATE utf8mb4_unicode_ci NOT NULL,
  `identity_number` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `known_allergies` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `last_name` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('ACTIVE','INACTIVE') COLLATE utf8mb4_unicode_ci NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  `user_id` bigint DEFAULT NULL,
  `version` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_patient_email` (`email`),
  UNIQUE KEY `uk_patient_phone` (`phone`),
  UNIQUE KEY `uk_patient_user` (`user_id`),
  UNIQUE KEY `uk_patient_identity` (`identity_number`),
  KEY `idx_patient_name` (`last_name`,`first_name`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `patients`
--

LOCK TABLES `patients` WRITE;
/*!40000 ALTER TABLE `patients` DISABLE KEYS */;
INSERT INTO `patients` VALUES (1,'12 Lake Road','O+','2026-11-11 12:11:08.256912','1990-05-17','asha.9768dbe4@mail.local',NULL,NULL,'Asha','FEMALE','ID-9768dbe4',NULL,'Rao','+919840231652','ACTIVE','2026-11-11 12:11:08.654626',7,1),(2,'12 Lake Road','O+','2026-11-11 12:11:19.762971','1990-05-17','asha.cc3494b7@mail.local',NULL,NULL,'Asha','FEMALE','ID-cc3494b7',NULL,'Rao','+919825998007','ACTIVE','2026-11-11 12:11:19.969150',10,1),(3,'12 Lake Road','O+','2026-11-11 12:27:10.694311','1990-05-17','asha.f1da9481@mail.local',NULL,NULL,'Asha','FEMALE','ID-f1da9481',NULL,'Rao','+919857633921','ACTIVE','2026-11-11 12:27:11.263803',13,1);
/*!40000 ALTER TABLE `patients` ENABLE KEYS */;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `processed_events`
--

LOCK TABLES `processed_events` WRITE;
/*!40000 ALTER TABLE `processed_events` DISABLE KEYS */;
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'PatientDB'
--

--
-- Dumping routines for database 'PatientDB'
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
