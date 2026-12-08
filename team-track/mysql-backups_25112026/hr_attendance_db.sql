-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: hr_attendance_db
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
-- Current Database: `hr_attendance_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `hr_attendance_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `hr_attendance_db`;

--
-- Table structure for table `approved_leave_days`
--

DROP TABLE IF EXISTS `approved_leave_days`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `approved_leave_days` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `application_id` varchar(36) NOT NULL,
  `employee_id` varchar(36) NOT NULL,
  `leave_date` date NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_leave_day` (`employee_id`,`leave_date`,`application_id`),
  KEY `idx_leave_day_employee` (`employee_id`,`leave_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `approved_leave_days`
--

LOCK TABLES `approved_leave_days` WRITE;
/*!40000 ALTER TABLE `approved_leave_days` DISABLE KEYS */;
INSERT INTO `approved_leave_days` VALUES ('6d972530-9eec-4950-9a22-00773712f2e4','2026-11-25 09:08:38.598582','system','2026-11-25 09:08:38.598582','system','e71bf5d4-58f9-432f-94db-14a3ac5637ee','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-11-30'),('97057c4b-b477-4f98-8be1-cbaa269a34fd','2026-11-25 09:08:38.613187','system','2026-11-25 09:08:38.613187','system','e71bf5d4-58f9-432f-94db-14a3ac5637ee','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-12-01');
/*!40000 ALTER TABLE `approved_leave_days` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attendance_corrections`
--

DROP TABLE IF EXISTS `attendance_corrections`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attendance_corrections` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `employee_id` varchar(36) NOT NULL,
  `employee_name` varchar(200) DEFAULT NULL,
  `escalated` bit(1) NOT NULL,
  `manager_id` varchar(36) DEFAULT NULL,
  `reason` varchar(500) NOT NULL,
  `requested_check_in` datetime(6) NOT NULL,
  `requested_check_out` datetime(6) NOT NULL,
  `review_comment` varchar(500) DEFAULT NULL,
  `reviewed_at` datetime(6) DEFAULT NULL,
  `reviewer_id` varchar(36) DEFAULT NULL,
  `status` enum('APPROVED','CANCELLED','PENDING','REJECTED') NOT NULL,
  `work_date` date NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_correction_employee` (`employee_id`,`work_date`),
  KEY `idx_correction_status` (`status`,`manager_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendance_corrections`
--

LOCK TABLES `attendance_corrections` WRITE;
/*!40000 ALTER TABLE `attendance_corrections` DISABLE KEYS */;
INSERT INTO `attendance_corrections` VALUES ('3f13363c-8186-4abe-b69c-fb968371edd8','2026-11-25 09:09:16.743070','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-11-25 09:09:16.893589','157eaa40-a3e5-44d6-926c-96e6417eeed6','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','Rahul Verma',0x00,'157eaa40-a3e5-44d6-926c-96e6417eeed6','forgot to punch','2026-11-24 04:00:00.000000','2026-11-24 13:15:00.000000','ok','2026-11-25 09:09:16.885853','157eaa40-a3e5-44d6-926c-96e6417eeed6','APPROVED','2026-11-24');
/*!40000 ALTER TABLE `attendance_corrections` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attendance_employees`
--

DROP TABLE IF EXISTS `attendance_employees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attendance_employees` (
  `employee_id` varchar(36) NOT NULL,
  `department_id` varchar(36) DEFAULT NULL,
  `full_name` varchar(200) DEFAULT NULL,
  `joining_date` date DEFAULT NULL,
  `location_id` varchar(36) DEFAULT NULL,
  `manager_id` varchar(36) DEFAULT NULL,
  `status` varchar(15) NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  PRIMARY KEY (`employee_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendance_employees`
--

LOCK TABLES `attendance_employees` WRITE;
/*!40000 ALTER TABLE `attendance_employees` DISABLE KEYS */;
INSERT INTO `attendance_employees` VALUES ('157eaa40-a3e5-44d6-926c-96e6417eeed6','881f0ced-284f-487a-8bb3-e632adf6227a','Priya Sharma','2025-01-15','c7079255-d271-40f1-a782-a0c0aa2ac35d',NULL,'ACTIVE','2026-11-25 09:08:41.464779'),('bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','881f0ced-284f-487a-8bb3-e632adf6227a','Rahul Verma','2025-06-01','c7079255-d271-40f1-a782-a0c0aa2ac35d','157eaa40-a3e5-44d6-926c-96e6417eeed6','RESIGNED','2026-11-25 09:49:50.067954');
/*!40000 ALTER TABLE `attendance_employees` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attendance_records`
--

DROP TABLE IF EXISTS `attendance_records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attendance_records` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `check_in` datetime(6) DEFAULT NULL,
  `check_out` datetime(6) DEFAULT NULL,
  `early_departure_minutes` int NOT NULL,
  `employee_id` varchar(36) NOT NULL,
  `late_minutes` int NOT NULL,
  `overtime_minutes` int NOT NULL,
  `remarks` varchar(300) DEFAULT NULL,
  `shift_id` varchar(36) DEFAULT NULL,
  `source` enum('CORRECTION','IMPORT','SYSTEM','WEB') NOT NULL,
  `status` enum('ABSENT','HALF_DAY','MISSING_PUNCH','PRESENT') NOT NULL,
  `version` bigint NOT NULL,
  `work_date` date NOT NULL,
  `work_mode` enum('OFFICE','WFH') NOT NULL,
  `worked_minutes` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_attendance_employee_date` (`employee_id`,`work_date`),
  KEY `idx_attendance_date` (`work_date`),
  CONSTRAINT `chk_attendance_minutes` CHECK (((`worked_minutes` >= 0) and (`late_minutes` >= 0) and (`early_departure_minutes` >= 0) and (`overtime_minutes` >= 0))),
  CONSTRAINT `chk_attendance_punches` CHECK (((`check_out` is null) or (`check_in` is null) or (`check_out` >= `check_in`)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendance_records`
--

LOCK TABLES `attendance_records` WRITE;
/*!40000 ALTER TABLE `attendance_records` DISABLE KEYS */;
INSERT INTO `attendance_records` VALUES ('331ea85c-4f30-4391-a6c5-c1a0c28c6841','2026-11-25 09:09:16.380488','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-11-25 09:09:16.605576','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-11-25 09:09:16.341866','2026-11-25 09:09:16.580234',0,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9',0,0,NULL,'c9327e69-e8af-11f1-b31e-f42679825569','WEB','ABSENT',1,'2026-11-25','OFFICE',0),('6d3ad9fb-e5ba-44bc-8b16-5d449f169f0a','2026-11-25 09:09:16.885642','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:09:16.885642','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-24 04:00:00.000000','2026-11-24 13:15:00.000000',0,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9',0,75,'Corrected: forgot to punch','c9327e69-e8af-11f1-b31e-f42679825569','CORRECTION','PRESENT',0,'2026-11-24','OFFICE',555);
/*!40000 ALTER TABLE `attendance_records` ENABLE KEYS */;
UNLOCK TABLES;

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
INSERT INTO `audit_history` VALUES ('052515e0-5072-498a-840c-f6c2606a28ee','CHECK_IN','65bfcd2e-688a-4292-a194-e01e67bfc356','2026-11-25 09:09:16.397740','331ea85c-4f30-4391-a6c5-c1a0c28c6841','AttendanceRecord','2026-11-25T09:09:16.341865864Z',NULL,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9'),('a87497f9-ad46-48fe-965e-46a30b92f493','APPROVED','bed525d8-b0f7-4a01-b53e-b97004d8bad4','2026-11-25 09:09:16.892658','3f13363c-8186-4abe-b69c-fb968371edd8','AttendanceCorrection','ok',NULL,'157eaa40-a3e5-44d6-926c-96e6417eeed6'),('b5416839-16c3-4335-a637-00d9601c60a4','REQUESTED','f0c6b00f-a5a4-49f0-a05d-cd95464fc51e','2026-11-25 09:09:16.758808','3f13363c-8186-4abe-b69c-fb968371edd8','AttendanceCorrection','2026-11-24 forgot to punch',NULL,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9'),('f28e69e2-0358-4163-9188-22ea88cbb4c8','CHECK_OUT','07f79fb9-86d8-4123-8a1a-07df288507be','2026-11-25 09:09:16.604582','331ea85c-4f30-4391-a6c5-c1a0c28c6841','AttendanceRecord','2026-11-25T09:09:16.580234063Z worked=0m ot=0m',NULL,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9');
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
INSERT INTO `flyway_schema_history` VALUES (1,'1','baseline schema','SQL','V1__baseline_schema.sql',289542506,'abhig','2026-11-25 09:08:31',172,1),(2,'2','audit protection','SQL','V2__audit_protection.sql',-1996533736,'abhig','2026-11-25 09:08:31',12,1),(3,'3','functions procedures views','SQL','V3__functions_procedures_views.sql',392606675,'abhig','2026-11-25 09:08:31',146,1);
/*!40000 ALTER TABLE `flyway_schema_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `holiday_snapshots`
--

DROP TABLE IF EXISTS `holiday_snapshots`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `holiday_snapshots` (
  `holiday_id` varchar(36) NOT NULL,
  `holiday_date` date NOT NULL,
  `location_id` varchar(36) DEFAULT NULL,
  `name` varchar(150) DEFAULT NULL,
  PRIMARY KEY (`holiday_id`),
  KEY `idx_holiday_snapshot_date` (`holiday_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `holiday_snapshots`
--

LOCK TABLES `holiday_snapshots` WRITE;
/*!40000 ALTER TABLE `holiday_snapshots` DISABLE KEYS */;
/*!40000 ALTER TABLE `holiday_snapshots` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `monthly_attendance_summary`
--

DROP TABLE IF EXISTS `monthly_attendance_summary`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `monthly_attendance_summary` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `absent_days` int NOT NULL,
  `early_count` int NOT NULL,
  `employee_id` varchar(36) NOT NULL,
  `generated_at` datetime(6) NOT NULL,
  `half_days` int NOT NULL,
  `holidays` int NOT NULL,
  `late_count` int NOT NULL,
  `late_minutes` int NOT NULL,
  `leave_days` int NOT NULL,
  `missing_punches` int NOT NULL,
  `overtime_minutes` int NOT NULL,
  `present_days` int NOT NULL,
  `summary_month` int NOT NULL,
  `summary_year` int NOT NULL,
  `total_days` int NOT NULL,
  `weekly_offs` int NOT NULL,
  `wfh_days` int NOT NULL,
  `worked_minutes` int NOT NULL,
  `working_days` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_summary_employee_month` (`employee_id`,`summary_year`,`summary_month`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `monthly_attendance_summary`
--

LOCK TABLES `monthly_attendance_summary` WRITE;
/*!40000 ALTER TABLE `monthly_attendance_summary` DISABLE KEYS */;
INSERT INTO `monthly_attendance_summary` VALUES ('b61476b2-e8b2-11f1-b31e-f42679825569','2026-11-25 09:29:28.175634','sp_monthly_attendance_summary','2026-11-25 10:16:45.226148','sp_monthly_attendance_summary',17,0,'157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 10:16:45.226148',0,0,0,0,0,0,0,0,11,2026,30,9,0,0,21),('e42c6f5e-e8af-11f1-b31e-f42679825569','2026-11-25 09:09:17.021441','sp_monthly_attendance_summary','2026-11-25 09:31:58.236853','sp_monthly_attendance_summary',16,0,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-11-25 09:31:58.236853',0,0,0,0,1,0,75,1,11,2026,30,9,0,555,21);
/*!40000 ALTER TABLE `monthly_attendance_summary` ENABLE KEYS */;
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
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outbox_events`
--

LOCK TABLES `outbox_events` WRITE;
/*!40000 ALTER TABLE `outbox_events` DISABLE KEYS */;
INSERT INTO `outbox_events` VALUES (1,1,'2026-11-25 09:09:16.382948','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"102fabe1-3b52-4ab8-bd97-cff1c308b711\",\"eventType\":\"attendance.checked-in\",\"version\":1,\"timestamp\":\"2026-11-25T09:09:16.381882447Z\",\"correlationId\":\"65bfcd2e-688a-4292-a194-e01e67bfc356\",\"sourceService\":\"hr-attendance-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"attendanceId\":\"331ea85c-4f30-4391-a6c5-c1a0c28c6841\",\"date\":\"2026-11-25\",\"checkInTime\":\"2026-11-25T09:09:16.341865864Z\",\"workMode\":\"OFFICE\",\"lateMinutes\":0}','2026-11-25 09:09:16.522566','attendance.checked-in'),(2,1,'2026-11-25 09:09:16.599470','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"8a6b9546-5e8a-42bb-babc-42e7c4b94aa3\",\"eventType\":\"attendance.checked-out\",\"version\":1,\"timestamp\":\"2026-11-25T09:09:16.599390342Z\",\"correlationId\":\"07f79fb9-86d8-4123-8a1a-07df288507be\",\"sourceService\":\"hr-attendance-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"attendanceId\":\"331ea85c-4f30-4391-a6c5-c1a0c28c6841\",\"date\":\"2026-11-25\",\"checkOutTime\":\"2026-11-25T09:09:16.580234063Z\",\"workedMinutes\":0,\"overtimeMinutes\":0,\"earlyDepartureMinutes\":0}','2026-11-25 09:09:16.620907','attendance.checked-out'),(3,1,'2026-11-25 09:09:16.745165','157eaa40-a3e5-44d6-926c-96e6417eeed6','{\"metadata\":{\"eventId\":\"16d02490-325e-406f-9029-5e8581b096c7\",\"eventType\":\"notification.requested\",\"version\":1,\"timestamp\":\"2026-11-25T09:09:16.745033281Z\",\"correlationId\":\"f0c6b00f-a5a4-49f0-a05d-cd95464fc51e\",\"sourceService\":\"hr-attendance-service\"},\"employeeId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"type\":\"CORRECTION_REQUESTED\",\"templateCode\":\"CORRECTION_REQUESTED\",\"params\":{\"date\":\"2026-11-24\",\"employeeName\":\"Rahul Verma\",\"reason\":\"forgot to punch\"},\"channels\":[\"IN_APP\",\"EMAIL\"],\"referenceType\":\"ATTENDANCE\",\"referenceId\":\"3f13363c-8186-4abe-b69c-fb968371edd8\",\"dedupKey\":\"corr-req:3f13363c-8186-4abe-b69c-fb968371edd8\"}','2026-11-25 09:09:16.772691','notification.requested'),(4,1,'2026-11-25 09:09:16.886449','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"5b9e8743-79bd-4773-b36e-a9546e61830a\",\"eventType\":\"attendance.corrected\",\"version\":1,\"timestamp\":\"2026-11-25T09:09:16.886389699Z\",\"correlationId\":\"bed525d8-b0f7-4a01-b53e-b97004d8bad4\",\"sourceService\":\"hr-attendance-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"attendanceId\":\"6d3ad9fb-e5ba-44bc-8b16-5d449f169f0a\",\"date\":\"2026-11-24\",\"correctedBy\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"reason\":\"forgot to punch\"}','2026-11-25 09:09:16.905303','attendance.corrected'),(5,1,'2026-11-25 09:09:16.891089','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"bd110fd5-331a-4145-af84-9652e19a2eb8\",\"eventType\":\"notification.requested\",\"version\":1,\"timestamp\":\"2026-11-25T09:09:16.891003899Z\",\"correlationId\":\"bed525d8-b0f7-4a01-b53e-b97004d8bad4\",\"sourceService\":\"hr-attendance-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"type\":\"CORRECTION_APPROVED\",\"templateCode\":\"CORRECTION_APPROVED\",\"params\":{\"date\":\"2026-11-24\",\"comment\":\"ok\"},\"channels\":[\"IN_APP\",\"EMAIL\"],\"referenceType\":\"ATTENDANCE\",\"referenceId\":\"3f13363c-8186-4abe-b69c-fb968371edd8\",\"dedupKey\":\"corr-ok:3f13363c-8186-4abe-b69c-fb968371edd8\"}','2026-11-25 09:09:16.913303','notification.requested');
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
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `processed_events`
--

LOCK TABLES `processed_events` WRITE;
/*!40000 ALTER TABLE `processed_events` DISABLE KEYS */;
INSERT INTO `processed_events` VALUES (1,'attendance.leave-approved','4e880992-e8be-4074-8ad8-82eb0e50b95e','2026-11-25 09:08:38.613421'),(2,'attendance.employee-updated','953437ce-7d13-4940-98e6-e05c40d5719f','2026-11-25 09:08:41.464624'),(3,'attendance.employee-created','d240af18-a7ed-4fcc-8a42-cfcedce9005d','2026-11-25 09:08:41.470607'),(4,'attendance.employee-updated','a4094e8b-932c-4312-8de7-b8a3d204c050','2026-11-25 09:08:41.481838'),(5,'attendance.employee-created','ec208afb-0144-4fc5-a196-c9f02f852e2b','2026-11-25 09:08:41.482737'),(6,'attendance.employee-updated','6506ffa4-4c4d-4d49-a1b4-d854ebbed4ea','2026-11-25 09:49:48.280005'),(7,'attendance.employee-exited','82ba0762-ebc5-4bd8-86bd-6ec331d5b304','2026-11-25 09:49:49.987823'),(8,'attendance.employee-updated','5f84c234-31f7-4306-8de8-9ba9fc8a1622','2026-11-25 09:49:50.068301');
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shift_assignments`
--

DROP TABLE IF EXISTS `shift_assignments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shift_assignments` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `effective_from` date NOT NULL,
  `effective_to` date DEFAULT NULL,
  `employee_id` varchar(36) NOT NULL,
  `shift_id` varchar(36) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_assignment_employee` (`employee_id`,`effective_from`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shift_assignments`
--

LOCK TABLES `shift_assignments` WRITE;
/*!40000 ALTER TABLE `shift_assignments` DISABLE KEYS */;
/*!40000 ALTER TABLE `shift_assignments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shifts`
--

DROP TABLE IF EXISTS `shifts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shifts` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `deleted` bit(1) NOT NULL,
  `deleted_at` datetime(6) DEFAULT NULL,
  `active` bit(1) NOT NULL,
  `code` varchar(20) NOT NULL,
  `is_default` bit(1) NOT NULL,
  `end_time` time(6) NOT NULL,
  `full_day_minutes` int NOT NULL,
  `grace_minutes` int NOT NULL,
  `half_day_minutes` int NOT NULL,
  `name` varchar(80) NOT NULL,
  `overtime_threshold_minutes` int NOT NULL,
  `standard_minutes` int NOT NULL,
  `start_time` time(6) NOT NULL,
  `weekly_offs` varchar(40) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_shift_code` (`code`),
  CONSTRAINT `chk_shift_thresholds` CHECK (((`half_day_minutes` <= `full_day_minutes`) and (`full_day_minutes` <= `standard_minutes`)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shifts`
--

LOCK TABLES `shifts` WRITE;
/*!40000 ALTER TABLE `shifts` DISABLE KEYS */;
INSERT INTO `shifts` VALUES ('c9327e69-e8af-11f1-b31e-f42679825569','2026-11-25 09:08:31.764582','flyway','2026-11-25 09:08:31.764582','flyway',0x00,NULL,0x01,'GEN',0x01,'18:30:00.000000',420,15,240,'General Shift',30,480,'09:30:00.000000','SAT,SUN');
/*!40000 ALTER TABLE `shifts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `vw_monthly_attendance_summary`
--

DROP TABLE IF EXISTS `vw_monthly_attendance_summary`;
/*!50001 DROP VIEW IF EXISTS `vw_monthly_attendance_summary`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_monthly_attendance_summary` AS SELECT 
 1 AS `employee_id`,
 1 AS `summary_year`,
 1 AS `summary_month`,
 1 AS `working_days`,
 1 AS `present_days`,
 1 AS `half_days`,
 1 AS `absent_days`,
 1 AS `leave_days`,
 1 AS `holidays`,
 1 AS `weekly_offs`,
 1 AS `wfh_days`,
 1 AS `missing_punches`,
 1 AS `late_count`,
 1 AS `overtime_minutes`,
 1 AS `weekdays_in_month`,
 1 AS `attendance_percent`,
 1 AS `generated_at`*/;
SET character_set_client = @saved_cs_client;

--
-- Table structure for table `wfh_requests`
--

DROP TABLE IF EXISTS `wfh_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `wfh_requests` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `employee_id` varchar(36) NOT NULL,
  `employee_name` varchar(200) DEFAULT NULL,
  `from_date` date NOT NULL,
  `manager_id` varchar(36) DEFAULT NULL,
  `reason` varchar(500) NOT NULL,
  `review_comment` varchar(500) DEFAULT NULL,
  `reviewed_at` datetime(6) DEFAULT NULL,
  `reviewer_id` varchar(36) DEFAULT NULL,
  `status` enum('APPROVED','CANCELLED','PENDING','REJECTED') NOT NULL,
  `to_date` date NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_wfh_employee` (`employee_id`,`from_date`),
  KEY `idx_wfh_status` (`status`,`manager_id`),
  CONSTRAINT `chk_wfh_dates` CHECK ((`to_date` >= `from_date`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `wfh_requests`
--

LOCK TABLES `wfh_requests` WRITE;
/*!40000 ALTER TABLE `wfh_requests` DISABLE KEYS */;
/*!40000 ALTER TABLE `wfh_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'hr_attendance_db'
--

--
-- Dumping routines for database 'hr_attendance_db'
--
/*!50003 DROP FUNCTION IF EXISTS `fn_overtime_minutes` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` FUNCTION `fn_overtime_minutes`(p_worked INT, p_standard INT, p_threshold INT) RETURNS int
    NO SQL
    DETERMINISTIC
BEGIN
  IF p_worked > p_standard + p_threshold THEN RETURN p_worked - p_standard; END IF;
  RETURN 0;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP FUNCTION IF EXISTS `fn_working_days` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` FUNCTION `fn_working_days`(p_from DATE, p_to DATE) RETURNS int
    NO SQL
    DETERMINISTIC
BEGIN
  DECLARE v_total INT;
  DECLARE v_days INT;
  DECLARE v_extra INT;
  DECLARE v_dow INT;
  DECLARE i INT DEFAULT 0;
  IF p_to < p_from THEN RETURN 0; END IF;
  SET v_total = DATEDIFF(p_to, p_from) + 1;
  SET v_days = FLOOR(v_total / 7) * 5;
  SET v_extra = MOD(v_total, 7);
  SET v_dow = WEEKDAY(p_from);
  WHILE i < v_extra DO
    IF MOD(v_dow + i, 7) < 5 THEN SET v_days = v_days + 1; END IF;
    SET i = i + 1;
  END WHILE;
  RETURN v_days;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `sp_monthly_attendance_summary` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` PROCEDURE `sp_monthly_attendance_summary`(IN p_employee_id VARCHAR(36), IN p_year INT, IN p_month INT, IN p_location_id VARCHAR(36))
    MODIFIES SQL DATA
    SQL SECURITY INVOKER
BEGIN
  DECLARE v_start DATE;
  DECLARE v_end DATE;
  DECLARE v_today DATE;
  DECLARE v_joining DATE;
  DECLARE v_weekly_offs VARCHAR(40);

  SET v_start = STR_TO_DATE(CONCAT(p_year, '-', p_month, '-01'), '%Y-%m-%d');
  SET v_end = LAST_DAY(v_start);
  SET v_today = UTC_DATE();

  SELECT s.weekly_offs INTO v_weekly_offs
  FROM shift_assignments a JOIN shifts s ON s.id = a.shift_id
  WHERE a.employee_id = p_employee_id AND a.effective_from <= v_end AND (a.effective_to IS NULL OR a.effective_to >= v_end)
  ORDER BY a.effective_from DESC LIMIT 1;
  IF v_weekly_offs IS NULL THEN
    SELECT weekly_offs INTO v_weekly_offs FROM shifts WHERE is_default = 1 AND deleted = 0 LIMIT 1;
  END IF;
  SET v_weekly_offs = COALESCE(v_weekly_offs, 'SAT,SUN');
  SELECT joining_date INTO v_joining FROM attendance_employees WHERE employee_id = p_employee_id;

  INSERT INTO monthly_attendance_summary
    (id, employee_id, summary_year, summary_month, total_days, working_days, present_days, half_days, absent_days, leave_days, holidays, weekly_offs,
     wfh_days, missing_punches, late_count, late_minutes, early_count, worked_minutes, overtime_minutes, generated_at, created_at, updated_at, created_by, updated_by)
  WITH RECURSIVE d AS (
    SELECT v_start AS dt UNION ALL SELECT dt + INTERVAL 1 DAY FROM d WHERE dt < v_end
  ), cls AS (
    SELECT d.dt,
      CASE
        WHEN v_joining IS NOT NULL AND d.dt < v_joining THEN 'PRE_JOIN'
        WHEN a.id IS NOT NULL AND a.status IN ('PRESENT', 'HALF_DAY', 'MISSING_PUNCH') THEN a.status
        WHEN h.holiday_date IS NOT NULL THEN 'HOLIDAY'
        WHEN FIND_IN_SET(UPPER(LEFT(DAYNAME(d.dt), 3)), v_weekly_offs) > 0 THEN 'WEEKLY_OFF'
        WHEN l.leave_date IS NOT NULL THEN 'LEAVE'
        WHEN d.dt < v_today THEN 'ABSENT'
        ELSE 'UPCOMING'
      END AS day_type,
      a.work_mode, COALESCE(a.late_minutes, 0) AS late_min, COALESCE(a.early_departure_minutes, 0) AS early_min,
      COALESCE(a.worked_minutes, 0) AS worked_min, COALESCE(a.overtime_minutes, 0) AS ot_min
    FROM d
    LEFT JOIN attendance_records a ON a.employee_id = p_employee_id AND a.work_date = d.dt
    LEFT JOIN (SELECT leave_date FROM approved_leave_days WHERE employee_id = p_employee_id GROUP BY leave_date) l ON l.leave_date = d.dt
    LEFT JOIN (SELECT holiday_date FROM holiday_snapshots WHERE location_id IS NULL OR location_id = p_location_id GROUP BY holiday_date) h ON h.holiday_date = d.dt
  )
  SELECT UUID(), p_employee_id, p_year, p_month, DAY(v_end),
         SUM(day_type NOT IN ('HOLIDAY', 'WEEKLY_OFF', 'PRE_JOIN')),
         SUM(day_type = 'PRESENT'), SUM(day_type = 'HALF_DAY'), SUM(day_type = 'ABSENT'), SUM(day_type = 'LEAVE'),
         SUM(day_type = 'HOLIDAY'), SUM(day_type = 'WEEKLY_OFF'),
         SUM(work_mode = 'WFH' AND day_type IN ('PRESENT', 'HALF_DAY')), SUM(day_type = 'MISSING_PUNCH'),
         SUM(late_min > 0), SUM(late_min), SUM(early_min > 0), SUM(worked_min), SUM(ot_min),
         UTC_TIMESTAMP(6), UTC_TIMESTAMP(6), UTC_TIMESTAMP(6), 'sp_monthly_attendance_summary', 'sp_monthly_attendance_summary'
  FROM cls
  ON DUPLICATE KEY UPDATE total_days = VALUES(total_days), working_days = VALUES(working_days), present_days = VALUES(present_days),
    half_days = VALUES(half_days), absent_days = VALUES(absent_days), leave_days = VALUES(leave_days), holidays = VALUES(holidays),
    weekly_offs = VALUES(weekly_offs), wfh_days = VALUES(wfh_days), missing_punches = VALUES(missing_punches), late_count = VALUES(late_count),
    late_minutes = VALUES(late_minutes), early_count = VALUES(early_count), worked_minutes = VALUES(worked_minutes),
    overtime_minutes = VALUES(overtime_minutes), generated_at = VALUES(generated_at), updated_at = VALUES(updated_at), updated_by = VALUES(updated_by);

  SELECT total_days, working_days, present_days, half_days, absent_days, leave_days, holidays, weekly_offs, wfh_days, missing_punches,
         late_count, late_minutes, early_count, worked_minutes, overtime_minutes, generated_at
  FROM monthly_attendance_summary
  WHERE employee_id = p_employee_id AND summary_year = p_year AND summary_month = p_month;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Current Database: `hr_attendance_db`
--

USE `hr_attendance_db`;

--
-- Final view structure for view `vw_monthly_attendance_summary`
--

/*!50001 DROP VIEW IF EXISTS `vw_monthly_attendance_summary`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`abhig`@`localhost` SQL SECURITY INVOKER */
/*!50001 VIEW `vw_monthly_attendance_summary` AS select `monthly_attendance_summary`.`employee_id` AS `employee_id`,`monthly_attendance_summary`.`summary_year` AS `summary_year`,`monthly_attendance_summary`.`summary_month` AS `summary_month`,`monthly_attendance_summary`.`working_days` AS `working_days`,`monthly_attendance_summary`.`present_days` AS `present_days`,`monthly_attendance_summary`.`half_days` AS `half_days`,`monthly_attendance_summary`.`absent_days` AS `absent_days`,`monthly_attendance_summary`.`leave_days` AS `leave_days`,`monthly_attendance_summary`.`holidays` AS `holidays`,`monthly_attendance_summary`.`weekly_offs` AS `weekly_offs`,`monthly_attendance_summary`.`wfh_days` AS `wfh_days`,`monthly_attendance_summary`.`missing_punches` AS `missing_punches`,`monthly_attendance_summary`.`late_count` AS `late_count`,`monthly_attendance_summary`.`overtime_minutes` AS `overtime_minutes`,`fn_working_days`(str_to_date(concat(`monthly_attendance_summary`.`summary_year`,'-',`monthly_attendance_summary`.`summary_month`,'-01'),'%Y-%m-%d'),last_day(str_to_date(concat(`monthly_attendance_summary`.`summary_year`,'-',`monthly_attendance_summary`.`summary_month`,'-01'),'%Y-%m-%d'))) AS `weekdays_in_month`,(case when (`monthly_attendance_summary`.`working_days` = 0) then NULL else round(((100 * ((`monthly_attendance_summary`.`present_days` + (0.5 * `monthly_attendance_summary`.`half_days`)) + `monthly_attendance_summary`.`leave_days`)) / `monthly_attendance_summary`.`working_days`),1) end) AS `attendance_percent`,`monthly_attendance_summary`.`generated_at` AS `generated_at` from `monthly_attendance_summary` */;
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

-- Dump completed on 2026-11-25 17:59:34
