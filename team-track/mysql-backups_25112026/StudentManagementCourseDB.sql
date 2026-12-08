-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: StudentManagementCourseDB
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
-- Current Database: `StudentManagementCourseDB`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `StudentManagementCourseDB` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `StudentManagementCourseDB`;

--
-- Table structure for table `alembic_version`
--

DROP TABLE IF EXISTS `alembic_version`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `alembic_version` (
  `version_num` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`version_num`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `alembic_version`
--

LOCK TABLES `alembic_version` WRITE;
/*!40000 ALTER TABLE `alembic_version` DISABLE KEYS */;
INSERT INTO `alembic_version` VALUES ('0001');
/*!40000 ALTER TABLE `alembic_version` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(300) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_categories_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'Engineering',NULL),(2,'Cat fcfd94','e2e'),(3,'Cat 4f746b','e2e'),(4,'Cat b29e16','e2e'),(5,'Cat 62d5f3','e2e'),(6,'Postman 76250884','pm'),(7,'Postman 76258915','pm'),(8,'Sample Cat f80488',NULL);
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `course_files`
--

DROP TABLE IF EXISTS `course_files`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `course_files` (
  `id` int NOT NULL AUTO_INCREMENT,
  `course_id` int NOT NULL,
  `doc_type` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `original_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `stored_key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `content_type` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `size_bytes` bigint NOT NULL,
  `sha256` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `uploaded_by` int DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT (now()),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_course_files_stored_key` (`stored_key`),
  KEY `ix_course_files_course_id` (`course_id`),
  CONSTRAINT `fk_course_files_course_id_courses` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `course_files`
--

LOCK TABLES `course_files` WRITE;
/*!40000 ALTER TABLE `course_files` DISABLE KEYS */;
INSERT INTO `course_files` VALUES (4,12,'SYLLABUS','sample.pdf','courses/12/2589fd1fcb7b43378b1e2dbc9b7be4f7.pdf','application/pdf',45,'5a838678058f6de375e8635b5f2fea47a4e5f07cb1a882a44b10f39abc6f34ff',NULL,1,'2026-11-19 08:17:39');
/*!40000 ALTER TABLE `course_files` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `course_teachers`
--

DROP TABLE IF EXISTS `course_teachers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `course_teachers` (
  `course_id` int NOT NULL,
  `teacher_user_id` int NOT NULL,
  `teacher_name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `teacher_email` varchar(190) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `assigned_at` datetime NOT NULL DEFAULT (now()),
  PRIMARY KEY (`course_id`,`teacher_user_id`),
  KEY `ix_course_teachers_teacher` (`teacher_user_id`),
  CONSTRAINT `fk_course_teachers_course_id_courses` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `course_teachers`
--

LOCK TABLES `course_teachers` WRITE;
/*!40000 ALTER TABLE `course_teachers` DISABLE KEYS */;
INSERT INTO `course_teachers` VALUES (3,6,'Tess T. Teacher','teacherfcfd94@example.com','ASSISTANT','2026-11-19 08:04:40'),(6,15,'Tess T. Teacher','teacherb29e16@example.com','ASSISTANT','2026-11-19 08:05:34'),(9,18,'Tess T. Teacher','teacher62d5f3@example.com','ASSISTANT','2026-11-19 08:05:54'),(12,23,'Postman Teacher II','pm.teacher.76258915@example.com','LEAD','2026-11-19 08:17:39');
/*!40000 ALTER TABLE `course_teachers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `courses`
--

DROP TABLE IF EXISTS `courses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `courses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `code` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category_id` int DEFAULT NULL,
  `credits` int NOT NULL,
  `duration_weeks` int NOT NULL,
  `capacity` int NOT NULL,
  `enrolled_count` int NOT NULL,
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT (now()),
  `updated_at` datetime NOT NULL DEFAULT (now()),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_courses_code` (`code`),
  KEY `ix_courses_category_status` (`category_id`,`status`),
  KEY `ix_courses_status` (`status`),
  KEY `ix_courses_title` (`title`),
  CONSTRAINT `fk_courses_category_id_categories` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `ck_courses_capacity_range` CHECK ((`capacity` between 1 and 1000)),
  CONSTRAINT `ck_courses_credits_range` CHECK ((`credits` between 1 and 10)),
  CONSTRAINT `ck_courses_dates_ordered` CHECK (((`end_date` is null) or (`start_date` is null) or (`end_date` >= `start_date`))),
  CONSTRAINT `ck_courses_duration_range` CHECK ((`duration_weeks` between 1 and 104)),
  CONSTRAINT `ck_courses_enrolled_non_negative` CHECK ((`enrolled_count` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `courses`
--

LOCK TABLES `courses` WRITE;
/*!40000 ALTER TABLE `courses` DISABLE KEYS */;
INSERT INTO `courses` VALUES (1,'CS-101','Intro to Python',NULL,1,4,12,2,1,'OPEN',NULL,NULL,1,'2026-11-19 07:53:54','2026-11-19 07:57:24'),(2,'EFCF101','Distributed Systems II','Consensus & friends',2,4,14,3,1,'OPEN',NULL,NULL,6,'2026-11-19 08:04:40','2026-11-19 08:04:41'),(3,'EFCF202','Now allowed','Consensus & friends',2,4,14,3,1,'OPEN',NULL,NULL,1,'2026-11-19 08:04:40','2026-11-19 08:04:41'),(4,'EFCF303','Capacity Race','Consensus & friends',2,4,14,3,2,'OPEN',NULL,NULL,1,'2026-11-19 08:04:41','2026-11-19 08:04:42'),(5,'ELCJ101','Distributed Systems II','Consensus & friends',4,4,14,3,1,'OPEN',NULL,NULL,15,'2026-11-19 08:05:34','2026-11-19 08:05:34'),(6,'ELCJ202','Now allowed','Consensus & friends',4,4,14,3,1,'OPEN',NULL,NULL,1,'2026-11-19 08:05:34','2026-11-19 08:05:35'),(7,'ELCJ303','Capacity Race','Consensus & friends',4,4,14,3,2,'OPEN',NULL,NULL,1,'2026-11-19 08:05:35','2026-11-19 08:05:36'),(8,'EGCN101','Distributed Systems II','Consensus & friends',5,4,14,3,1,'OPEN',NULL,NULL,18,'2026-11-19 08:05:54','2026-11-19 08:05:54'),(9,'EGCN202','Now allowed','Consensus & friends',5,4,14,3,1,'OPEN',NULL,NULL,1,'2026-11-19 08:05:54','2026-11-19 08:05:55'),(10,'EGCN303','Capacity Race','Consensus & friends',5,4,14,3,2,'OPEN',NULL,NULL,1,'2026-11-19 08:05:55','2026-11-19 08:05:56'),(12,'PMJBF101','Distributed Systems','Consensus and replication',7,5,14,30,1,'OPEN',NULL,NULL,1,'2026-11-19 08:17:39','2026-11-19 08:17:39'),(13,'SADCH101','Intro to Python',NULL,8,4,12,2,1,'OPEN',NULL,NULL,1,'2026-11-19 08:18:47','2026-11-19 08:18:48');
/*!40000 ALTER TABLE `courses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outbox_events`
--

DROP TABLE IF EXISTS `outbox_events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `outbox_events` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `event_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `topic` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message_key` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `event_type` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `body` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` int NOT NULL,
  `last_error` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT (now()),
  `sent_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_outbox_events_event_id` (`event_id`),
  KEY `ix_outbox_events_status_id` (`status`,`id`)
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outbox_events`
--

LOCK TABLES `outbox_events` WRITE;
/*!40000 ALTER TABLE `outbox_events` DISABLE KEYS */;
INSERT INTO `outbox_events` VALUES (1,'cee04e4d-83a7-4165-866b-1fa0bec54b39','sms.course.events','1','CourseCreated','{\"event_id\":\"cee04e4d-83a7-4165-866b-1fa0bec54b39\",\"event_type\":\"CourseCreated\",\"occurred_at\":\"2026-11-19T07:53:54.203561Z\",\"source\":\"course-service\",\"correlation_id\":\"b70f5acdccf84714ad7b69ecc626fb24\",\"version\":1,\"payload\":{\"course_id\":1,\"code\":\"CS-101\",\"title\":\"Intro to Python\",\"credits\":4,\"status\":\"OPEN\",\"capacity\":2,\"category\":\"Engineering\"}}','SENT',1,NULL,'2026-11-19 07:53:54','2026-11-19 07:53:54'),(2,'4f3c5c93-79a5-4e26-acb9-f274fb50238c','sms.course.events','2','CourseCreated','{\"event_id\":\"4f3c5c93-79a5-4e26-acb9-f274fb50238c\",\"event_type\":\"CourseCreated\",\"occurred_at\":\"2026-11-19T08:04:40.756373Z\",\"source\":\"course-service\",\"correlation_id\":\"4a71e736da554f9abcf74b310667ecee\",\"version\":1,\"payload\":{\"course_id\":2,\"code\":\"EFCF101\",\"title\":\"Distributed Systems\",\"credits\":4,\"status\":\"OPEN\",\"capacity\":3,\"category\":\"Cat fcfd94\"}}','SENT',1,NULL,'2026-11-19 08:04:40','2026-11-19 08:04:41'),(3,'a9749539-fc67-4a66-9774-3aac8f1c7c4c','sms.course.events','2','CourseUpdated','{\"event_id\":\"a9749539-fc67-4a66-9774-3aac8f1c7c4c\",\"event_type\":\"CourseUpdated\",\"occurred_at\":\"2026-11-19T08:04:40.781636Z\",\"source\":\"course-service\",\"correlation_id\":\"23e5b49b63a34c94be4e787c088e46f5\",\"version\":1,\"payload\":{\"course_id\":2,\"code\":\"EFCF101\",\"title\":\"Distributed Systems II\",\"credits\":4,\"status\":\"OPEN\",\"capacity\":3,\"category\":\"Cat fcfd94\"}}','SENT',1,NULL,'2026-11-19 08:04:40','2026-11-19 08:04:41'),(4,'459e3d52-e085-42d7-a3e7-21fe400499fe','sms.course.events','3','CourseCreated','{\"event_id\":\"459e3d52-e085-42d7-a3e7-21fe400499fe\",\"event_type\":\"CourseCreated\",\"occurred_at\":\"2026-11-19T08:04:40.794148Z\",\"source\":\"course-service\",\"correlation_id\":\"3f5b2c932d474943a46bb23275e5aca4\",\"version\":1,\"payload\":{\"course_id\":3,\"code\":\"EFCF202\",\"title\":\"Admin Course\",\"credits\":4,\"status\":\"OPEN\",\"capacity\":3,\"category\":\"Cat fcfd94\"}}','SENT',1,NULL,'2026-11-19 08:04:40','2026-11-19 08:04:41'),(5,'b7e0cd23-9855-4ff2-8c47-67076a117e6e','sms.course.events','3','CourseUpdated','{\"event_id\":\"b7e0cd23-9855-4ff2-8c47-67076a117e6e\",\"event_type\":\"CourseUpdated\",\"occurred_at\":\"2026-11-19T08:04:40.840474Z\",\"source\":\"course-service\",\"correlation_id\":\"c1686f96cbf24d0a88aec9c1e63a90ab\",\"version\":1,\"payload\":{\"course_id\":3,\"code\":\"EFCF202\",\"title\":\"Now allowed\",\"credits\":4,\"status\":\"OPEN\",\"capacity\":3,\"category\":\"Cat fcfd94\"}}','SENT',1,NULL,'2026-11-19 08:04:40','2026-11-19 08:04:41'),(6,'b87def36-5437-4024-8ae4-55d23bc47710','sms.course.events','3','CourseUpdated','{\"event_id\":\"b87def36-5437-4024-8ae4-55d23bc47710\",\"event_type\":\"CourseUpdated\",\"occurred_at\":\"2026-11-19T08:04:40.960942Z\",\"source\":\"course-service\",\"correlation_id\":\"754b0010c407425b9d7e8db832dfea74\",\"version\":1,\"payload\":{\"course_id\":3,\"code\":\"EFCF202\",\"title\":\"Now allowed\",\"credits\":4,\"status\":\"CLOSED\",\"capacity\":3,\"category\":\"Cat fcfd94\"}}','SENT',1,NULL,'2026-11-19 08:04:40','2026-11-19 08:04:41'),(7,'63f2b17a-703d-43ef-bd0f-8a6a71bbe60c','sms.course.events','3','CourseUpdated','{\"event_id\":\"63f2b17a-703d-43ef-bd0f-8a6a71bbe60c\",\"event_type\":\"CourseUpdated\",\"occurred_at\":\"2026-11-19T08:04:41.546720Z\",\"source\":\"course-service\",\"correlation_id\":\"654c1ed238ba42eb8ce5fde439ec2920\",\"version\":1,\"payload\":{\"course_id\":3,\"code\":\"EFCF202\",\"title\":\"Now allowed\",\"credits\":4,\"status\":\"OPEN\",\"capacity\":3,\"category\":\"Cat fcfd94\"}}','SENT',1,NULL,'2026-11-19 08:04:41','2026-11-19 08:04:42'),(8,'1bafe1b5-b3dc-4d2e-9a83-cdc2fcec4a19','sms.course.events','4','CourseCreated','{\"event_id\":\"1bafe1b5-b3dc-4d2e-9a83-cdc2fcec4a19\",\"event_type\":\"CourseCreated\",\"occurred_at\":\"2026-11-19T08:04:41.716614Z\",\"source\":\"course-service\",\"correlation_id\":\"012b3498e6df430f9298f3f781af68e3\",\"version\":1,\"payload\":{\"course_id\":4,\"code\":\"EFCF303\",\"title\":\"Capacity Race\",\"credits\":4,\"status\":\"OPEN\",\"capacity\":3,\"category\":\"Cat fcfd94\"}}','SENT',1,NULL,'2026-11-19 08:04:41','2026-11-19 08:04:42'),(9,'e55b82a8-570d-40d4-a407-453d97afe528','sms.course.events','5','CourseCreated','{\"event_id\":\"e55b82a8-570d-40d4-a407-453d97afe528\",\"event_type\":\"CourseCreated\",\"occurred_at\":\"2026-11-19T08:05:34.233896Z\",\"source\":\"course-service\",\"correlation_id\":\"d645bebec4244db2aa6da25f7a7c8637\",\"version\":1,\"payload\":{\"course_id\":5,\"code\":\"ELCJ101\",\"title\":\"Distributed Systems\",\"credits\":4,\"status\":\"OPEN\",\"capacity\":3,\"category\":\"Cat b29e16\"}}','SENT',1,NULL,'2026-11-19 08:05:34','2026-11-19 08:05:34'),(10,'b4db7697-9eb8-4777-b443-028c566443d3','sms.course.events','5','CourseUpdated','{\"event_id\":\"b4db7697-9eb8-4777-b443-028c566443d3\",\"event_type\":\"CourseUpdated\",\"occurred_at\":\"2026-11-19T08:05:34.267509Z\",\"source\":\"course-service\",\"correlation_id\":\"0ab6e467b7184f77b0129be25e539dfb\",\"version\":1,\"payload\":{\"course_id\":5,\"code\":\"ELCJ101\",\"title\":\"Distributed Systems II\",\"credits\":4,\"status\":\"OPEN\",\"capacity\":3,\"category\":\"Cat b29e16\"}}','SENT',1,NULL,'2026-11-19 08:05:34','2026-11-19 08:05:34'),(11,'11ec7153-f479-4b96-b48c-eebf7d3240c1','sms.course.events','6','CourseCreated','{\"event_id\":\"11ec7153-f479-4b96-b48c-eebf7d3240c1\",\"event_type\":\"CourseCreated\",\"occurred_at\":\"2026-11-19T08:05:34.283858Z\",\"source\":\"course-service\",\"correlation_id\":\"ddbe3734624b42f2ae5597139e61cf91\",\"version\":1,\"payload\":{\"course_id\":6,\"code\":\"ELCJ202\",\"title\":\"Admin Course\",\"credits\":4,\"status\":\"OPEN\",\"capacity\":3,\"category\":\"Cat b29e16\"}}','SENT',1,NULL,'2026-11-19 08:05:34','2026-11-19 08:05:34'),(12,'c8efc09c-63b8-4dcf-97b8-7a9026f07d45','sms.course.events','6','CourseUpdated','{\"event_id\":\"c8efc09c-63b8-4dcf-97b8-7a9026f07d45\",\"event_type\":\"CourseUpdated\",\"occurred_at\":\"2026-11-19T08:05:34.342117Z\",\"source\":\"course-service\",\"correlation_id\":\"435a752f880440b4b81eec86c3444ca1\",\"version\":1,\"payload\":{\"course_id\":6,\"code\":\"ELCJ202\",\"title\":\"Now allowed\",\"credits\":4,\"status\":\"OPEN\",\"capacity\":3,\"category\":\"Cat b29e16\"}}','SENT',1,NULL,'2026-11-19 08:05:34','2026-11-19 08:05:34'),(13,'572cf71b-30fd-4b85-93c6-385e2cddfeba','sms.course.events','6','CourseUpdated','{\"event_id\":\"572cf71b-30fd-4b85-93c6-385e2cddfeba\",\"event_type\":\"CourseUpdated\",\"occurred_at\":\"2026-11-19T08:05:34.430596Z\",\"source\":\"course-service\",\"correlation_id\":\"5dcadeb421d64b95892435e8517c903a\",\"version\":1,\"payload\":{\"course_id\":6,\"code\":\"ELCJ202\",\"title\":\"Now allowed\",\"credits\":4,\"status\":\"CLOSED\",\"capacity\":3,\"category\":\"Cat b29e16\"}}','SENT',1,NULL,'2026-11-19 08:05:34','2026-11-19 08:05:35'),(14,'2b4263a5-15ba-4475-a1c3-13606dc60b1f','sms.course.events','6','CourseUpdated','{\"event_id\":\"2b4263a5-15ba-4475-a1c3-13606dc60b1f\",\"event_type\":\"CourseUpdated\",\"occurred_at\":\"2026-11-19T08:05:35.009077Z\",\"source\":\"course-service\",\"correlation_id\":\"6af5ab7c42a74e79915abe70141b8031\",\"version\":1,\"payload\":{\"course_id\":6,\"code\":\"ELCJ202\",\"title\":\"Now allowed\",\"credits\":4,\"status\":\"OPEN\",\"capacity\":3,\"category\":\"Cat b29e16\"}}','SENT',1,NULL,'2026-11-19 08:05:35','2026-11-19 08:05:35'),(15,'6ff881b2-7b20-492b-8823-fec8a2df119a','sms.course.events','7','CourseCreated','{\"event_id\":\"6ff881b2-7b20-492b-8823-fec8a2df119a\",\"event_type\":\"CourseCreated\",\"occurred_at\":\"2026-11-19T08:05:35.226608Z\",\"source\":\"course-service\",\"correlation_id\":\"09b4e8aebe264e129e4b1b08788a3b4b\",\"version\":1,\"payload\":{\"course_id\":7,\"code\":\"ELCJ303\",\"title\":\"Capacity Race\",\"credits\":4,\"status\":\"OPEN\",\"capacity\":3,\"category\":\"Cat b29e16\"}}','SENT',1,NULL,'2026-11-19 08:05:35','2026-11-19 08:05:36'),(16,'f864dd26-9381-4781-b33d-edc9fdd59d4f','sms.course.events','8','CourseCreated','{\"event_id\":\"f864dd26-9381-4781-b33d-edc9fdd59d4f\",\"event_type\":\"CourseCreated\",\"occurred_at\":\"2026-11-19T08:05:54.053617Z\",\"source\":\"course-service\",\"correlation_id\":\"7b4cc06a7e4f46da99626c40e179c0aa\",\"version\":1,\"payload\":{\"course_id\":8,\"code\":\"EGCN101\",\"title\":\"Distributed Systems\",\"credits\":4,\"status\":\"OPEN\",\"capacity\":3,\"category\":\"Cat 62d5f3\"}}','SENT',1,NULL,'2026-11-19 08:05:54','2026-11-19 08:05:54'),(17,'c894df27-07e2-4aae-840c-4868cf3761e2','sms.course.events','8','CourseUpdated','{\"event_id\":\"c894df27-07e2-4aae-840c-4868cf3761e2\",\"event_type\":\"CourseUpdated\",\"occurred_at\":\"2026-11-19T08:05:54.078844Z\",\"source\":\"course-service\",\"correlation_id\":\"7538d4a4c7c9437db1e0df6cc7968586\",\"version\":1,\"payload\":{\"course_id\":8,\"code\":\"EGCN101\",\"title\":\"Distributed Systems II\",\"credits\":4,\"status\":\"OPEN\",\"capacity\":3,\"category\":\"Cat 62d5f3\"}}','SENT',1,NULL,'2026-11-19 08:05:54','2026-11-19 08:05:54'),(18,'3b57523a-34ac-4e4d-96e7-4b68cab4252b','sms.course.events','9','CourseCreated','{\"event_id\":\"3b57523a-34ac-4e4d-96e7-4b68cab4252b\",\"event_type\":\"CourseCreated\",\"occurred_at\":\"2026-11-19T08:05:54.093089Z\",\"source\":\"course-service\",\"correlation_id\":\"3d66e5212cef4e18a8e6955bddcf830b\",\"version\":1,\"payload\":{\"course_id\":9,\"code\":\"EGCN202\",\"title\":\"Admin Course\",\"credits\":4,\"status\":\"OPEN\",\"capacity\":3,\"category\":\"Cat 62d5f3\"}}','SENT',1,NULL,'2026-11-19 08:05:54','2026-11-19 08:05:54'),(19,'ca13f8b2-e6e4-476c-8040-b24709452c2e','sms.course.events','9','CourseUpdated','{\"event_id\":\"ca13f8b2-e6e4-476c-8040-b24709452c2e\",\"event_type\":\"CourseUpdated\",\"occurred_at\":\"2026-11-19T08:05:54.145375Z\",\"source\":\"course-service\",\"correlation_id\":\"2a371d439218415eb2fb2c25ad7e3e48\",\"version\":1,\"payload\":{\"course_id\":9,\"code\":\"EGCN202\",\"title\":\"Now allowed\",\"credits\":4,\"status\":\"OPEN\",\"capacity\":3,\"category\":\"Cat 62d5f3\"}}','SENT',1,NULL,'2026-11-19 08:05:54','2026-11-19 08:05:55'),(20,'31082f25-d4c0-4c3b-8b37-69d8a5b0b371','sms.course.events','9','CourseUpdated','{\"event_id\":\"31082f25-d4c0-4c3b-8b37-69d8a5b0b371\",\"event_type\":\"CourseUpdated\",\"occurred_at\":\"2026-11-19T08:05:54.223103Z\",\"source\":\"course-service\",\"correlation_id\":\"ca1dfb4f661b4da5a246b89342303624\",\"version\":1,\"payload\":{\"course_id\":9,\"code\":\"EGCN202\",\"title\":\"Now allowed\",\"credits\":4,\"status\":\"CLOSED\",\"capacity\":3,\"category\":\"Cat 62d5f3\"}}','SENT',1,NULL,'2026-11-19 08:05:54','2026-11-19 08:05:55'),(21,'2624d952-21e9-4ee0-94a1-a84a8f71e131','sms.course.events','9','CourseUpdated','{\"event_id\":\"2624d952-21e9-4ee0-94a1-a84a8f71e131\",\"event_type\":\"CourseUpdated\",\"occurred_at\":\"2026-11-19T08:05:54.783031Z\",\"source\":\"course-service\",\"correlation_id\":\"35643749c54249519915d4119dc77579\",\"version\":1,\"payload\":{\"course_id\":9,\"code\":\"EGCN202\",\"title\":\"Now allowed\",\"credits\":4,\"status\":\"OPEN\",\"capacity\":3,\"category\":\"Cat 62d5f3\"}}','SENT',1,NULL,'2026-11-19 08:05:54','2026-11-19 08:05:55'),(22,'d795ab88-1195-4ce3-94cd-3d9745a4a156','sms.course.events','10','CourseCreated','{\"event_id\":\"d795ab88-1195-4ce3-94cd-3d9745a4a156\",\"event_type\":\"CourseCreated\",\"occurred_at\":\"2026-11-19T08:05:55.808095Z\",\"source\":\"course-service\",\"correlation_id\":\"669bd978adce486bad0513a74c770067\",\"version\":1,\"payload\":{\"course_id\":10,\"code\":\"EGCN303\",\"title\":\"Capacity Race\",\"credits\":4,\"status\":\"OPEN\",\"capacity\":3,\"category\":\"Cat 62d5f3\"}}','SENT',1,NULL,'2026-11-19 08:05:55','2026-11-19 08:05:56'),(23,'723714cf-3dee-42a9-b354-8fdd727c8e3d','sms.course.events','11','CourseCreated','{\"event_id\":\"723714cf-3dee-42a9-b354-8fdd727c8e3d\",\"event_type\":\"CourseCreated\",\"occurred_at\":\"2026-11-19T08:17:31.761872Z\",\"source\":\"course-service\",\"correlation_id\":\"d4e653cfca9c4bc389edfab30cb0b445\",\"version\":1,\"payload\":{\"course_id\":11,\"code\":\"PMIIE101\",\"title\":\"Distributed Systems\",\"credits\":4,\"status\":\"OPEN\",\"capacity\":30,\"category\":\"Postman 76250884\"}}','SENT',1,NULL,'2026-11-19 08:17:31','2026-11-19 08:17:32'),(24,'40642ea0-a9d0-41f1-bb58-e6cf453261bc','sms.course.events','11','CourseUpdated','{\"event_id\":\"40642ea0-a9d0-41f1-bb58-e6cf453261bc\",\"event_type\":\"CourseUpdated\",\"occurred_at\":\"2026-11-19T08:17:31.798403Z\",\"source\":\"course-service\",\"correlation_id\":\"315a312bace7404f9da587ad045cb2e0\",\"version\":1,\"payload\":{\"course_id\":11,\"code\":\"PMIIE101\",\"title\":\"Distributed Systems\",\"credits\":5,\"status\":\"OPEN\",\"capacity\":30,\"category\":\"Postman 76250884\"}}','SENT',1,NULL,'2026-11-19 08:17:31','2026-11-19 08:17:32'),(25,'578e6786-bdcb-406a-a95e-cd09c0c7fec3','sms.course.events','11','CourseUpdated','{\"event_id\":\"578e6786-bdcb-406a-a95e-cd09c0c7fec3\",\"event_type\":\"CourseUpdated\",\"occurred_at\":\"2026-11-19T08:17:31.811471Z\",\"source\":\"course-service\",\"correlation_id\":\"4e592897015240b2b02a390aaf6e8f1e\",\"version\":1,\"payload\":{\"course_id\":11,\"code\":\"PMIIE101\",\"title\":\"Distributed Systems\",\"credits\":5,\"status\":\"OPEN\",\"capacity\":30,\"category\":\"Postman 76250884\"}}','SENT',1,NULL,'2026-11-19 08:17:31','2026-11-19 08:17:32'),(26,'43693eac-90ed-477e-8712-283888788861','sms.course.events','12','CourseCreated','{\"event_id\":\"43693eac-90ed-477e-8712-283888788861\",\"event_type\":\"CourseCreated\",\"occurred_at\":\"2026-11-19T08:17:39.675926Z\",\"source\":\"course-service\",\"correlation_id\":\"f02170022c7447e291e77038b51af5b4\",\"version\":1,\"payload\":{\"course_id\":12,\"code\":\"PMJBF101\",\"title\":\"Distributed Systems\",\"credits\":4,\"status\":\"OPEN\",\"capacity\":30,\"category\":\"Postman 76258915\"}}','SENT',1,NULL,'2026-11-19 08:17:39','2026-11-19 08:17:40'),(27,'fb8f406b-ec76-416c-bf95-8f1cb44dea6f','sms.course.events','12','CourseUpdated','{\"event_id\":\"fb8f406b-ec76-416c-bf95-8f1cb44dea6f\",\"event_type\":\"CourseUpdated\",\"occurred_at\":\"2026-11-19T08:17:39.704733Z\",\"source\":\"course-service\",\"correlation_id\":\"6bd9f85ebe914dff84e07e4b6beebe35\",\"version\":1,\"payload\":{\"course_id\":12,\"code\":\"PMJBF101\",\"title\":\"Distributed Systems\",\"credits\":5,\"status\":\"OPEN\",\"capacity\":30,\"category\":\"Postman 76258915\"}}','SENT',1,NULL,'2026-11-19 08:17:39','2026-11-19 08:17:40'),(28,'7e43c0c1-0ef3-4c76-8368-e39333e5303d','sms.course.events','12','CourseUpdated','{\"event_id\":\"7e43c0c1-0ef3-4c76-8368-e39333e5303d\",\"event_type\":\"CourseUpdated\",\"occurred_at\":\"2026-11-19T08:17:39.718640Z\",\"source\":\"course-service\",\"correlation_id\":\"6bbfd8be9a6c4128a1e37b748fb73f87\",\"version\":1,\"payload\":{\"course_id\":12,\"code\":\"PMJBF101\",\"title\":\"Distributed Systems\",\"credits\":5,\"status\":\"OPEN\",\"capacity\":30,\"category\":\"Postman 76258915\"}}','SENT',1,NULL,'2026-11-19 08:17:39','2026-11-19 08:17:40'),(29,'b93b6c81-bcf2-4157-85b0-74fe8bbb006b','sms.course.events','13','CourseCreated','{\"event_id\":\"b93b6c81-bcf2-4157-85b0-74fe8bbb006b\",\"event_type\":\"CourseCreated\",\"occurred_at\":\"2026-11-19T08:18:47.910545Z\",\"source\":\"course-service\",\"correlation_id\":\"17f27cc79d124aa6807fe156c11b5bb1\",\"version\":1,\"payload\":{\"course_id\":13,\"code\":\"SADCH101\",\"title\":\"Intro to Python\",\"credits\":4,\"status\":\"OPEN\",\"capacity\":2,\"category\":\"Sample Cat f80488\"}}','SENT',1,NULL,'2026-11-19 08:18:47','2026-11-19 08:18:48');
/*!40000 ALTER TABLE `outbox_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `processed_events`
--

DROP TABLE IF EXISTS `processed_events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `processed_events` (
  `event_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `consumer_group` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `event_type` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `processed_at` datetime NOT NULL DEFAULT (now()),
  PRIMARY KEY (`event_id`,`consumer_group`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `processed_events`
--

LOCK TABLES `processed_events` WRITE;
/*!40000 ALTER TABLE `processed_events` DISABLE KEYS */;
INSERT INTO `processed_events` VALUES ('0a511a32-4a71-4551-b925-a9e7cb01ea7b','course-service','StudentEnrolled','2026-11-19 08:04:41'),('0e91a268-8b5c-49dc-aa8c-1c8f6de6cf77','course-service','StudentEnrolled','2026-11-19 08:05:35'),('170f1915-ff8b-4b67-b437-4e25d386bb1d','course-service','EnrollmentCancelled','2026-11-19 08:04:42'),('19c3ee77-cf2c-4db3-be08-3896985c4fa8','course-service','EnrollmentCancelled','2026-11-19 08:05:35'),('293ed9c0-08b4-4c90-bf94-869fbd75a260','course-service','EnrollmentCancelled','2026-11-19 07:55:51'),('2e13e022-c5a3-41ab-a9eb-ccdfae30a2e0','course-service','StudentEnrolled','2026-11-19 08:17:39'),('39244dc0-84dd-49df-aaae-51661ceeeffd','course-service','StudentEnrolled','2026-11-19 08:05:34'),('3a64b998-33d1-4c46-9620-abd0e588fe2a','course-service','EnrollmentCancelled','2026-11-19 08:17:32'),('3b76316e-5da1-4c30-a72f-fa3c058593ae','course-service','EnrollmentCancelled','2026-11-19 08:17:39'),('4c31c1ee-9931-4ac4-b80b-4b9aea81b64e','course-service','StudentEnrolled','2026-11-19 08:05:35'),('4db4702b-8efb-4d99-8cd6-fcedb38a3f67','course-service','StudentEnrolled','2026-11-19 08:05:56'),('5b68d8db-04e9-4bcf-b6da-2edd310109a4','course-service','EnrollmentCancelled','2026-11-19 08:05:36'),('62323350-0545-49be-8b77-9c9b7b6f3dfd','course-service','EnrollmentCancelled','2026-11-19 08:05:56'),('753ae5aa-dc1c-49bb-9a68-06131dd48ba6','course-service','StudentEnrolled','2026-11-19 08:17:39'),('75878e4d-3ec6-4448-bcb1-63276b9976e7','course-service','StudentEnrolled','2026-11-19 07:55:30'),('7e6f9007-80da-49e6-af71-1ab88cfeb64d','course-service','StudentEnrolled','2026-11-19 08:05:55'),('84764429-0b69-4884-89d9-13ddb4d5a0b1','course-service','StudentEnrolled','2026-11-19 08:17:32'),('90ffa91b-8306-453b-97c7-552548f7e39f','course-service','StudentEnrolled','2026-11-19 08:04:41'),('9dbccd30-4887-4b68-9b92-573c9ba03acf','course-service','StudentEnrolled','2026-11-19 08:05:56'),('9e4f96f5-39f0-43e1-92b6-6020171bb455','course-service','StudentEnrolled','2026-11-19 08:17:32'),('b0281785-26e7-41b6-85a6-9057c9899232','course-service','EnrollmentCancelled','2026-11-19 08:05:55'),('b2a3f709-3fdc-4c44-b299-27d5b0b46dde','course-service','StudentEnrolled','2026-11-19 08:05:54'),('b52bc9e2-a31a-4795-8714-ddc4782f5a77','course-service','StudentEnrolled','2026-11-19 08:05:55'),('c1c1f6f0-3816-4946-96a4-75b406186d12','course-service','StudentEnrolled','2026-11-19 08:05:35'),('c38e4d22-866b-41db-ad1f-11f24c6f0671','course-service','StudentEnrolled','2026-11-19 08:18:48'),('cad9f5af-f403-4e7e-a3ba-ba07aacb35b0','course-service','StudentEnrolled','2026-11-19 08:04:41'),('cf1123b7-007c-4f66-8ec1-ea633a5c94e5','course-service','StudentEnrolled','2026-11-19 08:04:41'),('d7d814bd-8b4c-486d-90b6-118b865f0ebd','course-service','StudentEnrolled','2026-11-19 08:05:35'),('dc6028f3-5f71-4017-a67b-2bfcacfd39be','course-service','EnrollmentCancelled','2026-11-19 08:04:41'),('e24916e1-c257-4585-9078-0f9757cac664','course-service','StudentEnrolled','2026-11-19 08:05:35'),('e55792c9-9037-4868-92f7-09db6a1048aa','course-service','StudentEnrolled','2026-11-19 08:04:41'),('f833868c-c9f0-4edb-89fd-a0103dc70ec3','course-service','StudentEnrolled','2026-11-19 07:57:24'),('fa2cda00-f59b-4a66-b110-f85e246f4538','course-service','StudentEnrolled','2026-11-19 08:04:41'),('fad95593-ae7c-4e24-b0d6-c7df2d67cf06','course-service','StudentEnrolled','2026-11-19 08:05:54');
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'StudentManagementCourseDB'
--

--
-- Dumping routines for database 'StudentManagementCourseDB'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-25 17:59:32
