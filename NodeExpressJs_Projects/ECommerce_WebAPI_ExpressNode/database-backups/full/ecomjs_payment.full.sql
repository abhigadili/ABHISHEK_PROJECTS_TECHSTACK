-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: 127.0.0.1    Database: ecomjs_payment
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
-- Current Database: `ecomjs_payment`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `ecomjs_payment` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `ecomjs_payment`;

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
INSERT INTO `ecomjs_inbox` VALUES ('0cda1d7f-f083-4857-96dd-dadf676560bb','payment.process','2026-12-09 19:27:45.435'),('13584035-2bde-4fb0-a814-f1c480bdb8c6','payment.process','2026-12-09 19:49:19.047'),('1702e904-053e-466b-bb8c-25b63c8ddf45','payment.process','2026-12-09 19:37:02.222'),('29dbcb53-2df6-45fe-bcb9-59286e9ebc16','payment.refund','2026-12-09 19:26:23.545'),('310c9280-1cd6-44f2-8886-663d9c7aa176','payment.refund','2026-12-09 19:27:49.539'),('4626b230-55df-4d5b-944d-c48af078ca46','payment.refund','2026-12-09 19:49:25.743'),('4d033388-c7cb-4f4b-b359-d5effd6757da','payment.refund','2026-12-09 19:49:29.147'),('5751cc65-e15c-49e5-93b2-8f00c1020385','payment.process','2026-12-09 19:36:56.129'),('622dcfed-92c7-473a-a6b8-a3622a08f445','payment.refund','2026-12-09 19:27:47.287'),('67cd3816-da1c-412e-ad37-74b84a55b985','payment.process','2026-12-09 19:25:42.113'),('7775f5f9-d6c2-4a5a-934d-e5b54e2e2901','payment.process','2026-12-09 19:27:38.809'),('7a0d867b-2c0c-4348-b3da-0a70b70b7809','payment.process','2026-12-09 19:26:18.309'),('825838ec-8628-4326-9eec-7f8632924511','payment.process','2026-12-09 19:27:41.123'),('8a88f080-a488-44b4-9978-1fc2ee39b940','payment.process','2026-12-09 19:26:14.454'),('943fafba-48ce-4119-9435-b139077bb760','payment.process','2026-12-09 19:36:58.373'),('9c128bbf-9246-4385-b4d1-d40fd439535e','payment.refund','2026-12-09 19:26:54.367'),('a6df60fb-5d44-4664-aa72-2219d1070879','payment.refund','2026-12-09 19:37:04.047'),('ba2771c6-0c9c-47a3-b7e3-9bc90ff6035b','payment.process','2026-12-09 19:49:24.737'),('bcb42242-fa90-4200-af32-e03705ac5595','payment.refund','2026-12-09 19:26:51.365'),('c0818c0d-3f8b-47d4-887e-8aa880d01a5f','payment.process','2026-12-09 19:26:45.683'),('ca83313e-ca31-479e-bc44-493bca9c1af1','payment.refund','2026-12-09 19:26:20.137'),('cabb4fff-a577-4f55-8fca-838fd7c3ac42','payment.process','2026-12-09 19:26:43.417'),('ed535cf5-7365-4761-bfc3-ffa468f3cc3a','payment.process','2026-12-09 19:49:21.282'),('f1d6019b-3511-49bd-ab89-4866aa8b87fc','payment.refund','2026-12-09 19:37:07.043'),('fd32ec04-4241-4bc0-a7bb-4abe3176b417','payment.process','2026-12-09 19:26:49.537');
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
INSERT INTO `ecomjs_migrations` VALUES ('000_outbox_inbox','2026-12-09 19:24:05'),('001_payment_schema','2026-12-09 19:24:05');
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
INSERT INTO `ecomjs_outbox` VALUES ('0cb33cd5-6d6b-43a7-84b8-d9dd5deca3b1','kafka','ecomjs.payment-events','0554d718-0b86-4bc6-974c-535bb0734df5','PaymentFailed','{\"reason\": \"Your card was declined by the issuer.\", \"orderId\": \"0554d718-0b86-4bc6-974c-535bb0734df5\"}','163178d3176d40728c2f37d7587c54d1','sent',1,NULL,'2026-12-09 19:36:58.374','2026-12-09 19:36:58.749'),('14d083f5-7292-4bd0-b7c2-dbc79a540b3c','kafka','ecomjs.payment-events','57dc8f05-9920-46ee-b3f6-03775479c01c','RefundCompleted','{\"amount\": 1004, \"orderId\": \"7ddeb148-9997-4e5c-9321-d5465f0a85ef\", \"refundId\": \"c5e3df06-e36b-456e-a80d-4ef542f5a4c5\", \"returnId\": \"57dc8f05-9920-46ee-b3f6-03775479c01c\"}','72239d4232fb4a29abd80ff334c94a06','sent',1,NULL,'2026-12-09 19:26:51.368','2026-12-09 19:26:51.738'),('29a0d078-a263-492c-8996-83b14725182e','kafka','ecomjs.payment-events','7ddeb148-9997-4e5c-9321-d5465f0a85ef','PaymentSucceeded','{\"orderId\": \"7ddeb148-9997-4e5c-9321-d5465f0a85ef\", \"transactionRef\": \"upi_9ff392e10e2c4dcd89ea0812a\"}','2d0048305dac465eb3ca5cdf9b9c9bff','sent',1,NULL,'2026-12-09 19:26:49.538','2026-12-09 19:26:49.677'),('30dd0e4b-f383-41c2-96e9-767a7281fd3f','kafka','ecomjs.payment-events','e486fb74-0b77-4ee8-84a1-e6509cfa2525','PaymentSucceeded','{\"orderId\": \"e486fb74-0b77-4ee8-84a1-e6509cfa2525\", \"transactionRef\": \"ch_07a7cea9619d48acb4cecc099\"}','bc2a4d9bdbbd424584397540782dc1cd','sent',1,NULL,'2026-12-09 19:26:43.418','2026-12-09 19:26:43.540'),('4b4b286c-b56e-4542-9cea-4f32792635a1','kafka','ecomjs.payment-events','e5012a78-d0b2-49d7-9444-f9d0acbeb67a','PaymentSucceeded','{\"orderId\": \"e5012a78-d0b2-49d7-9444-f9d0acbeb67a\", \"transactionRef\": \"upi_807fca7cce0042429f837601e\"}','4ba8c26fa6cc471db9893683d6f1419a','sent',1,NULL,'2026-12-09 19:49:24.739','2026-12-09 19:49:24.943'),('501d841d-0b24-45c6-9974-b53542c2e38d','kafka','ecomjs.payment-events','ff3f114f-aef5-4e81-9f27-4c4fce7113a1','PaymentFailed','{\"reason\": \"Your card was declined by the issuer.\", \"orderId\": \"ff3f114f-aef5-4e81-9f27-4c4fce7113a1\"}','5b3648c9289a4a31976c678f93ad1844','sent',1,NULL,'2026-12-09 19:26:14.455','2026-12-09 19:26:14.797'),('55b4d2df-f076-434a-9706-c69933b61633','kafka','ecomjs.payment-events','3518ad46-12ab-43c5-92bf-ea11248df45a','PaymentSucceeded','{\"orderId\": \"3518ad46-12ab-43c5-92bf-ea11248df45a\", \"transactionRef\": \"ch_dd4afd5d6ee24ce0982a29529\"}','a9bdaa896fd0495caadadb276ccd7df7','sent',1,NULL,'2026-12-09 19:36:56.130','2026-12-09 19:36:56.287'),('5777afa7-2806-4678-ac95-4f063756cfd1','kafka','ecomjs.payment-events','526c069f-59c3-43a2-8f23-119b9ed701a6','RefundCompleted','{\"amount\": 1004, \"orderId\": \"87c99a74-ab1d-42d4-8cfd-ff65f1d14066\", \"refundId\": \"3cb2e83f-3427-453d-8d2d-38e2b5ae9673\", \"returnId\": \"526c069f-59c3-43a2-8f23-119b9ed701a6\"}','be56697c9cdc4902b1145bc2843be49f','sent',1,NULL,'2026-12-09 19:26:20.140','2026-12-09 19:26:20.531'),('5c319c14-c8e5-482d-a585-002b6af30238','kafka','ecomjs.payment-events','36716099-ba90-479f-83e0-0a456d48287e','RefundCompleted','{\"amount\": 8999, \"orderId\": \"3c5b61dc-40f0-421c-b7f0-5c3df02a4356\", \"refundId\": \"cbe045e6-b1f9-4679-b316-225d5c685628\", \"returnId\": \"36716099-ba90-479f-83e0-0a456d48287e\"}','d270c74a531c430380afe32b41a571d9','sent',1,NULL,'2026-12-09 19:26:23.548','2026-12-09 19:26:23.799'),('64f98d04-9476-4d96-913b-b55d6cb41269','kafka','ecomjs.payment-events','c9beaee6-43a1-404b-a878-ddeb56655a2c','PaymentSucceeded','{\"orderId\": \"c9beaee6-43a1-404b-a878-ddeb56655a2c\", \"transactionRef\": \"ch_238d475192174f2fa8e7ca3c8\"}','43930f6b0d9c4944b1822a8e8ad1028c','sent',1,NULL,'2026-12-09 19:49:19.050','2026-12-09 19:49:19.206'),('66fde66c-a079-4afb-b0c4-ec2643ce85b9','kafka','ecomjs.payment-events','61e4705f-780b-4894-9cfa-08404a275a02','RefundCompleted','{\"amount\": 8525.27, \"orderId\": \"c9beaee6-43a1-404b-a878-ddeb56655a2c\", \"refundId\": \"b9905afc-4ab9-40da-9b97-87d834911bb1\", \"returnId\": \"61e4705f-780b-4894-9cfa-08404a275a02\"}','70755b569ee249eea0a7529e65da3aae','sent',1,NULL,'2026-12-09 19:49:29.151','2026-12-09 19:49:29.485'),('675d20be-7fac-4dd1-99c6-4807c80854b0','kafka','ecomjs.payment-events','428a8ba3-1600-44fa-acd9-068229a01355','PaymentSucceeded','{\"orderId\": \"428a8ba3-1600-44fa-acd9-068229a01355\", \"transactionRef\": \"upi_a4ede20a0cd142fcb71e13ad3\"}','97a97949ca2f44f684c9e3dde6fdec85','sent',1,NULL,'2026-12-09 19:37:02.223','2026-12-09 19:37:02.414'),('7ea1b2f6-572a-48f6-8298-d50f10b541b8','kafka','ecomjs.payment-events','87c99a74-ab1d-42d4-8cfd-ff65f1d14066','PaymentSucceeded','{\"orderId\": \"87c99a74-ab1d-42d4-8cfd-ff65f1d14066\", \"transactionRef\": \"upi_f027209e34cb4f1eac424a1e9\"}','08278c625f084dcfa3b94efccaa5655d','sent',1,NULL,'2026-12-09 19:26:18.310','2026-12-09 19:26:18.467'),('9540b834-07e2-42a0-962f-6c610ff8bf2c','kafka','ecomjs.payment-events','3c5b61dc-40f0-421c-b7f0-5c3df02a4356','PaymentSucceeded','{\"orderId\": \"3c5b61dc-40f0-421c-b7f0-5c3df02a4356\", \"transactionRef\": \"ch_d68aa64845e74e1183472c82c\"}','6ed2751114674d75b21293394e34c399','sent',1,NULL,'2026-12-09 19:25:42.115','2026-12-09 19:25:42.230'),('98986706-bd22-48c9-8106-85d433ac3d66','kafka','ecomjs.payment-events','4eaefdbc-2734-41db-ab53-3da396f0ee04','RefundCompleted','{\"amount\": 8525.27, \"orderId\": \"28f0458d-0702-4da6-8333-78103aee1cd7\", \"refundId\": \"d6b43069-6d41-41a6-9770-45c06bdc8741\", \"returnId\": \"4eaefdbc-2734-41db-ab53-3da396f0ee04\"}','7374391a7c35419786611a883e81538a','sent',1,NULL,'2026-12-09 19:27:49.547','2026-12-09 19:27:49.692'),('aa2d95f4-1d58-4613-b41f-ac973b3aa242','kafka','ecomjs.payment-events','c0124272-88d3-4160-bcb3-f2d972a625ca','PaymentFailed','{\"reason\": \"Your card was declined by the issuer.\", \"orderId\": \"c0124272-88d3-4160-bcb3-f2d972a625ca\"}','67cd2e7f0a704cb4b3d1806517eee4c9','sent',1,NULL,'2026-12-09 19:27:41.127','2026-12-09 19:27:41.438'),('b0c71652-4ccf-49d8-8369-34a99f9b4a7b','kafka','ecomjs.payment-events','25b88337-13a8-4cc3-a6b8-b40d087deb98','PaymentFailed','{\"reason\": \"Your card was declined by the issuer.\", \"orderId\": \"25b88337-13a8-4cc3-a6b8-b40d087deb98\"}','4fc7ae8cedbc44c591d9c704ae199795','sent',1,NULL,'2026-12-09 19:49:21.283','2026-12-09 19:49:21.674'),('c92ae949-fceb-4148-b6f9-8000375a8c97','kafka','ecomjs.payment-events','361c784d-1218-42c6-90e7-866584ca535e','RefundCompleted','{\"amount\": 1004, \"orderId\": \"e5012a78-d0b2-49d7-9444-f9d0acbeb67a\", \"refundId\": \"828315ab-e3c4-44fb-a4e6-29b352ca7076\", \"returnId\": \"361c784d-1218-42c6-90e7-866584ca535e\"}','06d73e7fdca4436fa4dfc9f589d25a80','sent',1,NULL,'2026-12-09 19:49:25.750','2026-12-09 19:49:25.806'),('cb05983d-e04c-4284-a524-1783be5b497a','kafka','ecomjs.payment-events','e64e9d78-51f7-4c0f-a55c-838995fa4907','RefundCompleted','{\"amount\": 8525.27, \"orderId\": \"3518ad46-12ab-43c5-92bf-ea11248df45a\", \"refundId\": \"5b4f59e5-0dee-4855-96b4-f435315eb59f\", \"returnId\": \"e64e9d78-51f7-4c0f-a55c-838995fa4907\"}','3055d67131eb43bfa3627ecd97af5589','sent',1,NULL,'2026-12-09 19:37:07.045','2026-12-09 19:37:07.340'),('dd9362d0-a29c-4d4d-a847-7f0dcc233fa8','kafka','ecomjs.payment-events','d2744591-051d-4a3d-9abb-1cd4cbfbdc41','RefundCompleted','{\"amount\": 1004, \"orderId\": \"f4544ff0-d4d4-4797-bf27-e01e8748457f\", \"refundId\": \"9d16b35d-d9da-48bb-aba6-6a77d25abf81\", \"returnId\": \"d2744591-051d-4a3d-9abb-1cd4cbfbdc41\"}','7119f86e3bce46b2b1695c2a99bc135b','sent',1,NULL,'2026-12-09 19:27:47.292','2026-12-09 19:27:47.613'),('de16ef08-a7f1-4b47-85e9-1eb1ce28a96e','kafka','ecomjs.payment-events','f4544ff0-d4d4-4797-bf27-e01e8748457f','PaymentSucceeded','{\"orderId\": \"f4544ff0-d4d4-4797-bf27-e01e8748457f\", \"transactionRef\": \"upi_867c5e152fdc4b9ca8298502c\"}','9bbbd3262b9b4d72a19ec7b1c24ac36c','sent',1,NULL,'2026-12-09 19:27:45.437','2026-12-09 19:27:45.539'),('e0dc44a0-01b6-45fa-9116-aed31c1e400b','kafka','ecomjs.payment-events','b63d45bf-6fcc-4d75-a218-9c7a72bb797b','RefundCompleted','{\"amount\": 1004, \"orderId\": \"428a8ba3-1600-44fa-acd9-068229a01355\", \"refundId\": \"d337d421-88a4-43d1-84cc-39811deffa80\", \"returnId\": \"b63d45bf-6fcc-4d75-a218-9c7a72bb797b\"}','9d7c6ea39d294cfb8ca30d2303d4210b','sent',1,NULL,'2026-12-09 19:37:04.050','2026-12-09 19:37:04.075'),('f175c609-54ff-42db-ae97-22c8d0f9402a','kafka','ecomjs.payment-events','28f0458d-0702-4da6-8333-78103aee1cd7','PaymentSucceeded','{\"orderId\": \"28f0458d-0702-4da6-8333-78103aee1cd7\", \"transactionRef\": \"ch_501e201d4d5c4aa4bd1db5a1d\"}','9184a9f55dc14fa880e3a2dee4c1ffdc','sent',1,NULL,'2026-12-09 19:27:38.816','2026-12-09 19:27:38.940'),('f9dcd656-4522-4aab-8097-666c70654265','kafka','ecomjs.payment-events','6c2f2d4d-ce11-420a-afa2-117b589fc4d4','PaymentFailed','{\"reason\": \"Your card was declined by the issuer.\", \"orderId\": \"6c2f2d4d-ce11-420a-afa2-117b589fc4d4\"}','eb450ee009294a7fa804ce6400a4f806','sent',1,NULL,'2026-12-09 19:26:45.683','2026-12-09 19:26:46.007'),('fabe768c-6b84-4f75-9978-315155c349bf','kafka','ecomjs.payment-events','8fdc6cab-adf1-421b-8c54-4bf281c535fe','RefundCompleted','{\"amount\": 8525.27, \"orderId\": \"e486fb74-0b77-4ee8-84a1-e6509cfa2525\", \"refundId\": \"f5aa3f60-e0b9-4c24-865b-32d1b4040c9c\", \"returnId\": \"8fdc6cab-adf1-421b-8c54-4bf281c535fe\"}','5756ea98bce543d38c54c1ab8a717da7','sent',1,NULL,'2026-12-09 19:26:54.373','2026-12-09 19:26:54.605');
/*!40000 ALTER TABLE `ecomjs_outbox` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ecomjs_payments`
--

DROP TABLE IF EXISTS `ecomjs_payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_payments` (
  `id` char(36) NOT NULL,
  `order_id` char(36) NOT NULL,
  `user_id` char(36) NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `currency` char(3) NOT NULL DEFAULT 'INR',
  `method` varchar(20) NOT NULL,
  `status` varchar(20) NOT NULL,
  `transaction_ref` varchar(60) DEFAULT NULL,
  `failure_reason` varchar(300) DEFAULT NULL,
  `refunded_amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ux_pay_order` (`order_id`),
  KEY `ix_pay_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_payments`
--

LOCK TABLES `ecomjs_payments` WRITE;
/*!40000 ALTER TABLE `ecomjs_payments` DISABLE KEYS */;
INSERT INTO `ecomjs_payments` VALUES ('0f4ff27f-b9dd-4a4b-81a8-ebb2d352316d','7ddeb148-9997-4e5c-9321-d5465f0a85ef','3943a461-e961-4448-9f5b-02579117f309',1004.00,'INR','upi','Refunded','upi_9ff392e10e2c4dcd89ea0812a',NULL,1004.00,'2026-12-09 19:26:49.538','2026-12-09 13:56:51.367'),('2b2012c0-d695-453f-8413-a5f678ab6f24','e486fb74-0b77-4ee8-84a1-e6509cfa2525','f23f2a8f-2931-491a-8309-1936cfadb407',9228.00,'INR','card','PartiallyRefunded','ch_07a7cea9619d48acb4cecc099',NULL,8525.27,'2026-12-09 19:26:43.417','2026-12-09 13:56:54.371'),('3655eae2-1c03-43be-bc46-309649b4879e','c9beaee6-43a1-404b-a878-ddeb56655a2c','f7c5b7f1-61f4-4ddc-8efb-de55aa35912b',9228.00,'INR','card','PartiallyRefunded','ch_238d475192174f2fa8e7ca3c8',NULL,8525.27,'2026-12-09 19:49:19.048','2026-12-09 14:19:29.149'),('3f798531-507b-453e-9e08-5be0132f382a','c0124272-88d3-4160-bcb3-f2d972a625ca','3943a461-e961-4448-9f5b-02579117f309',1004.00,'INR','card','Failed',NULL,'Your card was declined by the issuer.',0.00,'2026-12-09 19:27:41.124',NULL),('438a92bf-0c1e-4e52-9b9b-7767da8bffc4','ff3f114f-aef5-4e81-9f27-4c4fce7113a1','3943a461-e961-4448-9f5b-02579117f309',1004.00,'INR','card','Failed',NULL,'Your card was declined by the issuer.',0.00,'2026-12-09 19:26:14.454',NULL),('513477b5-3228-4197-b51c-76250ed5e6f6','87c99a74-ab1d-42d4-8cfd-ff65f1d14066','3943a461-e961-4448-9f5b-02579117f309',1004.00,'INR','upi','Refunded','upi_f027209e34cb4f1eac424a1e9',NULL,1004.00,'2026-12-09 19:26:18.309','2026-12-09 13:56:20.139'),('54c310c2-690b-410c-905b-4709f6d1a30a','f4544ff0-d4d4-4797-bf27-e01e8748457f','3943a461-e961-4448-9f5b-02579117f309',1004.00,'INR','upi','Refunded','upi_867c5e152fdc4b9ca8298502c',NULL,1004.00,'2026-12-09 19:27:45.436','2026-12-09 13:57:47.290'),('5f321175-0f40-4383-ac8b-abb3a412f04a','3518ad46-12ab-43c5-92bf-ea11248df45a','7178da11-7bc1-457c-91d0-424239900202',9228.00,'INR','card','PartiallyRefunded','ch_dd4afd5d6ee24ce0982a29529',NULL,8525.27,'2026-12-09 19:36:56.130','2026-12-09 14:07:07.044'),('6b625c77-09c2-4f47-9a89-56d6c6ae95c9','28f0458d-0702-4da6-8333-78103aee1cd7','e238990e-8906-4e71-83ed-714280e0d180',9228.00,'INR','card','PartiallyRefunded','ch_501e201d4d5c4aa4bd1db5a1d',NULL,8525.27,'2026-12-09 19:27:38.813','2026-12-09 13:57:49.544'),('7607cc38-66ce-43b3-a5e0-1927c1754c03','0554d718-0b86-4bc6-974c-535bb0734df5','3943a461-e961-4448-9f5b-02579117f309',1004.00,'INR','card','Failed',NULL,'Your card was declined by the issuer.',0.00,'2026-12-09 19:36:58.374',NULL),('b5b5d5ea-f0d7-47c5-bcc9-ae1b8cc8e8c5','3c5b61dc-40f0-421c-b7f0-5c3df02a4356','1520deca-66c1-4043-8c64-7521a95e7e9f',9728.00,'INR','card','PartiallyRefunded','ch_d68aa64845e74e1183472c82c',NULL,8999.00,'2026-12-09 19:25:42.115','2026-12-09 13:56:23.547'),('b8e8c817-4b9a-40b8-a519-f646c90489a4','428a8ba3-1600-44fa-acd9-068229a01355','3943a461-e961-4448-9f5b-02579117f309',1004.00,'INR','upi','Refunded','upi_a4ede20a0cd142fcb71e13ad3',NULL,1004.00,'2026-12-09 19:37:02.222','2026-12-09 14:07:04.049'),('d902e2a0-ead3-4dcb-a5dd-8143814351cc','e5012a78-d0b2-49d7-9444-f9d0acbeb67a','3943a461-e961-4448-9f5b-02579117f309',1004.00,'INR','upi','Refunded','upi_807fca7cce0042429f837601e',NULL,1004.00,'2026-12-09 19:49:24.738','2026-12-09 14:19:25.747'),('d914ec2f-2219-4471-8725-d3b5691ba2f0','25b88337-13a8-4cc3-a6b8-b40d087deb98','3943a461-e961-4448-9f5b-02579117f309',1004.00,'INR','card','Failed',NULL,'Your card was declined by the issuer.',0.00,'2026-12-09 19:49:21.282',NULL),('e51d36fa-970b-4dc7-9734-56f03008e445','6c2f2d4d-ce11-420a-afa2-117b589fc4d4','3943a461-e961-4448-9f5b-02579117f309',1004.00,'INR','card','Failed',NULL,'Your card was declined by the issuer.',0.00,'2026-12-09 19:26:45.683',NULL);
/*!40000 ALTER TABLE `ecomjs_payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ecomjs_refunds`
--

DROP TABLE IF EXISTS `ecomjs_refunds`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_refunds` (
  `id` char(36) NOT NULL,
  `payment_id` char(36) NOT NULL,
  `return_id` char(36) DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL,
  `status` varchar(12) NOT NULL,
  `transaction_ref` varchar(60) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `ux_refund_return` (`payment_id`,`return_id`),
  CONSTRAINT `fk_refund_pay` FOREIGN KEY (`payment_id`) REFERENCES `ecomjs_payments` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_refunds`
--

LOCK TABLES `ecomjs_refunds` WRITE;
/*!40000 ALTER TABLE `ecomjs_refunds` DISABLE KEYS */;
INSERT INTO `ecomjs_refunds` VALUES ('3cb2e83f-3427-453d-8d2d-38e2b5ae9673','513477b5-3228-4197-b51c-76250ed5e6f6','526c069f-59c3-43a2-8f23-119b9ed701a6',1004.00,'Succeeded','re_a201b34ba9ba4738ae0192f06','2026-12-09 19:26:20.139'),('5b4f59e5-0dee-4855-96b4-f435315eb59f','5f321175-0f40-4383-ac8b-abb3a412f04a','e64e9d78-51f7-4c0f-a55c-838995fa4907',8525.27,'Succeeded','re_f534e088de304544a0f8db558','2026-12-09 19:37:07.044'),('828315ab-e3c4-44fb-a4e6-29b352ca7076','d902e2a0-ead3-4dcb-a5dd-8143814351cc','361c784d-1218-42c6-90e7-866584ca535e',1004.00,'Succeeded','re_a0446fcb20b14aa98a3fc3670','2026-12-09 19:49:25.746'),('9d16b35d-d9da-48bb-aba6-6a77d25abf81','54c310c2-690b-410c-905b-4709f6d1a30a','d2744591-051d-4a3d-9abb-1cd4cbfbdc41',1004.00,'Succeeded','re_a8df8dcccf344019880f8815a','2026-12-09 19:27:47.289'),('b9905afc-4ab9-40da-9b97-87d834911bb1','3655eae2-1c03-43be-bc46-309649b4879e','61e4705f-780b-4894-9cfa-08404a275a02',8525.27,'Succeeded','re_cff542887cf4406a80a6f0890','2026-12-09 19:49:29.148'),('c5e3df06-e36b-456e-a80d-4ef542f5a4c5','0f4ff27f-b9dd-4a4b-81a8-ebb2d352316d','57dc8f05-9920-46ee-b3f6-03775479c01c',1004.00,'Succeeded','re_5adf4efd85994a8e8c42ba3d7','2026-12-09 19:26:51.366'),('cbe045e6-b1f9-4679-b316-225d5c685628','b5b5d5ea-f0d7-47c5-bcc9-ae1b8cc8e8c5','36716099-ba90-479f-83e0-0a456d48287e',8999.00,'Succeeded','re_b85410c006f84ffb8551388c3','2026-12-09 19:26:23.547'),('d337d421-88a4-43d1-84cc-39811deffa80','b8e8c817-4b9a-40b8-a519-f646c90489a4','b63d45bf-6fcc-4d75-a218-9c7a72bb797b',1004.00,'Succeeded','re_9b3eec482a464ebb800476cc4','2026-12-09 19:37:04.049'),('d6b43069-6d41-41a6-9770-45c06bdc8741','6b625c77-09c2-4f47-9a89-56d6c6ae95c9','4eaefdbc-2734-41db-ab53-3da396f0ee04',8525.27,'Succeeded','re_f4c070850cb7429d93ba80d4d','2026-12-09 19:27:49.542'),('f5aa3f60-e0b9-4c24-865b-32d1b4040c9c','2b2012c0-d695-453f-8413-a5f678ab6f24','8fdc6cab-adf1-421b-8c54-4bf281c535fe',8525.27,'Succeeded','re_090eb3a49c5240e9b6f8c2c3e','2026-12-09 19:26:54.371');
/*!40000 ALTER TABLE `ecomjs_refunds` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'ecomjs_payment'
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
