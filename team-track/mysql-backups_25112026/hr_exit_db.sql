-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: hr_exit_db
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
-- Current Database: `hr_exit_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `hr_exit_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `hr_exit_db`;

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
INSERT INTO `audit_history` VALUES ('02380473-b5e6-4ee2-8075-9542dddb1e76','COMPLETED','491ed942-e000-4b78-9d90-51b14fe93140','2026-11-25 09:49:48.836951','9e194ad8-82d8-4689-8ec8-056cb5559bd4','ExitTask','CLEARANCE ADMIN clearance',NULL,'hr1'),('07454f4d-796d-4f9b-93fe-8e3fdb03d32d','COMPLETED','057a3501-ac3a-40f2-98b9-c687533469dd','2026-11-25 09:49:48.802199','59e1cfe9-4874-4f5f-9555-7955ff88767a','ExitTask','CLEARANCE FINANCE clearance',NULL,'finance1'),('0c533fbb-3943-416b-9cd6-7b28e74f8b7b','COMPLETED','67b025f1-da86-453d-8155-67be0a07374f','2026-11-25 09:49:48.904263','2e0d7cd5-98a0-41a9-b955-fe7b0b3024d8','ExitTask','CHECKLIST Hand over documents and complete the leaver form',NULL,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9'),('1d615677-5da4-49eb-ae39-4d5e9b4d3e84','COMPLETED','21bb74be-9b20-4942-953e-52f1e0802507','2026-11-25 09:49:48.872921','14937ec5-4ff5-4dc2-99db-cb420a96d76c','ExitTask','CLEARANCE HR clearance',NULL,'hr1'),('215e5d6e-ee2f-4b73-89e6-065eb442972a','COMPLETED','fd7c1acd-d143-4775-ae82-71d7903e3347','2026-11-25 09:49:48.770211','dfd7c66e-fd9e-4f93-b440-3b4ce07a597f','ExitTask','CLEARANCE IT clearance',NULL,'hr1'),('21e3907d-287f-4449-97a6-55a5221ef4f3','CALCULATED','f5773006-dc8b-4d9f-b1e0-1bfaf0b2e192','2026-11-25 09:49:49.766048','8ba28e93-585f-478a-a0d0-561566d0fde4','Settlement','net 0',NULL,'payroll1'),('272b20e5-37a9-4204-a2e8-ae3a17feca98','COMPLETED','1c031d9f-76b9-405a-b217-13f226a388ec','2026-11-25 09:49:48.944407','7a34d219-6678-4d48-92d1-6445b17449a4','ExitTask','KT Knowledge transfer to the team',NULL,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9'),('36bd6c6e-3570-4ed9-846a-0d4a2d39b6dc','STATUS_MANAGER_APPROVED','63b6f5bf-08d0-4a3e-99da-4f58a9e8ba71','2026-11-25 09:49:48.442670','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','Resignation','SUBMITTED -> MANAGER_APPROVED',NULL,'157eaa40-a3e5-44d6-926c-96e6417eeed6'),('3b4d5aea-4a06-4333-8fcb-6062818baeb8','SUBMITTED','e4d61a07-1884-4e2a-afba-c31d589ee380','2026-11-25 09:49:48.046906','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','Resignation','\"2026-12-30\"',NULL,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9'),('4d8630e6-7e92-44d9-96ac-a7397a9a3d03','PROCESSED','8fdf7777-cbfe-48bb-ac08-62e95a15f731','2026-11-25 09:49:49.833411','8ba28e93-585f-478a-a0d0-561566d0fde4','Settlement','FNF-2026-0001',NULL,'payroll1'),('53bdc9ce-3b8b-49d5-9542-fbde43b05ee1','STATUS_CLEARED','a8f801cb-a1ee-4882-be89-f89cd561b3c8','2026-11-25 09:49:49.015875','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','Resignation','HR_CONFIRMED -> CLEARED',NULL,'hr1'),('551bd8e2-c9ff-469e-acdc-53b15c016b83','COMPLETED','e7bd262e-4342-4d1a-bb97-b1d94efd5ce6','2026-11-25 09:49:48.724191','7788a690-5bbf-4821-8664-ab97eb0ef167','ExitTask','CLEARANCE MANAGER clearance',NULL,'157eaa40-a3e5-44d6-926c-96e6417eeed6'),('63a166bc-b487-4aba-8ee7-e5ae011911f2','COMPLETED','068631c4-fc97-48a8-a99c-1eea5e6efa87','2026-11-25 09:49:48.979419','7d6faf30-8a42-402a-a7d0-c1da6e0b2c7e','ExitTask','ASSET Return company assets (laptop, access card)',NULL,'hr1'),('7a155432-2b69-4eab-8f2f-4e6482ed2ae8','STATUS_HR_CONFIRMED','91564f47-c3e8-40b4-90ca-b6b00cea91b4','2026-11-25 09:49:48.580106','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','Resignation','MANAGER_APPROVED -> HR_CONFIRMED',NULL,'hr1'),('7ae1c256-6a99-4221-b094-f5ac50410a9b','STATUS_COMPLETED','05d2cd51-5c1e-4e86-a4b4-6865ee775838','2026-11-25 09:49:49.895869','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','Resignation','SETTLEMENT_PENDING -> COMPLETED',NULL,'hr1'),('88e322e5-2537-4cb3-878c-b8089ca21c25','STATUS_INTERVIEW_DONE','0acef7e2-917b-4e17-bc21-e33619395fe4','2026-11-25 09:49:49.150444','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','Resignation','CLEARED -> INTERVIEW_DONE',NULL,'hr1'),('9a849887-1774-4617-816b-bd8e24b188b8','COMPLETED','a8f801cb-a1ee-4882-be89-f89cd561b3c8','2026-11-25 09:49:49.009525','e83edac1-5c39-4e92-86d9-3503e3cf57e8','ExitTask','ACCESS Revoke system access',NULL,'hr1'),('ad1f0020-c81c-4611-ad8c-a3d9b05e8864','SCHEDULED','abfd2bd6-27cc-47d3-be5d-c26460755610','2026-11-25 09:49:49.106200','e8ce9952-69b7-49f6-87a7-f0f9908657f9','ExitInterview','\"2026-11-25T09:49:49Z\"',NULL,'hr1'),('c3053163-6457-4256-b860-4914dbe05268','STATUS_SETTLEMENT_PENDING','f5773006-dc8b-4d9f-b1e0-1bfaf0b2e192','2026-11-25 09:49:49.765634','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','Resignation','INTERVIEW_DONE -> SETTLEMENT_PENDING',NULL,'payroll1'),('ea0a0074-01f2-4f39-8fdb-17c7b78d165f','COMPLETED','0acef7e2-917b-4e17-bc21-e33619395fe4','2026-11-25 09:49:49.150792','e8ce9952-69b7-49f6-87a7-f0f9908657f9','ExitInterview','true',NULL,'hr1');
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
-- Table structure for table `exit_history`
--

DROP TABLE IF EXISTS `exit_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `exit_history` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `comment` varchar(500) DEFAULT NULL,
  `from_status` varchar(20) DEFAULT NULL,
  `resignation_id` varchar(36) NOT NULL,
  `to_status` varchar(20) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_exit_history` (`resignation_id`,`created_at`),
  CONSTRAINT `fk_exit_history_resignation` FOREIGN KEY (`resignation_id`) REFERENCES `resignations` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `exit_history`
--

LOCK TABLES `exit_history` WRITE;
/*!40000 ALTER TABLE `exit_history` DISABLE KEYS */;
INSERT INTO `exit_history` VALUES ('3eb25586-a7cc-4fae-89a3-ad7dd56c052f','2026-11-25 09:49:48.442144','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:49:48.442144','157eaa40-a3e5-44d6-926c-96e6417eeed6','sorry to see you go','SUBMITTED','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','MANAGER_APPROVED'),('75d98608-33eb-407f-bebd-25f45f5fdc9e','2026-11-25 09:49:49.765342','payroll1','2026-11-25 09:49:49.765342','payroll1','Settlement calculated','INTERVIEW_DONE','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','SETTLEMENT_PENDING'),('b1733a61-00a1-4ec5-be0a-9a7874dac640','2026-11-25 09:49:47.980521','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-11-25 09:49:47.980521','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','Resignation submitted',NULL,'b6df52dd-b859-4d56-b1a3-162ea8af0bc2','SUBMITTED'),('efc1ebfa-1c3c-491d-b5de-dc4e287462a2','2026-11-25 09:49:49.150213','hr1','2026-11-25 09:49:49.150213','hr1','Exit interview completed','CLEARED','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','INTERVIEW_DONE'),('f0a84077-83e8-457c-85d7-5b31a8a734dd','2026-11-25 09:49:49.015560','hr1','2026-11-25 09:49:49.015560','hr1','All exit tasks and clearances are complete','HR_CONFIRMED','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','CLEARED'),('f777f77b-5421-4875-9643-c885ca90c345','2026-11-25 09:49:48.579808','hr1','2026-11-25 09:49:48.579808','hr1','waiver approved','MANAGER_APPROVED','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','HR_CONFIRMED'),('fb8bc3c6-dc88-4c9a-a708-b8409112d936','2026-11-25 09:49:49.895538','hr1','2026-11-25 09:49:49.895538','hr1','Exit completed','SETTLEMENT_PENDING','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','COMPLETED');
/*!40000 ALTER TABLE `exit_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `exit_interview_forms`
--

DROP TABLE IF EXISTS `exit_interview_forms`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `exit_interview_forms` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `active` bit(1) NOT NULL,
  `name` varchar(120) NOT NULL,
  `questions` json NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `exit_interview_forms`
--

LOCK TABLES `exit_interview_forms` WRITE;
/*!40000 ALTER TABLE `exit_interview_forms` DISABLE KEYS */;
INSERT INTO `exit_interview_forms` VALUES ('5d174cef-e8b5-11f1-b31e-f42679825569','2026-11-25 09:48:27.372135','flyway','2026-11-25 09:48:27.372135','flyway',0x01,'Standard Exit Interview','[{\"id\": \"q1\", \"text\": \"What is your main reason for leaving?\", \"type\": \"TEXT\", \"required\": \"true\"}, {\"id\": \"q2\", \"text\": \"How would you rate your overall experience (1-5)?\", \"type\": \"RATING\", \"required\": \"true\"}, {\"id\": \"q3\", \"text\": \"How would you rate your manager (1-5)?\", \"type\": \"RATING\", \"required\": \"false\"}, {\"id\": \"q4\", \"text\": \"What could the company have done better?\", \"type\": \"TEXT\", \"required\": \"false\"}]');
/*!40000 ALTER TABLE `exit_interview_forms` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `exit_interviews`
--

DROP TABLE IF EXISTS `exit_interviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `exit_interviews` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `answers` json DEFAULT NULL,
  `completed_at` datetime(6) DEFAULT NULL,
  `conducted_by` varchar(100) DEFAULT NULL,
  `feedback_summary` varchar(2000) DEFAULT NULL,
  `form_id` varchar(36) NOT NULL,
  `resignation_id` varchar(36) NOT NULL,
  `scheduled_at` datetime(6) DEFAULT NULL,
  `status` enum('COMPLETED','SCHEDULED') NOT NULL,
  `would_recommend` bit(1) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_interview_resignation` (`resignation_id`),
  CONSTRAINT `fk_interview_resignation` FOREIGN KEY (`resignation_id`) REFERENCES `resignations` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `exit_interviews`
--

LOCK TABLES `exit_interviews` WRITE;
/*!40000 ALTER TABLE `exit_interviews` DISABLE KEYS */;
INSERT INTO `exit_interviews` VALUES ('e8ce9952-69b7-49f6-87a7-f0f9908657f9','2026-11-25 09:49:49.105258','hr1','2026-11-25 09:49:49.151520','hr1','{\"q1\": \"relocation\", \"q2\": \"4\"}','2026-11-25 09:49:49.149528','hr1','positive experience','5d174cef-e8b5-11f1-b31e-f42679825569','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','2026-11-25 09:49:49.000000','COMPLETED',0x01);
/*!40000 ALTER TABLE `exit_interviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `exit_policy`
--

DROP TABLE IF EXISTS `exit_policy`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `exit_policy` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `default_notice_days` int NOT NULL,
  `max_waiver_days` int NOT NULL,
  `salary_days_per_month` int NOT NULL,
  `withdrawal_after_confirmation` bit(1) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `exit_policy`
--

LOCK TABLES `exit_policy` WRITE;
/*!40000 ALTER TABLE `exit_policy` DISABLE KEYS */;
INSERT INTO `exit_policy` VALUES ('5d171e5b-e8b5-11f1-b31e-f42679825569','2026-11-25 09:48:27.371124','flyway','2026-11-25 09:48:27.371124','flyway',60,30,30,0x00);
/*!40000 ALTER TABLE `exit_policy` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `exit_tasks`
--

DROP TABLE IF EXISTS `exit_tasks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `exit_tasks` (
  `task_type` varchar(12) NOT NULL,
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `completed_at` datetime(6) DEFAULT NULL,
  `completed_by` varchar(100) DEFAULT NULL,
  `due_date` date DEFAULT NULL,
  `remarks` varchar(500) DEFAULT NULL,
  `resignation_id` varchar(36) NOT NULL,
  `status` enum('DONE','PENDING') NOT NULL,
  `title` varchar(200) NOT NULL,
  `revoked_on` date DEFAULT NULL,
  `system_name` varchar(80) DEFAULT NULL,
  `asset_condition` varchar(40) DEFAULT NULL,
  `asset_tag` varchar(60) DEFAULT NULL,
  `returned_on` date DEFAULT NULL,
  `department` varchar(20) DEFAULT NULL,
  `kt_topic` varchar(200) DEFAULT NULL,
  `kt_transferee_id` varchar(36) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_task_resignation` (`resignation_id`,`status`),
  CONSTRAINT `fk_task_resignation` FOREIGN KEY (`resignation_id`) REFERENCES `resignations` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `exit_tasks`
--

LOCK TABLES `exit_tasks` WRITE;
/*!40000 ALTER TABLE `exit_tasks` DISABLE KEYS */;
INSERT INTO `exit_tasks` VALUES ('CLEARANCE','14937ec5-4ff5-4dc2-99db-cb420a96d76c','2026-11-25 09:49:48.538940','hr1','2026-11-25 09:49:48.874509','hr1','2026-11-25 09:49:48.872723','hr1','2026-12-30','done','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','DONE','HR clearance',NULL,NULL,NULL,NULL,NULL,'HR',NULL,NULL),('CHECKLIST','2e0d7cd5-98a0-41a9-b955-fe7b0b3024d8','2026-11-25 09:49:48.548227','hr1','2026-11-25 09:49:48.905903','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-11-25 09:49:48.904085','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-12-29','done','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','DONE','Hand over documents and complete the leaver form',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL),('CLEARANCE','59e1cfe9-4874-4f5f-9555-7955ff88767a','2026-11-25 09:49:48.538143','hr1','2026-11-25 09:49:48.803661','finance1','2026-11-25 09:49:48.801978','finance1','2026-12-30','done','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','DONE','FINANCE clearance',NULL,NULL,NULL,NULL,NULL,'FINANCE',NULL,NULL),('CLEARANCE','7788a690-5bbf-4821-8664-ab97eb0ef167','2026-11-25 09:49:48.536455','hr1','2026-11-25 09:49:48.728601','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:49:48.723801','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-12-30','done','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','DONE','MANAGER clearance',NULL,NULL,NULL,NULL,NULL,'MANAGER',NULL,NULL),('KT','7a34d219-6678-4d48-92d1-6445b17449a4','2026-11-25 09:49:48.558629','hr1','2026-11-25 09:49:48.946399','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-11-25 09:49:48.944102','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-12-28','done','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','DONE','Knowledge transfer to the team',NULL,NULL,NULL,NULL,NULL,NULL,'Ongoing work and responsibilities',NULL),('ASSET','7d6faf30-8a42-402a-a7d0-c1da6e0b2c7e','2026-11-25 09:49:48.568738','hr1','2026-11-25 09:49:48.980792','hr1','2026-11-25 09:49:48.979214','hr1','2026-12-30','done','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','DONE','Return company assets (laptop, access card)',NULL,NULL,'GOOD',NULL,'2026-11-25',NULL,NULL,NULL),('CLEARANCE','9e194ad8-82d8-4689-8ec8-056cb5559bd4','2026-11-25 09:49:48.538537','hr1','2026-11-25 09:49:48.838947','hr1','2026-11-25 09:49:48.836638','hr1','2026-12-30','done','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','DONE','ADMIN clearance',NULL,NULL,NULL,NULL,NULL,'ADMIN',NULL,NULL),('CLEARANCE','dfd7c66e-fd9e-4f93-b440-3b4ce07a597f','2026-11-25 09:49:48.537640','hr1','2026-11-25 09:49:48.772284','hr1','2026-11-25 09:49:48.769920','hr1','2026-12-30','done','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','DONE','IT clearance',NULL,NULL,NULL,NULL,NULL,'IT',NULL,NULL),('ACCESS','e83edac1-5c39-4e92-86d9-3503e3cf57e8','2026-11-25 09:49:48.578308','hr1','2026-11-25 09:49:49.010874','hr1','2026-11-25 09:49:49.009332','hr1','2026-12-30','done','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','DONE','Revoke system access','2026-11-25','E-mail, VPN, source control',NULL,NULL,NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `exit_tasks` ENABLE KEYS */;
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
INSERT INTO `flyway_schema_history` VALUES (1,'1','baseline schema','SQL','V1__baseline_schema.sql',874266399,'abhig','2026-11-25 09:48:27',159,1),(2,'2','audit protection','SQL','V2__audit_protection.sql',-1996533736,'abhig','2026-11-25 09:48:27',11,1),(3,'3','functions procedures seed','SQL','V3__functions_procedures_seed.sql',-100837460,'abhig','2026-11-25 09:48:27',230,1);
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
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outbox_events`
--

LOCK TABLES `outbox_events` WRITE;
/*!40000 ALTER TABLE `outbox_events` DISABLE KEYS */;
INSERT INTO `outbox_events` VALUES (1,1,'2026-11-25 09:49:47.982675','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"26134e19-7df6-40bc-af1f-400acbcaf9fc\",\"eventType\":\"resignation.submitted\",\"version\":1,\"timestamp\":\"2026-11-25T09:49:47.981495800Z\",\"correlationId\":\"e4d61a07-1884-4e2a-afba-c31d589ee380\",\"sourceService\":\"hr-exit-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"resignationId\":\"b6df52dd-b859-4d56-b1a3-162ea8af0bc2\",\"managerId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"requestedLastWorkingDay\":\"2026-12-30\",\"noticePeriodDays\":60,\"reason\":\"relocating abroad\"}','2026-11-25 09:49:48.197187','resignation.submitted'),(2,1,'2026-11-25 09:49:48.036803','157eaa40-a3e5-44d6-926c-96e6417eeed6','{\"metadata\":{\"eventId\":\"d4676eca-8a06-493d-a93b-c160d64359a6\",\"eventType\":\"notification.requested\",\"version\":1,\"timestamp\":\"2026-11-25T09:49:48.036530915Z\",\"correlationId\":\"e4d61a07-1884-4e2a-afba-c31d589ee380\",\"sourceService\":\"hr-exit-service\"},\"employeeId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"type\":\"EXIT_RESIGNATION_SUBMITTED\",\"templateCode\":\"EXIT_RESIGNATION_SUBMITTED\",\"params\":{\"lastWorkingDay\":\"2026-12-30\",\"employeeName\":\"Rahul Verma\",\"comment\":\"\"},\"channels\":[\"IN_APP\",\"EMAIL\"],\"referenceType\":\"RESIGNATION\",\"referenceId\":\"b6df52dd-b859-4d56-b1a3-162ea8af0bc2\",\"dedupKey\":\"EXIT_RESIGNATION_SUBMITTED:b6df52dd-b859-4d56-b1a3-162ea8af0bc2:157eaa40-a3e5-44d6-926c-96e6417eeed6:submitted\"}','2026-11-25 09:49:48.228374','notification.requested'),(3,1,'2026-11-25 09:49:48.443290','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"1de238a5-d569-434c-87ab-ccaebddafb45\",\"eventType\":\"notification.requested\",\"version\":1,\"timestamp\":\"2026-11-25T09:49:48.443227623Z\",\"correlationId\":\"63b6f5bf-08d0-4a3e-99da-4f58a9e8ba71\",\"sourceService\":\"hr-exit-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"type\":\"EXIT_RESIGNATION_DECIDED\",\"templateCode\":\"EXIT_RESIGNATION_DECIDED\",\"params\":{\"lastWorkingDay\":\"2026-12-30\",\"employeeName\":\"Rahul Verma\",\"comment\":\"sorry to see you go\",\"decision\":\"approved\"},\"channels\":[\"IN_APP\",\"EMAIL\"],\"referenceType\":\"RESIGNATION\",\"referenceId\":\"b6df52dd-b859-4d56-b1a3-162ea8af0bc2\",\"dedupKey\":\"EXIT_RESIGNATION_DECIDED:b6df52dd-b859-4d56-b1a3-162ea8af0bc2:bf7f7bd2-148a-4f61-8448-b5f39d99d9f9:mgr\"}','2026-11-25 09:49:48.473497','notification.requested'),(4,1,'2026-11-25 09:49:48.580485','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"62139690-efb1-4f17-ac75-080fbbebd073\",\"eventType\":\"notification.requested\",\"version\":1,\"timestamp\":\"2026-11-25T09:49:48.580422544Z\",\"correlationId\":\"91564f47-c3e8-40b4-90ca-b6b00cea91b4\",\"sourceService\":\"hr-exit-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"type\":\"EXIT_LWD_CONFIRMED\",\"templateCode\":\"EXIT_LWD_CONFIRMED\",\"params\":{\"lastWorkingDay\":\"2026-12-30\",\"employeeName\":\"Rahul Verma\",\"comment\":\"\"},\"channels\":[\"IN_APP\",\"EMAIL\"],\"referenceType\":\"RESIGNATION\",\"referenceId\":\"b6df52dd-b859-4d56-b1a3-162ea8af0bc2\",\"dedupKey\":\"EXIT_LWD_CONFIRMED:b6df52dd-b859-4d56-b1a3-162ea8af0bc2:bf7f7bd2-148a-4f61-8448-b5f39d99d9f9:confirmed\"}','2026-11-25 09:49:48.610263','notification.requested'),(5,1,'2026-11-25 09:49:49.016397','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"b45e69d2-16b5-4ff6-b3af-454951c285ea\",\"eventType\":\"notification.requested\",\"version\":1,\"timestamp\":\"2026-11-25T09:49:49.016340414Z\",\"correlationId\":\"a8f801cb-a1ee-4882-be89-f89cd561b3c8\",\"sourceService\":\"hr-exit-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"type\":\"EXIT_CLEARANCE_REQUESTED\",\"templateCode\":\"EXIT_CLEARANCE_REQUESTED\",\"params\":{\"lastWorkingDay\":\"2026-12-30\",\"employeeName\":\"Rahul Verma\",\"comment\":\"\",\"department\":\"all\"},\"channels\":[\"IN_APP\",\"EMAIL\"],\"referenceType\":\"RESIGNATION\",\"referenceId\":\"b6df52dd-b859-4d56-b1a3-162ea8af0bc2\",\"dedupKey\":\"EXIT_CLEARANCE_REQUESTED:b6df52dd-b859-4d56-b1a3-162ea8af0bc2:bf7f7bd2-148a-4f61-8448-b5f39d99d9f9:cleared\"}','2026-11-25 09:49:49.030879','notification.requested'),(6,1,'2026-11-25 09:49:49.827264','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"8162e853-4423-4122-be5c-1f696697368c\",\"eventType\":\"settlement.processed\",\"version\":1,\"timestamp\":\"2026-11-25T09:49:49.827186601Z\",\"correlationId\":\"8fdf7777-cbfe-48bb-ac08-62e95a15f731\",\"sourceService\":\"hr-exit-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"resignationId\":\"b6df52dd-b859-4d56-b1a3-162ea8af0bc2\",\"netPayable\":75000.00,\"paymentReference\":\"FNF-2026-0001\"}','2026-11-25 09:49:49.868395','settlement.processed'),(7,1,'2026-11-25 09:49:49.831216','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"b856bbec-e8b7-4d78-a3d8-e16b123a63b4\",\"eventType\":\"notification.requested\",\"version\":1,\"timestamp\":\"2026-11-25T09:49:49.831153592Z\",\"correlationId\":\"8fdf7777-cbfe-48bb-ac08-62e95a15f731\",\"sourceService\":\"hr-exit-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"type\":\"EXIT_SETTLEMENT_READY\",\"templateCode\":\"EXIT_SETTLEMENT_READY\",\"params\":{\"lastWorkingDay\":\"2026-12-30\",\"employeeName\":\"Rahul Verma\",\"comment\":\"\"},\"channels\":[\"IN_APP\",\"EMAIL\"],\"referenceType\":\"RESIGNATION\",\"referenceId\":\"b6df52dd-b859-4d56-b1a3-162ea8af0bc2\",\"dedupKey\":\"EXIT_SETTLEMENT_READY:b6df52dd-b859-4d56-b1a3-162ea8af0bc2:bf7f7bd2-148a-4f61-8448-b5f39d99d9f9:settled\"}','2026-11-25 09:49:49.857261','notification.requested'),(8,1,'2026-11-25 09:49:49.896763','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"82ba0762-ebc5-4bd8-86bd-6ec331d5b304\",\"eventType\":\"employee.exited\",\"version\":1,\"timestamp\":\"2026-11-25T09:49:49.896671041Z\",\"correlationId\":\"05d2cd51-5c1e-4e86-a4b4-6865ee775838\",\"sourceService\":\"hr-exit-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"resignationId\":\"b6df52dd-b859-4d56-b1a3-162ea8af0bc2\",\"lastWorkingDay\":\"2026-12-30\",\"exitType\":\"RESIGNED\"}','2026-11-25 09:49:49.928817','employee.exited'),(9,1,'2026-11-25 09:49:49.904216','157eaa40-a3e5-44d6-926c-96e6417eeed6','{\"metadata\":{\"eventId\":\"ca7c06a8-4cf5-4f92-9def-c42c4ab72406\",\"eventType\":\"notification.requested\",\"version\":1,\"timestamp\":\"2026-11-25T09:49:49.904130491Z\",\"correlationId\":\"05d2cd51-5c1e-4e86-a4b4-6865ee775838\",\"sourceService\":\"hr-exit-service\"},\"employeeId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"type\":\"EXIT_COMPLETED\",\"templateCode\":\"EXIT_COMPLETED\",\"params\":{\"lastWorkingDay\":\"2026-12-30\",\"employeeName\":\"Rahul Verma\",\"comment\":\"\"},\"channels\":[\"IN_APP\",\"EMAIL\"],\"referenceType\":\"RESIGNATION\",\"referenceId\":\"b6df52dd-b859-4d56-b1a3-162ea8af0bc2\",\"dedupKey\":\"EXIT_COMPLETED:b6df52dd-b859-4d56-b1a3-162ea8af0bc2:157eaa40-a3e5-44d6-926c-96e6417eeed6:done\"}','2026-11-25 09:49:49.954592','notification.requested');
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `processed_events`
--

LOCK TABLES `processed_events` WRITE;
/*!40000 ALTER TABLE `processed_events` DISABLE KEYS */;
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `resignations`
--

DROP TABLE IF EXISTS `resignations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `resignations` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `completed_at` datetime(6) DEFAULT NULL,
  `confirmed_last_working_day` date DEFAULT NULL,
  `department_id` varchar(36) DEFAULT NULL,
  `employee_id` varchar(36) NOT NULL,
  `employee_name` varchar(200) DEFAULT NULL,
  `hr_comment` varchar(500) DEFAULT NULL,
  `joining_date` date DEFAULT NULL,
  `manager_comment` varchar(500) DEFAULT NULL,
  `manager_id` varchar(36) DEFAULT NULL,
  `notice_period_days` int NOT NULL,
  `reason` varchar(1000) NOT NULL,
  `requested_last_working_day` date NOT NULL,
  `status` enum('CLEARED','COMPLETED','HR_CONFIRMED','INTERVIEW_DONE','MANAGER_APPROVED','MANAGER_REJECTED','SETTLEMENT_PENDING','SUBMITTED','WITHDRAWN') NOT NULL,
  `submitted_on` date NOT NULL,
  `version` bigint NOT NULL,
  `waiver_days` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_resignation_employee` (`employee_id`,`status`),
  KEY `idx_resignation_manager` (`manager_id`,`status`),
  KEY `idx_resignation_status` (`status`),
  CONSTRAINT `chk_resignation_dates` CHECK ((`requested_last_working_day` > `submitted_on`)),
  CONSTRAINT `chk_resignation_notice` CHECK (((`notice_period_days` >= 0) and (`waiver_days` >= 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `resignations`
--

LOCK TABLES `resignations` WRITE;
/*!40000 ALTER TABLE `resignations` DISABLE KEYS */;
INSERT INTO `resignations` VALUES ('b6df52dd-b859-4d56-b1a3-162ea8af0bc2','2026-11-25 09:49:47.964953','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-11-25 09:49:49.906690','hr1','2026-11-25 09:49:49.894929','2026-12-30','881f0ced-284f-487a-8bb3-e632adf6227a','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','Rahul Verma','waiver approved','2025-06-01','sorry to see you go','157eaa40-a3e5-44d6-926c-96e6417eeed6',60,'relocating abroad','2026-12-30','COMPLETED','2026-11-25',6,25);
/*!40000 ALTER TABLE `resignations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `settlement_lines`
--

DROP TABLE IF EXISTS `settlement_lines`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `settlement_lines` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `amount` decimal(14,2) NOT NULL,
  `code` varchar(40) NOT NULL,
  `description` varchar(200) NOT NULL,
  `settlement_id` varchar(36) NOT NULL,
  `type` enum('DEDUCTION','EARNING') NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_sline_settlement` (`settlement_id`),
  CONSTRAINT `fk_sline_settlement` FOREIGN KEY (`settlement_id`) REFERENCES `settlements` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `settlement_lines`
--

LOCK TABLES `settlement_lines` WRITE;
/*!40000 ALTER TABLE `settlement_lines` DISABLE KEYS */;
INSERT INTO `settlement_lines` VALUES ('b11d06ef-5649-4d3d-abe6-ea1d2be71e0d','2026-11-25 09:49:49.723225','payroll1','2026-11-25 09:49:49.723225','payroll1',25000.00,'LOAN_RECOVERY','Outstanding loans / advances','8ba28e93-585f-478a-a0d0-561566d0fde4','DEDUCTION'),('bf68be9f-85e4-46c4-acee-045b7d9c1195','2026-11-25 09:49:49.722322','payroll1','2026-11-25 09:49:49.722322','payroll1',100000.00,'PENDING_SALARY','Salary for 30 day(s) of the last month','8ba28e93-585f-478a-a0d0-561566d0fde4','EARNING');
/*!40000 ALTER TABLE `settlement_lines` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `settlements`
--

DROP TABLE IF EXISTS `settlements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `settlements` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `calculated_by` varchar(100) DEFAULT NULL,
  `employee_id` varchar(36) NOT NULL,
  `gross_payable` decimal(14,2) NOT NULL,
  `net_payable` decimal(14,2) NOT NULL,
  `paid_at` datetime(6) DEFAULT NULL,
  `payment_reference` varchar(80) DEFAULT NULL,
  `processed_by` varchar(100) DEFAULT NULL,
  `recoveries` decimal(14,2) NOT NULL,
  `resignation_id` varchar(36) NOT NULL,
  `status` enum('CALCULATED','PAID') NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_settlement_resignation` (`resignation_id`),
  CONSTRAINT `fk_settlement_resignation` FOREIGN KEY (`resignation_id`) REFERENCES `resignations` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `settlements`
--

LOCK TABLES `settlements` WRITE;
/*!40000 ALTER TABLE `settlements` DISABLE KEYS */;
INSERT INTO `settlements` VALUES ('8ba28e93-585f-478a-a0d0-561566d0fde4','2026-11-25 09:49:49.697970','payroll1','2026-11-25 09:49:49.837606','payroll1','payroll1','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9',100000.00,75000.00,'2026-11-25 09:49:49.826184','FNF-2026-0001','payroll1',25000.00,'b6df52dd-b859-4d56-b1a3-162ea8af0bc2','PAID');
/*!40000 ALTER TABLE `settlements` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'hr_exit_db'
--

--
-- Dumping routines for database 'hr_exit_db'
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
  IF p_joining IS NULL THEN RETURN 0; END IF;
  RETURN TIMESTAMPDIFF(MONTH, p_joining, COALESCE(p_as_of, CURDATE()));
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `sp_exit_settlement_summary` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` PROCEDURE `sp_exit_settlement_summary`(IN p_resignation_id VARCHAR(36))
    MODIFIES SQL DATA
    SQL SECURITY INVOKER
BEGIN
  UPDATE settlements s
  JOIN (SELECT settlement_id,
               SUM(CASE WHEN type = 'EARNING' THEN amount ELSE 0 END) AS earned,
               SUM(CASE WHEN type = 'DEDUCTION' THEN amount ELSE 0 END) AS deducted
        FROM settlement_lines GROUP BY settlement_id) t ON t.settlement_id = s.id
  SET s.gross_payable = t.earned, s.recoveries = t.deducted, s.net_payable = t.earned - t.deducted, s.updated_at = UTC_TIMESTAMP(6)
  WHERE s.resignation_id = p_resignation_id;

  SELECT s.id, s.gross_payable, s.recoveries, s.net_payable,
         fn_employee_tenure_months(r.joining_date, r.confirmed_last_working_day) AS tenure_months,
         GREATEST(r.notice_period_days - DATEDIFF(r.confirmed_last_working_day, r.submitted_on) - r.waiver_days, 0) AS notice_shortfall_days
  FROM settlements s JOIN resignations r ON r.id = s.resignation_id
  WHERE s.resignation_id = p_resignation_id;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-25 17:59:35
