-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: hr_reporting_db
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
-- Current Database: `hr_reporting_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `hr_reporting_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `hr_reporting_db`;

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
INSERT INTO `flyway_schema_history` VALUES (1,'1','baseline schema','SQL','V1__baseline_schema.sql',437374283,'abhig','2026-11-25 09:55:44',80,1),(2,'2','audit protection','SQL','V2__audit_protection.sql',-1996533736,'abhig','2026-11-25 09:55:44',15,1),(3,'3','constraints and views','SQL','V3__constraints_and_views.sql',1300985735,'abhig','2026-11-25 09:55:44',47,1);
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
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `processed_events`
--

LOCK TABLES `processed_events` WRITE;
/*!40000 ALTER TABLE `processed_events` DISABLE KEYS */;
INSERT INTO `processed_events` VALUES (1,'reporting.attendance-out','8a6b9546-5e8a-42bb-babc-42e7c4b94aa3','2026-11-25 09:55:56.186287'),(2,'reporting.employee-created','d240af18-a7ed-4fcc-8a42-cfcedce9005d','2026-11-25 09:55:56.166561'),(3,'reporting.tax-reviewed','48b7a43d-ddbb-419e-ae93-af5f455fab66','2026-11-25 09:55:56.189915'),(4,'reporting.payroll-processed','af6e998e-e9ca-4be5-ad8a-8e871c4a0b7c','2026-11-25 09:55:56.228120'),(5,'reporting.allocation','8da79e32-011a-4400-b977-a55b3026773b','2026-11-25 09:55:56.261980'),(6,'reporting.attendance-corrected','5b9e8743-79bd-4773-b36e-a9546e61830a','2026-11-25 09:55:56.258628'),(7,'reporting.resignation','26134e19-7df6-40bc-af1f-400acbcaf9fc','2026-11-25 09:55:56.268954'),(8,'reporting.timesheet-submitted','1045cf2a-4f1d-4fc3-b49d-e7ce53c79fcf','2026-11-25 09:55:56.282921'),(9,'reporting.leave-approved','4e880992-e8be-4074-8ad8-82eb0e50b95e','2026-11-25 09:55:56.296791'),(10,'reporting.employee-updated','953437ce-7d13-4940-98e6-e05c40d5719f','2026-11-25 09:55:56.300723'),(11,'reporting.attendance-in','102fabe1-3b52-4ab8-bd97-cff1c308b711','2026-11-25 09:55:56.309119'),(12,'reporting.timesheet-approved','630cb2a7-57f2-4f2c-a704-d2806945fe29','2026-11-25 09:55:56.309983'),(13,'reporting.leave-applied','31f338cd-02dd-4f0c-9f18-9847d12334c0','2026-11-25 09:55:56.316667'),(14,'reporting.employee-exited','82ba0762-ebc5-4bd8-86bd-6ec331d5b304','2026-11-25 09:55:56.336921'),(15,'reporting.employee-created','ec208afb-0144-4fc5-a196-c9f02f852e2b','2026-11-25 09:55:56.335197'),(16,'reporting.tax-submitted','eaa4a6a4-7a7a-4c4f-9b9b-8469e6c23427','2026-11-25 09:55:56.343233'),(17,'reporting.allocation','0bdfefcf-fe3b-4af7-abaf-a2ac7c1a10f0','2026-11-25 09:55:56.342931'),(18,'reporting.employee-updated','a4094e8b-932c-4312-8de7-b8a3d204c050','2026-11-25 09:55:56.352533'),(19,'reporting.employee-updated','6506ffa4-4c4d-4d49-a1b4-d854ebbed4ea','2026-11-25 09:55:56.367298'),(20,'reporting.employee-updated','5f84c234-31f7-4306-8de8-9ba9fc8a1622','2026-11-25 09:55:56.381905');
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rpt_employees`
--

DROP TABLE IF EXISTS `rpt_employees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `rpt_employees` (
  `employee_id` varchar(36) NOT NULL,
  `department_id` varchar(36) DEFAULT NULL,
  `designation_id` varchar(36) DEFAULT NULL,
  `employee_code` varchar(30) DEFAULT NULL,
  `exit_date` date DEFAULT NULL,
  `full_name` varchar(200) DEFAULT NULL,
  `joining_date` date DEFAULT NULL,
  `location_id` varchar(36) DEFAULT NULL,
  `manager_id` varchar(36) DEFAULT NULL,
  `status` varchar(15) NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  PRIMARY KEY (`employee_id`),
  KEY `idx_rpt_emp_dept` (`department_id`,`status`),
  KEY `idx_rpt_emp_joining` (`joining_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rpt_employees`
--

LOCK TABLES `rpt_employees` WRITE;
/*!40000 ALTER TABLE `rpt_employees` DISABLE KEYS */;
INSERT INTO `rpt_employees` VALUES ('157eaa40-a3e5-44d6-926c-96e6417eeed6','881f0ced-284f-487a-8bb3-e632adf6227a','d4218733-bba9-4be5-aa90-73a783674d3f','EMP00001',NULL,'Priya Sharma','2025-01-15','c7079255-d271-40f1-a782-a0c0aa2ac35d',NULL,'ACTIVE','2026-11-25 09:55:56.135038'),('bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','881f0ced-284f-487a-8bb3-e632adf6227a','dd36c820-c3d9-4c3c-8489-555a26c572d6','EMP00002',NULL,'Rahul Verma','2025-06-01','c7079255-d271-40f1-a782-a0c0aa2ac35d','157eaa40-a3e5-44d6-926c-96e6417eeed6','RESIGNED','2026-11-25 09:55:56.381639');
/*!40000 ALTER TABLE `rpt_employees` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rpt_facts`
--

DROP TABLE IF EXISTS `rpt_facts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `rpt_facts` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `category` varchar(80) DEFAULT NULL,
  `date_a` date DEFAULT NULL,
  `date_b` date DEFAULT NULL,
  `department_id` varchar(36) DEFAULT NULL,
  `employee_id` varchar(36) DEFAULT NULL,
  `fact_type` varchar(20) NOT NULL,
  `num_a` decimal(16,2) DEFAULT NULL,
  `num_b` decimal(16,2) DEFAULT NULL,
  `num_c` decimal(16,2) DEFAULT NULL,
  `occurred_at` datetime(6) NOT NULL,
  `period_key` varchar(40) DEFAULT NULL,
  `status` varchar(30) DEFAULT NULL,
  `subject_key` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_fact` (`fact_type`,`subject_key`),
  KEY `idx_fact_type_period` (`fact_type`,`period_key`),
  KEY `idx_fact_employee` (`employee_id`,`fact_type`),
  CONSTRAINT `chk_fact_type` CHECK ((`fact_type` in (_utf8mb4'LEAVE',_utf8mb4'ATTENDANCE',_utf8mb4'PAYROLL',_utf8mb4'TAX',_utf8mb4'TIMESHEET',_utf8mb4'REVIEW',_utf8mb4'EXIT',_utf8mb4'ALLOCATION')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rpt_facts`
--

LOCK TABLES `rpt_facts` WRITE;
/*!40000 ALTER TABLE `rpt_facts` DISABLE KEYS */;
INSERT INTO `rpt_facts` VALUES ('1886e331-cc7c-4fe6-a83d-7db5f9d8ed1e','2026-11-25 09:55:56.189555','system','2026-11-25 09:55:56.345324','system','OLD',NULL,NULL,'881f0ced-284f-487a-8bb3-e632adf6227a','157eaa40-a3e5-44d6-926c-96e6417eeed6','TAX',175000.00,NULL,NULL,'2026-11-25 09:55:56.343054','2026-27','SUBMITTED','907952d0-d002-4dd1-8d65-593f9a1b3837'),('1cb603f4-0108-4556-91ff-05b3160f6601','2026-11-25 09:55:56.183604','system','2026-11-25 09:55:56.183604','system',NULL,NULL,NULL,'881f0ced-284f-487a-8bb3-e632adf6227a','157eaa40-a3e5-44d6-926c-96e6417eeed6','PAYROLL',38095.20,38095.20,0.00,'2026-11-25 09:55:56.137471','2026-11','FINALIZED','9c2e137d-3525-4479-b2b7-d8fad8f083e9:157eaa40-a3e5-44d6-926c-96e6417eeed6'),('1dafe355-9e6f-4603-9164-1c50a852c036','2026-11-25 09:55:56.265875','system','2026-11-25 09:55:56.340169','system','relocating abroad','2026-12-30',NULL,NULL,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','EXIT',60.00,NULL,NULL,'2026-11-25 09:55:56.336675','2026-12','EXITED','b6df52dd-b859-4d56-b1a3-162ea8af0bc2'),('34a8526e-6a51-455d-bd8b-5908da9399ce','2026-11-25 09:55:56.296444','system','2026-11-25 09:55:56.320834','system','Casual Leave','2026-11-30','2026-12-01',NULL,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','LEAVE',2.00,NULL,NULL,'2026-11-25 09:55:56.316406','2026-11','APPLIED','e71bf5d4-58f9-432f-94db-14a3ac5637ee'),('62b7fca6-48d8-45cb-ad9a-c13d52add0b5','2026-11-25 09:55:56.261687','system','2026-11-25 09:55:56.345252','system','Globex Portal','2026-09-26','2026-11-25',NULL,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','ALLOCATION',60.00,NULL,NULL,'2026-11-25 09:55:56.342702','524b879e-8a03-4570-9970-891dc52ba5c2','ENDED','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9:524b879e-8a03-4570-9970-891dc52ba5c2'),('92e7e75e-f1b8-4537-bdc8-80963c83c148','2026-11-25 09:55:56.183604','system','2026-11-25 09:55:56.313744','system','OFFICE','2026-11-25',NULL,NULL,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','ATTENDANCE',0.00,0.00,0.00,'2026-11-25 09:55:56.308758','2026-11','CHECKED_IN','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9:2026-11-25'),('9584cd2b-d06f-4cda-8d24-746981610e4e','2026-11-25 09:55:56.282585','system','2026-11-25 09:55:56.312510','system',NULL,'2026-11-23',NULL,NULL,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','TIMESHEET',15.50,15.50,NULL,'2026-11-25 09:55:56.308732','2026-11','APPROVED','ef649475-d1f9-44bf-bb6d-6eae6764ebe6'),('aa226dc9-4528-41ea-8091-05aec2254164','2026-11-25 09:55:56.258267','system','2026-11-25 09:55:56.258267','system',NULL,'2026-11-24',NULL,NULL,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','ATTENDANCE',NULL,NULL,NULL,'2026-11-25 09:55:56.257657','2026-11','CORRECTED','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9:2026-11-24'),('d05915b9-9759-471b-a67b-01819d1a182e','2026-11-25 09:55:56.227804','system','2026-11-25 09:55:56.227804','system',NULL,NULL,NULL,'881f0ced-284f-487a-8bb3-e632adf6227a','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','PAYROLL',29404.74,6342.86,23061.88,'2026-11-25 09:55:56.227246','2026-11','FINALIZED','9c2e137d-3525-4479-b2b7-d8fad8f083e9:bf7f7bd2-148a-4f61-8448-b5f39d99d9f9');
/*!40000 ALTER TABLE `rpt_facts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `vw_headcount_by_department`
--

DROP TABLE IF EXISTS `vw_headcount_by_department`;
/*!50001 DROP VIEW IF EXISTS `vw_headcount_by_department`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_headcount_by_department` AS SELECT 
 1 AS `department_id`,
 1 AS `status`,
 1 AS `employees`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `vw_leave_utilization`
--

DROP TABLE IF EXISTS `vw_leave_utilization`;
/*!50001 DROP VIEW IF EXISTS `vw_leave_utilization`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_leave_utilization` AS SELECT 
 1 AS `month`,
 1 AS `leave_type`,
 1 AS `status`,
 1 AS `applications`,
 1 AS `days`*/;
SET character_set_client = @saved_cs_client;

--
-- Dumping events for database 'hr_reporting_db'
--

--
-- Dumping routines for database 'hr_reporting_db'
--

--
-- Current Database: `hr_reporting_db`
--

USE `hr_reporting_db`;

--
-- Final view structure for view `vw_headcount_by_department`
--

/*!50001 DROP VIEW IF EXISTS `vw_headcount_by_department`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`abhig`@`localhost` SQL SECURITY INVOKER */
/*!50001 VIEW `vw_headcount_by_department` AS select `rpt_employees`.`department_id` AS `department_id`,`rpt_employees`.`status` AS `status`,count(0) AS `employees` from `rpt_employees` group by `rpt_employees`.`department_id`,`rpt_employees`.`status` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_leave_utilization`
--

/*!50001 DROP VIEW IF EXISTS `vw_leave_utilization`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`abhig`@`localhost` SQL SECURITY INVOKER */
/*!50001 VIEW `vw_leave_utilization` AS select `rpt_facts`.`period_key` AS `month`,`rpt_facts`.`category` AS `leave_type`,`rpt_facts`.`status` AS `status`,count(0) AS `applications`,sum(`rpt_facts`.`num_a`) AS `days` from `rpt_facts` where (`rpt_facts`.`fact_type` = 'LEAVE') group by `rpt_facts`.`period_key`,`rpt_facts`.`category`,`rpt_facts`.`status` */;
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
