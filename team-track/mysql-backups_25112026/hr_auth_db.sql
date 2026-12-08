-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: hr_auth_db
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
-- Current Database: `hr_auth_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `hr_auth_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `hr_auth_db`;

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
INSERT INTO `audit_history` VALUES ('0609b8b6-5961-49ab-9dbc-91022baf8b1b','USER_REGISTERED','8c242980-03eb-4e94-903f-343962402c72','2026-11-25 09:28:44.795587','c494a13c-cb1a-4179-84a2-b29a7c023107','UserAccount','{\"roles\":[\"PAYROLL_ADMIN\"],\"username\":\"payroll1\"}',NULL,'superadmin'),('07820554-228c-45a7-be7b-5aa57b063cc0','ROLES_CHANGED','bbd37124-7811-4475-b726-afa205f25680','2026-11-25 09:06:50.897195','93817704-c46b-4ff9-a8b3-1a8733a7980d','UserAccount','[\"EMPLOYEE\",\"MANAGER\"]','[\"EMPLOYEE\"]','superadmin'),('165ff935-4508-4979-a17e-ccd6ab01aaef','LOGIN','7f6dde89-207a-48e9-a33a-3d984598b323','2026-11-25 09:43:29.177825','91229267-409a-4ce6-a78d-c3b7dea04a47','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('234b00c2-998a-47d0-b511-01d3af7951a9','PASSWORD_RESET_BY_ADMIN','f43f7109-1a43-4785-ae22-446a9edae06e','2026-11-25 09:06:50.218735','93817704-c46b-4ff9-a8b3-1a8733a7980d','UserAccount',NULL,NULL,'superadmin'),('23c08701-7acf-4637-80e5-0e0263446e17','LOGIN','e73d0521-a825-45fc-959c-dfb513b9ec86','2026-11-25 09:06:51.371186','93817704-c46b-4ff9-a8b3-1a8733a7980d','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('4a899efb-6410-46f5-a3ce-d24a4a07c77c','PASSWORD_CHANGED','5dc8d6d2-3aa1-46ea-8b09-56aa991e8f4e','2026-11-25 09:06:53.961281','ca11a6d2-7b14-4fa7-b325-4c9f2bd0b6b6','UserAccount',NULL,NULL,'bf7f7bd2-148a-4f61-8448-b5f39d99d9f9'),('54f2ac7b-b06b-4f07-bb69-b968faa0bfdf','ROLES_CHANGED','fcfb7b43-3c54-48da-aa9a-8aba96fbbdd6','2026-11-25 09:12:47.127535','93817704-c46b-4ff9-a8b3-1a8733a7980d','UserAccount','[\"EMPLOYEE\",\"MANAGER\",\"PROJECT_MANAGER\"]','[\"EMPLOYEE\",\"MANAGER\"]','superadmin'),('55a6683f-1eda-4d8c-9418-09be73b4a30b','LOGIN','341a7e02-d388-4769-9f94-bc74a524adb2','2026-11-25 09:28:49.396921','91229267-409a-4ce6-a78d-c3b7dea04a47','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('59cfafc6-02d5-40a6-a0e6-dec1bd69886f','USER_REGISTERED','11500946-9c45-40a5-9fc3-971448c9e543','2026-11-25 09:28:45.896814','96b7ae82-5b28-4664-8cda-2cd96c275d1b','UserAccount','{\"roles\":[\"FINANCE_ADMIN\"],\"username\":\"finance1\"}',NULL,'superadmin'),('619a4ebd-8ed5-44d6-bed4-887af450c4ae','LOGIN','99bd26a2-9ca1-4771-9be2-538d4bfe35cb','2026-11-25 10:12:24.057861','0964cf45-cb9f-42db-96a6-7a8692df378f','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('63336d31-fefc-4531-897b-7aac8466bb8b','LOGIN','c9754db8-ac95-41f7-b86a-59fae70d8ed7','2026-11-25 09:06:52.927939','ca11a6d2-7b14-4fa7-b325-4c9f2bd0b6b6','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('66813e88-4a31-4854-be9a-9ba6b66e002e','LOGIN','1d64c34e-f258-4d7f-ae6f-be22825338c6','2026-11-25 08:36:28.202527','0964cf45-cb9f-42db-96a6-7a8692df378f','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('67e1e75e-c0f3-43b5-97f0-d71a78e351ff','LOGIN','73373e0e-9caf-4288-9828-4f174cc157e6','2026-11-25 09:58:59.972292','0964cf45-cb9f-42db-96a6-7a8692df378f','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('684a1036-a406-4170-b38c-3aa2ba281d3b','LOGIN','6b246e02-5214-484e-ac98-457fd172ce10','2026-11-25 09:43:28.433433','0964cf45-cb9f-42db-96a6-7a8692df378f','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('6ca21113-1187-4f10-bef5-c7bfcdf2e6bd','LOGIN','7feb1461-4077-4884-b9f8-f221a2ba0fc1','2026-11-25 09:58:58.904513','93817704-c46b-4ff9-a8b3-1a8733a7980d','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('6df914ae-8097-4cb3-98b6-cb3e98d6070d','LOGIN','509292dc-90de-4afc-8f2a-0586300518cc','2026-11-25 10:34:46.450383','0964cf45-cb9f-42db-96a6-7a8692df378f','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('8a400b09-5260-433e-9621-c22eda928303','LOGIN','c0a2067e-c8ee-45cc-ab0d-a44d32945f15','2026-11-25 09:06:54.597854','ca11a6d2-7b14-4fa7-b325-4c9f2bd0b6b6','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('8cb5d01a-8119-412b-b122-33154d0b7e31','LOGIN','029a8845-6b9e-4b5f-af40-4ce5c8915a11','2026-11-25 09:59:01.098908','91229267-409a-4ce6-a78d-c3b7dea04a47','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('8d31a419-1b2a-4343-9b41-540c90faf6e6','LOGIN','f8375b79-f1e8-4f7b-9563-1a22df122588','2026-11-25 09:43:28.909184','93817704-c46b-4ff9-a8b3-1a8733a7980d','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('93548850-bbb0-455a-97f1-a8cea29879e0','USER_PROVISIONED','e0e49462-40e0-4606-a16b-cb9e577cd86d','2026-11-25 08:53:38.928530','93817704-c46b-4ff9-a8b3-1a8733a7980d','UserAccount','{\"employeeId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"username\":\"emp00001\"}',NULL,'system'),('98d122f5-80a2-41a4-b85c-3ec49ec96d72','LOGIN','01ee507d-d01a-43d2-972f-bf19697b05c5','2026-11-25 09:43:28.671836','ca11a6d2-7b14-4fa7-b325-4c9f2bd0b6b6','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('b0a5089a-836d-4e8d-b58f-d7a27254a527','LOGIN','fa106bbb-abff-4ada-8457-8a5a82996019','2026-11-25 08:52:07.502701','0964cf45-cb9f-42db-96a6-7a8692df378f','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('b5db5e35-7c71-4d0b-ab5c-cab4c444a07e','LOGIN','bb8724d4-6e7c-425d-8f79-d221cfb1a930','2026-11-25 09:06:54.286660','93817704-c46b-4ff9-a8b3-1a8733a7980d','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('b8b2d3c7-8d61-48ec-98ad-ba1709d44579','LOGIN','51406642-593c-4039-8089-25aa9009781a','2026-11-25 09:28:48.591830','96b7ae82-5b28-4664-8cda-2cd96c275d1b','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('b917bd1e-f304-4d59-83e4-6573c75f27b9','LOGIN','29c33284-4b70-44ac-9c6c-077169fd6238','2026-11-25 09:59:02.418912','c494a13c-cb1a-4179-84a2-b29a7c023107','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('bbfde482-a18e-4f76-9088-36273d8b1847','LOGIN','75e825dd-b17e-4aad-aa35-04609b3e21ea','2026-11-25 09:09:15.742375','ca11a6d2-7b14-4fa7-b325-4c9f2bd0b6b6','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('c0cb1779-c8ff-4740-837d-7783cd6b9802','LOGIN','25eb8324-a26a-466f-885a-5714d7a395ad','2026-11-25 09:16:49.857275','93817704-c46b-4ff9-a8b3-1a8733a7980d','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('c0dbedbc-5dc3-47e6-905f-aab1576feb36','USER_DEACTIVATED','05d2cd51-5c1e-4e86-a4b4-6865ee775838','2026-11-25 09:49:49.968160','ca11a6d2-7b14-4fa7-b325-4c9f2bd0b6b6','UserAccount','{\"reason\":\"EXITED\",\"tokensRevoked\":1}',NULL,'system'),('cd6912b3-1537-444e-86c6-f6b40150ad60','LOGIN','57a8082b-1b0a-47f2-b264-aa2a187d877b','2026-11-25 09:55:50.793257','0964cf45-cb9f-42db-96a6-7a8692df378f','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('d00725d0-b9e9-4dc7-99d3-18118dc51b9a','LOGIN','7f3f7620-afe5-4739-8050-0f9fb50a9a60','2026-11-25 09:09:15.858220','93817704-c46b-4ff9-a8b3-1a8733a7980d','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('d63bc03b-4aaa-4adc-9620-8c936e8101ab','USER_PROVISIONED','57b83a90-113b-49a6-87d5-2aecc25f3226','2026-11-25 08:53:39.144328','ca11a6d2-7b14-4fa7-b325-4c9f2bd0b6b6','UserAccount','{\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"username\":\"emp00002\"}',NULL,'system'),('da12fc88-150f-4704-9b7e-4afcb9848bbe','LOGIN','dd5ee064-46cf-4dde-9b71-e93e14f5825f','2026-11-25 10:21:03.880761','93817704-c46b-4ff9-a8b3-1a8733a7980d','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('e29a14a4-1c54-4f6b-bec4-85794e5726fc','PASSWORD_RESET_BY_ADMIN','9242e42f-c9fd-412e-9d78-3cfc641c63da','2026-11-25 09:06:50.763671','ca11a6d2-7b14-4fa7-b325-4c9f2bd0b6b6','UserAccount',NULL,NULL,'superadmin'),('e5034200-1c3b-40db-9c9b-f24fc95da55e','LOGIN','7b56e91e-347d-4946-9927-369afce6e1f3','2026-11-25 09:28:47.825942','c494a13c-cb1a-4179-84a2-b29a7c023107','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('ec736e26-5b52-465f-aaae-176175790b01','LOGIN','c652e232-105f-45e3-ba97-0a1cd9bb039c','2026-11-25 09:12:47.089105','0964cf45-cb9f-42db-96a6-7a8692df378f','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('f3b55bc8-d277-479a-8d32-255d26f1ccc9','PASSWORD_CHANGED','56c0511c-a54d-43d8-8f61-fb259f1c2446','2026-11-25 09:06:52.521672','93817704-c46b-4ff9-a8b3-1a8733a7980d','UserAccount',NULL,NULL,'157eaa40-a3e5-44d6-926c-96e6417eeed6'),('f65f6410-a01e-4907-9bc8-4094fdbd3642','LOGIN','cc81b19c-210f-42e0-b237-3fefed807036','2026-11-25 09:12:47.256378','93817704-c46b-4ff9-a8b3-1a8733a7980d','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('f96d1385-865e-4aff-b71d-c23e3fa4516a','LOGIN','e341795d-5f53-4327-a867-a5c635255a55','2026-11-25 09:28:43.948250','0964cf45-cb9f-42db-96a6-7a8692df378f','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('fd519ab3-a2b2-4266-ac45-ea703172919a','LOGIN','7bf59ad5-a3e7-4b2f-b1be-33647f420b91','2026-11-25 09:16:49.245843','ca11a6d2-7b14-4fa7-b325-4c9f2bd0b6b6','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system'),('fe27f247-a2be-45f7-bafd-aeebe21f0c5e','USER_REGISTERED','0553bea5-4ee7-4f32-b7af-8600a79521ab','2026-11-25 09:28:46.740857','91229267-409a-4ce6-a78d-c3b7dea04a47','UserAccount','{\"roles\":[\"HR_ADMIN\"],\"username\":\"hr1\"}',NULL,'superadmin'),('fe432fc9-8494-4778-91c0-21d0ef231d46','LOGIN','69c14a10-32a1-4287-b726-8a3ed6534710','2026-11-25 10:16:45.092500','93817704-c46b-4ff9-a8b3-1a8733a7980d','UserAccount','{\"ip\":\"127.0.0.1\"}',NULL,'system');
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
INSERT INTO `flyway_schema_history` VALUES (1,'1','baseline schema','SQL','V1__baseline_schema.sql',213606771,'abhig','2026-11-25 08:33:27',149,1),(2,'2','audit protection','SQL','V2__audit_protection.sql',-1996533736,'abhig','2026-11-25 08:33:27',15,1),(3,'3','seed roles permissions','SQL','V3__seed_roles_permissions.sql',-903946741,'abhig','2026-11-25 08:35:39',65,1);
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
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outbox_events`
--

LOCK TABLES `outbox_events` WRITE;
/*!40000 ALTER TABLE `outbox_events` DISABLE KEYS */;
INSERT INTO `outbox_events` VALUES (1,1,'2026-11-25 08:53:38.930807','157eaa40-a3e5-44d6-926c-96e6417eeed6','{\"metadata\":{\"eventId\":\"e41ffc35-e6bb-49f8-9fcb-c385720ff75d\",\"eventType\":\"notification.requested\",\"version\":1,\"timestamp\":\"2026-11-25T08:53:38.929875781Z\",\"correlationId\":\"e0e49462-40e0-4606-a16b-cb9e577cd86d\",\"sourceService\":\"hr-auth-service\"},\"employeeId\":\"157eaa40-a3e5-44d6-926c-96e6417eeed6\",\"recipientEmail\":\"priya.sharma@acme.test\",\"type\":\"ACCOUNT_PROVISIONED\",\"templateCode\":\"ACCOUNT_PROVISIONED\",\"params\":{\"name\":\"Priya\",\"username\":\"emp00001\"},\"channels\":[\"IN_APP\",\"EMAIL\"],\"referenceType\":\"USER\",\"referenceId\":\"93817704-c46b-4ff9-a8b3-1a8733a7980d\",\"dedupKey\":\"provision:157eaa40-a3e5-44d6-926c-96e6417eeed6\"}','2026-11-25 08:53:39.040372','notification.requested'),(2,1,'2026-11-25 08:53:39.144755','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9','{\"metadata\":{\"eventId\":\"4ba66da9-775b-4744-9513-390850b3ac21\",\"eventType\":\"notification.requested\",\"version\":1,\"timestamp\":\"2026-11-25T08:53:39.144693564Z\",\"correlationId\":\"57b83a90-113b-49a6-87d5-2aecc25f3226\",\"sourceService\":\"hr-auth-service\"},\"employeeId\":\"bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\",\"recipientEmail\":\"rahul.verma@acme.test\",\"type\":\"ACCOUNT_PROVISIONED\",\"templateCode\":\"ACCOUNT_PROVISIONED\",\"params\":{\"name\":\"Rahul\",\"username\":\"emp00002\"},\"channels\":[\"IN_APP\",\"EMAIL\"],\"referenceType\":\"USER\",\"referenceId\":\"ca11a6d2-7b14-4fa7-b325-4c9f2bd0b6b6\",\"dedupKey\":\"provision:bf7f7bd2-148a-4f61-8448-b5f39d99d9f9\"}','2026-11-25 08:53:39.160810','notification.requested');
/*!40000 ALTER TABLE `outbox_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `expires_at` datetime(6) NOT NULL,
  `token_hash` varchar(64) NOT NULL,
  `used_at` datetime(6) DEFAULT NULL,
  `user_id` varchar(36) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKajre85ybxavf1tt4omkrs5p6g` (`token_hash`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `permissions`
--

DROP TABLE IF EXISTS `permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `permissions` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `code` varchar(60) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK7lcb6glmvwlro3p2w2cewxtvd` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `permissions`
--

LOCK TABLES `permissions` WRITE;
/*!40000 ALTER TABLE `permissions` DISABLE KEYS */;
INSERT INTO `permissions` VALUES ('31ab9a39-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','SELF_SERVICE','Access own profile, leave, attendance, payslips, tax, timesheets'),('31aba807-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','USER_MANAGE','Provision and administer user accounts'),('31abacef-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','EMPLOYEE_READ','Read employee records (non-sensitive)'),('31abafcc-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','EMPLOYEE_WRITE','Create and update employee records'),('31abb2b5-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','ORG_MANAGE','Manage organization structure'),('31abb568-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','TEAM_VIEW','View direct-report information'),('31abb805-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','LEAVE_APPROVE','Approve or reject leave applications'),('31abbaa0-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','LEAVE_POLICY_MANAGE','Manage leave types and policies'),('31abbd56-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','ATTENDANCE_APPROVE','Approve attendance corrections and work-from-home'),('31abbff6-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','ATTENDANCE_MANAGE','Manage shifts and attendance configuration'),('31abc27e-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','HOLIDAY_MANAGE','Manage the holiday calendar'),('31abc50e-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','SALARY_MANAGE','Manage salary structures and assignments'),('31abc7a4-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','PAYROLL_PROCESS','Process and finalize payroll'),('31abca3d-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','PAYROLL_APPROVE','Approve payroll runs'),('31abccc9-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','PAYROLL_VIEW','View payroll data and reports'),('31abcf5c-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','PAYSLIP_VIEW_ALL','View payslips of all employees'),('31abd1e2-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','TAX_REVIEW','Review tax declarations and proofs'),('31abd4a8-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','TAX_CONFIG','Maintain tax rules'),('31abd74a-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','PERFORMANCE_MANAGE','Manage review cycles and forms'),('31abd9ce-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','PERFORMANCE_REVIEW','Evaluate direct reports'),('31abdc64-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','PROJECT_MANAGE','Manage customers, projects and allocations'),('31abdf15-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','TIMESHEET_APPROVE','Approve or reject timesheets'),('31abe1bc-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','EXIT_MANAGE','Manage the exit workflow'),('31abe459-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','EXIT_APPROVE','Review resignations of direct reports'),('31abe6fa-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','DOCUMENT_VERIFY','Verify, approve and reject employee documents'),('31abe9a3-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','NOTIFICATION_MANAGE','Manage notification templates and settings'),('31abec54-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','REPORT_VIEW','View reports'),('31abef0b-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.556503','flyway','2026-11-25 14:05:39.556503','flyway','AUDIT_VIEW','Read audit history');
/*!40000 ALTER TABLE `permissions` ENABLE KEYS */;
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
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `processed_events`
--

LOCK TABLES `processed_events` WRITE;
/*!40000 ALTER TABLE `processed_events` DISABLE KEYS */;
INSERT INTO `processed_events` VALUES (1,'auth.employee-created','d240af18-a7ed-4fcc-8a42-cfcedce9005d','2026-11-25 08:53:38.951996'),(2,'auth.employee-created','ec208afb-0144-4fc5-a196-c9f02f852e2b','2026-11-25 08:53:39.150474'),(3,'auth.employee-exited','82ba0762-ebc5-4bd8-86bd-6ec331d5b304','2026-11-25 09:49:49.968535');
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `refresh_tokens`
--

DROP TABLE IF EXISTS `refresh_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `refresh_tokens` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `access_token_id` varchar(64) DEFAULT NULL,
  `expires_at` datetime(6) NOT NULL,
  `ip_address` varchar(64) DEFAULT NULL,
  `revoked_at` datetime(6) DEFAULT NULL,
  `token_hash` varchar(64) NOT NULL,
  `user_id` varchar(36) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKo2mlirhldriil2y7krapq4frt` (`token_hash`),
  KEY `idx_refresh_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `refresh_tokens`
--

LOCK TABLES `refresh_tokens` WRITE;
/*!40000 ALTER TABLE `refresh_tokens` DISABLE KEYS */;
INSERT INTO `refresh_tokens` VALUES ('061bce8d-3d1a-4399-9cca-6757160b1074','2026-11-25 09:09:15.743525','system','2026-11-25 09:09:15.743525','system','c99d8c74-e7fa-4c19-a20e-2af2dceb14d9','2026-12-02 09:09:15.743271','127.0.0.1','2026-11-25 09:49:49.955461','17ffa66baba738fa745bae5d9762b8d1f8541f1e9f8d6552984a0b3d8942e888','ca11a6d2-7b14-4fa7-b325-4c9f2bd0b6b6'),('0bb9b931-813a-4ba3-8947-f20a2ef5d769','2026-11-25 10:12:24.061002','system','2026-11-25 10:12:24.061002','system','f392e0fa-71ec-406a-b26f-15517bc9eeab','2026-12-02 10:12:24.060343','127.0.0.1',NULL,'84be3fa432e3ebc0027aa4ea091cc2be2248638ef2947927a97c1c1783a09d61','0964cf45-cb9f-42db-96a6-7a8692df378f'),('10fc62f9-9e06-4f59-8d98-ba7aedc61760','2026-11-25 09:28:47.834039','system','2026-11-25 09:28:47.834039','system','d03f6300-470d-4e85-9709-df7d6ed1f81a','2026-12-02 09:28:47.830955','127.0.0.1',NULL,'20201856d740479528cc9d415887272940cf870edd2bdc375a7f64cbf8fba097','c494a13c-cb1a-4179-84a2-b29a7c023107'),('11a891b9-18bf-40f8-9de5-f5eebf2f58ee','2026-11-25 09:59:01.115686','system','2026-11-25 09:59:01.115686','system','a54364c0-b5e7-4514-837a-d8462405942a','2026-12-02 09:59:01.114293','127.0.0.1',NULL,'089178873223dc06b04f0c12811244270ea7056b3bb62b2d1a8c2b80e561ed80','91229267-409a-4ce6-a78d-c3b7dea04a47'),('12e5c248-4c7e-44f1-a8d4-3ec76afdbe95','2026-11-25 10:34:46.543070','system','2026-11-25 10:34:46.543070','system','1cc69393-8cfa-45a9-8292-5ea7a3ff9346','2026-12-02 10:34:46.514640','127.0.0.1',NULL,'a12b2a24f7d8329a377d2b146084e5cd4b02d14c6730b3ae373b87088677c130','0964cf45-cb9f-42db-96a6-7a8692df378f'),('1acfafde-663c-4c33-9f30-ed9a236fb718','2026-11-25 09:58:58.911254','system','2026-11-25 09:58:58.911254','system','042565a3-866f-44af-9832-6bff21dc1971','2026-12-02 09:58:58.909807','127.0.0.1',NULL,'27a2b7a277b560c3fbd73373c5084d7d36e1a286909aaa2c97f1cd55d20b16e3','93817704-c46b-4ff9-a8b3-1a8733a7980d'),('1f30ee45-9753-4182-9ff8-576333221445','2026-11-25 09:09:15.859521','system','2026-11-25 09:09:15.859521','system','8522836b-903b-486b-a49a-2a5851f4feff','2026-12-02 09:09:15.859252','127.0.0.1',NULL,'0bbffcff272fb694e64cbf299f06375a81bd68139e39823cce3e1960f66c74d4','93817704-c46b-4ff9-a8b3-1a8733a7980d'),('21e7ac0c-d50f-4b5d-a7af-1c454c718a12','2026-11-25 09:28:49.402601','system','2026-11-25 09:28:49.402601','system','e1940907-27f9-4fbe-8868-52c16b0fdc47','2026-12-02 09:28:49.401432','127.0.0.1',NULL,'53883c472dfb7508960f9c90bdd19c9f6b68bbcf9ea322e7d6f52725f7899f82','91229267-409a-4ce6-a78d-c3b7dea04a47'),('2e248d6f-cf6c-4032-b393-b8b85d067781','2026-11-25 09:43:29.179714','system','2026-11-25 09:43:29.179714','system','e8da5f33-e4b8-4562-89ce-6150e2cf0c67','2026-12-02 09:43:29.179299','127.0.0.1',NULL,'e3923403e938d7c216d0f0362f740e2ef3fbad1c9cae105b0fcc5af30b4a168d','91229267-409a-4ce6-a78d-c3b7dea04a47'),('3a92eb8a-8f9f-4b37-beca-981a6d30c33d','2026-11-25 09:12:47.258006','system','2026-11-25 09:12:47.258006','system','fcef0c54-9103-470c-b4fd-8656b7413980','2026-12-02 09:12:47.257633','127.0.0.1',NULL,'2547c3b840bf6009f0da2ecda8924893460c5efe220c6609e818748c3407733f','93817704-c46b-4ff9-a8b3-1a8733a7980d'),('3d41dd1b-976a-402d-b61e-54b45e4f6f9b','2026-11-25 09:58:59.979505','system','2026-11-25 09:58:59.979505','system','bab59a60-c33e-4a55-92df-6aecc19ad6ec','2026-12-02 09:58:59.978107','127.0.0.1',NULL,'aba6ee937d22ab3f2c82d90eed1ea8253dcd1a1aa6b037b0393ff01daa128b87','0964cf45-cb9f-42db-96a6-7a8692df378f'),('4d528d77-2154-400b-bc81-b6d45206526a','2026-11-25 09:59:02.423427','system','2026-11-25 09:59:02.423427','system','0744d337-8039-49c6-ab15-3ef768c53510','2026-12-02 09:59:02.422393','127.0.0.1',NULL,'d9e907a05a18a270cc9b1496a7033d6ac2c54f23eea8e08f7c91299769a19113','c494a13c-cb1a-4179-84a2-b29a7c023107'),('58c12d83-c58d-4739-9d48-42d807e38862','2026-11-25 09:28:43.953266','system','2026-11-25 09:28:43.953266','system','ef931c80-e2a9-4ec5-b429-8e89ce074f89','2026-12-02 09:28:43.952354','127.0.0.1',NULL,'548c3e49fe1dad077790682e96e8384a64946e714d1b3c5db24e33db1c7bab5c','0964cf45-cb9f-42db-96a6-7a8692df378f'),('667792bc-f8b0-4e0d-b169-b8b544aec2c7','2026-11-25 09:16:49.862267','system','2026-11-25 09:16:49.862267','system','9d540f7b-1c49-49c2-84fc-b456101fea64','2026-12-02 09:16:49.861061','127.0.0.1',NULL,'0894b2dfc83ca17c01cb088ce4c11b0a52cc1603e77fc5f6aa463945f9f02f6c','93817704-c46b-4ff9-a8b3-1a8733a7980d'),('6d704a12-ad9d-49e3-90c6-c1f8f0aed486','2026-11-25 10:16:45.093670','system','2026-11-25 10:16:45.093670','system','5dd731c5-65bf-468e-aeaa-434b7bb82060','2026-12-02 10:16:45.093369','127.0.0.1',NULL,'3b205ef243f49b91b345cd17a2b28e899dfc2c8a7d5c12605740a6a77c75f0c1','93817704-c46b-4ff9-a8b3-1a8733a7980d'),('7db6b824-d370-4b81-9cb2-546626c222a7','2026-11-25 08:36:28.417063','system','2026-11-25 08:36:28.417063','system','4ac8a985-ba12-40a5-99dc-eaf685fdb353','2026-12-02 08:36:28.405379','127.0.0.1',NULL,'2d1c9be52ece52ce8a7b7d026c84d8b802887a1c1d269860af8c2074982f07aa','0964cf45-cb9f-42db-96a6-7a8692df378f'),('81b325b3-6ea2-4f29-b477-b011765bac6b','2026-11-25 09:28:48.608123','system','2026-11-25 09:28:48.608123','system','381ac966-3ff4-459f-8fff-8f43400e3f1d','2026-12-02 09:28:48.606649','127.0.0.1',NULL,'ce3a3be628fe49c6753f509904bfbd9f71ced86befa35b12e7d999d337853103','96b7ae82-5b28-4664-8cda-2cd96c275d1b'),('8aee5278-071e-4dc0-846a-2074c82dc2fd','2026-11-25 09:06:51.375696','system','2026-11-25 09:06:51.375696','system','722f0d7a-5437-4b1d-baf8-761bf1a3a099','2026-12-02 09:06:51.374738','127.0.0.1','2026-11-25 09:06:52.189397','9308a83fb2bcbf5f480fa2ce641a0871d58c66c27e8608bbbaca47e9882b1207','93817704-c46b-4ff9-a8b3-1a8733a7980d'),('9327e8ed-3d80-4f4c-869d-918648ccaf3d','2026-11-25 09:06:54.600151','system','2026-11-25 09:06:54.600151','system','7422629a-8e69-40f8-a8ec-7035522b5d65','2026-12-02 09:06:54.599637','127.0.0.1','2026-11-25 09:49:49.955461','f6566ece608be53a0c6250e87c35969dc8ecb001c598e4cc186a49266916aa37','ca11a6d2-7b14-4fa7-b325-4c9f2bd0b6b6'),('9a4fb86b-3ca6-42c8-9fab-8cef8b558d38','2026-11-25 08:52:07.506135','system','2026-11-25 08:52:07.506135','system','532e6060-bcb3-48f0-808b-0ff451bc13d0','2026-12-02 08:52:07.505539','127.0.0.1',NULL,'2205728a25ed04456a4c49182802e5dc433900d8408e8ebfc1e53d9530c4e20b','0964cf45-cb9f-42db-96a6-7a8692df378f'),('a075cacc-94e1-42c0-a080-1a8ca6e1a7f1','2026-11-25 09:55:50.800175','system','2026-11-25 09:55:50.800175','system','f4b0a25b-bc6b-417b-8dc9-65d0fa526805','2026-12-02 09:55:50.799659','127.0.0.1',NULL,'20f05c3166da4cccd98e02dcaa1fae24b69992e0696aabc4580b06f3c791ecee','0964cf45-cb9f-42db-96a6-7a8692df378f'),('af4d630b-7f9c-49a1-a526-0ccc073ec6b8','2026-11-25 09:12:47.090944','system','2026-11-25 09:12:47.090944','system','81a142cd-2091-4b92-a574-b34213c9559c','2026-12-02 09:12:47.090580','127.0.0.1',NULL,'f664c847ef23a85ea285f6516a8ec9ce6c356f8de79c972056622eccc48fd77b','0964cf45-cb9f-42db-96a6-7a8692df378f'),('b175cd36-e5f3-44c7-82bd-ebf91db8723d','2026-11-25 09:43:28.910984','system','2026-11-25 09:43:28.910984','system','5a1f2aa6-47f7-4ed3-aa73-047c4ce7c6e7','2026-12-02 09:43:28.910599','127.0.0.1',NULL,'c44e065d5cfa77e0175d0bb2a3facb8be9a06f180ee13e967ef8f5809db90358','93817704-c46b-4ff9-a8b3-1a8733a7980d'),('be8c670b-728b-42f8-889b-a7a584b09ccd','2026-11-25 09:43:28.436027','system','2026-11-25 09:43:28.436027','system','52202bf6-4f63-4593-83cd-cf6376961cb2','2026-12-02 09:43:28.435441','127.0.0.1',NULL,'1eceafe3605bd0c95db4788822f7c17a76649aa5b85ef5ddda714de69d7fda42','0964cf45-cb9f-42db-96a6-7a8692df378f'),('c321c07b-b529-4c8b-9c6f-be05bcda0d7c','2026-11-25 09:06:54.289232','system','2026-11-25 09:06:54.289232','system','e46a3b21-1a51-44dc-8e4a-aad52b52263a','2026-12-02 09:06:54.288532','127.0.0.1',NULL,'2097a48954fc5379b1fd8ce9a97e230897c847d0c20b34485da275b0fbc8ce84','93817704-c46b-4ff9-a8b3-1a8733a7980d'),('d3c92ac4-821a-4952-9d9a-d31c5ce49570','2026-11-25 10:21:03.881932','system','2026-11-25 10:21:03.881932','system','ed5508e6-14ab-47a1-87d3-6d3fb3e66733','2026-12-02 10:21:03.881576','127.0.0.1',NULL,'82bae7f054164bb5ec1f0d34cac3afb854e59262e6e1fe11f064d728399f7140','93817704-c46b-4ff9-a8b3-1a8733a7980d'),('dc88866d-e7d5-4bda-bac8-0af417a85722','2026-11-25 09:43:28.673532','system','2026-11-25 09:43:28.673532','system','781a88e2-66fa-4ee0-be12-7f97602b86f8','2026-12-02 09:43:28.673120','127.0.0.1','2026-11-25 09:49:49.955461','6030baa5853951e6bb6d84749304a607a06247ddd03565cf65f23a09a12af489','ca11a6d2-7b14-4fa7-b325-4c9f2bd0b6b6'),('e4012deb-988e-4ba7-9487-4642c0ce99e9','2026-11-25 09:06:52.932865','system','2026-11-25 09:06:52.932865','system','c68dcc58-fb0e-4651-a6f1-d11fbbe49bbf','2026-12-02 09:06:52.931817','127.0.0.1','2026-11-25 09:06:53.658866','8c4d5e13b37221f36a923c28c61fdc00c2d3c0eb6cee4accd90db0aa1c5f7f90','ca11a6d2-7b14-4fa7-b325-4c9f2bd0b6b6'),('ebd2c26d-cd8f-4cd4-92b0-e095aead8a51','2026-11-25 09:16:49.250879','system','2026-11-25 09:16:49.250879','system','c3c3fe7f-b3bb-46f3-b5d6-88a752e4d1da','2026-12-02 09:16:49.249804','127.0.0.1','2026-11-25 09:49:49.955461','2c5a8916b88dd8db96ca98711ce17496bae10fee3f9c1eac3288e6c58f62782a','ca11a6d2-7b14-4fa7-b325-4c9f2bd0b6b6');
/*!40000 ALTER TABLE `refresh_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `role_permissions`
--

DROP TABLE IF EXISTS `role_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `role_permissions` (
  `role_id` varchar(36) NOT NULL,
  `permission_id` varchar(36) NOT NULL,
  PRIMARY KEY (`role_id`,`permission_id`),
  KEY `FKegdk29eiy7mdtefy5c7eirr6e` (`permission_id`),
  CONSTRAINT `FKegdk29eiy7mdtefy5c7eirr6e` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`),
  CONSTRAINT `FKn5fotdgk8d1xvo8nav9uv3muc` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `role_permissions`
--

LOCK TABLES `role_permissions` WRITE;
/*!40000 ALTER TABLE `role_permissions` DISABLE KEYS */;
INSERT INTO `role_permissions` VALUES ('31ad6c46-e8ab-11f1-b31e-f42679825569','31ab9a39-e8ab-11f1-b31e-f42679825569'),('31ad7576-e8ab-11f1-b31e-f42679825569','31ab9a39-e8ab-11f1-b31e-f42679825569'),('31ad78cf-e8ab-11f1-b31e-f42679825569','31ab9a39-e8ab-11f1-b31e-f42679825569'),('31ad7b7e-e8ab-11f1-b31e-f42679825569','31ab9a39-e8ab-11f1-b31e-f42679825569'),('31ad7e17-e8ab-11f1-b31e-f42679825569','31ab9a39-e8ab-11f1-b31e-f42679825569'),('31ad808d-e8ab-11f1-b31e-f42679825569','31ab9a39-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31ab9a39-e8ab-11f1-b31e-f42679825569'),('31ad78cf-e8ab-11f1-b31e-f42679825569','31aba807-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31aba807-e8ab-11f1-b31e-f42679825569'),('31ad7576-e8ab-11f1-b31e-f42679825569','31abacef-e8ab-11f1-b31e-f42679825569'),('31ad78cf-e8ab-11f1-b31e-f42679825569','31abacef-e8ab-11f1-b31e-f42679825569'),('31ad7b7e-e8ab-11f1-b31e-f42679825569','31abacef-e8ab-11f1-b31e-f42679825569'),('31ad7e17-e8ab-11f1-b31e-f42679825569','31abacef-e8ab-11f1-b31e-f42679825569'),('31ad808d-e8ab-11f1-b31e-f42679825569','31abacef-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abacef-e8ab-11f1-b31e-f42679825569'),('31ad78cf-e8ab-11f1-b31e-f42679825569','31abafcc-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abafcc-e8ab-11f1-b31e-f42679825569'),('31ad78cf-e8ab-11f1-b31e-f42679825569','31abb2b5-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abb2b5-e8ab-11f1-b31e-f42679825569'),('31ad7576-e8ab-11f1-b31e-f42679825569','31abb568-e8ab-11f1-b31e-f42679825569'),('31ad78cf-e8ab-11f1-b31e-f42679825569','31abb568-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abb568-e8ab-11f1-b31e-f42679825569'),('31ad7576-e8ab-11f1-b31e-f42679825569','31abb805-e8ab-11f1-b31e-f42679825569'),('31ad78cf-e8ab-11f1-b31e-f42679825569','31abb805-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abb805-e8ab-11f1-b31e-f42679825569'),('31ad78cf-e8ab-11f1-b31e-f42679825569','31abbaa0-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abbaa0-e8ab-11f1-b31e-f42679825569'),('31ad7576-e8ab-11f1-b31e-f42679825569','31abbd56-e8ab-11f1-b31e-f42679825569'),('31ad78cf-e8ab-11f1-b31e-f42679825569','31abbd56-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abbd56-e8ab-11f1-b31e-f42679825569'),('31ad78cf-e8ab-11f1-b31e-f42679825569','31abbff6-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abbff6-e8ab-11f1-b31e-f42679825569'),('31ad78cf-e8ab-11f1-b31e-f42679825569','31abc27e-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abc27e-e8ab-11f1-b31e-f42679825569'),('31ad7b7e-e8ab-11f1-b31e-f42679825569','31abc50e-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abc50e-e8ab-11f1-b31e-f42679825569'),('31ad7b7e-e8ab-11f1-b31e-f42679825569','31abc7a4-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abc7a4-e8ab-11f1-b31e-f42679825569'),('31ad7e17-e8ab-11f1-b31e-f42679825569','31abca3d-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abca3d-e8ab-11f1-b31e-f42679825569'),('31ad7b7e-e8ab-11f1-b31e-f42679825569','31abccc9-e8ab-11f1-b31e-f42679825569'),('31ad7e17-e8ab-11f1-b31e-f42679825569','31abccc9-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abccc9-e8ab-11f1-b31e-f42679825569'),('31ad7b7e-e8ab-11f1-b31e-f42679825569','31abcf5c-e8ab-11f1-b31e-f42679825569'),('31ad7e17-e8ab-11f1-b31e-f42679825569','31abcf5c-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abcf5c-e8ab-11f1-b31e-f42679825569'),('31ad78cf-e8ab-11f1-b31e-f42679825569','31abd1e2-e8ab-11f1-b31e-f42679825569'),('31ad7e17-e8ab-11f1-b31e-f42679825569','31abd1e2-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abd1e2-e8ab-11f1-b31e-f42679825569'),('31ad7e17-e8ab-11f1-b31e-f42679825569','31abd4a8-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abd4a8-e8ab-11f1-b31e-f42679825569'),('31ad78cf-e8ab-11f1-b31e-f42679825569','31abd74a-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abd74a-e8ab-11f1-b31e-f42679825569'),('31ad7576-e8ab-11f1-b31e-f42679825569','31abd9ce-e8ab-11f1-b31e-f42679825569'),('31ad78cf-e8ab-11f1-b31e-f42679825569','31abd9ce-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abd9ce-e8ab-11f1-b31e-f42679825569'),('31ad808d-e8ab-11f1-b31e-f42679825569','31abdc64-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abdc64-e8ab-11f1-b31e-f42679825569'),('31ad7576-e8ab-11f1-b31e-f42679825569','31abdf15-e8ab-11f1-b31e-f42679825569'),('31ad808d-e8ab-11f1-b31e-f42679825569','31abdf15-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abdf15-e8ab-11f1-b31e-f42679825569'),('31ad78cf-e8ab-11f1-b31e-f42679825569','31abe1bc-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abe1bc-e8ab-11f1-b31e-f42679825569'),('31ad7576-e8ab-11f1-b31e-f42679825569','31abe459-e8ab-11f1-b31e-f42679825569'),('31ad78cf-e8ab-11f1-b31e-f42679825569','31abe459-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abe459-e8ab-11f1-b31e-f42679825569'),('31ad78cf-e8ab-11f1-b31e-f42679825569','31abe6fa-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abe6fa-e8ab-11f1-b31e-f42679825569'),('31ad78cf-e8ab-11f1-b31e-f42679825569','31abe9a3-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abe9a3-e8ab-11f1-b31e-f42679825569'),('31ad7576-e8ab-11f1-b31e-f42679825569','31abec54-e8ab-11f1-b31e-f42679825569'),('31ad78cf-e8ab-11f1-b31e-f42679825569','31abec54-e8ab-11f1-b31e-f42679825569'),('31ad7b7e-e8ab-11f1-b31e-f42679825569','31abec54-e8ab-11f1-b31e-f42679825569'),('31ad7e17-e8ab-11f1-b31e-f42679825569','31abec54-e8ab-11f1-b31e-f42679825569'),('31ad808d-e8ab-11f1-b31e-f42679825569','31abec54-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abec54-e8ab-11f1-b31e-f42679825569'),('31ad78cf-e8ab-11f1-b31e-f42679825569','31abef0b-e8ab-11f1-b31e-f42679825569'),('31ad7b7e-e8ab-11f1-b31e-f42679825569','31abef0b-e8ab-11f1-b31e-f42679825569'),('31ad7e17-e8ab-11f1-b31e-f42679825569','31abef0b-e8ab-11f1-b31e-f42679825569'),('31ad82e7-e8ab-11f1-b31e-f42679825569','31abef0b-e8ab-11f1-b31e-f42679825569');
/*!40000 ALTER TABLE `role_permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `name` varchar(40) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKofx66keruapi6vyqpv6f2or37` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES ('31ad6c46-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.564105','flyway','2026-11-25 14:05:39.564105','flyway','Regular employee (self service)','EMPLOYEE'),('31ad7576-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.564105','flyway','2026-11-25 14:05:39.564105','flyway','People manager','MANAGER'),('31ad78cf-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.564105','flyway','2026-11-25 14:05:39.564105','flyway','HR administrator','HR_ADMIN'),('31ad7b7e-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.564105','flyway','2026-11-25 14:05:39.564105','flyway','Payroll administrator','PAYROLL_ADMIN'),('31ad7e17-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.564105','flyway','2026-11-25 14:05:39.564105','flyway','Finance administrator','FINANCE_ADMIN'),('31ad808d-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.564105','flyway','2026-11-25 14:05:39.564105','flyway','Project manager','PROJECT_MANAGER'),('31ad82e7-e8ab-11f1-b31e-f42679825569','2026-11-25 14:05:39.564105','flyway','2026-11-25 14:05:39.564105','flyway','Super administrator (all permissions)','SUPER_ADMIN');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_accounts`
--

DROP TABLE IF EXISTS `user_accounts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_accounts` (
  `id` varchar(36) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `email` varchar(150) NOT NULL,
  `employee_id` varchar(36) DEFAULT NULL,
  `failed_attempts` int NOT NULL,
  `last_login_at` datetime(6) DEFAULT NULL,
  `locked_until` datetime(6) DEFAULT NULL,
  `must_change_password` bit(1) NOT NULL,
  `password_changed_at` datetime(6) DEFAULT NULL,
  `password_hash` varchar(100) NOT NULL,
  `status` enum('ACTIVE','INACTIVE','LOCKED') NOT NULL,
  `username` varchar(60) NOT NULL,
  `version` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKf9sl209luxhu4rylls0h1m625` (`email`),
  UNIQUE KEY `UKlxwlgwuy2yrbye2vgs9w9x7mr` (`username`),
  UNIQUE KEY `UKsf996mhuo5sl5k6jeg88pb0fa` (`employee_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_accounts`
--

LOCK TABLES `user_accounts` WRITE;
/*!40000 ALTER TABLE `user_accounts` DISABLE KEYS */;
INSERT INTO `user_accounts` VALUES ('0964cf45-cb9f-42db-96a6-7a8692df378f','2026-11-25 08:36:12.379649','system','2026-11-25 10:34:46.580697','system','superadmin@hrportal.local',NULL,0,'2026-11-25 10:34:46.434633',NULL,0x00,'2026-11-25 08:36:12.042502','$2a$10$zrhipSe9P6EPIW4UW1EoV.te2qwT1ulA4SqanVFuRRFIlvWQ/G2s.','ACTIVE','superadmin',9),('91229267-409a-4ce6-a78d-c3b7dea04a47','2026-11-25 09:28:46.738587','superadmin','2026-11-25 09:59:01.132104','system','hr1@acme.test',NULL,0,'2026-11-25 09:59:01.096971',NULL,0x00,'2026-11-25 09:28:46.737113','$2a$10$c5vY5btJj8DDfOdb.BR48uYf9UBMgEAU9rwmrGMIizFAX44B27Uei','ACTIVE','hr1',3),('93817704-c46b-4ff9-a8b3-1a8733a7980d','2026-11-25 08:53:38.927754','system','2026-11-25 10:21:03.885382','system','priya.sharma@acme.test','157eaa40-a3e5-44d6-926c-96e6417eeed6',0,'2026-11-25 10:21:03.880261',NULL,0x00,'2026-11-25 09:06:52.189382','$2a$10$QhBQV.CFa.ktHzmlNh7DOeK8gQqSXAr9seEzZSxsv8VO5EoRDWdIm','ACTIVE','emp00001',13),('96b7ae82-5b28-4664-8cda-2cd96c275d1b','2026-11-25 09:28:45.891359','superadmin','2026-11-25 09:28:48.623070','system','finance1@acme.test',NULL,0,'2026-11-25 09:28:48.588815',NULL,0x00,'2026-11-25 09:28:45.889531','$2a$10$vF4lrJr1mk8bZWZEbhC2AewfJSjeUbd.g6Lfut6DdQlXG1EYzBOjS','ACTIVE','finance1',1),('c494a13c-cb1a-4179-84a2-b29a7c023107','2026-11-25 09:28:44.793208','superadmin','2026-11-25 09:59:02.483296','system','payroll1@acme.test',NULL,0,'2026-11-25 09:59:02.417401',NULL,0x00,'2026-11-25 09:28:44.788938','$2a$10$wTXIADVIa5Are0HtwSDpJ.S.4MDHTHGOZ5Rp20dpon9dyxZkmXFy.','ACTIVE','payroll1',2),('ca11a6d2-7b14-4fa7-b325-4c9f2bd0b6b6','2026-11-25 08:53:39.143407','system','2026-11-25 09:49:49.988120','system','rahul.verma@acme.test','bf7f7bd2-148a-4f61-8448-b5f39d99d9f9',0,'2026-11-25 09:43:28.671214',NULL,0x00,'2026-11-25 09:06:53.658861','$2a$10$dWb8veZIscgO7.MOr4/71eav3rnJuwdexEfRhTxjH4s5yPD1t8eve','INACTIVE','emp00002',8);
/*!40000 ALTER TABLE `user_accounts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_roles`
--

DROP TABLE IF EXISTS `user_roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_roles` (
  `user_id` varchar(36) NOT NULL,
  `role_id` varchar(36) NOT NULL,
  PRIMARY KEY (`user_id`,`role_id`),
  KEY `FKh8ciramu9cc9q3qcqiv4ue8a6` (`role_id`),
  CONSTRAINT `FKh8ciramu9cc9q3qcqiv4ue8a6` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`),
  CONSTRAINT `FKnb9ceyh529oqh9n3aiw68twme` FOREIGN KEY (`user_id`) REFERENCES `user_accounts` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_roles`
--

LOCK TABLES `user_roles` WRITE;
/*!40000 ALTER TABLE `user_roles` DISABLE KEYS */;
INSERT INTO `user_roles` VALUES ('93817704-c46b-4ff9-a8b3-1a8733a7980d','31ad6c46-e8ab-11f1-b31e-f42679825569'),('ca11a6d2-7b14-4fa7-b325-4c9f2bd0b6b6','31ad6c46-e8ab-11f1-b31e-f42679825569'),('93817704-c46b-4ff9-a8b3-1a8733a7980d','31ad7576-e8ab-11f1-b31e-f42679825569'),('91229267-409a-4ce6-a78d-c3b7dea04a47','31ad78cf-e8ab-11f1-b31e-f42679825569'),('c494a13c-cb1a-4179-84a2-b29a7c023107','31ad7b7e-e8ab-11f1-b31e-f42679825569'),('96b7ae82-5b28-4664-8cda-2cd96c275d1b','31ad7e17-e8ab-11f1-b31e-f42679825569'),('93817704-c46b-4ff9-a8b3-1a8733a7980d','31ad808d-e8ab-11f1-b31e-f42679825569'),('0964cf45-cb9f-42db-96a6-7a8692df378f','31ad82e7-e8ab-11f1-b31e-f42679825569');
/*!40000 ALTER TABLE `user_roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'hr_auth_db'
--

--
-- Dumping routines for database 'hr_auth_db'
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
