-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: hr_document_db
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
-- Current Database: `hr_document_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `hr_document_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `hr_document_db`;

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
INSERT INTO `audit_history` VALUES ('1f130660-5ea4-4817-b55a-0fa9f0d9a6f9','APPROVED','3932628f-c757-47d8-8ea2-24c553592ddc','2026-11-25 09:43:40.513737','7d95e5d8-ff08-4d8f-9e3b-df40fcf2e2d9','Document',NULL,NULL,'hr1'),('aaa8ac89-772f-48de-ac92-e621c648adb0','UPLOADED','822f7349-8f12-476c-ba88-59cf7d9b22b3','2026-11-25 09:43:39.704981','7d95e5d8-ff08-4d8f-9e3b-df40fcf2e2d9','Document','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9 IDENTITY',NULL,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9');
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
-- Table structure for table `document_categories`
--

DROP TABLE IF EXISTS `document_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `document_categories` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `deleted` bit(1) NOT NULL,
  `deleted_at` datetime(6) DEFAULT NULL,
  `active` bit(1) NOT NULL,
  `code` varchar(30) NOT NULL,
  `default_expiry_months` int DEFAULT NULL,
  `description` varchar(300) DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  `read_roles` varchar(200) NOT NULL,
  `requires_verification` bit(1) NOT NULL,
  `self_upload_allowed` bit(1) NOT NULL,
  `is_sensitive` bit(1) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_doc_category_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `document_categories`
--

LOCK TABLES `document_categories` WRITE;
/*!40000 ALTER TABLE `document_categories` DISABLE KEYS */;
INSERT INTO `document_categories` VALUES ('77692ab7-e8b4-11f1-b31e-f42679825569','2026-11-25 09:42:02.032291','flyway','2026-11-25 09:42:02.032291','flyway',0x00,NULL,0x01,'IDENTITY',120,'Government issued identity documents','Identity proof','HR_ADMIN,SUPER_ADMIN',0x01,0x01,0x01),('77692e08-e8b4-11f1-b31e-f42679825569','2026-11-25 09:42:02.032291','flyway','2026-11-25 09:42:02.032291','flyway',0x00,NULL,0x01,'EDUCATION',NULL,'Degrees and certificates','Education certificate','HR_ADMIN,SUPER_ADMIN',0x01,0x01,0x00),('77692f38-e8b4-11f1-b31e-f42679825569','2026-11-25 09:42:02.032291','flyway','2026-11-25 09:42:02.032291','flyway',0x00,NULL,0x01,'EXPERIENCE',NULL,'Previous employment proof','Experience letter','HR_ADMIN,SUPER_ADMIN',0x01,0x01,0x00),('77692ffa-e8b4-11f1-b31e-f42679825569','2026-11-25 09:42:02.032291','flyway','2026-11-25 09:42:02.032291','flyway',0x00,NULL,0x01,'CONTRACT',NULL,'Offer letter and contract','Employment contract','HR_ADMIN,SUPER_ADMIN',0x00,0x00,0x01),('776930b8-e8b4-11f1-b31e-f42679825569','2026-11-25 09:42:02.032291','flyway','2026-11-25 09:42:02.032291','flyway',0x00,NULL,0x01,'SALARY',NULL,'Salary letters and revisions','Salary document','PAYROLL_ADMIN,FINANCE_ADMIN,SUPER_ADMIN',0x00,0x00,0x01),('776931aa-e8b4-11f1-b31e-f42679825569','2026-11-25 09:42:02.032291','flyway','2026-11-25 09:42:02.032291','flyway',0x00,NULL,0x01,'PAYSLIP',NULL,'Monthly payslips (generated by payroll)','Payslip','PAYROLL_ADMIN,FINANCE_ADMIN,SUPER_ADMIN',0x00,0x00,0x01),('776932a5-e8b4-11f1-b31e-f42679825569','2026-11-25 09:42:02.032291','flyway','2026-11-25 09:42:02.032291','flyway',0x00,NULL,0x01,'TAX',NULL,'Form 16, proofs, tax statements','Tax document','FINANCE_ADMIN,HR_ADMIN,SUPER_ADMIN',0x01,0x01,0x01),('776933a1-e8b4-11f1-b31e-f42679825569','2026-11-25 09:42:02.032291','flyway','2026-11-25 09:42:02.032291','flyway',0x00,NULL,0x01,'EXIT',NULL,'Resignation, relieving and settlement letters','Exit document','HR_ADMIN,SUPER_ADMIN',0x00,0x00,0x01),('77693488-e8b4-11f1-b31e-f42679825569','2026-11-25 09:42:02.032291','flyway','2026-11-25 09:42:02.032291','flyway',0x00,NULL,0x01,'LEAVE_ATTACHMENT',NULL,'Medical certificates and leave proofs','Leave attachment','HR_ADMIN,SUPER_ADMIN',0x00,0x01,0x01),('7769353a-e8b4-11f1-b31e-f42679825569','2026-11-25 09:42:02.032291','flyway','2026-11-25 09:42:02.032291','flyway',0x00,NULL,0x01,'OTHER',NULL,'Any other employee document','Other','HR_ADMIN,SUPER_ADMIN',0x01,0x01,0x00);
/*!40000 ALTER TABLE `document_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `document_history`
--

DROP TABLE IF EXISTS `document_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `document_history` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `action` varchar(30) NOT NULL,
  `detail` varchar(500) DEFAULT NULL,
  `document_id` varchar(36) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_doc_history` (`document_id`,`created_at`),
  CONSTRAINT `fk_doc_history_document` FOREIGN KEY (`document_id`) REFERENCES `documents` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `document_history`
--

LOCK TABLES `document_history` WRITE;
/*!40000 ALTER TABLE `document_history` DISABLE KEYS */;
INSERT INTO `document_history` VALUES ('0e3c2d4f-3b25-465f-b90d-ee6fd4b26bf3','2026-11-25 09:43:39.701249','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-11-25 09:43:39.701249','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','UPLOADED','v1 test.pdf (45 bytes)','7d95e5d8-ff08-4d8f-9e3b-df40fcf2e2d9'),('1f176900-a821-4d1a-8480-b477b9930122','2026-11-25 09:42:16.254533','system','2026-11-25 09:42:16.254533','system','REGISTERED','PAYSLIP payslip-EMP00001-2026-11.pdf','d522a221-744b-4b24-a925-a6e0dfa6a6c6'),('39105749-5458-4e42-bd4e-230d2445fdb2','2026-11-25 09:43:40.475393','hr1','2026-11-25 09:43:40.475393','hr1','APPROVED',NULL,'7d95e5d8-ff08-4d8f-9e3b-df40fcf2e2d9'),('3e45f0d6-2759-4807-98d4-bf244f47dde7','2026-11-25 09:43:40.851236','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-11-25 09:43:40.851236','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','DOWNLOADED','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','7d95e5d8-ff08-4d8f-9e3b-df40fcf2e2d9'),('78b6d8c5-ac40-445e-a6eb-d166e25cd404','2026-11-25 09:42:15.919591','system','2026-11-25 09:42:15.919591','system','REGISTERED','PAYSLIP payslip-EMP00002-2026-11.pdf','dc956f23-44da-4dc5-9714-667a9d81d67d'),('a6554a85-9d12-4107-b91f-6d12277e5d6a','2026-11-25 09:43:40.366005','hr1','2026-11-25 09:43:40.366005','hr1','VERIFIED',NULL,'7d95e5d8-ff08-4d8f-9e3b-df40fcf2e2d9');
/*!40000 ALTER TABLE `document_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `document_permissions`
--

DROP TABLE IF EXISTS `document_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `document_permissions` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `access_level` enum('DOWNLOAD','VIEW') NOT NULL,
  `document_id` varchar(36) NOT NULL,
  `expires_at` datetime(6) DEFAULT NULL,
  `grantee_id` varchar(60) NOT NULL,
  `grantee_type` enum('EMPLOYEE','ROLE') NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_permission_document` (`document_id`),
  CONSTRAINT `fk_permission_document` FOREIGN KEY (`document_id`) REFERENCES `documents` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `document_permissions`
--

LOCK TABLES `document_permissions` WRITE;
/*!40000 ALTER TABLE `document_permissions` DISABLE KEYS */;
/*!40000 ALTER TABLE `document_permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `documents`
--

DROP TABLE IF EXISTS `documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `documents` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `deleted` bit(1) NOT NULL,
  `deleted_at` datetime(6) DEFAULT NULL,
  `category_id` varchar(36) NOT NULL,
  `content_type` varchar(100) NOT NULL,
  `current_version` bit(1) NOT NULL,
  `decided_at` datetime(6) DEFAULT NULL,
  `decided_by` varchar(100) DEFAULT NULL,
  `expiry_date` date DEFAULT NULL,
  `file_name` varchar(255) NOT NULL,
  `optimistic_version` bigint NOT NULL,
  `owner_employee_id` varchar(36) NOT NULL,
  `previous_version_id` varchar(36) DEFAULT NULL,
  `rejection_reason` varchar(500) DEFAULT NULL,
  `sha256` varchar(64) NOT NULL,
  `size_bytes` bigint NOT NULL,
  `source` enum('EXIT','LEAVE','MANUAL','PAYSLIP','TAX') NOT NULL,
  `status` enum('APPROVED','REJECTED','UPLOADED','VERIFIED') NOT NULL,
  `storage_path` varchar(300) NOT NULL,
  `title` varchar(200) NOT NULL,
  `uploaded_by` varchar(100) DEFAULT NULL,
  `version_number` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_document_owner` (`owner_employee_id`,`category_id`,`current_version`),
  KEY `idx_document_expiry` (`expiry_date`),
  KEY `idx_document_status` (`status`),
  KEY `fk_document_category` (`category_id`),
  CONSTRAINT `fk_document_category` FOREIGN KEY (`category_id`) REFERENCES `document_categories` (`id`),
  CONSTRAINT `chk_document_size` CHECK ((`size_bytes` >= 0)),
  CONSTRAINT `chk_document_version` CHECK ((`version_number` >= 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `documents`
--

LOCK TABLES `documents` WRITE;
/*!40000 ALTER TABLE `documents` DISABLE KEYS */;
INSERT INTO `documents` VALUES ('7d95e5d8-ff08-4d8f-9e3b-df40fcf2e2d9','2026-11-25 09:43:39.692201','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-11-25 09:43:40.521458','hr1',0x00,NULL,'77692ab7-e8b4-11f1-b31e-f42679825569','application/pdf',0x01,'2026-11-25 09:43:40.473828','hr1','2036-11-25','test.pdf',2,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9',NULL,NULL,'5a838678058f6de375e8635b5f2fea47a4e5f07cb1a882a44b10f39abc6f34ff',45,'MANUAL','APPROVED','documents/bf7f7bd2-148a-4f61-8448-b5f39d99d9f9/3bd2fe97-89e4-4ab8-b0f3-b916cf3b2eae.pdf','Passport','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9',1),('d522a221-744b-4b24-a925-a6e0dfa6a6c6','2026-11-25 09:42:16.251574','system','2026-11-25 09:42:16.251574','system',0x00,NULL,'776931aa-e8b4-11f1-b31e-f42679825569','application/pdf',0x01,NULL,NULL,NULL,'payslip-EMP00001-2026-11.pdf',0,'157eaa40-a3e5-44d6-926c-96e6417eeed6',NULL,NULL,'5360eadf753f4a9a7334810b829426dbc3366e8e7a6733ac6f94ad5b4c2003fb',1806,'PAYSLIP','APPROVED','payslips/2026-11/17284e0a-f985-4996-8ce3-8694bdaa35a0.pdf','Payslip 2026-11','system',1),('dc956f23-44da-4dc5-9714-667a9d81d67d','2026-11-25 09:42:15.840122','system','2026-11-25 09:42:15.840122','system',0x00,NULL,'776931aa-e8b4-11f1-b31e-f42679825569','application/pdf',0x01,NULL,NULL,NULL,'payslip-EMP00002-2026-11.pdf',0,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9',NULL,NULL,'ec1e4c2dee969ee8f841bd5f4761d4a09d0ea543aca39180e32e891d3604e57a',1879,'PAYSLIP','APPROVED','payslips/2026-11/bcf1ec99-da9c-40f3-ae45-7435eac37d26.pdf','Payslip 2026-11','system',1);
/*!40000 ALTER TABLE `documents` ENABLE KEYS */;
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
INSERT INTO `flyway_schema_history` VALUES (1,'1','baseline schema','SQL','V1__baseline_schema.sql',-1858589590,'abhig','2026-11-25 09:42:01',108,1),(2,'2','audit protection','SQL','V2__audit_protection.sql',-1996533736,'abhig','2026-11-25 09:42:01',12,1),(3,'3','constraints and categories','SQL','V3__constraints_and_categories.sql',30364084,'abhig','2026-11-25 09:42:02',193,1);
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
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outbox_events`
--

LOCK TABLES `outbox_events` WRITE;
/*!40000 ALTER TABLE `outbox_events` DISABLE KEYS */;
INSERT INTO `outbox_events` VALUES (1,1,'2026-11-25 09:43:40.481858','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"42e26119-8501-458f-9a94-6f2bcd93bfcb\",\"eventType\":\"notification.requested\",\"version\":1,\"timestamp\":\"2026-11-25T09:43:40.478660691Z\",\"correlationId\":\"3932628f-c757-47d8-8ea2-24c553592ddc\",\"sourceService\":\"hr-document-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"type\":\"DOCUMENT_APPROVED\",\"templateCode\":\"DOCUMENT_APPROVED\",\"params\":{\"title\":\"Passport\",\"reason\":\"\"},\"channels\":[\"IN_APP\",\"EMAIL\"],\"referenceType\":\"DOCUMENT\",\"referenceId\":\"7d95e5d8-ff08-4d8f-9e3b-df40fcf2e2d9\",\"dedupKey\":\"DOCUMENT_APPROVED:7d95e5d8-ff08-4d8f-9e3b-df40fcf2e2d9\"}','2026-11-25 09:43:40.774925','notification.requested');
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
INSERT INTO `processed_events` VALUES (1,'document.payslip-generated','9467ddbc-39b4-44db-bd52-167fb307373c','2026-11-25 09:42:15.921894'),(2,'document.payslip-generated','866a1207-dc07-4b18-9896-abb07d389a80','2026-11-25 09:42:16.255574');
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'hr_document_db'
--

--
-- Dumping routines for database 'hr_document_db'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-25 17:59:34
