-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: hr_project_db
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
-- Current Database: `hr_project_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `hr_project_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `hr_project_db`;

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
INSERT INTO `audit_history` VALUES ('23f9d9d1-f781-4f03-b2fd-32932f63b329','CREATED','7e74d7af-9e23-4fb4-81ca-8e4c5a224734','2026-11-25 09:12:48.635279','c5d3bbfc-f530-4cc1-8b74-8b3daea7c9fd','Project','{\"id\":\"c5d3bbfc-f530-4cc1-8b74-8b3daea7c9fd\",\"code\":\"GLB-MOBILE\",\"name\":\"Globex Mobile\",\"customerId\":\"dba78dd5-0c52-4763-8d78-b359817feac9\",\"projectManagerId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"startDate\":\"2026-09-26\",\"status\":\"PLANNED\",\"currency\":\"INR\",\"billingModel\":\"TIME_AND_MATERIAL\",\"version\":0,\"createdAt\":\"2026-11-25T09:12:48.634062472Z\"}',NULL,'157eaa40-a3e5-44d6-926c-96e6417eeed6'),('33fc2c16-3b9f-417c-bef4-325461a9b876','CREATED','18785709-09d6-4457-8f20-567e033469ab','2026-11-25 09:12:48.120071','bf7dfa50-9b70-4251-873b-510a3e56023d','CustomerContact','{\"id\":\"bf7dfa50-9b70-4251-873b-510a3e56023d\",\"customerId\":\"dba78dd5-0c52-4763-8d78-b359817feac9\",\"name\":\"Hank Scorpio\",\"email\":\"hank@globex.test\",\"designation\":\"CTO\",\"primaryContact\":true}','dba78dd5-0c52-4763-8d78-b359817feac9','157eaa40-a3e5-44d6-926c-96e6417eeed6'),('515b8670-00f7-4802-8aa1-f72f3c19c735','STATUS_CHANGED','2a319b93-c294-41a0-906a-0a8dacd2c427','2026-11-25 09:12:48.666826','c5d3bbfc-f530-4cc1-8b74-8b3daea7c9fd','Project','ACTIVE','PLANNED','157eaa40-a3e5-44d6-926c-96e6417eeed6'),('67a56ad4-803a-4603-bbd4-29580f51178c','CREATED','4a6b9e1f-62b6-403a-b42e-b9747da18343','2026-11-25 09:12:48.507254','55dc0889-38d8-4bc6-83bf-33062e5acbda','ProjectAllocation','{\"id\":\"55dc0889-38d8-4bc6-83bf-33062e5acbda\",\"projectId\":\"524b879e-8a03-4570-9970-891dc52ba5c2\",\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"employeeName\":\"Rahul Verma\",\"role\":\"Developer\",\"allocationPercent\":60,\"startDate\":\"2026-09-26\",\"billable\":true,\"status\":\"ACTIVE\"}',NULL,'157eaa40-a3e5-44d6-926c-96e6417eeed6'),('903ec80f-48dd-49de-806b-3d878f042e4d','CREATED','8cef6cb1-0104-442c-a371-ae051da88d4f','2026-11-25 09:12:48.323165','524b879e-8a03-4570-9970-891dc52ba5c2','Project','{\"id\":\"524b879e-8a03-4570-9970-891dc52ba5c2\",\"code\":\"GLB-PORTAL\",\"name\":\"Globex Portal\",\"customerId\":\"dba78dd5-0c52-4763-8d78-b359817feac9\",\"projectManagerId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"startDate\":\"2026-09-26\",\"status\":\"PLANNED\",\"budget\":2500000,\"currency\":\"INR\",\"billingModel\":\"TIME_AND_MATERIAL\",\"billingRate\":85,\"version\":0,\"createdAt\":\"2026-11-25T09:12:48.308194269Z\"}',NULL,'157eaa40-a3e5-44d6-926c-96e6417eeed6'),('95be0403-b638-4e15-9159-d555e14bb4b6','CREATED','a6bc9f4a-ca08-4eed-87b4-c3a1cf813539','2026-11-25 09:12:47.968923','dba78dd5-0c52-4763-8d78-b359817feac9','Customer','{\"id\":\"dba78dd5-0c52-4763-8d78-b359817feac9\",\"code\":\"GLOBEX\",\"name\":\"Globex Corporation\",\"industry\":\"Manufacturing\",\"billingEmail\":\"ap@globex.test\",\"paymentTermsDays\":45,\"status\":\"ACTIVE\",\"createdAt\":\"2026-11-25T09:12:47.939040715Z\"}',NULL,'157eaa40-a3e5-44d6-926c-96e6417eeed6'),('b1ed03d4-a3b2-4de7-ba25-7b66b0aa985d','ENDED','05d2cd51-5c1e-4e86-a4b4-6865ee775838','2026-11-25 09:49:50.033219','55dc0889-38d8-4bc6-83bf-33062e5acbda','ProjectAllocation','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9',NULL,'system'),('d683533f-a1f8-4c65-8f6a-831467d58617','STATUS_CHANGED','c198b1d6-c627-4387-9b6d-e861abd2f68f','2026-11-25 09:12:48.399346','524b879e-8a03-4570-9970-891dc52ba5c2','Project','ACTIVE','PLANNED','157eaa40-a3e5-44d6-926c-96e6417eeed6');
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
-- Table structure for table `customer_contacts`
--

DROP TABLE IF EXISTS `customer_contacts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `customer_contacts` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `deleted` bit(1) NOT NULL,
  `deleted_at` datetime(6) DEFAULT NULL,
  `customer_id` varchar(36) NOT NULL,
  `designation` varchar(100) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `name` varchar(120) NOT NULL,
  `phone` varchar(25) DEFAULT NULL,
  `is_primary` bit(1) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_contact_customer` (`customer_id`),
  CONSTRAINT `fk_contact_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customer_contacts`
--

LOCK TABLES `customer_contacts` WRITE;
/*!40000 ALTER TABLE `customer_contacts` DISABLE KEYS */;
INSERT INTO `customer_contacts` VALUES ('bf7dfa50-9b70-4251-873b-510a3e56023d','2026-11-25 09:12:48.115897','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:12:48.115897','157eaa40-a3e5-44d6-926c-96e6417eeed6',0x00,NULL,'dba78dd5-0c52-4763-8d78-b359817feac9','CTO','hank@globex.test','Hank Scorpio',NULL,0x01);
/*!40000 ALTER TABLE `customer_contacts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customers`
--

DROP TABLE IF EXISTS `customers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `customers` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `deleted` bit(1) NOT NULL,
  `deleted_at` datetime(6) DEFAULT NULL,
  `billing_address` varchar(300) DEFAULT NULL,
  `billing_email` varchar(150) DEFAULT NULL,
  `code` varchar(30) NOT NULL,
  `credit_limit` decimal(16,2) DEFAULT NULL,
  `industry` varchar(80) DEFAULT NULL,
  `name` varchar(150) NOT NULL,
  `notes` varchar(500) DEFAULT NULL,
  `payment_terms_days` int NOT NULL,
  `status` enum('ACTIVE','INACTIVE') NOT NULL,
  `tax_number` varchar(200) DEFAULT NULL,
  `website` varchar(200) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_customer_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customers`
--

LOCK TABLES `customers` WRITE;
/*!40000 ALTER TABLE `customers` DISABLE KEYS */;
INSERT INTO `customers` VALUES ('dba78dd5-0c52-4763-8d78-b359817feac9','2026-11-25 09:12:47.939041','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:12:47.939041','157eaa40-a3e5-44d6-926c-96e6417eeed6',0x00,NULL,NULL,'ap@globex.test','GLOBEX',NULL,'Manufacturing','Globex Corporation',NULL,45,'ACTIVE','64rZH1hPjrjwvisfcDOde/6pcuD0RduDCGgWChFiYr6e3+DGM12JpL6ooA==',NULL);
/*!40000 ALTER TABLE `customers` ENABLE KEYS */;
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
INSERT INTO `flyway_schema_history` VALUES (1,'1','baseline schema','SQL','V1__baseline_schema.sql',-394099748,'abhig','2026-11-25 09:11:36',139,1),(2,'2','audit protection','SQL','V2__audit_protection.sql',-1996533736,'abhig','2026-11-25 09:11:36',15,1),(3,'3','procedures views','SQL','V3__procedures_views.sql',14912094,'abhig','2026-11-25 09:11:36',237,1);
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
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outbox_events`
--

LOCK TABLES `outbox_events` WRITE;
/*!40000 ALTER TABLE `outbox_events` DISABLE KEYS */;
INSERT INTO `outbox_events` VALUES (1,1,'2026-11-25 09:12:48.477457','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"8da79e32-011a-4400-b977-a55b3026773b\",\"eventType\":\"project.allocation.changed\",\"version\":1,\"timestamp\":\"2026-11-25T09:12:48.476677285Z\",\"correlationId\":\"4a6b9e1f-62b6-403a-b42e-b9747da18343\",\"sourceService\":\"hr-project-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"projectId\":\"524b879e-8a03-4570-9970-891dc52ba5c2\",\"projectName\":\"Globex Portal\",\"allocationPercent\":60,\"action\":\"CREATED\",\"startDate\":\"2026-09-26\"}','2026-11-25 09:12:48.598785','project.allocation.changed'),(2,1,'2026-11-25 09:12:48.495432','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"e9afd0cd-c314-4c97-a707-88025e5da0f4\",\"eventType\":\"notification.requested\",\"version\":1,\"timestamp\":\"2026-11-25T09:12:48.495328132Z\",\"correlationId\":\"4a6b9e1f-62b6-403a-b42e-b9747da18343\",\"sourceService\":\"hr-project-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"type\":\"PROJECT_ALLOCATED\",\"templateCode\":\"PROJECT_ALLOCATED\",\"params\":{\"project\":\"Globex Portal\",\"from\":\"2026-09-26\",\"percent\":\"60\",\"role\":\"Developer\"},\"channels\":[\"IN_APP\",\"EMAIL\"],\"referenceType\":\"PROJECT\",\"referenceId\":\"524b879e-8a03-4570-9970-891dc52ba5c2\",\"dedupKey\":\"alloc:55dc0889-38d8-4bc6-83bf-33062e5acbda\"}','2026-11-25 09:12:48.613587','notification.requested'),(3,1,'2026-11-25 09:49:50.024649','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"0bdfefcf-fe3b-4af7-abaf-a2ac7c1a10f0\",\"eventType\":\"project.allocation.changed\",\"version\":1,\"timestamp\":\"2026-11-25T09:49:50.024552937Z\",\"correlationId\":\"05d2cd51-5c1e-4e86-a4b4-6865ee775838\",\"sourceService\":\"hr-project-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"projectId\":\"524b879e-8a03-4570-9970-891dc52ba5c2\",\"projectName\":\"Globex Portal\",\"allocationPercent\":60.00,\"action\":\"ENDED\",\"startDate\":\"2026-09-26\",\"endDate\":\"2026-11-25\"}','2026-11-25 09:49:50.104450','project.allocation.changed');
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
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `processed_events`
--

LOCK TABLES `processed_events` WRITE;
/*!40000 ALTER TABLE `processed_events` DISABLE KEYS */;
INSERT INTO `processed_events` VALUES (1,'project.employee-exited','82ba0762-ebc5-4bd8-86bd-6ec331d5b304','2026-11-25 09:49:50.034616');
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `project_allocations`
--

DROP TABLE IF EXISTS `project_allocations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `project_allocations` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `allocation_percent` decimal(5,2) NOT NULL,
  `billable` bit(1) NOT NULL,
  `employee_id` varchar(36) NOT NULL,
  `employee_name` varchar(200) DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `project_id` varchar(36) NOT NULL,
  `role` varchar(80) NOT NULL,
  `start_date` date NOT NULL,
  `status` enum('ACTIVE','ENDED') NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_alloc_project` (`project_id`,`status`),
  KEY `idx_alloc_employee` (`employee_id`,`start_date`,`end_date`),
  CONSTRAINT `fk_alloc_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`),
  CONSTRAINT `chk_alloc_dates` CHECK (((`end_date` is null) or (`end_date` >= `start_date`))),
  CONSTRAINT `chk_alloc_percent` CHECK (((`allocation_percent` > 0) and (`allocation_percent` <= 100)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `project_allocations`
--

LOCK TABLES `project_allocations` WRITE;
/*!40000 ALTER TABLE `project_allocations` DISABLE KEYS */;
INSERT INTO `project_allocations` VALUES ('55dc0889-38d8-4bc6-83bf-33062e5acbda','2026-11-25 09:12:48.475095','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:49:50.067922','system',60.00,0x01,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','Rahul Verma','2026-11-25','524b879e-8a03-4570-9970-891dc52ba5c2','Developer','2026-09-26','ENDED');
/*!40000 ALTER TABLE `project_allocations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `project_history`
--

DROP TABLE IF EXISTS `project_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `project_history` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `change_type` varchar(40) NOT NULL,
  `new_value` varchar(500) DEFAULT NULL,
  `old_value` varchar(500) DEFAULT NULL,
  `project_id` varchar(36) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_project_history` (`project_id`,`created_at`),
  CONSTRAINT `fk_history_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `project_history`
--

LOCK TABLES `project_history` WRITE;
/*!40000 ALTER TABLE `project_history` DISABLE KEYS */;
INSERT INTO `project_history` VALUES ('0e84eb76-fc2b-4c8e-a822-2f7f2d044ff6','2026-11-25 09:49:50.034311','system','2026-11-25 09:49:50.034311','system','ALLOCATION_ENDED','Employee left the company','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','524b879e-8a03-4570-9970-891dc52ba5c2'),('206d4640-f0d9-4422-959e-36f59b9d99e3','2026-11-25 09:12:48.312944','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:12:48.312944','157eaa40-a3e5-44d6-926c-96e6417eeed6','CREATED','GLB-PORTAL',NULL,'524b879e-8a03-4570-9970-891dc52ba5c2'),('303c14d5-a205-4102-821f-450785e133e9','2026-11-25 09:12:48.399093','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:12:48.399093','157eaa40-a3e5-44d6-926c-96e6417eeed6','STATUS_CHANGED','ACTIVE','PLANNED','524b879e-8a03-4570-9970-891dc52ba5c2'),('31c118f0-c05b-4815-9782-b9c11dd8b1e9','2026-11-25 09:12:48.666581','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:12:48.666581','157eaa40-a3e5-44d6-926c-96e6417eeed6','STATUS_CHANGED','ACTIVE','PLANNED','c5d3bbfc-f530-4cc1-8b74-8b3daea7c9fd'),('e2869d5a-be47-45c6-b33e-663e1e99d14e','2026-11-25 09:12:48.476032','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:12:48.476032','157eaa40-a3e5-44d6-926c-96e6417eeed6','ALLOCATED','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9 60%',NULL,'524b879e-8a03-4570-9970-891dc52ba5c2'),('f36529d9-902c-4b30-82ea-82310c16cb2a','2026-11-25 09:12:48.634572','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:12:48.634572','157eaa40-a3e5-44d6-926c-96e6417eeed6','CREATED','GLB-MOBILE',NULL,'c5d3bbfc-f530-4cc1-8b74-8b3daea7c9fd');
/*!40000 ALTER TABLE `project_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `projects`
--

DROP TABLE IF EXISTS `projects`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `projects` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `deleted` bit(1) NOT NULL,
  `deleted_at` datetime(6) DEFAULT NULL,
  `billing_contact_id` varchar(36) DEFAULT NULL,
  `billing_model` enum('FIXED_PRICE','NON_BILLABLE','RETAINER','TIME_AND_MATERIAL') NOT NULL,
  `billing_notes` varchar(500) DEFAULT NULL,
  `billing_rate` decimal(12,2) DEFAULT NULL,
  `budget` decimal(16,2) DEFAULT NULL,
  `code` varchar(30) NOT NULL,
  `currency` varchar(3) DEFAULT NULL,
  `customer_id` varchar(36) NOT NULL,
  `description` varchar(1000) DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `name` varchar(150) NOT NULL,
  `project_manager_id` varchar(36) NOT NULL,
  `start_date` date NOT NULL,
  `status` enum('ACTIVE','CANCELLED','COMPLETED','ON_HOLD','PLANNED') NOT NULL,
  `version` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_project_code` (`code`),
  KEY `idx_project_customer` (`customer_id`),
  KEY `idx_project_manager` (`project_manager_id`),
  KEY `idx_project_status` (`status`),
  CONSTRAINT `fk_project_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`),
  CONSTRAINT `chk_project_dates` CHECK (((`end_date` is null) or (`end_date` >= `start_date`)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `projects`
--

LOCK TABLES `projects` WRITE;
/*!40000 ALTER TABLE `projects` DISABLE KEYS */;
INSERT INTO `projects` VALUES ('524b879e-8a03-4570-9970-891dc52ba5c2','2026-11-25 09:12:48.308194','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:12:48.400234','157eaa40-a3e5-44d6-926c-96e6417eeed6',0x00,NULL,NULL,'TIME_AND_MATERIAL',NULL,85.00,2500000.00,'GLB-PORTAL','INR','dba78dd5-0c52-4763-8d78-b359817feac9',NULL,NULL,'Globex Portal','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-09-26','ACTIVE',1),('c5d3bbfc-f530-4cc1-8b74-8b3daea7c9fd','2026-11-25 09:12:48.634062','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:12:48.667794','157eaa40-a3e5-44d6-926c-96e6417eeed6',0x00,NULL,NULL,'TIME_AND_MATERIAL',NULL,NULL,NULL,'GLB-MOBILE','INR','dba78dd5-0c52-4763-8d78-b359817feac9',NULL,NULL,'Globex Mobile','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-09-26','ACTIVE',1);
/*!40000 ALTER TABLE `projects` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `vw_project_employee_allocation`
--

DROP TABLE IF EXISTS `vw_project_employee_allocation`;
/*!50001 DROP VIEW IF EXISTS `vw_project_employee_allocation`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_project_employee_allocation` AS SELECT 
 1 AS `allocation_id`,
 1 AS `project_id`,
 1 AS `project_code`,
 1 AS `project_name`,
 1 AS `project_status`,
 1 AS `customer_name`,
 1 AS `employee_id`,
 1 AS `employee_name`,
 1 AS `role`,
 1 AS `allocation_percent`,
 1 AS `billable`,
 1 AS `start_date`,
 1 AS `end_date`,
 1 AS `allocation_status`*/;
SET character_set_client = @saved_cs_client;

--
-- Dumping events for database 'hr_project_db'
--

--
-- Dumping routines for database 'hr_project_db'
--
/*!50003 DROP PROCEDURE IF EXISTS `sp_employee_allocation_summary` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` PROCEDURE `sp_employee_allocation_summary`(IN p_employee_id VARCHAR(36), IN p_on_date DATE)
    READS SQL DATA
    SQL SECURITY INVOKER
BEGIN
  SELECT p.id AS project_id, p.code AS project_code, p.name AS project_name, a.role, a.allocation_percent, a.billable
  FROM project_allocations a JOIN projects p ON p.id = a.project_id AND p.deleted = 0
  WHERE a.employee_id = p_employee_id AND a.status = 'ACTIVE'
    AND a.start_date <= p_on_date AND (a.end_date IS NULL OR a.end_date >= p_on_date)
  ORDER BY p.name;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Current Database: `hr_project_db`
--

USE `hr_project_db`;

--
-- Final view structure for view `vw_project_employee_allocation`
--

/*!50001 DROP VIEW IF EXISTS `vw_project_employee_allocation`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`abhig`@`localhost` SQL SECURITY INVOKER */
/*!50001 VIEW `vw_project_employee_allocation` AS select `a`.`id` AS `allocation_id`,`p`.`id` AS `project_id`,`p`.`code` AS `project_code`,`p`.`name` AS `project_name`,`p`.`status` AS `project_status`,`c`.`name` AS `customer_name`,`a`.`employee_id` AS `employee_id`,`a`.`employee_name` AS `employee_name`,`a`.`role` AS `role`,`a`.`allocation_percent` AS `allocation_percent`,`a`.`billable` AS `billable`,`a`.`start_date` AS `start_date`,`a`.`end_date` AS `end_date`,`a`.`status` AS `allocation_status` from ((`project_allocations` `a` join `projects` `p` on(((`p`.`id` = `a`.`project_id`) and (`p`.`deleted` = 0)))) join `customers` `c` on(((`c`.`id` = `p`.`customer_id`) and (`c`.`deleted` = 0)))) */;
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
