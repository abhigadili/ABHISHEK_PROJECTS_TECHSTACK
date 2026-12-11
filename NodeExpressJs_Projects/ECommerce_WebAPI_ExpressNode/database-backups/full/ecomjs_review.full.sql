-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: 127.0.0.1    Database: ecomjs_review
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
-- Current Database: `ecomjs_review`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `ecomjs_review` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `ecomjs_review`;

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
INSERT INTO `ecomjs_migrations` VALUES ('000_outbox_inbox','2026-12-09 19:24:08'),('001_review_schema','2026-12-09 19:24:08');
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
INSERT INTO `ecomjs_outbox` VALUES ('061b8dbe-91c2-4aa4-b416-5e543bf6c3b8','kafka','ecomjs.review-events','3dbff19f-754a-412f-a715-45e54b767203','ProductRatingChanged','{\"count\": 0, \"average\": 0, \"productId\": \"3dbff19f-754a-412f-a715-45e54b767203\"}',NULL,'sent',1,NULL,'2026-12-09 19:24:08.526','2026-12-09 19:24:08.642'),('0cde2b38-d587-413f-9846-d01305e89665','kafka','ecomjs.review-events','3dbff19f-754a-412f-a715-45e54b767203','ProductRatingChanged','{\"count\": 2, \"average\": 4, \"productId\": \"3dbff19f-754a-412f-a715-45e54b767203\"}',NULL,'sent',1,NULL,'2026-12-09 19:24:08.545','2026-12-09 19:24:08.665'),('13d1bcec-bbb8-405c-93fe-08f6348773cf','kafka','ecomjs.review-events','bbbcc158-c1ad-4a05-b359-ce1c6d409746','ProductRatingChanged','{\"count\": 0, \"average\": 0, \"productId\": \"bbbcc158-c1ad-4a05-b359-ce1c6d409746\"}',NULL,'sent',1,NULL,'2026-12-09 19:24:08.520','2026-12-09 19:24:08.636'),('145b7b5a-3223-4c13-846d-98b340422735','kafka','ecomjs.review-events','d0236bc1-49c9-453d-b4d4-77cefe18bb7a','ProductRatingChanged','{\"count\": 1, \"average\": 5, \"productId\": \"d0236bc1-49c9-453d-b4d4-77cefe18bb7a\"}',NULL,'sent',1,NULL,'2026-12-09 19:24:08.534','2026-12-09 19:24:08.651'),('18f0e905-52ae-4706-8c7a-99f661c88104','kafka','ecomjs.review-events','9fd9bc3b-38f0-4083-9aec-4df87385713f','ProductRatingChanged','{\"count\": 1, \"average\": 4, \"productId\": \"9fd9bc3b-38f0-4083-9aec-4df87385713f\"}',NULL,'sent',1,NULL,'2026-12-09 19:24:08.538','2026-12-09 19:24:08.657'),('1a28805c-d143-44a1-b47f-c18e0a33280f','kafka','ecomjs.review-events','1e075c49-d77f-4797-9543-6c8da9188f75','ProductRatingChanged','{\"count\": 0, \"average\": 0, \"productId\": \"1e075c49-d77f-4797-9543-6c8da9188f75\"}',NULL,'sent',1,NULL,'2026-12-09 19:24:08.493','2026-12-09 19:24:08.611'),('3ad6b7be-364f-4228-9171-68b04f9ecd52','kafka','ecomjs.review-events','14830b68-a874-4026-8181-94ba10ea079a','ProductRatingChanged','{\"count\": 0, \"average\": 0, \"productId\": \"14830b68-a874-4026-8181-94ba10ea079a\"}',NULL,'sent',1,NULL,'2026-12-09 19:24:08.503','2026-12-09 19:24:08.621'),('4cb0891a-8f43-41c0-b489-6c55cd88b436','kafka','ecomjs.review-events','bc75c0b6-54bd-4f8c-9d11-d5efaaa6af72','ProductRatingChanged','{\"count\": 4, \"average\": 4, \"productId\": \"bc75c0b6-54bd-4f8c-9d11-d5efaaa6af72\"}','ff20f201f0ce405a953c2d3d5bb18e75','sent',1,NULL,'2026-12-09 19:37:05.904','2026-12-09 19:37:06.303'),('718b4bb7-6d14-4f70-a0fd-d36cd2d7775a','kafka','ecomjs.review-events','bbbcc158-c1ad-4a05-b359-ce1c6d409746','ProductRatingChanged','{\"count\": 1, \"average\": 3, \"productId\": \"bbbcc158-c1ad-4a05-b359-ce1c6d409746\"}',NULL,'sent',1,NULL,'2026-12-09 19:24:08.542','2026-12-09 19:24:08.662'),('7b427ed2-8e3b-4f89-9d69-056457a79807','kafka','ecomjs.review-events','1e075c49-d77f-4797-9543-6c8da9188f75','ProductRatingChanged','{\"count\": 0, \"average\": 0, \"productId\": \"1e075c49-d77f-4797-9543-6c8da9188f75\"}',NULL,'sent',1,NULL,'2026-12-09 19:24:08.497','2026-12-09 19:24:08.614'),('7c02c3cb-b322-47a7-a5cf-cc9d56f86c33','kafka','ecomjs.review-events','bc75c0b6-54bd-4f8c-9d11-d5efaaa6af72','ProductRatingChanged','{\"count\": 5, \"average\": 4, \"productId\": \"bc75c0b6-54bd-4f8c-9d11-d5efaaa6af72\"}','a95caaff52ea43d281ee6b5dc98e7319','sent',1,NULL,'2026-12-09 19:49:27.866','2026-12-09 19:49:27.906'),('80b44d0e-3c14-4ca3-aa8a-ebcf1ca7cde5','kafka','ecomjs.review-events','710c4d49-c75a-476c-b27a-8b77c71eac62','ProductRatingChanged','{\"count\": 0, \"average\": 0, \"productId\": \"710c4d49-c75a-476c-b27a-8b77c71eac62\"}',NULL,'sent',1,NULL,'2026-12-09 19:24:08.528','2026-12-09 19:24:08.646'),('82d736e1-b8cd-4b29-8bdd-f3a67e87dfc1','kafka','ecomjs.review-events','3dbff19f-754a-412f-a715-45e54b767203','ProductRatingChanged','{\"count\": 0, \"average\": 0, \"productId\": \"3dbff19f-754a-412f-a715-45e54b767203\"}',NULL,'sent',1,NULL,'2026-12-09 19:24:08.523','2026-12-09 19:24:08.639'),('8875aada-4b61-46c5-b1ca-7e68bbc43971','kafka','ecomjs.review-events','1b15788e-e8dd-42a2-9cdf-40d74d2ae6b7','ProductRatingChanged','{\"count\": 0, \"average\": 0, \"productId\": \"1b15788e-e8dd-42a2-9cdf-40d74d2ae6b7\"}',NULL,'sent',1,NULL,'2026-12-09 19:24:08.512','2026-12-09 19:24:08.633'),('b06f2886-2644-4071-942f-3a710e283147','kafka','ecomjs.review-events','1e075c49-d77f-4797-9543-6c8da9188f75','ProductRatingChanged','{\"count\": 2, \"average\": 4, \"productId\": \"1e075c49-d77f-4797-9543-6c8da9188f75\"}',NULL,'sent',1,NULL,'2026-12-09 19:24:08.531','2026-12-09 19:24:08.649'),('bc2d0b21-7778-4684-ba7e-89b6feeb38c4','kafka','ecomjs.review-events','bc75c0b6-54bd-4f8c-9d11-d5efaaa6af72','ProductRatingChanged','{\"count\": 3, \"average\": 4, \"productId\": \"bc75c0b6-54bd-4f8c-9d11-d5efaaa6af72\"}','01a5acb22875424097dda57c4a47db1d','sent',1,NULL,'2026-12-09 19:27:49.257','2026-12-09 19:27:49.282'),('c2fa5609-7463-4de0-932f-693dd9d88106','kafka','ecomjs.review-events','710c4d49-c75a-476c-b27a-8b77c71eac62','ProductRatingChanged','{\"count\": 1, \"average\": 5, \"productId\": \"710c4d49-c75a-476c-b27a-8b77c71eac62\"}',NULL,'sent',1,NULL,'2026-12-09 19:24:08.546','2026-12-09 19:24:08.668'),('ce5fb0dc-39ec-4a9e-b943-8c31c8a61a81','kafka','ecomjs.review-events','14830b68-a874-4026-8181-94ba10ea079a','ProductRatingChanged','{\"count\": 0, \"average\": 0, \"productId\": \"14830b68-a874-4026-8181-94ba10ea079a\"}',NULL,'sent',1,NULL,'2026-12-09 19:24:08.505','2026-12-09 19:24:08.624'),('d14332e8-068d-478c-885e-20e6a33cda22','kafka','ecomjs.review-events','9fd9bc3b-38f0-4083-9aec-4df87385713f','ProductRatingChanged','{\"count\": 0, \"average\": 0, \"productId\": \"9fd9bc3b-38f0-4083-9aec-4df87385713f\"}',NULL,'sent',1,NULL,'2026-12-09 19:24:08.507','2026-12-09 19:24:08.627'),('d63199bc-b5c2-4623-8e48-4b6fbcf8de88','kafka','ecomjs.review-events','d0236bc1-49c9-453d-b4d4-77cefe18bb7a','ProductRatingChanged','{\"count\": 0, \"average\": 0, \"productId\": \"d0236bc1-49c9-453d-b4d4-77cefe18bb7a\"}',NULL,'sent',1,NULL,'2026-12-09 19:24:08.500','2026-12-09 19:24:08.617'),('dcb9ff7d-3912-4e9d-a4e8-8f71328cb8ad','kafka','ecomjs.review-events','1b15788e-e8dd-42a2-9cdf-40d74d2ae6b7','ProductRatingChanged','{\"count\": 2, \"average\": 3.5, \"productId\": \"1b15788e-e8dd-42a2-9cdf-40d74d2ae6b7\"}',NULL,'sent',1,NULL,'2026-12-09 19:24:08.540','2026-12-09 19:24:08.659'),('e846872f-60f6-49cc-a336-60f6bee4436b','kafka','ecomjs.review-events','1b15788e-e8dd-42a2-9cdf-40d74d2ae6b7','ProductRatingChanged','{\"count\": 0, \"average\": 0, \"productId\": \"1b15788e-e8dd-42a2-9cdf-40d74d2ae6b7\"}',NULL,'sent',1,NULL,'2026-12-09 19:24:08.510','2026-12-09 19:24:08.630'),('eb8f5708-23af-4352-8971-ef19762909f6','kafka','ecomjs.review-events','bc75c0b6-54bd-4f8c-9d11-d5efaaa6af72','ProductRatingChanged','{\"count\": 1, \"average\": 4, \"productId\": \"bc75c0b6-54bd-4f8c-9d11-d5efaaa6af72\"}','d2ccc4504a4d429db3ec0dac64ad21e8','sent',1,NULL,'2026-12-09 19:26:22.185','2026-12-09 19:26:22.274'),('f3ba60b9-642d-41cf-b2fc-68d9d33385a2','kafka','ecomjs.review-events','14830b68-a874-4026-8181-94ba10ea079a','ProductRatingChanged','{\"count\": 2, \"average\": 4.5, \"productId\": \"14830b68-a874-4026-8181-94ba10ea079a\"}',NULL,'sent',1,NULL,'2026-12-09 19:24:08.536','2026-12-09 19:24:08.654'),('f6eb021e-dec9-442d-96ee-6ad812f5b71d','kafka','ecomjs.review-events','bc75c0b6-54bd-4f8c-9d11-d5efaaa6af72','ProductRatingChanged','{\"count\": 2, \"average\": 4, \"productId\": \"bc75c0b6-54bd-4f8c-9d11-d5efaaa6af72\"}','c607607ea1a4426b8d4061e31d425cbc','sent',1,NULL,'2026-12-09 19:26:53.172','2026-12-09 19:26:53.254');
/*!40000 ALTER TABLE `ecomjs_outbox` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ecomjs_review_votes`
--

DROP TABLE IF EXISTS `ecomjs_review_votes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_review_votes` (
  `review_id` char(36) NOT NULL,
  `user_id` char(36) NOT NULL,
  PRIMARY KEY (`review_id`,`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_review_votes`
--

LOCK TABLES `ecomjs_review_votes` WRITE;
/*!40000 ALTER TABLE `ecomjs_review_votes` DISABLE KEYS */;
INSERT INTO `ecomjs_review_votes` VALUES ('2f5ef491-a285-49c6-92ad-caa9a9f4037a','8dee6c77-e32d-4442-a60d-21ed2019644c'),('91ba9f57-f82b-4889-874c-6fd5097f3117','8dee6c77-e32d-4442-a60d-21ed2019644c'),('bc14e044-6c19-4b2c-a7f8-95c030a0db5b','8dee6c77-e32d-4442-a60d-21ed2019644c'),('c0531535-5297-430d-9a1f-59affb8511e1','8dee6c77-e32d-4442-a60d-21ed2019644c'),('fe92b03c-03ab-4b00-bd8c-3124c69df2c3','8dee6c77-e32d-4442-a60d-21ed2019644c');
/*!40000 ALTER TABLE `ecomjs_review_votes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ecomjs_reviews`
--

DROP TABLE IF EXISTS `ecomjs_reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_reviews` (
  `id` char(36) NOT NULL,
  `product_id` char(36) NOT NULL,
  `user_id` char(36) NOT NULL,
  `user_name` varchar(60) NOT NULL,
  `rating` tinyint NOT NULL,
  `title` varchar(150) DEFAULT NULL,
  `comment` varchar(2000) DEFAULT NULL,
  `is_verified_purchase` tinyint(1) NOT NULL DEFAULT '0',
  `is_hidden` tinyint(1) NOT NULL DEFAULT '0',
  `helpful_count` int NOT NULL DEFAULT '0',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ux_review_user_product` (`product_id`,`user_id`),
  KEY `ix_review_product` (`product_id`,`is_hidden`),
  CONSTRAINT `ck_rating` CHECK ((`rating` between 1 and 5))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_reviews`
--

LOCK TABLES `ecomjs_reviews` WRITE;
/*!40000 ALTER TABLE `ecomjs_reviews` DISABLE KEYS */;
INSERT INTO `ecomjs_reviews` VALUES ('00f343d0-70ad-4a86-915b-4c7570b4a95e','1b15788e-e8dd-42a2-9cdf-40d74d2ae6b7','99e6d14f-9b0c-4e9e-b9d5-1ff1eb4edd0f','priya',4,'Nice','Great quality for the price.',1,0,0,'2026-12-09 19:24:08.509',NULL),('2f5ef491-a285-49c6-92ad-caa9a9f4037a','bc75c0b6-54bd-4f8c-9d11-d5efaaa6af72','f7c5b7f1-61f4-4ddc-8efb-de55aa35912b','cust_4da6f2',4,'Very good','Verified buyer review',1,0,1,'2026-12-09 19:49:27.864',NULL),('44b71f5b-a38a-4af7-b389-5d57810dc5e9','3dbff19f-754a-412f-a715-45e54b767203','52567d27-4c56-4c24-aeb1-64877c0ff96d','priya',3,'Nice','Great quality for the price.',1,0,0,'2026-12-09 19:24:08.522',NULL),('6553f355-f312-49b0-af25-4aa2bfc739c0','d0236bc1-49c9-453d-b4d4-77cefe18bb7a','5fd8bcc0-e35d-4543-8fa3-b3a28e2bf5a2','rahul',5,'Nice','Works as described, fast delivery.',1,0,0,'2026-12-09 19:24:08.500',NULL),('6681ce1b-52aa-4d6b-a6c3-2efdda3477e3','14830b68-a874-4026-8181-94ba10ea079a','d8843e8c-c72c-4cf9-bf02-5e3fcc334499','priya',5,'Nice','Great quality for the price.',1,0,0,'2026-12-09 19:24:08.502',NULL),('6adf6cab-a407-4162-81d1-61ca1b503246','1b15788e-e8dd-42a2-9cdf-40d74d2ae6b7','ee6a93f6-bd15-4a5e-b64f-f99c9cb1255b','meera',3,'Nice','Good, would buy again.',1,0,0,'2026-12-09 19:24:08.511',NULL),('8fa0f02e-e076-4791-807e-d2f83e91e52d','9fd9bc3b-38f0-4083-9aec-4df87385713f','b7e28d1a-14f0-41a8-b382-b577031de372','rahul',4,'Nice','Works as described, fast delivery.',1,0,0,'2026-12-09 19:24:08.507',NULL),('91ba9f57-f82b-4889-874c-6fd5097f3117','bc75c0b6-54bd-4f8c-9d11-d5efaaa6af72','1520deca-66c1-4043-8c64-7521a95e7e9f','cust_f1d018',4,'Very good','Verified buyer review',1,0,1,'2026-12-09 19:26:22.183',NULL),('b49dc615-fc95-4e69-b47d-da91fa398596','bbbcc158-c1ad-4a05-b359-ce1c6d409746','804548cb-c6e7-4fbc-aa21-e0a9025d5eab','rahul',3,'Nice','Works as described, fast delivery.',1,0,0,'2026-12-09 19:24:08.520',NULL),('bc14e044-6c19-4b2c-a7f8-95c030a0db5b','bc75c0b6-54bd-4f8c-9d11-d5efaaa6af72','e238990e-8906-4e71-83ed-714280e0d180','cust_d4d645',4,'Very good','Verified buyer review',1,0,1,'2026-12-09 19:27:49.254',NULL),('bea27c6c-b992-40e8-83ac-114d95f27abc','3dbff19f-754a-412f-a715-45e54b767203','47f2307e-40b6-4211-990c-e85bcf249706','meera',5,'Nice','Good, would buy again.',1,0,0,'2026-12-09 19:24:08.525',NULL),('c0531535-5297-430d-9a1f-59affb8511e1','bc75c0b6-54bd-4f8c-9d11-d5efaaa6af72','f23f2a8f-2931-491a-8309-1936cfadb407','cust_867768',4,'Very good','Verified buyer review',1,0,1,'2026-12-09 19:26:53.171',NULL),('c06dd475-206c-44ef-a455-aba94cd6487a','1e075c49-d77f-4797-9543-6c8da9188f75','ecb00c95-c4c9-4a76-a967-eb78d027eac6','meera',5,'Nice','Good, would buy again.',1,0,0,'2026-12-09 19:24:08.497',NULL),('cf3e68c5-cc83-447f-87b0-8693c890a966','14830b68-a874-4026-8181-94ba10ea079a','14e54f8d-de8f-41a3-a56c-343bc8a444a6','meera',4,'Nice','Good, would buy again.',1,0,0,'2026-12-09 19:24:08.505',NULL),('d4bfedb0-fe7c-490f-bcd2-0a1f37f4eae1','1e075c49-d77f-4797-9543-6c8da9188f75','810ff460-3256-4076-b820-5a5073247b0c','priya',3,'Nice','Great quality for the price.',1,0,0,'2026-12-09 19:24:08.492',NULL),('d944a742-40c6-47d0-addb-a12bd6a93204','710c4d49-c75a-476c-b27a-8b77c71eac62','07f41ecc-65e9-4667-90a4-108ea6c5a0c2','rahul',5,'Nice','Works as described, fast delivery.',1,0,0,'2026-12-09 19:24:08.528',NULL),('fe92b03c-03ab-4b00-bd8c-3124c69df2c3','bc75c0b6-54bd-4f8c-9d11-d5efaaa6af72','7178da11-7bc1-457c-91d0-424239900202','cust_498321',4,'Very good','Verified buyer review',1,0,1,'2026-12-09 19:37:05.903',NULL);
/*!40000 ALTER TABLE `ecomjs_reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'ecomjs_review'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-09 19:50:38
