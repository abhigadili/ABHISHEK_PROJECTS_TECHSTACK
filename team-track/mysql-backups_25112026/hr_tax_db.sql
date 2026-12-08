-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: hr_tax_db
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
-- Current Database: `hr_tax_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `hr_tax_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `hr_tax_db`;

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
INSERT INTO `audit_history` VALUES ('3bba6316-5226-49cb-8e82-8d16c289d1fb','SUBMITTED','732acbff-e567-4ccb-916c-b19c203d15af','2026-11-25 09:29:24.838368','907952d0-d002-4dd1-8d65-593f9a1b3837','TaxDeclaration','175000.00',NULL,'157eaa40-a3e5-44d6-926c-96e6417eeed6'),('737b584f-a262-4554-8cb8-47877a5b9c63','APPROVED','e15dbf1b-7884-4816-9f5c-6fa8715505b2','2026-11-25 09:29:25.373262','907952d0-d002-4dd1-8d65-593f9a1b3837','TaxDeclaration','looks good',NULL,'hr1'),('803ea828-6cc6-40c9-b3f1-beefbce74315','REJECTED','e7c5be60-e808-4989-a275-b3db1b5a8799','2026-11-25 09:29:25.872476','6926aed3-3eae-4096-803d-b0ecc4ddd55a','TaxProof','unreadable',NULL,'finance1'),('caa25dc2-6233-47c6-8870-a811fa6ddae1','VERIFIED','d639cc4a-a1bc-47c9-bb9e-885539ab85be','2026-11-25 09:29:26.281885','bd7fb1d5-1470-4e18-863f-ca6a9a81b498','TaxProof','150000.00',NULL,'finance1');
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
INSERT INTO `flyway_schema_history` VALUES (1,'1','baseline schema','SQL','V1__baseline_schema.sql',-11851135,'abhig','2026-11-25 09:27:44',263,1),(2,'2','audit protection','SQL','V2__audit_protection.sql',-1996533736,'abhig','2026-11-25 09:27:44',14,1),(3,'3','constraints and rules','SQL','V3__constraints_and_rules.sql',1740022909,'abhig','2026-11-25 09:27:44',279,1);
/*!40000 ALTER TABLE `flyway_schema_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `investment_declarations`
--

DROP TABLE IF EXISTS `investment_declarations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `investment_declarations` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `approved_amount` decimal(14,2) NOT NULL,
  `declaration_id` varchar(36) NOT NULL,
  `declared_amount` decimal(14,2) NOT NULL,
  `description` varchar(200) NOT NULL,
  `section` varchar(20) NOT NULL,
  `status` enum('DECLARED','PROOF_SUBMITTED','REJECTED','VERIFIED') NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_investment_declaration` (`declaration_id`),
  CONSTRAINT `fk_investment_declaration` FOREIGN KEY (`declaration_id`) REFERENCES `tax_declarations` (`id`),
  CONSTRAINT `chk_investment_amounts` CHECK (((`declared_amount` > 0) and (`approved_amount` >= 0) and (`approved_amount` <= `declared_amount`)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `investment_declarations`
--

LOCK TABLES `investment_declarations` WRITE;
/*!40000 ALTER TABLE `investment_declarations` DISABLE KEYS */;
INSERT INTO `investment_declarations` VALUES ('8e7e81d6-43ba-45d9-a986-1f5655811fe1','2026-11-25 09:29:24.572928','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:29:25.322351','hr1',25000.00,'907952d0-d002-4dd1-8d65-593f9a1b3837',25000.00,'Health insurance','80D','DECLARED'),('94cb15bc-9716-492f-b083-a2fd74cb0b33','2026-11-25 09:29:24.571717','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:29:26.264978','finance1',150000.00,'907952d0-d002-4dd1-8d65-593f9a1b3837',150000.00,'ELSS + PPF','80C','VERIFIED');
/*!40000 ALTER TABLE `investment_declarations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `monthly_tds`
--

DROP TABLE IF EXISTS `monthly_tds`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `monthly_tds` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `computed_at` datetime(6) NOT NULL,
  `declaration_approved` bit(1) NOT NULL,
  `employee_id` varchar(36) NOT NULL,
  `financial_year` varchar(7) NOT NULL,
  `regime` varchar(3) NOT NULL,
  `tds` decimal(14,2) NOT NULL,
  `tds_month` varchar(7) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_tds_employee_month` (`employee_id`,`tds_month`),
  KEY `idx_tds_fy` (`employee_id`,`financial_year`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `monthly_tds`
--

LOCK TABLES `monthly_tds` WRITE;
/*!40000 ALTER TABLE `monthly_tds` DISABLE KEYS */;
INSERT INTO `monthly_tds` VALUES ('02894009-f526-4f03-941f-99c9caf0429c','2026-11-25 09:29:09.537776','payroll1','2026-11-25 09:31:58.724675','payroll1','2026-11-25 09:31:58.722343',0x00,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-27','NEW',0.00,'2026-11'),('0327f8e1-ed7d-4344-a97a-9b94a4830e9f','2026-11-25 09:29:29.803100','payroll1','2026-11-25 09:31:58.737484','payroll1','2026-11-25 09:31:58.734935',0x01,'157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-27','OLD',96720.00,'2026-11');
/*!40000 ALTER TABLE `monthly_tds` ENABLE KEYS */;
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
INSERT INTO `outbox_events` VALUES (1,1,'2026-11-25 09:29:24.818903','157eaa40-a3e5-44d6-926c-96e6417eeed6','{\"metadata\":{\"eventId\":\"eaa4a6a4-7a7a-4c4f-9b9b-8469e6c23427\",\"eventType\":\"tax.declaration.submitted\",\"version\":1,\"timestamp\":\"2026-11-25T09:29:24.816849546Z\",\"correlationId\":\"732acbff-e567-4ccb-916c-b19c203d15af\",\"sourceService\":\"hr-tax-service\"},\"employeeId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"declarationId\":\"907952d0-d002-4dd1-8d65-593f9a1b3837\",\"financialYear\":\"2026-27\",\"regime\":\"OLD\",\"totalDeclared\":175000.00}','2026-11-25 09:29:25.019115','tax.declaration.submitted'),(2,1,'2026-11-25 09:29:25.341179','157eaa40-a3e5-44d6-926c-96e6417eeed6','{\"metadata\":{\"eventId\":\"48b7a43d-ddbb-419e-ae93-af5f455fab66\",\"eventType\":\"tax.declaration.reviewed\",\"version\":1,\"timestamp\":\"2026-11-25T09:29:25.340913143Z\",\"correlationId\":\"e15dbf1b-7884-4816-9f5c-6fa8715505b2\",\"sourceService\":\"hr-tax-service\"},\"employeeId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"declarationId\":\"907952d0-d002-4dd1-8d65-593f9a1b3837\",\"financialYear\":\"2026-27\",\"decision\":\"APPROVED\",\"comment\":\"looks good\"}','2026-11-25 09:29:25.424175','tax.declaration.reviewed'),(3,1,'2026-11-25 09:29:25.358986','157eaa40-a3e5-44d6-926c-96e6417eeed6','{\"metadata\":{\"eventId\":\"a71b6320-dae4-4a4b-acf1-58155d85a18c\",\"eventType\":\"notification.requested\",\"version\":1,\"timestamp\":\"2026-11-25T09:29:25.358766028Z\",\"correlationId\":\"e15dbf1b-7884-4816-9f5c-6fa8715505b2\",\"sourceService\":\"hr-tax-service\"},\"employeeId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"type\":\"TAX_DECLARATION_APPROVED\",\"templateCode\":\"TAX_DECLARATION_APPROVED\",\"params\":{\"financialYear\":\"2026-27\",\"comment\":\"looks good\"},\"channels\":[\"IN_APP\",\"EMAIL\"],\"referenceType\":\"TAX\",\"referenceId\":\"907952d0-d002-4dd1-8d65-593f9a1b3837\",\"dedupKey\":\"taxdecl:907952d0-d002-4dd1-8d65-593f9a1b3837:APPROVED:4\"}','2026-11-25 09:29:25.448428','notification.requested'),(4,1,'2026-11-25 09:29:25.859659','157eaa40-a3e5-44d6-926c-96e6417eeed6','{\"metadata\":{\"eventId\":\"daa850c4-75ec-470b-9a9d-f12d3ed4e1f6\",\"eventType\":\"notification.requested\",\"version\":1,\"timestamp\":\"2026-11-25T09:29:25.859504054Z\",\"correlationId\":\"e7c5be60-e808-4989-a275-b3db1b5a8799\",\"sourceService\":\"hr-tax-service\"},\"employeeId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"type\":\"TAX_PROOF_REJECTED\",\"templateCode\":\"TAX_PROOF_REJECTED\",\"params\":{\"section\":\"80C\",\"comment\":\"unreadable\"},\"channels\":[\"IN_APP\",\"EMAIL\"],\"referenceType\":\"TAX\",\"referenceId\":\"907952d0-d002-4dd1-8d65-593f9a1b3837\",\"dedupKey\":\"taxproof:6926aed3-3eae-4096-803d-b0ecc4ddd55a\"}','2026-11-25 09:29:25.904670','notification.requested');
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
INSERT INTO `processed_events` VALUES (1,'tax.employee-updated','953437ce-7d13-4940-98e6-e05c40d5719f','2026-11-25 09:28:17.625512'),(2,'tax.employee-created','d240af18-a7ed-4fcc-8a42-cfcedce9005d','2026-11-25 09:28:17.814912'),(3,'tax.employee-updated','a4094e8b-932c-4312-8de7-b8a3d204c050','2026-11-25 09:28:18.089031'),(4,'tax.employee-created','ec208afb-0144-4fc5-a196-c9f02f852e2b','2026-11-25 09:28:18.136580'),(5,'tax.employee-updated','6506ffa4-4c4d-4d49-a1b4-d854ebbed4ea','2026-11-25 09:49:48.274244'),(6,'tax.employee-exited','82ba0762-ebc5-4bd8-86bd-6ec331d5b304','2026-11-25 09:49:49.933144'),(7,'tax.employee-updated','5f84c234-31f7-4306-8de8-9ba9fc8a1622','2026-11-25 09:49:50.080676');
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tax_computations`
--

DROP TABLE IF EXISTS `tax_computations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tax_computations` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `cess` decimal(14,2) NOT NULL,
  `computed_at` datetime(6) NOT NULL,
  `declaration_approved` bit(1) NOT NULL,
  `employee_id` varchar(36) NOT NULL,
  `financial_year` varchar(7) NOT NULL,
  `gross_income` decimal(14,2) NOT NULL,
  `rebate` decimal(14,2) NOT NULL,
  `regime` enum('NEW','OLD') NOT NULL,
  `slab_tax` decimal(14,2) NOT NULL,
  `standard_deduction` decimal(14,2) NOT NULL,
  `taxable_income` decimal(14,2) NOT NULL,
  `total_deductions` decimal(14,2) NOT NULL,
  `total_tax` decimal(14,2) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_computation_employee_fy` (`employee_id`,`financial_year`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tax_computations`
--

LOCK TABLES `tax_computations` WRITE;
/*!40000 ALTER TABLE `tax_computations` DISABLE KEYS */;
INSERT INTO `tax_computations` VALUES ('864c85ad-b2ac-4e4a-9fa1-8c7b45c4fd32','2026-11-25 09:29:10.040825','finance1','2026-11-25 09:31:58.736683','payroll1',18600.00,'2026-11-25 09:31:58.713470',0x01,'157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-27',2400000.00,0.00,'OLD',465000.00,50000.00,2175000.00,175000.00,483600.00),('d45bfa12-e47f-4c09-97f1-5b8f37b4babb','2026-11-25 09:29:09.421277','payroll1','2026-11-25 09:31:58.723887','payroll1',0.00,'2026-11-25 09:31:58.703876',0x00,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','2026-27',1200000.00,52500.00,'NEW',52500.00,75000.00,1125000.00,0.00,0.00);
/*!40000 ALTER TABLE `tax_computations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tax_declaration_history`
--

DROP TABLE IF EXISTS `tax_declaration_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tax_declaration_history` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `action` varchar(30) NOT NULL,
  `comment` varchar(500) DEFAULT NULL,
  `declaration_id` varchar(36) NOT NULL,
  `status` varchar(12) DEFAULT NULL,
  `total_declared` decimal(14,2) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_declaration_history` (`declaration_id`,`created_at`),
  CONSTRAINT `fk_tax_history_declaration` FOREIGN KEY (`declaration_id`) REFERENCES `tax_declarations` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tax_declaration_history`
--

LOCK TABLES `tax_declaration_history` WRITE;
/*!40000 ALTER TABLE `tax_declaration_history` DISABLE KEYS */;
INSERT INTO `tax_declaration_history` VALUES ('1881ca75-4031-40a2-88d3-f51aea9d2f6c','2026-11-25 09:29:26.072647','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:29:26.072647','157eaa40-a3e5-44d6-926c-96e6417eeed6','PROOF_RESUBMITTED','80C','907952d0-d002-4dd1-8d65-593f9a1b3837','APPROVED',175000.00),('20e83aaa-ae7b-4c12-a672-829e2370fdd7','2026-11-25 09:29:26.280845','finance1','2026-11-25 09:29:26.280845','finance1','PROOF_VERIFIED','80C','907952d0-d002-4dd1-8d65-593f9a1b3837','APPROVED',175000.00),('28cc8b9c-4bf8-45dc-bd04-3d404e5ff68d','2026-11-25 09:29:24.815487','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:29:24.815487','157eaa40-a3e5-44d6-926c-96e6417eeed6','SUBMITTED',NULL,'907952d0-d002-4dd1-8d65-593f9a1b3837','SUBMITTED',175000.00),('4fd6415e-7065-4bd6-b2e0-6498c0801823','2026-11-25 09:29:25.675442','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:29:25.675442','157eaa40-a3e5-44d6-926c-96e6417eeed6','PROOF_SUBMITTED','80C','907952d0-d002-4dd1-8d65-593f9a1b3837','APPROVED',175000.00),('6490d306-2438-48c3-8207-4503db060399','2026-11-25 09:29:25.339030','hr1','2026-11-25 09:29:25.339030','hr1','APPROVED','looks good','907952d0-d002-4dd1-8d65-593f9a1b3837','APPROVED',175000.00),('95743267-49d8-4022-b728-31c3f68256c7','2026-11-25 09:29:24.580133','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:29:24.580133','157eaa40-a3e5-44d6-926c-96e6417eeed6','SAVED',NULL,'907952d0-d002-4dd1-8d65-593f9a1b3837','DRAFT',175000.00),('af83cee7-e107-41af-9d81-7f5513fa97f7','2026-11-25 09:29:25.858583','finance1','2026-11-25 09:29:25.858583','finance1','PROOF_REJECTED','80C: unreadable','907952d0-d002-4dd1-8d65-593f9a1b3837','APPROVED',175000.00),('cc579ced-1bd2-4215-ad6a-d56144dc9f1b','2026-11-25 09:29:25.216094','hr1','2026-11-25 09:29:25.216094','hr1','REVIEW_STARTED',NULL,'907952d0-d002-4dd1-8d65-593f9a1b3837','UNDER_REVIEW',175000.00);
/*!40000 ALTER TABLE `tax_declaration_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tax_declarations`
--

DROP TABLE IF EXISTS `tax_declarations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tax_declarations` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `employee_id` varchar(36) NOT NULL,
  `employee_name` varchar(200) DEFAULT NULL,
  `financial_year` varchar(7) NOT NULL,
  `regime` enum('NEW','OLD') NOT NULL,
  `review_comment` varchar(500) DEFAULT NULL,
  `reviewed_at` datetime(6) DEFAULT NULL,
  `reviewer_id` varchar(36) DEFAULT NULL,
  `status` enum('APPROVED','DRAFT','REJECTED','SUBMITTED','UNDER_REVIEW') NOT NULL,
  `submitted_at` datetime(6) DEFAULT NULL,
  `total_approved` decimal(14,2) NOT NULL,
  `total_declared` decimal(14,2) NOT NULL,
  `version` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_declaration_employee_fy` (`employee_id`,`financial_year`),
  KEY `idx_declaration_status` (`status`),
  CONSTRAINT `chk_declaration_amounts` CHECK (((`total_declared` >= 0) and (`total_approved` >= 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tax_declarations`
--

LOCK TABLES `tax_declarations` WRITE;
/*!40000 ALTER TABLE `tax_declarations` DISABLE KEYS */;
INSERT INTO `tax_declarations` VALUES ('907952d0-d002-4dd1-8d65-593f9a1b3837','2026-11-25 09:29:24.538484','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:29:26.283777','finance1','157eaa40-a3e5-44d6-926c-96e6417eeed6','Priya Sharma','2026-27','OLD','looks good','2026-11-25 09:29:25.310941',NULL,'APPROVED','2026-11-25 09:29:24.814480',175000.00,175000.00,7);
/*!40000 ALTER TABLE `tax_declarations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tax_documents`
--

DROP TABLE IF EXISTS `tax_documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tax_documents` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `doc_type` enum('FORM16_PART_A','FORM16_PART_B','OTHER','TAX_STATEMENT') NOT NULL,
  `document_id` varchar(36) NOT NULL,
  `employee_id` varchar(36) NOT NULL,
  `file_name` varchar(255) DEFAULT NULL,
  `financial_year` varchar(7) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_taxdoc_employee` (`employee_id`,`financial_year`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tax_documents`
--

LOCK TABLES `tax_documents` WRITE;
/*!40000 ALTER TABLE `tax_documents` DISABLE KEYS */;
/*!40000 ALTER TABLE `tax_documents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tax_employees`
--

DROP TABLE IF EXISTS `tax_employees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tax_employees` (
  `employee_id` varchar(36) NOT NULL,
  `full_name` varchar(200) DEFAULT NULL,
  `status` varchar(15) NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  PRIMARY KEY (`employee_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tax_employees`
--

LOCK TABLES `tax_employees` WRITE;
/*!40000 ALTER TABLE `tax_employees` DISABLE KEYS */;
INSERT INTO `tax_employees` VALUES ('157eaa40-a3e5-44d6-926c-96e6417eeed6','Priya Sharma','ACTIVE','2026-11-25 09:28:17.620142'),('bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','Rahul Verma','RESIGNED','2026-11-25 09:49:50.080186');
/*!40000 ALTER TABLE `tax_employees` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tax_proofs`
--

DROP TABLE IF EXISTS `tax_proofs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tax_proofs` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `attempt_number` int NOT NULL,
  `declaration_id` varchar(36) NOT NULL,
  `document_id` varchar(36) NOT NULL,
  `file_name` varchar(255) DEFAULT NULL,
  `investment_id` varchar(36) NOT NULL,
  `reviewed_at` datetime(6) DEFAULT NULL,
  `reviewer_comment` varchar(500) DEFAULT NULL,
  `reviewer_id` varchar(36) DEFAULT NULL,
  `status` enum('REJECTED','SUBMITTED','VERIFIED') NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_proof_investment` (`investment_id`),
  KEY `idx_proof_status` (`status`),
  KEY `fk_proof_declaration` (`declaration_id`),
  CONSTRAINT `fk_proof_declaration` FOREIGN KEY (`declaration_id`) REFERENCES `tax_declarations` (`id`),
  CONSTRAINT `fk_proof_investment` FOREIGN KEY (`investment_id`) REFERENCES `investment_declarations` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tax_proofs`
--

LOCK TABLES `tax_proofs` WRITE;
/*!40000 ALTER TABLE `tax_proofs` DISABLE KEYS */;
INSERT INTO `tax_proofs` VALUES ('6926aed3-3eae-4096-803d-b0ecc4ddd55a','2026-11-25 09:29:25.673218','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:29:25.840083','finance1',1,'907952d0-d002-4dd1-8d65-593f9a1b3837','5337a24f-b37a-4ed0-ba09-8d0ddab5b486','elss.pdf','94cb15bc-9716-492f-b083-a2fd74cb0b33','2026-11-25 09:29:25.834490','unreadable',NULL,'REJECTED'),('bd7fb1d5-1470-4e18-863f-ca6a9a81b498','2026-11-25 09:29:26.070462','157eaa40-a3e5-44d6-926c-96e6417eeed6','2026-11-25 09:29:26.264103','finance1',2,'907952d0-d002-4dd1-8d65-593f9a1b3837','163c4cf1-285e-489d-8ad0-d1b76b3d9c63','elss-v2.pdf','94cb15bc-9716-492f-b083-a2fd74cb0b33','2026-11-25 09:29:26.259415','ok',NULL,'VERIFIED');
/*!40000 ALTER TABLE `tax_proofs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tax_rules`
--

DROP TABLE IF EXISTS `tax_rules`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tax_rules` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `active` bit(1) NOT NULL,
  `cess_percent` decimal(5,2) NOT NULL,
  `financial_year` varchar(7) NOT NULL,
  `rebate_amount` decimal(14,2) NOT NULL,
  `rebate_limit` decimal(14,2) NOT NULL,
  `regime` enum('NEW','OLD') NOT NULL,
  `section_limits` json NOT NULL,
  `slabs` json NOT NULL,
  `standard_deduction` decimal(14,2) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_tax_rule_fy_regime` (`financial_year`,`regime`),
  CONSTRAINT `chk_rule_cess` CHECK (((`cess_percent` >= 0) and (`cess_percent` <= 100)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tax_rules`
--

LOCK TABLES `tax_rules` WRITE;
/*!40000 ALTER TABLE `tax_rules` DISABLE KEYS */;
INSERT INTO `tax_rules` VALUES ('788afc39-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:44.939081','flyway','2026-11-25 09:27:44.939081','flyway',0x01,4.00,'2025-26',60000.00,1200000.00,'NEW','{}','[{\"to\": 400000, \"from\": 0, \"rate\": 0}, {\"to\": 800000, \"from\": 400000, \"rate\": 5}, {\"to\": 1200000, \"from\": 800000, \"rate\": 10}, {\"to\": 1600000, \"from\": 1200000, \"rate\": 15}, {\"to\": 2000000, \"from\": 1600000, \"rate\": 20}, {\"to\": 2400000, \"from\": 2000000, \"rate\": 25}, {\"to\": null, \"from\": 2400000, \"rate\": 30}]',75000.00),('788b0292-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:44.939081','flyway','2026-11-25 09:27:44.939081','flyway',0x01,4.00,'2026-27',60000.00,1200000.00,'NEW','{}','[{\"to\": 400000, \"from\": 0, \"rate\": 0}, {\"to\": 800000, \"from\": 400000, \"rate\": 5}, {\"to\": 1200000, \"from\": 800000, \"rate\": 10}, {\"to\": 1600000, \"from\": 1200000, \"rate\": 15}, {\"to\": 2000000, \"from\": 1600000, \"rate\": 20}, {\"to\": 2400000, \"from\": 2000000, \"rate\": 25}, {\"to\": null, \"from\": 2400000, \"rate\": 30}]',75000.00),('788b218f-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:44.940099','flyway','2026-11-25 09:27:44.940099','flyway',0x01,4.00,'2025-26',12500.00,500000.00,'OLD','{\"80C\": 150000, \"80D\": 50000, \"80E\": 1000000, \"80G\": 100000, \"HRA\": 600000, \"80CCD1B\": 50000, \"HOME_LOAN_INTEREST\": 200000}','[{\"to\": 250000, \"from\": 0, \"rate\": 0}, {\"to\": 500000, \"from\": 250000, \"rate\": 5}, {\"to\": 1000000, \"from\": 500000, \"rate\": 20}, {\"to\": null, \"from\": 1000000, \"rate\": 30}]',50000.00),('788b25bc-e8b2-11f1-b31e-f42679825569','2026-11-25 09:27:44.940099','flyway','2026-11-25 09:27:44.940099','flyway',0x01,4.00,'2026-27',12500.00,500000.00,'OLD','{\"80C\": 150000, \"80D\": 50000, \"80E\": 1000000, \"80G\": 100000, \"HRA\": 600000, \"80CCD1B\": 50000, \"HOME_LOAN_INTEREST\": 200000}','[{\"to\": 250000, \"from\": 0, \"rate\": 0}, {\"to\": 500000, \"from\": 250000, \"rate\": 5}, {\"to\": 1000000, \"from\": 500000, \"rate\": 20}, {\"to\": null, \"from\": 1000000, \"rate\": 30}]',50000.00);
/*!40000 ALTER TABLE `tax_rules` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'hr_tax_db'
--

--
-- Dumping routines for database 'hr_tax_db'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-25 17:59:35
