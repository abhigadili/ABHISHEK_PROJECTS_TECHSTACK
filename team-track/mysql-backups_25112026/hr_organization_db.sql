-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: hr_organization_db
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
-- Current Database: `hr_organization_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `hr_organization_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `hr_organization_db`;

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
INSERT INTO `audit_history` VALUES ('348042a5-cd15-46fd-964e-5b17bcb14c0e','CREATED','75ee8702-de6d-4fa9-badc-c31c24514f25','2026-11-25 08:52:09.255969','881f0ced-284f-487a-8bb3-e632adf6227a','Department','{\"id\":\"881f0ced-284f-487a-8bb3-e632adf6227a\",\"code\":\"ENG\",\"name\":\"Engineering\",\"businessUnitId\":\"5fe01008-bff1-4d72-9031-3ae2b38e94da\",\"active\":true}',NULL,'superadmin'),('43e78a4b-ed64-4f87-8385-6fe92337db4f','CREATED','0e2e81b5-e179-41ec-a338-ded3d618a234','2026-11-25 08:52:08.808297','c5f3cd25-5c42-47da-9d24-ced56d6542d8','Organization','{\"id\":\"c5f3cd25-5c42-47da-9d24-ced56d6542d8\",\"name\":\"Acme Corp\",\"legalName\":\"Acme Corporation Pvt Ltd\",\"email\":\"hr@acme.test\"}',NULL,'superadmin'),('457f915a-f804-4a45-afe9-2573906c88b6','CREATED','4d9c701b-9f58-4c61-aee7-be78f48fad5a','2026-11-25 08:52:09.755691','d4218733-bba9-4be5-aa90-73a783674d3f','Designation','{\"id\":\"d4218733-bba9-4be5-aa90-73a783674d3f\",\"code\":\"EM\",\"title\":\"Engineering Manager\",\"jobGradeId\":\"de200c13-85c3-4715-940b-f1ae201ca3a0\",\"active\":true}',NULL,'superadmin'),('4a906075-dc36-4146-ac54-596ab4d8b859','CREATED','6923b83f-7881-476d-a830-a0f942d23999','2026-11-25 08:52:09.909626','c7079255-d271-40f1-a782-a0c0aa2ac35d','Location','{\"id\":\"c7079255-d271-40f1-a782-a0c0aa2ac35d\",\"code\":\"BLR\",\"name\":\"Bengaluru Office\",\"type\":\"OFFICE\",\"city\":\"Bengaluru\",\"country\":\"India\",\"timezone\":\"Asia/Kolkata\",\"active\":true}',NULL,'superadmin'),('5e010783-c620-4176-92b5-e2e04a844de0','CREATED','dc5ef6e5-cfe2-4f88-938d-0ee23b7fab1c','2026-11-25 08:52:09.657024','dd36c820-c3d9-4c3c-8489-555a26c572d6','Designation','{\"id\":\"dd36c820-c3d9-4c3c-8489-555a26c572d6\",\"code\":\"SE\",\"title\":\"Software Engineer\",\"jobGradeId\":\"de200c13-85c3-4715-940b-f1ae201ca3a0\",\"active\":true}',NULL,'superadmin'),('6e820dad-2673-4e3b-9126-926d5235591b','CREATED','52723671-d827-4535-a015-da028c9890b7','2026-11-25 08:52:09.082059','5fe01008-bff1-4d72-9031-3ae2b38e94da','BusinessUnit','{\"id\":\"5fe01008-bff1-4d72-9031-3ae2b38e94da\",\"organizationId\":\"c5f3cd25-5c42-47da-9d24-ced56d6542d8\",\"code\":\"TECH\",\"name\":\"Technology\",\"active\":true}',NULL,'superadmin'),('c0808abc-1380-4b97-baab-9ce1dec8e87d','CREATED','f4c02c99-672e-426f-95c5-35c66e9395fb','2026-11-25 08:52:09.353954','83c72359-3ce6-4aa0-8ddb-23d2a0c57d88','Department','{\"id\":\"83c72359-3ce6-4aa0-8ddb-23d2a0c57d88\",\"code\":\"HR\",\"name\":\"Human Resources\",\"active\":true}',NULL,'superadmin'),('e44939dc-9ae5-4f95-9201-edd24bb842e0','CREATED','61b09425-b061-4909-9262-d491ff14d972','2026-11-25 08:52:09.498146','de200c13-85c3-4715-940b-f1ae201ca3a0','JobGrade','{\"id\":\"de200c13-85c3-4715-940b-f1ae201ca3a0\",\"code\":\"G5\",\"name\":\"Grade 5\",\"level\":5,\"minSalary\":600000,\"maxSalary\":1800000,\"currency\":\"INR\"}',NULL,'superadmin');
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
-- Table structure for table `business_units`
--

DROP TABLE IF EXISTS `business_units`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `business_units` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `deleted` bit(1) NOT NULL,
  `deleted_at` datetime(6) DEFAULT NULL,
  `active` bit(1) NOT NULL,
  `code` varchar(30) NOT NULL,
  `head_employee_id` varchar(36) DEFAULT NULL,
  `name` varchar(120) NOT NULL,
  `organization_id` varchar(36) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_bu_code` (`code`),
  KEY `fk_bu_organization` (`organization_id`),
  CONSTRAINT `fk_bu_organization` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `business_units`
--

LOCK TABLES `business_units` WRITE;
/*!40000 ALTER TABLE `business_units` DISABLE KEYS */;
INSERT INTO `business_units` VALUES ('5fe01008-bff1-4d72-9031-3ae2b38e94da','2026-11-25 08:52:09.074437','superadmin','2026-11-25 08:52:09.074437','superadmin',0x00,NULL,0x01,'TECH',NULL,'Technology','c5f3cd25-5c42-47da-9d24-ced56d6542d8');
/*!40000 ALTER TABLE `business_units` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `departments`
--

DROP TABLE IF EXISTS `departments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `departments` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `deleted` bit(1) NOT NULL,
  `deleted_at` datetime(6) DEFAULT NULL,
  `active` bit(1) NOT NULL,
  `business_unit_id` varchar(36) DEFAULT NULL,
  `code` varchar(30) NOT NULL,
  `cost_center` varchar(30) DEFAULT NULL,
  `head_employee_id` varchar(36) DEFAULT NULL,
  `name` varchar(120) NOT NULL,
  `parent_id` varchar(36) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_dept_code` (`code`),
  KEY `fk_dept_business_unit` (`business_unit_id`),
  KEY `fk_dept_parent` (`parent_id`),
  CONSTRAINT `fk_dept_business_unit` FOREIGN KEY (`business_unit_id`) REFERENCES `business_units` (`id`),
  CONSTRAINT `fk_dept_parent` FOREIGN KEY (`parent_id`) REFERENCES `departments` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `departments`
--

LOCK TABLES `departments` WRITE;
/*!40000 ALTER TABLE `departments` DISABLE KEYS */;
INSERT INTO `departments` VALUES ('83c72359-3ce6-4aa0-8ddb-23d2a0c57d88','2026-11-25 08:52:09.348467','superadmin','2026-11-25 08:52:09.348467','superadmin',0x00,NULL,0x01,NULL,'HR',NULL,NULL,'Human Resources',NULL),('881f0ced-284f-487a-8bb3-e632adf6227a','2026-11-25 08:52:09.225439','superadmin','2026-11-25 08:52:09.225439','superadmin',0x00,NULL,0x01,'5fe01008-bff1-4d72-9031-3ae2b38e94da','ENG',NULL,NULL,'Engineering',NULL);
/*!40000 ALTER TABLE `departments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `designations`
--

DROP TABLE IF EXISTS `designations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `designations` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `deleted` bit(1) NOT NULL,
  `deleted_at` datetime(6) DEFAULT NULL,
  `active` bit(1) NOT NULL,
  `code` varchar(30) NOT NULL,
  `description` varchar(300) DEFAULT NULL,
  `job_grade_id` varchar(36) DEFAULT NULL,
  `title` varchar(120) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_designation_code` (`code`),
  KEY `fk_designation_grade` (`job_grade_id`),
  CONSTRAINT `fk_designation_grade` FOREIGN KEY (`job_grade_id`) REFERENCES `job_grades` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `designations`
--

LOCK TABLES `designations` WRITE;
/*!40000 ALTER TABLE `designations` DISABLE KEYS */;
INSERT INTO `designations` VALUES ('d4218733-bba9-4be5-aa90-73a783674d3f','2026-11-25 08:52:09.751282','superadmin','2026-11-25 08:52:09.751282','superadmin',0x00,NULL,0x01,'EM',NULL,'de200c13-85c3-4715-940b-f1ae201ca3a0','Engineering Manager'),('dd36c820-c3d9-4c3c-8489-555a26c572d6','2026-11-25 08:52:09.646145','superadmin','2026-11-25 08:52:09.646145','superadmin',0x00,NULL,0x01,'SE',NULL,'de200c13-85c3-4715-940b-f1ae201ca3a0','Software Engineer');
/*!40000 ALTER TABLE `designations` ENABLE KEYS */;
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
INSERT INTO `flyway_schema_history` VALUES (1,'1','baseline schema','SQL','V1__baseline_schema.sql',-1079245410,'abhig','2026-11-25 08:50:27',835,1),(2,'2','audit protection','SQL','V2__audit_protection.sql',-1996533736,'abhig','2026-11-25 08:50:27',91,1),(3,'3','constraints and views','SQL','V3__constraints_and_views.sql',136349014,'abhig','2026-11-25 08:50:29',1294,1);
/*!40000 ALTER TABLE `flyway_schema_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `job_grades`
--

DROP TABLE IF EXISTS `job_grades`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `job_grades` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `deleted` bit(1) NOT NULL,
  `deleted_at` datetime(6) DEFAULT NULL,
  `code` varchar(20) NOT NULL,
  `currency` varchar(3) DEFAULT NULL,
  `grade_level` int NOT NULL,
  `max_salary` decimal(14,2) DEFAULT NULL,
  `min_salary` decimal(14,2) DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_grade_code` (`code`),
  CONSTRAINT `chk_grade_level` CHECK ((`grade_level` >= 1)),
  CONSTRAINT `chk_grade_salary_range` CHECK (((`min_salary` is null) or (`max_salary` is null) or (`min_salary` <= `max_salary`)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `job_grades`
--

LOCK TABLES `job_grades` WRITE;
/*!40000 ALTER TABLE `job_grades` DISABLE KEYS */;
INSERT INTO `job_grades` VALUES ('de200c13-85c3-4715-940b-f1ae201ca3a0','2026-11-25 08:52:09.476268','superadmin','2026-11-25 08:52:09.476268','superadmin',0x00,NULL,'G5','INR',5,1800000.00,600000.00,'Grade 5');
/*!40000 ALTER TABLE `job_grades` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `locations`
--

DROP TABLE IF EXISTS `locations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `locations` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `deleted` bit(1) NOT NULL,
  `deleted_at` datetime(6) DEFAULT NULL,
  `active` bit(1) NOT NULL,
  `address_line` varchar(200) DEFAULT NULL,
  `city` varchar(80) DEFAULT NULL,
  `code` varchar(30) NOT NULL,
  `country` varchar(80) DEFAULT NULL,
  `name` varchar(120) NOT NULL,
  `postal_code` varchar(15) DEFAULT NULL,
  `state` varchar(80) DEFAULT NULL,
  `timezone` varchar(50) DEFAULT NULL,
  `type` enum('CLIENT_SITE','HEAD_OFFICE','OFFICE','REMOTE','WORK_LOCATION') NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_location_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `locations`
--

LOCK TABLES `locations` WRITE;
/*!40000 ALTER TABLE `locations` DISABLE KEYS */;
INSERT INTO `locations` VALUES ('c7079255-d271-40f1-a782-a0c0aa2ac35d','2026-11-25 08:52:09.892145','superadmin','2026-11-25 08:52:09.892145','superadmin',0x00,NULL,0x01,NULL,'Bengaluru','BLR','India','Bengaluru Office',NULL,NULL,'Asia/Kolkata','OFFICE');
/*!40000 ALTER TABLE `locations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `org_employee_nodes`
--

DROP TABLE IF EXISTS `org_employee_nodes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `org_employee_nodes` (
  `employee_id` varchar(36) NOT NULL,
  `department_id` varchar(36) DEFAULT NULL,
  `designation_id` varchar(36) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `employee_code` varchar(30) DEFAULT NULL,
  `full_name` varchar(200) NOT NULL,
  `joining_date` date DEFAULT NULL,
  `location_id` varchar(36) DEFAULT NULL,
  `manager_id` varchar(36) DEFAULT NULL,
  `status` varchar(20) NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  PRIMARY KEY (`employee_id`),
  KEY `idx_node_manager` (`manager_id`),
  KEY `idx_node_department` (`department_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `org_employee_nodes`
--

LOCK TABLES `org_employee_nodes` WRITE;
/*!40000 ALTER TABLE `org_employee_nodes` DISABLE KEYS */;
INSERT INTO `org_employee_nodes` VALUES ('157eaa40-a3e5-44d6-926c-96e6417eeed6','881f0ced-284f-487a-8bb3-e632adf6227a','d4218733-bba9-4be5-aa90-73a783674d3f','priya.sharma@acme.test','EMP00001','Priya Sharma','2025-01-15','c7079255-d271-40f1-a782-a0c0aa2ac35d',NULL,'ACTIVE','2026-11-25 08:53:38.791050'),('bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','881f0ced-284f-487a-8bb3-e632adf6227a','dd36c820-c3d9-4c3c-8489-555a26c572d6','rahul.verma@acme.test','EMP00002','Rahul Verma','2025-06-01','c7079255-d271-40f1-a782-a0c0aa2ac35d','157eaa40-a3e5-44d6-926c-96e6417eeed6','RESIGNED','2026-11-25 09:49:50.051327');
/*!40000 ALTER TABLE `org_employee_nodes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `organizations`
--

DROP TABLE IF EXISTS `organizations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `organizations` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `deleted` bit(1) NOT NULL,
  `deleted_at` datetime(6) DEFAULT NULL,
  `address` varchar(300) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `founded_on` date DEFAULT NULL,
  `legal_name` varchar(200) DEFAULT NULL,
  `name` varchar(150) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `registration_number` varchar(60) DEFAULT NULL,
  `website` varchar(200) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `organizations`
--

LOCK TABLES `organizations` WRITE;
/*!40000 ALTER TABLE `organizations` DISABLE KEYS */;
INSERT INTO `organizations` VALUES ('c5f3cd25-5c42-47da-9d24-ced56d6542d8','2026-11-25 08:52:08.765395','superadmin','2026-11-25 08:52:08.765395','superadmin',0x00,NULL,NULL,'hr@acme.test',NULL,'Acme Corporation Pvt Ltd','Acme Corp',NULL,NULL,NULL);
/*!40000 ALTER TABLE `organizations` ENABLE KEYS */;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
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
  `consumer` varchar(120) NOT NULL,
  `event_id` varchar(64) NOT NULL,
  `processed_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_processed_event_consumer` (`event_id`,`consumer`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `processed_events`
--

LOCK TABLES `processed_events` WRITE;
/*!40000 ALTER TABLE `processed_events` DISABLE KEYS */;
INSERT INTO `processed_events` VALUES (1,'org.employee-created','d240af18-a7ed-4fcc-8a42-cfcedce9005d','2026-11-25 08:53:38.829344'),(2,'org.employee-created','ec208afb-0144-4fc5-a196-c9f02f852e2b','2026-11-25 08:53:38.910413'),(3,'org.employee-updated','953437ce-7d13-4940-98e6-e05c40d5719f','2026-11-25 08:53:54.157695'),(4,'org.employee-updated','a4094e8b-932c-4312-8de7-b8a3d204c050','2026-11-25 08:53:54.202744'),(5,'org.employee-updated','6506ffa4-4c4d-4d49-a1b4-d854ebbed4ea','2026-11-25 09:49:48.305858'),(6,'org.employee-exited','82ba0762-ebc5-4bd8-86bd-6ec331d5b304','2026-11-25 09:49:49.954990'),(7,'org.employee-updated','5f84c234-31f7-4306-8de8-9ba9fc8a1622','2026-11-25 09:49:50.054727');
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reporting_lines`
--

DROP TABLE IF EXISTS `reporting_lines`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reporting_lines` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `effective_from` datetime(6) NOT NULL,
  `effective_to` datetime(6) DEFAULT NULL,
  `employee_id` varchar(36) NOT NULL,
  `manager_id` varchar(36) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_line_employee` (`employee_id`,`effective_to`),
  CONSTRAINT `chk_line_period` CHECK (((`effective_to` is null) or (`effective_to` >= `effective_from`)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reporting_lines`
--

LOCK TABLES `reporting_lines` WRITE;
/*!40000 ALTER TABLE `reporting_lines` DISABLE KEYS */;
INSERT INTO `reporting_lines` VALUES ('51e8abcb-fad4-4862-ab35-f26d284596aa','2026-11-25 08:53:38.906840','system','2026-11-25 08:53:38.906840','system','2026-11-25 08:53:38.906313',NULL,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','157eaa40-a3e5-44d6-926c-96e6417eeed6'),('fc2bf0a8-616f-4961-8e40-c3ede5bc9918','2026-11-25 08:53:38.827230','system','2026-11-25 08:53:38.827230','system','2026-11-25 08:53:38.822666',NULL,'157eaa40-a3e5-44d6-926c-96e6417eeed6',NULL);
/*!40000 ALTER TABLE `reporting_lines` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `vw_employee_department_details`
--

DROP TABLE IF EXISTS `vw_employee_department_details`;
/*!50001 DROP VIEW IF EXISTS `vw_employee_department_details`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_employee_department_details` AS SELECT 
 1 AS `employee_id`,
 1 AS `employee_code`,
 1 AS `full_name`,
 1 AS `status`,
 1 AS `joining_date`,
 1 AS `department_name`,
 1 AS `department_code`,
 1 AS `designation_title`,
 1 AS `job_grade_name`,
 1 AS `location_name`,
 1 AS `manager_id`*/;
SET character_set_client = @saved_cs_client;

--
-- Dumping events for database 'hr_organization_db'
--

--
-- Dumping routines for database 'hr_organization_db'
--

--
-- Current Database: `hr_organization_db`
--

USE `hr_organization_db`;

--
-- Final view structure for view `vw_employee_department_details`
--

/*!50001 DROP VIEW IF EXISTS `vw_employee_department_details`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`abhig`@`localhost` SQL SECURITY INVOKER */
/*!50001 VIEW `vw_employee_department_details` AS select `n`.`employee_id` AS `employee_id`,`n`.`employee_code` AS `employee_code`,`n`.`full_name` AS `full_name`,`n`.`status` AS `status`,`n`.`joining_date` AS `joining_date`,`d`.`name` AS `department_name`,`d`.`code` AS `department_code`,`ds`.`title` AS `designation_title`,`g`.`name` AS `job_grade_name`,`l`.`name` AS `location_name`,`n`.`manager_id` AS `manager_id` from ((((`org_employee_nodes` `n` left join `departments` `d` on(((`d`.`id` = `n`.`department_id`) and (`d`.`deleted` = 0)))) left join `designations` `ds` on(((`ds`.`id` = `n`.`designation_id`) and (`ds`.`deleted` = 0)))) left join `job_grades` `g` on(((`g`.`id` = `ds`.`job_grade_id`) and (`g`.`deleted` = 0)))) left join `locations` `l` on(((`l`.`id` = `n`.`location_id`) and (`l`.`deleted` = 0)))) */;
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
