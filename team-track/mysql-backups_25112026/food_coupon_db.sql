-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: food_coupon_db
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
-- Current Database: `food_coupon_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `food_coupon_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `food_coupon_db`;

--
-- Table structure for table `campaigns`
--

DROP TABLE IF EXISTS `campaigns`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `campaigns` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `active` bit(1) NOT NULL,
  `banner_text` varchar(120) DEFAULT NULL,
  `description` varchar(400) DEFAULT NULL,
  `ends_at` datetime(6) NOT NULL,
  `name` varchar(100) NOT NULL,
  `starts_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `campaigns`
--

LOCK TABLES `campaigns` WRITE;
/*!40000 ALTER TABLE `campaigns` DISABLE KEYS */;
/*!40000 ALTER TABLE `campaigns` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `coupon_redemptions`
--

DROP TABLE IF EXISTS `coupon_redemptions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `coupon_redemptions` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `customer_id` bigint NOT NULL,
  `discount_amount` decimal(10,2) NOT NULL,
  `order_id` bigint NOT NULL,
  `redeemed_at` datetime(6) NOT NULL,
  `coupon_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_redemption_order` (`order_id`),
  KEY `idx_redemption_coupon_customer` (`coupon_id`,`customer_id`),
  CONSTRAINT `FKh7aunv3i22if0uql8581xtrhw` FOREIGN KEY (`coupon_id`) REFERENCES `coupons` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `coupon_redemptions`
--

LOCK TABLES `coupon_redemptions` WRITE;
/*!40000 ALTER TABLE `coupon_redemptions` DISABLE KEYS */;
INSERT INTO `coupon_redemptions` VALUES (1,10,40.00,1,'2026-11-20 12:06:06.319126',2),(2,14,40.00,3,'2026-11-20 12:08:14.084099',3),(3,22,40.00,12,'2026-11-20 12:28:35.915582',4),(4,26,40.00,21,'2026-11-20 12:35:02.490323',5),(5,32,40.00,30,'2026-11-20 18:24:43.316493',6),(6,41,40.00,39,'2026-11-20 18:55:00.916652',7),(7,46,40.00,48,'2026-11-20 18:59:48.819250',8);
/*!40000 ALTER TABLE `coupon_redemptions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `coupons`
--

DROP TABLE IF EXISTS `coupons`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `coupons` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `active` bit(1) NOT NULL,
  `campaign_id` bigint DEFAULT NULL,
  `code` varchar(40) NOT NULL,
  `description` varchar(200) DEFAULT NULL,
  `discount_type` enum('FIXED_AMOUNT','PERCENTAGE') NOT NULL,
  `discount_value` decimal(10,2) NOT NULL,
  `eligible_user_id` bigint DEFAULT NULL,
  `max_discount` decimal(10,2) DEFAULT NULL,
  `min_order_value` decimal(10,2) NOT NULL,
  `per_user_limit` int DEFAULT NULL,
  `restaurant_id` bigint DEFAULT NULL,
  `total_usage_limit` int DEFAULT NULL,
  `used_count` int NOT NULL,
  `valid_from` datetime(6) NOT NULL,
  `valid_to` datetime(6) NOT NULL,
  `version` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_coupon_code` (`code`),
  KEY `idx_coupon_active_dates` (`active`,`valid_from`,`valid_to`),
  KEY `idx_coupon_restaurant` (`restaurant_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `coupons`
--

LOCK TABLES `coupons` WRITE;
/*!40000 ALTER TABLE `coupons` DISABLE KEYS */;
INSERT INTO `coupons` VALUES (1,'2026-11-20 11:57:50.099670','superadmin','2026-11-20 11:57:50.099670','superadmin',0x01,NULL,'SAVE105175813','10% off up to 50','PERCENTAGE',10.00,NULL,50.00,100.00,5,NULL,NULL,0,'2020-01-01 00:00:00.000000','2035-01-01 00:00:00.000000',0),(2,'2026-11-20 12:05:59.974075','superadmin','2026-11-20 12:05:59.974075','superadmin',0x01,NULL,'SAVE105176331','10% off up to 50','PERCENTAGE',10.00,NULL,50.00,100.00,5,NULL,NULL,1,'2020-01-01 00:00:00.000000','2035-01-01 00:00:00.000000',0),(3,'2026-11-20 12:08:09.621770','superadmin','2026-11-20 12:08:09.621770','superadmin',0x01,NULL,'SAVE105176456','10% off up to 50','PERCENTAGE',10.00,NULL,50.00,100.00,5,NULL,NULL,1,'2020-01-01 00:00:00.000000','2035-01-01 00:00:00.000000',0),(4,'2026-11-20 12:27:50.267733','superadmin','2026-11-20 12:27:50.267733','superadmin',0x01,NULL,'SAVE105177612','10% off up to 50','PERCENTAGE',10.00,NULL,50.00,100.00,5,NULL,NULL,1,'2020-01-01 00:00:00.000000','2035-01-01 00:00:00.000000',0),(5,'2026-11-20 12:34:55.774518','superadmin','2026-11-20 12:34:55.774518','superadmin',0x01,NULL,'SAVE105178080','10% off up to 50','PERCENTAGE',10.00,NULL,50.00,100.00,5,NULL,NULL,1,'2020-01-01 00:00:00.000000','2035-01-01 00:00:00.000000',0),(6,'2026-11-20 18:24:36.208710','superadmin','2026-11-20 18:24:36.208710','superadmin',0x01,NULL,'SAVE105199054','10% off up to 50','PERCENTAGE',10.00,NULL,50.00,100.00,5,NULL,NULL,1,'2020-01-01 00:00:00.000000','2035-01-01 00:00:00.000000',0),(7,'2026-11-20 18:54:23.693636','superadmin','2026-11-20 18:54:23.693636','superadmin',0x01,NULL,'SAVE105200811','10% off up to 50','PERCENTAGE',10.00,NULL,50.00,100.00,5,NULL,NULL,1,'2020-01-01 00:00:00.000000','2035-01-01 00:00:00.000000',0),(8,'2026-11-20 18:59:46.505198','superadmin','2026-11-20 18:59:46.505198','superadmin',0x01,NULL,'SAVE105201182','10% off up to 50','PERCENTAGE',10.00,NULL,50.00,100.00,5,NULL,NULL,1,'2020-01-01 00:00:00.000000','2035-01-01 00:00:00.000000',0);
/*!40000 ALTER TABLE `coupons` ENABLE KEYS */;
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
INSERT INTO `flyway_schema_history` VALUES (1,'1','init','SQL','V1__init.sql',-539260079,'abhig','2026-11-20 11:52:14',401,1);
/*!40000 ALTER TABLE `flyway_schema_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outbox_events`
--

DROP TABLE IF EXISTS `outbox_events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `outbox_events` (
  `id` varchar(36) NOT NULL,
  `attempts` int NOT NULL,
  `correlation_id` varchar(64) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `envelope_json` mediumtext NOT NULL,
  `event_type` varchar(100) NOT NULL,
  `last_error` varchar(500) DEFAULT NULL,
  `msg_key` varchar(100) NOT NULL,
  `published_at` datetime(6) DEFAULT NULL,
  `status` enum('FAILED','PENDING','PUBLISHED') NOT NULL,
  `topic` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_outbox_status_created` (`status`,`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outbox_events`
--

LOCK TABLES `outbox_events` WRITE;
/*!40000 ALTER TABLE `outbox_events` DISABLE KEYS */;
INSERT INTO `outbox_events` VALUES ('417c5db1-e8cb-4462-a1dd-1f23333a5321',1,'b363f4e9-6eba-4314-b0cc-452541401ecf','2026-11-20 12:06:06.381966','{\"eventId\":\"417c5db1-e8cb-4462-a1dd-1f23333a5321\",\"eventType\":\"CouponRedeemed\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T12:06:06.370439311Z\",\"aggregateId\":\"1\",\"correlationId\":\"b363f4e9-6eba-4314-b0cc-452541401ecf\",\"producerService\":\"coupon-service\",\"payload\":{\"redemptionId\":1,\"couponCode\":\"SAVE105176331\",\"customerId\":10,\"orderId\":1,\"discountAmount\":4E+1}}','CouponRedeemed',NULL,'1','2026-11-20 12:06:06.832790','PUBLISHED','coupon.redeemed'),('5f1b78a5-4c43-450e-8daa-838c69eaccff',1,'ad01fe8e-081b-4188-898d-ae4f1e965b94','2026-11-20 12:08:14.090936','{\"eventId\":\"5f1b78a5-4c43-450e-8daa-838c69eaccff\",\"eventType\":\"CouponRedeemed\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T12:08:14.090780039Z\",\"aggregateId\":\"3\",\"correlationId\":\"ad01fe8e-081b-4188-898d-ae4f1e965b94\",\"producerService\":\"coupon-service\",\"payload\":{\"redemptionId\":2,\"couponCode\":\"SAVE105176456\",\"customerId\":14,\"orderId\":3,\"discountAmount\":4E+1}}','CouponRedeemed',NULL,'3','2026-11-20 12:08:14.595164','PUBLISHED','coupon.redeemed'),('841a652f-dca8-4e83-a619-326f44253e5e',1,'3cb4aeca-9e25-4966-b945-c4ec3663afc5','2026-11-20 18:24:43.353585','{\"eventId\":\"841a652f-dca8-4e83-a619-326f44253e5e\",\"eventType\":\"CouponRedeemed\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T18:24:43.345212792Z\",\"aggregateId\":\"30\",\"correlationId\":\"3cb4aeca-9e25-4966-b945-c4ec3663afc5\",\"producerService\":\"coupon-service\",\"payload\":{\"redemptionId\":5,\"couponCode\":\"SAVE105199054\",\"customerId\":32,\"orderId\":30,\"discountAmount\":4E+1}}','CouponRedeemed',NULL,'30','2026-11-20 18:24:43.743446','PUBLISHED','coupon.redeemed'),('8f653b47-31a9-4481-95f1-b4abe469ade3',1,'f14ce549-6a4e-4e53-b2aa-93adb8ad53d0','2026-11-20 12:28:36.487042','{\"eventId\":\"8f653b47-31a9-4481-95f1-b4abe469ade3\",\"eventType\":\"CouponRedeemed\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T12:28:36.211730196Z\",\"aggregateId\":\"12\",\"correlationId\":\"f14ce549-6a4e-4e53-b2aa-93adb8ad53d0\",\"producerService\":\"coupon-service\",\"payload\":{\"redemptionId\":3,\"couponCode\":\"SAVE105177612\",\"customerId\":22,\"orderId\":12,\"discountAmount\":4E+1}}','CouponRedeemed',NULL,'12','2026-11-20 12:28:37.693699','PUBLISHED','coupon.redeemed'),('a633d689-fdf5-4305-bf04-116b46156720',1,'35cd36a1-3662-45de-81d8-160c8220e95d','2026-11-20 12:35:02.515925','{\"eventId\":\"a633d689-fdf5-4305-bf04-116b46156720\",\"eventType\":\"CouponRedeemed\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T12:35:02.515021289Z\",\"aggregateId\":\"21\",\"correlationId\":\"35cd36a1-3662-45de-81d8-160c8220e95d\",\"producerService\":\"coupon-service\",\"payload\":{\"redemptionId\":4,\"couponCode\":\"SAVE105178080\",\"customerId\":26,\"orderId\":21,\"discountAmount\":4E+1}}','CouponRedeemed',NULL,'21','2026-11-20 12:35:02.685977','PUBLISHED','coupon.redeemed'),('d3c67919-1388-434b-adee-b6949a480f17',1,'08ad1e52-84a1-4a2b-bce0-24909845daac','2026-11-20 18:59:48.829194','{\"eventId\":\"d3c67919-1388-434b-adee-b6949a480f17\",\"eventType\":\"CouponRedeemed\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T18:59:48.829007065Z\",\"aggregateId\":\"48\",\"correlationId\":\"08ad1e52-84a1-4a2b-bce0-24909845daac\",\"producerService\":\"coupon-service\",\"payload\":{\"redemptionId\":7,\"couponCode\":\"SAVE105201182\",\"customerId\":46,\"orderId\":48,\"discountAmount\":4E+1}}','CouponRedeemed',NULL,'48','2026-11-20 18:59:49.336797','PUBLISHED','coupon.redeemed'),('de373eea-6dc7-4958-8dc3-d616306b4bd0',1,'0c41fc18-93d6-4421-9dff-1a656e0bebcf','2026-11-20 18:55:01.527208','{\"eventId\":\"de373eea-6dc7-4958-8dc3-d616306b4bd0\",\"eventType\":\"CouponRedeemed\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T18:55:01.411654590Z\",\"aggregateId\":\"39\",\"correlationId\":\"0c41fc18-93d6-4421-9dff-1a656e0bebcf\",\"producerService\":\"coupon-service\",\"payload\":{\"redemptionId\":6,\"couponCode\":\"SAVE105200811\",\"customerId\":41,\"orderId\":39,\"discountAmount\":4E+1}}','CouponRedeemed',NULL,'39','2026-11-20 18:55:02.773163','PUBLISHED','coupon.redeemed');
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
  `consumer_group` varchar(100) NOT NULL,
  `event_id` varchar(36) NOT NULL,
  `processed_at` datetime(6) NOT NULL,
  `topic` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_processed_event_group` (`event_id`,`consumer_group`)
) ENGINE=InnoDB AUTO_INCREMENT=45 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `processed_events`
--

LOCK TABLES `processed_events` WRITE;
/*!40000 ALTER TABLE `processed_events` DISABLE KEYS */;
INSERT INTO `processed_events` VALUES (1,'coupon-service-group','baecd2b4-a6c9-4a7c-b682-31035edeb2ab','2026-11-20 12:06:06.296133','order.confirmed'),(2,'coupon-service-group','c96e9793-fbf1-47fd-9615-7214fe9af35d','2026-11-20 12:08:14.045252','order.confirmed'),(3,'coupon-service-group','c830694a-c49a-488c-b81f-ec3c8a672fbe','2026-11-20 12:08:25.867984','order.confirmed'),(4,'coupon-service-group','c91785f9-8df2-4269-960f-958c830881c6','2026-11-20 12:08:30.522843','order.confirmed'),(5,'coupon-service-group','13d7e9bd-7369-4ce2-876f-9d51aa174312','2026-11-20 12:08:35.737458','order.confirmed'),(6,'coupon-service-group','72676e7d-1d9b-497e-87ad-127b1e2361ba','2026-11-20 12:08:44.933494','order.confirmed'),(7,'coupon-service-group','4c6a3e27-eadb-4f11-a684-ff50d5bf44aa','2026-11-20 12:08:46.543052','order.confirmed'),(8,'coupon-service-group','ec8b270d-6553-4ffb-9558-ebb7de3c2b8f','2026-11-20 12:08:48.092309','order.confirmed'),(9,'coupon-service-group','d83f512e-1b6f-434f-8237-5b8da30497bc','2026-11-20 12:28:35.863823','order.confirmed'),(10,'coupon-service-group','f3efc16c-495d-45cf-a6a8-d01bacd5111f','2026-11-20 12:29:27.859960','order.confirmed'),(11,'coupon-service-group','e19d87b7-6095-400a-9378-37c0004319f2','2026-11-20 12:29:36.682227','order.confirmed'),(12,'coupon-service-group','28df6863-4cb5-4588-a619-7544db9515c2','2026-11-20 12:29:45.671398','order.confirmed'),(13,'coupon-service-group','daa9f73c-f3b5-42fc-9962-177f6cc099e1','2026-11-20 12:29:56.728974','order.confirmed'),(14,'coupon-service-group','24d3337f-4658-4b68-b75a-0f94c3302d4f','2026-11-20 12:30:02.619372','order.confirmed'),(15,'coupon-service-group','8254ce66-7ec2-4e5d-be6f-25cf52ca2926','2026-11-20 12:30:03.825952','order.confirmed'),(16,'coupon-service-group','ea165b8d-9c28-4b3f-8e1d-35ae58e94c9a','2026-11-20 12:35:02.371178','order.confirmed'),(17,'coupon-service-group','e50c4e94-561b-47a8-8a74-b40698980760','2026-11-20 12:35:26.552285','order.confirmed'),(18,'coupon-service-group','407eea8c-da9f-4153-80b6-4b80127cc776','2026-11-20 12:35:33.054833','order.confirmed'),(19,'coupon-service-group','64bcc78b-3389-44d9-b1c9-1d16d706b778','2026-11-20 12:35:40.386310','order.confirmed'),(20,'coupon-service-group','13851583-bef6-4c69-9096-6c0c3bdacb8f','2026-11-20 12:35:50.431160','order.confirmed'),(21,'coupon-service-group','5a8061c7-8db5-4553-b415-cd5ec25c98c2','2026-11-20 12:35:55.414496','order.confirmed'),(22,'coupon-service-group','e0a4b6a2-e4ad-4924-94aa-16b1440503ff','2026-11-20 12:35:55.596254','order.confirmed'),(23,'coupon-service-group','fe832ea3-d15f-4780-bd5c-b53039234894','2026-11-20 18:24:43.301734','order.confirmed'),(24,'coupon-service-group','62ca2521-40a2-4cee-b46f-749a642c13c7','2026-11-20 18:24:55.491415','order.confirmed'),(25,'coupon-service-group','ff916d02-13f5-48ca-b631-3eb453f785f5','2026-11-20 18:25:01.093868','order.confirmed'),(26,'coupon-service-group','97b3f43c-8931-4efe-a380-a2ec4ea47b41','2026-11-20 18:25:07.712587','order.confirmed'),(27,'coupon-service-group','885870ed-35cf-43a1-86cb-ddee03f15ebd','2026-11-20 18:25:16.403413','order.confirmed'),(28,'coupon-service-group','4a0cba22-fdd7-45dc-9c22-1c2b33f96c00','2026-11-20 18:25:18.562677','order.confirmed'),(29,'coupon-service-group','c3b1f74e-699d-4126-9c98-9caf13806ae2','2026-11-20 18:25:19.585698','order.confirmed'),(30,'coupon-service-group','cf05197d-edb6-45c9-bd3d-c28a7b9eb420','2026-11-20 18:55:00.786859','order.confirmed'),(31,'coupon-service-group','b8d21d0f-900b-40d9-869e-62a175a89edf','2026-11-20 18:58:46.488832','order.confirmed'),(32,'coupon-service-group','3ed34309-3779-453d-bed4-dceb3b20f5e9','2026-11-20 18:58:53.515526','order.confirmed'),(33,'coupon-service-group','3f11d186-df3f-4c03-bd5f-c0c75e505c95','2026-11-20 18:58:58.221527','order.confirmed'),(34,'coupon-service-group','af86f229-4f32-4a68-a4da-32e462c354b4','2026-11-20 18:59:07.876671','order.confirmed'),(35,'coupon-service-group','3434925f-5bf9-4cd5-8ec3-696c3f31f7db','2026-11-20 18:59:09.463578','order.confirmed'),(36,'coupon-service-group','7b76dba7-26a0-4b9d-9760-7f54cc59a2c5','2026-11-20 18:59:10.495676','order.confirmed'),(37,'coupon-service-group','3cd4c6fe-1dbe-4258-8554-2ae7ff590aca','2026-11-20 18:59:48.810062','order.confirmed'),(38,'coupon-service-group','fdda446c-032c-4fc5-9474-0fffacbb8501','2026-11-20 19:00:00.508456','order.confirmed'),(39,'coupon-service-group','881b3bc8-e7c3-48ce-a127-657ae393abd5','2026-11-20 19:00:04.099919','order.confirmed'),(40,'coupon-service-group','4cbf2668-6c02-4424-ace0-bf403d132673','2026-11-20 19:00:10.161372','order.confirmed'),(41,'coupon-service-group','a5d7d401-32b2-4c3e-b72d-d00e3b13db3c','2026-11-20 19:00:18.770278','order.confirmed'),(42,'coupon-service-group','adf670d6-7be3-4b92-906e-2a051207b623','2026-11-20 19:00:21.340013','order.confirmed'),(43,'coupon-service-group','a852d55d-08e4-4c1f-8604-6df551752cc5','2026-11-20 19:00:21.367512','order.confirmed'),(44,'coupon-service-group','e4958091-6f83-4ab6-a6fa-046a8633de8b','2026-11-20 19:00:48.134788','order.confirmed');
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'food_coupon_db'
--

--
-- Dumping routines for database 'food_coupon_db'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-25 17:59:33
