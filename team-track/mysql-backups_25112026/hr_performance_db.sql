-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: hr_performance_db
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
-- Current Database: `hr_performance_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `hr_performance_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `hr_performance_db`;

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
-- Table structure for table `evaluation_forms`
--

DROP TABLE IF EXISTS `evaluation_forms`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `evaluation_forms` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `deleted` bit(1) NOT NULL,
  `deleted_at` datetime(6) DEFAULT NULL,
  `active` bit(1) NOT NULL,
  `description` varchar(300) DEFAULT NULL,
  `name` varchar(120) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `evaluation_forms`
--

LOCK TABLES `evaluation_forms` WRITE;
/*!40000 ALTER TABLE `evaluation_forms` DISABLE KEYS */;
INSERT INTO `evaluation_forms` VALUES ('678e173b-e8b3-11f1-b31e-f42679825569','2026-11-25 09:34:25.935664','flyway','2026-11-25 09:34:25.935664','flyway',0x00,NULL,0x01,'Delivery, collaboration, ownership, growth and a free-text summary','Standard Annual Review');
/*!40000 ALTER TABLE `evaluation_forms` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `feedback`
--

DROP TABLE IF EXISTS `feedback`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `feedback` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `comment` varchar(2000) NOT NULL,
  `from_employee_id` varchar(36) NOT NULL,
  `rating` decimal(3,1) DEFAULT NULL,
  `review_id` varchar(36) DEFAULT NULL,
  `to_employee_id` varchar(36) NOT NULL,
  `type` enum('MANAGER','PEER') NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_feedback_to` (`to_employee_id`,`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `feedback`
--

LOCK TABLES `feedback` WRITE;
/*!40000 ALTER TABLE `feedback` DISABLE KEYS */;
/*!40000 ALTER TABLE `feedback` ENABLE KEYS */;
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
INSERT INTO `flyway_schema_history` VALUES (1,'1','baseline schema','SQL','V1__baseline_schema.sql',-289143140,'abhig','2026-11-25 09:34:25',199,1),(2,'2','audit protection','SQL','V2__audit_protection.sql',-1996533736,'abhig','2026-11-25 09:34:25',12,1),(3,'3','constraints and default form','SQL','V3__constraints_and_default_form.sql',714027200,'abhig','2026-11-25 09:34:25',294,1);
/*!40000 ALTER TABLE `flyway_schema_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `form_questions`
--

DROP TABLE IF EXISTS `form_questions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `form_questions` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `form_id` varchar(36) NOT NULL,
  `order_no` int NOT NULL,
  `required` bit(1) NOT NULL,
  `section` varchar(80) NOT NULL,
  `text` varchar(500) NOT NULL,
  `type` enum('RATING','TEXT') NOT NULL,
  `weight` decimal(5,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_question_form` (`form_id`,`order_no`),
  CONSTRAINT `fk_question_form` FOREIGN KEY (`form_id`) REFERENCES `evaluation_forms` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `form_questions`
--

LOCK TABLES `form_questions` WRITE;
/*!40000 ALTER TABLE `form_questions` DISABLE KEYS */;
INSERT INTO `form_questions` VALUES ('678e689d-e8b3-11f1-b31e-f42679825569','2026-11-25 09:34:25.937139','flyway','2026-11-25 09:34:25.937139','flyway','678e173b-e8b3-11f1-b31e-f42679825569',1,0x01,'Delivery','Quality and timeliness of the work delivered in the period','RATING',2.00),('678e6af8-e8b3-11f1-b31e-f42679825569','2026-11-25 09:34:25.937139','flyway','2026-11-25 09:34:25.937139','flyway','678e173b-e8b3-11f1-b31e-f42679825569',2,0x01,'Collaboration','Teamwork, communication and support of colleagues','RATING',1.00),('678e6bd8-e8b3-11f1-b31e-f42679825569','2026-11-25 09:34:25.937139','flyway','2026-11-25 09:34:25.937139','flyway','678e173b-e8b3-11f1-b31e-f42679825569',3,0x01,'Ownership','Initiative, accountability and problem solving','RATING',1.50),('678e6c60-e8b3-11f1-b31e-f42679825569','2026-11-25 09:34:25.937139','flyway','2026-11-25 09:34:25.937139','flyway','678e173b-e8b3-11f1-b31e-f42679825569',4,0x01,'Growth','Learning, skill development and feedback adoption','RATING',1.00),('678e6ced-e8b3-11f1-b31e-f42679825569','2026-11-25 09:34:25.937139','flyway','2026-11-25 09:34:25.937139','flyway','678e173b-e8b3-11f1-b31e-f42679825569',5,0x00,'Summary','Key accomplishments of the period in your own words','TEXT',1.00);
/*!40000 ALTER TABLE `form_questions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `goals`
--

DROP TABLE IF EXISTS `goals`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `goals` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `deleted` bit(1) NOT NULL,
  `deleted_at` datetime(6) DEFAULT NULL,
  `cycle_id` varchar(36) DEFAULT NULL,
  `description` varchar(1000) DEFAULT NULL,
  `employee_id` varchar(36) NOT NULL,
  `progress` int NOT NULL,
  `status` enum('CANCELLED','COMPLETED','IN_PROGRESS','NOT_STARTED') NOT NULL,
  `target_date` date DEFAULT NULL,
  `title` varchar(200) NOT NULL,
  `type` enum('GOAL','OKR') NOT NULL,
  `weight` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_goal_employee` (`employee_id`,`cycle_id`),
  CONSTRAINT `chk_goal_progress` CHECK ((`progress` between 0 and 100))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `goals`
--

LOCK TABLES `goals` WRITE;
/*!40000 ALTER TABLE `goals` DISABLE KEYS */;
/*!40000 ALTER TABLE `goals` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `key_results`
--

DROP TABLE IF EXISTS `key_results`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `key_results` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `current_value` decimal(14,2) NOT NULL,
  `description` varchar(300) NOT NULL,
  `goal_id` varchar(36) NOT NULL,
  `target_value` decimal(14,2) NOT NULL,
  `unit` varchar(30) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_kr_goal` (`goal_id`),
  CONSTRAINT `fk_kr_goal` FOREIGN KEY (`goal_id`) REFERENCES `goals` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `key_results`
--

LOCK TABLES `key_results` WRITE;
/*!40000 ALTER TABLE `key_results` DISABLE KEYS */;
/*!40000 ALTER TABLE `key_results` ENABLE KEYS */;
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
-- Table structure for table `perf_employees`
--

DROP TABLE IF EXISTS `perf_employees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `perf_employees` (
  `employee_id` varchar(36) NOT NULL,
  `department_id` varchar(36) DEFAULT NULL,
  `full_name` varchar(200) DEFAULT NULL,
  `manager_id` varchar(36) DEFAULT NULL,
  `status` varchar(15) NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  PRIMARY KEY (`employee_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `perf_employees`
--

LOCK TABLES `perf_employees` WRITE;
/*!40000 ALTER TABLE `perf_employees` DISABLE KEYS */;
INSERT INTO `perf_employees` VALUES ('157eaa40-a3e5-44d6-926c-96e6417eeed6','881f0ced-284f-487a-8bb3-e632adf6227a','Priya Sharma',NULL,'ACTIVE','2026-11-25 09:34:32.867292'),('bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','881f0ced-284f-487a-8bb3-e632adf6227a','Rahul Verma','157eaa40-a3e5-44d6-926c-96e6417eeed6','RESIGNED','2026-11-25 09:49:50.071222');
/*!40000 ALTER TABLE `perf_employees` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `performance_reviews`
--

DROP TABLE IF EXISTS `performance_reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `performance_reviews` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `achievements` varchar(2000) DEFAULT NULL,
  `approved_at` datetime(6) DEFAULT NULL,
  `cycle_id` varchar(36) NOT NULL,
  `employee_id` varchar(36) NOT NULL,
  `employee_name` varchar(200) DEFAULT NULL,
  `final_rating` decimal(3,1) DEFAULT NULL,
  `form_id` varchar(36) NOT NULL,
  `hr_comment` varchar(1000) DEFAULT NULL,
  `improvement_areas` varchar(2000) DEFAULT NULL,
  `manager_feedback` varchar(2000) DEFAULT NULL,
  `manager_id` varchar(36) DEFAULT NULL,
  `manager_rating` decimal(3,1) DEFAULT NULL,
  `manager_submitted_at` datetime(6) DEFAULT NULL,
  `self_rating` decimal(3,1) DEFAULT NULL,
  `self_submitted_at` datetime(6) DEFAULT NULL,
  `status` enum('APPROVED','MANAGER_SUBMITTED','SELF_PENDING','SELF_SUBMITTED') NOT NULL,
  `strengths` varchar(2000) DEFAULT NULL,
  `version` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_review_cycle_employee` (`cycle_id`,`employee_id`),
  KEY `idx_review_manager` (`manager_id`,`status`),
  KEY `idx_review_status` (`status`),
  CONSTRAINT `fk_review_cycle` FOREIGN KEY (`cycle_id`) REFERENCES `review_cycles` (`id`),
  CONSTRAINT `chk_review_ratings` CHECK ((((`self_rating` is null) or (`self_rating` between 1 and 5)) and ((`manager_rating` is null) or (`manager_rating` between 1 and 5)) and ((`final_rating` is null) or (`final_rating` between 1 and 5))))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `performance_reviews`
--

LOCK TABLES `performance_reviews` WRITE;
/*!40000 ALTER TABLE `performance_reviews` DISABLE KEYS */;
/*!40000 ALTER TABLE `performance_reviews` ENABLE KEYS */;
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
INSERT INTO `processed_events` VALUES (1,'performance.employee-updated','953437ce-7d13-4940-98e6-e05c40d5719f','2026-11-25 09:34:32.867040'),(2,'performance.employee-created','d240af18-a7ed-4fcc-8a42-cfcedce9005d','2026-11-25 09:34:32.884413'),(3,'performance.employee-updated','a4094e8b-932c-4312-8de7-b8a3d204c050','2026-11-25 09:34:32.926921'),(4,'performance.employee-created','ec208afb-0144-4fc5-a196-c9f02f852e2b','2026-11-25 09:34:32.927887'),(5,'performance.employee-updated','6506ffa4-4c4d-4d49-a1b4-d854ebbed4ea','2026-11-25 09:49:48.318097'),(6,'performance.employee-exited','82ba0762-ebc5-4bd8-86bd-6ec331d5b304','2026-11-25 09:49:49.987409'),(7,'performance.employee-updated','5f84c234-31f7-4306-8de8-9ba9fc8a1622','2026-11-25 09:49:50.071629');
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `review_answers`
--

DROP TABLE IF EXISTS `review_answers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `review_answers` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `answer_text` varchar(2000) DEFAULT NULL,
  `question_id` varchar(36) NOT NULL,
  `rating` decimal(3,1) DEFAULT NULL,
  `respondent` enum('MANAGER','SELF') NOT NULL,
  `review_id` varchar(36) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_answer` (`review_id`,`question_id`,`respondent`),
  KEY `idx_answer_review` (`review_id`),
  CONSTRAINT `fk_answer_review` FOREIGN KEY (`review_id`) REFERENCES `performance_reviews` (`id`),
  CONSTRAINT `chk_answer_rating` CHECK (((`rating` is null) or (`rating` between 1 and 5)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `review_answers`
--

LOCK TABLES `review_answers` WRITE;
/*!40000 ALTER TABLE `review_answers` DISABLE KEYS */;
/*!40000 ALTER TABLE `review_answers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `review_cycles`
--

DROP TABLE IF EXISTS `review_cycles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `review_cycles` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `form_id` varchar(36) NOT NULL,
  `manager_eval_deadline` date NOT NULL,
  `name` varchar(120) NOT NULL,
  `period_end` date NOT NULL,
  `period_start` date NOT NULL,
  `self_eval_deadline` date NOT NULL,
  `status` enum('ACTIVE','CLOSED','DRAFT') NOT NULL,
  `type` enum('ANNUAL','HALF_YEARLY','PROBATION','QUARTERLY') NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `chk_cycle_dates` CHECK (((`period_end` >= `period_start`) and (`manager_eval_deadline` >= `self_eval_deadline`)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `review_cycles`
--

LOCK TABLES `review_cycles` WRITE;
/*!40000 ALTER TABLE `review_cycles` DISABLE KEYS */;
/*!40000 ALTER TABLE `review_cycles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `review_history`
--

DROP TABLE IF EXISTS `review_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `review_history` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `action` varchar(30) NOT NULL,
  `comment` varchar(1000) DEFAULT NULL,
  `review_id` varchar(36) NOT NULL,
  `status` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_review_history` (`review_id`,`created_at`),
  CONSTRAINT `fk_review_history` FOREIGN KEY (`review_id`) REFERENCES `performance_reviews` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `review_history`
--

LOCK TABLES `review_history` WRITE;
/*!40000 ALTER TABLE `review_history` DISABLE KEYS */;
/*!40000 ALTER TABLE `review_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'hr_performance_db'
--

--
-- Dumping routines for database 'hr_performance_db'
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
