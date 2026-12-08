-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: ems_expressjs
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
-- Current Database: `ems_expressjs`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `ems_expressjs` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `ems_expressjs`;

--
-- Table structure for table `attendance`
--

DROP TABLE IF EXISTS `attendance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attendance` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `employee_id` int unsigned NOT NULL,
  `work_date` date NOT NULL,
  `check_in_at` datetime DEFAULT NULL COMMENT 'UTC',
  `check_out_at` datetime DEFAULT NULL COMMENT 'UTC',
  `working_hours` decimal(5,2) DEFAULT NULL,
  `status` enum('PRESENT','ABSENT','HALF_DAY','ON_LEAVE','HOLIDAY','WEEKLY_OFF') NOT NULL DEFAULT 'PRESENT',
  `work_mode` enum('OFFICE','REMOTE','HYBRID') NOT NULL DEFAULT 'OFFICE',
  `remarks` varchar(500) DEFAULT NULL,
  `corrected_by` int unsigned DEFAULT NULL,
  `corrected_at` datetime DEFAULT NULL,
  `correction_reason` varchar(500) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_attendance_employee_date` (`employee_id`,`work_date`),
  KEY `idx_attendance_date` (`work_date`),
  KEY `idx_attendance_status` (`status`),
  CONSTRAINT `fk_attendance_employee` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`),
  CONSTRAINT `chk_attendance_order` CHECK (((`check_out_at` is null) or (`check_in_at` is null) or (`check_out_at` >= `check_in_at`)))
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendance`
--

LOCK TABLES `attendance` WRITE;
/*!40000 ALTER TABLE `attendance` DISABLE KEYS */;
INSERT INTO `attendance` VALUES (1,6,'2026-10-16','2026-10-16 06:14:23','2026-10-16 06:14:23',0.00,'HALF_DAY','REMOTE',NULL,NULL,NULL,NULL,'2026-10-16 06:14:23','2026-10-16 06:14:23');
/*!40000 ALTER TABLE `attendance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int unsigned DEFAULT NULL,
  `action` varchar(60) NOT NULL,
  `entity_type` varchar(40) NOT NULL,
  `entity_id` varchar(40) DEFAULT NULL,
  `details` json DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `request_id` varchar(40) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_audit_entity` (`entity_type`,`entity_id`),
  KEY `idx_audit_user` (`user_id`),
  KEY `idx_audit_created` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
INSERT INTO `audit_logs` VALUES (1,1,'LOGIN','user','1',NULL,NULL,'27877e72-98b8-49c3-86da-12b3559f075f','2026-10-16 06:14:22'),(2,1,'ACCOUNT_CREATE','employee','4','{\"role\": \"MANAGER\"}','::ffff:127.0.0.1','8caa85de-00e2-4475-b8b5-a346f23ddbde','2026-10-16 06:14:23'),(3,1,'ACCOUNT_CREATE','employee','6','{\"role\": \"EMPLOYEE\"}','::ffff:127.0.0.1','e393355a-1ef0-42e0-8d3e-5760959fa99c','2026-10-16 06:14:23'),(4,2,'LOGIN','user','2',NULL,NULL,'cf4e42fd-6e4b-4653-93c5-dd31bccc432a','2026-10-16 06:14:23'),(5,3,'LOGIN','user','3',NULL,NULL,'e0ac6322-c8df-4e6c-8eeb-7aa2c51f6281','2026-10-16 06:14:23'),(6,2,'LEAVE_APPROVE','leave_request','1',NULL,'::ffff:127.0.0.1','73f0ad2f-1c90-4d54-b89e-bbfe53e0840c','2026-10-16 06:14:23'),(7,3,'LEAVE_CANCEL','leave_request','1',NULL,'::ffff:127.0.0.1','bd3be0b7-2192-435d-b6f8-bb9932414737','2026-10-16 06:14:23'),(15,7,'USER_REGISTER','user','7','{\"hasPicture\": false, \"employeeCode\": \"EMP-1013\"}',NULL,'356862e1-6ea0-4e0e-9e15-26b2ce5920f6','2026-11-07 16:43:30'),(16,7,'LOGIN','user','7',NULL,NULL,'013a70ee-a2ad-46e5-8868-dfc5c7c058f4','2026-11-07 16:43:42'),(17,7,'LOGIN','user','7',NULL,NULL,'f98f52ab-cf0b-42a2-aea5-46e486fd9a28','2026-11-07 16:46:00'),(18,7,'LOGIN','user','7',NULL,NULL,'002f83cb-6673-4d33-92a9-0b48ad7e3e66','2026-11-07 16:48:36');
/*!40000 ALTER TABLE `audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `departments`
--

DROP TABLE IF EXISTS `departments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `departments` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(20) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` varchar(500) DEFAULT NULL,
  `head_employee_id` int unsigned DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_departments_code` (`code`),
  UNIQUE KEY `uq_departments_name` (`name`),
  KEY `fk_departments_head` (`head_employee_id`),
  CONSTRAINT `fk_departments_head` FOREIGN KEY (`head_employee_id`) REFERENCES `employees` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `departments`
--

LOCK TABLES `departments` WRITE;
/*!40000 ALTER TABLE `departments` DISABLE KEYS */;
INSERT INTO `departments` VALUES (1,'EXEC','Executive','Company leadership',1,1,'2026-10-16 06:00:23','2026-10-16 06:00:23'),(2,'HR','Human Resources','People operations',2,1,'2026-10-16 06:00:23','2026-10-16 06:00:23'),(3,'ENG','Engineering','Product engineering',3,1,'2026-10-16 06:00:23','2026-10-16 06:00:23'),(4,'SALES','Sales','Revenue and accounts',8,1,'2026-10-16 06:00:23','2026-10-16 06:00:23');
/*!40000 ALTER TABLE `departments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `designations`
--

DROP TABLE IF EXISTS `designations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `designations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` varchar(500) DEFAULT NULL,
  `job_level` tinyint unsigned NOT NULL DEFAULT '1',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_designations_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `designations`
--

LOCK TABLES `designations` WRITE;
/*!40000 ALTER TABLE `designations` DISABLE KEYS */;
INSERT INTO `designations` VALUES (1,'Chief Executive Officer','Top executive',10,1,'2026-10-16 06:00:23','2026-10-16 06:00:23'),(2,'Director','Department director',8,1,'2026-10-16 06:00:23','2026-10-16 06:00:23'),(3,'Manager','People manager',6,1,'2026-10-16 06:00:23','2026-10-16 06:00:23'),(4,'Senior Engineer','Senior individual contributor',5,1,'2026-10-16 06:00:23','2026-10-16 06:00:23'),(5,'Engineer','Individual contributor',4,1,'2026-10-16 06:00:23','2026-10-16 06:00:23'),(6,'Executive','Entry/mid-level executive',3,1,'2026-10-16 06:00:23','2026-10-16 06:00:23');
/*!40000 ALTER TABLE `designations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employee_profile_pictures`
--

DROP TABLE IF EXISTS `employee_profile_pictures`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employee_profile_pictures` (
  `employee_id` int unsigned NOT NULL,
  `mime_type` varchar(50) NOT NULL,
  `size_bytes` int unsigned NOT NULL,
  `data` longblob NOT NULL,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`employee_id`),
  CONSTRAINT `fk_epp_employee` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employee_profile_pictures`
--

LOCK TABLES `employee_profile_pictures` WRITE;
/*!40000 ALTER TABLE `employee_profile_pictures` DISABLE KEYS */;
/*!40000 ALTER TABLE `employee_profile_pictures` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employees`
--

DROP TABLE IF EXISTS `employees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employees` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `employee_code` varchar(20) NOT NULL,
  `first_name` varchar(60) NOT NULL,
  `middle_name` varchar(60) DEFAULT NULL,
  `last_name` varchar(60) NOT NULL,
  `work_email` varchar(190) NOT NULL,
  `personal_email` varchar(190) DEFAULT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `date_of_birth` date DEFAULT NULL,
  `gender` enum('MALE','FEMALE','OTHER','PREFER_NOT_TO_SAY') DEFAULT NULL,
  `address_line` varchar(255) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `state` varchar(100) DEFAULT NULL,
  `country` varchar(100) DEFAULT NULL,
  `postal_code` varchar(20) DEFAULT NULL,
  `emergency_contact_name` varchar(120) DEFAULT NULL,
  `emergency_contact_phone` varchar(30) DEFAULT NULL,
  `emergency_contact_relation` varchar(50) DEFAULT NULL,
  `joining_date` date NOT NULL,
  `probation_end_date` date DEFAULT NULL,
  `exit_date` date DEFAULT NULL,
  `status` enum('ACTIVE','INACTIVE','TERMINATED') NOT NULL DEFAULT 'ACTIVE',
  `employment_type` enum('FULL_TIME','PART_TIME','CONTRACT','INTERN') NOT NULL DEFAULT 'FULL_TIME',
  `designation_id` int unsigned DEFAULT NULL,
  `job_title` varchar(120) DEFAULT NULL,
  `department_id` int unsigned DEFAULT NULL,
  `team_id` int unsigned DEFAULT NULL,
  `manager_id` int unsigned DEFAULT NULL,
  `work_location` varchar(100) NOT NULL DEFAULT 'HQ',
  `salary` decimal(12,2) DEFAULT NULL,
  `salary_currency` char(3) DEFAULT NULL,
  `bonus_target` decimal(12,2) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_employees_code` (`employee_code`),
  UNIQUE KEY `uq_employees_work_email` (`work_email`),
  KEY `idx_employees_name` (`last_name`,`first_name`),
  KEY `idx_employees_department` (`department_id`),
  KEY `idx_employees_designation` (`designation_id`),
  KEY `idx_employees_manager` (`manager_id`),
  KEY `idx_employees_team` (`team_id`),
  KEY `idx_employees_status_type` (`status`,`employment_type`),
  KEY `idx_employees_joining` (`joining_date`),
  CONSTRAINT `fk_employees_department` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  CONSTRAINT `fk_employees_designation` FOREIGN KEY (`designation_id`) REFERENCES `designations` (`id`),
  CONSTRAINT `fk_employees_manager` FOREIGN KEY (`manager_id`) REFERENCES `employees` (`id`),
  CONSTRAINT `fk_employees_team` FOREIGN KEY (`team_id`) REFERENCES `teams` (`id`),
  CONSTRAINT `chk_employees_salary` CHECK (((`salary` is null) or (`salary` >= 0)))
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employees`
--

LOCK TABLES `employees` WRITE;
/*!40000 ALTER TABLE `employees` DISABLE KEYS */;
INSERT INTO `employees` VALUES (1,'EMP-1001','Avery',NULL,'Stone','avery.stone@example.com',NULL,'+1-555-0101','1975-03-14',NULL,NULL,'Austin',NULL,'USA',NULL,NULL,NULL,NULL,'2015-01-05',NULL,NULL,'ACTIVE','FULL_TIME',1,'Chief Executive Officer',1,NULL,NULL,'HQ',300000.00,'USD',NULL,'2026-10-16 06:00:23','2026-10-16 06:00:23'),(2,'EMP-1002','Priya',NULL,'Nair','priya.nair@example.com',NULL,'+1-555-0102','1982-07-22',NULL,NULL,'Austin',NULL,'USA',NULL,NULL,NULL,NULL,'2016-03-01',NULL,NULL,'ACTIVE','FULL_TIME',2,'HR Director',2,NULL,1,'HQ',150000.00,'USD',NULL,'2026-10-16 06:00:23','2026-10-16 06:00:23'),(3,'EMP-1003','Daniel',NULL,'Brooks','daniel.brooks@example.com',NULL,'+1-555-0103','1979-11-02',NULL,NULL,'Austin',NULL,'USA',NULL,NULL,NULL,NULL,'2016-06-15',NULL,NULL,'ACTIVE','FULL_TIME',2,'VP Engineering',3,NULL,1,'HQ',210000.00,'USD',NULL,'2026-10-16 06:00:23','2026-10-16 06:00:23'),(4,'EMP-1004','Maria',NULL,'Lopez','maria.lopez@example.com',NULL,'+1-555-0104','1986-05-30',NULL,NULL,'Dallas',NULL,'USA',NULL,NULL,NULL,NULL,'2018-02-12',NULL,NULL,'ACTIVE','FULL_TIME',3,'Engineering Manager',3,1,3,'HQ',160000.00,'USD',NULL,'2026-10-16 06:00:23','2026-10-16 06:00:23'),(5,'EMP-1005','Liam',NULL,'Chen','liam.chen@example.com',NULL,'+1-555-0105','1990-09-09',NULL,NULL,'Austin',NULL,'USA',NULL,NULL,NULL,NULL,'2019-08-19',NULL,NULL,'ACTIVE','FULL_TIME',4,'Senior Backend Engineer',3,1,4,'HQ',130000.00,'USD',NULL,'2026-10-16 06:00:23','2026-10-16 06:00:23'),(6,'EMP-1006','Sofia',NULL,'Rossi','sofia.rossi@example.com',NULL,'+1-555-0106','1993-01-18',NULL,NULL,'Denver',NULL,'USA',NULL,NULL,NULL,NULL,'2021-01-11',NULL,NULL,'ACTIVE','FULL_TIME',5,'Backend Engineer',3,1,4,'Remote',105000.00,'USD',NULL,'2026-10-16 06:00:23','2026-10-16 06:00:23'),(7,'EMP-1007','Noah',NULL,'Kim','noah.kim@example.com',NULL,'+1-555-0107','1995-12-05',NULL,NULL,'Austin',NULL,'USA',NULL,NULL,NULL,NULL,'2022-04-04',NULL,NULL,'ACTIVE','FULL_TIME',5,'Backend Engineer',3,1,4,'HQ',98000.00,'USD',NULL,'2026-10-16 06:00:23','2026-10-16 06:00:23'),(8,'EMP-1008','Hannah',NULL,'Weber','hannah.weber@example.com',NULL,'+1-555-0108','1984-04-25',NULL,NULL,'Chicago',NULL,'USA',NULL,NULL,NULL,NULL,'2017-09-18',NULL,NULL,'ACTIVE','FULL_TIME',3,'Sales Manager',4,3,1,'HQ',140000.00,'USD',NULL,'2026-10-16 06:00:23','2026-10-16 06:00:23'),(9,'EMP-1009','Omar',NULL,'Hassan','omar.hassan@example.com',NULL,'+1-555-0109','1991-06-13',NULL,NULL,'Houston',NULL,'USA',NULL,NULL,NULL,NULL,'2020-02-24',NULL,NULL,'ACTIVE','FULL_TIME',6,'Account Executive',4,3,8,'Remote',90000.00,'USD',NULL,'2026-10-16 06:00:23','2026-10-16 06:00:23'),(10,'EMP-1010','Emma',NULL,'Wilson','emma.wilson@example.com',NULL,'+1-555-0110','1994-10-29',NULL,NULL,'Austin',NULL,'USA',NULL,NULL,NULL,NULL,'2022-10-03',NULL,NULL,'ACTIVE','FULL_TIME',6,'Account Executive',4,3,8,'HQ',88000.00,'USD',NULL,'2026-10-16 06:00:23','2026-10-16 06:00:23'),(11,'EMP-1011','Ravi',NULL,'Patel','ravi.patel@example.com',NULL,'+1-555-0111','1992-02-08',NULL,NULL,'Austin',NULL,'USA',NULL,NULL,NULL,NULL,'2021-05-17',NULL,NULL,'ACTIVE','FULL_TIME',6,'HR Executive',2,NULL,2,'HQ',72000.00,'USD',NULL,'2026-10-16 06:00:23','2026-10-16 06:00:23'),(12,'EMP-1012','Chloe',NULL,'Martin','chloe.martin@example.com',NULL,'+1-555-0112','1996-08-21',NULL,NULL,'Austin',NULL,'USA',NULL,NULL,NULL,NULL,'2023-01-09',NULL,NULL,'ACTIVE','CONTRACT',5,'QA Engineer',3,2,4,'HQ',85000.00,'USD',NULL,'2026-10-16 06:00:23','2026-10-16 06:00:23'),(13,'EMP-0001','System',NULL,'Administrator','admin@ems.example',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2026-10-16',NULL,NULL,'ACTIVE','FULL_TIME',NULL,'System Administrator',NULL,NULL,NULL,'HQ',NULL,NULL,NULL,'2026-10-16 06:13:55','2026-10-16 06:13:55'),(17,'EMP-1013','ABHI',NULL,'SHEK','abhig@gmail.com',NULL,'8989898987','2000-10-10','MALE','SKLM',NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2026-11-07',NULL,NULL,'ACTIVE','FULL_TIME',5,'Engineer',3,NULL,NULL,'HQ',NULL,NULL,NULL,'2026-11-07 16:43:30','2026-11-07 16:43:30');
/*!40000 ALTER TABLE `employees` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `holidays`
--

DROP TABLE IF EXISTS `holidays`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `holidays` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `holiday_date` date NOT NULL,
  `name` varchar(120) NOT NULL,
  `location` varchar(100) NOT NULL DEFAULT 'ALL' COMMENT 'ALL or a work_location value',
  `is_optional` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_holidays_date_location` (`holiday_date`,`location`),
  KEY `idx_holidays_date` (`holiday_date`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `holidays`
--

LOCK TABLES `holidays` WRITE;
/*!40000 ALTER TABLE `holidays` DISABLE KEYS */;
INSERT INTO `holidays` VALUES (1,'2026-01-01','New Year\'s Day','ALL',0,'2026-10-16 06:00:23'),(2,'2026-05-25','Memorial Day','ALL',0,'2026-10-16 06:00:23'),(3,'2026-07-03','Independence Day (observed)','ALL',0,'2026-10-16 06:00:23'),(4,'2026-09-07','Labor Day','ALL',0,'2026-10-16 06:00:23'),(5,'2026-11-26','Thanksgiving','ALL',0,'2026-10-16 06:00:23'),(6,'2026-12-25','Christmas Day','ALL',0,'2026-10-16 06:00:23');
/*!40000 ALTER TABLE `holidays` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `job_history`
--

DROP TABLE IF EXISTS `job_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `job_history` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `employee_id` int unsigned NOT NULL,
  `change_type` enum('JOINED','PROMOTION','TRANSFER','MANAGER_CHANGE','JOB_CHANGE','STATUS_CHANGE','PROBATION') NOT NULL,
  `effective_date` date NOT NULL,
  `from_designation_id` int unsigned DEFAULT NULL,
  `to_designation_id` int unsigned DEFAULT NULL,
  `from_department_id` int unsigned DEFAULT NULL,
  `to_department_id` int unsigned DEFAULT NULL,
  `from_manager_id` int unsigned DEFAULT NULL,
  `to_manager_id` int unsigned DEFAULT NULL,
  `from_job_title` varchar(120) DEFAULT NULL,
  `to_job_title` varchar(120) DEFAULT NULL,
  `notes` varchar(500) DEFAULT NULL,
  `created_by` int unsigned DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_jh_employee_date` (`employee_id`,`effective_date`),
  CONSTRAINT `fk_jh_employee` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `job_history`
--

LOCK TABLES `job_history` WRITE;
/*!40000 ALTER TABLE `job_history` DISABLE KEYS */;
INSERT INTO `job_history` VALUES (1,1,'JOINED','2015-01-05',NULL,1,NULL,1,NULL,NULL,NULL,'Chief Executive Officer','Seeded joining record',NULL,'2026-10-16 06:00:23'),(2,2,'JOINED','2016-03-01',NULL,2,NULL,2,NULL,1,NULL,'HR Director','Seeded joining record',NULL,'2026-10-16 06:00:23'),(3,3,'JOINED','2016-06-15',NULL,2,NULL,3,NULL,1,NULL,'VP Engineering','Seeded joining record',NULL,'2026-10-16 06:00:23'),(4,4,'JOINED','2018-02-12',NULL,3,NULL,3,NULL,3,NULL,'Engineering Manager','Seeded joining record',NULL,'2026-10-16 06:00:23'),(5,5,'JOINED','2019-08-19',NULL,4,NULL,3,NULL,4,NULL,'Senior Backend Engineer','Seeded joining record',NULL,'2026-10-16 06:00:23'),(6,6,'JOINED','2021-01-11',NULL,5,NULL,3,NULL,4,NULL,'Backend Engineer','Seeded joining record',NULL,'2026-10-16 06:00:23'),(7,7,'JOINED','2022-04-04',NULL,5,NULL,3,NULL,4,NULL,'Backend Engineer','Seeded joining record',NULL,'2026-10-16 06:00:23'),(8,8,'JOINED','2017-09-18',NULL,3,NULL,4,NULL,1,NULL,'Sales Manager','Seeded joining record',NULL,'2026-10-16 06:00:23'),(9,9,'JOINED','2020-02-24',NULL,6,NULL,4,NULL,8,NULL,'Account Executive','Seeded joining record',NULL,'2026-10-16 06:00:23'),(10,10,'JOINED','2022-10-03',NULL,6,NULL,4,NULL,8,NULL,'Account Executive','Seeded joining record',NULL,'2026-10-16 06:00:23'),(11,11,'JOINED','2021-05-17',NULL,6,NULL,2,NULL,2,NULL,'HR Executive','Seeded joining record',NULL,'2026-10-16 06:00:23'),(12,12,'JOINED','2023-01-09',NULL,5,NULL,3,NULL,4,NULL,'QA Engineer','Seeded joining record',NULL,'2026-10-16 06:00:23'),(16,17,'JOINED','2026-11-07',NULL,5,NULL,3,NULL,NULL,NULL,'Engineer','Self-registered',NULL,'2026-11-07 16:43:30');
/*!40000 ALTER TABLE `job_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leave_balance_transactions`
--

DROP TABLE IF EXISTS `leave_balance_transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leave_balance_transactions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `leave_balance_id` bigint unsigned NOT NULL,
  `leave_request_id` bigint unsigned DEFAULT NULL,
  `type` enum('ENTITLEMENT','DEDUCTION','REFUND','ADJUSTMENT') NOT NULL,
  `amount` decimal(6,1) NOT NULL COMMENT 'positive = adds to available, negative = removes',
  `note` varchar(300) DEFAULT NULL,
  `created_by` int unsigned DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_lbt_request_type` (`leave_request_id`,`type`),
  KEY `idx_lbt_balance` (`leave_balance_id`),
  CONSTRAINT `fk_lbt_balance` FOREIGN KEY (`leave_balance_id`) REFERENCES `leave_balances` (`id`),
  CONSTRAINT `fk_lbt_request` FOREIGN KEY (`leave_request_id`) REFERENCES `leave_requests` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_balance_transactions`
--

LOCK TABLES `leave_balance_transactions` WRITE;
/*!40000 ALTER TABLE `leave_balance_transactions` DISABLE KEYS */;
INSERT INTO `leave_balance_transactions` VALUES (1,1,NULL,'ENTITLEMENT',12.0,'Annual entitlement 2026',NULL,'2026-10-16 06:14:23'),(2,2,NULL,'ENTITLEMENT',10.0,'Annual entitlement 2026',NULL,'2026-10-16 06:14:23'),(3,3,NULL,'ENTITLEMENT',18.0,'Annual entitlement 2026',NULL,'2026-10-16 06:14:23'),(4,1,1,'DEDUCTION',-5.0,'Approved leave #1',2,'2026-10-16 06:14:23'),(5,1,1,'REFUND',5.0,'Cancelled leave #1',3,'2026-10-16 06:14:23'),(12,25,NULL,'ENTITLEMENT',12.0,'Annual entitlement 2026',NULL,'2026-11-07 16:43:42'),(13,26,NULL,'ENTITLEMENT',10.0,'Annual entitlement 2026',NULL,'2026-11-07 16:43:42'),(14,27,NULL,'ENTITLEMENT',18.0,'Annual entitlement 2026',NULL,'2026-11-07 16:43:42');
/*!40000 ALTER TABLE `leave_balance_transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leave_balances`
--

DROP TABLE IF EXISTS `leave_balances`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leave_balances` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `employee_id` int unsigned NOT NULL,
  `leave_type_id` int unsigned NOT NULL,
  `year` smallint unsigned NOT NULL,
  `entitled` decimal(6,1) NOT NULL DEFAULT '0.0',
  `adjusted` decimal(6,1) NOT NULL DEFAULT '0.0',
  `used` decimal(6,1) NOT NULL DEFAULT '0.0',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_leave_balances` (`employee_id`,`leave_type_id`,`year`),
  KEY `fk_lb_type` (`leave_type_id`),
  CONSTRAINT `fk_lb_employee` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`),
  CONSTRAINT `fk_lb_type` FOREIGN KEY (`leave_type_id`) REFERENCES `leave_types` (`id`),
  CONSTRAINT `chk_leave_balances_available` CHECK ((((`entitled` + `adjusted`) - `used`) >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=49 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_balances`
--

LOCK TABLES `leave_balances` WRITE;
/*!40000 ALTER TABLE `leave_balances` DISABLE KEYS */;
INSERT INTO `leave_balances` VALUES (1,6,1,2026,12.0,0.0,0.0,'2026-10-16 06:14:23'),(2,6,2,2026,10.0,0.0,0.0,'2026-10-16 06:14:23'),(3,6,3,2026,18.0,0.0,0.0,'2026-10-16 06:14:23'),(25,17,1,2026,12.0,0.0,0.0,'2026-11-07 16:43:42'),(26,17,2,2026,10.0,0.0,0.0,'2026-11-07 16:43:42'),(27,17,3,2026,18.0,0.0,0.0,'2026-11-07 16:43:42');
/*!40000 ALTER TABLE `leave_balances` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leave_policies`
--

DROP TABLE IF EXISTS `leave_policies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leave_policies` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `leave_type_id` int unsigned NOT NULL,
  `annual_entitlement` decimal(5,1) NOT NULL,
  `carry_forward_max` decimal(5,1) NOT NULL DEFAULT '0.0',
  `allow_half_day` tinyint(1) NOT NULL DEFAULT '1',
  `max_consecutive_days` smallint unsigned DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_leave_policies_type` (`leave_type_id`),
  CONSTRAINT `fk_lp_type` FOREIGN KEY (`leave_type_id`) REFERENCES `leave_types` (`id`),
  CONSTRAINT `chk_leave_policies_entitlement` CHECK ((`annual_entitlement` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_policies`
--

LOCK TABLES `leave_policies` WRITE;
/*!40000 ALTER TABLE `leave_policies` DISABLE KEYS */;
INSERT INTO `leave_policies` VALUES (1,1,12.0,0.0,1,5,'2026-10-16 06:00:23'),(2,2,10.0,0.0,1,NULL,'2026-10-16 06:00:23'),(3,3,18.0,10.0,1,NULL,'2026-10-16 06:00:23');
/*!40000 ALTER TABLE `leave_policies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leave_request_documents`
--

DROP TABLE IF EXISTS `leave_request_documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leave_request_documents` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `leave_request_id` bigint unsigned NOT NULL,
  `file_name` varchar(255) NOT NULL,
  `mime_type` varchar(100) NOT NULL,
  `size_bytes` int unsigned NOT NULL,
  `data` longblob NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_lrd_request` (`leave_request_id`),
  CONSTRAINT `fk_lrd_request` FOREIGN KEY (`leave_request_id`) REFERENCES `leave_requests` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_request_documents`
--

LOCK TABLES `leave_request_documents` WRITE;
/*!40000 ALTER TABLE `leave_request_documents` DISABLE KEYS */;
/*!40000 ALTER TABLE `leave_request_documents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leave_requests`
--

DROP TABLE IF EXISTS `leave_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leave_requests` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `employee_id` int unsigned NOT NULL,
  `leave_type_id` int unsigned NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `day_part` enum('FULL_DAY','FIRST_HALF','SECOND_HALF') NOT NULL DEFAULT 'FULL_DAY',
  `days` decimal(5,1) NOT NULL,
  `reason` varchar(1000) NOT NULL,
  `status` enum('PENDING','APPROVED','REJECTED','CANCELLED') NOT NULL DEFAULT 'PENDING',
  `decided_by` int unsigned DEFAULT NULL COMMENT 'employee id of approver/rejector',
  `decided_at` datetime DEFAULT NULL,
  `decision_note` varchar(500) DEFAULT NULL,
  `cancelled_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_lr_type` (`leave_type_id`),
  KEY `fk_lr_decider` (`decided_by`),
  KEY `idx_lr_employee_dates` (`employee_id`,`start_date`,`end_date`),
  KEY `idx_lr_status` (`status`),
  KEY `idx_lr_dates` (`start_date`,`end_date`),
  CONSTRAINT `fk_lr_decider` FOREIGN KEY (`decided_by`) REFERENCES `employees` (`id`),
  CONSTRAINT `fk_lr_employee` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`),
  CONSTRAINT `fk_lr_type` FOREIGN KEY (`leave_type_id`) REFERENCES `leave_types` (`id`),
  CONSTRAINT `chk_leave_requests_dates` CHECK ((`end_date` >= `start_date`)),
  CONSTRAINT `chk_leave_requests_days` CHECK ((`days` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_requests`
--

LOCK TABLES `leave_requests` WRITE;
/*!40000 ALTER TABLE `leave_requests` DISABLE KEYS */;
INSERT INTO `leave_requests` VALUES (1,6,1,'2026-11-09','2026-11-15','FULL_DAY',5.0,'Vacation','CANCELLED',4,'2026-10-16 06:14:23','Enjoy','2026-10-16 06:14:23','2026-10-16 06:14:23','2026-10-16 06:14:23');
/*!40000 ALTER TABLE `leave_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leave_types`
--

DROP TABLE IF EXISTS `leave_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leave_types` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(20) NOT NULL,
  `name` varchar(80) NOT NULL,
  `description` varchar(300) DEFAULT NULL,
  `is_paid` tinyint(1) NOT NULL DEFAULT '1',
  `requires_document` tinyint(1) NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_leave_types_code` (`code`),
  UNIQUE KEY `uq_leave_types_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_types`
--

LOCK TABLES `leave_types` WRITE;
/*!40000 ALTER TABLE `leave_types` DISABLE KEYS */;
INSERT INTO `leave_types` VALUES (1,'CL','Casual Leave','Short-notice personal leave',1,0,1,'2026-10-16 06:00:23'),(2,'SL','Sick Leave','Illness; document needed for 3+ consecutive days (HR policy)',1,0,1,'2026-10-16 06:00:23'),(3,'EL','Earned Leave','Accrued/planned leave, carried forward',1,0,1,'2026-10-16 06:00:23'),(4,'UL','Unpaid Leave','Leave without pay; not balance-limited',0,0,1,'2026-10-16 06:00:23');
/*!40000 ALTER TABLE `leave_types` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int unsigned NOT NULL,
  `type` varchar(40) NOT NULL,
  `title` varchar(150) NOT NULL,
  `message` varchar(500) NOT NULL,
  `ref_type` varchar(40) DEFAULT NULL,
  `ref_id` bigint unsigned DEFAULT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT '0',
  `read_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notifications_user_read` (`user_id`,`is_read`,`created_at`),
  CONSTRAINT `fk_notifications_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (1,2,'LEAVE_APPLIED','New leave request','Sofia Rossi requested 5 day(s) of Casual Leave (2026-11-09 to 2026-11-15)','leave_request',1,0,NULL,'2026-10-16 06:14:23'),(2,3,'LEAVE_APPROVED','Leave approved','Your Casual Leave request (2026-11-09 to 2026-11-15) was approved: Enjoy','leave_request',1,0,NULL,'2026-10-16 06:14:23'),(3,2,'LEAVE_CANCELLED','Leave cancelled','Sofia Rossi\'s Casual Leave request (2026-11-09 to 2026-11-15) was cancelled','leave_request',1,0,NULL,'2026-10-16 06:14:23'),(7,1,'ONBOARDING','New self-registration','ABHI SHEK registered (EMP-1013)','employee',17,0,NULL,'2026-11-07 16:43:30');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int unsigned NOT NULL,
  `token_hash` char(64) NOT NULL,
  `expires_at` datetime NOT NULL,
  `used_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_password_reset_hash` (`token_hash`),
  KEY `idx_prt_user` (`user_id`),
  CONSTRAINT `fk_prt_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `refresh_tokens`
--

DROP TABLE IF EXISTS `refresh_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `refresh_tokens` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int unsigned NOT NULL,
  `token_hash` char(64) NOT NULL,
  `family_id` char(36) NOT NULL,
  `expires_at` datetime NOT NULL,
  `revoked_at` datetime DEFAULT NULL,
  `replaced_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_refresh_tokens_hash` (`token_hash`),
  KEY `idx_refresh_user` (`user_id`),
  KEY `idx_refresh_family` (`family_id`),
  KEY `idx_refresh_expires` (`expires_at`),
  CONSTRAINT `fk_refresh_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `refresh_tokens`
--

LOCK TABLES `refresh_tokens` WRITE;
/*!40000 ALTER TABLE `refresh_tokens` DISABLE KEYS */;
INSERT INTO `refresh_tokens` VALUES (9,7,'2a6b098aba13903c57dc91cff22d76b30102ddf324d1978abba228c6c63b8b2c','be63d8c7-f1f2-453d-9085-e5623a113e3c','2026-11-14 16:43:42','2026-11-07 16:58:43',12,'2026-11-07 16:43:42'),(10,7,'ab24a050664a94c786a5b0b0fa23e2137ac3fbb1f8f52189cac5d907a4681bd2','a8102d30-28fc-4747-8ef8-848d2607cff8','2026-11-14 16:46:00','2026-11-07 17:22:30',15,'2026-11-07 16:46:00'),(11,7,'df2b4b3220c8409b73112118944ba760002c5f3d8d787e0012fb4eb35938d671','042be697-1f6f-40ec-bb57-7fd6d2c1fd91','2026-11-14 16:48:36','2026-11-07 16:49:19',NULL,'2026-11-07 16:48:36'),(12,7,'f0e637f9567ae17b1867d05fabfaccf26d60f0d023610de9d9f790e39cb2c320','be63d8c7-f1f2-453d-9085-e5623a113e3c','2026-11-14 16:58:43','2026-11-07 17:14:31',13,'2026-11-07 16:58:43'),(13,7,'741a0210ede8a5f657672fcf53c9cc50c82dc8270d9bccb79ea86d81f0de820d','be63d8c7-f1f2-453d-9085-e5623a113e3c','2026-11-14 17:14:31','2026-11-07 17:22:29',14,'2026-11-07 17:14:31'),(14,7,'54116578a2b8d6de82d1a512bf62839f80fcc0356528ca91b934dc1674a54bd5','be63d8c7-f1f2-453d-9085-e5623a113e3c','2026-11-14 17:22:29','2026-11-08 04:27:06',16,'2026-11-07 17:22:29'),(15,7,'e3d29f281c5659b862392baa3355313b21360b21b7ac1e82cc3d43eaf6ae11ef','a8102d30-28fc-4747-8ef8-848d2607cff8','2026-11-14 17:22:30',NULL,NULL,'2026-11-07 17:22:30'),(16,7,'b00d0d83937c89f491af0aea1ddf582e1cf1c61994d43176014104e0a785ef42','be63d8c7-f1f2-453d-9085-e5623a113e3c','2026-11-15 04:27:06',NULL,NULL,'2026-11-08 04:27:06');
/*!40000 ALTER TABLE `refresh_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `id` tinyint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(30) NOT NULL,
  `description` varchar(200) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_roles_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'SUPER_ADMIN','Full system access'),(2,'HR_ADMIN','Manages employees, attendance, leave and reports'),(3,'MANAGER','Views team data and approves team leave'),(4,'EMPLOYEE','Self-service access');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `teams`
--

DROP TABLE IF EXISTS `teams`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `teams` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `department_id` int unsigned NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` varchar(500) DEFAULT NULL,
  `lead_employee_id` int unsigned DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_teams_department_name` (`department_id`,`name`),
  KEY `fk_teams_lead` (`lead_employee_id`),
  CONSTRAINT `fk_teams_department` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  CONSTRAINT `fk_teams_lead` FOREIGN KEY (`lead_employee_id`) REFERENCES `employees` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `teams`
--

LOCK TABLES `teams` WRITE;
/*!40000 ALTER TABLE `teams` DISABLE KEYS */;
INSERT INTO `teams` VALUES (1,3,'Platform','Backend and infrastructure',NULL,1,'2026-10-16 06:00:23','2026-10-16 06:00:23'),(2,3,'Quality','QA and release',NULL,1,'2026-10-16 06:00:23','2026-10-16 06:00:23'),(3,4,'Enterprise Sales','Enterprise accounts',NULL,1,'2026-10-16 06:00:23','2026-10-16 06:00:23');
/*!40000 ALTER TABLE `teams` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `employee_id` int unsigned DEFAULT NULL,
  `username` varchar(30) DEFAULT NULL,
  `email` varchar(190) NOT NULL,
  `password_hash` varchar(100) NOT NULL,
  `role_id` tinyint unsigned NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `last_login_at` datetime DEFAULT NULL,
  `password_changed_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  UNIQUE KEY `uq_users_employee` (`employee_id`),
  UNIQUE KEY `uq_users_username` (`username`),
  KEY `fk_users_role` (`role_id`),
  CONSTRAINT `fk_users_employee` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`),
  CONSTRAINT `fk_users_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,13,NULL,'admin@ems.example','$2b$12$kYRIW3EAMWHf/tfSHlZXcOgTbdFiItsrjUqwvb2mpo1iQqwONWS3y',1,1,'2026-10-16 06:14:22','2026-10-16 06:13:55','2026-10-16 06:13:55','2026-10-16 06:14:22'),(2,4,NULL,'maria.lopez@example.com','$2b$12$.WcP65/TKrufqv3AKw4DF.nIT/8vXSmeQkZggstZXpA.wxOwn0gCW',3,1,'2026-10-16 06:14:23','2026-10-16 06:14:23','2026-10-16 06:14:23','2026-10-16 06:14:23'),(3,6,NULL,'sofia.rossi@example.com','$2b$12$wSln6H1o5LQWUNGCx1g9K.12useye2gMJ3Qngbvyp5DvXGwvv90pi',4,1,'2026-10-16 06:14:23','2026-10-16 06:14:23','2026-10-16 06:14:23','2026-10-16 06:14:23'),(7,17,'abhig','abhig@gmail.com','$2b$12$umO5CjxVYfxkWSXHD6cC1ua43BezNiQSxlL/YZva/paWylq2cSNGy',4,1,'2026-11-07 16:48:36','2026-11-07 16:43:30','2026-11-07 16:43:30','2026-11-07 16:48:36');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `v_department_headcount`
--

DROP TABLE IF EXISTS `v_department_headcount`;
/*!50001 DROP VIEW IF EXISTS `v_department_headcount`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `v_department_headcount` AS SELECT 
 1 AS `department_id`,
 1 AS `code`,
 1 AS `name`,
 1 AS `is_active`,
 1 AS `headcount`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `v_leave_balance_available`
--

DROP TABLE IF EXISTS `v_leave_balance_available`;
/*!50001 DROP VIEW IF EXISTS `v_leave_balance_available`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `v_leave_balance_available` AS SELECT 
 1 AS `balance_id`,
 1 AS `employee_id`,
 1 AS `leave_type_id`,
 1 AS `leave_type_code`,
 1 AS `leave_type_name`,
 1 AS `year`,
 1 AS `entitled`,
 1 AS `adjusted`,
 1 AS `used`,
 1 AS `available`*/;
SET character_set_client = @saved_cs_client;

--
-- Table structure for table `weekly_offs`
--

DROP TABLE IF EXISTS `weekly_offs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `weekly_offs` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `location` varchar(100) NOT NULL DEFAULT 'ALL',
  `day_of_week` tinyint unsigned NOT NULL COMMENT '0=Sunday .. 6=Saturday',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_weekly_offs` (`location`,`day_of_week`),
  CONSTRAINT `chk_weekly_offs_dow` CHECK ((`day_of_week` between 0 and 6))
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `weekly_offs`
--

LOCK TABLES `weekly_offs` WRITE;
/*!40000 ALTER TABLE `weekly_offs` DISABLE KEYS */;
INSERT INTO `weekly_offs` VALUES (1,'ALL',0),(2,'ALL',6);
/*!40000 ALTER TABLE `weekly_offs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'ems_expressjs'
--

--
-- Dumping routines for database 'ems_expressjs'
--

--
-- Current Database: `ems_expressjs`
--

USE `ems_expressjs`;

--
-- Final view structure for view `v_department_headcount`
--

/*!50001 DROP VIEW IF EXISTS `v_department_headcount`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_unicode_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`ems`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_department_headcount` AS select `d`.`id` AS `department_id`,`d`.`code` AS `code`,`d`.`name` AS `name`,`d`.`is_active` AS `is_active`,count(`e`.`id`) AS `headcount` from (`departments` `d` left join `employees` `e` on(((`e`.`department_id` = `d`.`id`) and (`e`.`status` = 'ACTIVE')))) group by `d`.`id`,`d`.`code`,`d`.`name`,`d`.`is_active` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_leave_balance_available`
--

/*!50001 DROP VIEW IF EXISTS `v_leave_balance_available`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_unicode_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`ems`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_leave_balance_available` AS select `lb`.`id` AS `balance_id`,`lb`.`employee_id` AS `employee_id`,`lb`.`leave_type_id` AS `leave_type_id`,`lt`.`code` AS `leave_type_code`,`lt`.`name` AS `leave_type_name`,`lb`.`year` AS `year`,`lb`.`entitled` AS `entitled`,`lb`.`adjusted` AS `adjusted`,`lb`.`used` AS `used`,((`lb`.`entitled` + `lb`.`adjusted`) - `lb`.`used`) AS `available` from (`leave_balances` `lb` join `leave_types` `lt` on((`lt`.`id` = `lb`.`leave_type_id`))) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-25 17:59:33
