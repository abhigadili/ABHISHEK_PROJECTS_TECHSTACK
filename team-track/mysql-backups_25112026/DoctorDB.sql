-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: DoctorDB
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
-- Current Database: `DoctorDB`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `DoctorDB` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `DoctorDB`;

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
INSERT INTO `__hdn_migrations_history` VALUES ('20261111124824_InitialCreate','8.0.10');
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
INSERT INTO `_prisma_migrations` VALUES ('e5283ad2-36c5-442c-93b8-d6f5c22c7021','af72adf4f0087f993560dec5c2a3f8f77089962aca6c7c26c9ea89960221a573','2026-11-11 13:33:47.415','20261111000000_init','',NULL,'2026-11-11 13:33:47.415',0);
/*!40000 ALTER TABLE `_prisma_migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `doctor_schedules`
--

DROP TABLE IF EXISTS `doctor_schedules`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `doctor_schedules` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `break_end` time(6) DEFAULT NULL,
  `break_start` time(6) DEFAULT NULL,
  `day_of_week` enum('FRIDAY','MONDAY','SATURDAY','SUNDAY','THURSDAY','TUESDAY','WEDNESDAY') COLLATE utf8mb4_unicode_ci NOT NULL,
  `end_time` time(6) NOT NULL,
  `slot_minutes` int NOT NULL,
  `start_time` time(6) NOT NULL,
  `doctor_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_schedule_doctor_day` (`doctor_id`,`day_of_week`),
  CONSTRAINT `fk_schedule_doctor` FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `doctor_schedules`
--

LOCK TABLES `doctor_schedules` WRITE;
/*!40000 ALTER TABLE `doctor_schedules` DISABLE KEYS */;
INSERT INTO `doctor_schedules` VALUES (1,'06:00:00.000000','05:30:00.000000','MONDAY','07:30:00.000000',30,'03:30:00.000000',1),(2,'06:00:00.000000','05:30:00.000000','TUESDAY','07:30:00.000000',30,'03:30:00.000000',1),(3,'06:00:00.000000','05:30:00.000000','WEDNESDAY','07:30:00.000000',30,'03:30:00.000000',1),(4,'06:00:00.000000','05:30:00.000000','MONDAY','07:30:00.000000',30,'03:30:00.000000',2),(5,'06:00:00.000000','05:30:00.000000','TUESDAY','07:30:00.000000',30,'03:30:00.000000',2),(6,'06:00:00.000000','05:30:00.000000','WEDNESDAY','07:30:00.000000',30,'03:30:00.000000',2),(7,'06:00:00.000000','05:30:00.000000','MONDAY','07:30:00.000000',30,'03:30:00.000000',3),(8,'06:00:00.000000','05:30:00.000000','TUESDAY','07:30:00.000000',30,'03:30:00.000000',3),(9,'06:00:00.000000','05:30:00.000000','WEDNESDAY','07:30:00.000000',30,'03:30:00.000000',3);
/*!40000 ALTER TABLE `doctor_schedules` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `doctor_unavailability`
--

DROP TABLE IF EXISTS `doctor_unavailability`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `doctor_unavailability` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `reason` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `unavailable_date` date NOT NULL,
  `doctor_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_unavailable_doctor_date` (`doctor_id`,`unavailable_date`),
  CONSTRAINT `fk_unavailable_doctor` FOREIGN KEY (`doctor_id`) REFERENCES `doctors` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `doctor_unavailability`
--

LOCK TABLES `doctor_unavailability` WRITE;
/*!40000 ALTER TABLE `doctor_unavailability` DISABLE KEYS */;
/*!40000 ALTER TABLE `doctor_unavailability` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `doctors`
--

DROP TABLE IF EXISTS `doctors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `doctors` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `active` bit(1) NOT NULL,
  `consultation_fee` decimal(10,2) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `department_id` bigint DEFAULT NULL,
  `email` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `experience_years` int DEFAULT NULL,
  `first_name` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `hospital_id` bigint NOT NULL,
  `last_name` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `license_number` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `qualification` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `specialization` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_doctor_license` (`license_number`),
  UNIQUE KEY `uk_doctor_email` (`email`),
  UNIQUE KEY `uk_doctor_user` (`user_id`),
  KEY `idx_doctor_specialization` (`specialization`,`active`),
  KEY `idx_doctor_hospital` (`hospital_id`,`department_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `doctors`
--

LOCK TABLES `doctors` WRITE;
/*!40000 ALTER TABLE `doctors` DISABLE KEYS */;
INSERT INTO `doctors` VALUES (1,0x01,800.00,'2026-11-11 12:11:07.361562',1,'ravi.9768dbe4@hospital.local',12,'Ravi',1,'Kumar','LIC-9768dbe4','+919900112233','MD','Cardiology',2),(2,0x01,800.00,'2026-11-11 12:11:19.499255',1,'ravi.cc3494b7@hospital.local',12,'Ravi',1,'Kumar','LIC-cc3494b7','+919900112233','MD','Cardiology',9),(3,0x01,800.00,'2026-11-11 12:27:09.515082',1,'ravi.f1da9481@hospital.local',12,'Ravi',1,'Kumar','LIC-f1da9481','+919900112233','MD','Cardiology',12);
/*!40000 ALTER TABLE `doctors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hdn_doctor_schedules`
--

DROP TABLE IF EXISTS `hdn_doctor_schedules`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hdn_doctor_schedules` (
  `Id` bigint NOT NULL AUTO_INCREMENT,
  `DoctorId` bigint NOT NULL,
  `DayOfWeek` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `StartTime` time(6) NOT NULL,
  `EndTime` time(6) NOT NULL,
  `SlotMinutes` int NOT NULL,
  `BreakStart` time(6) DEFAULT NULL,
  `BreakEnd` time(6) DEFAULT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `uk_schedule_doctor_day` (`DoctorId`,`DayOfWeek`),
  CONSTRAINT `fk_hdn_schedule_doctor` FOREIGN KEY (`DoctorId`) REFERENCES `hdn_doctors` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hdn_doctor_schedules`
--

LOCK TABLES `hdn_doctor_schedules` WRITE;
/*!40000 ALTER TABLE `hdn_doctor_schedules` DISABLE KEYS */;
INSERT INTO `hdn_doctor_schedules` VALUES (1,2,'Monday','09:00:00.000000','13:00:00.000000',30,'11:00:00.000000','11:30:00.000000'),(2,2,'Tuesday','09:00:00.000000','13:00:00.000000',30,'11:00:00.000000','11:30:00.000000'),(3,2,'Wednesday','09:00:00.000000','13:00:00.000000',30,'11:00:00.000000','11:30:00.000000'),(4,3,'Monday','09:00:00.000000','13:00:00.000000',30,'11:00:00.000000','11:30:00.000000'),(5,3,'Tuesday','09:00:00.000000','13:00:00.000000',30,'11:00:00.000000','11:30:00.000000'),(6,3,'Wednesday','09:00:00.000000','13:00:00.000000',30,'11:00:00.000000','11:30:00.000000'),(7,4,'Monday','09:00:00.000000','13:00:00.000000',30,'11:00:00.000000','11:30:00.000000'),(8,4,'Tuesday','09:00:00.000000','13:00:00.000000',30,'11:00:00.000000','11:30:00.000000'),(9,4,'Wednesday','09:00:00.000000','13:00:00.000000',30,'11:00:00.000000','11:30:00.000000');
/*!40000 ALTER TABLE `hdn_doctor_schedules` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hdn_doctor_unavailability`
--

DROP TABLE IF EXISTS `hdn_doctor_unavailability`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hdn_doctor_unavailability` (
  `Id` bigint NOT NULL AUTO_INCREMENT,
  `DoctorId` bigint NOT NULL,
  `UnavailableDate` date NOT NULL,
  `Reason` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `uk_unavailable_doctor_date` (`DoctorId`,`UnavailableDate`),
  CONSTRAINT `fk_hdn_unavailable_doctor` FOREIGN KEY (`DoctorId`) REFERENCES `hdn_doctors` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hdn_doctor_unavailability`
--

LOCK TABLES `hdn_doctor_unavailability` WRITE;
/*!40000 ALTER TABLE `hdn_doctor_unavailability` DISABLE KEYS */;
/*!40000 ALTER TABLE `hdn_doctor_unavailability` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hdn_doctors`
--

DROP TABLE IF EXISTS `hdn_doctors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hdn_doctors` (
  `Id` bigint NOT NULL AUTO_INCREMENT,
  `UserId` bigint DEFAULT NULL,
  `FirstName` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `LastName` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Email` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `LicenseNumber` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Specialization` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Qualification` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `ExperienceYears` int DEFAULT NULL,
  `ConsultationFee` decimal(10,2) NOT NULL,
  `HospitalId` bigint NOT NULL,
  `DepartmentId` bigint DEFAULT NULL,
  `Active` tinyint(1) NOT NULL,
  `CreatedAt` datetime(6) NOT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `uk_doctor_email` (`Email`),
  UNIQUE KEY `uk_doctor_license` (`LicenseNumber`),
  UNIQUE KEY `uk_doctor_user` (`UserId`),
  KEY `idx_doctor_hospital` (`HospitalId`,`DepartmentId`),
  KEY `idx_doctor_specialization` (`Specialization`,`Active`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hdn_doctors`
--

LOCK TABLES `hdn_doctors` WRITE;
/*!40000 ALTER TABLE `hdn_doctors` DISABLE KEYS */;
INSERT INTO `hdn_doctors` VALUES (1,7,'Ravi','Kumar','ravi.0b52c6f5@hospital.local','+919900112233','LIC-0b52c6f5','Cardiology','MD',12,800.00,1,1,1,'2026-11-11 13:01:17.218939'),(2,10,'Ravi','Kumar','ravi.812c54eb@hospital.local','+919900112233','LIC-812c54eb','Cardiology','MD',12,800.00,1,1,1,'2026-11-11 13:01:56.726207'),(3,13,'Ravi','Kumar','ravi.02e7ce89@hospital.local','+919900112233','LIC-02e7ce89','Cardiology','MD',12,800.00,1,1,1,'2026-11-11 13:03:17.855439'),(4,16,'Ravi','Kumar','ravi.bf2a6c46@hospital.local','+919900112233','LIC-bf2a6c46','Cardiology','MD',12,800.00,1,1,1,'2026-11-11 13:10:12.171994');
/*!40000 ALTER TABLE `hdn_doctors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hjs_doctor_schedules`
--

DROP TABLE IF EXISTS `hjs_doctor_schedules`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hjs_doctor_schedules` (
  `id` int NOT NULL AUTO_INCREMENT,
  `doctorId` int NOT NULL,
  `dayOfWeek` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `startTime` varchar(5) COLLATE utf8mb4_unicode_ci NOT NULL,
  `endTime` varchar(5) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slotMinutes` int NOT NULL,
  `breakStart` varchar(5) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `breakEnd` varchar(5) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_schedule_doctor_day` (`doctorId`,`dayOfWeek`),
  CONSTRAINT `hjs_doctor_schedules_doctorId_fkey` FOREIGN KEY (`doctorId`) REFERENCES `hjs_doctors` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=35 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_doctor_schedules`
--

LOCK TABLES `hjs_doctor_schedules` WRITE;
/*!40000 ALTER TABLE `hjs_doctor_schedules` DISABLE KEYS */;
INSERT INTO `hjs_doctor_schedules` VALUES (1,1,'MONDAY','09:00','13:00',30,'11:00','11:30'),(2,1,'TUESDAY','09:00','13:00',30,'11:00','11:30'),(3,1,'WEDNESDAY','09:00','13:00',30,'11:00','11:30'),(4,2,'MONDAY','09:00','13:00',30,'11:00','11:30'),(5,2,'TUESDAY','09:00','13:00',30,'11:00','11:30'),(6,2,'WEDNESDAY','09:00','13:00',30,'11:00','11:30'),(7,3,'MONDAY','09:00','13:00',30,'11:00','11:30'),(8,3,'TUESDAY','09:00','13:00',30,'11:00','11:30'),(9,3,'WEDNESDAY','09:00','13:00',30,'11:00','11:30'),(10,4,'MONDAY','09:00','13:00',30,'11:00','11:30'),(11,4,'TUESDAY','09:00','13:00',30,'11:00','11:30'),(12,4,'WEDNESDAY','09:00','13:00',30,'11:00','11:30'),(14,5,'MONDAY','09:00','13:00',30,NULL,NULL),(15,5,'TUESDAY','09:00','13:00',30,NULL,NULL),(16,5,'WEDNESDAY','09:00','13:00',30,NULL,NULL),(18,6,'MONDAY','09:00','13:00',30,NULL,NULL),(19,6,'TUESDAY','09:00','13:00',30,NULL,NULL),(20,6,'WEDNESDAY','09:00','13:00',30,NULL,NULL),(22,7,'MONDAY','09:00','13:00',30,NULL,NULL),(23,7,'TUESDAY','09:00','13:00',30,NULL,NULL),(24,7,'WEDNESDAY','09:00','13:00',30,NULL,NULL),(26,8,'MONDAY','09:00','13:00',30,NULL,NULL),(27,8,'TUESDAY','09:00','13:00',30,NULL,NULL),(28,8,'WEDNESDAY','09:00','13:00',30,NULL,NULL),(30,9,'MONDAY','09:00','13:00',30,NULL,NULL),(31,9,'TUESDAY','09:00','13:00',30,NULL,NULL),(32,9,'WEDNESDAY','09:00','13:00',30,NULL,NULL),(33,11,'MONDAY','09:00','13:00',30,NULL,NULL),(34,12,'MONDAY','09:00','13:00',30,NULL,NULL);
/*!40000 ALTER TABLE `hjs_doctor_schedules` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hjs_doctor_unavailability`
--

DROP TABLE IF EXISTS `hjs_doctor_unavailability`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hjs_doctor_unavailability` (
  `id` int NOT NULL AUTO_INCREMENT,
  `doctorId` int NOT NULL,
  `unavailableDate` date NOT NULL,
  `reason` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_unavailable_doctor_date` (`doctorId`,`unavailableDate`),
  CONSTRAINT `hjs_doctor_unavailability_doctorId_fkey` FOREIGN KEY (`doctorId`) REFERENCES `hjs_doctors` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_doctor_unavailability`
--

LOCK TABLES `hjs_doctor_unavailability` WRITE;
/*!40000 ALTER TABLE `hjs_doctor_unavailability` DISABLE KEYS */;
/*!40000 ALTER TABLE `hjs_doctor_unavailability` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `hjs_doctors`
--

DROP TABLE IF EXISTS `hjs_doctors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `hjs_doctors` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int DEFAULT NULL,
  `firstName` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `lastName` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `licenseNumber` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `specialization` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `qualification` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `experienceYears` int DEFAULT NULL,
  `consultationFee` decimal(10,2) NOT NULL,
  `hospitalId` int NOT NULL,
  `departmentId` int DEFAULT NULL,
  `active` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_doctor_email` (`email`),
  UNIQUE KEY `uk_doctor_license` (`licenseNumber`),
  UNIQUE KEY `uk_doctor_user` (`userId`),
  KEY `idx_doctor_specialization` (`specialization`,`active`),
  KEY `idx_doctor_hospital` (`hospitalId`,`departmentId`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `hjs_doctors`
--

LOCK TABLES `hjs_doctors` WRITE;
/*!40000 ALTER TABLE `hjs_doctors` DISABLE KEYS */;
INSERT INTO `hjs_doctors` VALUES (1,7,'Ravi','Kumar','ravi.a6345ee3@hospital.local','+919900112233','LIC-a6345ee3','Cardiology','MD',12,800.00,1,1,1,'2026-11-11 13:42:52.399'),(2,10,'Ravi','Kumar','ravi.5c71ae27@hospital.local','+919900112233','LIC-5c71ae27','Cardiology','MD',12,800.00,1,1,1,'2026-11-11 13:45:46.718'),(3,13,'Ravi','Kumar','ravi.42c18785@hospital.local','+919900112233','LIC-42c18785','Cardiology','MD',12,800.00,1,1,1,'2026-11-11 13:50:42.974'),(4,16,'Ravi','Kumar','ravi.61abfe44@hospital.local','+919900112233','LIC-61abfe44','Cardiology','MD',12,800.00,1,1,1,'2026-11-12 05:50:16.572'),(5,21,'Sunil','Verma','rdocdef6pp@hospital.local',NULL,'LIC-def6pp','Cardiology',NULL,NULL,500.00,1,NULL,1,'2026-11-12 10:22:12.403'),(6,23,'Sunil','Verma','rdocdek84v@hospital.local',NULL,'LIC-dek84v','Cardiology',NULL,NULL,500.00,1,NULL,1,'2026-11-12 10:26:07.428'),(7,25,'Sunil','Vermademmgo','rdocdemm6o@hospital.local',NULL,'LIC-demm6o','Cardiology',NULL,NULL,500.00,1,NULL,1,'2026-11-12 10:27:58.502'),(8,27,'Sunil','Vermadfccpr','rdocdfc2pr@hospital.local',NULL,'LIC-dfc2pr','Cardiology',NULL,NULL,500.00,1,NULL,1,'2026-11-12 10:47:46.343'),(9,29,'Sunil','Vermadffgcz','rdocdff6cz@hospital.local',NULL,'LIC-dff6cz','Cardiology',NULL,NULL,500.00,1,NULL,1,'2026-11-12 10:50:11.476'),(10,NULL,'Zed','Testerve65','zed.ve65@hospital.local',NULL,'LIC-E2E-ve65','Dermatology',NULL,0,777.00,1,NULL,1,'2026-11-13 06:20:03.601'),(11,NULL,'Zed','Testerp0b5','zed.p0b5@hospital.local',NULL,'LIC-E2E-p0b5','Dermatology',NULL,0,777.00,1,NULL,1,'2026-11-13 06:20:40.800'),(12,NULL,'Zed','Testerdbwb','zed.dbwb@hospital.local',NULL,'LIC-E2E-dbwb','Dermatology',NULL,0,777.00,1,NULL,1,'2026-11-13 06:25:08.455');
/*!40000 ALTER TABLE `hjs_doctors` ENABLE KEYS */;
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
-- Dumping events for database 'DoctorDB'
--

--
-- Dumping routines for database 'DoctorDB'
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
