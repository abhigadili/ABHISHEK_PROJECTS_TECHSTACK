-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: hr_leave_db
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
-- Current Database: `hr_leave_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `hr_leave_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `hr_leave_db`;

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
INSERT INTO `audit_history` VALUES ('8b14922e-ec3e-49c5-a2d4-6f750fec2bb2','APPLIED','8f1aaf2a-9c91-471b-9087-1f78849298b1','2026-11-25 09:06:58.155025','e71bf5d4-58f9-432f-94db-14a3ac5637ee','LeaveApplication','2026-11-30..2026-12-01 2.0d',NULL,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9'),('9a060093-0b49-4d1a-9fe0-6d2b377bf810','APPROVED','6b1bea1a-3ee6-4328-82fa-154caa981239','2026-11-25 09:06:59.365459','e71bf5d4-58f9-432f-94db-14a3ac5637ee','LeaveApplication','MANAGER_APPROVED',NULL,'157eaa40-a3e5-44d6-926c-96e6417eeed6');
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
INSERT INTO `flyway_schema_history` VALUES (1,'1','baseline schema','SQL','V1__baseline_schema.sql',1292199311,'abhig','2026-11-25 09:05:16',558,1),(2,'2','audit protection','SQL','V2__audit_protection.sql',-1996533736,'abhig','2026-11-25 09:05:16',39,1),(3,'3','functions triggers views procedures','SQL','V3__functions_triggers_views_procedures.sql',871760599,'abhig','2026-11-25 09:05:17',344,1);
/*!40000 ALTER TABLE `flyway_schema_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leave_applications`
--

DROP TABLE IF EXISTS `leave_applications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leave_applications` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `applied_at` datetime(6) NOT NULL,
  `cancel_reason` varchar(300) DEFAULT NULL,
  `cancel_requested` bit(1) NOT NULL,
  `days` decimal(5,1) NOT NULL,
  `decided_at` datetime(6) DEFAULT NULL,
  `employee_id` varchar(36) NOT NULL,
  `employee_name` varchar(200) DEFAULT NULL,
  `from_date` date NOT NULL,
  `half_day_end` bit(1) NOT NULL,
  `half_day_start` bit(1) NOT NULL,
  `leave_type_id` varchar(36) NOT NULL,
  `manager_id` varchar(36) DEFAULT NULL,
  `reason` varchar(500) DEFAULT NULL,
  `stage` enum('COMPLETE','HR','MANAGER') NOT NULL,
  `status` enum('APPROVED','CANCELLED','PENDING','REJECTED','WITHDRAWN') NOT NULL,
  `to_date` date NOT NULL,
  `version` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_leave_employee_dates` (`employee_id`,`from_date`,`to_date`),
  KEY `idx_leave_manager_status` (`manager_id`,`status`,`stage`),
  KEY `idx_leave_status_stage` (`status`,`stage`),
  CONSTRAINT `chk_leave_dates` CHECK ((`to_date` >= `from_date`)),
  CONSTRAINT `chk_leave_days` CHECK ((`days` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_applications`
--

LOCK TABLES `leave_applications` WRITE;
/*!40000 ALTER TABLE `leave_applications` DISABLE KEYS */;
INSERT INTO `leave_applications` VALUES ('e71bf5d4-58f9-432f-94db-14a3ac5637ee','2026-11-25 09:06:58.081946','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-11-25 09:06:59.405394','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:06:58.050918',NULL,0x00,2.0,'2026-11-25 09:06:59.316645','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','Rahul Verma','2026-11-30',0x00,0x00,'553987fa-e8af-11f1-b31e-f42679825569','157eaa40-a3e5-44d6-926c-96e6417eeed6','family function','COMPLETE','APPROVED','2026-12-01',1);
/*!40000 ALTER TABLE `leave_applications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leave_approvals`
--

DROP TABLE IF EXISTS `leave_approvals`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leave_approvals` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `action` enum('CANCEL_APPROVED','CANCEL_REJECTED','CANCEL_REQUESTED','HR_APPROVED','MANAGER_APPROVED','REJECTED','SUBMITTED','UPDATED','WITHDRAWN') NOT NULL,
  `actor_id` varchar(36) DEFAULT NULL,
  `application_id` varchar(36) NOT NULL,
  `comment` varchar(500) DEFAULT NULL,
  `stage` enum('COMPLETE','HR','MANAGER') NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_approval_application` (`application_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_approvals`
--

LOCK TABLES `leave_approvals` WRITE;
/*!40000 ALTER TABLE `leave_approvals` DISABLE KEYS */;
INSERT INTO `leave_approvals` VALUES ('1252847d-2c58-4028-bab4-89c01a72372c','2026-11-25 09:06:58.094692','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-11-25 09:06:58.094692','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','SUBMITTED','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','e71bf5d4-58f9-432f-94db-14a3ac5637ee','family function','MANAGER'),('d8cb2b67-e69a-46e2-88be-728ee7f1e667','2026-11-25 09:06:59.335188','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:06:59.335188','157eaa40-a3e5-44d6-926c-96e6417eeed6','MANAGER_APPROVED','157eaa40-a3e5-44d6-926c-96e6417eeed6','e71bf5d4-58f9-432f-94db-14a3ac5637ee','enjoy','COMPLETE');
/*!40000 ALTER TABLE `leave_approvals` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leave_attachments`
--

DROP TABLE IF EXISTS `leave_attachments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leave_attachments` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `application_id` varchar(36) NOT NULL,
  `document_id` varchar(36) NOT NULL,
  `file_name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_attachment_application` (`application_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_attachments`
--

LOCK TABLES `leave_attachments` WRITE;
/*!40000 ALTER TABLE `leave_attachments` DISABLE KEYS */;
/*!40000 ALTER TABLE `leave_attachments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leave_balance_history`
--

DROP TABLE IF EXISTS `leave_balance_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leave_balance_history` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `balance_year` int NOT NULL,
  `changed_at` datetime(6) NOT NULL,
  `changed_by` varchar(100) DEFAULT NULL,
  `employee_id` varchar(36) NOT NULL,
  `leave_type_id` varchar(36) NOT NULL,
  `new_accrued` decimal(6,2) DEFAULT NULL,
  `new_carried` decimal(6,2) DEFAULT NULL,
  `new_encashed` decimal(6,2) DEFAULT NULL,
  `new_pending` decimal(6,2) DEFAULT NULL,
  `new_used` decimal(6,2) DEFAULT NULL,
  `old_accrued` decimal(6,2) DEFAULT NULL,
  `old_carried` decimal(6,2) DEFAULT NULL,
  `old_encashed` decimal(6,2) DEFAULT NULL,
  `old_pending` decimal(6,2) DEFAULT NULL,
  `old_used` decimal(6,2) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_balance_hist_emp` (`employee_id`,`balance_year`,`changed_at`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_balance_history`
--

LOCK TABLES `leave_balance_history` WRITE;
/*!40000 ALTER TABLE `leave_balance_history` DISABLE KEYS */;
INSERT INTO `leave_balance_history` VALUES (1,2026,'2026-11-25 09:06:58.207899','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','553987fa-e8af-11f1-b31e-f42679825569',11.00,0.00,0.00,2.00,0.00,11.00,0.00,0.00,0.00,0.00),(2,2026,'2026-11-25 09:06:59.426753','157eaa40-a3e5-44d6-926c-96e6417eeed6','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','553987fa-e8af-11f1-b31e-f42679825569',11.00,0.00,0.00,0.00,2.00,11.00,0.00,0.00,2.00,0.00);
/*!40000 ALTER TABLE `leave_balance_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leave_balances`
--

DROP TABLE IF EXISTS `leave_balances`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leave_balances` (
  `employee_id` varchar(36) NOT NULL,
  `leave_type_id` varchar(36) NOT NULL,
  `balance_year` int NOT NULL,
  `accrued` decimal(6,2) NOT NULL,
  `adjusted` decimal(6,2) NOT NULL,
  `carried_forward` decimal(6,2) NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `encashed` decimal(6,2) NOT NULL,
  `opening` decimal(6,2) NOT NULL,
  `pending` decimal(6,2) NOT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `used` decimal(6,2) NOT NULL,
  `version` bigint NOT NULL,
  PRIMARY KEY (`employee_id`,`leave_type_id`,`balance_year`),
  CONSTRAINT `chk_balance_non_negative` CHECK (((`used` >= 0) and (`pending` >= 0) and (`encashed` >= 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_balances`
--

LOCK TABLES `leave_balances` WRITE;
/*!40000 ALTER TABLE `leave_balances` DISABLE KEYS */;
INSERT INTO `leave_balances` VALUES ('157eaa40-a3e5-44d6-926c-96e6417eeed6','553987fa-e8af-11f1-b31e-f42679825569',2026,11.00,0.00,0.00,'2026-11-25 09:05:56.284339',0.00,0.00,0.00,'2026-11-25 09:05:56.284339','system',0.00,0),('157eaa40-a3e5-44d6-926c-96e6417eeed6','553992aa-e8af-11f1-b31e-f42679825569',2026,11.00,0.00,0.00,'2026-11-25 09:05:56.383508',0.00,0.00,0.00,'2026-11-25 09:05:56.383508','system',0.00,0),('157eaa40-a3e5-44d6-926c-96e6417eeed6','553996fa-e8af-11f1-b31e-f42679825569',2026,16.50,0.00,0.00,'2026-11-25 09:05:56.435937',0.00,0.00,0.00,'2026-11-25 09:05:56.435937','system',0.00,0),('157eaa40-a3e5-44d6-926c-96e6417eeed6','553999ef-e8af-11f1-b31e-f42679825569',2026,13.75,0.00,0.00,'2026-11-25 09:05:56.481522',0.00,0.00,0.00,'2026-11-25 09:05:56.481522','system',0.00,0),('157eaa40-a3e5-44d6-926c-96e6417eeed6','55399cde-e8af-11f1-b31e-f42679825569',2026,0.00,0.00,0.00,'2026-11-25 09:05:56.532883',0.00,182.00,0.00,'2026-11-25 09:05:56.532883','system',0.00,0),('157eaa40-a3e5-44d6-926c-96e6417eeed6','55399fd7-e8af-11f1-b31e-f42679825569',2026,0.00,0.00,0.00,'2026-11-25 09:05:56.562563',0.00,10.00,0.00,'2026-11-25 09:05:56.562563','system',0.00,0),('bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','553987fa-e8af-11f1-b31e-f42679825569',2026,11.00,0.00,0.00,'2026-11-25 09:05:56.900439',0.00,0.00,0.00,'2026-11-25 09:06:59.406993','157eaa40-a3e5-44d6-926c-96e6417eeed6',2.00,2),('bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','553992aa-e8af-11f1-b31e-f42679825569',2026,11.00,0.00,0.00,'2026-11-25 09:05:56.940357',0.00,0.00,0.00,'2026-11-25 09:05:56.940357','system',0.00,0),('bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','553996fa-e8af-11f1-b31e-f42679825569',2026,16.50,0.00,0.00,'2026-11-25 09:05:56.983296',0.00,0.00,0.00,'2026-11-25 09:05:56.983296','system',0.00,0),('bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','553999ef-e8af-11f1-b31e-f42679825569',2026,13.75,0.00,0.00,'2026-11-25 09:05:57.014984',0.00,0.00,0.00,'2026-11-25 09:05:57.014984','system',0.00,0),('bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','55399cde-e8af-11f1-b31e-f42679825569',2026,0.00,0.00,0.00,'2026-11-25 09:05:57.051157',0.00,182.00,0.00,'2026-11-25 09:05:57.051157','system',0.00,0),('bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','55399fd7-e8af-11f1-b31e-f42679825569',2026,0.00,0.00,0.00,'2026-11-25 09:05:57.081257',0.00,10.00,0.00,'2026-11-25 09:05:57.081257','system',0.00,0);
/*!40000 ALTER TABLE `leave_balances` ENABLE KEYS */;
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
/*!50003 CREATE*/ /*!50017 DEFINER=`abhig`@`localhost`*/ /*!50003 TRIGGER `trg_leave_balance_history` AFTER UPDATE ON `leave_balances` FOR EACH ROW BEGIN
  IF NOT (OLD.accrued <=> NEW.accrued AND OLD.used <=> NEW.used AND OLD.pending <=> NEW.pending
          AND OLD.carried_forward <=> NEW.carried_forward AND OLD.encashed <=> NEW.encashed AND OLD.adjusted <=> NEW.adjusted) THEN
    INSERT INTO leave_balance_history (employee_id, leave_type_id, balance_year, old_accrued, new_accrued, old_used, new_used,
                                       old_pending, new_pending, old_carried, new_carried, old_encashed, new_encashed, changed_at, changed_by)
    VALUES (NEW.employee_id, NEW.leave_type_id, NEW.balance_year, OLD.accrued, NEW.accrued, OLD.used, NEW.used,
            OLD.pending, NEW.pending, OLD.carried_forward, NEW.carried_forward, OLD.encashed, NEW.encashed, UTC_TIMESTAMP(6), NEW.updated_by);
  END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `leave_comments`
--

DROP TABLE IF EXISTS `leave_comments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leave_comments` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `application_id` varchar(36) NOT NULL,
  `author_id` varchar(36) DEFAULT NULL,
  `comment` varchar(1000) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_comment_application` (`application_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_comments`
--

LOCK TABLES `leave_comments` WRITE;
/*!40000 ALTER TABLE `leave_comments` DISABLE KEYS */;
/*!40000 ALTER TABLE `leave_comments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leave_employees`
--

DROP TABLE IF EXISTS `leave_employees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leave_employees` (
  `employee_id` varchar(36) NOT NULL,
  `department_id` varchar(36) DEFAULT NULL,
  `full_name` varchar(200) DEFAULT NULL,
  `gender` varchar(15) DEFAULT NULL,
  `joining_date` date DEFAULT NULL,
  `location_id` varchar(36) DEFAULT NULL,
  `manager_id` varchar(36) DEFAULT NULL,
  `status` varchar(15) NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  PRIMARY KEY (`employee_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_employees`
--

LOCK TABLES `leave_employees` WRITE;
/*!40000 ALTER TABLE `leave_employees` DISABLE KEYS */;
INSERT INTO `leave_employees` VALUES ('157eaa40-a3e5-44d6-926c-96e6417eeed6','881f0ced-284f-487a-8bb3-e632adf6227a','Priya Sharma',NULL,'2025-01-15','c7079255-d271-40f1-a782-a0c0aa2ac35d',NULL,'ACTIVE','2026-11-25 09:05:53.219318'),('bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','881f0ced-284f-487a-8bb3-e632adf6227a','Rahul Verma',NULL,'2025-06-01','c7079255-d271-40f1-a782-a0c0aa2ac35d','157eaa40-a3e5-44d6-926c-96e6417eeed6','RESIGNED','2026-11-25 09:49:50.052426');
/*!40000 ALTER TABLE `leave_employees` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leave_policies`
--

DROP TABLE IF EXISTS `leave_policies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leave_policies` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `deleted` bit(1) NOT NULL,
  `deleted_at` datetime(6) DEFAULT NULL,
  `active` bit(1) NOT NULL,
  `is_default` bit(1) NOT NULL,
  `description` varchar(300) DEFAULT NULL,
  `hr_approval_threshold_days` int NOT NULL,
  `name` varchar(100) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_policies`
--

LOCK TABLES `leave_policies` WRITE;
/*!40000 ALTER TABLE `leave_policies` DISABLE KEYS */;
INSERT INTO `leave_policies` VALUES ('5539c6cf-e8af-11f1-b31e-f42679825569','2026-11-25 09:05:17.197867','flyway','2026-11-25 09:05:17.197867','flyway',0x00,NULL,0x01,0x01,'Default entitlement for all employees',5,'Standard Policy');
/*!40000 ALTER TABLE `leave_policies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leave_policy_entitlements`
--

DROP TABLE IF EXISTS `leave_policy_entitlements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leave_policy_entitlements` (
  `leave_type_id` varchar(36) NOT NULL,
  `policy_id` varchar(36) NOT NULL,
  `accrual_per_month` decimal(4,2) NOT NULL,
  `annual_days` decimal(5,1) NOT NULL,
  `carry_forward_max` decimal(5,1) NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `encashable` bit(1) NOT NULL,
  `encashment_max_days` decimal(5,1) NOT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`leave_type_id`,`policy_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_policy_entitlements`
--

LOCK TABLES `leave_policy_entitlements` WRITE;
/*!40000 ALTER TABLE `leave_policy_entitlements` DISABLE KEYS */;
INSERT INTO `leave_policy_entitlements` VALUES ('553987fa-e8af-11f1-b31e-f42679825569','5539c6cf-e8af-11f1-b31e-f42679825569',1.00,12.0,0.0,'2026-11-25 09:05:17.202644',0x00,0.0,'2026-11-25 09:05:17.202644'),('553992aa-e8af-11f1-b31e-f42679825569','5539c6cf-e8af-11f1-b31e-f42679825569',1.00,12.0,0.0,'2026-11-25 09:05:17.202644',0x00,0.0,'2026-11-25 09:05:17.202644'),('553996fa-e8af-11f1-b31e-f42679825569','5539c6cf-e8af-11f1-b31e-f42679825569',1.50,18.0,15.0,'2026-11-25 09:05:17.202644',0x01,15.0,'2026-11-25 09:05:17.202644'),('553999ef-e8af-11f1-b31e-f42679825569','5539c6cf-e8af-11f1-b31e-f42679825569',1.25,15.0,10.0,'2026-11-25 09:05:17.202644',0x01,10.0,'2026-11-25 09:05:17.202644'),('55399cde-e8af-11f1-b31e-f42679825569','5539c6cf-e8af-11f1-b31e-f42679825569',0.00,182.0,0.0,'2026-11-25 09:05:17.202644',0x00,0.0,'2026-11-25 09:05:17.202644'),('55399fd7-e8af-11f1-b31e-f42679825569','5539c6cf-e8af-11f1-b31e-f42679825569',0.00,10.0,0.0,'2026-11-25 09:05:17.202644',0x00,0.0,'2026-11-25 09:05:17.202644');
/*!40000 ALTER TABLE `leave_policy_entitlements` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leave_run_log`
--

DROP TABLE IF EXISTS `leave_run_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leave_run_log` (
  `run_key` varchar(60) NOT NULL,
  `executed_at` datetime(6) NOT NULL,
  `executed_by` varchar(100) DEFAULT NULL,
  `records_processed` int NOT NULL,
  PRIMARY KEY (`run_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_run_log`
--

LOCK TABLES `leave_run_log` WRITE;
/*!40000 ALTER TABLE `leave_run_log` DISABLE KEYS */;
/*!40000 ALTER TABLE `leave_run_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leave_types`
--

DROP TABLE IF EXISTS `leave_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leave_types` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `deleted` bit(1) NOT NULL,
  `deleted_at` datetime(6) DEFAULT NULL,
  `active` bit(1) NOT NULL,
  `attachment_required_from_days` int DEFAULT NULL,
  `balance_tracked` bit(1) NOT NULL,
  `code` varchar(20) NOT NULL,
  `description` varchar(300) DEFAULT NULL,
  `gender_restriction` varchar(10) DEFAULT NULL,
  `half_day_allowed` bit(1) NOT NULL,
  `name` varchar(80) NOT NULL,
  `paid` bit(1) NOT NULL,
  `requires_hr_approval` bit(1) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_leave_type_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_types`
--

LOCK TABLES `leave_types` WRITE;
/*!40000 ALTER TABLE `leave_types` DISABLE KEYS */;
INSERT INTO `leave_types` VALUES ('553987fa-e8af-11f1-b31e-f42679825569','2026-11-25 09:05:17.194536','flyway','2026-11-25 09:05:17.194536','flyway',0x00,NULL,0x01,NULL,0x01,'CL','Short personal leave',NULL,0x01,'Casual Leave',0x01,0x00),('553992aa-e8af-11f1-b31e-f42679825569','2026-11-25 09:05:17.194536','flyway','2026-11-25 09:05:17.194536','flyway',0x00,NULL,0x01,3,0x01,'SL','Illness; medical proof from 3 days',NULL,0x01,'Sick Leave',0x01,0x00),('553996fa-e8af-11f1-b31e-f42679825569','2026-11-25 09:05:17.194536','flyway','2026-11-25 09:05:17.194536','flyway',0x00,NULL,0x01,NULL,0x01,'EL','Accrued annual leave',NULL,0x01,'Earned Leave',0x01,0x00),('553999ef-e8af-11f1-b31e-f42679825569','2026-11-25 09:05:17.194536','flyway','2026-11-25 09:05:17.194536','flyway',0x00,NULL,0x01,NULL,0x01,'PL','Long planned leave',NULL,0x01,'Privilege Leave',0x01,0x00),('55399cde-e8af-11f1-b31e-f42679825569','2026-11-25 09:05:17.194536','flyway','2026-11-25 09:05:17.194536','flyway',0x00,NULL,0x01,NULL,0x01,'ML','Maternity (female employees)','FEMALE',0x00,'Maternity Leave',0x01,0x01),('55399fd7-e8af-11f1-b31e-f42679825569','2026-11-25 09:05:17.194536','flyway','2026-11-25 09:05:17.194536','flyway',0x00,NULL,0x01,NULL,0x01,'PTL','Paternity (male employees)','MALE',0x00,'Paternity Leave',0x01,0x01),('5539a2b2-e8af-11f1-b31e-f42679825569','2026-11-25 09:05:17.194536','flyway','2026-11-25 09:05:17.194536','flyway',0x00,NULL,0x01,NULL,0x00,'UL','Loss of pay; no balance',NULL,0x01,'Unpaid Leave',0x00,0x00),('5539a57a-e8af-11f1-b31e-f42679825569','2026-11-25 09:05:17.194536','flyway','2026-11-25 09:05:17.194536','flyway',0x00,NULL,0x01,NULL,0x01,'COMP','Granted for extra working days (HR adjusts the balance)',NULL,0x01,'Compensatory Leave',0x01,0x00);
/*!40000 ALTER TABLE `leave_types` ENABLE KEYS */;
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
INSERT INTO `outbox_events` VALUES (1,1,'2026-11-25 09:06:58.099279','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"31f338cd-02dd-4f0c-9f18-9847d12334c0\",\"eventType\":\"leave.applied\",\"version\":1,\"timestamp\":\"2026-11-25T09:06:58.097241900Z\",\"correlationId\":\"8f1aaf2a-9c91-471b-9087-1f78849298b1\",\"sourceService\":\"hr-leave-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"applicationId\":\"e71bf5d4-58f9-432f-94db-14a3ac5637ee\",\"leaveType\":\"Casual Leave\",\"fromDate\":\"2026-11-30\",\"toDate\":\"2026-12-01\",\"days\":2.0,\"managerId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"reason\":\"family function\"}','2026-11-25 09:06:58.412027','leave.applied'),(2,1,'2026-11-25 09:06:58.133743','157eaa40-a3e5-44d6-926c-96e6417eeed6','{\"metadata\":{\"eventId\":\"e4fe719b-ce28-48e3-82b6-1c6d6f830da6\",\"eventType\":\"notification.requested\",\"version\":1,\"timestamp\":\"2026-11-25T09:06:58.133453460Z\",\"correlationId\":\"8f1aaf2a-9c91-471b-9087-1f78849298b1\",\"sourceService\":\"hr-leave-service\"},\"employeeId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"type\":\"LEAVE_APPLIED\",\"templateCode\":\"LEAVE_APPLIED\",\"params\":{\"employeeName\":\"Rahul Verma\",\"comment\":\"\",\"leaveType\":\"Casual Leave\",\"fromDate\":\"2026-11-30\",\"days\":\"2.0\",\"toDate\":\"2026-12-01\"},\"channels\":[\"IN_APP\",\"EMAIL\"],\"referenceType\":\"LEAVE\",\"referenceId\":\"e71bf5d4-58f9-432f-94db-14a3ac5637ee\",\"dedupKey\":\"LEAVE_APPLIED:e71bf5d4-58f9-432f-94db-14a3ac5637ee:157eaa40-a3e5-44d6-926c-96e6417eeed6:applied\"}','2026-11-25 09:06:58.460805','notification.requested'),(3,1,'2026-11-25 09:06:59.337851','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"4e880992-e8be-4074-8ad8-82eb0e50b95e\",\"eventType\":\"leave.approved\",\"version\":1,\"timestamp\":\"2026-11-25T09:06:59.337639377Z\",\"correlationId\":\"6b1bea1a-3ee6-4328-82fa-154caa981239\",\"sourceService\":\"hr-leave-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"applicationId\":\"e71bf5d4-58f9-432f-94db-14a3ac5637ee\",\"leaveType\":\"Casual Leave\",\"fromDate\":\"2026-11-30\",\"toDate\":\"2026-12-01\",\"days\":2.0,\"decidedBy\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"comment\":\"enjoy\"}','2026-11-25 09:06:59.465569','leave.approved'),(4,1,'2026-11-25 09:06:59.357298','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"2247d05a-9695-43d6-abaf-d1c53ee6ce04\",\"eventType\":\"notification.requested\",\"version\":1,\"timestamp\":\"2026-11-25T09:06:59.357068310Z\",\"correlationId\":\"6b1bea1a-3ee6-4328-82fa-154caa981239\",\"sourceService\":\"hr-leave-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"type\":\"LEAVE_APPROVED\",\"templateCode\":\"LEAVE_APPROVED\",\"params\":{\"employeeName\":\"Rahul Verma\",\"comment\":\"enjoy\",\"leaveType\":\"Casual Leave\",\"fromDate\":\"2026-11-30\",\"days\":\"2.0\",\"toDate\":\"2026-12-01\"},\"channels\":[\"IN_APP\",\"EMAIL\"],\"referenceType\":\"LEAVE\",\"referenceId\":\"e71bf5d4-58f9-432f-94db-14a3ac5637ee\",\"dedupKey\":\"LEAVE_APPROVED:e71bf5d4-58f9-432f-94db-14a3ac5637ee:bf7f7bd2-148a-4f61-8448-b5f39d99d9f9:approved\"}','2026-11-25 09:06:59.500544','notification.requested');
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
INSERT INTO `processed_events` VALUES (1,'leave.employee-updated','953437ce-7d13-4940-98e6-e05c40d5719f','2026-11-25 09:05:53.213188'),(2,'leave.employee-updated','a4094e8b-932c-4312-8de7-b8a3d204c050','2026-11-25 09:05:53.779986'),(3,'leave.employee-created','d240af18-a7ed-4fcc-8a42-cfcedce9005d','2026-11-25 09:05:56.579568'),(4,'leave.employee-created','ec208afb-0144-4fc5-a196-c9f02f852e2b','2026-11-25 09:05:57.086159'),(5,'leave.employee-updated','6506ffa4-4c4d-4d49-a1b4-d854ebbed4ea','2026-11-25 09:49:48.274461'),(6,'leave.employee-exited','82ba0762-ebc5-4bd8-86bd-6ec331d5b304','2026-11-25 09:49:49.981590'),(7,'leave.employee-updated','5f84c234-31f7-4306-8de8-9ba9fc8a1622','2026-11-25 09:49:50.052762');
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `vw_employee_leave_summary`
--

DROP TABLE IF EXISTS `vw_employee_leave_summary`;
/*!50001 DROP VIEW IF EXISTS `vw_employee_leave_summary`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_employee_leave_summary` AS SELECT 
 1 AS `employee_id`,
 1 AS `balance_year`,
 1 AS `leave_type_code`,
 1 AS `leave_type_name`,
 1 AS `entitled`,
 1 AS `used`,
 1 AS `pending`,
 1 AS `encashed`,
 1 AS `available`*/;
SET character_set_client = @saved_cs_client;

--
-- Dumping events for database 'hr_leave_db'
--

--
-- Dumping routines for database 'hr_leave_db'
--
/*!50003 DROP FUNCTION IF EXISTS `fn_leave_duration` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` FUNCTION `fn_leave_duration`(p_from DATE, p_to DATE, p_half_start TINYINT, p_half_end TINYINT, p_holidays INT) RETURNS decimal(5,1)
    NO SQL
    DETERMINISTIC
BEGIN
  DECLARE v_days DECIMAL(5,1);
  SET v_days = fn_working_days(p_from, p_to) - p_holidays;
  IF v_days < 0 THEN SET v_days = 0; END IF;
  IF p_from = p_to THEN
    IF (p_half_start = 1 OR p_half_end = 1) AND v_days > 0 THEN SET v_days = 0.5; END IF;
  ELSE
    IF p_half_start = 1 AND WEEKDAY(p_from) < 5 THEN SET v_days = v_days - 0.5; END IF;
    IF p_half_end = 1 AND WEEKDAY(p_to) < 5 THEN SET v_days = v_days - 0.5; END IF;
  END IF;
  IF v_days < 0 THEN SET v_days = 0; END IF;
  RETURN v_days;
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
  SET v_dow = WEEKDAY(p_from);                     -- 0 = Monday ... 6 = Sunday (the leftover days start on the same weekday)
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
/*!50003 DROP PROCEDURE IF EXISTS `sp_calculate_leave_balance` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` PROCEDURE `sp_calculate_leave_balance`(IN p_employee_id VARCHAR(36), IN p_year INT)
    READS SQL DATA
    SQL SECURITY INVOKER
BEGIN
  SELECT t.id AS leave_type_id, t.code AS leave_type_code,
         (b.opening + b.accrued + b.carried_forward + b.adjusted) AS entitled,
         b.used AS used_recorded, COALESCE(u.days, 0) AS used_from_applications,
         b.pending AS pending_recorded, COALESCE(p.days, 0) AS pending_from_applications,
         (b.opening + b.accrued + b.carried_forward + b.adjusted - b.used - b.pending - b.encashed) AS available
  FROM leave_balances b
  JOIN leave_types t ON t.id = b.leave_type_id
  LEFT JOIN (SELECT leave_type_id, SUM(days) AS days FROM leave_applications
             WHERE employee_id = p_employee_id AND status = 'APPROVED' AND YEAR(from_date) = p_year GROUP BY leave_type_id) u ON u.leave_type_id = b.leave_type_id
  LEFT JOIN (SELECT leave_type_id, SUM(days) AS days FROM leave_applications
             WHERE employee_id = p_employee_id AND status = 'PENDING' AND YEAR(from_date) = p_year GROUP BY leave_type_id) p ON p.leave_type_id = b.leave_type_id
  WHERE b.employee_id = p_employee_id AND b.balance_year = p_year
  ORDER BY t.code;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Current Database: `hr_leave_db`
--

USE `hr_leave_db`;

--
-- Final view structure for view `vw_employee_leave_summary`
--

/*!50001 DROP VIEW IF EXISTS `vw_employee_leave_summary`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`abhig`@`localhost` SQL SECURITY INVOKER */
/*!50001 VIEW `vw_employee_leave_summary` AS select `b`.`employee_id` AS `employee_id`,`b`.`balance_year` AS `balance_year`,`t`.`code` AS `leave_type_code`,`t`.`name` AS `leave_type_name`,(((`b`.`opening` + `b`.`accrued`) + `b`.`carried_forward`) + `b`.`adjusted`) AS `entitled`,`b`.`used` AS `used`,`b`.`pending` AS `pending`,`b`.`encashed` AS `encashed`,((((((`b`.`opening` + `b`.`accrued`) + `b`.`carried_forward`) + `b`.`adjusted`) - `b`.`used`) - `b`.`pending`) - `b`.`encashed`) AS `available` from (`leave_balances` `b` join `leave_types` `t` on((`t`.`id` = `b`.`leave_type_id`))) */;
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
