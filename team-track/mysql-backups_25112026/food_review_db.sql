-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: food_review_db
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
-- Current Database: `food_review_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `food_review_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `food_review_db`;

--
-- Table structure for table `eligible_orders`
--

DROP TABLE IF EXISTS `eligible_orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `eligible_orders` (
  `order_id` bigint NOT NULL,
  `customer_id` bigint NOT NULL,
  `delivered_at` datetime(6) NOT NULL,
  `delivery_partner_id` bigint DEFAULT NULL,
  `restaurant_id` bigint NOT NULL,
  `reviewed` bit(1) NOT NULL,
  PRIMARY KEY (`order_id`),
  KEY `idx_eligible_customer` (`customer_id`,`reviewed`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `eligible_orders`
--

LOCK TABLES `eligible_orders` WRITE;
/*!40000 ALTER TABLE `eligible_orders` DISABLE KEYS */;
INSERT INTO `eligible_orders` VALUES (1,10,'2026-11-20 12:06:09.201979',13,2,0x01),(3,14,'2026-11-20 12:08:17.029927',17,3,0x01),(12,22,'2026-11-20 12:28:51.644227',25,4,0x01),(21,26,'2026-11-20 12:35:08.345694',29,5,0x01),(30,32,'2026-11-20 18:24:46.059821',35,6,0x01),(48,46,'2026-11-20 18:59:51.846714',49,9,0x01);
/*!40000 ALTER TABLE `eligible_orders` ENABLE KEYS */;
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
INSERT INTO `flyway_schema_history` VALUES (1,'1','init','SQL','V1__init.sql',-1417607010,'abhig','2026-11-20 11:50:36',175,1);
/*!40000 ALTER TABLE `flyway_schema_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `item_ratings`
--

DROP TABLE IF EXISTS `item_ratings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `item_ratings` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `item_name` varchar(120) NOT NULL,
  `menu_item_id` bigint NOT NULL,
  `rating` int NOT NULL,
  `review_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_itemrating_item` (`menu_item_id`),
  KEY `FKqqa0od2gx5ygjyjwbbe4m51ec` (`review_id`),
  CONSTRAINT `FKqqa0od2gx5ygjyjwbbe4m51ec` FOREIGN KEY (`review_id`) REFERENCES `reviews` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `item_ratings`
--

LOCK TABLES `item_ratings` WRITE;
/*!40000 ALTER TABLE `item_ratings` DISABLE KEYS */;
INSERT INTO `item_ratings` VALUES (1,'Chicken Biryani',3,5,1),(2,'Chicken Biryani',5,5,2),(3,'Chicken Biryani',7,5,3),(4,'Chicken Biryani',9,5,4),(5,'Chicken Biryani',11,5,5),(6,'Chicken Biryani',15,5,6);
/*!40000 ALTER TABLE `item_ratings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_lines`
--

DROP TABLE IF EXISTS `order_lines`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_lines` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `menu_item_id` bigint NOT NULL,
  `name` varchar(120) NOT NULL,
  `order_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_orderline` (`order_id`,`menu_item_id`),
  KEY `idx_orderline_order` (`order_id`)
) ENGINE=InnoDB AUTO_INCREMENT=45 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_lines`
--

LOCK TABLES `order_lines` WRITE;
/*!40000 ALTER TABLE `order_lines` DISABLE KEYS */;
INSERT INTO `order_lines` VALUES (1,3,'Chicken Biryani',1),(2,5,'Chicken Biryani',3),(3,6,'Masala Chai',6),(4,6,'Masala Chai',7),(5,6,'Masala Chai',8),(6,6,'Masala Chai',9),(7,5,'Chicken Biryani',10),(8,5,'Chicken Biryani',11),(9,7,'Chicken Biryani',12),(10,8,'Masala Chai',15),(11,8,'Masala Chai',16),(12,8,'Masala Chai',17),(13,8,'Masala Chai',18),(14,7,'Chicken Biryani',19),(15,7,'Chicken Biryani',20),(16,9,'Chicken Biryani',21),(17,10,'Masala Chai',24),(18,10,'Masala Chai',25),(19,10,'Masala Chai',26),(20,10,'Masala Chai',27),(21,9,'Chicken Biryani',28),(22,9,'Chicken Biryani',29),(23,11,'Chicken Biryani',30),(24,12,'Masala Chai',33),(25,12,'Masala Chai',34),(26,12,'Masala Chai',35),(27,12,'Masala Chai',36),(28,11,'Chicken Biryani',37),(29,11,'Chicken Biryani',38),(30,13,'Chicken Biryani',39),(31,14,'Masala Chai',42),(32,14,'Masala Chai',43),(33,14,'Masala Chai',44),(34,14,'Masala Chai',45),(35,13,'Chicken Biryani',46),(36,13,'Chicken Biryani',47),(37,15,'Chicken Biryani',48),(38,16,'Masala Chai',51),(39,16,'Masala Chai',52),(40,16,'Masala Chai',53),(41,16,'Masala Chai',54),(42,15,'Chicken Biryani',55),(43,15,'Chicken Biryani',56),(44,3,'Chicken Biryani',57);
/*!40000 ALTER TABLE `order_lines` ENABLE KEYS */;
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
INSERT INTO `outbox_events` VALUES ('257a6beb-370b-418c-a38c-b86c9e79b900',1,'07cc7e98-c5d7-44a2-a0da-6953bd406bba','2026-11-20 12:06:12.226261','{\"eventId\":\"257a6beb-370b-418c-a38c-b86c9e79b900\",\"eventType\":\"ReviewCreated\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T12:06:12.181612370Z\",\"aggregateId\":\"1\",\"correlationId\":\"07cc7e98-c5d7-44a2-a0da-6953bd406bba\",\"producerService\":\"review-service\",\"payload\":{\"reviewId\":1,\"orderId\":1,\"customerId\":10,\"restaurantId\":2,\"deliveryPartnerId\":13,\"restaurantRating\":5,\"deliveryRating\":4,\"restaurantAvgRating\":5.0,\"restaurantRatingCount\":1,\"partnerAvgRating\":4.0,\"partnerRatingCount\":1}}','ReviewCreated',NULL,'2','2026-11-20 12:06:12.543307','PUBLISHED','review.created'),('3e2772b9-8d53-4132-a07f-60142e0de7e7',1,'386386b4-7f4f-47fb-8558-87da65c2c3fe','2026-11-20 12:08:18.270790','{\"eventId\":\"3e2772b9-8d53-4132-a07f-60142e0de7e7\",\"eventType\":\"ReviewCreated\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T12:08:18.270613977Z\",\"aggregateId\":\"2\",\"correlationId\":\"386386b4-7f4f-47fb-8558-87da65c2c3fe\",\"producerService\":\"review-service\",\"payload\":{\"reviewId\":2,\"orderId\":3,\"customerId\":14,\"restaurantId\":3,\"deliveryPartnerId\":17,\"restaurantRating\":5,\"deliveryRating\":4,\"restaurantAvgRating\":5.0,\"restaurantRatingCount\":1,\"partnerAvgRating\":4.0,\"partnerRatingCount\":1}}','ReviewCreated',NULL,'3','2026-11-20 12:08:18.738283','PUBLISHED','review.created'),('64bf3a9c-8280-46b0-98f8-531448425a61',1,'6439873d-fdf7-4875-9a3f-6d3817251431','2026-11-20 12:35:11.870983','{\"eventId\":\"64bf3a9c-8280-46b0-98f8-531448425a61\",\"eventType\":\"ReviewCreated\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T12:35:11.870352958Z\",\"aggregateId\":\"4\",\"correlationId\":\"6439873d-fdf7-4875-9a3f-6d3817251431\",\"producerService\":\"review-service\",\"payload\":{\"reviewId\":4,\"orderId\":21,\"customerId\":26,\"restaurantId\":5,\"deliveryPartnerId\":29,\"restaurantRating\":5,\"deliveryRating\":4,\"restaurantAvgRating\":5.0,\"restaurantRatingCount\":1,\"partnerAvgRating\":4.0,\"partnerRatingCount\":1}}','ReviewCreated',NULL,'5','2026-11-20 12:35:12.123693','PUBLISHED','review.created'),('6e733835-16bb-444b-bad7-920c63150952',1,'035569c8-c628-47a6-ac3a-b3514170a53c','2026-11-20 18:24:47.782428','{\"eventId\":\"6e733835-16bb-444b-bad7-920c63150952\",\"eventType\":\"ReviewCreated\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T18:24:47.768079141Z\",\"aggregateId\":\"5\",\"correlationId\":\"035569c8-c628-47a6-ac3a-b3514170a53c\",\"producerService\":\"review-service\",\"payload\":{\"reviewId\":5,\"orderId\":30,\"customerId\":32,\"restaurantId\":6,\"deliveryPartnerId\":35,\"restaurantRating\":5,\"deliveryRating\":4,\"restaurantAvgRating\":5.0,\"restaurantRatingCount\":1,\"partnerAvgRating\":4.0,\"partnerRatingCount\":1}}','ReviewCreated',NULL,'6','2026-11-20 18:24:48.103953','PUBLISHED','review.created'),('a8bd5e78-d2d8-45e6-b6cd-cc626578df15',1,'792da419-334f-420f-a778-7bb49ecc9234','2026-11-20 18:59:53.099253','{\"eventId\":\"a8bd5e78-d2d8-45e6-b6cd-cc626578df15\",\"eventType\":\"ReviewCreated\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T18:59:53.085965185Z\",\"aggregateId\":\"6\",\"correlationId\":\"792da419-334f-420f-a778-7bb49ecc9234\",\"producerService\":\"review-service\",\"payload\":{\"reviewId\":6,\"orderId\":48,\"customerId\":46,\"restaurantId\":9,\"deliveryPartnerId\":49,\"restaurantRating\":5,\"deliveryRating\":4,\"restaurantAvgRating\":5.0,\"restaurantRatingCount\":1,\"partnerAvgRating\":4.0,\"partnerRatingCount\":1}}','ReviewCreated',NULL,'9','2026-11-20 18:59:53.490977','PUBLISHED','review.created'),('fa77d758-8f1c-4844-90a7-e66b8d10266d',1,'8ee8f081-1648-48a3-a5c1-1c697a2542f3','2026-11-20 12:29:01.043837','{\"eventId\":\"fa77d758-8f1c-4844-90a7-e66b8d10266d\",\"eventType\":\"ReviewCreated\",\"eventVersion\":\"1.0\",\"eventTimestamp\":\"2026-11-20T12:29:00.969442457Z\",\"aggregateId\":\"3\",\"correlationId\":\"8ee8f081-1648-48a3-a5c1-1c697a2542f3\",\"producerService\":\"review-service\",\"payload\":{\"reviewId\":3,\"orderId\":12,\"customerId\":22,\"restaurantId\":4,\"deliveryPartnerId\":25,\"restaurantRating\":5,\"deliveryRating\":4,\"restaurantAvgRating\":5.0,\"restaurantRatingCount\":1,\"partnerAvgRating\":4.0,\"partnerRatingCount\":1}}','ReviewCreated',NULL,'4','2026-11-20 12:29:01.723911','PUBLISHED','review.created');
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
) ENGINE=InnoDB AUTO_INCREMENT=51 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `processed_events`
--

LOCK TABLES `processed_events` WRITE;
/*!40000 ALTER TABLE `processed_events` DISABLE KEYS */;
INSERT INTO `processed_events` VALUES (1,'review-service-group','baecd2b4-a6c9-4a7c-b682-31035edeb2ab','2026-11-20 12:06:06.283911','order.confirmed'),(2,'review-service-group','fd6570fd-0d16-4f67-8833-50d1e42d6973','2026-11-20 12:06:09.388741','delivery.completed'),(3,'review-service-group','c96e9793-fbf1-47fd-9615-7214fe9af35d','2026-11-20 12:08:14.043243','order.confirmed'),(4,'review-service-group','cb9fa688-46d0-4105-8628-bee2ff398a80','2026-11-20 12:08:17.061124','delivery.completed'),(5,'review-service-group','c830694a-c49a-488c-b81f-ec3c8a672fbe','2026-11-20 12:08:25.868141','order.confirmed'),(6,'review-service-group','c91785f9-8df2-4269-960f-958c830881c6','2026-11-20 12:08:30.528545','order.confirmed'),(7,'review-service-group','13d7e9bd-7369-4ce2-876f-9d51aa174312','2026-11-20 12:08:35.746451','order.confirmed'),(8,'review-service-group','72676e7d-1d9b-497e-87ad-127b1e2361ba','2026-11-20 12:08:44.941098','order.confirmed'),(9,'review-service-group','4c6a3e27-eadb-4f11-a684-ff50d5bf44aa','2026-11-20 12:08:46.527405','order.confirmed'),(10,'review-service-group','ec8b270d-6553-4ffb-9558-ebb7de3c2b8f','2026-11-20 12:08:48.096871','order.confirmed'),(11,'review-service-group','d83f512e-1b6f-434f-8237-5b8da30497bc','2026-11-20 12:28:35.972775','order.confirmed'),(12,'review-service-group','c71201d0-457e-488d-8106-11c70d96dfc6','2026-11-20 12:28:52.191796','delivery.completed'),(13,'review-service-group','f3efc16c-495d-45cf-a6a8-d01bacd5111f','2026-11-20 12:29:27.865167','order.confirmed'),(14,'review-service-group','e19d87b7-6095-400a-9378-37c0004319f2','2026-11-20 12:29:36.694743','order.confirmed'),(15,'review-service-group','28df6863-4cb5-4588-a619-7544db9515c2','2026-11-20 12:29:45.647572','order.confirmed'),(16,'review-service-group','daa9f73c-f3b5-42fc-9962-177f6cc099e1','2026-11-20 12:29:56.562391','order.confirmed'),(17,'review-service-group','24d3337f-4658-4b68-b75a-0f94c3302d4f','2026-11-20 12:30:02.632251','order.confirmed'),(18,'review-service-group','8254ce66-7ec2-4e5d-be6f-25cf52ca2926','2026-11-20 12:30:03.758164','order.confirmed'),(19,'review-service-group','ea165b8d-9c28-4b3f-8e1d-35ae58e94c9a','2026-11-20 12:35:02.268222','order.confirmed'),(20,'review-service-group','2cc7f5c3-4302-4d14-8e6c-af9aabfe0354','2026-11-20 12:35:08.814416','delivery.completed'),(21,'review-service-group','e50c4e94-561b-47a8-8a74-b40698980760','2026-11-20 12:35:26.522087','order.confirmed'),(22,'review-service-group','407eea8c-da9f-4153-80b6-4b80127cc776','2026-11-20 12:35:33.047708','order.confirmed'),(23,'review-service-group','64bcc78b-3389-44d9-b1c9-1d16d706b778','2026-11-20 12:35:40.431680','order.confirmed'),(24,'review-service-group','13851583-bef6-4c69-9096-6c0c3bdacb8f','2026-11-20 12:35:50.413231','order.confirmed'),(25,'review-service-group','5a8061c7-8db5-4553-b415-cd5ec25c98c2','2026-11-20 12:35:55.418770','order.confirmed'),(26,'review-service-group','e0a4b6a2-e4ad-4924-94aa-16b1440503ff','2026-11-20 12:35:55.672591','order.confirmed'),(27,'review-service-group','fe832ea3-d15f-4780-bd5c-b53039234894','2026-11-20 18:24:43.336360','order.confirmed'),(28,'review-service-group','46934f91-9362-449a-84b2-a64f6d09a41c','2026-11-20 18:24:46.340011','delivery.completed'),(29,'review-service-group','62ca2521-40a2-4cee-b46f-749a642c13c7','2026-11-20 18:24:55.491202','order.confirmed'),(30,'review-service-group','ff916d02-13f5-48ca-b631-3eb453f785f5','2026-11-20 18:25:01.077202','order.confirmed'),(31,'review-service-group','97b3f43c-8931-4efe-a380-a2ec4ea47b41','2026-11-20 18:25:07.711676','order.confirmed'),(32,'review-service-group','885870ed-35cf-43a1-86cb-ddee03f15ebd','2026-11-20 18:25:16.378603','order.confirmed'),(33,'review-service-group','4a0cba22-fdd7-45dc-9c22-1c2b33f96c00','2026-11-20 18:25:18.581354','order.confirmed'),(34,'review-service-group','c3b1f74e-699d-4126-9c98-9caf13806ae2','2026-11-20 18:25:19.591345','order.confirmed'),(35,'review-service-group','cf05197d-edb6-45c9-bd3d-c28a7b9eb420','2026-11-20 18:55:01.075243','order.confirmed'),(36,'review-service-group','b8d21d0f-900b-40d9-869e-62a175a89edf','2026-11-20 18:58:46.496993','order.confirmed'),(37,'review-service-group','3ed34309-3779-453d-bed4-dceb3b20f5e9','2026-11-20 18:58:53.533526','order.confirmed'),(38,'review-service-group','3f11d186-df3f-4c03-bd5f-c0c75e505c95','2026-11-20 18:58:58.212824','order.confirmed'),(39,'review-service-group','af86f229-4f32-4a68-a4da-32e462c354b4','2026-11-20 18:59:07.863735','order.confirmed'),(40,'review-service-group','3434925f-5bf9-4cd5-8ec3-696c3f31f7db','2026-11-20 18:59:09.451025','order.confirmed'),(41,'review-service-group','7b76dba7-26a0-4b9d-9760-7f54cc59a2c5','2026-11-20 18:59:10.489274','order.confirmed'),(42,'review-service-group','3cd4c6fe-1dbe-4258-8554-2ae7ff590aca','2026-11-20 18:59:48.809695','order.confirmed'),(43,'review-service-group','395df9dc-f75c-4c6b-94fe-0d9565e261d3','2026-11-20 18:59:51.960380','delivery.completed'),(44,'review-service-group','fdda446c-032c-4fc5-9474-0fffacbb8501','2026-11-20 19:00:00.500756','order.confirmed'),(45,'review-service-group','881b3bc8-e7c3-48ce-a127-657ae393abd5','2026-11-20 19:00:04.098122','order.confirmed'),(46,'review-service-group','4cbf2668-6c02-4424-ace0-bf403d132673','2026-11-20 19:00:10.151823','order.confirmed'),(47,'review-service-group','a5d7d401-32b2-4c3e-b72d-d00e3b13db3c','2026-11-20 19:00:18.756011','order.confirmed'),(48,'review-service-group','adf670d6-7be3-4b92-906e-2a051207b623','2026-11-20 19:00:21.347906','order.confirmed'),(49,'review-service-group','a852d55d-08e4-4c1f-8604-6df551752cc5','2026-11-20 19:00:21.401169','order.confirmed'),(50,'review-service-group','e4958091-6f83-4ab6-a6fa-046a8633de8b','2026-11-20 19:00:48.136534','order.confirmed');
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `created_at` datetime(6) NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `comment` varchar(1000) DEFAULT NULL,
  `customer_id` bigint NOT NULL,
  `delivery_partner_id` bigint DEFAULT NULL,
  `delivery_rating` int DEFAULT NULL,
  `moderation_note` varchar(300) DEFAULT NULL,
  `order_id` bigint NOT NULL,
  `restaurant_id` bigint NOT NULL,
  `restaurant_rating` int NOT NULL,
  `reviewer_name` varchar(60) NOT NULL,
  `status` enum('HIDDEN','VISIBLE') NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_review_order` (`order_id`),
  KEY `idx_review_restaurant_status` (`restaurant_id`,`status`,`created_at`),
  KEY `idx_review_partner` (`delivery_partner_id`,`status`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
INSERT INTO `reviews` VALUES (1,'2026-11-20 12:06:12.032185','cust5176331','2026-11-20 12:06:12.032185','cust5176331','Great biryani!',10,13,4,NULL,1,2,5,'c******1','VISIBLE'),(2,'2026-11-20 12:08:18.264751','cust5176456','2026-11-20 12:08:18.264751','cust5176456','Great biryani!',14,17,4,NULL,3,3,5,'c******6','VISIBLE'),(3,'2026-11-20 12:29:00.788735','cust5177612','2026-11-20 12:29:00.788735','cust5177612','Great biryani!',22,25,4,NULL,12,4,5,'c******2','VISIBLE'),(4,'2026-11-20 12:35:11.821276','cust5178080','2026-11-20 12:35:11.821276','cust5178080','Great biryani!',26,29,4,NULL,21,5,5,'c******0','VISIBLE'),(5,'2026-11-20 18:24:47.724440','cust5199054','2026-11-20 18:24:47.724440','cust5199054','Great biryani!',32,35,4,NULL,30,6,5,'c******4','VISIBLE'),(6,'2026-11-20 18:59:53.052992','cust5201182','2026-11-20 18:59:53.052992','cust5201182','Great biryani!',46,49,4,NULL,48,9,5,'c******2','VISIBLE');
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'food_review_db'
--

--
-- Dumping routines for database 'food_review_db'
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
