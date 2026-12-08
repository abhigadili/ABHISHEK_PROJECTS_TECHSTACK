-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: StudentDB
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
-- Current Database: `StudentDB`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `StudentDB` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `StudentDB`;

--
-- Table structure for table `Student_Address`
--

DROP TABLE IF EXISTS `Student_Address`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Student_Address` (
  `address_id` bigint NOT NULL AUTO_INCREMENT,
  `student_id` bigint NOT NULL,
  `address_type` enum('Permanent','Current') COLLATE utf8mb4_unicode_ci DEFAULT 'Current',
  `address_line1` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address_line2` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `city` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `state` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `postal_code` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `country` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`address_id`),
  KEY `fk_address_student` (`student_id`),
  CONSTRAINT `fk_address_student` FOREIGN KEY (`student_id`) REFERENCES `Students` (`student_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Student_Address`
--

LOCK TABLES `Student_Address` WRITE;
/*!40000 ALTER TABLE `Student_Address` DISABLE KEYS */;
INSERT INTO `Student_Address` VALUES (1,1,'Permanent','12 MG Road',NULL,'Bengaluru','Karnataka','560001','India'),(2,2,'Permanent','45 Park Street',NULL,'Kolkata','West Bengal','700016','India'),(3,3,'Current','78 Anna Salai',NULL,'Chennai','Tamil Nadu','600002','India'),(4,4,'Permanent','23 Sector 15',NULL,'Gurugram','Haryana','122001','India'),(5,5,'Current','9 FC Road',NULL,'Pune','Maharashtra','411004','India');
/*!40000 ALTER TABLE `Student_Address` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Student_Documents`
--

DROP TABLE IF EXISTS `Student_Documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Student_Documents` (
  `document_id` bigint NOT NULL AUTO_INCREMENT,
  `student_id` bigint NOT NULL,
  `document_type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `document_number` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `uploaded_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`document_id`),
  KEY `fk_document_student` (`student_id`),
  CONSTRAINT `fk_document_student` FOREIGN KEY (`student_id`) REFERENCES `Students` (`student_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Student_Documents`
--

LOCK TABLES `Student_Documents` WRITE;
/*!40000 ALTER TABLE `Student_Documents` DISABLE KEYS */;
INSERT INTO `Student_Documents` VALUES (1,1,'Aadhar','1234-5678-9012','/docs/1/aadhar.pdf','2026-07-02 11:51:04'),(2,2,'Passport','P1234567','/docs/2/passport.pdf','2026-07-02 11:51:04'),(3,3,'Aadhar','2345-6789-0123','/docs/3/aadhar.pdf','2026-07-02 11:51:04'),(4,4,'MarkSheet','MS-2024-004','/docs/4/marksheet.pdf','2026-07-02 11:51:04'),(5,5,'Aadhar','3456-7890-1234','/docs/5/aadhar.pdf','2026-07-02 11:51:04');
/*!40000 ALTER TABLE `Student_Documents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Student_Login`
--

DROP TABLE IF EXISTS `Student_Login`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Student_Login` (
  `login_id` bigint NOT NULL AUTO_INCREMENT,
  `student_id` bigint NOT NULL,
  `username` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `last_login` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`login_id`),
  UNIQUE KEY `student_id` (`student_id`),
  UNIQUE KEY `username` (`username`),
  CONSTRAINT `fk_login_student` FOREIGN KEY (`student_id`) REFERENCES `Students` (`student_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Student_Login`
--

LOCK TABLES `Student_Login` WRITE;
/*!40000 ALTER TABLE `Student_Login` DISABLE KEYS */;
INSERT INTO `Student_Login` VALUES (1,1,'aarav.sharma','hash_9f2b1c0a',1,NULL,'2026-07-02 11:51:04'),(2,2,'diya.patel','hash_7e4d3f2b',1,NULL,'2026-07-02 11:51:04'),(3,3,'kabir.singh','hash_5c1a9b8e',1,NULL,'2026-07-02 11:51:04'),(4,4,'ananya.rao','hash_3d8e7f6c',1,NULL,'2026-07-02 11:51:04'),(5,5,'vihaan.iyer','hash_1a2b3c4d',0,NULL,'2026-07-02 11:51:04');
/*!40000 ALTER TABLE `Student_Login` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Students`
--

DROP TABLE IF EXISTS `Students`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Students` (
  `student_id` bigint NOT NULL AUTO_INCREMENT,
  `first_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `date_of_birth` date DEFAULT NULL,
  `gender` enum('Male','Female','Other') COLLATE utf8mb4_unicode_ci DEFAULT 'Other',
  `enrollment_date` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`student_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Students`
--

LOCK TABLES `Students` WRITE;
/*!40000 ALTER TABLE `Students` DISABLE KEYS */;
INSERT INTO `Students` VALUES (1,'Aarav','Sharma','aarav.sharma@example.com','9876500001','2002-05-14','Male','2024-06-01','2026-07-02 11:51:04','2026-07-02 11:51:04'),(2,'Diya','Patel','diya.patel@example.com','9876500002','2003-01-22','Female','2024-06-01','2026-07-02 11:51:04','2026-07-02 11:51:04'),(3,'Kabir','Singh','kabir.singh@example.com','9876500003','2001-11-09','Male','2024-06-15','2026-07-02 11:51:04','2026-07-02 11:51:04'),(4,'Ananya','Rao','ananya.rao@example.com','9876500004','2002-08-30','Female','2024-07-01','2026-07-02 11:51:04','2026-07-02 11:51:04'),(5,'Vihaan','Iyer','vihaan.iyer@example.com','9876500005','2003-03-17','Male','2024-07-01','2026-07-02 11:51:04','2026-07-02 11:51:04');
/*!40000 ALTER TABLE `Students` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `__EFMigrationsHistory`
--

DROP TABLE IF EXISTS `__EFMigrationsHistory`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `__EFMigrationsHistory` (
  `MigrationId` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ProductVersion` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  PRIMARY KEY (`MigrationId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `__EFMigrationsHistory`
--

LOCK TABLES `__EFMigrationsHistory` WRITE;
/*!40000 ALTER TABLE `__EFMigrationsHistory` DISABLE KEYS */;
INSERT INTO `__EFMigrationsHistory` VALUES ('20261110130842_InitialCreate','8.0.10');
/*!40000 ALTER TABLE `__EFMigrationsHistory` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dn_refresh_tokens`
--

DROP TABLE IF EXISTS `dn_refresh_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dn_refresh_tokens` (
  `RefreshTokenId` bigint NOT NULL AUTO_INCREMENT,
  `UserId` bigint NOT NULL,
  `TokenHash` char(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ExpiresAt` datetime(6) NOT NULL,
  `Revoked` tinyint(1) NOT NULL,
  `CreatedAt` datetime(6) NOT NULL,
  PRIMARY KEY (`RefreshTokenId`),
  UNIQUE KEY `uk_dn_refresh_token_hash` (`TokenHash`),
  KEY `idx_dn_refresh_user` (`UserId`),
  CONSTRAINT `FK_dn_refresh_tokens_dn_users_UserId` FOREIGN KEY (`UserId`) REFERENCES `dn_users` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=32 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dn_refresh_tokens`
--

LOCK TABLES `dn_refresh_tokens` WRITE;
/*!40000 ALTER TABLE `dn_refresh_tokens` DISABLE KEYS */;
INSERT INTO `dn_refresh_tokens` VALUES (1,1,'f1e8c89c443639715d0c42807b138896a0941af8938019d78f7d88e1f2ede476','2026-11-17 13:10:14.951130',0,'2026-11-10 13:10:14.967128'),(2,1,'e203673e32d1872ee9cc61d8ddb209dafbf12e8ca84952c3d22bc02d9789f732','2026-11-17 13:10:15.657311',1,'2026-11-10 13:10:15.657799'),(3,1,'8ea98183b95d02906cd65bc2dc731c652b44583aa513de38af5a6b2e9888ebf5','2026-11-17 13:10:15.698165',0,'2026-11-10 13:10:15.698263'),(4,1,'80a955be6891abba504fe5b3e7a0a7fee17e177ded8d999372c819b04714a2e2','2026-11-17 13:10:35.083864',0,'2026-11-10 13:10:35.113960'),(5,2,'96da1eae8264d276737d4e5e154f9bfe6b46e8a1554a977d5d8cc7e66a963231','2026-11-17 13:10:36.115884',0,'2026-11-10 13:10:36.116618'),(6,1,'83fc392ed288840b61563c64dbba203ddd477945805bf8432426c125bce1565f','2026-11-17 13:10:36.313901',1,'2026-11-10 13:10:36.314175'),(7,1,'7b743af00d3aba44a472e7a5db1c491acbf361c7d29687476613114ff669aa5e','2026-11-17 13:10:36.377121',0,'2026-11-10 13:10:36.377284'),(8,1,'b53c531f24a878c6566f829a011c272c088c8c6e19f4535fb897ab6dea75a47d','2026-11-17 13:13:59.338598',0,'2026-11-10 13:13:59.338724'),(9,2,'5d366f5e05bede14095ae1602986772808da8ecdcab954b10e6152548fbb9b13','2026-11-17 13:14:00.349857',0,'2026-11-10 13:14:00.350003'),(10,1,'a453dd14de75baa194f9b79077f472e7d67d78480155d98a5f698a08d406ffbd','2026-11-17 13:14:22.645966',0,'2026-11-10 13:14:22.646134'),(11,1,'26ce2417db125576b2c953ce31fd8b4f4ef03483d9b8e23c9e21c7e38e532c58','2026-11-17 13:15:56.487538',0,'2026-11-10 13:15:56.487636'),(12,1,'20d72f73871f62ae88918349597a9f71bdb1e4d239b11e7432ddf2da9f3516f4','2026-11-17 13:31:57.565035',0,'2026-11-10 13:31:57.565637'),(13,1,'a432b955fc7dfbb04349f1fe69eb4df7ebfe3cb71c59fb8c5baaa74ef23512c8','2026-11-17 13:33:15.768895',0,'2026-11-10 13:33:15.769659'),(14,1,'10b05a9fb051a42c57bd9e167cfd48403ecbfa7362b5c9217ef28156b32cc21c','2026-11-17 13:35:57.999007',1,'2026-11-10 13:35:58.080517'),(15,1,'6fbb9be8354932265c531a77098a2e41f4a7c55b7e92fbbb876a7598b5d91b8c','2026-11-17 13:35:58.693734',0,'2026-11-10 13:35:58.695683'),(16,3,'151bc0c758a1c1a7df08f1699a9c1a602b8b5e34f38be44740ff8e965efcebe1','2026-11-17 13:36:05.641589',0,'2026-11-10 13:36:05.642152'),(17,1,'4bb0156408a93241519e02414d3f10362d7592a9d284d8d2b24498aa584094a4','2026-11-17 13:37:05.700056',1,'2026-11-10 13:37:05.700446'),(18,1,'f933da89d2b91b51dcad542f23639f2d6d70a4f13d911dcc1791d25f539bd77a','2026-11-17 13:37:05.836669',0,'2026-11-10 13:37:05.836956'),(19,5,'2182930a1b2ffef5c6243b44141cf7fb2fcd50716480fc15e84435ec99b713f0','2026-11-17 13:37:08.072422',0,'2026-11-10 13:37:08.072854'),(20,1,'96e08f50b9a9781add29163057956a55515adef548c21d6c0d25bf5ef1e87550','2026-11-17 13:37:34.402999',0,'2026-11-10 13:37:34.403240'),(21,1,'8a997b0c1ef43f8660293fec102520dc66deda74463da3c5e85116f96b73a01a','2026-11-17 13:43:43.232604',0,'2026-11-10 13:43:43.232723'),(22,1,'9569d48b19b116b66d5fb14b6f779f85f86303a898f5c1ca90e1fe61ac3b57f8','2026-11-17 14:03:48.082894',1,'2026-11-10 14:03:48.203413'),(23,1,'c0baf42c67c35d5c0aa5e814dc6e68f02b23f03611f53437cd9f367c11681a27','2026-11-17 14:03:48.819446',0,'2026-11-10 14:03:48.822992'),(24,8,'6cda9db78d9ed798180914b53280c1050705edc2c1191e9e44786faf8182ff3a','2026-11-17 14:03:56.565990',0,'2026-11-10 14:03:56.566719'),(25,1,'c30d53988433d5748e92f6f1890b8fdee96e48dbc1d1a39af074b5d53d85415e','2026-11-17 14:04:45.149208',1,'2026-11-10 14:04:45.149577'),(26,1,'925d5a3fbff4683ea14c766ce3082621644b14fb3a34c9d589897963a3f6449d','2026-11-17 14:04:45.172830',0,'2026-11-10 14:04:45.173069'),(27,10,'d01a970403f0e26439f1a8bca2abd0034d246da5a30ca0dbc36b3de658121287','2026-11-17 14:04:46.600207',0,'2026-11-10 14:04:46.600461'),(28,1,'d1dc10ae55cbf01c64a728d2af4b5dfd4ac511d70cf9eb048dfcbc13e270bbcf','2026-11-17 14:13:18.375825',1,'2026-11-10 14:13:18.460046'),(29,1,'9a5703d4a90e9b3d56f997a4e93df9dab5235d7931e0482894aada2a72f20611','2026-11-17 14:13:18.985035',0,'2026-11-10 14:13:19.006848'),(30,12,'0789701c3030da1ea558bec4e37afb85a911858b0e1a459599cdec4cd9d8184f','2026-11-17 14:13:25.568901',0,'2026-11-10 14:13:25.569459'),(31,1,'9eaccbb8b5297fddb4649ca19554d4b6d1b2df4708df0524800d61f561ae3598','2026-11-17 14:13:40.741109',0,'2026-11-10 14:13:40.741603');
/*!40000 ALTER TABLE `dn_refresh_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dn_role_claims`
--

DROP TABLE IF EXISTS `dn_role_claims`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dn_role_claims` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `RoleId` bigint NOT NULL,
  `ClaimType` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `ClaimValue` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  PRIMARY KEY (`Id`),
  KEY `IX_dn_role_claims_RoleId` (`RoleId`),
  CONSTRAINT `FK_dn_role_claims_dn_roles_RoleId` FOREIGN KEY (`RoleId`) REFERENCES `dn_roles` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dn_role_claims`
--

LOCK TABLES `dn_role_claims` WRITE;
/*!40000 ALTER TABLE `dn_role_claims` DISABLE KEYS */;
/*!40000 ALTER TABLE `dn_role_claims` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dn_roles`
--

DROP TABLE IF EXISTS `dn_roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dn_roles` (
  `Id` bigint NOT NULL AUTO_INCREMENT,
  `Name` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `NormalizedName` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `ConcurrencyStamp` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `RoleNameIndex` (`NormalizedName`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dn_roles`
--

LOCK TABLES `dn_roles` WRITE;
/*!40000 ALTER TABLE `dn_roles` DISABLE KEYS */;
INSERT INTO `dn_roles` VALUES (1,'Admin','ADMIN',NULL),(2,'Staff','STAFF',NULL),(3,'Student','STUDENT',NULL);
/*!40000 ALTER TABLE `dn_roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dn_students`
--

DROP TABLE IF EXISTS `dn_students`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dn_students` (
  `StudentId` bigint NOT NULL AUTO_INCREMENT,
  `FirstName` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `LastName` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `PhoneNumber` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `DateOfBirth` date DEFAULT NULL,
  `Gender` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `Address` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `EnrollmentDate` date NOT NULL,
  `Status` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `CreatedAt` datetime(6) NOT NULL,
  `UpdatedAt` datetime(6) NOT NULL,
  PRIMARY KEY (`StudentId`),
  UNIQUE KEY `uk_dn_students_email` (`Email`),
  KEY `idx_dn_students_name` (`LastName`,`FirstName`),
  KEY `idx_dn_students_status` (`Status`)
) ENGINE=InnoDB AUTO_INCREMENT=113 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dn_students`
--

LOCK TABLES `dn_students` WRITE;
/*!40000 ALTER TABLE `dn_students` DISABLE KEYS */;
INSERT INTO `dn_students` VALUES (1,'Asha','Rao','asha.rao@example.com','+91 9876543210',NULL,'Female',NULL,'2026-11-10','Active','2026-11-10 13:10:15.147757','2026-11-10 13:10:15.147757'),(2,'Self','Serve','stu2@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:10:35.766740','2026-11-10 13:10:35.766740'),(3,'Stu','N1','s1.268749@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:36:03.112548','2026-11-10 13:36:03.112548'),(4,'Stu','N2','s2.268749@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:36:03.253261','2026-11-10 13:36:03.253261'),(5,'Stu','N3','s3.268749@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Inactive','2026-11-10 13:36:03.277644','2026-11-10 13:36:13.299715'),(6,'Stu','N4','s4.268749@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:36:03.302562','2026-11-10 13:36:03.302562'),(7,'Self','Serve','stu268749@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:36:03.418395','2026-11-10 13:36:03.418395'),(8,'Stu','N100','s100.268749@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:36:18.591469','2026-11-10 13:36:18.591469'),(9,'Stu','N101','s101.268749@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:36:18.621563','2026-11-10 13:36:18.621563'),(10,'Stu','N102','s102.268749@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:36:18.656302','2026-11-10 13:36:18.656302'),(11,'Stu','N103','s103.268749@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:36:18.687211','2026-11-10 13:36:18.687211'),(12,'Stu','N104','s104.268749@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:36:18.727700','2026-11-10 13:36:18.727700'),(13,'Stu','N105','s105.268749@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:36:18.770844','2026-11-10 13:36:18.770844'),(14,'Stu','N106','s106.268749@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:36:18.818299','2026-11-10 13:36:18.818299'),(15,'Stu','N107','s107.268749@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:36:18.868856','2026-11-10 13:36:18.868856'),(16,'Stu','N108','s108.268749@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:36:18.924950','2026-11-10 13:36:18.924950'),(17,'Stu','N109','s109.268749@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:36:18.977929','2026-11-10 13:36:18.977929'),(18,'Stu','N110','s110.268749@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:36:19.038245','2026-11-10 13:36:19.038245'),(19,'Stu','N111','s111.268749@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:36:19.089080','2026-11-10 13:36:19.089080'),(20,'Stu','N112','s112.268749@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:36:19.153580','2026-11-10 13:36:19.153580'),(21,'Stu','N113','s113.268749@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:36:19.231226','2026-11-10 13:36:19.231226'),(22,'Stu','N114','s114.268749@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:36:19.307001','2026-11-10 13:36:19.307001'),(23,'Stu','N1','s1.7df879@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:37:06.574845','2026-11-10 13:37:06.574845'),(24,'Stu','N2','s2.7df879@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:37:06.595285','2026-11-10 13:37:06.595285'),(25,'Stu','N3','s3.7df879@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Inactive','2026-11-10 13:37:06.616059','2026-11-10 13:37:08.911310'),(26,'Stu','N4','s4.7df879@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:37:06.636603','2026-11-10 13:37:06.636603'),(27,'Self','Serve','stu7df879@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:37:06.669226','2026-11-10 13:37:06.669226'),(28,'Stu','N100','s100.7df879@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:37:12.334584','2026-11-10 13:37:12.334584'),(29,'Stu','N101','s101.7df879@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:37:12.363544','2026-11-10 13:37:12.363544'),(30,'Stu','N102','s102.7df879@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:37:12.395781','2026-11-10 13:37:12.395781'),(31,'Stu','N103','s103.7df879@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:37:12.427702','2026-11-10 13:37:12.427702'),(32,'Stu','N104','s104.7df879@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:37:12.457775','2026-11-10 13:37:12.457775'),(33,'Stu','N105','s105.7df879@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:37:12.497521','2026-11-10 13:37:12.497521'),(34,'Stu','N106','s106.7df879@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:37:12.539902','2026-11-10 13:37:12.539902'),(35,'Stu','N107','s107.7df879@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:37:12.577190','2026-11-10 13:37:12.577190'),(36,'Stu','N108','s108.7df879@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:37:12.604307','2026-11-10 13:37:12.604307'),(37,'Stu','N109','s109.7df879@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:37:12.633622','2026-11-10 13:37:12.633622'),(38,'Stu','N110','s110.7df879@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:37:12.660479','2026-11-10 13:37:12.660479'),(39,'Stu','N111','s111.7df879@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:37:12.699116','2026-11-10 13:37:12.699116'),(40,'Stu','N112','s112.7df879@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:37:12.735272','2026-11-10 13:37:12.735272'),(41,'Stu','N113','s113.7df879@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:37:12.792479','2026-11-10 13:37:12.792479'),(42,'Stu','N114','s114.7df879@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:37:12.828892','2026-11-10 13:37:12.828892'),(43,'F','S1','fs1.063033@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:37:34.476420','2026-11-10 13:37:34.476420'),(44,'F','S2','fs2.063033@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:37:34.493474','2026-11-10 13:37:34.493474'),(45,'F','S3','fs3.063033@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:37:34.511031','2026-11-10 13:37:34.511031'),(46,'F','S1','fs1.05e659@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:43:43.885029','2026-11-10 13:43:43.885029'),(47,'F','S2','fs2.05e659@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:43:43.895470','2026-11-10 13:43:43.895470'),(48,'F','S3','fs3.05e659@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 13:43:43.905151','2026-11-10 13:43:43.905151'),(50,'Stu','N1','s1.83c167@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:03:53.499299','2026-11-10 14:03:53.499299'),(51,'Stu','N2','s2.83c167@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:03:53.703106','2026-11-10 14:03:53.703106'),(52,'Stu','N3','s3.83c167@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Inactive','2026-11-10 14:03:53.746577','2026-11-10 14:04:02.575285'),(53,'Stu','N4','s4.83c167@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:03:53.780609','2026-11-10 14:03:53.780609'),(54,'Self','Serve','stu83c167@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:03:53.970170','2026-11-10 14:03:53.970170'),(55,'Stu','N100','s100.83c167@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:06.459426','2026-11-10 14:04:06.459426'),(56,'Stu','N101','s101.83c167@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:06.484014','2026-11-10 14:04:06.484014'),(57,'Stu','N102','s102.83c167@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:06.506262','2026-11-10 14:04:06.506262'),(58,'Stu','N103','s103.83c167@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:06.532032','2026-11-10 14:04:06.532032'),(59,'Stu','N104','s104.83c167@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:06.555638','2026-11-10 14:04:06.555638'),(60,'Stu','N105','s105.83c167@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:06.586799','2026-11-10 14:04:06.586799'),(61,'Stu','N106','s106.83c167@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:06.623997','2026-11-10 14:04:06.623997'),(62,'Stu','N107','s107.83c167@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:06.675010','2026-11-10 14:04:06.675010'),(63,'Stu','N108','s108.83c167@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:06.713647','2026-11-10 14:04:06.713647'),(64,'Stu','N109','s109.83c167@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:06.743984','2026-11-10 14:04:06.743984'),(65,'Stu','N110','s110.83c167@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:06.780193','2026-11-10 14:04:06.780193'),(66,'Stu','N111','s111.83c167@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:06.821891','2026-11-10 14:04:06.821891'),(67,'Stu','N112','s112.83c167@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:06.902764','2026-11-10 14:04:06.902764'),(68,'Stu','N113','s113.83c167@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:06.936940','2026-11-10 14:04:06.936940'),(69,'Stu','N114','s114.83c167@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:06.968318','2026-11-10 14:04:06.968318'),(70,'Stu','N1','s1.a16230@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:45.557348','2026-11-10 14:04:45.557348'),(71,'Stu','N2','s2.a16230@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:45.573161','2026-11-10 14:04:45.573161'),(72,'Stu','N3','s3.a16230@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Inactive','2026-11-10 14:04:45.588235','2026-11-10 14:04:47.042346'),(73,'Stu','N4','s4.a16230@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:45.604934','2026-11-10 14:04:45.604934'),(74,'Self','Serve','stua16230@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:45.636163','2026-11-10 14:04:45.636163'),(75,'Stu','N100','s100.a16230@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:50.191662','2026-11-10 14:04:50.191662'),(76,'Stu','N101','s101.a16230@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:50.240662','2026-11-10 14:04:50.240662'),(77,'Stu','N102','s102.a16230@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:50.283438','2026-11-10 14:04:50.283438'),(78,'Stu','N103','s103.a16230@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:50.322550','2026-11-10 14:04:50.322550'),(79,'Stu','N104','s104.a16230@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:50.366022','2026-11-10 14:04:50.366022'),(80,'Stu','N105','s105.a16230@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:50.408363','2026-11-10 14:04:50.408363'),(81,'Stu','N106','s106.a16230@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:50.444908','2026-11-10 14:04:50.444908'),(82,'Stu','N107','s107.a16230@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:50.503554','2026-11-10 14:04:50.503554'),(83,'Stu','N108','s108.a16230@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:50.547568','2026-11-10 14:04:50.547568'),(84,'Stu','N109','s109.a16230@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:50.589919','2026-11-10 14:04:50.589919'),(85,'Stu','N110','s110.a16230@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:50.639332','2026-11-10 14:04:50.639332'),(86,'Stu','N111','s111.a16230@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:50.681626','2026-11-10 14:04:50.681626'),(87,'Stu','N112','s112.a16230@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:50.723403','2026-11-10 14:04:50.723403'),(88,'Stu','N113','s113.a16230@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:50.755279','2026-11-10 14:04:50.755279'),(89,'Stu','N114','s114.a16230@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:04:50.798526','2026-11-10 14:04:50.798526'),(90,'Stu','N1','s1.6afb53@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:13:23.766760','2026-11-10 14:13:23.766760'),(91,'Stu','N2','s2.6afb53@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:13:23.922734','2026-11-10 14:13:23.922734'),(92,'Stu','N3','s3.6afb53@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Inactive','2026-11-10 14:13:23.946637','2026-11-10 14:13:31.456345'),(93,'Stu','N4','s4.6afb53@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:13:23.968009','2026-11-10 14:13:23.968009'),(94,'Self','Serve','stu6afb53@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:13:24.078902','2026-11-10 14:13:24.078902'),(95,'Stu','N100','s100.6afb53@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:13:36.205772','2026-11-10 14:13:36.205772'),(96,'Stu','N101','s101.6afb53@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:13:36.266856','2026-11-10 14:13:36.266856'),(97,'Stu','N102','s102.6afb53@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:13:36.324128','2026-11-10 14:13:36.324128'),(98,'Stu','N103','s103.6afb53@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:13:36.416201','2026-11-10 14:13:36.416201'),(99,'Stu','N104','s104.6afb53@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:13:36.529172','2026-11-10 14:13:36.529172'),(100,'Stu','N105','s105.6afb53@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:13:36.569564','2026-11-10 14:13:36.569564'),(101,'Stu','N106','s106.6afb53@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:13:36.621224','2026-11-10 14:13:36.621224'),(102,'Stu','N107','s107.6afb53@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:13:36.659950','2026-11-10 14:13:36.659950'),(103,'Stu','N108','s108.6afb53@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:13:36.705800','2026-11-10 14:13:36.705800'),(104,'Stu','N109','s109.6afb53@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:13:36.735914','2026-11-10 14:13:36.735914'),(105,'Stu','N110','s110.6afb53@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:13:36.785325','2026-11-10 14:13:36.785325'),(106,'Stu','N111','s111.6afb53@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:13:36.825018','2026-11-10 14:13:36.825018'),(107,'Stu','N112','s112.6afb53@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:13:36.863724','2026-11-10 14:13:36.863724'),(108,'Stu','N113','s113.6afb53@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:13:36.905018','2026-11-10 14:13:36.905018'),(109,'Stu','N114','s114.6afb53@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:13:36.946401','2026-11-10 14:13:36.946401'),(110,'F','S1','fs1.b1b11c@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:13:40.866665','2026-11-10 14:13:40.866665'),(111,'F','S2','fs2.b1b11c@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:13:40.917914','2026-11-10 14:13:40.917914'),(112,'F','S3','fs3.b1b11c@example.com',NULL,NULL,NULL,NULL,'2026-11-10','Active','2026-11-10 14:13:40.959547','2026-11-10 14:13:40.959547');
/*!40000 ALTER TABLE `dn_students` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dn_user_claims`
--

DROP TABLE IF EXISTS `dn_user_claims`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dn_user_claims` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `UserId` bigint NOT NULL,
  `ClaimType` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `ClaimValue` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  PRIMARY KEY (`Id`),
  KEY `IX_dn_user_claims_UserId` (`UserId`),
  CONSTRAINT `FK_dn_user_claims_dn_users_UserId` FOREIGN KEY (`UserId`) REFERENCES `dn_users` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dn_user_claims`
--

LOCK TABLES `dn_user_claims` WRITE;
/*!40000 ALTER TABLE `dn_user_claims` DISABLE KEYS */;
/*!40000 ALTER TABLE `dn_user_claims` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dn_user_logins`
--

DROP TABLE IF EXISTS `dn_user_logins`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dn_user_logins` (
  `LoginProvider` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ProviderKey` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ProviderDisplayName` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `UserId` bigint NOT NULL,
  PRIMARY KEY (`LoginProvider`,`ProviderKey`),
  KEY `IX_dn_user_logins_UserId` (`UserId`),
  CONSTRAINT `FK_dn_user_logins_dn_users_UserId` FOREIGN KEY (`UserId`) REFERENCES `dn_users` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dn_user_logins`
--

LOCK TABLES `dn_user_logins` WRITE;
/*!40000 ALTER TABLE `dn_user_logins` DISABLE KEYS */;
/*!40000 ALTER TABLE `dn_user_logins` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dn_user_roles`
--

DROP TABLE IF EXISTS `dn_user_roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dn_user_roles` (
  `UserId` bigint NOT NULL,
  `RoleId` bigint NOT NULL,
  PRIMARY KEY (`UserId`,`RoleId`),
  KEY `IX_dn_user_roles_RoleId` (`RoleId`),
  CONSTRAINT `FK_dn_user_roles_dn_roles_RoleId` FOREIGN KEY (`RoleId`) REFERENCES `dn_roles` (`Id`) ON DELETE CASCADE,
  CONSTRAINT `FK_dn_user_roles_dn_users_UserId` FOREIGN KEY (`UserId`) REFERENCES `dn_users` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dn_user_roles`
--

LOCK TABLES `dn_user_roles` WRITE;
/*!40000 ALTER TABLE `dn_user_roles` DISABLE KEYS */;
INSERT INTO `dn_user_roles` VALUES (1,1),(4,2),(6,2),(9,2),(11,2),(13,2),(2,3),(3,3),(5,3),(8,3),(10,3),(12,3);
/*!40000 ALTER TABLE `dn_user_roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dn_user_tokens`
--

DROP TABLE IF EXISTS `dn_user_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dn_user_tokens` (
  `UserId` bigint NOT NULL,
  `LoginProvider` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Value` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  PRIMARY KEY (`UserId`,`LoginProvider`,`Name`),
  CONSTRAINT `FK_dn_user_tokens_dn_users_UserId` FOREIGN KEY (`UserId`) REFERENCES `dn_users` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dn_user_tokens`
--

LOCK TABLES `dn_user_tokens` WRITE;
/*!40000 ALTER TABLE `dn_user_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `dn_user_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dn_users`
--

DROP TABLE IF EXISTS `dn_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dn_users` (
  `Id` bigint NOT NULL AUTO_INCREMENT,
  `StudentId` bigint DEFAULT NULL,
  `CreatedAt` datetime(6) NOT NULL,
  `UserName` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `NormalizedUserName` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `Email` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `NormalizedEmail` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `EmailConfirmed` tinyint(1) NOT NULL,
  `PasswordHash` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `SecurityStamp` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `ConcurrencyStamp` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `PhoneNumber` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `PhoneNumberConfirmed` tinyint(1) NOT NULL,
  `TwoFactorEnabled` tinyint(1) NOT NULL,
  `LockoutEnd` datetime(6) DEFAULT NULL,
  `LockoutEnabled` tinyint(1) NOT NULL,
  `AccessFailedCount` int NOT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `UserNameIndex` (`NormalizedUserName`),
  KEY `EmailIndex` (`NormalizedEmail`),
  KEY `idx_dn_users_student` (`StudentId`),
  CONSTRAINT `FK_dn_users_dn_students_StudentId` FOREIGN KEY (`StudentId`) REFERENCES `dn_students` (`StudentId`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dn_users`
--

LOCK TABLES `dn_users` WRITE;
/*!40000 ALTER TABLE `dn_users` DISABLE KEYS */;
INSERT INTO `dn_users` VALUES (1,NULL,'2026-11-10 13:09:44.640909','admin','ADMIN','admin@sms.local','ADMIN@SMS.LOCAL',0,'AQAAAAIAAYagAAAAEKvVE0yVuo3K+E4PuSN1wf+jFmd1UsX+tSVgOw9WbWMbmPRhBA6NOTWNO2155uuTmg==','QB3DWGYD4ZQYTU45QXKS3MHCQE75AY5Y','116d6c49-6202-472d-b27e-a747a0575c36',NULL,0,0,'2026-11-10 14:00:22.480061',1,0),(2,2,'2026-11-10 13:10:35.912215','stu2','STU2','stu2@example.com','STU2@EXAMPLE.COM',0,'AQAAAAIAAYagAAAAEF2sG2HNKS+B33g5x68kRQ1slp3iRkDYQVaaTH/K420vgYHntcTQiYZHWsm98mF95Q==','VOPZZDHFPDHGKVJEQ2EPSU2YSIF7FU27','2529c3a4-8dfc-4189-a9eb-8907ed8d046b',NULL,0,0,NULL,1,0),(3,7,'2026-11-10 13:36:04.133976','stu268749','STU268749','stu268749@example.com','STU268749@EXAMPLE.COM',0,'AQAAAAIAAYagAAAAEBVAbkYfuLlDkdR2v678fLHGoDMzcGGS26wGAlNsG3oJo4apGnrfwgMojaAywBotHg==','YDLMKOZBUHUPBV7X3YMWOBBKRL5TDY7T','d7de42d9-cf88-49b5-b9cc-826c4a1e14e3',NULL,0,0,NULL,1,0),(4,NULL,'2026-11-10 13:36:04.911139','staff268749','STAFF268749','staff268749@example.com','STAFF268749@EXAMPLE.COM',0,'AQAAAAIAAYagAAAAEBLz5t5A+rX/xW5Z+81CEML+cUPcUkxPU1aRi+Z72zRdRtADoSli7SjBbEYypPniTw==','OHGQJ6IC27UCZODJIWJTGYPWVM4MEEKZ','325bc5c4-5608-40d2-9336-1d7f4d01f34d',NULL,0,0,NULL,1,0),(5,27,'2026-11-10 13:37:07.049034','stu7df879','STU7DF879','stu7df879@example.com','STU7DF879@EXAMPLE.COM',0,'AQAAAAIAAYagAAAAEKpI6VNYSX2df7PgkkYWCA0FH6E295TFBB1ELeYiNyzMJSuVN+k+l8GGF/A+fmumoQ==','O2MPJB3E5TLSMVHOFUTTOBHBEB6IKF67','73b5f9c9-12e6-4c97-af42-1c46c3674899',NULL,0,0,NULL,1,0),(6,NULL,'2026-11-10 13:37:07.512368','staff7df879','STAFF7DF879','staff7df879@example.com','STAFF7DF879@EXAMPLE.COM',0,'AQAAAAIAAYagAAAAEHkykZUtSSNG+5I38WXf9CivwLjHwkR13sstweK5O0NiRh9NNo+GFSl0pwvNmyU8pg==','BCPPWQCCHLAZQ2XVC7JN3ERXG5U4CM5G','f0905b41-82f2-4294-9830-fc63203dbc9b',NULL,0,0,NULL,1,0),(8,54,'2026-11-10 14:03:54.677680','stu83c167','STU83C167','stu83c167@example.com','STU83C167@EXAMPLE.COM',0,'AQAAAAIAAYagAAAAED0nwNWC4tpLlU+dM2lSGQNeHu3k3GvL/1Yxj9U/72CK5dbwG8bCRRMj3ASMZdYFJw==','6X7ZMCTMGI5GJMQRDXE4ECZBHBGF6MZB','a2a0a44d-c066-4f14-bf72-4ceaf0192cc2',NULL,0,0,NULL,1,0),(9,NULL,'2026-11-10 14:03:55.898438','staff83c167','STAFF83C167','staff83c167@example.com','STAFF83C167@EXAMPLE.COM',0,'AQAAAAIAAYagAAAAEE0JzxTPSyzwNHlI65TPkwSeNeufJEzwokRtP4nTUrASn8VsWlX+rrMM9WDDMB7w8g==','XPX4TEAEZIIF6HN3XG2WDVDKVZ64D4DE','b9c06fa8-411b-4714-bb99-fdda583189bb',NULL,0,0,NULL,1,0),(10,74,'2026-11-10 14:04:45.934671','stua16230','STUA16230','stua16230@example.com','STUA16230@EXAMPLE.COM',0,'AQAAAAIAAYagAAAAELkBwzeZHJvPn0bYXSYNKC/yLYY0D6HimCF41xgUyevq6g60ET0mQL1sLGAgOEMNDw==','ATDC5QBXOY7YCRR3CFZ7OZHLF6H5RE47','93b00c7c-c490-44dc-8dac-3eadff77d7de',NULL,0,0,NULL,1,0),(11,NULL,'2026-11-10 14:04:46.288734','staffa16230','STAFFA16230','staffa16230@example.com','STAFFA16230@EXAMPLE.COM',0,'AQAAAAIAAYagAAAAEIcMK00BhRmWfG6YtSutKiCN/w9FIUcWaqVI437NJSismCAkNJ4muVQ4Ab7f/RvNjw==','XFDC7NXDBJSXOXS23UNOAGOFSBVDC2ZB','00a546d0-946c-40a5-801f-a8d24ce9b816',NULL,0,0,NULL,1,0),(12,94,'2026-11-10 14:13:24.492182','stu6afb53','STU6AFB53','stu6afb53@example.com','STU6AFB53@EXAMPLE.COM',0,'AQAAAAIAAYagAAAAEOWMlbTRya4N6attHTLlOtGXxgk9yfhFKzclhBVR3iSVs6g03BYjeIfphZZdTs2Xwg==','7IAKKIYX24GFHBLQ55E3CRBBBEXQBR4Z','08858db5-6aa5-41f5-8e0f-951103537799',NULL,0,0,NULL,1,0),(13,NULL,'2026-11-10 14:13:25.085662','staff6afb53','STAFF6AFB53','staff6afb53@example.com','STAFF6AFB53@EXAMPLE.COM',0,'AQAAAAIAAYagAAAAEO+BOIW+QkfKrso+65rSZIUHDsjkHayViMkRyJubo8YP7zcLmoWw+YIoG55T4oVy4Q==','IZBBR54EO62XCR247SP6KPEVJQXRO6IG','4c0f22c5-976a-4a62-86b1-ceb15cc3cf81',NULL,0,0,NULL,1,0);
/*!40000 ALTER TABLE `dn_users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `flyway_schema_history`
--

DROP TABLE IF EXISTS `flyway_schema_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `flyway_schema_history` (
  `installed_rank` int NOT NULL,
  `version` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `script` varchar(1000) COLLATE utf8mb4_unicode_ci NOT NULL,
  `checksum` int DEFAULT NULL,
  `installed_by` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `installed_on` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `execution_time` int NOT NULL,
  `success` tinyint(1) NOT NULL,
  PRIMARY KEY (`installed_rank`),
  KEY `flyway_schema_history_s_idx` (`success`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `flyway_schema_history`
--

LOCK TABLES `flyway_schema_history` WRITE;
/*!40000 ALTER TABLE `flyway_schema_history` DISABLE KEYS */;
INSERT INTO `flyway_schema_history` VALUES (1,'0','<< Flyway Baseline >>','BASELINE','<< Flyway Baseline >>',NULL,'abhig','2026-11-10 09:58:15',0,1),(2,'1','create student and auth tables','SQL','V1__create_student_and_auth_tables.sql',-2074439499,'abhig','2026-11-10 09:58:16',414,1),(3,'2','user deleted with student','SQL','V2__user_deleted_with_student.sql',-1113253563,'abhig','2026-11-10 11:02:56',492,1);
/*!40000 ALTER TABLE `flyway_schema_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sms_refresh_tokens`
--

DROP TABLE IF EXISTS `sms_refresh_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sms_refresh_tokens` (
  `token_id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `token_hash` char(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expires_at` datetime(6) NOT NULL,
  `revoked` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`token_id`),
  UNIQUE KEY `uk_sms_refresh_token_hash` (`token_hash`),
  KEY `idx_sms_refresh_user` (`user_id`),
  CONSTRAINT `fk_sms_refresh_user` FOREIGN KEY (`user_id`) REFERENCES `sms_users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sms_refresh_tokens`
--

LOCK TABLES `sms_refresh_tokens` WRITE;
/*!40000 ALTER TABLE `sms_refresh_tokens` DISABLE KEYS */;
INSERT INTO `sms_refresh_tokens` VALUES (6,1,'e8fc6a6e2241e79214a44657e5f48c789c62edbe31d888c52e929184383289b9','2026-11-17 10:19:56.847811',1,'2026-11-10 10:19:56.929460'),(7,1,'52bded30e753a67202eb8d204335e9cb45391e99ea2832455f146d33e8037203','2026-11-17 10:19:57.318685',0,'2026-11-10 10:19:57.320299'),(8,4,'39aaa9a0e368a37317bb5b7fecefd639d3e1729330564e20aaf2b51f26c5fe3d','2026-11-17 10:20:02.812252',0,'2026-11-10 10:20:02.813393'),(9,1,'68f53cd8e67754c56ca4fc0812ac0852d11b00f670e7d3f7828b1667dd8fd1a5','2026-11-17 11:05:26.108701',1,'2026-11-10 11:05:26.166128'),(10,1,'1a9174bb7a6e9428126c1b39db8a7b7b97b928932321cd7796443ab857b80dae','2026-11-17 11:05:26.466506',0,'2026-11-10 11:05:26.467685'),(11,6,'ea2bc88b81f62663cb0d57afbec27f0d9db38b5bc5505515a5a6048453e677fe','2026-11-17 11:05:30.790947',0,'2026-11-10 11:05:30.792101'),(12,1,'595d32b3f8c1730a5289a29101584c16f8985db83f958ef7e74f77089a20d720','2026-11-17 11:06:17.687415',0,'2026-11-10 11:06:17.688006'),(13,1,'b20660047a6bec6467c2153b3d26bf8a5e26fb6a8f675d0847ccac601f14633f','2026-11-17 11:22:03.094922',1,'2026-11-10 11:22:03.131189'),(14,1,'77eefefd59f5118ece4d20af5728a49ade4b5183ecbf0142e8b9bcef56d5f0d7','2026-11-17 11:22:03.338327',0,'2026-11-10 11:22:03.339055'),(15,8,'9301e4d295e59287e6bbad770464c6d077e8dee3c86fe3b09311cfd94756a177','2026-11-17 11:22:06.456501',0,'2026-11-10 11:22:06.457380'),(16,1,'3ef4c09fd1251fec2c4b25d4a7bfecee0d1eae58703a8bd7876ce1c7c467561d','2026-11-17 11:22:32.747096',0,'2026-11-10 11:22:32.747732');
/*!40000 ALTER TABLE `sms_refresh_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sms_students`
--

DROP TABLE IF EXISTS `sms_students`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sms_students` (
  `student_id` bigint NOT NULL AUTO_INCREMENT,
  `first_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone_number` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `date_of_birth` date DEFAULT NULL,
  `gender` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `enrollment_date` date DEFAULT NULL,
  `status` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`student_id`),
  UNIQUE KEY `uk_sms_students_email` (`email`),
  KEY `idx_sms_students_status` (`status`),
  KEY `idx_sms_students_name` (`last_name`,`first_name`)
) ENGINE=InnoDB AUTO_INCREMENT=63 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sms_students`
--

LOCK TABLES `sms_students` WRITE;
/*!40000 ALTER TABLE `sms_students` DISABLE KEYS */;
INSERT INTO `sms_students` VALUES (1,'Stu','N1','s1.e05684@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 10:20:01.025631','2026-11-10 10:20:01.025727'),(2,'Stu','N2','s2.e05684@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 10:20:01.147955','2026-11-10 10:20:01.148053'),(3,'Stu','N3','s3.e05684@example.com',NULL,NULL,NULL,NULL,'2026-11-10','INACTIVE','2026-11-10 10:20:01.236343','2026-11-10 10:20:08.703424'),(4,'Stu','N4','s4.e05684@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 10:20:01.323248','2026-11-10 10:20:01.323336'),(5,'Self','Serve','stue05684@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 10:20:01.479984','2026-11-10 10:20:01.480058'),(6,'Stu','N100','s100.e05684@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 10:20:14.065885','2026-11-10 10:20:14.066003'),(7,'Stu','N101','s101.e05684@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 10:20:14.232290','2026-11-10 10:20:14.232370'),(8,'Stu','N102','s102.e05684@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 10:20:14.324110','2026-11-10 10:20:14.324245'),(9,'Stu','N103','s103.e05684@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 10:20:14.398663','2026-11-10 10:20:14.398759'),(10,'Stu','N104','s104.e05684@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 10:20:14.473954','2026-11-10 10:20:14.474047'),(11,'Stu','N105','s105.e05684@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 10:20:14.548551','2026-11-10 10:20:14.548747'),(12,'Stu','N106','s106.e05684@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 10:20:14.635387','2026-11-10 10:20:14.635498'),(13,'Stu','N107','s107.e05684@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 10:20:14.729392','2026-11-10 10:20:14.729499'),(14,'Stu','N108','s108.e05684@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 10:20:14.813513','2026-11-10 10:20:14.813623'),(15,'Stu','N109','s109.e05684@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 10:20:14.891121','2026-11-10 10:20:14.891215'),(16,'Stu','N110','s110.e05684@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 10:20:14.963050','2026-11-10 10:20:14.963172'),(17,'Stu','N111','s111.e05684@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 10:20:15.107923','2026-11-10 10:20:15.108036'),(18,'Stu','N112','s112.e05684@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 10:20:15.207887','2026-11-10 10:20:15.207999'),(19,'Stu','N113','s113.e05684@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 10:20:15.325532','2026-11-10 10:20:15.325650'),(20,'Stu','N114','s114.e05684@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 10:20:15.417288','2026-11-10 10:20:15.417469'),(21,'Stu','N1','s1.cd1778@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:05:29.085775','2026-11-10 11:05:29.085906'),(22,'Stu','N2','s2.cd1778@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:05:29.214815','2026-11-10 11:05:29.214891'),(23,'Stu','N3','s3.cd1778@example.com',NULL,NULL,NULL,NULL,'2026-11-10','INACTIVE','2026-11-10 11:05:29.301082','2026-11-10 11:05:37.750783'),(24,'Stu','N4','s4.cd1778@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:05:29.402538','2026-11-10 11:05:29.402686'),(25,'Self','Serve','stucd1778@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:05:29.535510','2026-11-10 11:05:29.535650'),(26,'Stu','N100','s100.cd1778@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:05:45.118361','2026-11-10 11:05:45.118473'),(27,'Stu','N101','s101.cd1778@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:05:45.229502','2026-11-10 11:05:45.229623'),(28,'Stu','N102','s102.cd1778@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:05:45.390282','2026-11-10 11:05:45.390411'),(29,'Stu','N103','s103.cd1778@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:05:45.476432','2026-11-10 11:05:45.476574'),(30,'Stu','N104','s104.cd1778@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:05:45.557347','2026-11-10 11:05:45.557452'),(31,'Stu','N105','s105.cd1778@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:05:45.627638','2026-11-10 11:05:45.627733'),(32,'Stu','N106','s106.cd1778@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:05:45.708486','2026-11-10 11:05:45.708561'),(33,'Stu','N107','s107.cd1778@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:05:45.774213','2026-11-10 11:05:45.774299'),(34,'Stu','N108','s108.cd1778@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:05:45.845087','2026-11-10 11:05:45.845280'),(35,'Stu','N109','s109.cd1778@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:05:45.916878','2026-11-10 11:05:45.916969'),(36,'Stu','N110','s110.cd1778@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:05:45.983604','2026-11-10 11:05:45.983699'),(37,'Stu','N111','s111.cd1778@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:05:46.079573','2026-11-10 11:05:46.079678'),(38,'Stu','N112','s112.cd1778@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:05:46.169028','2026-11-10 11:05:46.169133'),(39,'Stu','N113','s113.cd1778@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:05:46.260927','2026-11-10 11:05:46.261003'),(40,'Stu','N114','s114.cd1778@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:05:46.336610','2026-11-10 11:05:46.336702'),(41,'Stu','N1','s1.60232f@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:22:05.132971','2026-11-10 11:22:05.133081'),(42,'Stu','N2','s2.60232f@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:22:05.219793','2026-11-10 11:22:05.219852'),(43,'Stu','N3','s3.60232f@example.com',NULL,NULL,NULL,NULL,'2026-11-10','INACTIVE','2026-11-10 11:22:05.284205','2026-11-10 11:22:12.066806'),(44,'Stu','N4','s4.60232f@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:22:05.351059','2026-11-10 11:22:05.351118'),(45,'Self','Serve','stu60232f@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:22:05.453985','2026-11-10 11:22:05.454059'),(46,'Stu','N100','s100.60232f@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:22:15.642160','2026-11-10 11:22:15.642249'),(47,'Stu','N101','s101.60232f@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:22:15.710263','2026-11-10 11:22:15.710337'),(48,'Stu','N102','s102.60232f@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:22:15.778476','2026-11-10 11:22:15.778628'),(49,'Stu','N103','s103.60232f@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:22:15.851377','2026-11-10 11:22:15.851474'),(50,'Stu','N104','s104.60232f@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:22:15.917344','2026-11-10 11:22:15.917418'),(51,'Stu','N105','s105.60232f@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:22:15.979626','2026-11-10 11:22:15.979780'),(52,'Stu','N106','s106.60232f@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:22:16.035796','2026-11-10 11:22:16.035860'),(53,'Stu','N107','s107.60232f@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:22:16.095475','2026-11-10 11:22:16.095561'),(54,'Stu','N108','s108.60232f@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:22:16.153634','2026-11-10 11:22:16.153833'),(55,'Stu','N109','s109.60232f@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:22:16.211370','2026-11-10 11:22:16.211449'),(56,'Stu','N110','s110.60232f@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:22:16.273150','2026-11-10 11:22:16.273247'),(57,'Stu','N111','s111.60232f@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:22:16.344168','2026-11-10 11:22:16.344251'),(58,'Stu','N112','s112.60232f@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:22:16.472223','2026-11-10 11:22:16.472318'),(59,'Stu','N113','s113.60232f@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:22:16.552050','2026-11-10 11:22:16.552141'),(60,'Stu','N114','s114.60232f@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:22:16.622824','2026-11-10 11:22:16.622895'),(61,'Asha','Rao','asha.9b8f3@example.com','+91 9876543210','2002-05-14','FEMALE',NULL,'2026-11-10','ACTIVE','2026-11-10 11:22:32.844040','2026-11-10 11:22:32.844073'),(62,'Ravi','Kumar','ravi.9b8f3@example.com',NULL,NULL,NULL,NULL,'2026-11-10','ACTIVE','2026-11-10 11:22:32.870400','2026-11-10 11:22:32.870432');
/*!40000 ALTER TABLE `sms_students` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sms_users`
--

DROP TABLE IF EXISTS `sms_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sms_users` (
  `user_id` bigint NOT NULL AUTO_INCREMENT,
  `username` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `student_id` bigint DEFAULT NULL,
  `enabled` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uk_sms_users_username` (`username`),
  UNIQUE KEY `uk_sms_users_email` (`email`),
  KEY `idx_sms_users_student` (`student_id`),
  CONSTRAINT `fk_sms_users_student` FOREIGN KEY (`student_id`) REFERENCES `sms_students` (`student_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sms_users`
--

LOCK TABLES `sms_users` WRITE;
/*!40000 ALTER TABLE `sms_users` DISABLE KEYS */;
INSERT INTO `sms_users` VALUES (1,'admin','admin@sms.local','$2a$10$COGFQVCTU.qbLd5A1/zd1e.KgQKO/QfIuswlFYA0ci8aXLIxa63XG','ADMIN',NULL,1,'2026-11-10 09:58:22.101006'),(4,'stue05684','stue05684@example.com','$2a$10$QaWkoZzuYUI92cfmzFZq9Owfn90MXJEeFo56aA4uR..ikFMRhTBBC','STUDENT',5,1,'2026-11-10 10:20:01.888814'),(5,'staffe05684','staffe05684@example.com','$2a$10$RL43Wng9eLbv6x5jG6aCB.gb86yuHRVM5Yix35exNnBipmwz4jrZ2','STAFF',NULL,1,'2026-11-10 10:20:02.374516'),(6,'stucd1778','stucd1778@example.com','$2a$10$dI6ZjIvFUOZKMUR4Rl4v9eWcTkcsjtEioApOPGojGpPrRbHKDyq12','STUDENT',25,1,'2026-11-10 11:05:29.941570'),(7,'staffcd1778','staffcd1778@example.com','$2a$10$.9NIwrm1cTK4.Rid5RHf3uvFq6MhEhybz5c78hZyLtbaLKIXEhGfy','STAFF',NULL,1,'2026-11-10 11:05:30.424008'),(8,'stu60232f','stu60232f@example.com','$2a$10$HlWkkgrlQZFYlRql1H6DwOPec5moNCLJrrNaKx.rK1hY8Cbvkbdt2','STUDENT',45,1,'2026-11-10 11:22:05.733331'),(9,'staff60232f','staff60232f@example.com','$2a$10$8MD7v9FZKrxmvKwc2Q5ZHOZTg2p6ZL.KpLQdgznBoWyXKz2QLc4D6','STAFF',NULL,1,'2026-11-10 11:22:06.107673');
/*!40000 ALTER TABLE `sms_users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'StudentDB'
--

--
-- Dumping routines for database 'StudentDB'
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
