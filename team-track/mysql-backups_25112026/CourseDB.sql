-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: CourseDB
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
-- Current Database: `CourseDB`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `CourseDB` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `CourseDB`;

--
-- Table structure for table `Course_Category`
--

DROP TABLE IF EXISTS `Course_Category`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Course_Category` (
  `category_id` bigint NOT NULL AUTO_INCREMENT,
  `category_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`category_id`),
  UNIQUE KEY `category_name` (`category_name`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Course_Category`
--

LOCK TABLES `Course_Category` WRITE;
/*!40000 ALTER TABLE `Course_Category` DISABLE KEYS */;
INSERT INTO `Course_Category` VALUES (1,'Computer Science','Programming, systems and software engineering courses'),(2,'Data Science','Statistics, machine learning and analytics courses'),(3,'Business','Management and finance courses'),(4,'Design','UI/UX and visual design courses');
/*!40000 ALTER TABLE `Course_Category` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Course_Faculty`
--

DROP TABLE IF EXISTS `Course_Faculty`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Course_Faculty` (
  `faculty_id` bigint NOT NULL AUTO_INCREMENT,
  `course_id` bigint NOT NULL,
  `faculty_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `designation` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `department` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`faculty_id`),
  KEY `fk_faculty_course` (`course_id`),
  CONSTRAINT `fk_faculty_course` FOREIGN KEY (`course_id`) REFERENCES `Courses` (`course_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Course_Faculty`
--

LOCK TABLES `Course_Faculty` WRITE;
/*!40000 ALTER TABLE `Course_Faculty` DISABLE KEYS */;
INSERT INTO `Course_Faculty` VALUES (1,1,'Dr. Neha Verma','neha.verma@faculty.edu','Assistant Professor','Computer Science'),(2,2,'Prof. Arjun Mehta','arjun.mehta@faculty.edu','Associate Professor','Computer Science'),(3,3,'Dr. Priya Nair','priya.nair@faculty.edu','Assistant Professor','Data Science'),(4,4,'Prof. Rohan Gupta','rohan.gupta@faculty.edu','Professor','Data Science'),(5,5,'Dr. Kavita Joshi','kavita.joshi@faculty.edu','Assistant Professor','Business'),(6,6,'Prof. Sara Khan','sara.khan@faculty.edu','Lecturer','Design');
/*!40000 ALTER TABLE `Course_Faculty` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Course_Schedule`
--

DROP TABLE IF EXISTS `Course_Schedule`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Course_Schedule` (
  `schedule_id` bigint NOT NULL AUTO_INCREMENT,
  `course_id` bigint NOT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `class_days` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `start_time` time DEFAULT NULL,
  `end_time` time DEFAULT NULL,
  `room_number` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`schedule_id`),
  KEY `fk_schedule_course` (`course_id`),
  CONSTRAINT `fk_schedule_course` FOREIGN KEY (`course_id`) REFERENCES `Courses` (`course_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Course_Schedule`
--

LOCK TABLES `Course_Schedule` WRITE;
/*!40000 ALTER TABLE `Course_Schedule` DISABLE KEYS */;
INSERT INTO `Course_Schedule` VALUES (1,1,'2025-08-01','2025-09-26','Mon,Wed,Fri','09:00:00','11:00:00','A-101'),(2,2,'2025-08-05','2025-10-14','Tue,Thu','14:00:00','16:30:00','A-102'),(3,3,'2025-08-01','2025-09-26','Mon,Wed','11:00:00','13:00:00','B-201'),(4,4,'2025-09-01','2025-11-21','Tue,Thu,Sat','09:00:00','11:30:00','B-202'),(5,5,'2025-08-10','2025-09-21','Wed,Fri','15:00:00','17:00:00','C-301'),(6,6,'2025-08-15','2025-09-26','Mon,Thu','10:00:00','12:00:00','D-101');
/*!40000 ALTER TABLE `Course_Schedule` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Courses`
--

DROP TABLE IF EXISTS `Courses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Courses` (
  `course_id` bigint NOT NULL AUTO_INCREMENT,
  `category_id` bigint NOT NULL,
  `course_code` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `course_name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `duration_weeks` int DEFAULT NULL,
  `credits` int DEFAULT NULL,
  `fee` decimal(10,2) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`course_id`),
  UNIQUE KEY `course_code` (`course_code`),
  KEY `fk_course_category` (`category_id`),
  CONSTRAINT `fk_course_category` FOREIGN KEY (`category_id`) REFERENCES `Course_Category` (`category_id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Courses`
--

LOCK TABLES `Courses` WRITE;
/*!40000 ALTER TABLE `Courses` DISABLE KEYS */;
INSERT INTO `Courses` VALUES (1,1,'CS101','Introduction to Java','Core Java programming fundamentals',8,4,15000.00,'2026-07-02 11:51:04'),(2,1,'CS201','Spring Boot Microservices','Building microservices with Spring Boot',10,4,22000.00,'2026-07-02 11:51:04'),(3,2,'DS101','Python for Data Analysis','Pandas, NumPy and data wrangling',8,3,18000.00,'2026-07-02 11:51:04'),(4,2,'DS201','Machine Learning Basics','Supervised and unsupervised learning',12,4,25000.00,'2026-07-02 11:51:04'),(5,3,'BU101','Financial Accounting','Fundamentals of accounting principles',6,3,12000.00,'2026-07-02 11:51:04'),(6,4,'DZ101','UI/UX Design Fundamentals','Design thinking and prototyping',6,3,14000.00,'2026-07-02 11:51:04');
/*!40000 ALTER TABLE `Courses` ENABLE KEYS */;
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
INSERT INTO `__EFMigrationsHistory` VALUES ('20261110131336_InitialCreate','8.0.10');
/*!40000 ALTER TABLE `__EFMigrationsHistory` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dn_course_categories`
--

DROP TABLE IF EXISTS `dn_course_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dn_course_categories` (
  `CategoryId` bigint NOT NULL AUTO_INCREMENT,
  `Name` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `CreatedAt` datetime(6) NOT NULL,
  PRIMARY KEY (`CategoryId`),
  UNIQUE KEY `uk_dn_course_categories_name` (`Name`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dn_course_categories`
--

LOCK TABLES `dn_course_categories` WRITE;
/*!40000 ALTER TABLE `dn_course_categories` DISABLE KEYS */;
INSERT INTO `dn_course_categories` VALUES (1,'Cat-31663','t','2026-11-10 13:13:59.641746'),(2,'Cat-268749','e2e','2026-11-10 13:36:01.449465'),(3,'Cat-7df879','e2e','2026-11-10 13:37:06.526240'),(4,'FS-063033',NULL,'2026-11-10 13:37:34.432289'),(5,'FS-05e659',NULL,'2026-11-10 13:43:43.522027'),(6,'Cat-83c167','e2e','2026-11-10 14:03:51.618717'),(7,'Cat-a16230','e2e','2026-11-10 14:04:45.519044'),(8,'Cat-6afb53','e2e','2026-11-10 14:13:22.183584'),(9,'FS-b1b11c',NULL,'2026-11-10 14:13:40.775367');
/*!40000 ALTER TABLE `dn_course_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dn_courses`
--

DROP TABLE IF EXISTS `dn_courses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dn_courses` (
  `CourseId` bigint NOT NULL AUTO_INCREMENT,
  `CourseName` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `CourseCode` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `CategoryId` bigint DEFAULT NULL,
  `DurationWeeks` int NOT NULL,
  `Fees` decimal(10,2) NOT NULL,
  `TotalSeats` int NOT NULL,
  `AvailableSeats` int NOT NULL,
  `Status` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Version` bigint NOT NULL,
  `CreatedAt` datetime(6) NOT NULL,
  `UpdatedAt` datetime(6) NOT NULL,
  PRIMARY KEY (`CourseId`),
  UNIQUE KEY `uk_dn_courses_code` (`CourseCode`),
  KEY `idx_dn_courses_status` (`Status`),
  KEY `IX_dn_courses_CategoryId` (`CategoryId`),
  CONSTRAINT `FK_dn_courses_dn_course_categories_CategoryId` FOREIGN KEY (`CategoryId`) REFERENCES `dn_course_categories` (`CategoryId`) ON DELETE RESTRICT,
  CONSTRAINT `chk_dn_courses_seats` CHECK (((`AvailableSeats` >= 0) and (`AvailableSeats` <= `TotalSeats`)))
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dn_courses`
--

LOCK TABLES `dn_courses` WRITE;
/*!40000 ALTER TABLE `dn_courses` DISABLE KEYS */;
INSERT INTO `dn_courses` VALUES (1,'Java','JV-31663',NULL,1,6,1000.50,6,1,'Active',13,'2026-11-10 13:13:59.785897','2026-11-10 13:32:03.000000'),(2,'Course E2E-268749-A','E2E-268749-A',NULL,2,6,1000.00,2,0,'Active',4,'2026-11-10 13:36:02.549807','2026-11-10 13:36:15.000000'),(3,'Course E2E-268749-B','E2E-268749-B',NULL,2,6,1000.00,4,0,'Active',4,'2026-11-10 13:36:18.544278','2026-11-10 13:36:21.000000'),(4,'Course E2E-7DF879-A','E2E-7DF879-A',NULL,3,6,1000.00,2,0,'Active',4,'2026-11-10 13:37:06.551677','2026-11-10 13:37:09.000000'),(5,'Course E2E-7DF879-B','E2E-7DF879-B',NULL,3,6,1000.00,4,0,'Active',4,'2026-11-10 13:37:12.293533','2026-11-10 13:37:13.000000'),(6,'FS 063033','FS-063033',NULL,4,4,10.00,50,49,'Active',1,'2026-11-10 13:37:34.453548','2026-11-10 13:37:36.000000'),(7,'FS 05e659','FS-05E659',NULL,5,4,10.00,50,49,'Active',1,'2026-11-10 13:43:43.818901','2026-11-10 13:43:45.000000'),(8,'Course E2E-83C167-A','E2E-83C167-A',NULL,6,6,1000.00,2,0,'Active',4,'2026-11-10 14:03:52.712950','2026-11-10 14:04:04.000000'),(9,'Course E2E-83C167-B','E2E-83C167-B',NULL,6,6,1000.00,4,0,'Active',4,'2026-11-10 14:04:06.416373','2026-11-10 14:04:07.000000'),(10,'Course E2E-A16230-A','E2E-A16230-A',NULL,7,6,1000.00,2,0,'Active',4,'2026-11-10 14:04:45.537575','2026-11-10 14:04:47.000000'),(11,'Course E2E-A16230-B','E2E-A16230-B',NULL,7,6,1000.00,4,0,'Active',4,'2026-11-10 14:04:50.073751','2026-11-10 14:04:51.000000'),(12,'Course E2E-6AFB53-A','E2E-6AFB53-A',NULL,8,6,1000.00,2,0,'Active',4,'2026-11-10 14:13:23.207866','2026-11-10 14:13:33.000000'),(13,'Course E2E-6AFB53-B','E2E-6AFB53-B',NULL,8,6,1000.00,4,0,'Active',4,'2026-11-10 14:13:36.147266','2026-11-10 14:13:37.000000'),(14,'FS b1b11c','FS-B1B11C',NULL,9,4,10.00,50,49,'Active',1,'2026-11-10 14:13:40.813056','2026-11-10 14:13:43.000000');
/*!40000 ALTER TABLE `dn_courses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dn_seat_reservations`
--

DROP TABLE IF EXISTS `dn_seat_reservations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dn_seat_reservations` (
  `ReservationId` bigint NOT NULL AUTO_INCREMENT,
  `EnrollmentId` bigint NOT NULL,
  `CourseId` bigint NOT NULL,
  `Status` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `CreatedAt` datetime(6) NOT NULL,
  `UpdatedAt` datetime(6) NOT NULL,
  PRIMARY KEY (`ReservationId`),
  UNIQUE KEY `uk_dn_seat_res_enrollment` (`EnrollmentId`),
  KEY `idx_dn_seat_res_course` (`CourseId`,`Status`),
  CONSTRAINT `FK_dn_seat_reservations_dn_courses_CourseId` FOREIGN KEY (`CourseId`) REFERENCES `dn_courses` (`CourseId`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=44 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dn_seat_reservations`
--

LOCK TABLES `dn_seat_reservations` WRITE;
/*!40000 ALTER TABLE `dn_seat_reservations` DISABLE KEYS */;
INSERT INTO `dn_seat_reservations` VALUES (1,3166311,1,'Reserved','2026-11-10 13:14:00.062653','2026-11-10 13:14:00.062653'),(2,3166319,1,'Reserved','2026-11-10 13:14:00.085171','2026-11-10 13:14:00.085171'),(3,3166313,1,'Reserved','2026-11-10 13:14:00.088532','2026-11-10 13:14:00.088532'),(4,3166317,1,'Reserved','2026-11-10 13:14:00.091672','2026-11-10 13:14:00.091672'),(5,1,1,'Reserved','2026-11-10 13:32:03.697048','2026-11-10 13:32:03.697048'),(6,2,2,'Released','2026-11-10 13:36:12.060774','2026-11-10 13:36:14.546038'),(7,6,2,'Reserved','2026-11-10 13:36:13.645368','2026-11-10 13:36:13.645368'),(8,8,2,'Reserved','2026-11-10 13:36:15.039149','2026-11-10 13:36:15.039149'),(9,9,3,'Reserved','2026-11-10 13:36:20.338507','2026-11-10 13:36:20.338507'),(10,10,3,'Reserved','2026-11-10 13:36:20.549855','2026-11-10 13:36:20.549855'),(11,11,3,'Reserved','2026-11-10 13:36:20.612823','2026-11-10 13:36:20.612823'),(12,14,3,'Reserved','2026-11-10 13:36:21.099329','2026-11-10 13:36:21.099329'),(13,24,4,'Released','2026-11-10 13:37:08.514824','2026-11-10 13:37:09.686466'),(14,28,4,'Reserved','2026-11-10 13:37:09.301137','2026-11-10 13:37:09.301137'),(15,30,4,'Reserved','2026-11-10 13:37:09.960199','2026-11-10 13:37:09.960199'),(16,31,5,'Reserved','2026-11-10 13:37:13.302867','2026-11-10 13:37:13.302867'),(17,32,5,'Reserved','2026-11-10 13:37:13.320347','2026-11-10 13:37:13.320347'),(18,35,5,'Reserved','2026-11-10 13:37:13.400486','2026-11-10 13:37:13.400486'),(19,33,5,'Reserved','2026-11-10 13:37:13.495343','2026-11-10 13:37:13.495343'),(20,46,6,'Reserved','2026-11-10 13:37:36.498469','2026-11-10 13:37:36.498469'),(21,54,7,'Reserved','2026-11-10 13:43:45.644672','2026-11-10 13:43:45.644672'),(22,62,8,'Released','2026-11-10 14:04:01.276488','2026-11-10 14:04:03.761678'),(23,66,8,'Reserved','2026-11-10 14:04:02.972793','2026-11-10 14:04:02.972793'),(24,68,8,'Reserved','2026-11-10 14:04:04.113286','2026-11-10 14:04:04.113286'),(25,69,9,'Reserved','2026-11-10 14:04:07.565474','2026-11-10 14:04:07.565474'),(26,71,9,'Reserved','2026-11-10 14:04:07.671261','2026-11-10 14:04:07.671261'),(27,70,9,'Reserved','2026-11-10 14:04:07.735979','2026-11-10 14:04:07.735979'),(28,72,9,'Reserved','2026-11-10 14:04:07.787392','2026-11-10 14:04:07.787392'),(29,84,10,'Released','2026-11-10 14:04:46.782665','2026-11-10 14:04:47.450750'),(30,88,10,'Reserved','2026-11-10 14:04:47.203499','2026-11-10 14:04:47.203499'),(31,90,10,'Reserved','2026-11-10 14:04:47.616371','2026-11-10 14:04:47.616371'),(32,93,11,'Reserved','2026-11-10 14:04:51.387062','2026-11-10 14:04:51.387062'),(33,97,11,'Reserved','2026-11-10 14:04:51.426084','2026-11-10 14:04:51.426084'),(34,91,11,'Reserved','2026-11-10 14:04:51.498304','2026-11-10 14:04:51.498304'),(35,95,11,'Reserved','2026-11-10 14:04:51.518476','2026-11-10 14:04:51.518476'),(36,106,12,'Released','2026-11-10 14:13:29.623587','2026-11-10 14:13:32.864698'),(37,110,12,'Reserved','2026-11-10 14:13:31.854009','2026-11-10 14:13:31.854009'),(38,112,12,'Reserved','2026-11-10 14:13:33.313095','2026-11-10 14:13:33.313095'),(39,114,13,'Reserved','2026-11-10 14:13:37.451348','2026-11-10 14:13:37.451348'),(40,115,13,'Reserved','2026-11-10 14:13:37.615844','2026-11-10 14:13:37.615844'),(41,113,13,'Reserved','2026-11-10 14:13:37.734465','2026-11-10 14:13:37.734465'),(42,117,13,'Reserved','2026-11-10 14:13:37.836270','2026-11-10 14:13:37.836270'),(43,128,14,'Reserved','2026-11-10 14:13:43.569899','2026-11-10 14:13:43.569899');
/*!40000 ALTER TABLE `dn_seat_reservations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `flyway_schema_history`
--

DROP TABLE IF EXISTS `flyway_schema_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `flyway_schema_history` (
  `installed_rank` int NOT NULL,
  `version` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `script` varchar(1000) COLLATE utf8mb4_unicode_ci NOT NULL,
  `checksum` int DEFAULT NULL,
  `installed_by` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `installed_on` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `execution_time` int NOT NULL,
  `success` tinyint(1) NOT NULL,
  PRIMARY KEY (`installed_rank`),
  KEY `flyway_schema_history_s_idx` (`success`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `flyway_schema_history`
--

LOCK TABLES `flyway_schema_history` WRITE;
/*!40000 ALTER TABLE `flyway_schema_history` DISABLE KEYS */;
INSERT INTO `flyway_schema_history` VALUES (1,'0','<< Flyway Baseline >>','BASELINE','<< Flyway Baseline >>',NULL,'abhig','2026-11-10 10:01:29',0,1),(2,'1','create course tables','SQL','V1__create_course_tables.sql',1402192104,'abhig','2026-11-10 10:01:29',45,1);
/*!40000 ALTER TABLE `flyway_schema_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sms_course_categories`
--

DROP TABLE IF EXISTS `sms_course_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sms_course_categories` (
  `category_id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`category_id`),
  UNIQUE KEY `uk_sms_course_categories_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sms_course_categories`
--

LOCK TABLES `sms_course_categories` WRITE;
/*!40000 ALTER TABLE `sms_course_categories` DISABLE KEYS */;
INSERT INTO `sms_course_categories` VALUES (1,'Cat-e05684','e2e','2026-11-10 10:20:00.315572'),(2,'Cat-cd1778','e2e','2026-11-10 11:05:28.311182'),(3,'Cat-60232f','e2e','2026-11-10 11:22:04.677785'),(4,'Sample-9b8f3','demo','2026-11-10 11:22:32.784389');
/*!40000 ALTER TABLE `sms_course_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sms_courses`
--

DROP TABLE IF EXISTS `sms_courses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sms_courses` (
  `course_id` bigint NOT NULL AUTO_INCREMENT,
  `course_name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `course_code` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category_id` bigint DEFAULT NULL,
  `duration_weeks` int NOT NULL,
  `fees` decimal(10,2) NOT NULL,
  `total_seats` int NOT NULL,
  `available_seats` int NOT NULL,
  `status` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `version` bigint NOT NULL DEFAULT '0',
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`course_id`),
  UNIQUE KEY `uk_sms_courses_code` (`course_code`),
  KEY `idx_sms_courses_status` (`status`),
  KEY `idx_sms_courses_category` (`category_id`),
  CONSTRAINT `fk_sms_courses_category` FOREIGN KEY (`category_id`) REFERENCES `sms_course_categories` (`category_id`),
  CONSTRAINT `chk_sms_courses_seats` CHECK (((`available_seats` >= 0) and (`available_seats` <= `total_seats`)))
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sms_courses`
--

LOCK TABLES `sms_courses` WRITE;
/*!40000 ALTER TABLE `sms_courses` DISABLE KEYS */;
INSERT INTO `sms_courses` VALUES (1,'Course E2E-E05684-A','E2E-E05684-A',NULL,1,6,1000.00,2,0,'ACTIVE',4,'2026-11-10 10:20:00.701471','2026-11-10 15:50:12.015638'),(2,'Course E2E-E05684-B','E2E-E05684-B',NULL,1,6,1000.00,4,0,'ACTIVE',4,'2026-11-10 10:20:13.932594','2026-11-10 15:50:17.559568'),(3,'Course E2E-CD1778-A','E2E-CD1778-A',NULL,2,6,1000.00,2,0,'ACTIVE',4,'2026-11-10 11:05:28.679846','2026-11-10 16:35:42.576037'),(4,'Course E2E-CD1778-B','E2E-CD1778-B',NULL,2,6,1000.00,4,0,'ACTIVE',4,'2026-11-10 11:05:44.970155','2026-11-10 16:35:48.391461'),(5,'Course E2E-60232F-A','E2E-60232F-A',NULL,3,6,1000.00,2,0,'ACTIVE',4,'2026-11-10 11:22:04.930872','2026-11-10 16:52:14.203122'),(6,'Course E2E-60232F-B','E2E-60232F-B',NULL,3,6,1000.00,4,0,'ACTIVE',4,'2026-11-10 11:22:15.563085','2026-11-10 16:52:18.111584'),(7,'Java Microservices','JMS-9B8F3','Spring Boot + Kafka',4,12,24999.00,1,1,'ACTIVE',2,'2026-11-10 11:22:32.815322','2026-11-10 16:52:33.539065');
/*!40000 ALTER TABLE `sms_courses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sms_seat_reservations`
--

DROP TABLE IF EXISTS `sms_seat_reservations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sms_seat_reservations` (
  `reservation_id` bigint NOT NULL AUTO_INCREMENT,
  `enrollment_id` bigint NOT NULL,
  `course_id` bigint NOT NULL,
  `status` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`reservation_id`),
  UNIQUE KEY `uk_sms_seat_res_enrollment` (`enrollment_id`),
  KEY `idx_sms_seat_res_course` (`course_id`,`status`),
  CONSTRAINT `fk_sms_seat_res_course` FOREIGN KEY (`course_id`) REFERENCES `sms_courses` (`course_id`)
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sms_seat_reservations`
--

LOCK TABLES `sms_seat_reservations` WRITE;
/*!40000 ALTER TABLE `sms_seat_reservations` DISABLE KEYS */;
INSERT INTO `sms_seat_reservations` VALUES (1,1,1,'RELEASED','2026-11-10 10:20:06.012548','2026-11-10 10:20:11.177013'),(2,5,1,'RESERVED','2026-11-10 10:20:09.701644','2026-11-10 10:20:09.701764'),(3,7,1,'RESERVED','2026-11-10 10:20:12.019498','2026-11-10 10:20:12.019651'),(4,8,2,'RESERVED','2026-11-10 10:20:17.167963','2026-11-10 10:20:17.168080'),(5,11,2,'RESERVED','2026-11-10 10:20:17.473383','2026-11-10 10:20:17.473503'),(6,10,2,'RESERVED','2026-11-10 10:20:17.613043','2026-11-10 10:20:17.613148'),(7,13,2,'RESERVED','2026-11-10 10:20:17.757386','2026-11-10 10:20:17.757551'),(8,23,3,'RELEASED','2026-11-10 11:05:33.737169','2026-11-10 11:05:41.249035'),(9,27,3,'RESERVED','2026-11-10 11:05:39.142637','2026-11-10 11:05:39.142756'),(10,29,3,'RESERVED','2026-11-10 11:05:42.580495','2026-11-10 11:05:42.580717'),(11,31,4,'RESERVED','2026-11-10 11:05:48.322218','2026-11-10 11:05:48.322323'),(12,32,4,'RESERVED','2026-11-10 11:05:48.403355','2026-11-10 11:05:48.403460'),(13,33,4,'RESERVED','2026-11-10 11:05:48.443464','2026-11-10 11:05:48.443577'),(14,34,4,'RESERVED','2026-11-10 11:05:48.551471','2026-11-10 11:05:48.551600'),(15,45,5,'RELEASED','2026-11-10 11:22:09.976967','2026-11-10 11:22:13.675592'),(16,49,5,'RESERVED','2026-11-10 11:22:12.700137','2026-11-10 11:22:12.700220'),(17,51,5,'RESERVED','2026-11-10 11:22:14.206809','2026-11-10 11:22:14.206969'),(18,52,6,'RESERVED','2026-11-10 11:22:17.546796','2026-11-10 11:22:17.546884'),(19,53,6,'RESERVED','2026-11-10 11:22:17.865163','2026-11-10 11:22:17.865254'),(20,55,6,'RESERVED','2026-11-10 11:22:18.105281','2026-11-10 11:22:18.105380'),(21,54,6,'RESERVED','2026-11-10 11:22:18.191852','2026-11-10 11:22:18.191950'),(22,67,7,'RELEASED','2026-11-10 11:22:33.074857','2026-11-10 11:22:33.543893');
/*!40000 ALTER TABLE `sms_seat_reservations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'CourseDB'
--

--
-- Dumping routines for database 'CourseDB'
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
