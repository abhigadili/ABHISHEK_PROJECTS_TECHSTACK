-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: food_event_audit_db_gen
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
-- Current Database: `food_event_audit_db_gen`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `food_event_audit_db_gen` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `food_event_audit_db_gen`;

--
-- Table structure for table `event_audit`
--

DROP TABLE IF EXISTS `event_audit`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `event_audit` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `attempts` int DEFAULT NULL,
  `consumer_class` varchar(100) DEFAULT NULL,
  `consumer_group` varchar(100) DEFAULT NULL,
  `consumer_service` varchar(60) DEFAULT NULL,
  `correlation_id` varchar(64) DEFAULT NULL,
  `dedupe_key` varchar(200) NOT NULL,
  `duration_ms` bigint DEFAULT NULL,
  `error_details` varchar(600) DEFAULT NULL,
  `event_id` varchar(36) DEFAULT NULL,
  `event_timestamp` datetime(6) DEFAULT NULL,
  `event_type` varchar(60) DEFAULT NULL,
  `headers_json` varchar(600) DEFAULT NULL,
  `last_replay_at` datetime(6) DEFAULT NULL,
  `msg_key` varchar(100) DEFAULT NULL,
  `offset_no` bigint DEFAULT NULL,
  `partition_no` int DEFAULT NULL,
  `payload_masked` text,
  `processed_at` datetime(6) DEFAULT NULL,
  `producer_service` varchar(60) DEFAULT NULL,
  `recorded_at` datetime(6) NOT NULL,
  `replay_count` int NOT NULL,
  `role` varchar(10) NOT NULL,
  `status` varchar(20) NOT NULL,
  `topic` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_audit_dedupe` (`dedupe_key`),
  KEY `idx_audit_topic_time` (`topic`,`event_timestamp`),
  KEY `idx_audit_event` (`event_id`),
  KEY `idx_audit_status` (`status`,`processed_at`),
  KEY `idx_audit_correlation` (`correlation_id`),
  KEY `idx_audit_type` (`event_type`),
  KEY `idx_audit_role_time` (`role`,`event_timestamp`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `event_audit`
--

LOCK TABLES `event_audit` WRITE;
/*!40000 ALTER TABLE `event_audit` DISABLE KEYS */;
/*!40000 ALTER TABLE `event_audit` ENABLE KEYS */;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `processed_events`
--

LOCK TABLES `processed_events` WRITE;
/*!40000 ALTER TABLE `processed_events` DISABLE KEYS */;
/*!40000 ALTER TABLE `processed_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `topology_edges`
--

DROP TABLE IF EXISTS `topology_edges`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `topology_edges` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `class_name` varchar(100) NOT NULL,
  `group_id` varchar(100) DEFAULT NULL,
  `last_seen` datetime(6) NOT NULL,
  `method` varchar(100) DEFAULT NULL,
  `role` varchar(10) NOT NULL,
  `service` varchar(60) NOT NULL,
  `topic` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_topology` (`service`,`role`,`topic`,`class_name`),
  KEY `idx_topology_topic` (`topic`)
) ENGINE=InnoDB AUTO_INCREMENT=82 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `topology_edges`
--

LOCK TABLES `topology_edges` WRITE;
/*!40000 ALTER TABLE `topology_edges` DISABLE KEYS */;
INSERT INTO `topology_edges` VALUES (1,'UserEventProducer',NULL,'2026-11-20 11:41:01.984404',NULL,'PRODUCER','user-service','user.registered'),(2,'UserEventProducer',NULL,'2026-11-20 11:41:02.112642',NULL,'PRODUCER','user-service','notification.requested'),(3,'CustomerEventConsumer','customer-service-group','2026-11-20 11:41:02.129843','onUserRegistered','CONSUMER','customer-service','user.registered'),(4,'CustomerEventConsumer','customer-service-group','2026-11-20 11:41:02.149022','onOrderCreated','CONSUMER','customer-service','order.created'),(5,'CustomerEventConsumer','customer-service-group','2026-11-20 11:41:02.178932','onOrderStatus','CONSUMER','customer-service','order.status.updated'),(6,'RestaurantEventProducer',NULL,'2026-11-20 11:41:02.195633',NULL,'PRODUCER','restaurant-service','restaurant.registered'),(7,'RestaurantEventProducer',NULL,'2026-11-20 11:41:02.213420',NULL,'PRODUCER','restaurant-service','restaurant.approved'),(8,'RestaurantEventConsumer','restaurant-service-group','2026-11-20 11:41:02.228104','onOrderStatus','CONSUMER','restaurant-service','order.status.updated'),(9,'RestaurantEventConsumer','restaurant-service-group','2026-11-20 11:41:02.256309','onOrderConfirmed','CONSUMER','restaurant-service','order.confirmed'),(10,'RestaurantEventConsumer','restaurant-service-group','2026-11-20 11:41:02.276627','onReview','CONSUMER','restaurant-service','review.created'),(11,'MenuEventProducer',NULL,'2026-11-20 11:41:02.296183',NULL,'PRODUCER','menu-service','menu.item.created'),(12,'MenuEventProducer',NULL,'2026-11-20 11:41:02.313336',NULL,'PRODUCER','menu-service','menu.item.updated'),(13,'MenuEventConsumer','menu-service-group','2026-11-20 11:41:02.327820','onOrderConfirmed','CONSUMER','menu-service','order.confirmed'),(14,'CartEventConsumer','cart-service-group','2026-11-20 11:41:02.342472','onOrderCreated','CONSUMER','cart-service','order.created'),(15,'OrderEventProducer',NULL,'2026-11-20 11:41:02.356990',NULL,'PRODUCER','order-service','order.created'),(16,'OrderEventProducer',NULL,'2026-11-20 11:41:02.370627',NULL,'PRODUCER','order-service','order.confirmed'),(17,'OrderEventProducer',NULL,'2026-11-20 11:41:02.384261',NULL,'PRODUCER','order-service','order.cancelled'),(18,'OrderEventProducer',NULL,'2026-11-20 11:41:02.398838',NULL,'PRODUCER','order-service','order.rejected'),(19,'OrderEventProducer',NULL,'2026-11-20 11:41:02.411776',NULL,'PRODUCER','order-service','order.status.updated'),(20,'OrderEventConsumer','order-service-group','2026-11-20 11:41:02.424952','onRefundCompleted','CONSUMER','order-service','refund.completed'),(21,'OrderEventConsumer','order-service-group','2026-11-20 11:41:02.436845','onRefundInitiated','CONSUMER','order-service','refund.initiated'),(22,'OrderEventConsumer','order-service-group','2026-11-20 11:41:02.449067','onReservationFailed','CONSUMER','order-service','inventory.reservation-failed'),(23,'OrderEventConsumer','order-service-group','2026-11-20 11:41:02.460556','onPaymentFailed','CONSUMER','order-service','payment.failed'),(24,'OrderEventConsumer','order-service-group','2026-11-20 11:41:02.470908','onPaymentSuccess','CONSUMER','order-service','payment.success'),(25,'OrderEventConsumer','order-service-group','2026-11-20 11:41:02.483099','onPickedUp','CONSUMER','order-service','delivery.picked-up'),(26,'OrderEventConsumer','order-service-group','2026-11-20 11:41:02.494203','onDelivered','CONSUMER','order-service','delivery.completed'),(27,'DeliveryEventProducer',NULL,'2026-11-20 11:41:02.504333',NULL,'PRODUCER','delivery-service','delivery.assigned'),(28,'DeliveryEventProducer',NULL,'2026-11-20 11:41:02.514370',NULL,'PRODUCER','delivery-service','delivery.accepted'),(29,'DeliveryEventProducer',NULL,'2026-11-20 11:41:02.525381',NULL,'PRODUCER','delivery-service','delivery.picked-up'),(30,'DeliveryEventProducer',NULL,'2026-11-20 11:41:02.537678',NULL,'PRODUCER','delivery-service','delivery.completed'),(31,'DeliveryEventConsumer','delivery-service-group','2026-11-20 11:41:02.549613','onUserRegistered','CONSUMER','delivery-service','user.registered'),(32,'DeliveryEventConsumer','delivery-service-group','2026-11-20 11:41:02.561516','onOrderStatus','CONSUMER','delivery-service','order.status.updated'),(33,'DeliveryEventConsumer','delivery-service-group','2026-11-20 11:41:02.573547','onReview','CONSUMER','delivery-service','review.created'),(34,'NotificationEventConsumer','notification-service-group','2026-11-20 11:41:02.586181','requested','CONSUMER','notification-service','notification.requested'),(35,'NotificationEventConsumer','notification-service-group','2026-11-20 11:41:02.597698','userRegistered','CONSUMER','notification-service','user.registered'),(36,'NotificationEventConsumer','notification-service-group','2026-11-20 11:41:02.609572','restaurantApproved','CONSUMER','notification-service','restaurant.approved'),(37,'NotificationEventConsumer','notification-service-group','2026-11-20 11:41:02.622276','orderCreated','CONSUMER','notification-service','order.created'),(38,'NotificationEventConsumer','notification-service-group','2026-11-20 11:41:02.639064','paymentSuccess','CONSUMER','notification-service','payment.success'),(39,'NotificationEventConsumer','notification-service-group','2026-11-20 11:41:02.658567','paymentFailed','CONSUMER','notification-service','payment.failed'),(40,'NotificationEventConsumer','notification-service-group','2026-11-20 11:41:02.671106','orderConfirmed','CONSUMER','notification-service','order.confirmed'),(41,'NotificationEventConsumer','notification-service-group','2026-11-20 11:41:02.690915','orderStatus','CONSUMER','notification-service','order.status.updated'),(42,'NotificationEventConsumer','notification-service-group','2026-11-20 11:41:02.706847','orderRejected','CONSUMER','notification-service','order.rejected'),(43,'NotificationEventConsumer','notification-service-group','2026-11-20 11:41:02.724599','orderCancelled','CONSUMER','notification-service','order.cancelled'),(44,'NotificationEventConsumer','notification-service-group','2026-11-20 11:41:02.747950','refundInitiated','CONSUMER','notification-service','refund.initiated'),(45,'NotificationEventConsumer','notification-service-group','2026-11-20 11:41:02.780011','refundCompleted','CONSUMER','notification-service','refund.completed'),(46,'NotificationEventConsumer','notification-service-group','2026-11-20 11:41:02.799555','deliveryAssigned','CONSUMER','notification-service','delivery.assigned'),(47,'NotificationEventConsumer','notification-service-group','2026-11-20 11:41:02.813314','deliveryAccepted','CONSUMER','notification-service','delivery.accepted'),(48,'NotificationEventConsumer','notification-service-group','2026-11-20 11:41:02.837000','deliveryPickedUp','CONSUMER','notification-service','delivery.picked-up'),(49,'NotificationEventConsumer','notification-service-group','2026-11-20 11:41:02.851897','lowStock','CONSUMER','notification-service','inventory.low-stock'),(50,'ReviewEventProducer',NULL,'2026-11-20 11:41:02.863174',NULL,'PRODUCER','review-service','review.created'),(51,'ReviewEventConsumer','review-service-group','2026-11-20 11:41:02.871721','onDeliveryCompleted','CONSUMER','review-service','delivery.completed'),(52,'ReviewEventConsumer','review-service-group','2026-11-20 11:41:02.881373','onOrderConfirmed','CONSUMER','review-service','order.confirmed'),(53,'CouponEventProducer',NULL,'2026-11-20 11:41:02.891882',NULL,'PRODUCER','coupon-service','coupon.redeemed'),(54,'CouponEventConsumer','coupon-service-group','2026-11-20 11:41:02.903832','onOrderConfirmed','CONSUMER','coupon-service','order.confirmed'),(55,'InventoryEventProducer',NULL,'2026-11-20 11:41:02.915054',NULL,'PRODUCER','inventory-service','inventory.updated'),(56,'InventoryEventProducer',NULL,'2026-11-20 11:41:02.936157',NULL,'PRODUCER','inventory-service','inventory.low-stock'),(57,'InventoryEventProducer',NULL,'2026-11-20 11:41:02.950072',NULL,'PRODUCER','inventory-service','inventory.reservation-failed'),(58,'InventoryEventConsumer','inventory-service-group','2026-11-20 11:41:02.962559','onOrderConfirmed','CONSUMER','inventory-service','order.confirmed'),(59,'InventoryEventConsumer','inventory-service-group','2026-11-20 11:41:02.974836','onOrderCancelled','CONSUMER','inventory-service','order.cancelled'),(60,'InventoryEventConsumer','inventory-service-group','2026-11-20 11:41:02.986941','onOrderRejected','CONSUMER','inventory-service','order.rejected'),(61,'SearchEventConsumer','search-service-group','2026-11-20 11:41:03.001335','restaurant','CONSUMER','search-service','restaurant.approved'),(62,'SearchEventConsumer','search-service-group','2026-11-20 11:41:03.018049','itemCreated','CONSUMER','search-service','menu.item.created'),(63,'SearchEventConsumer','search-service-group','2026-11-20 11:41:03.030349','itemUpdated','CONSUMER','search-service','menu.item.updated'),(64,'SearchEventConsumer','search-service-group','2026-11-20 11:41:03.045625','review','CONSUMER','search-service','review.created'),(65,'AdminEventConsumer','admin-service-group','2026-11-20 11:41:03.060070','registered','CONSUMER','admin-service','restaurant.registered'),(66,'AdminEventConsumer','admin-service-group','2026-11-20 11:41:03.071915','approved','CONSUMER','admin-service','restaurant.approved'),(67,'AdminEventConsumer','admin-service-group','2026-11-20 11:41:03.082841','confirmed','CONSUMER','admin-service','order.confirmed'),(68,'AdminEventConsumer','admin-service-group','2026-11-20 11:41:03.093441','paymentFailed','CONSUMER','admin-service','payment.failed'),(69,'AdminEventConsumer','admin-service-group','2026-11-20 11:41:03.104801','refund','CONSUMER','admin-service','refund.completed'),(70,'AdminEventConsumer','admin-service-group','2026-11-20 11:41:03.115831','lowStock','CONSUMER','admin-service','inventory.low-stock'),(71,'AdminEventConsumer','admin-service-group','2026-11-20 11:41:03.126518','delivered','CONSUMER','admin-service','delivery.completed'),(72,'PaymentEventProducer',NULL,'2026-11-20 11:41:03.138078',NULL,'PRODUCER','payment-service','payment.initiated'),(73,'PaymentEventProducer',NULL,'2026-11-20 11:41:03.150097',NULL,'PRODUCER','payment-service','payment.success'),(74,'PaymentEventProducer',NULL,'2026-11-20 11:41:03.165977',NULL,'PRODUCER','payment-service','payment.failed'),(75,'PaymentEventProducer',NULL,'2026-11-20 11:41:03.179999',NULL,'PRODUCER','payment-service','refund.initiated'),(76,'PaymentEventProducer',NULL,'2026-11-20 11:41:03.193580',NULL,'PRODUCER','payment-service','refund.completed'),(77,'PaymentEventConsumer','payment-service-group','2026-11-20 11:41:03.207184','onOrderCreated','CONSUMER','payment-service','order.created'),(78,'PaymentEventConsumer','payment-service-group','2026-11-20 11:41:03.219862','onOrderCancelled','CONSUMER','payment-service','order.cancelled'),(79,'PaymentEventConsumer','payment-service-group','2026-11-20 11:41:03.237314','onOrderRejected','CONSUMER','payment-service','order.rejected'),(80,'AuditConsumers','event-audit-service-group','2026-11-20 11:41:03.260113','topology','CONSUMER','event-audit-service','audit.topology'),(81,'AuditConsumers','event-audit-service-group','2026-11-20 11:41:03.278035','processing','CONSUMER','event-audit-service','audit.event-processing');
/*!40000 ALTER TABLE `topology_edges` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'food_event_audit_db_gen'
--

--
-- Dumping routines for database 'food_event_audit_db_gen'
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
