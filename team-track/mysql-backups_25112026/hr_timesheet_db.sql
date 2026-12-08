-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: hr_timesheet_db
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
-- Current Database: `hr_timesheet_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `hr_timesheet_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `hr_timesheet_db`;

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
INSERT INTO `audit_history` VALUES ('a62f3e76-5775-473b-8953-eb973fb4946c','SUBMITTED','143e004b-560a-4a5d-af12-98164b8ef93a','2026-11-25 09:16:54.337365','ef649475-d1f9-44bf-bb6d-6eae6764ebe6','Timesheet','15.50 h',NULL,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9'),('ce9db739-f530-49b0-bfcf-d1108f0450f7','APPROVED','a5dbd1fa-0484-4aa5-9811-6da1613ce2d0','2026-11-25 09:16:56.283216','ef649475-d1f9-44bf-bb6d-6eae6764ebe6','Timesheet','good',NULL,'157eaa40-a3e5-44d6-926c-96e6417eeed6');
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
INSERT INTO `flyway_schema_history` VALUES (1,'1','baseline schema','SQL','V1__baseline_schema.sql',1700270441,'abhig','2026-11-25 09:15:03',133,1),(2,'2','audit protection','SQL','V2__audit_protection.sql',-1996533736,'abhig','2026-11-25 09:15:03',13,1),(3,'3','procedures views','SQL','V3__procedures_views.sql',117336092,'abhig','2026-11-25 09:15:03',155,1);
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
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outbox_events`
--

LOCK TABLES `outbox_events` WRITE;
/*!40000 ALTER TABLE `outbox_events` DISABLE KEYS */;
INSERT INTO `outbox_events` VALUES (1,1,'2026-11-25 09:16:54.221977','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"1045cf2a-4f1d-4fc3-b49d-e7ce53c79fcf\",\"eventType\":\"timesheet.submitted\",\"version\":1,\"timestamp\":\"2026-11-25T09:16:54.217136024Z\",\"correlationId\":\"143e004b-560a-4a5d-af12-98164b8ef93a\",\"sourceService\":\"hr-timesheet-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"timesheetId\":\"ef649475-d1f9-44bf-bb6d-6eae6764ebe6\",\"weekStart\":\"2026-11-23\",\"totalHours\":15.50,\"billableHours\":15.50,\"approverId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\"}','2026-11-25 09:16:54.941050','timesheet.submitted'),(2,1,'2026-11-25 09:16:54.270885','157eaa40-a3e5-44d6-926c-96e6417eeed6','{\"metadata\":{\"eventId\":\"6c3d81af-2404-4874-8308-962e5747ff3a\",\"eventType\":\"notification.requested\",\"version\":1,\"timestamp\":\"2026-11-25T09:16:54.270402746Z\",\"correlationId\":\"143e004b-560a-4a5d-af12-98164b8ef93a\",\"sourceService\":\"hr-timesheet-service\"},\"employeeId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"type\":\"TIMESHEET_SUBMITTED\",\"templateCode\":\"TIMESHEET_SUBMITTED\",\"params\":{\"hours\":\"15.50\",\"weekStart\":\"2026-11-23\",\"employeeName\":\"Rahul Verma\",\"comment\":\"\"},\"channels\":[\"IN_APP\",\"EMAIL\"],\"referenceType\":\"TIMESHEET\",\"referenceId\":\"ef649475-d1f9-44bf-bb6d-6eae6764ebe6\",\"dedupKey\":\"TIMESHEET_SUBMITTED:ef649475-d1f9-44bf-bb6d-6eae6764ebe6:0:157eaa40-a3e5-44d6-926c-96e6417eeed6\"}','2026-11-25 09:16:55.050301','notification.requested'),(3,1,'2026-11-25 09:16:56.240860','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"630cb2a7-57f2-4f2c-a704-d2806945fe29\",\"eventType\":\"timesheet.approved\",\"version\":1,\"timestamp\":\"2026-11-25T09:16:56.240422143Z\",\"correlationId\":\"a5dbd1fa-0484-4aa5-9811-6da1613ce2d0\",\"sourceService\":\"hr-timesheet-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"timesheetId\":\"ef649475-d1f9-44bf-bb6d-6eae6764ebe6\",\"weekStart\":\"2026-11-23\",\"totalHours\":15.50,\"billableHours\":15.50,\"approverId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\"}','2026-11-25 09:16:56.400060','timesheet.approved'),(4,1,'2026-11-25 09:16:56.270907','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"e4eaf65d-9555-4e54-819d-585e5e7a52db\",\"eventType\":\"notification.requested\",\"version\":1,\"timestamp\":\"2026-11-25T09:16:56.270536523Z\",\"correlationId\":\"a5dbd1fa-0484-4aa5-9811-6da1613ce2d0\",\"sourceService\":\"hr-timesheet-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"type\":\"TIMESHEET_APPROVED\",\"templateCode\":\"TIMESHEET_APPROVED\",\"params\":{\"hours\":\"15.50\",\"weekStart\":\"2026-11-23\",\"employeeName\":\"Rahul Verma\",\"comment\":\"good\"},\"channels\":[\"IN_APP\",\"EMAIL\"],\"referenceType\":\"TIMESHEET\",\"referenceId\":\"ef649475-d1f9-44bf-bb6d-6eae6764ebe6\",\"dedupKey\":\"TIMESHEET_APPROVED:ef649475-d1f9-44bf-bb6d-6eae6764ebe6:0:bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\"}','2026-11-25 09:16:56.495371','notification.requested');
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
INSERT INTO `processed_events` VALUES (1,'timesheet.employee-updated','953437ce-7d13-4940-98e6-e05c40d5719f','2026-11-25 09:15:14.789745'),(2,'timesheet.employee-created','d240af18-a7ed-4fcc-8a42-cfcedce9005d','2026-11-25 09:15:14.803654'),(3,'timesheet.employee-updated','a4094e8b-932c-4312-8de7-b8a3d204c050','2026-11-25 09:15:14.837674'),(4,'timesheet.employee-created','ec208afb-0144-4fc5-a196-c9f02f852e2b','2026-11-25 09:15:14.838488'),(5,'timesheet.employee-updated','6506ffa4-4c4d-4d49-a1b4-d854ebbed4ea','2026-11-25 09:49:48.277378'),(6,'timesheet.employee-exited','82ba0762-ebc5-4bd8-86bd-6ec331d5b304','2026-11-25 09:49:49.992802'),(7,'timesheet.employee-updated','5f84c234-31f7-4306-8de8-9ba9fc8a1622','2026-11-25 09:49:50.066416');
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `timesheet_employees`
--

DROP TABLE IF EXISTS `timesheet_employees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `timesheet_employees` (
  `employee_id` varchar(36) NOT NULL,
  `full_name` varchar(200) DEFAULT NULL,
  `manager_id` varchar(36) DEFAULT NULL,
  `status` varchar(15) NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  PRIMARY KEY (`employee_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `timesheet_employees`
--

LOCK TABLES `timesheet_employees` WRITE;
/*!40000 ALTER TABLE `timesheet_employees` DISABLE KEYS */;
INSERT INTO `timesheet_employees` VALUES ('157eaa40-a3e5-44d6-926c-96e6417eeed6','Priya Sharma',NULL,'ACTIVE','2026-11-25 09:15:14.789797'),('bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','Rahul Verma','157eaa40-a3e5-44d6-926c-96e6417eeed6','RESIGNED','2026-11-25 09:49:50.066101');
/*!40000 ALTER TABLE `timesheet_employees` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `timesheet_entries`
--

DROP TABLE IF EXISTS `timesheet_entries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `timesheet_entries` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `billable` bit(1) NOT NULL,
  `description` varchar(300) DEFAULT NULL,
  `employee_id` varchar(36) NOT NULL,
  `hours` decimal(4,2) NOT NULL,
  `project_id` varchar(36) NOT NULL,
  `project_manager_id` varchar(36) DEFAULT NULL,
  `task_id` varchar(36) DEFAULT NULL,
  `task_key` varchar(36) NOT NULL,
  `timesheet_id` varchar(36) NOT NULL,
  `work_date` date NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_entry_unique` (`timesheet_id`,`project_id`,`task_key`,`work_date`),
  KEY `idx_entry_timesheet` (`timesheet_id`),
  KEY `idx_entry_project_date` (`project_id`,`work_date`),
  CONSTRAINT `fk_entry_timesheet` FOREIGN KEY (`timesheet_id`) REFERENCES `timesheets` (`id`),
  CONSTRAINT `chk_entry_hours` CHECK (((`hours` > 0) and (`hours` <= 24)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `timesheet_entries`
--

LOCK TABLES `timesheet_entries` WRITE;
/*!40000 ALTER TABLE `timesheet_entries` DISABLE KEYS */;
INSERT INTO `timesheet_entries` VALUES ('54d4e41c-ae21-467f-8caa-dcd16dbbc0ed','2026-11-25 09:16:53.302752','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-11-25 09:16:53.302752','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9',0x01,NULL,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9',7.50,'524b879e-8a03-4570-9970-891dc52ba5c2','157eaa40-a3e5-44d6-926c-96e6417eeed6',NULL,'-','ef649475-d1f9-44bf-bb6d-6eae6764ebe6','2026-11-24'),('8df1d685-9925-45f3-b330-a46bee44f406','2026-11-25 09:16:53.297834','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-11-25 09:16:53.297834','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9',0x01,'API work','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9',8.00,'524b879e-8a03-4570-9970-891dc52ba5c2','157eaa40-a3e5-44d6-926c-96e6417eeed6',NULL,'-','ef649475-d1f9-44bf-bb6d-6eae6764ebe6','2026-11-23');
/*!40000 ALTER TABLE `timesheet_entries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `timesheet_history`
--

DROP TABLE IF EXISTS `timesheet_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `timesheet_history` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `action` enum('APPROVED','CREATED','ENTRIES_SAVED','REJECTED','REOPENED','RESUBMITTED','SUBMITTED') NOT NULL,
  `actor_id` varchar(36) DEFAULT NULL,
  `comment` varchar(500) DEFAULT NULL,
  `timesheet_id` varchar(36) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_ts_history` (`timesheet_id`,`created_at`),
  CONSTRAINT `fk_ts_history_timesheet` FOREIGN KEY (`timesheet_id`) REFERENCES `timesheets` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `timesheet_history`
--

LOCK TABLES `timesheet_history` WRITE;
/*!40000 ALTER TABLE `timesheet_history` DISABLE KEYS */;
INSERT INTO `timesheet_history` VALUES ('922bd4ce-a7c3-45c4-9f31-3f2decee8435','2026-11-25 09:16:53.315382','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-11-25 09:16:53.315382','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','ENTRIES_SAVED','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2 line(s), 15.5 h','ef649475-d1f9-44bf-bb6d-6eae6764ebe6'),('93607e8e-d316-493c-86d4-6e65a26d85a1','2026-11-25 09:16:54.213748','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-11-25 09:16:54.213748','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','SUBMITTED','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9',NULL,'ef649475-d1f9-44bf-bb6d-6eae6764ebe6'),('ac7f8b16-15e9-4d39-a8d9-9d8d4eff1bf3','2026-11-25 09:16:53.019401','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-11-25 09:16:53.019401','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','CREATED','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9',NULL,'ef649475-d1f9-44bf-bb6d-6eae6764ebe6'),('f81b75a8-3b02-4d6b-965a-9e759ea9f0cc','2026-11-25 09:16:56.237101','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:16:56.237101','157eaa40-a3e5-44d6-926c-96e6417eeed6','APPROVED','157eaa40-a3e5-44d6-926c-96e6417eeed6','good','ef649475-d1f9-44bf-bb6d-6eae6764ebe6');
/*!40000 ALTER TABLE `timesheet_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `timesheet_tasks`
--

DROP TABLE IF EXISTS `timesheet_tasks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `timesheet_tasks` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `deleted` bit(1) NOT NULL,
  `deleted_at` datetime(6) DEFAULT NULL,
  `active` bit(1) NOT NULL,
  `billable` bit(1) NOT NULL,
  `code` varchar(30) NOT NULL,
  `name` varchar(150) NOT NULL,
  `project_id` varchar(36) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_task_project_code` (`project_id`,`code`),
  KEY `idx_task_project` (`project_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `timesheet_tasks`
--

LOCK TABLES `timesheet_tasks` WRITE;
/*!40000 ALTER TABLE `timesheet_tasks` DISABLE KEYS */;
/*!40000 ALTER TABLE `timesheet_tasks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `timesheets`
--

DROP TABLE IF EXISTS `timesheets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `timesheets` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `approver_id` varchar(36) DEFAULT NULL,
  `billable_hours` decimal(6,2) NOT NULL,
  `decided_at` datetime(6) DEFAULT NULL,
  `decision_comment` varchar(500) DEFAULT NULL,
  `employee_id` varchar(36) NOT NULL,
  `employee_name` varchar(200) DEFAULT NULL,
  `resubmission_count` int NOT NULL,
  `status` enum('APPROVED','DRAFT','REJECTED','SUBMITTED') NOT NULL,
  `submitted_at` datetime(6) DEFAULT NULL,
  `total_hours` decimal(6,2) NOT NULL,
  `version` bigint NOT NULL,
  `week_start` date NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_timesheet_employee_week` (`employee_id`,`week_start`),
  KEY `idx_timesheet_status` (`status`,`approver_id`),
  KEY `idx_timesheet_week` (`week_start`),
  CONSTRAINT `chk_timesheet_hours` CHECK (((`total_hours` >= 0) and (`billable_hours` >= 0) and (`billable_hours` <= `total_hours`)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `timesheets`
--

LOCK TABLES `timesheets` WRITE;
/*!40000 ALTER TABLE `timesheets` DISABLE KEYS */;
INSERT INTO `timesheets` VALUES ('ef649475-d1f9-44bf-bb6d-6eae6764ebe6','2026-11-25 09:16:53.016991','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-11-25 09:16:56.289612','157eaa40-a3e5-44d6-926c-96e6417eeed6','157eaa40-a3e5-44d6-926c-96e6417eeed6',15.50,'2026-11-25 09:16:56.234293','good','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','Rahul Verma',0,'APPROVED','2026-11-25 09:16:54.202630',15.50,3,'2026-11-23');
/*!40000 ALTER TABLE `timesheets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `vw_timesheet_summary`
--

DROP TABLE IF EXISTS `vw_timesheet_summary`;
/*!50001 DROP VIEW IF EXISTS `vw_timesheet_summary`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_timesheet_summary` AS SELECT 
 1 AS `timesheet_id`,
 1 AS `employee_id`,
 1 AS `week_start`,
 1 AS `week_end`,
 1 AS `status`,
 1 AS `total_hours`,
 1 AS `billable_hours`,
 1 AS `non_billable_hours`,
 1 AS `project_count`,
 1 AS `submitted_at`,
 1 AS `decided_at`,
 1 AS `resubmission_count`*/;
SET character_set_client = @saved_cs_client;

--
-- Dumping events for database 'hr_timesheet_db'
--

--
-- Dumping routines for database 'hr_timesheet_db'
--
/*!50003 DROP PROCEDURE IF EXISTS `sp_timesheet_summary` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` PROCEDURE `sp_timesheet_summary`(IN p_employee_id VARCHAR(36), IN p_from DATE, IN p_to DATE)
    READS SQL DATA
    SQL SECURITY INVOKER
BEGIN
  SELECT e.project_id, SUM(e.hours) AS total_hours, SUM(CASE WHEN e.billable = 1 THEN e.hours ELSE 0 END) AS billable_hours
  FROM timesheet_entries e JOIN timesheets t ON t.id = e.timesheet_id
  WHERE e.employee_id = p_employee_id AND t.status = 'APPROVED' AND e.work_date BETWEEN p_from AND p_to
  GROUP BY e.project_id
  ORDER BY total_hours DESC;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Current Database: `hr_timesheet_db`
--

USE `hr_timesheet_db`;

--
-- Final view structure for view `vw_timesheet_summary`
--

/*!50001 DROP VIEW IF EXISTS `vw_timesheet_summary`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`abhig`@`localhost` SQL SECURITY INVOKER */
/*!50001 VIEW `vw_timesheet_summary` AS select `t`.`id` AS `timesheet_id`,`t`.`employee_id` AS `employee_id`,`t`.`week_start` AS `week_start`,(`t`.`week_start` + interval 6 day) AS `week_end`,`t`.`status` AS `status`,`t`.`total_hours` AS `total_hours`,`t`.`billable_hours` AS `billable_hours`,(`t`.`total_hours` - `t`.`billable_hours`) AS `non_billable_hours`,count(distinct `e`.`project_id`) AS `project_count`,`t`.`submitted_at` AS `submitted_at`,`t`.`decided_at` AS `decided_at`,`t`.`resubmission_count` AS `resubmission_count` from (`timesheets` `t` left join `timesheet_entries` `e` on((`e`.`timesheet_id` = `t`.`id`))) group by `t`.`id`,`t`.`employee_id`,`t`.`week_start`,`t`.`status`,`t`.`total_hours`,`t`.`billable_hours`,`t`.`submitted_at`,`t`.`decided_at`,`t`.`resubmission_count` */;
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
