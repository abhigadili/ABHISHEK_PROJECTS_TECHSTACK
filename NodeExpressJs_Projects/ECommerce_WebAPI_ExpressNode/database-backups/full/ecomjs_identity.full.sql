-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: 127.0.0.1    Database: ecomjs_identity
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
-- Current Database: `ecomjs_identity`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `ecomjs_identity` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `ecomjs_identity`;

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
INSERT INTO `ecomjs_migrations` VALUES ('000_outbox_inbox','2026-12-09 19:12:52'),('001_identity_schema','2026-12-09 19:12:53');
/*!40000 ALTER TABLE `ecomjs_migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ecomjs_oauth_clients`
--

DROP TABLE IF EXISTS `ecomjs_oauth_clients`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_oauth_clients` (
  `client_id` varchar(80) NOT NULL,
  `name` varchar(120) NOT NULL,
  `secret_hash` char(64) DEFAULT NULL,
  `is_public` tinyint(1) NOT NULL DEFAULT '0',
  `grant_types` json NOT NULL,
  `redirect_uris` json NOT NULL,
  `post_logout_uris` json NOT NULL,
  `scopes` varchar(300) NOT NULL,
  PRIMARY KEY (`client_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_oauth_clients`
--

LOCK TABLES `ecomjs_oauth_clients` WRITE;
/*!40000 ALTER TABLE `ecomjs_oauth_clients` DISABLE KEYS */;
INSERT INTO `ecomjs_oauth_clients` VALUES ('ecom-spa','E-Commerce SPA (public, PKCE)',NULL,1,'[\"authorization_code\", \"refresh_token\"]','[\"http://localhost:27000/auth/callback\", \"http://localhost:5173/callback\", \"http://localhost:4200/callback\", \"http://localhost:23080/oauth-demo/callback\"]','[\"http://localhost:27000/\", \"http://localhost:5173/\"]','openid profile email roles offline_access api'),('gateway','Service client gateway','74c8c5abc83cf0d1cbed45c72b9eef576297aab3c389f85c2fb37fdd95115f73',0,'[\"client_credentials\"]','[]','[]','api'),('svc-cart','Service client svc-cart','74c8c5abc83cf0d1cbed45c72b9eef576297aab3c389f85c2fb37fdd95115f73',0,'[\"client_credentials\"]','[]','[]','api'),('svc-catalog','Service client svc-catalog','74c8c5abc83cf0d1cbed45c72b9eef576297aab3c389f85c2fb37fdd95115f73',0,'[\"client_credentials\"]','[]','[]','api'),('svc-customer','Service client svc-customer','74c8c5abc83cf0d1cbed45c72b9eef576297aab3c389f85c2fb37fdd95115f73',0,'[\"client_credentials\"]','[]','[]','api'),('svc-identity','Service client svc-identity','74c8c5abc83cf0d1cbed45c72b9eef576297aab3c389f85c2fb37fdd95115f73',0,'[\"client_credentials\"]','[]','[]','api'),('svc-inventory','Service client svc-inventory','74c8c5abc83cf0d1cbed45c72b9eef576297aab3c389f85c2fb37fdd95115f73',0,'[\"client_credentials\"]','[]','[]','api'),('svc-notification','Service client svc-notification','74c8c5abc83cf0d1cbed45c72b9eef576297aab3c389f85c2fb37fdd95115f73',0,'[\"client_credentials\"]','[]','[]','api'),('svc-order','Service client svc-order','74c8c5abc83cf0d1cbed45c72b9eef576297aab3c389f85c2fb37fdd95115f73',0,'[\"client_credentials\"]','[]','[]','api'),('svc-payment','Service client svc-payment','74c8c5abc83cf0d1cbed45c72b9eef576297aab3c389f85c2fb37fdd95115f73',0,'[\"client_credentials\"]','[]','[]','api'),('svc-review','Service client svc-review','74c8c5abc83cf0d1cbed45c72b9eef576297aab3c389f85c2fb37fdd95115f73',0,'[\"client_credentials\"]','[]','[]','api'),('svc-shipping','Service client svc-shipping','74c8c5abc83cf0d1cbed45c72b9eef576297aab3c389f85c2fb37fdd95115f73',0,'[\"client_credentials\"]','[]','[]','api');
/*!40000 ALTER TABLE `ecomjs_oauth_clients` ENABLE KEYS */;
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
INSERT INTO `ecomjs_outbox` VALUES ('0a4a5406-f51d-4365-85a1-d4e98711197c','kafka','ecomjs.user-events','d238379e-35a6-43d4-8ca7-bb3f672a785f','UserRegistered','{\"email\": \"sec_2ec4ce@ecom.local\", \"roles\": [\"Customer\"], \"userId\": \"d238379e-35a6-43d4-8ca7-bb3f672a785f\", \"lastName\": \"U\", \"userName\": \"sec_2ec4ce\", \"firstName\": \"S\"}','35b6e007316f4a139e57709a4103cdf7','sent',1,NULL,'2026-12-09 19:29:53.486','2026-12-09 19:29:53.721'),('12ee246a-7ae5-4d14-8da0-e8a9cfb51753','kafka','ecomjs.user-events','7eff6d41-c256-4095-8d61-9f850d686367','UserRegistered','{\"email\": \"sec_0ae662@ecom.local\", \"roles\": [\"Customer\"], \"userId\": \"7eff6d41-c256-4095-8d61-9f850d686367\", \"lastName\": \"U\", \"userName\": \"sec_0ae662\", \"firstName\": \"S\"}','694aa9a1f3eb4e76bd6de6b90fae8b50','sent',1,NULL,'2026-12-09 19:30:33.814','2026-12-09 19:30:33.997'),('16086f44-4a70-472c-8ae3-8e0c76010557','kafka','ecomjs.user-events','1520deca-66c1-4043-8c64-7521a95e7e9f','UserRegistered','{\"email\": \"cust_f1d018@ecom.local\", \"roles\": [\"Customer\"], \"userId\": \"1520deca-66c1-4043-8c64-7521a95e7e9f\", \"lastName\": \"Customer\", \"userName\": \"cust_f1d018\", \"firstName\": \"Test\"}','efc22dd0a0444535b48d3617d6ebf69e','sent',1,NULL,'2026-12-09 19:25:39.365','2026-12-09 19:25:39.706'),('222309fe-61b1-493d-88c4-afe2e2078b72','kafka','ecomjs.user-events','fb4d3a3c-e1a1-4838-9417-3baa2c34ba89','UserRegistered','{\"email\": \"abhig@ecom.local\", \"roles\": [\"Admin\"], \"userId\": \"fb4d3a3c-e1a1-4838-9417-3baa2c34ba89\", \"lastName\": \"G\", \"userName\": \"abhig\", \"firstName\": \"Abhi\"}',NULL,'sent',1,NULL,'2026-12-09 19:12:53.154','2026-12-09 19:12:54.304'),('24cbb075-140d-4620-bc37-de4ab4cf800d','kafka','ecomjs.user-events','e238990e-8906-4e71-83ed-714280e0d180','UserRegistered','{\"email\": \"cust_d4d645@ecom.local\", \"roles\": [\"Customer\"], \"userId\": \"e238990e-8906-4e71-83ed-714280e0d180\", \"lastName\": \"Customer\", \"userName\": \"cust_d4d645\", \"firstName\": \"Test\"}','f7d90e2b0ac74564ad887ed7befe9010','sent',1,NULL,'2026-12-09 19:27:32.555','2026-12-09 19:27:32.633'),('45267dd2-b032-49b2-ba1c-4ed470266399','kafka','ecomjs.user-events','7178da11-7bc1-457c-91d0-424239900202','UserRegistered','{\"email\": \"cust_498321@ecom.local\", \"roles\": [\"Customer\"], \"userId\": \"7178da11-7bc1-457c-91d0-424239900202\", \"lastName\": \"Customer\", \"userName\": \"cust_498321\", \"firstName\": \"Test\"}','5a62ebb163f04d14b3724a5d749686c4','sent',1,NULL,'2026-12-09 19:36:53.468','2026-12-09 19:36:53.554'),('486558c9-1693-4280-be7e-d39a897e17bc','kafka','ecomjs.user-events','3943a461-e961-4448-9f5b-02579117f309','UserRegistered','{\"email\": \"alice@ecom.local\", \"roles\": [\"Customer\"], \"userId\": \"3943a461-e961-4448-9f5b-02579117f309\", \"lastName\": \"Customer\", \"userName\": \"alice\", \"firstName\": \"Alice\"}',NULL,'sent',1,NULL,'2026-12-09 19:12:53.451','2026-12-09 19:12:54.322'),('51157373-d87f-43aa-9347-8685acbd2162','kafka','ecomjs.user-events','659316ca-ab72-44fe-a841-28310cd1a006','UserRegistered','{\"email\": \"cust_e57a95@ecom.local\", \"roles\": [\"Customer\"], \"userId\": \"659316ca-ab72-44fe-a841-28310cd1a006\", \"lastName\": \"Customer\", \"userName\": \"cust_e57a95\", \"firstName\": \"Test\"}','2e2d9d0be2f44533b6be1c92d752c68f','sent',1,NULL,'2026-12-09 19:25:21.238','2026-12-09 19:25:21.576'),('547c29f8-f245-4e41-aa22-56ca78cfcd0d','kafka','ecomjs.user-events','8dee6c77-e32d-4442-a60d-21ed2019644c','UserRegistered','{\"email\": \"bob@ecom.local\", \"roles\": [\"Customer\"], \"userId\": \"8dee6c77-e32d-4442-a60d-21ed2019644c\", \"lastName\": \"Customer\", \"userName\": \"bob\", \"firstName\": \"Bob\"}',NULL,'sent',1,NULL,'2026-12-09 19:12:53.556','2026-12-09 19:12:54.328'),('615c8fb3-db7f-4427-b07e-62d7e0fc35e6','kafka','ecomjs.user-events','b01c601b-d7fe-46e5-99dd-3c1bbfdc4d0d','UserRegistered','{\"email\": \"multi_7f04dd@ecom.local\", \"roles\": [\"Customer\", \"Manager\"], \"userId\": \"b01c601b-d7fe-46e5-99dd-3c1bbfdc4d0d\", \"lastName\": \"R\", \"userName\": \"multi_7f04dd\", \"firstName\": \"M\"}','2a7653222d8441a59af62245e56a66f0','sent',1,NULL,'2026-12-09 19:30:19.179','2026-12-09 19:30:19.355'),('6448fb96-a728-484b-972e-6d7a7fdbff43','kafka','ecomjs.user-events','d422f3e3-4413-4bdd-8d9e-24e08da73a73','UserRegistered','{\"email\": \"admin@ecom.local\", \"roles\": [\"Admin\"], \"userId\": \"d422f3e3-4413-4bdd-8d9e-24e08da73a73\", \"lastName\": \"Admin\", \"userName\": \"admin\", \"firstName\": \"System\"}',NULL,'sent',1,NULL,'2026-12-09 19:12:53.254','2026-12-09 19:12:54.312'),('7acfc777-c743-40dc-891a-a62ab1f2813d','kafka','ecomjs.user-events','c3b00702-1352-485a-8c24-8a3ecb00d93e','UserRegistered','{\"email\": \"multi_aa6168@ecom.local\", \"roles\": [\"Customer\", \"Manager\"], \"userId\": \"c3b00702-1352-485a-8c24-8a3ecb00d93e\", \"lastName\": \"R\", \"userName\": \"multi_aa6168\", \"firstName\": \"M\"}','be7a915102154b058f851a50f7660c00','sent',1,NULL,'2026-12-09 19:31:54.428','2026-12-09 19:31:54.746'),('84035be4-f8bc-4527-8891-b64dfbe30d72','kafka','ecomjs.user-events','0fd3c05b-ed09-4f38-888a-c295871dadab','UserRegistered','{\"email\": \"multi_e511aa@ecom.local\", \"roles\": [\"Customer\", \"Manager\"], \"userId\": \"0fd3c05b-ed09-4f38-888a-c295871dadab\", \"lastName\": \"R\", \"userName\": \"multi_e511aa\", \"firstName\": \"M\"}','fb20aa4020a5403994f99720acad8a49','sent',1,NULL,'2026-12-09 19:50:32.478','2026-12-09 19:50:32.512'),('a8b6a360-8b67-414b-ac53-48638073513e','kafka','ecomjs.user-events','5063a2ad-b057-4fb3-be9a-ad08b884b8bd','UserRegistered','{\"email\": \"multi_2ec4ce@ecom.local\", \"roles\": [\"Customer\", \"Manager\"], \"userId\": \"5063a2ad-b057-4fb3-be9a-ad08b884b8bd\", \"lastName\": \"R\", \"userName\": \"multi_2ec4ce\", \"firstName\": \"M\"}','e6a410397f4444b98fa8158659bb57fc','sent',1,NULL,'2026-12-09 19:29:57.898','2026-12-09 19:29:58.232'),('b172c28e-8423-47ac-905e-c3b56710cfaa','kafka','ecomjs.user-events','b696283c-429e-4a88-864e-ccb69c742644','UserRegistered','{\"email\": \"sec_e511aa@ecom.local\", \"roles\": [\"Customer\"], \"userId\": \"b696283c-429e-4a88-864e-ccb69c742644\", \"lastName\": \"U\", \"userName\": \"sec_e511aa\", \"firstName\": \"S\"}','b1eea14a04734a4eb1cfdbc65fd3a634','sent',1,NULL,'2026-12-09 19:50:31.237','2026-12-09 19:50:31.252'),('c1992575-6d57-40d6-9e35-e65c22728b82','kafka','ecomjs.user-events','1aa739fe-3e7d-45f3-a9aa-0a8248b7a0a1','UserRegistered','{\"email\": \"sec_7f04dd@ecom.local\", \"roles\": [\"Customer\"], \"userId\": \"1aa739fe-3e7d-45f3-a9aa-0a8248b7a0a1\", \"lastName\": \"U\", \"userName\": \"sec_7f04dd\", \"firstName\": \"S\"}','4fc01928f96b4e5b9fc6bcff1af081bc','sent',1,NULL,'2026-12-09 19:30:14.873','2026-12-09 19:30:15.247'),('cbbcb0df-0e47-49d0-839d-81468e59b3cf','kafka','ecomjs.user-events','f7c5b7f1-61f4-4ddc-8efb-de55aa35912b','UserRegistered','{\"email\": \"cust_4da6f2@ecom.local\", \"roles\": [\"Customer\"], \"userId\": \"f7c5b7f1-61f4-4ddc-8efb-de55aa35912b\", \"lastName\": \"Customer\", \"userName\": \"cust_4da6f2\", \"firstName\": \"Test\"}','080164777f2d4c0d98fdbb022c3846fa','sent',1,NULL,'2026-12-09 19:49:17.008','2026-12-09 19:49:17.321'),('d43fed4c-2683-4757-95e2-ced610a3551c','kafka','ecomjs.user-events','7f6b9b73-0efd-4c0c-8487-e09199744113','UserRegistered','{\"email\": \"sec_aa6168@ecom.local\", \"roles\": [\"Customer\"], \"userId\": \"7f6b9b73-0efd-4c0c-8487-e09199744113\", \"lastName\": \"U\", \"userName\": \"sec_aa6168\", \"firstName\": \"S\"}','46e1488575d8415f809cda7759c59cdc','sent',1,NULL,'2026-12-09 19:31:49.463','2026-12-09 19:31:49.822'),('e3cebba9-94d6-4416-8be5-3f5d3bb501e0','kafka','ecomjs.user-events','7c918ac0-1d09-4726-8ab1-5fa2e4cd86d4','UserRegistered','{\"email\": \"manager1@ecom.local\", \"roles\": [\"Manager\"], \"userId\": \"7c918ac0-1d09-4726-8ab1-5fa2e4cd86d4\", \"lastName\": \"Manager\", \"userName\": \"manager1\", \"firstName\": \"Mona\"}',NULL,'sent',1,NULL,'2026-12-09 19:12:53.353','2026-12-09 19:12:54.318'),('ea6bd9dc-bc11-4780-a55b-ae98b97db713','kafka','ecomjs.user-events','f23f2a8f-2931-491a-8309-1936cfadb407','UserRegistered','{\"email\": \"cust_867768@ecom.local\", \"roles\": [\"Customer\"], \"userId\": \"f23f2a8f-2931-491a-8309-1936cfadb407\", \"lastName\": \"Customer\", \"userName\": \"cust_867768\", \"firstName\": \"Test\"}','e8044fa5abd444578fb0b252016a6bb6','sent',1,NULL,'2026-12-09 19:26:40.529','2026-12-09 19:26:40.783');
/*!40000 ALTER TABLE `ecomjs_outbox` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ecomjs_refresh_tokens`
--

DROP TABLE IF EXISTS `ecomjs_refresh_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_refresh_tokens` (
  `id` char(36) NOT NULL,
  `user_id` char(36) NOT NULL,
  `token_hash` char(64) NOT NULL,
  `client_id` varchar(80) DEFAULT NULL,
  `expires_at` datetime NOT NULL,
  `revoked_at` datetime DEFAULT NULL,
  `replaced_by` char(36) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `ux_rt_hash` (`token_hash`),
  KEY `ix_rt_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_refresh_tokens`
--

LOCK TABLES `ecomjs_refresh_tokens` WRITE;
/*!40000 ALTER TABLE `ecomjs_refresh_tokens` DISABLE KEYS */;
INSERT INTO `ecomjs_refresh_tokens` VALUES ('027ccf55-ef6b-4b4e-a750-8bc614b0971a','1aa739fe-3e7d-45f3-a9aa-0a8248b7a0a1','c85a806d10c0d3cbfddb7ef01392702be270cc0e5f3899dfeac63e239896a0a1',NULL,'2026-12-16 14:00:15','2026-12-09 14:00:15',NULL,'2026-12-09 19:30:15.313'),('0512e60d-cbe8-42dd-9f37-a157c3485ff4','7178da11-7bc1-457c-91d0-424239900202','de21e569e2f9a79dfded60eaed2adc5ba664b249323839fc4d52821340991332',NULL,'2026-12-16 14:06:54',NULL,NULL,'2026-12-09 19:36:54.147'),('08008145-60a1-4f3a-9d70-cd62bc329802','7eff6d41-c256-4095-8d61-9f850d686367','840b7c4fc78792febc571992255bbaa8634dfc35b34d8171bd8c221a94bcd645',NULL,'2026-12-16 14:00:37',NULL,NULL,'2026-12-09 19:30:37.273'),('084fc0f1-ea73-4e72-a954-67d1cf2f8b1b','8dee6c77-e32d-4442-a60d-21ed2019644c','2628efc825223a588d2f2fb42f634765367844732e9ed3e799790ab5b3244a42',NULL,'2026-12-16 13:57:36','2026-12-09 13:57:51',NULL,'2026-12-09 19:27:35.884'),('0943e089-ebd0-4bdd-8201-25d5e3126553','7c918ac0-1d09-4726-8ab1-5fa2e4cd86d4','a9775c5733495026962b6c0bc0c45fe192d6a5545b1725fb1b5bb940492a8c65',NULL,'2026-12-16 13:56:41',NULL,NULL,'2026-12-09 19:26:41.053'),('0b1c185a-dbe1-457f-b5f6-2cbce99f6587','fb4d3a3c-e1a1-4838-9417-3baa2c34ba89','3e6ed174fc7f45bf048073486a87bdb84a86420e5a056d4350084a1265bea22c',NULL,'2026-12-16 13:57:34',NULL,NULL,'2026-12-09 19:27:33.638'),('0cd1e9a5-5a4e-4421-93a1-902d37ea1e82','1aa739fe-3e7d-45f3-a9aa-0a8248b7a0a1','5fe8911468da901e6ce02781581abaa1835c926f47e745b007350194e86e196b',NULL,'2026-12-16 14:00:18',NULL,NULL,'2026-12-09 19:30:18.464'),('11b09b03-e864-467b-8d30-aaf15c43e928','fb4d3a3c-e1a1-4838-9417-3baa2c34ba89','8896c695dd84d5d3b9f9bfdca5a79e64f7a53d9168c4adc887e51fc02730adc2',NULL,'2026-12-16 13:58:53',NULL,NULL,'2026-12-09 19:28:53.399'),('1a260d1f-c8bf-46da-ad6b-21c13405907d','7c918ac0-1d09-4726-8ab1-5fa2e4cd86d4','ab8061fbd3afcd3d1f29a6230da2f32fdb275961e576311fd82eb11cda30b227',NULL,'2026-12-16 14:19:17',NULL,NULL,'2026-12-09 19:49:17.465'),('1d2b28a3-44c8-4cb0-807a-e1091f4aedec','3943a461-e961-4448-9f5b-02579117f309','3771c68e66876c4e58197623537204d14e3674cc0a2e7f2e6ce15106a8d5bf8d',NULL,'2026-12-16 14:06:54',NULL,NULL,'2026-12-09 19:36:54.014'),('1d2b4a95-8614-4ca7-ad20-01c577649cb0','3943a461-e961-4448-9f5b-02579117f309','2738c5b21443364fbe28743acf6027021deccf40bf191b982588fd366181efdd',NULL,'2026-12-16 13:57:35',NULL,NULL,'2026-12-09 19:27:35.289'),('1ef13e3b-e214-47ed-bb8a-e0fc171d6542','3943a461-e961-4448-9f5b-02579117f309','e09e82282e9e8d1883a39c2ae17e957c04b078e032c880451b4090cce96fddab',NULL,'2026-12-16 13:56:41',NULL,NULL,'2026-12-09 19:26:41.177'),('1f65c37a-d98c-4066-b939-9b3941c18868','7f6b9b73-0efd-4c0c-8487-e09199744113','96627f228e32521d0d77e3d8ce236097fd5ed17ca4a21c17c8f8035cd3181e6a',NULL,'2026-12-16 14:01:54',NULL,NULL,'2026-12-09 19:31:53.609'),('26468396-00d1-4548-81c1-1db29ca67a29','3943a461-e961-4448-9f5b-02579117f309','47f6615cbfebe9c739d4ba605b3219080e697fa239d18b37705091b33c733e5c',NULL,'2026-12-16 14:01:47',NULL,NULL,'2026-12-09 19:31:47.285'),('28f9b8fe-ec42-4345-9b04-75cfa37f9a22','b01c601b-d7fe-46e5-99dd-3c1bbfdc4d0d','0c360c6c2eb6cda6afba1b65765953aaeadcb303bd4cc491c0f8ca32f9201806',NULL,'2026-12-16 14:00:20',NULL,NULL,'2026-12-09 19:30:20.189'),('29c80035-ceb7-4774-abb8-d3c0d424c5be','8dee6c77-e32d-4442-a60d-21ed2019644c','f73f9238ab0747338f371ab4d5d2da4f6b4ab9d038a00c52545416623fcf05ef',NULL,'2026-12-16 14:01:49','2026-12-09 14:01:49',NULL,'2026-12-09 19:31:48.953'),('2c0deb9a-faa8-4fbd-a5f1-4747bc3bb8a6','3943a461-e961-4448-9f5b-02579117f309','6f84e632b7dac13f01ac25614ca869fa718e4351d667beb337db6247f5d12c4b',NULL,'2026-12-16 14:00:32',NULL,NULL,'2026-12-09 19:30:31.508'),('2d24f0e6-d919-438a-acb9-61abf7ae3b5a','f23f2a8f-2931-491a-8309-1936cfadb407','514ba2bfa00e5967521f0e5605aa3aaccefc0c36493563a5f2e8c9b4174f3145',NULL,'2026-12-16 13:56:41',NULL,NULL,'2026-12-09 19:26:41.319'),('2d692e78-37d8-42c8-9051-2b95a5c6fa61','b01c601b-d7fe-46e5-99dd-3c1bbfdc4d0d','1bd443c297a174c88d07b90e7459002a61f9302164c76d7be01b244809f03848',NULL,'2026-12-16 14:00:20','2026-12-09 14:00:20',NULL,'2026-12-09 19:30:19.598'),('2da09375-6c54-448c-8da5-0341a33e84dd','3943a461-e961-4448-9f5b-02579117f309','c7dbfba0e88b3d91aedddb8ac932328261d28d8d0a79e1367d4ab934846e31ab','ecom-spa','2026-12-16 14:01:48',NULL,NULL,'2026-12-09 19:31:47.726'),('2e462266-93d0-48ec-9017-a6e2ccf5c10b','fb4d3a3c-e1a1-4838-9417-3baa2c34ba89','31b10e742b004507af935f2b12a3cd53c4df6435505266a21f7a34792c109bf4',NULL,'2026-12-16 14:19:17',NULL,NULL,'2026-12-09 19:49:17.248'),('2f1f30c2-1ac2-484b-8b8c-846e3accb650','3943a461-e961-4448-9f5b-02579117f309','b46d17b410002f75a9b036d0a79c07c31cf07d4b4552aad7e4650fc590ac4da5','ecom-spa','2026-12-16 14:00:13',NULL,NULL,'2026-12-09 19:30:13.202'),('3025ec19-23c3-49c1-bf8e-2b5127871860','3943a461-e961-4448-9f5b-02579117f309','bcc33e2b3824fc19a1423245fb224e782132e2630fcefd59b235969e74b1e38a',NULL,'2026-12-16 14:19:18',NULL,NULL,'2026-12-09 19:49:17.578'),('35903956-fb2c-4f34-9130-874628417dee','c3b00702-1352-485a-8c24-8a3ecb00d93e','2cf146d1a024df4ebfb637fda679335bcbd642654a2258da74e9428989d097bf',NULL,'2026-12-16 14:01:55',NULL,NULL,'2026-12-09 19:31:55.447'),('3703ad90-d401-427a-a1fb-52226e0a3d58','8dee6c77-e32d-4442-a60d-21ed2019644c','91496e185941a8139bd4021a41ca1928812fc0ade5c60ba51e376d5ff6ef62b1',NULL,'2026-12-16 13:59:53','2026-12-09 13:59:53',NULL,'2026-12-09 19:29:53.026'),('37e85c08-1c30-4ba8-b5d7-3b76400f2152','7f6b9b73-0efd-4c0c-8487-e09199744113','c4d84fe0edeaa7eb11d164df9f70d9b219906e5f3c146975664c8eaea23bf5a8',NULL,'2026-12-16 14:01:50','2026-12-09 14:01:50',NULL,'2026-12-09 19:31:50.033'),('38b6ed5b-7abf-4573-b79a-f3f352eda9ee','3943a461-e961-4448-9f5b-02579117f309','587c594f47d692c00eec27ddb5e2bc6b71f4bee1db976c1821afa79fccfc4890','ecom-spa','2026-12-16 14:00:13','2026-12-09 14:00:13','2f1f30c2-1ac2-484b-8b8c-846e3accb650','2026-12-09 19:30:13.098'),('3d2b18af-6e11-4f1c-9914-f171289a2952','7c918ac0-1d09-4726-8ab1-5fa2e4cd86d4','3a1baac8320aae6073f260f8dd2ab13fcb232e552c08d9bfb9a1f3fb87f5f73c',NULL,'2026-12-16 14:00:31',NULL,NULL,'2026-12-09 19:30:31.006'),('3db64f81-8372-41ee-95d2-b57b3e466035','7c918ac0-1d09-4726-8ab1-5fa2e4cd86d4','da6ad440cbb8cfa50aa6326a373f2bb3fd48b7c2789c1e8755ff60f032352278',NULL,'2026-12-16 14:20:31',NULL,NULL,'2026-12-09 19:50:30.572'),('3efe923f-4d74-4c67-a524-b392ff87b32a','7c918ac0-1d09-4726-8ab1-5fa2e4cd86d4','bae616f8f79b0b3e8482d46c7077913ee87d2f8de1aa6bae17f31e62c28473e8',NULL,'2026-12-16 14:00:13',NULL,NULL,'2026-12-09 19:30:12.531'),('408c6399-611b-4a9f-84b4-2938e3036ae2','0fd3c05b-ed09-4f38-888a-c295871dadab','76cf58e73d3b482b6e777b3028841b97093e6595c4d22fad642039c31ba41c16',NULL,'2026-12-16 14:20:33','2026-12-09 14:20:33',NULL,'2026-12-09 19:50:32.615'),('41c677b8-94c8-459d-9b23-cd04da8c27ac','8dee6c77-e32d-4442-a60d-21ed2019644c','17772f5e02ce79396f1aa8671ab50f728b38ab27e533591a4183b7b2271077cc',NULL,'2026-12-16 13:56:41','2026-12-09 13:56:55',NULL,'2026-12-09 19:26:41.292'),('42c6d245-ea97-4a0e-9aff-97a868126fb1','fb4d3a3c-e1a1-4838-9417-3baa2c34ba89','40d33c99cc162a0dae9e25e69747fd508448c3f4b269a8abc6dcc6a87620051d',NULL,'2026-12-16 13:43:00',NULL,NULL,'2026-12-09 19:12:59.703'),('48e028ab-2191-4b0d-91f9-f38dbb4cad8c','8dee6c77-e32d-4442-a60d-21ed2019644c','cbc1424b1db9d13741d48f2acd53bb506b64d663a7ed4cb16247823582d46dc0',NULL,'2026-12-16 14:01:48','2026-12-09 14:01:49',NULL,'2026-12-09 19:31:48.429'),('49a0bd73-eb6b-412d-a028-8c190cfdfbd4','3943a461-e961-4448-9f5b-02579117f309','ffc1a2f2c6aeda6678b482ab47f8d6d93162ba1286baceedb9cfe7064ae77900',NULL,'2026-12-16 13:55:40',NULL,NULL,'2026-12-09 19:25:39.897'),('4a7740c0-d1fe-4838-986a-128a7c2a29ef','f7c5b7f1-61f4-4ddc-8efb-de55aa35912b','d5cecca45d717584d5835419eb2cf6cba824de487338004f873b69cedb6cd4c6',NULL,'2026-12-16 14:19:17','2026-12-09 14:19:18','d05e6673-8fbd-40be-bb3f-8ff172daa139','2026-12-09 19:49:17.141'),('4bf7f3fe-be01-42ee-a0c9-8ff22c78b920','1aa739fe-3e7d-45f3-a9aa-0a8248b7a0a1','420215b3e55d9024a3aa56d794d614b28b86ca35a7e251e39475544c6684eb24',NULL,'2026-12-16 14:00:15','2026-12-09 14:00:15','027ccf55-ef6b-4b4e-a750-8bc614b0971a','2026-12-09 19:30:15.278'),('4c580f0c-5e94-43e7-b83c-0299ef504141','3943a461-e961-4448-9f5b-02579117f309','1ae4de975877d281d6a089153a1674e27ab42972066d6ef3d97e9ea7accd72ff',NULL,'2026-12-16 14:00:13',NULL,NULL,'2026-12-09 19:30:12.855'),('4d9d0bb2-cbc0-41c5-9e83-41c25b7d0931','fb4d3a3c-e1a1-4838-9417-3baa2c34ba89','092f3be688761cd5c75d0dc42ca3ba313d7e9d860e75ed5561bb871a3913b018',NULL,'2026-12-16 13:59:00',NULL,NULL,'2026-12-09 19:28:59.603'),('517e23fe-dca7-4d9f-b4a5-346e0efd0321','5063a2ad-b057-4fb3-be9a-ad08b884b8bd','6d7eec7fc486cba06b7085bddef4d12c1ff726bba9979eee4bd4067bed112eab',NULL,'2026-12-16 13:59:59',NULL,NULL,'2026-12-09 19:29:58.881'),('53652028-eb1d-4a8f-b810-e153322e0ce1','659316ca-ab72-44fe-a841-28310cd1a006','f0998eda29b52ceb6394927d60efd75c6796f7f767d8542498633ba01bb4a84b',NULL,'2026-12-16 13:55:21','2026-12-09 13:55:22','d0e91536-4df0-48c5-8703-72ea127a84f6','2026-12-09 19:25:21.361'),('53cd82f6-7a20-41a0-b276-8efeb5df1b4a','8dee6c77-e32d-4442-a60d-21ed2019644c','aebe1c48ff0c3af4b96bf0924b92c2f4f6741b76034e88f3e6c439de1f2cc81d',NULL,'2026-12-16 14:20:31','2026-12-09 14:20:31',NULL,'2026-12-09 19:50:30.989'),('54d899ad-3ca5-4ae8-bc86-6ef0d15b98a6','d238379e-35a6-43d4-8ca7-bb3f672a785f','c1c4713bfc56e88356f46c9a1b8ecb6f491376e603b09913057276bd169fdc55',NULL,'2026-12-16 13:59:57',NULL,NULL,'2026-12-09 19:29:56.831'),('5719aeab-f9a6-4ed7-8cdc-f5089521d25a','b696283c-429e-4a88-864e-ccb69c742644','194cc980190efd15f28d57aa0b25368010a03f6a42073436e9b760c72f4564fb',NULL,'2026-12-16 14:20:32',NULL,NULL,'2026-12-09 19:50:32.263'),('5a040f89-8a6f-49b1-8a68-3ea74397eb4e','fb4d3a3c-e1a1-4838-9417-3baa2c34ba89','ecfc9f7012f0d3324fe13cd48880713b5432345ad8f8fc8632d3c5fe8f1de8e3',NULL,'2026-12-16 13:59:51',NULL,NULL,'2026-12-09 19:29:50.739'),('5b8a2778-d7b9-46e3-b3e5-1f70ad289a1a','fb4d3a3c-e1a1-4838-9417-3baa2c34ba89','098893d8b3b2fbb1d57db0b6aca1b0de799668a23b997dce291867bd5b1e01f2',NULL,'2026-12-16 13:55:21',NULL,NULL,'2026-12-09 19:25:21.466'),('5c49db87-8684-462a-8528-31344e28b2f8','7c918ac0-1d09-4726-8ab1-5fa2e4cd86d4','e3963e2ee39b1534114d03643764c91839e002bf650cd8cd37aeb8205329612a',NULL,'2026-12-16 14:06:54',NULL,NULL,'2026-12-09 19:36:53.910'),('601bfd12-3757-4555-83ba-9570a1c41cc8','8dee6c77-e32d-4442-a60d-21ed2019644c','b8b46a693e71330beca3cdb809e7235502bc982d95cd3321062e6afb74cee6a6',NULL,'2026-12-16 14:19:18','2026-12-09 14:19:30',NULL,'2026-12-09 19:49:17.684'),('61c3e300-18e1-423c-bce9-9b21d8e27105','7178da11-7bc1-457c-91d0-424239900202','21872988826bab64a2015da788101e8021ddbdaadbf54acb10078a628d95952c',NULL,'2026-12-16 14:06:54','2026-12-09 14:06:54','0512e60d-cbe8-42dd-9f37-a157c3485ff4','2026-12-09 19:36:53.593'),('646807f6-d2c8-47e9-833f-499c938bc38c','fb4d3a3c-e1a1-4838-9417-3baa2c34ba89','57fac28410c88c5fb40656fc50dc92af99e0dd4d9fc735e973efab504024fc3a',NULL,'2026-12-16 13:56:41',NULL,NULL,'2026-12-09 19:26:40.809'),('658bf0b1-cb3c-4193-885c-ca742d21dff6','3943a461-e961-4448-9f5b-02579117f309','2a90b511b7e0d11681450a88bc98c44b48e8f560072c49b989bab44668692c79',NULL,'2026-12-16 13:59:52',NULL,NULL,'2026-12-09 19:29:51.507'),('6906f711-2ba6-4c84-8a40-be813cf5551a','7c918ac0-1d09-4726-8ab1-5fa2e4cd86d4','b2de27724d11dce8000d518a3e22592b15c5188aff7fe06a20eaf502c1b8d9a2',NULL,'2026-12-16 13:59:51',NULL,NULL,'2026-12-09 19:29:51.146'),('6a808536-d94f-4924-abd8-627fa18d06f0','fb4d3a3c-e1a1-4838-9417-3baa2c34ba89','f49d311f08f817a09838756127ddd961e8e8bc1fec2c2f21bfead7bc04d8516b',NULL,'2026-12-16 14:06:54',NULL,NULL,'2026-12-09 19:36:53.701'),('6b62aa90-07b6-416a-aaf5-a4a67b905037','3943a461-e961-4448-9f5b-02579117f309','f848ca5591c24519793d0729cfe74010b0a923902bf94bc84f19e85aa5c0766c',NULL,'2026-12-16 13:55:22',NULL,NULL,'2026-12-09 19:25:21.793'),('6ef8b4fb-6c79-427b-9f74-e57a0e12d4f5','8dee6c77-e32d-4442-a60d-21ed2019644c','cbe8506e645965ab7cff504f1000c436a9bfffe8aafcb448e32f681c14592629',NULL,'2026-12-16 13:59:52','2026-12-09 13:59:53',NULL,'2026-12-09 19:29:52.485'),('76663a1a-b65c-4763-9021-e6b748994a58','0fd3c05b-ed09-4f38-888a-c295871dadab','8a8937bab5e46097da2a1b6358d2274b9f39bc7fd1940c4e32b9e895f1de5efa',NULL,'2026-12-16 14:20:33',NULL,NULL,'2026-12-09 19:50:32.784'),('76e1ad15-c6c0-48ef-92c9-b218f9aee0e6','7eff6d41-c256-4095-8d61-9f850d686367','f5d3b7cd45835d6c7f38fb25003c97907ec3c004e4bb1d4c7a65d860b423053c',NULL,'2026-12-16 14:00:34','2026-12-09 14:00:34','d681eda7-edb3-4b12-9527-c4f4c2ae105b','2026-12-09 19:30:34.229'),('77090bdc-ed7d-43f8-8a6a-a3820d9e22f1','fb4d3a3c-e1a1-4838-9417-3baa2c34ba89','b71338d09dc4f8fa55e855f2b53a87badf0dcbba7ec13d95d95c470cdff2b817',NULL,'2026-12-16 14:00:30',NULL,NULL,'2026-12-09 19:30:30.443'),('80ce19f4-01f1-4cd1-bfe6-7d0a609e28b7','b696283c-429e-4a88-864e-ccb69c742644','65325312f24521b1e0ed5ee078ffcec270d60e7245c14971500aaea6982b427d',NULL,'2026-12-16 14:20:31','2026-12-09 14:20:31','e1e12842-c60b-434d-93b6-cb2e4cf09d13','2026-12-09 19:50:31.351'),('813e2d65-ff9c-4f39-ab3e-7ae02471950c','3943a461-e961-4448-9f5b-02579117f309','08a7b6fb2c8363798b3545bd902232645cfa4923d8b6e08e104854c51377df06','ecom-spa','2026-12-16 14:00:32',NULL,NULL,'2026-12-09 19:30:32.014'),('81965ca1-b8fd-4a76-aecb-3c007d491948','fb4d3a3c-e1a1-4838-9417-3baa2c34ba89','56a33f84aabf3fb55ca56271244315fe68bd791e5e75088737b3095e9b10fb9a',NULL,'2026-12-16 14:01:46',NULL,NULL,'2026-12-09 19:31:46.358'),('87e1219b-ec83-46d5-aeb1-b693b08f1d95','3943a461-e961-4448-9f5b-02579117f309','8d833cd66245704e3ee55987603030927c5bc9df6d1cdfa458dfc0db9a6a5a7d',NULL,'2026-12-16 14:20:31',NULL,NULL,'2026-12-09 19:50:30.677'),('8bda22e6-18ce-400a-a1ca-9e2d55c91d97','fb4d3a3c-e1a1-4838-9417-3baa2c34ba89','992ba83f3891e58e1b805cdf383f5132a554df5b205a0d8f29b53cd6fc380486',NULL,'2026-12-16 13:55:40',NULL,NULL,'2026-12-09 19:25:39.586'),('8e30d690-1040-443f-aab1-24e5b34d96ab','1aa739fe-3e7d-45f3-a9aa-0a8248b7a0a1','bb748c0883fc6a10f9124408665d2cc773d974faad7f764685afa7cdc2ca46e8',NULL,'2026-12-16 14:00:18',NULL,NULL,'2026-12-09 19:30:18.031'),('93900269-4361-4016-9bf8-634ca6a7bafa','7c918ac0-1d09-4726-8ab1-5fa2e4cd86d4','3d3e4684a6333e7fbc28c722e19391d70b7aa19eb52ed80801e239895535d683',NULL,'2026-12-16 13:55:22',NULL,NULL,'2026-12-09 19:25:21.687'),('9b54e172-7f02-4b0c-963d-c3fb812505fb','7c918ac0-1d09-4726-8ab1-5fa2e4cd86d4','4823532d0ee861eeaeabeb719c3ecd4ecbd646e898799040a9b906be76861ae4',NULL,'2026-12-16 14:01:47',NULL,NULL,'2026-12-09 19:31:46.836'),('a0748c61-8446-4c1a-a352-65f0854db114','e238990e-8906-4e71-83ed-714280e0d180','1746d301c9c73e022d0c797b6e24bff85ce23c65ad0654fc3a2dcfe56509eb7f',NULL,'2026-12-16 13:57:33','2026-12-09 13:57:36','cee0a7f7-fba5-4e6c-a121-ac38ab0fc5ef','2026-12-09 19:27:33.162'),('a77a174f-bfa2-4175-bc28-a8735af48c16','fb4d3a3c-e1a1-4838-9417-3baa2c34ba89','904bcdf7b192c7ada261f0f79e6172624e808c6189e2a1cc23a40223fe3b2fd1',NULL,'2026-12-16 14:00:12',NULL,NULL,'2026-12-09 19:30:12.156'),('a93ed563-3947-48fa-b2e9-b85b2eaffd57','d238379e-35a6-43d4-8ca7-bb3f672a785f','d6d7c9fefce93e96ec3648a7ddd2bd178cfd1bf2e616d1da3cd2e07fe4c3628c',NULL,'2026-12-16 13:59:57',NULL,NULL,'2026-12-09 19:29:57.201'),('b0bfeee2-12cf-442a-b38a-a4bbf9c59977','8dee6c77-e32d-4442-a60d-21ed2019644c','8401da0bdce352d0a70fe40bc75be9928add16c4838c4832c828c8a06a98a3a3',NULL,'2026-12-16 14:20:31','2026-12-09 14:20:31',NULL,'2026-12-09 19:50:31.114'),('b1f338e0-5304-468d-bbd5-65cd5af9b682','b696283c-429e-4a88-864e-ccb69c742644','d9fc4c293d3acad51e0021ed076e617535f470e2b2646afac6b7c650eb868c77',NULL,'2026-12-16 14:20:32',NULL,NULL,'2026-12-09 19:50:32.149'),('b61d163b-1893-4463-9db9-b4969818d14a','3943a461-e961-4448-9f5b-02579117f309','5f816dfb806470511560aa6f48fe40328e5c52a7727ca36ab4addb9d61325576','ecom-spa','2026-12-16 13:59:52','2026-12-09 13:59:52','e59aeafd-1f8c-49a2-92d3-56bf877fd1ba','2026-12-09 19:29:51.794'),('c02e4b0b-b12b-456a-bce2-e8696aabb961','d238379e-35a6-43d4-8ca7-bb3f672a785f','288a402ca6c51bad9691aac7436f744fc0911b0236ad2729fa25690ffe71ae1b',NULL,'2026-12-16 13:59:54','2026-12-09 13:59:54',NULL,'2026-12-09 19:29:53.933'),('c1012868-09ca-47d0-8cd1-136dd9e94541','8dee6c77-e32d-4442-a60d-21ed2019644c','8ac924e7d81fc5940cfeb478e7c62e2beafee15f956f2b0933941e2918e1211e',NULL,'2026-12-16 14:06:54','2026-12-09 14:07:08',NULL,'2026-12-09 19:36:54.117'),('c3995944-db59-4e83-9c30-204af078b843','3943a461-e961-4448-9f5b-02579117f309','44139a83dd6a800eba4efdecf90f1cebc75b5d78b0cd59c387380600ad3b35b6','ecom-spa','2026-12-16 14:00:32','2026-12-09 14:00:32','813e2d65-ff9c-4f39-ab3e-7ae02471950c','2026-12-09 19:30:31.926'),('ca5072d0-752e-4d3f-9541-549f64e2b6c6','7f6b9b73-0efd-4c0c-8487-e09199744113','87a0f7dd505af5e931f40e8598ebb07781059e9784d697a73ff908eb44ae649d',NULL,'2026-12-16 14:01:50','2026-12-09 14:01:50','37e85c08-1c30-4ba8-b5d7-3b76400f2152','2026-12-09 19:31:50.000'),('cee0a7f7-fba5-4e6c-a121-ac38ab0fc5ef','e238990e-8906-4e71-83ed-714280e0d180','72a19f979da31dd6abd45dbea8f4e6bde7de85b4c398297606a68980eb8db5d5',NULL,'2026-12-16 13:57:36',NULL,NULL,'2026-12-09 19:27:36.041'),('cf679814-a7b3-4d2b-a26a-81bfeeede7e6','5063a2ad-b057-4fb3-be9a-ad08b884b8bd','ba7a5601b1680a8f44060e1ff57755263b40c3548470817d16655ea7309421e0',NULL,'2026-12-16 13:59:58','2026-12-09 13:59:58',NULL,'2026-12-09 19:29:58.307'),('d05e6673-8fbd-40be-bb3f-8ff172daa139','f7c5b7f1-61f4-4ddc-8efb-de55aa35912b','d153960a055cf82058228a7687b6610556408e01cab5ef89849e63f9b6b0f1a4',NULL,'2026-12-16 14:19:18',NULL,NULL,'2026-12-09 19:49:17.733'),('d0e91536-4df0-48c5-8703-72ea127a84f6','659316ca-ab72-44fe-a841-28310cd1a006','83e89104501a71cffc06e84af12cf5ab67d55f4df786ad6cddf02482b0099d39',NULL,'2026-12-16 13:55:22',NULL,NULL,'2026-12-09 19:25:21.945'),('d278f7dd-5b8d-44ec-ad00-22a0071379ff','1520deca-66c1-4043-8c64-7521a95e7e9f','8747e1bf4bb21af2f4a3ecd2dea1a2900aae265e474805069148cc20524aa850',NULL,'2026-12-16 13:55:40',NULL,NULL,'2026-12-09 19:25:40.038'),('d39454e8-c27d-4c4a-9593-a3ba668bb303','7c918ac0-1d09-4726-8ab1-5fa2e4cd86d4','4bbe3a4214c53c204a792afc64cbb31c228bd5332f11cb877ee07c2517d70d5c',NULL,'2026-12-16 13:57:35',NULL,NULL,'2026-12-09 19:27:34.756'),('d4287654-a6a8-4bfe-b645-a62b0bc9bb47','3943a461-e961-4448-9f5b-02579117f309','4d20790f321c3c448ef98bd5c52e5f203b3f808b1d95834a8812e49f1aecd1a5','ecom-spa','2026-12-16 14:01:48','2026-12-09 14:01:48','2da09375-6c54-448c-8da5-0341a33e84dd','2026-12-09 19:31:47.629'),('d681eda7-edb3-4b12-9527-c4f4c2ae105b','7eff6d41-c256-4095-8d61-9f850d686367','2459d1f84bde1147fe9d2ced0f97ef1b02511986f0f162a32ca0ce2ee3912933',NULL,'2026-12-16 14:00:34','2026-12-09 14:00:34',NULL,'2026-12-09 19:30:34.260'),('da594988-63e4-4cae-a44e-60aab1c3871e','8dee6c77-e32d-4442-a60d-21ed2019644c','3d5cbe1fe616d847530bac0c9d4a9e59626a8829cd8cda32ffc597b75b40d116',NULL,'2026-12-16 14:00:33','2026-12-09 14:00:33',NULL,'2026-12-09 19:30:33.321'),('e0f8c0be-a25e-4590-bf7d-043b317f6edb','7f6b9b73-0efd-4c0c-8487-e09199744113','ca93e37719a0ec77c047dd5f74ca59fcebf7ecc8599f662bf69e944475b8b0aa',NULL,'2026-12-16 14:01:53',NULL,NULL,'2026-12-09 19:31:53.216'),('e140c73a-8798-4de5-b7c8-d7a4a3f696ff','3943a461-e961-4448-9f5b-02579117f309','b0f1061d413438739ce254cccd87b1d1d8003e399ddca92b368ef4489f6d4e80','ecom-spa','2026-12-16 14:20:31',NULL,NULL,'2026-12-09 19:50:30.799'),('e1e12842-c60b-434d-93b6-cb2e4cf09d13','b696283c-429e-4a88-864e-ccb69c742644','13748b6eb2ceb31c4307ea13914f6338070d0b42398ed8b743fd0f7c14bc9423',NULL,'2026-12-16 14:20:31','2026-12-09 14:20:31',NULL,'2026-12-09 19:50:31.362'),('e59aeafd-1f8c-49a2-92d3-56bf877fd1ba','3943a461-e961-4448-9f5b-02579117f309','069a7df150e271253d5d2d843e867229d4009fbb5f221aa66ab01ea747647c20','ecom-spa','2026-12-16 13:59:52',NULL,NULL,'2026-12-09 19:29:51.859'),('e7a35e5e-112d-4426-8a15-adcd374334bb','c3b00702-1352-485a-8c24-8a3ecb00d93e','a9a50c3321f079bcc265d7a5d1d0e4df8fc3fc60b3d37f2f8fb20ca2fad229a0',NULL,'2026-12-16 14:01:55','2026-12-09 14:01:55',NULL,'2026-12-09 19:31:54.893'),('e95bf048-2174-448f-913b-ca11caab3d65','3943a461-e961-4448-9f5b-02579117f309','1cebb6d436e712ac90dab63352d3821560d3ca190367a3df5049d740fcc79bf4','ecom-spa','2026-12-16 14:20:31','2026-12-09 14:20:31','e140c73a-8798-4de5-b7c8-d7a4a3f696ff','2026-12-09 19:50:30.776'),('ea5105d3-217a-467a-94d6-ad3f7eb4df3a','8dee6c77-e32d-4442-a60d-21ed2019644c','586dbfb61392e3bde3b54028e8bb5bbb6422ecfdb5b4f2db4e630e1b752e3d69',NULL,'2026-12-16 14:00:14','2026-12-09 14:00:14',NULL,'2026-12-09 19:30:13.806'),('ebf1ea66-c496-4628-8894-cfd63c63d653','d238379e-35a6-43d4-8ca7-bb3f672a785f','24ad2d06764e5cd40d31b92da025062b6003f0e1f2a62d8955524564ee6f9929',NULL,'2026-12-16 13:59:54','2026-12-09 13:59:54','c02e4b0b-b12b-456a-bce2-e8696aabb961','2026-12-09 19:29:53.901'),('eec38480-2f84-4213-b0ff-e0dfff092237','fb4d3a3c-e1a1-4838-9417-3baa2c34ba89','54c0f0b512280aa33a2a7b9e97475f9df8934ff708d4e53ab1a52dbc9fdbe0b0',NULL,'2026-12-16 13:47:38',NULL,NULL,'2026-12-09 19:17:38.454'),('efcd7a87-39a6-4ee9-93b6-7deb494e9910','1520deca-66c1-4043-8c64-7521a95e7e9f','3836ac9dbb3dfdbc06a9896e3f39940602dc2b2b0d8c15dd450003fc729cace3',NULL,'2026-12-16 13:55:39','2026-12-09 13:55:40','d278f7dd-5b8d-44ec-ad00-22a0071379ff','2026-12-09 19:25:39.482'),('f1320d3b-5f36-4bf7-9718-847388fb08ab','8dee6c77-e32d-4442-a60d-21ed2019644c','13843e2b6921d857ca6fa28b665952ae36c33e7c6a5f0ee8d5d67ed65b598ba7',NULL,'2026-12-16 14:00:14','2026-12-09 14:00:14',NULL,'2026-12-09 19:30:14.356'),('f1ccbe30-a2e5-49c7-b79b-9c7b1394e1f3','8dee6c77-e32d-4442-a60d-21ed2019644c','310f99edff3b40fe13c224f9144eb941181ab9553d0d8bfb1b31660dc1e010dd',NULL,'2026-12-16 13:55:40','2026-12-09 13:56:25',NULL,'2026-12-09 19:25:40.001'),('f49d5c7f-4eed-4795-8529-199725bf9fe8','fb4d3a3c-e1a1-4838-9417-3baa2c34ba89','b8d739e670669fb059f7a32c3fd0e5481c6cd1ed548cd2b7a21557e67ae016b9',NULL,'2026-12-16 14:20:30',NULL,NULL,'2026-12-09 19:50:30.456'),('f4da7efc-d631-4ed6-af88-2533ef1068a2','8dee6c77-e32d-4442-a60d-21ed2019644c','73075a7d3b9a9636fbe9ca284d995d716f61f219812649cd21d7a68edcbad8c8',NULL,'2026-12-16 13:55:22','2026-12-09 13:56:25',NULL,'2026-12-09 19:25:21.897'),('f557511b-bafb-4263-ab96-72fbc262b8b3','8dee6c77-e32d-4442-a60d-21ed2019644c','229a65e13760523f4da5f54417e1df60eeb85a27ab75cb77b5537fa8879d639e',NULL,'2026-12-16 14:00:33','2026-12-09 14:00:33',NULL,'2026-12-09 19:30:32.740'),('f92af50c-6c00-45aa-98fe-bcb2e17d2258','7c918ac0-1d09-4726-8ab1-5fa2e4cd86d4','c1eb894b54eda3a778adebad79ad422ad30dacdc75623d642db33278ceacde27',NULL,'2026-12-16 13:55:40',NULL,NULL,'2026-12-09 19:25:39.792'),('faaf9085-f2d1-4f9c-8883-82084ecb2b8d','f23f2a8f-2931-491a-8309-1936cfadb407','f8b9794b3ac023fd1763bd7820b61266dd4692960fafab3789375b6d489f833c',NULL,'2026-12-16 13:56:41','2026-12-09 13:56:41','2d24f0e6-d919-438a-acb9-61abf7ae3b5a','2026-12-09 19:26:40.671');
/*!40000 ALTER TABLE `ecomjs_refresh_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ecomjs_roles`
--

DROP TABLE IF EXISTS `ecomjs_roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_roles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(40) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_roles`
--

LOCK TABLES `ecomjs_roles` WRITE;
/*!40000 ALTER TABLE `ecomjs_roles` DISABLE KEYS */;
INSERT INTO `ecomjs_roles` VALUES (1,'Admin'),(3,'Customer'),(2,'Manager');
/*!40000 ALTER TABLE `ecomjs_roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ecomjs_user_roles`
--

DROP TABLE IF EXISTS `ecomjs_user_roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_user_roles` (
  `user_id` char(36) NOT NULL,
  `role_id` int NOT NULL,
  PRIMARY KEY (`user_id`,`role_id`),
  KEY `fk_ur_role` (`role_id`),
  CONSTRAINT `fk_ur_role` FOREIGN KEY (`role_id`) REFERENCES `ecomjs_roles` (`id`),
  CONSTRAINT `fk_ur_user` FOREIGN KEY (`user_id`) REFERENCES `ecomjs_users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_user_roles`
--

LOCK TABLES `ecomjs_user_roles` WRITE;
/*!40000 ALTER TABLE `ecomjs_user_roles` DISABLE KEYS */;
INSERT INTO `ecomjs_user_roles` VALUES ('0fd3c05b-ed09-4f38-888a-c295871dadab',1),('5063a2ad-b057-4fb3-be9a-ad08b884b8bd',1),('b01c601b-d7fe-46e5-99dd-3c1bbfdc4d0d',1),('c3b00702-1352-485a-8c24-8a3ecb00d93e',1),('d422f3e3-4413-4bdd-8d9e-24e08da73a73',1),('fb4d3a3c-e1a1-4838-9417-3baa2c34ba89',1),('0fd3c05b-ed09-4f38-888a-c295871dadab',2),('5063a2ad-b057-4fb3-be9a-ad08b884b8bd',2),('7c918ac0-1d09-4726-8ab1-5fa2e4cd86d4',2),('b01c601b-d7fe-46e5-99dd-3c1bbfdc4d0d',2),('c3b00702-1352-485a-8c24-8a3ecb00d93e',2),('0fd3c05b-ed09-4f38-888a-c295871dadab',3),('1520deca-66c1-4043-8c64-7521a95e7e9f',3),('1aa739fe-3e7d-45f3-a9aa-0a8248b7a0a1',3),('3943a461-e961-4448-9f5b-02579117f309',3),('5063a2ad-b057-4fb3-be9a-ad08b884b8bd',3),('659316ca-ab72-44fe-a841-28310cd1a006',3),('7178da11-7bc1-457c-91d0-424239900202',3),('7eff6d41-c256-4095-8d61-9f850d686367',3),('7f6b9b73-0efd-4c0c-8487-e09199744113',3),('8dee6c77-e32d-4442-a60d-21ed2019644c',3),('b01c601b-d7fe-46e5-99dd-3c1bbfdc4d0d',3),('b696283c-429e-4a88-864e-ccb69c742644',3),('c3b00702-1352-485a-8c24-8a3ecb00d93e',3),('d238379e-35a6-43d4-8ca7-bb3f672a785f',3),('e238990e-8906-4e71-83ed-714280e0d180',3),('f23f2a8f-2931-491a-8309-1936cfadb407',3),('f7c5b7f1-61f4-4ddc-8efb-de55aa35912b',3);
/*!40000 ALTER TABLE `ecomjs_user_roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ecomjs_user_tokens`
--

DROP TABLE IF EXISTS `ecomjs_user_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_user_tokens` (
  `id` char(36) NOT NULL,
  `user_id` char(36) NOT NULL,
  `purpose` varchar(30) NOT NULL,
  `token_hash` char(64) NOT NULL,
  `expires_at` datetime NOT NULL,
  `used_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_ut_user` (`user_id`,`purpose`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_user_tokens`
--

LOCK TABLES `ecomjs_user_tokens` WRITE;
/*!40000 ALTER TABLE `ecomjs_user_tokens` DISABLE KEYS */;
INSERT INTO `ecomjs_user_tokens` VALUES ('009da80a-a8fb-4fed-a525-f887f14d2e37','7eff6d41-c256-4095-8d61-9f850d686367','password-reset','8283723f717441a69a15ed4390a46b60b5d4165abf5e8dbf4022d3adec36ae23','2026-12-09 14:30:36','2026-12-09 14:00:36'),('0b0d496b-952d-448c-88f7-71010ff45201','d238379e-35a6-43d4-8ca7-bb3f672a785f','password-reset','ee527b4c7c21438011fcb6609baf7d1b80448cb12c874236cf04de3154f6af4a','2026-12-09 14:29:56','2026-12-09 13:59:56'),('2746a5ae-1acf-4f09-b740-d187092044b2','e238990e-8906-4e71-83ed-714280e0d180','email-confirm','089fb37bd0dad4d806f6f3cb5377b29545ad43eeeaa8ebb0844fede90ada3cf9','2026-12-10 13:57:33',NULL),('464bdea8-5c35-42b2-a814-ae7bb0dc07e4','f7c5b7f1-61f4-4ddc-8efb-de55aa35912b','email-confirm','4db82b6e0dc79822769496e7e6794ef165ca91fb4aaf481ba0d43f37e24ba1e7','2026-12-10 14:19:17',NULL),('46a6958e-2e1c-4db3-b5ae-d0d6fd3e1ed8','7f6b9b73-0efd-4c0c-8487-e09199744113','password-reset','fea8c4eb494b578a710a50b5fa1ee39504dd6188ed42d759a900dc84e9055d3f','2026-12-09 14:31:52','2026-12-09 14:01:52'),('4a827059-b51d-4715-b0a0-f979a4facdb8','b696283c-429e-4a88-864e-ccb69c742644','password-reset','fbcbcb4d318bf15c0bc88499fa0135b7337d5471edbd5b13be7c02c04a45956b','2026-12-09 14:50:32','2026-12-09 14:20:32'),('4c693304-d7c0-4542-b787-8f6003c6428e','7eff6d41-c256-4095-8d61-9f850d686367','email-confirm','a8df31a7b5e774bc879e7b7f419ae3961d60d1e245ce1e5902eb25db55c03316','2026-12-10 14:00:34',NULL),('5716dec7-a2eb-4a84-8e52-812e4d26a34b','7eff6d41-c256-4095-8d61-9f850d686367','password-reset','11d3e68663c39412ad4b6d4af561192cadb5a8ecb07eb81153a5bccc2d03e8b7','2026-12-09 14:30:37','2026-12-09 14:00:37'),('6f3d306e-977d-4ffe-89e4-081bc9c6a35d','1520deca-66c1-4043-8c64-7521a95e7e9f','email-confirm','ce9a248126fc83c025065df8f6e3788c51c540fa2bd01ac70c8549160569eb07','2026-12-10 13:55:39',NULL),('738fbd5d-c557-4f33-bf48-e4a4a5853747','7178da11-7bc1-457c-91d0-424239900202','email-confirm','05bb3790fae9d2b620cbb1c31e19259847ded9f01f93f0a1354f82170d667278','2026-12-10 14:06:53',NULL),('776a55fb-807c-4942-9262-0adaeb11be52','659316ca-ab72-44fe-a841-28310cd1a006','email-confirm','4379c77b2bf174fb46933aee6d1cd580e7ba8cb6fcfb4dfd3fc66affaf4dc03f','2026-12-10 13:55:21',NULL),('79d76a26-2f65-4ea8-b96a-f394c5e94ca8','7f6b9b73-0efd-4c0c-8487-e09199744113','password-reset','937bf50cab070a3ed2bc4b6868f2c8b2fc821c5a316339f94a56a6d342bcded0','2026-12-09 14:31:52','2026-12-09 14:01:52'),('97afc222-6457-49d5-abd3-531c8decba46','1aa739fe-3e7d-45f3-a9aa-0a8248b7a0a1','password-reset','09da211c5817b61cd159c16a34a97d522063cf35c5c55e18cf544753669b50c3','2026-12-09 14:30:17','2026-12-09 14:00:17'),('9ea9b7a3-d94f-47a5-b12a-edb9b35b3ffc','f23f2a8f-2931-491a-8309-1936cfadb407','email-confirm','812c82a320c647979975a23b441cfd53810e2de5d82fbad7cabfcce304541377','2026-12-10 13:56:41',NULL),('a3ae84f1-4a34-4ecb-bbed-798dd44e66c3','b696283c-429e-4a88-864e-ccb69c742644','email-confirm','58af492383efa672c3d84b41da2b5277aa98d85fe37ff9d339164283e0b7ab83','2026-12-10 14:20:31',NULL),('b1108162-06c7-4732-9265-0075f82cde56','7f6b9b73-0efd-4c0c-8487-e09199744113','email-confirm','112cbbaf8af3da5b077f15418abc84ec29bd72239370de7851efe4a44195d90a','2026-12-10 14:01:49',NULL),('cd60ec33-a2d6-47e7-a2f5-455a9e1a6555','d238379e-35a6-43d4-8ca7-bb3f672a785f','email-confirm','2cd47443c592765e07db99963fe7219fe743f1111bb92b93c40ff0a98e9d7603','2026-12-10 13:59:53',NULL),('d376d1c6-de8c-40c2-966a-552a5819e6ef','b696283c-429e-4a88-864e-ccb69c742644','password-reset','824446060f54a57827899a50438f9d871dde9f559404f5084ba7f71ae5ddd5d0','2026-12-09 14:50:32','2026-12-09 14:20:32'),('daed0587-5948-4e1d-ade4-184b3016c41c','1aa739fe-3e7d-45f3-a9aa-0a8248b7a0a1','email-confirm','3a09c37b7a4817d34716ea33db9ae128a796de97296e376556561617b291fe0f','2026-12-10 14:00:15',NULL),('f1c864f2-bc50-4599-b0d4-db916d746a5f','1aa739fe-3e7d-45f3-a9aa-0a8248b7a0a1','password-reset','e5b53a9e38cd3eda393be1756eda6631ce6da6675b59dcdea098895e462b5b6a','2026-12-09 14:30:17','2026-12-09 14:00:17'),('f66ec8e3-a76a-4dbd-b8ed-61b99d7619e5','d238379e-35a6-43d4-8ca7-bb3f672a785f','password-reset','803c86653201f4d9315995a8fa650c8415634a4f7f82a8d77e20bd2673b0b692','2026-12-09 14:29:56','2026-12-09 13:59:56');
/*!40000 ALTER TABLE `ecomjs_user_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ecomjs_users`
--

DROP TABLE IF EXISTS `ecomjs_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_users` (
  `id` char(36) NOT NULL,
  `user_name` varchar(60) NOT NULL,
  `email` varchar(190) NOT NULL,
  `first_name` varchar(80) DEFAULT NULL,
  `last_name` varchar(80) DEFAULT NULL,
  `password_hash` varchar(300) NOT NULL,
  `email_confirmed` tinyint(1) NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `failed_count` int NOT NULL DEFAULT '0',
  `lockout_end` datetime DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ux_users_name` (`user_name`),
  UNIQUE KEY `ux_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_users`
--

LOCK TABLES `ecomjs_users` WRITE;
/*!40000 ALTER TABLE `ecomjs_users` DISABLE KEYS */;
INSERT INTO `ecomjs_users` VALUES ('0fd3c05b-ed09-4f38-888a-c295871dadab','multi_e511aa','multi_e511aa@ecom.local','M','R','scrypt$32768$iSEcuLN+blcWUIFXUOhbkQ==$bzowgEgzFIcCIDB0bOeGATUJrdhb9uMnPLQ69FB9mBZAioSSt2RzFdt3Q7oQKR5UJcIU3k75nzRSKg4OK8mXsw==',1,1,0,NULL,'2026-12-09 19:50:32.477','2026-12-09 14:20:32.670'),('1520deca-66c1-4043-8c64-7521a95e7e9f','cust_f1d018','cust_f1d018@ecom.local','Test','Customer','scrypt$32768$jTs6qP+OJruFLf4wv6Or7w==$r+zUTlB1pTRlfXaeFPW8gzf1adtpJjIfsOOw0vVQxnqAH09j6JB8/7nM2s9Jdo4QPOyuc5YAbMf9rUEQ+MNnSw==',0,1,0,NULL,'2026-12-09 19:25:39.363',NULL),('1aa739fe-3e7d-45f3-a9aa-0a8248b7a0a1','sec_7f04dd','sec_7f04dd@ecom.local','S','U','scrypt$32768$jJxZ6Unr0YsHCY8yVeJq1w==$/h3ScOfVSn31H697x7qolXWgXzhnx4vP85mbwk7qW+d9v/CvaosxFfqZkNRShr3F5QsYsvua5hDNl/TByzldzg==',0,1,0,NULL,'2026-12-09 19:30:14.869','2026-12-09 14:00:17.656'),('3943a461-e961-4448-9f5b-02579117f309','alice','alice@ecom.local','Alice','Customer','scrypt$32768$R1jxJc5OwF+wdxOjtOrrvQ==$KulWzoAaLxIcULLRPU3myaSGVtPMimP0DmSkK2rTHegN5uSci59lUR9DeqiHgR6dwvIpDOap6T9WVI69VPquqQ==',1,1,0,NULL,'2026-12-09 19:12:53.450',NULL),('5063a2ad-b057-4fb3-be9a-ad08b884b8bd','multi_2ec4ce','multi_2ec4ce@ecom.local','M','R','scrypt$32768$5jpqw1N8QKBjpQmrzoe6Xw==$/lqSRnZDhPQEeELCw2e/Y6Y9iVNJfyZIeasZupIC7Iraj+zWCpFSmLO+MsS3GwAKTsbgCGWDuzoSQFjr3wg33g==',1,1,0,NULL,'2026-12-09 19:29:57.895','2026-12-09 13:59:58.452'),('659316ca-ab72-44fe-a841-28310cd1a006','cust_e57a95','cust_e57a95@ecom.local','Test','Customer','scrypt$32768$Ma+am/PojRU9UAg6gTlQvg==$XNtUrGPogi2k6hw+2nhTysAarz9gecUmXjC5s13JBHib82Geu8yDAelv/rwVM2+2s+FZFpYn7mLbCJhqRqRfCw==',0,1,0,NULL,'2026-12-09 19:25:21.236',NULL),('7178da11-7bc1-457c-91d0-424239900202','cust_498321','cust_498321@ecom.local','Test','Customer','scrypt$32768$CKi37temYdVzuuYz2w2aNQ==$3LN7Eh2QaYYL7OuaQm0reYpjM/Eg6QHc3EneNvRRYd7VIV17dCREn8JxGIagZpCR8k826xQYvk9AdPHalspi8g==',0,1,0,NULL,'2026-12-09 19:36:53.467',NULL),('7c918ac0-1d09-4726-8ab1-5fa2e4cd86d4','manager1','manager1@ecom.local','Mona','Manager','scrypt$32768$alb6ck1F2Xn0lyJHudT51g==$ORn/Ep8ZCLoGedetyW/nvRv6kzzNly+1dMLilMYy2rvfhi9fTz2dn0vso4DU5Gr8ZkuNSKM6QZxnyhhkPzkP+g==',1,1,0,NULL,'2026-12-09 19:12:53.352',NULL),('7eff6d41-c256-4095-8d61-9f850d686367','sec_0ae662','sec_0ae662@ecom.local','S','U','scrypt$32768$Z/O4nDlWddLf4cR5+yLs4g==$eQqDjFsLjM2USYQTymGNCf9tGNdpZpq/Ru0EtQ2xWwWl/6kuGjh4dXX8SeEmZOKDb6uh7LUHV2OIP9e1j7FpMQ==',0,1,0,NULL,'2026-12-09 19:30:33.811','2026-12-09 14:00:36.900'),('7f6b9b73-0efd-4c0c-8487-e09199744113','sec_aa6168','sec_aa6168@ecom.local','S','U','scrypt$32768$V2stporkVA2/2bBVOCjOKA==$dqcYin32WkdfK1td0wEV5ZfDoXUdCTBEfduDMcocIIsC3jccNqvXja25wnmPLDLl4NUHdr2BqgvbpzWn2h2OXg==',0,1,0,NULL,'2026-12-09 19:31:49.458','2026-12-09 14:01:52.802'),('8dee6c77-e32d-4442-a60d-21ed2019644c','bob','bob@ecom.local','Bob','Customer','scrypt$32768$3hlGdNATeLfK0+3SvvLMRA==$YWxKRRyKBEnwKfBAcIUUyNG7bCFD6LJFKuNoXFebLpYTiMWMDyghlqSWl3T3fgoXEc/RWFXCkNUQEitfgpJdQQ==',1,1,0,NULL,'2026-12-09 19:12:53.555',NULL),('b01c601b-d7fe-46e5-99dd-3c1bbfdc4d0d','multi_7f04dd','multi_7f04dd@ecom.local','M','R','scrypt$32768$4TO+YNQZah7lOhtn8qNvJw==$jqiSE65BiX8/fdswyOjeGVLtxRIBPbygV3GYMe5II06UM5ZLwEfcrr9ItldRfKSPX7klNj6o+T6SULHeCJI4dQ==',1,1,0,NULL,'2026-12-09 19:30:19.176','2026-12-09 14:00:19.768'),('b696283c-429e-4a88-864e-ccb69c742644','sec_e511aa','sec_e511aa@ecom.local','S','U','scrypt$32768$W6jY+8nKCcGdgFrr/iAGbg==$3SD6JQLsF5aHEIat9Fv6RY5VP7GcxjBA+YnPtxecOtU1gNwFmHF4js4rUK7kkHWYILUbzv2adqL5Y3ibIvePaQ==',0,1,0,NULL,'2026-12-09 19:50:31.235','2026-12-09 14:20:32.036'),('c3b00702-1352-485a-8c24-8a3ecb00d93e','multi_aa6168','multi_aa6168@ecom.local','M','R','scrypt$32768$w2sVAEm4YF5k99scL5xUSg==$DreC1DdY6SE0BNGpKDeRy4g+Ve0LQyW66cAKxtvrMwOl44o0q2PBlIv6Li+J2WLYxgjtjHyMHmzCx14oSOowTA==',1,1,0,NULL,'2026-12-09 19:31:54.424','2026-12-09 14:01:55.064'),('d238379e-35a6-43d4-8ca7-bb3f672a785f','sec_2ec4ce','sec_2ec4ce@ecom.local','S','U','scrypt$32768$C+WeriYjVOxg2r7oZdQtyQ==$NZneJN8zoGn1W21tFAft/s/J9hjOAL2ChTyi4RWAuQbP95Gu41TTLsqqatLklr1R4XCCrPvypN14uqKAt914hA==',0,1,0,NULL,'2026-12-09 19:29:53.481','2026-12-09 13:59:56.486'),('d422f3e3-4413-4bdd-8d9e-24e08da73a73','admin','admin@ecom.local','System','Admin','scrypt$32768$EiolRyM7E3gpPw8ZVylLVw==$YI3EBWADjXJphmFxg8E2K1q/Fc7QjbTxgMbVOTlHDBwssLG/Gyoxz+mbQJtnjGFP8fSnIvlTYP9DIFuEYxwsCA==',1,1,0,NULL,'2026-12-09 19:12:53.253',NULL),('e238990e-8906-4e71-83ed-714280e0d180','cust_d4d645','cust_d4d645@ecom.local','Test','Customer','scrypt$32768$763PyhlYAcDMAuxjqssaMQ==$Pj6yjwwDKI7PsoKXVn73VMmmz1CuAZiCfoqgRvM/1Qxe9XIManJlnxwVM93MunMfjhSqs9HpxBZHPKq+9T9X3w==',0,1,0,NULL,'2026-12-09 19:27:32.549',NULL),('f23f2a8f-2931-491a-8309-1936cfadb407','cust_867768','cust_867768@ecom.local','Test','Customer','scrypt$32768$lolcXQN5ULMZIQ4gUWP+BA==$HRS8bM4Sj14APhePWkcfWxI5MUJEzGAfegUN2voIAAdpPwBLXpX8eHwtLnOf0Vd1m1i1B/AOROufmsTLM60Fhg==',0,1,0,NULL,'2026-12-09 19:26:40.528',NULL),('f7c5b7f1-61f4-4ddc-8efb-de55aa35912b','cust_4da6f2','cust_4da6f2@ecom.local','Test','Customer','scrypt$32768$aFFg3LmMwKocEEJ9Z4pQHQ==$q7GJrIORE30deDKEgu+shQddn/FFXpjnEqpoeMJePDzcwyjPMza4HFkrsEbFCXQVHz6EdLVVfI9p630p6gWvEQ==',0,1,0,NULL,'2026-12-09 19:49:17.006',NULL),('fb4d3a3c-e1a1-4838-9417-3baa2c34ba89','abhig','abhig@ecom.local','Abhi','G','scrypt$32768$GRyOv4i4Tm5nhS8gtlzDHA==$ojNjuTuzy/IoDeaeR4iMZdXW/6isx2uBvLCkSVkEm5+SUQfAYoatdXMphZf3Ky/18p1KHu8QsgH/DCrhbtdLVg==',1,1,0,NULL,'2026-12-09 19:12:53.152',NULL);
/*!40000 ALTER TABLE `ecomjs_users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'ecomjs_identity'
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
