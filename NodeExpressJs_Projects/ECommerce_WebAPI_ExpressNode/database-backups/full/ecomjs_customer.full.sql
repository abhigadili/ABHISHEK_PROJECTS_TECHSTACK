-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: 127.0.0.1    Database: ecomjs_customer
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
-- Current Database: `ecomjs_customer`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `ecomjs_customer` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `ecomjs_customer`;

--
-- Table structure for table `ecomjs_addresses`
--

DROP TABLE IF EXISTS `ecomjs_addresses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_addresses` (
  `id` char(36) NOT NULL,
  `profile_id` char(36) NOT NULL,
  `label` varchar(40) DEFAULT NULL,
  `full_name` varchar(120) NOT NULL,
  `line1` varchar(200) NOT NULL,
  `line2` varchar(200) DEFAULT NULL,
  `city` varchar(80) NOT NULL,
  `state` varchar(80) NOT NULL,
  `postal_code` varchar(20) NOT NULL,
  `country` varchar(60) NOT NULL DEFAULT 'India',
  `phone` varchar(30) DEFAULT NULL,
  `is_default` tinyint(1) NOT NULL DEFAULT '0',
  `is_deleted` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_addr_profile` (`profile_id`),
  CONSTRAINT `fk_addr_profile` FOREIGN KEY (`profile_id`) REFERENCES `ecomjs_profiles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_addresses`
--

LOCK TABLES `ecomjs_addresses` WRITE;
/*!40000 ALTER TABLE `ecomjs_addresses` DISABLE KEYS */;
INSERT INTO `ecomjs_addresses` VALUES ('4c947f42-6c80-4d6c-9701-1e91907c8c05','889c30e5-68f2-4222-9f0c-8e876670a067','Home','Test Customer','12 MG Road',NULL,'Bengaluru','KA','560001','India','9999999999',1,0,'2026-12-09 19:26:42.507',NULL),('7cae471e-3a6f-4239-8e34-79e11d130823','88fc0564-3bd4-4f60-8793-524e5b5ad92b','Home','Test Customer','12 MG Road',NULL,'Bengaluru','KA','560001','India','9999999999',1,0,'2026-12-09 19:25:41.193',NULL),('b5381472-54a4-4690-8c4a-97098c1bb22d','4b3974af-21ed-4d0d-83a1-de9597f32d37','Home','Test Customer','12 MG Road',NULL,'Bengaluru','KA','560001','India','9999999999',1,0,'2026-12-09 19:49:17.947',NULL),('cf27546b-4c7a-47cb-a785-1118607be67a','949b22eb-2a7e-4e52-bba1-0b0184869d59','Home','Test Customer','12 MG Road',NULL,'Bengaluru','KA','560001','India','9999999999',1,0,'2026-12-09 19:27:36.898',NULL),('f6f51979-67c2-477d-9f83-c8e318882446','f2417dca-7399-4e64-8c7c-0c4bea9a3a2c','Home','Test Customer','12 MG Road',NULL,'Bengaluru','KA','560001','India','9999999999',1,0,'2026-12-09 19:36:55.283',NULL);
/*!40000 ALTER TABLE `ecomjs_addresses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ecomjs_inbox`
--

DROP TABLE IF EXISTS `ecomjs_inbox`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_inbox` (
  `message_id` varchar(64) NOT NULL,
  `consumer` varchar(80) NOT NULL,
  `processed_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`message_id`,`consumer`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_inbox`
--

LOCK TABLES `ecomjs_inbox` WRITE;
/*!40000 ALTER TABLE `ecomjs_inbox` DISABLE KEYS */;
INSERT INTO `ecomjs_inbox` VALUES ('0a4a5406-f51d-4365-85a1-d4e98711197c','customer.user-registered','2026-12-09 19:29:53.722'),('12ee246a-7ae5-4d14-8da0-e8a9cfb51753','customer.user-registered','2026-12-09 19:30:34.019'),('16086f44-4a70-472c-8ae3-8e0c76010557','customer.user-registered','2026-12-09 19:25:39.707'),('222309fe-61b1-493d-88c4-afe2e2078b72','customer.user-registered','2026-12-09 19:17:17.087'),('24cbb075-140d-4620-bc37-de4ab4cf800d','customer.user-registered','2026-12-09 19:27:32.637'),('45267dd2-b032-49b2-ba1c-4ed470266399','customer.user-registered','2026-12-09 19:36:53.555'),('486558c9-1693-4280-be7e-d39a897e17bc','customer.user-registered','2026-12-09 19:17:17.196'),('51157373-d87f-43aa-9347-8685acbd2162','customer.user-registered','2026-12-09 19:25:21.579'),('547c29f8-f245-4e41-aa22-56ca78cfcd0d','customer.user-registered','2026-12-09 19:17:17.254'),('615c8fb3-db7f-4427-b07e-62d7e0fc35e6','customer.user-registered','2026-12-09 19:30:19.358'),('6448fb96-a728-484b-972e-6d7a7fdbff43','customer.user-registered','2026-12-09 19:17:17.180'),('7acfc777-c743-40dc-891a-a62ab1f2813d','customer.user-registered','2026-12-09 19:31:54.752'),('84035be4-f8bc-4527-8891-b64dfbe30d72','customer.user-registered','2026-12-09 19:50:32.513'),('a8b6a360-8b67-414b-ac53-48638073513e','customer.user-registered','2026-12-09 19:29:58.236'),('b172c28e-8423-47ac-905e-c3b56710cfaa','customer.user-registered','2026-12-09 19:50:31.252'),('c1992575-6d57-40d6-9e35-e65c22728b82','customer.user-registered','2026-12-09 19:30:15.248'),('cbbcb0df-0e47-49d0-839d-81468e59b3cf','customer.user-registered','2026-12-09 19:49:17.324'),('d43fed4c-2683-4757-95e2-ced610a3551c','customer.user-registered','2026-12-09 19:31:49.824'),('e3cebba9-94d6-4416-8be5-3f5d3bb501e0','customer.user-registered','2026-12-09 19:17:16.884'),('ea6bd9dc-bc11-4780-a55b-ae98b97db713','customer.user-registered','2026-12-09 19:26:40.785');
/*!40000 ALTER TABLE `ecomjs_inbox` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ecomjs_migrations`
--

DROP TABLE IF EXISTS `ecomjs_migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_migrations` (
  `id` varchar(120) NOT NULL,
  `applied_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_migrations`
--

LOCK TABLES `ecomjs_migrations` WRITE;
/*!40000 ALTER TABLE `ecomjs_migrations` DISABLE KEYS */;
INSERT INTO `ecomjs_migrations` VALUES ('000_outbox_inbox','2026-12-09 19:17:15'),('001_customer_schema','2026-12-09 19:17:15');
/*!40000 ALTER TABLE `ecomjs_migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ecomjs_outbox`
--

DROP TABLE IF EXISTS `ecomjs_outbox`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_outbox` (
  `id` char(36) NOT NULL,
  `route` varchar(10) NOT NULL,
  `destination` varchar(160) NOT NULL,
  `msg_key` varchar(160) DEFAULT NULL,
  `type` varchar(80) NOT NULL,
  `payload` json NOT NULL,
  `correlation_id` varchar(64) DEFAULT NULL,
  `status` varchar(12) NOT NULL DEFAULT 'pending',
  `attempts` int NOT NULL DEFAULT '0',
  `last_error` varchar(500) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `sent_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_outbox_status` (`status`,`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_outbox`
--

LOCK TABLES `ecomjs_outbox` WRITE;
/*!40000 ALTER TABLE `ecomjs_outbox` DISABLE KEYS */;
/*!40000 ALTER TABLE `ecomjs_outbox` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ecomjs_profiles`
--

DROP TABLE IF EXISTS `ecomjs_profiles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_profiles` (
  `id` char(36) NOT NULL,
  `user_id` char(36) NOT NULL,
  `user_name` varchar(60) NOT NULL,
  `email` varchar(190) NOT NULL,
  `first_name` varchar(80) DEFAULT NULL,
  `last_name` varchar(80) DEFAULT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `date_of_birth` date DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ux_prof_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_profiles`
--

LOCK TABLES `ecomjs_profiles` WRITE;
/*!40000 ALTER TABLE `ecomjs_profiles` DISABLE KEYS */;
INSERT INTO `ecomjs_profiles` VALUES ('05e0789b-817f-4403-8023-c3b23df56116','8dee6c77-e32d-4442-a60d-21ed2019644c','bob','bob@ecom.local','Bob','Customer',NULL,NULL,'2026-12-09 19:17:17.256',NULL),('07573c3a-17f5-458a-92c6-22393e4de9f6','659316ca-ab72-44fe-a841-28310cd1a006','cust_e57a95','cust_e57a95@ecom.local','Test','Customer',NULL,NULL,'2026-12-09 19:25:21.580',NULL),('38795bda-989d-4275-a639-94af706c5bde','fb4d3a3c-e1a1-4838-9417-3baa2c34ba89','abhig','abhig@ecom.local','Abhi','G',NULL,NULL,'2026-12-09 19:17:17.092',NULL),('4b3974af-21ed-4d0d-83a1-de9597f32d37','f7c5b7f1-61f4-4ddc-8efb-de55aa35912b','cust_4da6f2','cust_4da6f2@ecom.local','Test','Customer',NULL,NULL,'2026-12-09 19:49:17.325',NULL),('4ccb38f4-cf35-4b21-b6d0-41e3b86c71fd','d238379e-35a6-43d4-8ca7-bb3f672a785f','sec_2ec4ce','sec_2ec4ce@ecom.local','S','U',NULL,NULL,'2026-12-09 19:29:53.724',NULL),('4e7e37f4-8597-4f68-ab89-2084a33e55f3','7eff6d41-c256-4095-8d61-9f850d686367','sec_0ae662','sec_0ae662@ecom.local','S','U',NULL,NULL,'2026-12-09 19:30:34.020',NULL),('5b59dd3a-e5b1-471d-b679-1169dde46215','0fd3c05b-ed09-4f38-888a-c295871dadab','multi_e511aa','multi_e511aa@ecom.local','M','R',NULL,NULL,'2026-12-09 19:50:32.513',NULL),('6a6af1ae-107a-472f-bc9a-b286ba9c3542','1aa739fe-3e7d-45f3-a9aa-0a8248b7a0a1','sec_7f04dd','sec_7f04dd@ecom.local','S','U',NULL,NULL,'2026-12-09 19:30:15.249',NULL),('6c89624a-0220-411d-a9ab-820a11256456','c3b00702-1352-485a-8c24-8a3ecb00d93e','multi_aa6168','multi_aa6168@ecom.local','M','R',NULL,NULL,'2026-12-09 19:31:54.755',NULL),('889c30e5-68f2-4222-9f0c-8e876670a067','f23f2a8f-2931-491a-8309-1936cfadb407','cust_867768','cust_867768@ecom.local','Test','Customer',NULL,NULL,'2026-12-09 19:26:40.785',NULL),('88fc0564-3bd4-4f60-8793-524e5b5ad92b','1520deca-66c1-4043-8c64-7521a95e7e9f','cust_f1d018','cust_f1d018@ecom.local','Test','Customer',NULL,NULL,'2026-12-09 19:25:39.708',NULL),('949b22eb-2a7e-4e52-bba1-0b0184869d59','e238990e-8906-4e71-83ed-714280e0d180','cust_d4d645','cust_d4d645@ecom.local','Test','Customer',NULL,NULL,'2026-12-09 19:27:32.639',NULL),('a4935611-096d-4623-9201-813357b5b9ee','7f6b9b73-0efd-4c0c-8487-e09199744113','sec_aa6168','sec_aa6168@ecom.local','S','U',NULL,NULL,'2026-12-09 19:31:49.826',NULL),('b07d9ee0-62fa-4888-bfac-12a969c2ed11','3943a461-e961-4448-9f5b-02579117f309','alice','alice@ecom.local','Alice','Customer',NULL,NULL,'2026-12-09 19:17:17.201',NULL),('b54c5bee-51fc-47dd-969d-e5ef1fee0351','b696283c-429e-4a88-864e-ccb69c742644','sec_e511aa','sec_e511aa@ecom.local','S','U',NULL,NULL,'2026-12-09 19:50:31.252',NULL),('d4bfee91-1ba4-4aaf-b27f-59c15edaeecc','d422f3e3-4413-4bdd-8d9e-24e08da73a73','admin','admin@ecom.local','System','Admin',NULL,NULL,'2026-12-09 19:17:17.183',NULL),('d547dcda-080b-4620-ba5c-58beb526741e','7c918ac0-1d09-4726-8ab1-5fa2e4cd86d4','manager1','manager1@ecom.local','Mona','Manager',NULL,NULL,'2026-12-09 19:17:16.888',NULL),('d90350c7-2156-4864-bd62-d214950e1d5c','b01c601b-d7fe-46e5-99dd-3c1bbfdc4d0d','multi_7f04dd','multi_7f04dd@ecom.local','M','R',NULL,NULL,'2026-12-09 19:30:19.359',NULL),('e4176a87-df3d-4b47-8e61-17687c739576','5063a2ad-b057-4fb3-be9a-ad08b884b8bd','multi_2ec4ce','multi_2ec4ce@ecom.local','M','R',NULL,NULL,'2026-12-09 19:29:58.237',NULL),('f2417dca-7399-4e64-8c7c-0c4bea9a3a2c','7178da11-7bc1-457c-91d0-424239900202','cust_498321','cust_498321@ecom.local','Test','Customer',NULL,NULL,'2026-12-09 19:36:53.556',NULL);
/*!40000 ALTER TABLE `ecomjs_profiles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ecomjs_wishlist`
--

DROP TABLE IF EXISTS `ecomjs_wishlist`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_wishlist` (
  `profile_id` char(36) NOT NULL,
  `product_id` char(36) NOT NULL,
  `product_name` varchar(200) NOT NULL,
  `price_at_add` decimal(12,2) NOT NULL,
  `added_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`profile_id`,`product_id`),
  CONSTRAINT `fk_wl_profile` FOREIGN KEY (`profile_id`) REFERENCES `ecomjs_profiles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_wishlist`
--

LOCK TABLES `ecomjs_wishlist` WRITE;
/*!40000 ALTER TABLE `ecomjs_wishlist` DISABLE KEYS */;
/*!40000 ALTER TABLE `ecomjs_wishlist` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'ecomjs_customer'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-09 19:50:37
