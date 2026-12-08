-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: hr_payroll_db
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
-- Current Database: `hr_payroll_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `hr_payroll_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `hr_payroll_db`;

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
INSERT INTO `audit_history` VALUES ('31b27459-5aa3-4d68-adde-0d29fd8f930c','FINAL_SETTLEMENT','8fdf7777-cbfe-48bb-ac08-62e95a15f731','2026-11-25 09:49:49.910017','382abe31-2723-428e-8724-94a354fb18d8','PayrollAdjustment','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9 75000.00',NULL,'system'),('3d2f5b53-a007-4186-9feb-14c448c8c766','ASSIGNED','68b33593-af2c-49fa-9515-55310639fe99','2026-11-25 09:29:00.525891','19ea22f6-c668-48d8-abe1-71af00c38795','EmployeeSalary','Standard Structure CTC=2400000','157eaa40-a3e5-44d6-926c-96e6417eeed6','payroll1'),('4ad12484-4e69-4ff4-8ba1-99588936017c','CREATED','08c99cfd-c5fe-49e6-a5c6-dd6dc76dc88e','2026-11-25 09:29:27.319047','4df29ee1-0f3b-44b8-b330-a45968f99ebe','Loan','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9 30000',NULL,'payroll1'),('524fde78-0aca-4e3e-96fb-afc945e90b1e','ASSIGNED','34a5dd3f-4b48-46eb-b9a4-b4cccca59288','2026-11-25 09:28:59.729841','3eb3f46b-b613-49b1-afd1-5e98cd3a934b','EmployeeSalary','Standard Structure CTC=1200000','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','payroll1'),('5f4046ed-4fb7-4c85-b63d-a6bf2b686340','APPROVED','ce3e187c-b2f4-4e9b-800a-3ca75f54ff90','2026-11-25 09:31:59.941921','9c2e137d-3525-4479-b2b7-d8fad8f083e9','PayrollRun','2026-11',NULL,'finance1'),('6e484e08-3ea0-46d5-aa85-8092038c3e8d','FINALIZED','bececcb7-4992-47e5-8c3c-b61142a82312','2026-11-25 09:32:00.200804','9c2e137d-3525-4479-b2b7-d8fad8f083e9','PayrollRun','2026-11',NULL,'payroll1'),('7d157c70-767e-45dc-b2ab-9875d335cab6','CREATED','3079a271-8e52-4a67-bd75-4e76a3262ed4','2026-11-25 09:29:27.116041','dc2d57bb-60a6-457f-a9c4-34658bb26b3f','PayrollAdjustment','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9 BONUS 5000',NULL,'payroll1'),('89fd6246-9e49-4f64-ad12-a8f8bee75d43','PROCESSED','472da939-bd57-414b-9c48-25111e50a505','2026-11-25 09:31:59.291506','9c2e137d-3525-4479-b2b7-d8fad8f083e9','PayrollRun','2 employees, net 23061.88',NULL,'payroll1'),('b95c0eb4-f506-436d-8a17-aca4f16d00d0','CREATED','953ff2c1-ca42-4991-85e5-fb1f4cf0426d','2026-11-25 09:29:26.683545','9c2e137d-3525-4479-b2b7-d8fad8f083e9','PayrollRun','2026-11',NULL,'payroll1'),('ef69482b-acc5-4e17-bce8-86d8439f0f40','PAYSLIPS_GENERATED','bececcb7-4992-47e5-8c3c-b61142a82312','2026-11-25 09:32:00.987451','9c2e137d-3525-4479-b2b7-d8fad8f083e9','PayrollRun','2',NULL,'payroll1');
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
-- Table structure for table `employee_salaries`
--

DROP TABLE IF EXISTS `employee_salaries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employee_salaries` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `annual_ctc` decimal(14,2) NOT NULL,
  `currency` varchar(3) NOT NULL,
  `effective_from` date NOT NULL,
  `effective_to` date DEFAULT NULL,
  `employee_id` varchar(36) NOT NULL,
  `status` enum('ACTIVE','SUPERSEDED') NOT NULL,
  `structure_id` varchar(36) NOT NULL,
  `version` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_salary_employee` (`employee_id`,`status`,`effective_from`),
  KEY `fk_salary_structure` (`structure_id`),
  CONSTRAINT `fk_salary_structure` FOREIGN KEY (`structure_id`) REFERENCES `salary_structures` (`id`),
  CONSTRAINT `chk_salary_ctc` CHECK ((`annual_ctc` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employee_salaries`
--

LOCK TABLES `employee_salaries` WRITE;
/*!40000 ALTER TABLE `employee_salaries` DISABLE KEYS */;
INSERT INTO `employee_salaries` VALUES ('19ea22f6-c668-48d8-abe1-71af00c38795','2026-11-25 09:29:00.522117','payroll1','2026-11-25 09:29:00.522117','payroll1',2400000.00,'INR','2025-01-15',NULL,'157eaa40-a3e5-44d6-926c-96e6417eeed6','ACTIVE','78d6df7c-e8b2-11f1-b31e-f42679825569',0),('3eb3f46b-b613-49b1-afd1-5e98cd3a934b','2026-11-25 09:28:59.625654','payroll1','2026-11-25 09:28:59.625654','payroll1',1200000.00,'INR','2025-06-01',NULL,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','ACTIVE','78d6df7c-e8b2-11f1-b31e-f42679825569',0);
/*!40000 ALTER TABLE `employee_salaries` ENABLE KEYS */;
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
/*!50003 CREATE*/ /*!50017 DEFINER=`abhig`@`localhost`*/ /*!50003 TRIGGER `trg_salary_history_insert` AFTER INSERT ON `employee_salaries` FOR EACH ROW BEGIN
  INSERT INTO salary_revision_history (employee_id, salary_id, action, old_ctc, new_ctc, old_status, new_status, effective_from, changed_at, changed_by)
  VALUES (NEW.employee_id, NEW.id, 'CREATED', NULL, NEW.annual_ctc, NULL, NEW.status, NEW.effective_from, UTC_TIMESTAMP(6), NEW.created_by);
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
/*!50003 CREATE*/ /*!50017 DEFINER=`abhig`@`localhost`*/ /*!50003 TRIGGER `trg_salary_history_update` AFTER UPDATE ON `employee_salaries` FOR EACH ROW BEGIN
  IF NOT (OLD.annual_ctc <=> NEW.annual_ctc AND OLD.status <=> NEW.status) THEN
    INSERT INTO salary_revision_history (employee_id, salary_id, action, old_ctc, new_ctc, old_status, new_status, effective_from, changed_at, changed_by)
    VALUES (NEW.employee_id, NEW.id, 'UPDATED', OLD.annual_ctc, NEW.annual_ctc, OLD.status, NEW.status, NEW.effective_from, UTC_TIMESTAMP(6), NEW.updated_by);
  END IF;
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
INSERT INTO `flyway_schema_history` VALUES (1,'1','baseline schema','SQL','V1__baseline_schema.sql',-535889394,'abhig','2026-11-25 09:27:44',323,1),(2,'2','audit protection','SQL','V2__audit_protection.sql',-1996533736,'abhig','2026-11-25 09:27:44',15,1),(3,'3','functions triggers procedures views','SQL','V3__functions_triggers_procedures_views.sql',1690202769,'abhig','2026-11-25 09:27:45',507,1);
/*!40000 ALTER TABLE `flyway_schema_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `loan_deductions`
--

DROP TABLE IF EXISTS `loan_deductions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `loan_deductions` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `amount` decimal(14,2) NOT NULL,
  `employee_id` varchar(36) NOT NULL,
  `loan_id` varchar(36) NOT NULL,
  `run_id` varchar(36) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_loan_ded_run` (`run_id`),
  KEY `idx_loan_ded_loan` (`loan_id`),
  CONSTRAINT `fk_loan_ded_loan` FOREIGN KEY (`loan_id`) REFERENCES `loans` (`id`),
  CONSTRAINT `fk_loan_ded_run` FOREIGN KEY (`run_id`) REFERENCES `payroll_runs` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `loan_deductions`
--

LOCK TABLES `loan_deductions` WRITE;
/*!40000 ALTER TABLE `loan_deductions` DISABLE KEYS */;
INSERT INTO `loan_deductions` VALUES ('5c1910a8-8139-49bc-9c10-e1bbb0386dcf','2026-11-25 09:31:59.258933','payroll1','2026-11-25 09:31:59.258933','payroll1',5000.00,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','4df29ee1-0f3b-44b8-b330-a45968f99ebe','9c2e137d-3525-4479-b2b7-d8fad8f083e9');
/*!40000 ALTER TABLE `loan_deductions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `loans`
--

DROP TABLE IF EXISTS `loans`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `loans` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `description` varchar(120) NOT NULL,
  `emi` decimal(14,2) NOT NULL,
  `employee_id` varchar(36) NOT NULL,
  `outstanding` decimal(14,2) NOT NULL,
  `principal` decimal(14,2) NOT NULL,
  `start_month` varchar(7) NOT NULL,
  `status` enum('ACTIVE','CLOSED') NOT NULL,
  `version` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_loan_employee` (`employee_id`,`status`),
  CONSTRAINT `chk_loan_amounts` CHECK (((`emi` > 0) and (`principal` > 0) and (`outstanding` >= 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `loans`
--

LOCK TABLES `loans` WRITE;
/*!40000 ALTER TABLE `loans` DISABLE KEYS */;
INSERT INTO `loans` VALUES ('4df29ee1-0f3b-44b8-b330-a45968f99ebe','2026-11-25 09:29:27.317030','payroll1','2026-11-25 09:31:59.273120','payroll1','laptop advance',5000.00,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9',25000.00,30000.00,'2026-11','ACTIVE',1);
/*!40000 ALTER TABLE `loans` ENABLE KEYS */;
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
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outbox_events`
--

LOCK TABLES `outbox_events` WRITE;
/*!40000 ALTER TABLE `outbox_events` DISABLE KEYS */;
INSERT INTO `outbox_events` VALUES (1,1,'2026-11-25 09:32:00.109242','2026-11','{\"metadata\":{\"eventId\":\"af6e998e-e9ca-4be5-ad8a-8e871c4a0b7c\",\"eventType\":\"payroll.processed\",\"version\":1,\"timestamp\":\"2026-11-25T09:32:00.106421346Z\",\"correlationId\":\"bececcb7-4992-47e5-8c3c-b61142a82312\",\"sourceService\":\"hr-payroll-service\"},\"runId\":\"9c2e137d-3525-4479-b2b7-d8fad8f083e9\",\"month\":\"2026-11\",\"employeeCount\":2,\"totalGross\":67499.94,\"totalNet\":23061.88,\"lines\":[{\"employeeId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"departmentId\":\"881f0ced-284f-487a-8bb3-e632adf6227a\",\"gross\":38095.20,\"deductions\":38095.20,\"net\":0.00},{\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"departmentId\":\"881f0ced-284f-487a-8bb3-e632adf6227a\",\"gross\":29404.74,\"deductions\":6342.86,\"net\":23061.88}]}','2026-11-25 09:32:00.480524','payroll.processed'),(2,1,'2026-11-25 09:32:00.174747','157eaa40-a3e5-44d6-926c-96e6417eeed6','{\"metadata\":{\"eventId\":\"99784907-4fbb-41a2-8261-d091e7f56258\",\"eventType\":\"notification.requested\",\"version\":1,\"timestamp\":\"2026-11-25T09:32:00.174430223Z\",\"correlationId\":\"bececcb7-4992-47e5-8c3c-b61142a82312\",\"sourceService\":\"hr-payroll-service\"},\"employeeId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"type\":\"PAYROLL_COMPLETED\",\"templateCode\":\"PAYROLL_COMPLETED\",\"params\":{\"month\":\"2026-11\"},\"channels\":[\"IN_APP\",\"EMAIL\"],\"referenceType\":\"PAYROLL_RUN\",\"referenceId\":\"9c2e137d-3525-4479-b2b7-d8fad8f083e9\",\"dedupKey\":\"payroll-done:9c2e137d-3525-4479-b2b7-d8fad8f083e9:157eaa40-a3e5-44d6-926c-96e6417eeed6\"}','2026-11-25 09:32:00.548263','notification.requested'),(3,1,'2026-11-25 09:32:00.194569','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"d92fe8bc-b98f-4c91-af29-95c8d06b7053\",\"eventType\":\"notification.requested\",\"version\":1,\"timestamp\":\"2026-11-25T09:32:00.194364662Z\",\"correlationId\":\"bececcb7-4992-47e5-8c3c-b61142a82312\",\"sourceService\":\"hr-payroll-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"type\":\"PAYROLL_COMPLETED\",\"templateCode\":\"PAYROLL_COMPLETED\",\"params\":{\"month\":\"2026-11\"},\"channels\":[\"IN_APP\",\"EMAIL\"],\"referenceType\":\"PAYROLL_RUN\",\"referenceId\":\"9c2e137d-3525-4479-b2b7-d8fad8f083e9\",\"dedupKey\":\"payroll-done:9c2e137d-3525-4479-b2b7-d8fad8f083e9:bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\"}','2026-11-25 09:32:00.524353','notification.requested'),(4,1,'2026-11-25 09:32:00.918475','157eaa40-a3e5-44d6-926c-96e6417eeed6','{\"metadata\":{\"eventId\":\"866a1207-dc07-4b18-9896-abb07d389a80\",\"eventType\":\"payslip.generated\",\"version\":1,\"timestamp\":\"2026-11-25T09:32:00.918244666Z\",\"correlationId\":\"bececcb7-4992-47e5-8c3c-b61142a82312\",\"sourceService\":\"hr-payroll-service\"},\"employeeId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"payslipId\":\"e4eda688-4947-4f0d-bf9b-73365eab8bae\",\"month\":\"2026-11\",\"filePath\":\"payslips/2026-11/17284e0a-f985-4996-8ce3-8694bdaa35a0.pdf\",\"fileName\":\"payslip-EMP00001-2026-11.pdf\"}','2026-11-25 09:32:01.061984','payslip.generated'),(5,1,'2026-11-25 09:32:00.932408','157eaa40-a3e5-44d6-926c-96e6417eeed6','{\"metadata\":{\"eventId\":\"64795686-afda-49f8-adae-9c4b2457aa73\",\"eventType\":\"notification.requested\",\"version\":1,\"timestamp\":\"2026-11-25T09:32:00.932144083Z\",\"correlationId\":\"bececcb7-4992-47e5-8c3c-b61142a82312\",\"sourceService\":\"hr-payroll-service\"},\"employeeId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"type\":\"PAYSLIP_AVAILABLE\",\"templateCode\":\"PAYSLIP_AVAILABLE\",\"params\":{\"month\":\"2026-11\"},\"channels\":[\"IN_APP\",\"EMAIL\"],\"referenceType\":\"PAYSLIP\",\"referenceId\":\"e4eda688-4947-4f0d-bf9b-73365eab8bae\",\"dedupKey\":\"payslip:e4eda688-4947-4f0d-bf9b-73365eab8bae\"}','2026-11-25 09:32:01.117902','notification.requested'),(6,1,'2026-11-25 09:32:00.968249','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"9467ddbc-39b4-44db-bd52-167fb307373c\",\"eventType\":\"payslip.generated\",\"version\":1,\"timestamp\":\"2026-11-25T09:32:00.968068011Z\",\"correlationId\":\"bececcb7-4992-47e5-8c3c-b61142a82312\",\"sourceService\":\"hr-payroll-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"payslipId\":\"37e79be2-7519-434f-ae1e-e34850508d5e\",\"month\":\"2026-11\",\"filePath\":\"payslips/2026-11/bcf1ec99-da9c-40f3-ae45-7435eac37d26.pdf\",\"fileName\":\"payslip-EMP00002-2026-11.pdf\"}','2026-11-25 09:32:01.031838','payslip.generated'),(7,1,'2026-11-25 09:32:00.980190','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"4c5cc016-cb69-488f-90b2-cd2883b96c0b\",\"eventType\":\"notification.requested\",\"version\":1,\"timestamp\":\"2026-11-25T09:32:00.979933263Z\",\"correlationId\":\"bececcb7-4992-47e5-8c3c-b61142a82312\",\"sourceService\":\"hr-payroll-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"type\":\"PAYSLIP_AVAILABLE\",\"templateCode\":\"PAYSLIP_AVAILABLE\",\"params\":{\"month\":\"2026-11\"},\"channels\":[\"IN_APP\",\"EMAIL\"],\"referenceType\":\"PAYSLIP\",\"referenceId\":\"37e79be2-7519-434f-ae1e-e34850508d5e\",\"dedupKey\":\"payslip:37e79be2-7519-434f-ae1e-e34850508d5e\"}','2026-11-25 09:32:01.091130','notification.requested');
/*!40000 ALTER TABLE `outbox_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payroll_adjustments`
--

DROP TABLE IF EXISTS `payroll_adjustments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payroll_adjustments` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `amount` decimal(14,2) NOT NULL,
  `applied_run_id` varchar(36) DEFAULT NULL,
  `description` varchar(300) DEFAULT NULL,
  `employee_id` varchar(36) NOT NULL,
  `payroll_month` varchar(7) NOT NULL,
  `reference_id` varchar(36) DEFAULT NULL,
  `status` enum('APPLIED','CANCELLED','PENDING') NOT NULL,
  `type` enum('ALLOWANCE','ARREARS','BONUS','FINAL_SETTLEMENT','OTHER_DEDUCTION','REIMBURSEMENT') NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_adjustment_employee_month` (`employee_id`,`payroll_month`,`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payroll_adjustments`
--

LOCK TABLES `payroll_adjustments` WRITE;
/*!40000 ALTER TABLE `payroll_adjustments` DISABLE KEYS */;
INSERT INTO `payroll_adjustments` VALUES ('382abe31-2723-428e-8724-94a354fb18d8','2026-11-25 09:49:49.909000','system','2026-11-25 09:49:49.909000','system',75000.00,NULL,'Full and final settlement payable (resignation b6df52dd-b859-4d56-b1a3-162ea8af0bc2)','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-11','b6df52dd-b859-4d56-b1a3-162ea8af0bc2','APPLIED','FINAL_SETTLEMENT'),('dc2d57bb-60a6-457f-a9c4-34658bb26b3f','2026-11-25 09:29:27.113971','payroll1','2026-11-25 09:31:59.273911','payroll1',5000.00,'9c2e137d-3525-4479-b2b7-d8fad8f083e9','spot award','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-11',NULL,'APPLIED','BONUS');
/*!40000 ALTER TABLE `payroll_adjustments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payroll_config`
--

DROP TABLE IF EXISTS `payroll_config`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payroll_config` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `config_key` varchar(80) NOT NULL,
  `config_value` varchar(2000) NOT NULL,
  `description` varchar(300) DEFAULT NULL,
  `effective_from` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_payroll_config_key` (`config_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payroll_config`
--

LOCK TABLES `payroll_config` WRITE;
/*!40000 ALTER TABLE `payroll_config` DISABLE KEYS */;
INSERT INTO `payroll_config` VALUES ('78d76aea-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.438984','flyway','2026-11-25 09:27:45.438984','flyway','statutory.pf.enabled','true','SAMPLE - provident fund deduction on/off','2026-11-25 09:27:45.438984'),('78d76dc1-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.438984','flyway','2026-11-25 09:27:45.438984','flyway','statutory.pf.employee_percent','12','SAMPLE - employee PF percentage (verify before production)','2026-11-25 09:27:45.438984'),('78d76efa-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.438984','flyway','2026-11-25 09:27:45.438984','flyway','statutory.pf.wage_ceiling','15000','SAMPLE - monthly PF wage ceiling (verify before production)','2026-11-25 09:27:45.438984'),('78d76fe0-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.438984','flyway','2026-11-25 09:27:45.438984','flyway','statutory.pt.slabs','[{\"upTo\":15000,\"amount\":0},{\"upTo\":25000,\"amount\":150},{\"upTo\":null,\"amount\":200}]','SAMPLE - professional tax slabs by monthly gross (verify before production)','2026-11-25 09:27:45.438984'),('78d770cc-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.438984','flyway','2026-11-25 09:27:45.438984','flyway','overtime.multiplier','2','Overtime pay multiplier over the hourly basic rate','2026-11-25 09:27:45.438984'),('78d771a7-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.438984','flyway','2026-11-25 09:27:45.438984','flyway','payroll.standard_hours_per_day','8','Hours per working day used for the hourly rate','2026-11-25 09:27:45.438984');
/*!40000 ALTER TABLE `payroll_config` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payroll_entries`
--

DROP TABLE IF EXISTS `payroll_entries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payroll_entries` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `deductions` decimal(14,2) NOT NULL,
  `department_id` varchar(36) DEFAULT NULL,
  `employee_code` varchar(30) DEFAULT NULL,
  `employee_id` varchar(36) NOT NULL,
  `employee_name` varchar(200) DEFAULT NULL,
  `gross` decimal(14,2) NOT NULL,
  `lop_days` decimal(5,1) NOT NULL,
  `net` decimal(14,2) NOT NULL,
  `overtime_minutes` int NOT NULL,
  `paid_days` decimal(5,1) NOT NULL,
  `payroll_month` varchar(7) NOT NULL,
  `run_id` varchar(36) NOT NULL,
  `salary_id` varchar(36) NOT NULL,
  `working_days` decimal(5,1) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_entry_run_employee` (`run_id`,`employee_id`),
  KEY `idx_entry_employee` (`employee_id`),
  KEY `idx_entry_run` (`run_id`),
  CONSTRAINT `fk_entry_run` FOREIGN KEY (`run_id`) REFERENCES `payroll_runs` (`id`),
  CONSTRAINT `chk_entry_amounts` CHECK (((`gross` >= 0) and (`deductions` >= 0) and (`net` >= 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payroll_entries`
--

LOCK TABLES `payroll_entries` WRITE;
/*!40000 ALTER TABLE `payroll_entries` DISABLE KEYS */;
INSERT INTO `payroll_entries` VALUES ('44e443a8-29f3-4916-afe8-ca84f5a4d735','2026-11-25 09:31:59.074359','payroll1','2026-11-25 09:31:59.271645','payroll1',38095.20,'881f0ced-284f-487a-8bb3-e632adf6227a','EMP00001','157eaa40-a3e5-44d6-926c-96e6417eeed6','Priya Sharma',38095.20,17.0,0.00,0,4.0,'2026-11','9c2e137d-3525-4479-b2b7-d8fad8f083e9','19ea22f6-c668-48d8-abe1-71af00c38795',21.0),('85c95ba7-4230-4d1e-b9b0-d69daba517a0','2026-11-25 09:31:59.106545','payroll1','2026-11-25 09:31:59.271645','payroll1',6342.86,'881f0ced-284f-487a-8bb3-e632adf6227a','EMP00002','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','Rahul Verma',29404.74,16.0,23061.88,75,5.0,'2026-11','9c2e137d-3525-4479-b2b7-d8fad8f083e9','3eb3f46b-b613-49b1-afd1-5e98cd3a934b',21.0);
/*!40000 ALTER TABLE `payroll_entries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payroll_entry_lines`
--

DROP TABLE IF EXISTS `payroll_entry_lines`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payroll_entry_lines` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `amount` decimal(14,2) NOT NULL,
  `component_code` varchar(40) NOT NULL,
  `component_name` varchar(100) NOT NULL,
  `entry_id` varchar(36) NOT NULL,
  `note` varchar(200) DEFAULT NULL,
  `type` enum('DEDUCTION','EARNING') NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_line_entry` (`entry_id`),
  KEY `idx_line_component` (`component_code`),
  CONSTRAINT `fk_line_entry` FOREIGN KEY (`entry_id`) REFERENCES `payroll_entries` (`id`),
  CONSTRAINT `chk_line_amount` CHECK ((`amount` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payroll_entry_lines`
--

LOCK TABLES `payroll_entry_lines` WRITE;
/*!40000 ALTER TABLE `payroll_entry_lines` DISABLE KEYS */;
INSERT INTO `payroll_entry_lines` VALUES ('01662071-34ad-4fb8-b3b0-0414f9ae2679','2026-11-25 09:31:59.233931','payroll1','2026-11-25 09:31:59.233931','payroll1',4761.90,'HRA','House Rent Allowance','85c95ba7-4230-4d1e-b9b0-d69daba517a0',NULL,'EARNING'),('2d1b10e4-c3ed-4e23-82ff-2382c350c78d','2026-11-25 09:31:59.240093','payroll1','2026-11-25 09:31:59.240093','payroll1',200.00,'PROFESSIONAL_TAX','Professional Tax','85c95ba7-4230-4d1e-b9b0-d69daba517a0',NULL,'DEDUCTION'),('3ceb6e49-b677-4031-97c4-adfbedec7ed8','2026-11-25 09:31:59.241168','payroll1','2026-11-25 09:31:59.241168','payroll1',5000.00,'LOAN_EMI','Loan recovery','85c95ba7-4230-4d1e-b9b0-d69daba517a0','laptop advance','DEDUCTION'),('406cb509-26c8-4d8d-a276-34ca64e85b28','2026-11-25 09:31:59.235332','payroll1','2026-11-25 09:31:59.235332','payroll1',297.62,'MEDICAL','Medical Allowance','85c95ba7-4230-4d1e-b9b0-d69daba517a0',NULL,'EARNING'),('553287a6-bea6-4248-9642-e0b30b26c132','2026-11-25 09:31:59.232200','payroll1','2026-11-25 09:31:59.232200','payroll1',36095.20,'TDS','Tax Deducted at Source','44e443a8-29f3-4916-afe8-ca84f5a4d735','limited to available pay (calculated 96720.00)','DEDUCTION'),('584d2277-776c-4dbb-a658-5386c6a91936','2026-11-25 09:31:59.229978','payroll1','2026-11-25 09:31:59.229978','payroll1',1800.00,'PF','Provident Fund','44e443a8-29f3-4916-afe8-ca84f5a4d735',NULL,'DEDUCTION'),('5b02ebde-9e51-45c5-aeb6-60942ac801b6','2026-11-25 09:31:59.235991','payroll1','2026-11-25 09:31:59.235991','payroll1',8845.23,'SPECIAL_ALLOWANCE','Special Allowance','85c95ba7-4230-4d1e-b9b0-d69daba517a0',NULL,'EARNING'),('5c6532ab-500e-4aad-8cec-86afffbe96c9','2026-11-25 09:31:59.227499','payroll1','2026-11-25 09:31:59.227499','payroll1',238.10,'MEDICAL','Medical Allowance','44e443a8-29f3-4916-afe8-ca84f5a4d735',NULL,'EARNING'),('6457695d-22e3-40d3-8542-27582c720130','2026-11-25 09:31:59.238905','payroll1','2026-11-25 09:31:59.238905','payroll1',1142.86,'PF','Provident Fund','85c95ba7-4230-4d1e-b9b0-d69daba517a0',NULL,'DEDUCTION'),('6548d81f-4416-498f-9ac0-bf3d8aab34d5','2026-11-25 09:31:59.224864','payroll1','2026-11-25 09:31:59.224864','payroll1',7619.04,'HRA','House Rent Allowance','44e443a8-29f3-4916-afe8-ca84f5a4d735',NULL,'EARNING'),('a9255dd5-2dd3-410a-81d0-bf556efe4e37','2026-11-25 09:31:59.237670','payroll1','2026-11-25 09:31:59.237670','payroll1',5000.00,'BONUS','Bonus','85c95ba7-4230-4d1e-b9b0-d69daba517a0','spot award','EARNING'),('cc97f922-8f50-4a71-b76d-a3ff742589b1','2026-11-25 09:31:59.222661','payroll1','2026-11-25 09:31:59.222661','payroll1',15238.08,'BASIC','Basic Salary','44e443a8-29f3-4916-afe8-ca84f5a4d735',NULL,'EARNING'),('d8a33ae5-276b-4f1f-af63-74de94091f87','2026-11-25 09:31:59.233167','payroll1','2026-11-25 09:31:59.233167','payroll1',9523.80,'BASIC','Basic Salary','85c95ba7-4230-4d1e-b9b0-d69daba517a0',NULL,'EARNING'),('db713458-2caa-4206-8e0e-60aca6f16699','2026-11-25 09:31:59.228610','payroll1','2026-11-25 09:31:59.228610','payroll1',14695.22,'SPECIAL_ALLOWANCE','Special Allowance','44e443a8-29f3-4916-afe8-ca84f5a4d735',NULL,'EARNING'),('dfff6a04-4621-487f-8905-8a104e3201ec','2026-11-25 09:31:59.236696','payroll1','2026-11-25 09:31:59.236696','payroll1',595.24,'OVERTIME','Overtime','85c95ba7-4230-4d1e-b9b0-d69daba517a0','75 min','EARNING'),('f4601417-52e8-4afa-b4da-53ad81899728','2026-11-25 09:31:59.230934','payroll1','2026-11-25 09:31:59.230934','payroll1',200.00,'PROFESSIONAL_TAX','Professional Tax','44e443a8-29f3-4916-afe8-ca84f5a4d735',NULL,'DEDUCTION'),('f82572c0-b562-42f9-8ab1-461b775d5f5f','2026-11-25 09:31:59.234688','payroll1','2026-11-25 09:31:59.234688','payroll1',380.95,'CONVEYANCE','Conveyance Allowance','85c95ba7-4230-4d1e-b9b0-d69daba517a0',NULL,'EARNING'),('f9bbc18b-2676-4f2f-ab85-4ccfde38bd37','2026-11-25 09:31:59.226106','payroll1','2026-11-25 09:31:59.226106','payroll1',304.76,'CONVEYANCE','Conveyance Allowance','44e443a8-29f3-4916-afe8-ca84f5a4d735',NULL,'EARNING');
/*!40000 ALTER TABLE `payroll_entry_lines` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payroll_runs`
--

DROP TABLE IF EXISTS `payroll_runs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payroll_runs` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `approved_at` datetime(6) DEFAULT NULL,
  `approved_by` varchar(100) DEFAULT NULL,
  `employee_count` int NOT NULL,
  `finalized_at` datetime(6) DEFAULT NULL,
  `finalized_by` varchar(100) DEFAULT NULL,
  `note` varchar(300) DEFAULT NULL,
  `payroll_month` varchar(7) NOT NULL,
  `processed_at` datetime(6) DEFAULT NULL,
  `processed_by` varchar(100) DEFAULT NULL,
  `status` enum('APPROVED','DRAFT','FINALIZED','PROCESSED') NOT NULL,
  `total_deductions` decimal(16,2) NOT NULL,
  `total_gross` decimal(16,2) NOT NULL,
  `total_net` decimal(16,2) NOT NULL,
  `version` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_payroll_run_month` (`payroll_month`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payroll_runs`
--

LOCK TABLES `payroll_runs` WRITE;
/*!40000 ALTER TABLE `payroll_runs` DISABLE KEYS */;
INSERT INTO `payroll_runs` VALUES ('9c2e137d-3525-4479-b2b7-d8fad8f083e9','2026-11-25 09:29:26.678914','payroll1','2026-11-25 09:32:00.204012','payroll1','2026-11-25 09:31:59.932573','finance1',2,'2026-11-25 09:32:00.089642','payroll1','November','2026-11','2026-11-25 09:31:59.274629','payroll1','FINALIZED',44438.06,67499.94,23061.88,3);
/*!40000 ALTER TABLE `payroll_runs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payslips`
--

DROP TABLE IF EXISTS `payslips`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payslips` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `employee_id` varchar(36) NOT NULL,
  `entry_id` varchar(36) NOT NULL,
  `file_name` varchar(150) NOT NULL,
  `generated_at` datetime(6) NOT NULL,
  `payroll_month` varchar(7) NOT NULL,
  `run_id` varchar(36) NOT NULL,
  `sha256` varchar(64) NOT NULL,
  `size_bytes` bigint NOT NULL,
  `storage_path` varchar(300) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_payslip_entry` (`entry_id`),
  KEY `idx_payslip_employee` (`employee_id`,`payroll_month`),
  CONSTRAINT `fk_payslip_entry` FOREIGN KEY (`entry_id`) REFERENCES `payroll_entries` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payslips`
--

LOCK TABLES `payslips` WRITE;
/*!40000 ALTER TABLE `payslips` DISABLE KEYS */;
INSERT INTO `payslips` VALUES ('37e79be2-7519-434f-ae1e-e34850508d5e','2026-11-25 09:32:00.967430','payroll1','2026-11-25 09:32:00.967430','payroll1','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','85c95ba7-4230-4d1e-b9b0-d69daba517a0','payslip-EMP00002-2026-11.pdf','2026-11-25 09:32:00.966553','2026-11','9c2e137d-3525-4479-b2b7-d8fad8f083e9','ec1e4c2dee969ee8f841bd5f4761d4a09d0ea543aca39180e32e891d3604e57a',1879,'payslips/2026-11/bcf1ec99-da9c-40f3-ae45-7435eac37d26.pdf'),('e4eda688-4947-4f0d-bf9b-73365eab8bae','2026-11-25 09:32:00.916257','payroll1','2026-11-25 09:32:00.916257','payroll1','157eaa40-a3e5-44d6-926c-96e6417eeed6','44e443a8-29f3-4916-afe8-ca84f5a4d735','payslip-EMP00001-2026-11.pdf','2026-11-25 09:32:00.905073','2026-11','9c2e137d-3525-4479-b2b7-d8fad8f083e9','5360eadf753f4a9a7334810b829426dbc3366e8e7a6733ac6f94ad5b4c2003fb',1806,'payslips/2026-11/17284e0a-f985-4996-8ce3-8694bdaa35a0.pdf');
/*!40000 ALTER TABLE `payslips` ENABLE KEYS */;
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
INSERT INTO `processed_events` VALUES (1,'payroll.settlement-processed','8162e853-4423-4122-be5c-1f696697368c','2026-11-25 09:49:49.910541');
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `salary_components`
--

DROP TABLE IF EXISTS `salary_components`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `salary_components` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `deleted` bit(1) NOT NULL,
  `deleted_at` datetime(6) DEFAULT NULL,
  `active` bit(1) NOT NULL,
  `calc_type` enum('BALANCE','FIXED','PERCENT_OF_BASIC','PERCENT_OF_CTC','SLAB_PT','STATUTORY_PF','TAX_TDS','VARIABLE') NOT NULL,
  `code` varchar(40) NOT NULL,
  `display_order` int NOT NULL,
  `name` varchar(100) NOT NULL,
  `taxable` bit(1) NOT NULL,
  `type` enum('DEDUCTION','EARNING') NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_component_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `salary_components`
--

LOCK TABLES `salary_components` WRITE;
/*!40000 ALTER TABLE `salary_components` DISABLE KEYS */;
INSERT INTO `salary_components` VALUES ('78d6c06b-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.435636','flyway','2026-11-25 09:27:45.435636','flyway',0x00,NULL,0x01,'PERCENT_OF_CTC','BASIC',10,'Basic Salary',0x01,'EARNING'),('78d6c573-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.435636','flyway','2026-11-25 09:27:45.435636','flyway',0x00,NULL,0x01,'PERCENT_OF_BASIC','HRA',20,'House Rent Allowance',0x01,'EARNING'),('78d6c6d5-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.435636','flyway','2026-11-25 09:27:45.435636','flyway',0x00,NULL,0x01,'FIXED','CONVEYANCE',30,'Conveyance Allowance',0x01,'EARNING'),('78d6c7b3-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.435636','flyway','2026-11-25 09:27:45.435636','flyway',0x00,NULL,0x01,'FIXED','MEDICAL',40,'Medical Allowance',0x01,'EARNING'),('78d6c896-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.435636','flyway','2026-11-25 09:27:45.435636','flyway',0x00,NULL,0x01,'BALANCE','SPECIAL_ALLOWANCE',90,'Special Allowance',0x01,'EARNING'),('78d6c973-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.435636','flyway','2026-11-25 09:27:45.435636','flyway',0x00,NULL,0x01,'VARIABLE','BONUS',100,'Bonus',0x01,'EARNING'),('78d6ca47-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.435636','flyway','2026-11-25 09:27:45.435636','flyway',0x00,NULL,0x01,'VARIABLE','OVERTIME',110,'Overtime',0x01,'EARNING'),('78d6cb20-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.435636','flyway','2026-11-25 09:27:45.435636','flyway',0x00,NULL,0x01,'STATUTORY_PF','PF',200,'Provident Fund',0x00,'DEDUCTION'),('78d6cc05-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.435636','flyway','2026-11-25 09:27:45.435636','flyway',0x00,NULL,0x01,'SLAB_PT','PROFESSIONAL_TAX',210,'Professional Tax',0x00,'DEDUCTION'),('78d6ccd6-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.435636','flyway','2026-11-25 09:27:45.435636','flyway',0x00,NULL,0x01,'TAX_TDS','TDS',220,'Tax Deducted at Source',0x00,'DEDUCTION'),('78d6cdd0-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.435636','flyway','2026-11-25 09:27:45.435636','flyway',0x00,NULL,0x01,'VARIABLE','OTHER_DEDUCTION',230,'Other Deductions',0x00,'DEDUCTION');
/*!40000 ALTER TABLE `salary_components` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `salary_revision_history`
--

DROP TABLE IF EXISTS `salary_revision_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `salary_revision_history` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `action` varchar(10) NOT NULL,
  `changed_at` datetime(6) NOT NULL,
  `changed_by` varchar(100) DEFAULT NULL,
  `effective_from` date DEFAULT NULL,
  `employee_id` varchar(36) NOT NULL,
  `new_ctc` decimal(14,2) DEFAULT NULL,
  `new_status` varchar(12) DEFAULT NULL,
  `old_ctc` decimal(14,2) DEFAULT NULL,
  `old_status` varchar(12) DEFAULT NULL,
  `salary_id` varchar(36) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_salary_hist_employee` (`employee_id`,`changed_at`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `salary_revision_history`
--

LOCK TABLES `salary_revision_history` WRITE;
/*!40000 ALTER TABLE `salary_revision_history` DISABLE KEYS */;
INSERT INTO `salary_revision_history` VALUES (1,'CREATED','2026-11-25 09:29:00.124208','payroll1','2025-06-01','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9',1200000.00,'ACTIVE',NULL,NULL,'3eb3f46b-b613-49b1-afd1-5e98cd3a934b'),(2,'CREATED','2026-11-25 09:29:00.551197','payroll1','2025-01-15','157eaa40-a3e5-44d6-926c-96e6417eeed6',2400000.00,'ACTIVE',NULL,NULL,'19ea22f6-c668-48d8-abe1-71af00c38795');
/*!40000 ALTER TABLE `salary_revision_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `salary_revisions`
--

DROP TABLE IF EXISTS `salary_revisions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `salary_revisions` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `decided_at` datetime(6) DEFAULT NULL,
  `decided_by` varchar(100) DEFAULT NULL,
  `decision_comment` varchar(300) DEFAULT NULL,
  `effective_from` date NOT NULL,
  `employee_id` varchar(36) NOT NULL,
  `new_ctc` decimal(14,2) NOT NULL,
  `new_structure_id` varchar(36) DEFAULT NULL,
  `old_ctc` decimal(14,2) NOT NULL,
  `reason` varchar(300) NOT NULL,
  `status` enum('APPROVED','PENDING','REJECTED') NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_revision_status` (`status`,`employee_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `salary_revisions`
--

LOCK TABLES `salary_revisions` WRITE;
/*!40000 ALTER TABLE `salary_revisions` DISABLE KEYS */;
/*!40000 ALTER TABLE `salary_revisions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `salary_structure_components`
--

DROP TABLE IF EXISTS `salary_structure_components`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `salary_structure_components` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `component_id` varchar(36) NOT NULL,
  `structure_id` varchar(36) NOT NULL,
  `value` decimal(14,3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_structure_component` (`structure_id`,`component_id`),
  KEY `idx_ssc_structure` (`structure_id`),
  KEY `fk_ssc_component` (`component_id`),
  CONSTRAINT `fk_ssc_component` FOREIGN KEY (`component_id`) REFERENCES `salary_components` (`id`),
  CONSTRAINT `fk_ssc_structure` FOREIGN KEY (`structure_id`) REFERENCES `salary_structures` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `salary_structure_components`
--

LOCK TABLES `salary_structure_components` WRITE;
/*!40000 ALTER TABLE `salary_structure_components` DISABLE KEYS */;
INSERT INTO `salary_structure_components` VALUES ('78d714cd-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.437670','flyway','2026-11-25 09:27:45.437670','flyway','78d6c06b-e8b2-11f1-b31e-f42679825569','78d6df7c-e8b2-11f1-b31e-f42679825569',40.000),('78d718ed-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.437670','flyway','2026-11-25 09:27:45.437670','flyway','78d6c573-e8b2-11f1-b31e-f42679825569','78d6df7c-e8b2-11f1-b31e-f42679825569',50.000),('78d71b53-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.437670','flyway','2026-11-25 09:27:45.437670','flyway','78d6c6d5-e8b2-11f1-b31e-f42679825569','78d6df7c-e8b2-11f1-b31e-f42679825569',1600.000),('78d71d6c-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.437670','flyway','2026-11-25 09:27:45.437670','flyway','78d6c7b3-e8b2-11f1-b31e-f42679825569','78d6df7c-e8b2-11f1-b31e-f42679825569',1250.000),('78d71fa4-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.437670','flyway','2026-11-25 09:27:45.437670','flyway','78d6c896-e8b2-11f1-b31e-f42679825569','78d6df7c-e8b2-11f1-b31e-f42679825569',0.000),('78d721e0-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.437670','flyway','2026-11-25 09:27:45.437670','flyway','78d6cb20-e8b2-11f1-b31e-f42679825569','78d6df7c-e8b2-11f1-b31e-f42679825569',0.000),('78d723f3-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.437670','flyway','2026-11-25 09:27:45.437670','flyway','78d6cc05-e8b2-11f1-b31e-f42679825569','78d6df7c-e8b2-11f1-b31e-f42679825569',0.000),('78d725f1-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.437670','flyway','2026-11-25 09:27:45.437670','flyway','78d6ccd6-e8b2-11f1-b31e-f42679825569','78d6df7c-e8b2-11f1-b31e-f42679825569',0.000);
/*!40000 ALTER TABLE `salary_structure_components` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `salary_structures`
--

DROP TABLE IF EXISTS `salary_structures`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `salary_structures` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `deleted` bit(1) NOT NULL,
  `deleted_at` datetime(6) DEFAULT NULL,
  `active` bit(1) NOT NULL,
  `description` varchar(300) DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `salary_structures`
--

LOCK TABLES `salary_structures` WRITE;
/*!40000 ALTER TABLE `salary_structures` DISABLE KEYS */;
INSERT INTO `salary_structures` VALUES ('78d6df7c-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:45.437081','flyway','2026-11-25 09:27:45.437081','flyway',0x00,NULL,0x01,'Basic 40% of CTC, HRA 50% of basic, fixed allowances, balance in special allowance','Standard Structure');
/*!40000 ALTER TABLE `salary_structures` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `vw_employee_salary_summary`
--

DROP TABLE IF EXISTS `vw_employee_salary_summary`;
/*!50001 DROP VIEW IF EXISTS `vw_employee_salary_summary`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_employee_salary_summary` AS SELECT 
 1 AS `employee_id`,
 1 AS `structure_name`,
 1 AS `annual_ctc`,
 1 AS `monthly_ctc`,
 1 AS `monthly_basic`,
 1 AS `currency`,
 1 AS `effective_from`*/;
SET character_set_client = @saved_cs_client;

--
-- Dumping events for database 'hr_payroll_db'
--

--
-- Dumping routines for database 'hr_payroll_db'
--
/*!50003 DROP FUNCTION IF EXISTS `fn_overtime_pay` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` FUNCTION `fn_overtime_pay`(p_minutes INT, p_hourly_rate DECIMAL(14,4), p_multiplier DECIMAL(5,2)) RETURNS decimal(14,2)
    NO SQL
    DETERMINISTIC
BEGIN
  RETURN ROUND((p_minutes / 60) * p_hourly_rate * p_multiplier, 2);
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP FUNCTION IF EXISTS `fn_salary_component` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` FUNCTION `fn_salary_component`(p_base DECIMAL(14,2), p_percent DECIMAL(9,3), p_fixed DECIMAL(14,2)) RETURNS decimal(14,2)
    NO SQL
    DETERMINISTIC
BEGIN
  RETURN COALESCE(p_fixed, ROUND(p_base * p_percent / 100, 2));
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `sp_process_monthly_payroll` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` PROCEDURE `sp_process_monthly_payroll`(IN p_run_id VARCHAR(36), IN p_user VARCHAR(100))
    MODIFIES SQL DATA
    SQL SECURITY INVOKER
BEGIN
  DECLARE v_month VARCHAR(7);
  DECLARE v_status VARCHAR(10);

  SELECT payroll_month, status INTO v_month, v_status FROM payroll_runs WHERE id = p_run_id FOR UPDATE;
  IF v_status IS NULL THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Payroll run not found'; END IF;
  IF v_status <> 'DRAFT' THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Payroll run is not in DRAFT status'; END IF;

  -- 1) entry totals from the lines
  UPDATE payroll_entries e
  JOIN (SELECT entry_id,
               SUM(CASE WHEN type = 'EARNING' THEN amount ELSE 0 END) AS earned,
               SUM(CASE WHEN type = 'DEDUCTION' THEN amount ELSE 0 END) AS deducted
        FROM payroll_entry_lines GROUP BY entry_id) t ON t.entry_id = e.id
  SET e.gross = t.earned, e.deductions = t.deducted, e.net = t.earned - t.deducted, e.updated_at = UTC_TIMESTAMP(6), e.updated_by = p_user
  WHERE e.run_id = p_run_id;

  -- 2) loan recoveries reduce the outstanding balance; a loan at zero is closed
  UPDATE loans l
  JOIN (SELECT loan_id, SUM(amount) AS recovered FROM loan_deductions WHERE run_id = p_run_id GROUP BY loan_id) d ON d.loan_id = l.id
  SET l.outstanding = GREATEST(l.outstanding - d.recovered, 0),
      l.status = IF(l.outstanding <= 0, 'CLOSED', l.status),
      l.version = l.version + 1, l.updated_at = UTC_TIMESTAMP(6), l.updated_by = p_user;

  -- 3) the month's pending adjustments of the employees in this run are now applied
  UPDATE payroll_adjustments a
  SET a.status = 'APPLIED', a.applied_run_id = p_run_id, a.updated_at = UTC_TIMESTAMP(6), a.updated_by = p_user
  WHERE a.payroll_month = v_month AND a.status = 'PENDING' AND a.employee_id IN (SELECT employee_id FROM payroll_entries WHERE run_id = p_run_id);

  -- 4) run totals and status
  UPDATE payroll_runs r
  JOIN (SELECT COUNT(*) AS cnt, COALESCE(SUM(gross), 0) AS g, COALESCE(SUM(deductions), 0) AS d, COALESCE(SUM(net), 0) AS n FROM payroll_entries WHERE run_id = p_run_id) t
  SET r.status = 'PROCESSED', r.employee_count = t.cnt, r.total_gross = t.g, r.total_deductions = t.d, r.total_net = t.n,
      r.processed_at = UTC_TIMESTAMP(6), r.processed_by = p_user, r.version = r.version + 1, r.updated_at = UTC_TIMESTAMP(6), r.updated_by = p_user
  WHERE r.id = p_run_id;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Current Database: `hr_payroll_db`
--

USE `hr_payroll_db`;

--
-- Final view structure for view `vw_employee_salary_summary`
--

/*!50001 DROP VIEW IF EXISTS `vw_employee_salary_summary`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`abhig`@`localhost` SQL SECURITY INVOKER */
/*!50001 VIEW `vw_employee_salary_summary` AS select `s`.`employee_id` AS `employee_id`,`st`.`name` AS `structure_name`,`s`.`annual_ctc` AS `annual_ctc`,round((`s`.`annual_ctc` / 12),2) AS `monthly_ctc`,`fn_salary_component`(round((`s`.`annual_ctc` / 12),2),`ssc`.`value`,NULL) AS `monthly_basic`,`s`.`currency` AS `currency`,`s`.`effective_from` AS `effective_from` from (((`employee_salaries` `s` join `salary_structures` `st` on((`st`.`id` = `s`.`structure_id`))) left join `salary_components` `c` on(((`c`.`code` = 'BASIC') and (`c`.`calc_type` = 'PERCENT_OF_CTC')))) left join `salary_structure_components` `ssc` on(((`ssc`.`structure_id` = `s`.`structure_id`) and (`ssc`.`component_id` = `c`.`id`)))) where (`s`.`status` = 'ACTIVE') */;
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
