-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: hr_employee_db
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
-- Current Database: `hr_employee_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `hr_employee_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `hr_employee_db`;

--
-- Table structure for table `audit_history`
--

DROP TABLE IF EXISTS `audit_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_history` (
  `id` varchar(36) NOT NULL,
  `action` varchar(60) NOT NULL,
  `correlation_id` varchar(64) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `entity_id` varchar(64) NOT NULL,
  `entity_type` varchar(80) NOT NULL,
  `new_value` mediumtext,
  `previous_value` mediumtext,
  `user_id` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_audit_entity` (`entity_type`,`entity_id`),
  KEY `idx_audit_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_history`
--

LOCK TABLES `audit_history` WRITE;
/*!40000 ALTER TABLE `audit_history` DISABLE KEYS */;
INSERT INTO `audit_history` VALUES ('28ef487d-a082-48cc-aac0-ef7517393402','SAVED','57d25293-7750-4951-982c-09f8c27f9247','2026-11-25 08:53:54.253483','e9236afa-9335-4c13-820c-c859502d9a66','EmployeeBankDetail','{\"id\":\"e9236afa-9335-4c13-820c-c859502d9a66\",\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"bankName\":\"HDFC\",\"accountHolderName\":\"Rahul Verma\",\"accountNumberMasked\":\"********9012\",\"ifscMasked\":\"*******1234\",\"accountType\":\"SALARY\",\"updatedAt\":\"2026-11-25T08:53:54.251675445Z\"}','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','superadmin'),('6e37bde3-04bd-420a-93bc-fe6f4cd0bdaf','STATUS_CHANGED_BY_EXIT','05d2cd51-5c1e-4e86-a4b4-6865ee775838','2026-11-25 09:49:50.032985','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','Employee','RESIGNED','ON_NOTICE','system'),('7935c05c-1340-4f5e-bbdb-bf6d9306181c','ONBOARDED','e0e49462-40e0-4606-a16b-cb9e577cd86d','2026-11-25 08:53:38.515819','157eaa40-a3e5-44d6-926c-96e6417eeed6','Employee','{\"id\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"employeeCode\":\"EMP00001\",\"firstName\":\"Priya\",\"lastName\":\"Sharma\",\"fullName\":\"Priya Sharma\",\"workEmail\":\"priya.sharma@acme.test\",\"gender\":\"FEMALE\",\"joiningDate\":\"2025-01-15\",\"employmentType\":\"FULL_TIME\",\"status\":\"ACTIVE\",\"departmentId\":\"881f0ced-284f-487a-8bb3-e632adf6227a\",\"designationId\":\"d4218733-bba9-4be5-aa90-73a783674d3f\",\"locationId\":\"c7079255-d271-40f1-a782-a0c0aa2ac35d\",\"jobGradeId\":\"de200c13-85c3-4715-940b-f1ae201ca3a0\",\"noticePeriodDays\":60,\"panMasked\":\"******234F\",\"contact\":{\"phone\":\"+91 9876543210\"},\"version\":0,\"createdAt\":\"2026-11-25T08:53:38.425972026Z\",\"updatedAt\":\"2026-11-25T08:53:38.425972026Z\"}',NULL,'superadmin'),('8b559923-349e-4dee-a15c-a857169d74d0','STATUS_CHANGED','9739fd54-891d-43ab-b71a-e4d0dbe155cd','2026-11-25 08:53:54.186448','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','Employee','ACTIVE','INACTIVE','superadmin'),('a1d4db77-278d-4535-a439-952b98b58bc0','STATUS_CHANGED','c4fb8c93-56dc-4018-a965-af4705bc8b79','2026-11-25 08:53:54.127450','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','Employee','INACTIVE','ACTIVE','superadmin'),('cb36f326-1cc8-47c3-8bca-8ac961d59b4b','STATUS_CHANGED_BY_EXIT','e4d61a07-1884-4e2a-afba-c31d589ee380','2026-11-25 09:49:48.230979','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','Employee','ON_NOTICE','ACTIVE','system'),('ea9a3b2d-5627-4a14-9f5e-53f8911d49a7','ONBOARDED','57b83a90-113b-49a6-87d5-2aecc25f3226','2026-11-25 08:53:38.756990','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','Employee','{\"id\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"employeeCode\":\"EMP00002\",\"firstName\":\"Rahul\",\"lastName\":\"Verma\",\"fullName\":\"Rahul Verma\",\"workEmail\":\"rahul.verma@acme.test\",\"gender\":\"MALE\",\"joiningDate\":\"2025-06-01\",\"employmentType\":\"FULL_TIME\",\"status\":\"ACTIVE\",\"departmentId\":\"881f0ced-284f-487a-8bb3-e632adf6227a\",\"designationId\":\"dd36c820-c3d9-4c3c-8489-555a26c572d6\",\"locationId\":\"c7079255-d271-40f1-a782-a0c0aa2ac35d\",\"managerId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"noticePeriodDays\":60,\"contact\":{},\"version\":0,\"createdAt\":\"2026-11-25T08:53:38.744597116Z\",\"updatedAt\":\"2026-11-25T08:53:38.744597116Z\"}',NULL,'superadmin');
/*!40000 ALTER TABLE `audit_history` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`abhig`@`localhost`*/ /*!50003 TRIGGER `trg_audit_history_no_update` BEFORE UPDATE ON `audit_history` FOR EACH ROW BEGIN
  SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'audit_history is append-only: UPDATE is not allowed';
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`abhig`@`localhost`*/ /*!50003 TRIGGER `trg_audit_history_no_delete` BEFORE DELETE ON `audit_history` FOR EACH ROW BEGIN
  SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'audit_history is append-only: DELETE is not allowed';
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `emergency_contacts`
--

DROP TABLE IF EXISTS `emergency_contacts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `emergency_contacts` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `alternate_phone` varchar(20) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `name` varchar(120) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `is_primary` bit(1) NOT NULL,
  `relationship` varchar(50) NOT NULL,
  `employee_id` varchar(36) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKdllve8ih07ir0a3ng8o5ubj4w` (`employee_id`),
  CONSTRAINT `FKdllve8ih07ir0a3ng8o5ubj4w` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `emergency_contacts`
--

LOCK TABLES `emergency_contacts` WRITE;
/*!40000 ALTER TABLE `emergency_contacts` DISABLE KEYS */;
/*!40000 ALTER TABLE `emergency_contacts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employee_addresses`
--

DROP TABLE IF EXISTS `employee_addresses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employee_addresses` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `city` varchar(80) NOT NULL,
  `country` varchar(80) NOT NULL,
  `line1` varchar(150) NOT NULL,
  `line2` varchar(150) DEFAULT NULL,
  `postal_code` varchar(15) DEFAULT NULL,
  `is_primary` bit(1) NOT NULL,
  `state` varchar(80) DEFAULT NULL,
  `type` enum('CURRENT','MAILING','OFFICE','PERMANENT') NOT NULL,
  `employee_id` varchar(36) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FK4kelvir0i8vgoydc61kl4jpgv` (`employee_id`),
  CONSTRAINT `FK4kelvir0i8vgoydc61kl4jpgv` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employee_addresses`
--

LOCK TABLES `employee_addresses` WRITE;
/*!40000 ALTER TABLE `employee_addresses` DISABLE KEYS */;
/*!40000 ALTER TABLE `employee_addresses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employee_bank_details`
--

DROP TABLE IF EXISTS `employee_bank_details`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employee_bank_details` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `account_holder_name` varchar(120) NOT NULL,
  `account_number` varchar(200) NOT NULL,
  `account_type` varchar(20) DEFAULT NULL,
  `bank_name` varchar(120) NOT NULL,
  `branch` varchar(120) DEFAULT NULL,
  `employee_id` varchar(36) DEFAULT NULL,
  `ifsc_code` varchar(200) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKlubeqplhmxo40vv4ao87yptj2` (`employee_id`),
  CONSTRAINT `FKlubeqplhmxo40vv4ao87yptj2` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employee_bank_details`
--

LOCK TABLES `employee_bank_details` WRITE;
/*!40000 ALTER TABLE `employee_bank_details` DISABLE KEYS */;
INSERT INTO `employee_bank_details` VALUES ('e9236afa-9335-4c13-820c-c859502d9a66','2026-11-25 08:53:54.251675','superadmin','2026-11-25 08:53:54.251675','superadmin','Rahul Verma','Qwlz47xiBDb7/cKT1RfkPF5To21RoMNaBqrIZMYsrG9zqkPftMtgNw==','SALARY','HDFC',NULL,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','pV5pnsMBKqZ8qFO+Qja0gsUbcFqzzgJO0TSYR+6BAKUTK6qkLFWr');
/*!40000 ALTER TABLE `employee_bank_details` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employee_education`
--

DROP TABLE IF EXISTS `employee_education`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employee_education` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `degree` varchar(120) NOT NULL,
  `employee_id` varchar(36) DEFAULT NULL,
  `end_year` int DEFAULT NULL,
  `field_of_study` varchar(120) DEFAULT NULL,
  `grade` varchar(40) DEFAULT NULL,
  `institution` varchar(200) NOT NULL,
  `start_year` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKp4wlgwluyoknphmwhgn2o5pks` (`employee_id`),
  CONSTRAINT `FKp4wlgwluyoknphmwhgn2o5pks` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`),
  CONSTRAINT `chk_education_years` CHECK (((`end_year` is null) or (`start_year` is null) or (`end_year` >= `start_year`)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employee_education`
--

LOCK TABLES `employee_education` WRITE;
/*!40000 ALTER TABLE `employee_education` DISABLE KEYS */;
/*!40000 ALTER TABLE `employee_education` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employee_experience`
--

DROP TABLE IF EXISTS `employee_experience`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employee_experience` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `company` varchar(150) NOT NULL,
  `description` varchar(500) DEFAULT NULL,
  `employee_id` varchar(36) NOT NULL,
  `end_date` date DEFAULT NULL,
  `job_title` varchar(120) NOT NULL,
  `start_date` date NOT NULL,
  `verified` bit(1) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_experience_employee` (`employee_id`),
  CONSTRAINT `chk_experience_dates` CHECK (((`end_date` is null) or (`end_date` >= `start_date`)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employee_experience`
--

LOCK TABLES `employee_experience` WRITE;
/*!40000 ALTER TABLE `employee_experience` DISABLE KEYS */;
/*!40000 ALTER TABLE `employee_experience` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employee_sequence`
--

DROP TABLE IF EXISTS `employee_sequence`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employee_sequence` (
  `id` int NOT NULL,
  `next_value` bigint NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employee_sequence`
--

LOCK TABLES `employee_sequence` WRITE;
/*!40000 ALTER TABLE `employee_sequence` DISABLE KEYS */;
INSERT INTO `employee_sequence` VALUES (1,3);
/*!40000 ALTER TABLE `employee_sequence` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employee_status_history`
--

DROP TABLE IF EXISTS `employee_status_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employee_status_history` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `changed_at` datetime(6) NOT NULL,
  `changed_by` varchar(100) DEFAULT NULL,
  `employee_id` varchar(36) NOT NULL,
  `new_status` varchar(15) NOT NULL,
  `old_status` varchar(15) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_status_history_employee` (`employee_id`,`changed_at`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employee_status_history`
--

LOCK TABLES `employee_status_history` WRITE;
/*!40000 ALTER TABLE `employee_status_history` DISABLE KEYS */;
INSERT INTO `employee_status_history` VALUES (1,'2026-11-25 14:23:54.113245','superadmin','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','INACTIVE','ACTIVE'),(2,'2026-11-25 14:23:54.178309','superadmin','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','ACTIVE','INACTIVE'),(3,'2026-11-25 15:19:48.217441','system','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','ON_NOTICE','ACTIVE'),(4,'2026-11-25 15:19:50.016503','system','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','RESIGNED','ON_NOTICE');
/*!40000 ALTER TABLE `employee_status_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employees`
--

DROP TABLE IF EXISTS `employees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employees` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `deleted` bit(1) NOT NULL,
  `deleted_at` datetime(6) DEFAULT NULL,
  `blood_group` varchar(5) DEFAULT NULL,
  `confirmation_date` date DEFAULT NULL,
  `alternate_phone` varchar(20) DEFAULT NULL,
  `personal_email` varchar(150) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `date_of_birth` date DEFAULT NULL,
  `department_id` varchar(36) NOT NULL,
  `designation_id` varchar(36) NOT NULL,
  `employee_code` varchar(20) NOT NULL,
  `employment_type` enum('CONTRACT','FULL_TIME','INTERN','PART_TIME') NOT NULL,
  `exit_date` date DEFAULT NULL,
  `first_name` varchar(80) NOT NULL,
  `gender` enum('FEMALE','MALE','OTHER','UNDISCLOSED') DEFAULT NULL,
  `job_grade_id` varchar(36) DEFAULT NULL,
  `joining_date` date NOT NULL,
  `last_name` varchar(80) NOT NULL,
  `location_id` varchar(36) NOT NULL,
  `manager_id` varchar(36) DEFAULT NULL,
  `marital_status` enum('DIVORCED','MARRIED','SINGLE','WIDOWED') DEFAULT NULL,
  `middle_name` varchar(80) DEFAULT NULL,
  `national_id` varchar(200) DEFAULT NULL,
  `nationality` varchar(60) DEFAULT NULL,
  `notice_period_days` int NOT NULL,
  `pan_number` varchar(200) DEFAULT NULL,
  `status` enum('ACTIVE','INACTIVE','ON_NOTICE','RESIGNED','TERMINATED') NOT NULL,
  `version` bigint NOT NULL,
  `work_email` varchar(150) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_employee_code` (`employee_code`),
  UNIQUE KEY `uk_employee_work_email` (`work_email`),
  KEY `idx_employee_manager` (`manager_id`),
  KEY `idx_employee_department` (`department_id`),
  KEY `idx_employee_status` (`status`),
  KEY `idx_employee_name` (`last_name`,`first_name`),
  CONSTRAINT `chk_employee_confirmation` CHECK (((`confirmation_date` is null) or (`confirmation_date` >= `joining_date`))),
  CONSTRAINT `chk_employee_notice_period` CHECK ((`notice_period_days` between 0 and 365))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employees`
--

LOCK TABLES `employees` WRITE;
/*!40000 ALTER TABLE `employees` DISABLE KEYS */;
INSERT INTO `employees` VALUES ('157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 08:53:38.425972','superadmin','2026-11-25 08:53:38.425972','superadmin',0x00,NULL,NULL,NULL,NULL,NULL,'+91 9876543210',NULL,'881f0ced-284f-487a-8bb3-e632adf6227a','d4218733-bba9-4be5-aa90-73a783674d3f','EMP00001','FULL_TIME',NULL,'Priya','FEMALE','de200c13-85c3-4715-940b-f1ae201ca3a0','2025-01-15','Sharma','c7079255-d271-40f1-a782-a0c0aa2ac35d',NULL,NULL,NULL,NULL,NULL,60,'QXuQLUgTboAaQ8PS6AGe/7+Ze/+yaGPPUpNfY/0xIhcnuZkF014=','ACTIVE',0,'priya.sharma@acme.test'),('bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-11-25 08:53:38.744597','superadmin','2026-11-25 09:49:49.982366','system',0x00,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'881f0ced-284f-487a-8bb3-e632adf6227a','dd36c820-c3d9-4c3c-8489-555a26c572d6','EMP00002','FULL_TIME','2026-12-30','Rahul','MALE',NULL,'2025-06-01','Verma','c7079255-d271-40f1-a782-a0c0aa2ac35d','157eaa40-a3e5-44d6-926c-96e6417eeed6',NULL,NULL,NULL,NULL,60,NULL,'RESIGNED',4,'rahul.verma@acme.test');
/*!40000 ALTER TABLE `employees` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`abhig`@`localhost`*/ /*!50003 TRIGGER `trg_employee_status_history` AFTER UPDATE ON `employees` FOR EACH ROW BEGIN
  IF NOT (OLD.status <=> NEW.status) THEN
    INSERT INTO employee_status_history (employee_id, old_status, new_status, changed_at, changed_by)
    VALUES (NEW.id, OLD.status, NEW.status, UTC_TIMESTAMP(6), NEW.updated_by);
  END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `employment_history`
--

DROP TABLE IF EXISTS `employment_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employment_history` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `change_type` enum('DETAILS_UPDATE','JOINED','MANAGER_CHANGE','PROMOTION','STATUS_CHANGE','TRANSFER') NOT NULL,
  `effective_date` date NOT NULL,
  `employee_id` varchar(36) NOT NULL,
  `from_value` varchar(500) DEFAULT NULL,
  `reason` varchar(300) DEFAULT NULL,
  `to_value` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_history_employee` (`employee_id`,`effective_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employment_history`
--

LOCK TABLES `employment_history` WRITE;
/*!40000 ALTER TABLE `employment_history` DISABLE KEYS */;
INSERT INTO `employment_history` VALUES ('5fba4992-93da-446a-ad8e-f534b5c68df3','2026-11-25 08:53:54.115293','superadmin','2026-11-25 08:53:54.115293','superadmin','STATUS_CHANGE','2026-11-25','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','ACTIVE','leave of absence','INACTIVE'),('ab978841-3aaf-43c3-8281-5aad329b15cd','2026-11-25 08:53:54.180071','superadmin','2026-11-25 08:53:54.180071','superadmin','STATUS_CHANGE','2026-11-25','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','INACTIVE',NULL,'ACTIVE'),('b46e3789-3b93-4ba0-afe8-990cd20c07b5','2026-11-25 08:53:38.745628','superadmin','2026-11-25 08:53:38.745628','superadmin','JOINED','2025-06-01','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9',NULL,'Onboarded','dd36c820-c3d9-4c3c-8489-555a26c572d6'),('e21d6cc2-6d35-484f-8661-b5a224092cd9','2026-11-25 09:49:50.021992','system','2026-11-25 09:49:50.021992','system','STATUS_CHANGE','2026-12-30','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','ON_NOTICE','Exit workflow','RESIGNED'),('f085f5fb-e3c4-41d6-8f80-156ea9dad279','2026-11-25 08:53:38.443957','superadmin','2026-11-25 08:53:38.443957','superadmin','JOINED','2025-01-15','157eaa40-a3e5-44d6-926c-96e6417eeed6',NULL,'Onboarded','d4218733-bba9-4be5-aa90-73a783674d3f'),('f3d8e46f-4e0d-4580-820b-ee9d7b3469eb','2026-11-25 09:49:48.219974','system','2026-11-25 09:49:48.219974','system','STATUS_CHANGE','2026-11-25','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','ACTIVE','Exit workflow','ON_NOTICE');
/*!40000 ALTER TABLE `employment_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `flyway_schema_history`
--

DROP TABLE IF EXISTS `flyway_schema_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `flyway_schema_history` (
  `installed_rank` int NOT NULL,
  `version` varchar(50) DEFAULT NULL,
  `description` varchar(200) NOT NULL,
  `type` varchar(20) NOT NULL,
  `script` varchar(1000) NOT NULL,
  `checksum` int DEFAULT NULL,
  `installed_by` varchar(100) NOT NULL,
  `installed_on` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `execution_time` int NOT NULL,
  `success` tinyint(1) NOT NULL,
  PRIMARY KEY (`installed_rank`),
  KEY `flyway_schema_history_s_idx` (`success`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `flyway_schema_history`
--

LOCK TABLES `flyway_schema_history` WRITE;
/*!40000 ALTER TABLE `flyway_schema_history` DISABLE KEYS */;
INSERT INTO `flyway_schema_history` VALUES (1,'1','baseline schema','SQL','V1__baseline_schema.sql',-28303995,'abhig','2026-11-25 08:50:27',1078,1),(2,'2','audit protection','SQL','V2__audit_protection.sql',-1996533736,'abhig','2026-11-25 08:50:27',76,1),(3,'3','functions triggers views','SQL','V3__functions_triggers_views.sql',17965533,'abhig','2026-11-25 08:50:29',1114,1),(4,'4','status trigger utc','SQL','V4__status_trigger_utc.sql',-939499245,'abhig','2026-11-25 10:31:57',263,1);
/*!40000 ALTER TABLE `flyway_schema_history` ENABLE KEYS */;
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
  `event_key` varchar(100) DEFAULT NULL,
  `payload` mediumtext NOT NULL,
  `sent_at` datetime(6) DEFAULT NULL,
  `topic` varchar(150) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_outbox_unsent` (`sent_at`,`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outbox_events`
--

LOCK TABLES `outbox_events` WRITE;
/*!40000 ALTER TABLE `outbox_events` DISABLE KEYS */;
INSERT INTO `outbox_events` VALUES (1,1,'2026-11-25 08:53:38.445467','157eaa40-a3e5-44d6-926c-96e6417eeed6','{\"metadata\":{\"eventId\":\"d240af18-a7ed-4fcc-8a42-cfcedce9005d\",\"eventType\":\"employee.created\",\"version\":1,\"timestamp\":\"2026-11-25T08:53:38.444720480Z\",\"correlationId\":\"e0e49462-40e0-4606-a16b-cb9e577cd86d\",\"sourceService\":\"hr-employee-service\"},\"employeeId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"employeeCode\":\"EMP00001\",\"firstName\":\"Priya\",\"lastName\":\"Sharma\",\"workEmail\":\"priya.sharma@acme.test\",\"departmentId\":\"881f0ced-284f-487a-8bb3-e632adf6227a\",\"designationId\":\"d4218733-bba9-4be5-aa90-73a783674d3f\",\"locationId\":\"c7079255-d271-40f1-a782-a0c0aa2ac35d\",\"jobGradeId\":\"de200c13-85c3-4715-940b-f1ae201ca3a0\",\"joiningDate\":\"2025-01-15\",\"status\":\"ACTIVE\"}','2026-11-25 08:53:38.748960','employee.created'),(2,1,'2026-11-25 08:53:38.745925','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"ec208afb-0144-4fc5-a196-c9f02f852e2b\",\"eventType\":\"employee.created\",\"version\":1,\"timestamp\":\"2026-11-25T08:53:38.745864370Z\",\"correlationId\":\"57b83a90-113b-49a6-87d5-2aecc25f3226\",\"sourceService\":\"hr-employee-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"employeeCode\":\"EMP00002\",\"firstName\":\"Rahul\",\"lastName\":\"Verma\",\"workEmail\":\"rahul.verma@acme.test\",\"departmentId\":\"881f0ced-284f-487a-8bb3-e632adf6227a\",\"designationId\":\"dd36c820-c3d9-4c3c-8489-555a26c572d6\",\"locationId\":\"c7079255-d271-40f1-a782-a0c0aa2ac35d\",\"managerId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"joiningDate\":\"2025-06-01\",\"status\":\"ACTIVE\"}','2026-11-25 08:53:38.797660','employee.created'),(3,1,'2026-11-25 08:53:54.116033','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"953437ce-7d13-4940-98e6-e05c40d5719f\",\"eventType\":\"employee.updated\",\"version\":1,\"timestamp\":\"2026-11-25T08:53:54.115941254Z\",\"correlationId\":\"c4fb8c93-56dc-4018-a965-af4705bc8b79\",\"sourceService\":\"hr-employee-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"employeeCode\":\"EMP00002\",\"fullName\":\"Rahul Verma\",\"workEmail\":\"rahul.verma@acme.test\",\"departmentId\":\"881f0ced-284f-487a-8bb3-e632adf6227a\",\"designationId\":\"dd36c820-c3d9-4c3c-8489-555a26c572d6\",\"locationId\":\"c7079255-d271-40f1-a782-a0c0aa2ac35d\",\"managerId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"status\":\"INACTIVE\",\"changedFields\":[\"status\"]}','2026-11-25 08:53:54.144385','employee.updated'),(4,1,'2026-11-25 08:53:54.180451','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"a4094e8b-932c-4312-8de7-b8a3d204c050\",\"eventType\":\"employee.updated\",\"version\":1,\"timestamp\":\"2026-11-25T08:53:54.180371583Z\",\"correlationId\":\"9739fd54-891d-43ab-b71a-e4d0dbe155cd\",\"sourceService\":\"hr-employee-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"employeeCode\":\"EMP00002\",\"fullName\":\"Rahul Verma\",\"workEmail\":\"rahul.verma@acme.test\",\"departmentId\":\"881f0ced-284f-487a-8bb3-e632adf6227a\",\"designationId\":\"dd36c820-c3d9-4c3c-8489-555a26c572d6\",\"locationId\":\"c7079255-d271-40f1-a782-a0c0aa2ac35d\",\"managerId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"status\":\"ACTIVE\",\"changedFields\":[\"status\"]}','2026-11-25 08:53:54.198577','employee.updated'),(5,1,'2026-11-25 09:49:48.220482','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"6506ffa4-4c4d-4d49-a1b4-d854ebbed4ea\",\"eventType\":\"employee.updated\",\"version\":1,\"timestamp\":\"2026-11-25T09:49:48.220365540Z\",\"correlationId\":\"e4d61a07-1884-4e2a-afba-c31d589ee380\",\"sourceService\":\"hr-employee-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"employeeCode\":\"EMP00002\",\"fullName\":\"Rahul Verma\",\"workEmail\":\"rahul.verma@acme.test\",\"departmentId\":\"881f0ced-284f-487a-8bb3-e632adf6227a\",\"designationId\":\"dd36c820-c3d9-4c3c-8489-555a26c572d6\",\"locationId\":\"c7079255-d271-40f1-a782-a0c0aa2ac35d\",\"managerId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"status\":\"ON_NOTICE\",\"changedFields\":[\"status\"]}','2026-11-25 09:49:48.284057','employee.updated'),(6,1,'2026-11-25 09:49:50.022459','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"5f84c234-31f7-4306-8de8-9ba9fc8a1622\",\"eventType\":\"employee.updated\",\"version\":1,\"timestamp\":\"2026-11-25T09:49:50.022365540Z\",\"correlationId\":\"05d2cd51-5c1e-4e86-a4b4-6865ee775838\",\"sourceService\":\"hr-employee-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"employeeCode\":\"EMP00002\",\"fullName\":\"Rahul Verma\",\"workEmail\":\"rahul.verma@acme.test\",\"departmentId\":\"881f0ced-284f-487a-8bb3-e632adf6227a\",\"designationId\":\"dd36c820-c3d9-4c3c-8489-555a26c572d6\",\"locationId\":\"c7079255-d271-40f1-a782-a0c0aa2ac35d\",\"managerId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"status\":\"RESIGNED\",\"changedFields\":[\"status\"]}','2026-11-25 09:49:50.054607','employee.updated');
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
  `consumer` varchar(120) NOT NULL,
  `event_id` varchar(64) NOT NULL,
  `processed_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_processed_event_consumer` (`event_id`,`consumer`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `processed_events`
--

LOCK TABLES `processed_events` WRITE;
/*!40000 ALTER TABLE `processed_events` DISABLE KEYS */;
INSERT INTO `processed_events` VALUES (1,'employee.resignation-submitted','26134e19-7df6-40bc-af1f-400acbcaf9fc','2026-11-25 09:49:48.233880'),(2,'employee.exited','82ba0762-ebc5-4bd8-86bd-6ec331d5b304','2026-11-25 09:49:50.035184');
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `profile_change_log`
--

DROP TABLE IF EXISTS `profile_change_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `profile_change_log` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `employee_id` varchar(36) NOT NULL,
  `field_name` varchar(60) NOT NULL,
  `new_value` varchar(500) DEFAULT NULL,
  `old_value` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_profile_log_employee` (`employee_id`,`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `profile_change_log`
--

LOCK TABLES `profile_change_log` WRITE;
/*!40000 ALTER TABLE `profile_change_log` DISABLE KEYS */;
INSERT INTO `profile_change_log` VALUES ('c1ff17b9-b4a0-49e8-82f2-ab6deedc5c88','2026-11-25 08:53:54.186140','superadmin','2026-11-25 08:53:54.186140','superadmin','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','status','ACTIVE','INACTIVE'),('cb5e946a-3bf0-4245-a2a6-c11af53afab7','2026-11-25 08:53:54.126921','superadmin','2026-11-25 08:53:54.126921','superadmin','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','status','INACTIVE','ACTIVE');
/*!40000 ALTER TABLE `profile_change_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `vw_employee_directory`
--

DROP TABLE IF EXISTS `vw_employee_directory`;
/*!50001 DROP VIEW IF EXISTS `vw_employee_directory`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_employee_directory` AS SELECT 
 1 AS `employee_id`,
 1 AS `employee_code`,
 1 AS `full_name`,
 1 AS `work_email`,
 1 AS `department_id`,
 1 AS `designation_id`,
 1 AS `location_id`,
 1 AS `manager_id`,
 1 AS `status`,
 1 AS `employment_type`,
 1 AS `joining_date`,
 1 AS `tenure_months`*/;
SET character_set_client = @saved_cs_client;

--
-- Dumping events for database 'hr_employee_db'
--

--
-- Dumping routines for database 'hr_employee_db'
--
/*!50003 DROP FUNCTION IF EXISTS `fn_employee_tenure_months` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` FUNCTION `fn_employee_tenure_months`(p_joining DATE, p_as_of DATE) RETURNS int
    NO SQL
    DETERMINISTIC
BEGIN
  RETURN TIMESTAMPDIFF(MONTH, p_joining, COALESCE(p_as_of, CURDATE()));
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Current Database: `hr_employee_db`
--

USE `hr_employee_db`;

--
-- Final view structure for view `vw_employee_directory`
--

/*!50001 DROP VIEW IF EXISTS `vw_employee_directory`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`abhig`@`localhost` SQL SECURITY INVOKER */
/*!50001 VIEW `vw_employee_directory` AS select `e`.`id` AS `employee_id`,`e`.`employee_code` AS `employee_code`,concat(`e`.`first_name`,' ',`e`.`last_name`) AS `full_name`,`e`.`work_email` AS `work_email`,`e`.`department_id` AS `department_id`,`e`.`designation_id` AS `designation_id`,`e`.`location_id` AS `location_id`,`e`.`manager_id` AS `manager_id`,`e`.`status` AS `status`,`e`.`employment_type` AS `employment_type`,`e`.`joining_date` AS `joining_date`,`fn_employee_tenure_months`(`e`.`joining_date`,curdate()) AS `tenure_months` from `employees` `e` where ((`e`.`deleted` = 0) and (`e`.`status` in ('ACTIVE','ON_NOTICE'))) */;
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

-- Dump completed on 2026-11-25 17:59:35
