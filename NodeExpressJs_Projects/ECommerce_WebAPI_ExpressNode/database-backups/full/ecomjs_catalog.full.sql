-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: 127.0.0.1    Database: ecomjs_catalog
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
-- Current Database: `ecomjs_catalog`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `ecomjs_catalog` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `ecomjs_catalog`;

--
-- Table structure for table `ecomjs_brands`
--

DROP TABLE IF EXISTS `ecomjs_brands`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_brands` (
  `id` char(36) NOT NULL,
  `name` varchar(120) NOT NULL,
  `slug` varchar(140) NOT NULL,
  `description` varchar(500) DEFAULT NULL,
  `logo_url` varchar(400) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ux_brand_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_brands`
--

LOCK TABLES `ecomjs_brands` WRITE;
/*!40000 ALTER TABLE `ecomjs_brands` DISABLE KEYS */;
INSERT INTO `ecomjs_brands` VALUES ('03f12f99-596f-4ad2-b355-7ad9ebe4e52c','Orbit','orbit','Orbit brand',NULL),('16b1f427-f1d2-4c34-b947-d17301eecafd','Urban','urban','Urban brand',NULL),('34a2e67b-37d5-4795-8ce9-75f42c749abb','Pinnacle','pinnacle','Pinnacle brand',NULL),('3c9f7643-d0ca-4100-ac9c-4643e82939b1','Nova','nova','Nova brand',NULL),('57044086-66bd-4940-a2a7-5f70b4c0e3d4','Zenith','zenith','Zenith brand',NULL),('c66dfeb0-ccda-4f82-bc99-05aeedfde56a','Lumen','lumen','Lumen brand',NULL),('edffe273-6c60-4c84-89cf-5076ef7dd84a','Aero','aero','Aero brand',NULL),('f5f2778c-99e1-4103-ab44-fcc5ae2d6afc','Acme','acme','Acme brand',NULL);
/*!40000 ALTER TABLE `ecomjs_brands` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ecomjs_categories`
--

DROP TABLE IF EXISTS `ecomjs_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_categories` (
  `id` char(36) NOT NULL,
  `name` varchar(120) NOT NULL,
  `slug` varchar(140) NOT NULL,
  `description` varchar(500) DEFAULT NULL,
  `parent_id` char(36) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ux_cat_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_categories`
--

LOCK TABLES `ecomjs_categories` WRITE;
/*!40000 ALTER TABLE `ecomjs_categories` DISABLE KEYS */;
INSERT INTO `ecomjs_categories` VALUES ('2097e88b-5b2c-482a-8294-ac7e0f059ad5','Mobiles','mobiles','Mobiles products',NULL),('6b29e22e-33be-4616-ba07-50c17b2c19e4','Computers','computers','Computers products',NULL),('83b3a039-ea49-439d-9d50-9c66d0ba1447','Electronics','electronics','Electronics products',NULL),('a6d71062-7d40-4a5b-acc8-834df1a66412','Fashion','fashion','Fashion products',NULL),('a7a33100-7cf0-4d4e-bddd-d8df90fffea1','Home & Kitchen','home-and-kitchen','Home & Kitchen products',NULL),('c04aa979-3c9b-45e6-817a-969ba60233e2','Sports','sports','Sports products',NULL),('d4ed13cb-fe57-4a2c-9bfe-97321d09e004','Books','books','Books products',NULL);
/*!40000 ALTER TABLE `ecomjs_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ecomjs_coupon_redemptions`
--

DROP TABLE IF EXISTS `ecomjs_coupon_redemptions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_coupon_redemptions` (
  `order_id` char(36) NOT NULL,
  `coupon_code` varchar(40) NOT NULL,
  `user_id` char(36) NOT NULL,
  `discount` decimal(12,2) NOT NULL,
  `redeemed_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_coupon_redemptions`
--

LOCK TABLES `ecomjs_coupon_redemptions` WRITE;
/*!40000 ALTER TABLE `ecomjs_coupon_redemptions` DISABLE KEYS */;
INSERT INTO `ecomjs_coupon_redemptions` VALUES ('28f0458d-0702-4da6-8333-78103aee1cd7','WELCOME10','e238990e-8906-4e71-83ed-714280e0d180',500.00,'2026-12-09 19:27:39.771'),('3518ad46-12ab-43c5-92bf-ea11248df45a','WELCOME10','7178da11-7bc1-457c-91d0-424239900202',500.00,'2026-12-09 19:36:57.043'),('c9beaee6-43a1-404b-a878-ddeb56655a2c','WELCOME10','f7c5b7f1-61f4-4ddc-8efb-de55aa35912b',500.00,'2026-12-09 19:49:19.965'),('e486fb74-0b77-4ee8-84a1-e6509cfa2525','WELCOME10','f23f2a8f-2931-491a-8309-1936cfadb407',500.00,'2026-12-09 19:26:44.335');
/*!40000 ALTER TABLE `ecomjs_coupon_redemptions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ecomjs_coupons`
--

DROP TABLE IF EXISTS `ecomjs_coupons`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_coupons` (
  `id` char(36) NOT NULL,
  `code` varchar(40) NOT NULL,
  `type` varchar(12) NOT NULL,
  `description` varchar(300) DEFAULT NULL,
  `min_order_amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `max_uses` int DEFAULT NULL,
  `used_count` int NOT NULL DEFAULT '0',
  `valid_from` datetime NOT NULL,
  `valid_to` datetime NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `percent` decimal(5,2) DEFAULT NULL,
  `max_discount` decimal(12,2) DEFAULT NULL,
  `amount` decimal(12,2) DEFAULT NULL,
  `tiers` varchar(300) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ux_coupon_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_coupons`
--

LOCK TABLES `ecomjs_coupons` WRITE;
/*!40000 ALTER TABLE `ecomjs_coupons` DISABLE KEYS */;
INSERT INTO `ecomjs_coupons` VALUES ('382d07a4-c625-47ec-85a7-95a668d2f486','WELCOME10','percentage','10% off (max 500)',500.00,NULL,4,'2026-12-08 13:47:19','2027-12-09 13:47:19',1,10.00,500.00,NULL,NULL),('4f361087-19ae-47c9-9a12-c79fc143eda1','BIGSPEND','tiered','Spend more, save more',5000.00,NULL,0,'2026-12-08 13:47:19','2027-12-09 13:47:19',1,NULL,NULL,NULL,'5000:300,20000:2000,50000:6000'),('8978d283-66e7-4d67-8b18-b9faa1791e3d','FLAT200','fixed','Flat 200 off on orders above 1000',1000.00,NULL,0,'2026-12-08 13:47:19','2027-12-09 13:47:19',1,NULL,NULL,200.00,NULL),('da9f3250-a5cd-48a5-8248-d05f7c9fe206','BOGO','bogo','Buy one get one free (identical items)',0.00,NULL,0,'2026-12-08 13:47:19','2027-12-09 13:47:19',1,NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `ecomjs_coupons` ENABLE KEYS */;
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
INSERT INTO `ecomjs_inbox` VALUES ('061b8dbe-91c2-4aa4-b416-5e543bf6c3b8','catalog.rating','2026-12-09 19:24:08.675'),('0cde2b38-d587-413f-9846-d01305e89665','catalog.rating','2026-12-09 19:24:08.694'),('13d1bcec-bbb8-405c-93fe-08f6348773cf','catalog.rating','2026-12-09 19:24:08.643'),('145b7b5a-3223-4c13-846d-98b340422735','catalog.rating','2026-12-09 19:24:08.662'),('18f0e905-52ae-4706-8c7a-99f661c88104','catalog.rating','2026-12-09 19:24:08.685'),('1a28805c-d143-44a1-b47f-c18e0a33280f','catalog.rating','2026-12-09 19:24:08.614'),('3ad6b7be-364f-4228-9171-68b04f9ecd52','catalog.rating','2026-12-09 19:24:08.628'),('4cb0891a-8f43-41c0-b489-6c55cd88b436','catalog.rating','2026-12-09 19:37:06.303'),('718b4bb7-6d14-4f70-a0fd-d36cd2d7775a','catalog.rating','2026-12-09 19:24:08.699'),('7b427ed2-8e3b-4f89-9d69-056457a79807','catalog.rating','2026-12-09 19:24:08.632'),('7c02c3cb-b322-47a7-a5cf-cc9d56f86c33','catalog.rating','2026-12-09 19:49:27.906'),('80b44d0e-3c14-4ca3-aa8a-ebcf1ca7cde5','catalog.rating','2026-12-09 19:24:08.680'),('82d736e1-b8cd-4b29-8bdd-f3a67e87dfc1','catalog.rating','2026-12-09 19:24:08.672'),('8875aada-4b61-46c5-b1ca-7e68bbc43971','catalog.rating','2026-12-09 19:24:08.655'),('97d5b1bc-7a9c-436e-b675-8984451ea228','catalog.coupon','2026-12-09 19:26:44.334'),('a7f44339-f9ee-4775-a1f1-210a72db8620','catalog.coupon','2026-12-09 19:49:19.964'),('b06f2886-2644-4071-942f-3a710e283147','catalog.rating','2026-12-09 19:24:08.683'),('bc2d0b21-7778-4684-ba7e-89b6feeb38c4','catalog.rating','2026-12-09 19:27:49.283'),('c2fa5609-7463-4de0-932f-693dd9d88106','catalog.rating','2026-12-09 19:24:08.703'),('c3395e11-d051-45fa-aa85-cc3cafc97dda','catalog.coupon','2026-12-09 19:36:57.043'),('ce5fb0dc-39ec-4a9e-b943-8c31c8a61a81','catalog.rating','2026-12-09 19:24:08.639'),('d14332e8-068d-478c-885e-20e6a33cda22','catalog.rating','2026-12-09 19:24:08.649'),('d63199bc-b5c2-4623-8e48-4b6fbcf8de88','catalog.rating','2026-12-09 19:24:08.624'),('da674356-4e3c-4ba0-aace-776d9669fa81','catalog.coupon','2026-12-09 19:27:39.769'),('dcb9ff7d-3912-4e9d-a4e8-8f71328cb8ad','catalog.rating','2026-12-09 19:24:08.688'),('e846872f-60f6-49cc-a336-60f6bee4436b','catalog.rating','2026-12-09 19:24:08.652'),('eb8f5708-23af-4352-8971-ef19762909f6','catalog.rating','2026-12-09 19:26:22.274'),('f3ba60b9-642d-41cf-b2fc-68d9d33385a2','catalog.rating','2026-12-09 19:24:08.666'),('f6eb021e-dec9-442d-96ee-6ad812f5b71d','catalog.rating','2026-12-09 19:26:53.255');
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
INSERT INTO `ecomjs_migrations` VALUES ('000_outbox_inbox','2026-12-09 19:17:18'),('001_catalog_schema','2026-12-09 19:17:19');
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
INSERT INTO `ecomjs_outbox` VALUES ('02880214-4fe6-4e1e-ba76-eb5614bdca82','kafka','ecomjs.product-events','9fd9bc3b-38f0-4083-9aec-4df87385713f','ProductCreated','{\"sku\": \"CP-2002\", \"name\": \"Acme Gaming Laptop 16\", \"productId\": \"9fd9bc3b-38f0-4083-9aec-4df87385713f\", \"initialStock\": 40, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.346','2026-12-09 19:17:19.890'),('033a0e32-a1d6-43cc-ab4e-8f3448b888ff','kafka','ecomjs.product-events','9ec66b64-a8dc-47af-b349-17dd1c3eef10','ProductCreated','{\"sku\": \"BK-6002\", \"name\": \"Clean Architecture\", \"productId\": \"9ec66b64-a8dc-47af-b349-17dd1c3eef10\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.273','2026-12-09 19:17:19.784'),('0a01f558-4c9e-4cfa-b50f-b13b8bc99896','kafka','ecomjs.product-events','7abf06a0-083f-4a57-8682-efd4dceb7790','ProductCreated','{\"sku\": \"E2E-867768\", \"name\": \"E2E Gadget 867768\", \"productId\": \"7abf06a0-083f-4a57-8682-efd4dceb7790\", \"initialStock\": 5, \"reorderLevel\": 5}','1853b14e6d994ba4b6919b6d4d71f2d1','sent',1,NULL,'2026-12-09 19:26:41.438','2026-12-09 19:26:41.833'),('0c7f362b-44cd-4483-8577-6cdadc5ab329','kafka','ecomjs.product-events','e1817c1d-05bf-4f3d-a078-58f26ea8f411','ProductCreated','{\"sku\": \"FS-4001\", \"name\": \"Urban Classic Denim Jacket\", \"productId\": \"e1817c1d-05bf-4f3d-a078-58f26ea8f411\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.388','2026-12-09 19:17:19.940'),('13286c42-a179-44a9-a938-082f8e57f224','kafka','ecomjs.product-events','025bf676-4f3b-4a1b-a290-4ad709496e7a','ProductCreated','{\"sku\": \"MB-3002\", \"name\": \"Zenith Z Pro Smartphone\", \"productId\": \"025bf676-4f3b-4a1b-a290-4ad709496e7a\", \"initialStock\": 40, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.279','2026-12-09 19:17:19.795'),('1496c244-c13a-4736-b519-26eb7043904a','kafka','ecomjs.product-events','bbbcc158-c1ad-4a05-b359-ce1c6d409746','ProductCreated','{\"sku\": \"CP-2006\", \"name\": \"Aero 1TB Portable SSD\", \"productId\": \"bbbcc158-c1ad-4a05-b359-ce1c6d409746\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.341','2026-12-09 19:17:19.882'),('15a01a57-4f4a-4897-b695-124edfbecfeb','kafka','ecomjs.product-events','86189d1f-30ab-4747-b399-8cbfd31eb2a9','ProductCreated','{\"sku\": \"CP-2004\", \"name\": \"Nova Wireless Mouse\", \"productId\": \"86189d1f-30ab-4747-b399-8cbfd31eb2a9\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.377','2026-12-09 19:17:19.929'),('2c5f9aae-0cfc-407f-9b42-7ac8462a5be2','kafka','ecomjs.product-events','40f2091a-08a6-47c8-8390-56504d1d49ed','ProductCreated','{\"sku\": \"FS-4004\", \"name\": \"Pinnacle Leather Wallet\", \"productId\": \"40f2091a-08a6-47c8-8390-56504d1d49ed\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.297','2026-12-09 19:17:19.823'),('31cac7f7-fe08-4af9-b43a-b458218d7a6c','kafka','ecomjs.product-events','45592e50-eb5d-4b37-be0d-00e06d84dbc3','ProductCreated','{\"sku\": \"SP-7002\", \"name\": \"Urban Cricket Bat\", \"productId\": \"45592e50-eb5d-4b37-be0d-00e06d84dbc3\", \"initialStock\": 40, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.414','2026-12-09 19:17:19.970'),('31ef8c7e-8bcf-4aca-9966-74ba47af1230','kafka','ecomjs.product-events','7c98a073-dc62-4ec4-a544-53ffd51f4a5f','ProductCreated','{\"sku\": \"E2E-F1D018\", \"name\": \"E2E Gadget f1d018\", \"productId\": \"7c98a073-dc62-4ec4-a544-53ffd51f4a5f\", \"initialStock\": 5, \"reorderLevel\": 5}','dd50863e1d59461ab110f1cdd0c6b800','sent',1,NULL,'2026-12-09 19:25:40.114','2026-12-09 19:25:40.509'),('37c0a07d-e4f2-408e-9c09-8f6122ad4b78','kafka','ecomjs.product-events','c0f0b0aa-a4e6-484d-a1a8-719c7c561cd6','ProductCreated','{\"sku\": \"MB-3004\", \"name\": \"Orbit Phone Case\", \"productId\": \"c0f0b0aa-a4e6-484d-a1a8-719c7c561cd6\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.351','2026-12-09 19:17:19.897'),('3b220aff-99fc-4af0-83d7-cb21edacebf7','kafka','ecomjs.product-events','02ef314a-4888-41b0-b224-42264f0bc67c','ProductCreated','{\"sku\": \"BK-6001\", \"name\": \"The Pragmatic Programmer\", \"productId\": \"02ef314a-4888-41b0-b224-42264f0bc67c\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.322','2026-12-09 19:17:19.861'),('444fc85f-d39a-4294-b72d-d0fa7c9f47ea','kafka','ecomjs.product-events','c7125359-6e01-47bf-8cca-50ee5543d4f1','ProductCreated','{\"sku\": \"HK-5004\", \"name\": \"Zenith Non-stick Cookware Set\", \"productId\": \"c7125359-6e01-47bf-8cca-50ee5543d4f1\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.328','2026-12-09 19:17:19.867'),('4d1d2702-4f2c-4b50-b5b6-c745d559ada3','kafka','ecomjs.product-events','194fe59a-1e55-40b4-90ff-0422ee3fa43e','ProductCreated','{\"sku\": \"CP-2005\", \"name\": \"Orbit 27\\\" Monitor\", \"productId\": \"194fe59a-1e55-40b4-90ff-0422ee3fa43e\", \"initialStock\": 40, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.372','2026-12-09 19:17:19.922'),('4dcf3c9d-6927-4e76-8a24-27dbad5add4d','kafka','ecomjs.product-events','169bd14d-0558-43e4-a16b-ccc1bf946351','ProductCreated','{\"sku\": \"E2E-D4D645\", \"name\": \"E2E Gadget d4d645\", \"productId\": \"169bd14d-0558-43e4-a16b-ccc1bf946351\", \"initialStock\": 5, \"reorderLevel\": 5}','84ab6ccb47544abd83670f3fd12b7572','sent',1,NULL,'2026-12-09 19:27:36.525','2026-12-09 19:27:36.677'),('5bfaf215-496a-484b-b59c-89cc3ffdb529','kafka','ecomjs.product-events','9f1b7efb-7156-4fe0-8cdb-7e3d84643dd1','ProductCreated','{\"sku\": \"HK-5002\", \"name\": \"Lumen Smart Bulb (4 pack)\", \"productId\": \"9f1b7efb-7156-4fe0-8cdb-7e3d84643dd1\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.317','2026-12-09 19:17:19.855'),('5e6d3796-8cdc-436a-b0bc-1c7715e3e025','kafka','ecomjs.product-events','2cbac59b-3ba9-4a18-a5a3-d1e86a2dd831','ProductCreated','{\"sku\": \"HK-5001\", \"name\": \"Pinnacle Air Fryer 4L\", \"productId\": \"2cbac59b-3ba9-4a18-a5a3-d1e86a2dd831\", \"initialStock\": 45, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.246','2026-12-09 19:17:19.696'),('6375c8ff-40c9-4d8b-bf96-904c27b44c4c','kafka','ecomjs.product-events','710c4d49-c75a-476c-b27a-8b77c71eac62','ProductCreated','{\"sku\": \"EL-1006\", \"name\": \"Aero Wireless Earbuds\", \"productId\": \"710c4d49-c75a-476c-b27a-8b77c71eac62\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.403','2026-12-09 19:17:19.959'),('711d618a-eaec-42fa-bf6b-cbce09602ac0','kafka','ecomjs.product-events','4ec95bf4-69ff-480c-b0e5-57ff14cff08c','ProductCreated','{\"sku\": \"CP-2003\", \"name\": \"Zenith Mechanical Keyboard\", \"productId\": \"4ec95bf4-69ff-480c-b0e5-57ff14cff08c\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.335','2026-12-09 19:17:19.875'),('793d23d3-3f62-4c3c-bf8c-e7887a3d092e','kafka','ecomjs.product-events','99b22d37-3796-4763-8290-306104899f17','ProductCreated','{\"sku\": \"BK-6004\", \"name\": \"Domain-Driven Design\", \"productId\": \"99b22d37-3796-4763-8290-306104899f17\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.398','2026-12-09 19:17:19.953'),('7d31df5f-fa5f-4f8c-a61c-22434a02e6d7','kafka','ecomjs.product-events','d0236bc1-49c9-453d-b4d4-77cefe18bb7a','ProductCreated','{\"sku\": \"SP-7006\", \"name\": \"Acme Badminton Racket\", \"productId\": \"d0236bc1-49c9-453d-b4d4-77cefe18bb7a\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.408','2026-12-09 19:17:19.965'),('81f0956e-1e85-43c5-88a5-178a6725bcca','kafka','ecomjs.product-events','3dbff19f-754a-412f-a715-45e54b767203','ProductCreated','{\"sku\": \"FS-4003\", \"name\": \"Aero Cotton T-Shirt (Pack of 3)\", \"productId\": \"3dbff19f-754a-412f-a715-45e54b767203\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.393','2026-12-09 19:17:19.947'),('88727673-f590-402d-933e-d800cb8d05b1','kafka','ecomjs.product-events','f9144ffc-a82c-45c0-9678-2d56282c8245','ProductCreated','{\"sku\": \"EL-1004\", \"name\": \"Orbit Smart Watch\", \"productId\": \"f9144ffc-a82c-45c0-9678-2d56282c8245\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.418','2026-12-09 19:17:19.977'),('89bd7c3c-164a-4198-8c43-76e27e380831','kafka','ecomjs.product-events','4f76f3d6-5809-4465-974e-50003cc5d95e','ProductCreated','{\"sku\": \"E2E-4DA6F2\", \"name\": \"E2E Gadget 4da6f2\", \"productId\": \"4f76f3d6-5809-4465-974e-50003cc5d95e\", \"initialStock\": 5, \"reorderLevel\": 5}','6c43a9e472f14936aab7c0fd92145b57','sent',1,NULL,'2026-12-09 19:49:17.843','2026-12-09 19:49:17.871'),('8a272045-72fc-4b65-b22e-c165957c61db','kafka','ecomjs.product-events','247c3eff-8bbd-474b-8503-f78e10bb657d','ProductCreated','{\"sku\": \"SP-7004\", \"name\": \"Nova Dumbbell Set 20kg\", \"productId\": \"247c3eff-8bbd-474b-8503-f78e10bb657d\", \"initialStock\": 40, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.307','2026-12-09 19:17:19.841'),('908a160c-40d0-4216-bce9-9995ac127e72','kafka','ecomjs.product-events','a8591d08-145e-4de9-9b67-80141806c16e','ProductCreated','{\"sku\": \"EL-1003\", \"name\": \"Nova Bluetooth Speaker\", \"productId\": \"a8591d08-145e-4de9-9b67-80141806c16e\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.367','2026-12-09 19:17:19.916'),('942e4a3f-4301-4bfe-b913-b00830c39289','kafka','ecomjs.product-events','bc75c0b6-54bd-4f8c-9d11-d5efaaa6af72','ProductCreated','{\"sku\": \"EL-1002\", \"name\": \"Zenith Noise-Cancel Headphones\", \"productId\": \"bc75c0b6-54bd-4f8c-9d11-d5efaaa6af72\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.253','2026-12-09 19:17:19.734'),('a4c80b66-9828-45d2-9464-be0fad8d0b1c','kafka','ecomjs.product-events','706a2fda-15f6-49c5-aba5-c41bbd859494','ProductCreated','{\"sku\": \"FS-4002\", \"name\": \"Urban Running Shoes\", \"productId\": \"706a2fda-15f6-49c5-aba5-c41bbd859494\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.266','2026-12-09 19:17:19.775'),('aa6cca67-4b0b-4c0a-b315-f4577d12d5d0','kafka','ecomjs.product-events','69009389-4ebc-4f9e-8b5c-f36af89342e5','ProductCreated','{\"sku\": \"CP-2001\", \"name\": \"Pinnacle Ultrabook 14\", \"productId\": \"69009389-4ebc-4f9e-8b5c-f36af89342e5\", \"initialStock\": 40, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.362','2026-12-09 19:17:19.910'),('b23cf0b2-625a-45de-94f4-2b46116f0af4','kafka','ecomjs.product-events','097a13f8-b7ea-42fc-8fa1-ce973397ee11','ProductCreated','{\"sku\": \"SP-7003\", \"name\": \"Orbit Fitness Band\", \"productId\": \"097a13f8-b7ea-42fc-8fa1-ce973397ee11\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.286','2026-12-09 19:17:19.805'),('b7512788-02ea-478f-bc43-450e00926642','kafka','ecomjs.product-events','1e075c49-d77f-4797-9543-6c8da9188f75','ProductCreated','{\"sku\": \"EL-1001\", \"name\": \"Acme 4K Smart TV 43\\\"\", \"productId\": \"1e075c49-d77f-4797-9543-6c8da9188f75\", \"initialStock\": 40, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.228','2026-12-09 19:17:19.661'),('baa97cf0-8ea3-4ce9-8da9-d399497afe96','kafka','ecomjs.product-events','cedde7e2-64e3-4c37-a387-66a46b9ee487','ProductCreated','{\"sku\": \"EL-1005\", \"name\": \"Lumen LED Desk Lamp\", \"productId\": \"cedde7e2-64e3-4c37-a387-66a46b9ee487\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.302','2026-12-09 19:17:19.832'),('d07ba54c-1354-4ada-8abf-bf14e1d7dc52','kafka','ecomjs.product-events','14830b68-a874-4026-8181-94ba10ea079a','ProductCreated','{\"sku\": \"MB-3003\", \"name\": \"Acme Fast Charger 65W\", \"productId\": \"14830b68-a874-4026-8181-94ba10ea079a\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.312','2026-12-09 19:17:19.848'),('d3610d17-09c7-44fa-835f-ee870e9e9341','kafka','ecomjs.product-events','1b15788e-e8dd-42a2-9cdf-40d74d2ae6b7','ProductCreated','{\"sku\": \"HK-5003\", \"name\": \"Acme Mixer Grinder\", \"productId\": \"1b15788e-e8dd-42a2-9cdf-40d74d2ae6b7\", \"initialStock\": 55, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.291','2026-12-09 19:17:19.815'),('d9eae791-69e8-4d5f-a192-4300ebc5cef2','kafka','ecomjs.product-events','48380e76-5836-499f-b7c1-36fc090c0137','ProductCreated','{\"sku\": \"BK-6003\", \"name\": \"Designing Data-Intensive Applications\", \"productId\": \"48380e76-5836-499f-b7c1-36fc090c0137\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.356','2026-12-09 19:17:19.904'),('da0b6b25-0a85-46c2-bb15-80e5c11a9b51','kafka','ecomjs.product-events','3f414f8a-5e97-4a9b-af3c-18efafc6596f','ProductCreated','{\"sku\": \"SP-7001\", \"name\": \"Aero Yoga Mat\", \"productId\": \"3f414f8a-5e97-4a9b-af3c-18efafc6596f\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.382','2026-12-09 19:17:19.935'),('dae53d9d-c108-4550-99f3-c3c7e2224708','kafka','ecomjs.product-events','ff20dfa6-26d0-408d-bc9d-f951dcb2f5b0','ProductCreated','{\"sku\": \"MB-3001\", \"name\": \"Nova X1 5G Smartphone\", \"productId\": \"ff20dfa6-26d0-408d-bc9d-f951dcb2f5b0\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.259','2026-12-09 19:17:19.764'),('dde93f06-0afa-4632-8771-9f4161aeb6b3','kafka','ecomjs.product-events','847d3005-8d56-4aac-8df2-05e85f5dba04','ProductCreated','{\"sku\": \"SP-7005\", \"name\": \"Zenith Football Size 5\", \"productId\": \"847d3005-8d56-4aac-8df2-05e85f5dba04\", \"initialStock\": 60, \"reorderLevel\": 5}',NULL,'sent',1,NULL,'2026-12-09 19:17:19.238','2026-12-09 19:17:19.678'),('fd1e9d4d-d25f-44c9-9fcc-88052940ab92','kafka','ecomjs.product-events','e758b997-8aa2-49b1-9b3c-b67ae4816199','ProductCreated','{\"sku\": \"E2E-498321\", \"name\": \"E2E Gadget 498321\", \"productId\": \"e758b997-8aa2-49b1-9b3c-b67ae4816199\", \"initialStock\": 5, \"reorderLevel\": 5}','6fcbcee3b96c4a77bc17d32243b2391b','sent',1,NULL,'2026-12-09 19:36:54.229','2026-12-09 19:36:54.572');
/*!40000 ALTER TABLE `ecomjs_outbox` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ecomjs_products`
--

DROP TABLE IF EXISTS `ecomjs_products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ecomjs_products` (
  `id` char(36) NOT NULL,
  `sku` varchar(40) NOT NULL,
  `name` varchar(200) NOT NULL,
  `slug` varchar(240) NOT NULL,
  `description` varchar(2000) DEFAULT NULL,
  `long_description` text,
  `price` decimal(12,2) NOT NULL,
  `compare_at_price` decimal(12,2) DEFAULT NULL,
  `image_url` varchar(400) DEFAULT NULL,
  `weight_kg` decimal(8,3) DEFAULT NULL,
  `length_cm` decimal(8,2) DEFAULT NULL,
  `width_cm` decimal(8,2) DEFAULT NULL,
  `height_cm` decimal(8,2) DEFAULT NULL,
  `specs_json` text,
  `tags` json DEFAULT NULL,
  `avg_rating` decimal(3,2) NOT NULL DEFAULT '0.00',
  `rating_count` int NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `is_deleted` tinyint(1) NOT NULL DEFAULT '0',
  `deleted_at` datetime DEFAULT NULL,
  `category_id` char(36) NOT NULL,
  `brand_id` char(36) NOT NULL,
  `stamp` char(36) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ux_prod_sku` (`sku`),
  KEY `ix_prod_cat` (`category_id`),
  KEY `ix_prod_brand` (`brand_id`),
  KEY `ix_prod_price` (`price`),
  FULLTEXT KEY `ft_prod` (`name`,`description`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ecomjs_products`
--

LOCK TABLES `ecomjs_products` WRITE;
/*!40000 ALTER TABLE `ecomjs_products` DISABLE KEYS */;
INSERT INTO `ecomjs_products` VALUES ('025bf676-4f3b-4a1b-a290-4ad709496e7a','MB-3002','Zenith Z Pro Smartphone','zenith-z-pro-smartphone','Zenith Z Pro Smartphone - quality product from Zenith.','Zenith Z Pro Smartphone. Long description for the product page.',54999.00,63249.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"mobiles\", \"zenith\"]',0.00,0,1,0,NULL,'2097e88b-5b2c-482a-8294-ac7e0f059ad5','57044086-66bd-4940-a2a7-5f70b4c0e3d4','86185e98-5f14-4e21-a118-20cdece88c99','2026-12-09 19:17:19.278',NULL),('02ef314a-4888-41b0-b224-42264f0bc67c','BK-6001','The Pragmatic Programmer','the-pragmatic-programmer','The Pragmatic Programmer - quality product from Pinnacle.','The Pragmatic Programmer. Long description for the product page.',899.00,1034.00,NULL,0.400,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"books\", \"pinnacle\"]',0.00,0,1,0,NULL,'d4ed13cb-fe57-4a2c-9bfe-97321d09e004','34a2e67b-37d5-4795-8ce9-75f42c749abb','8c38d594-f3db-11f1-bee4-f42679825569','2026-12-09 19:17:19.321','2026-12-09 14:19:30.111'),('097a13f8-b7ea-42fc-8fa1-ce973397ee11','SP-7003','Orbit Fitness Band','orbit-fitness-band','Orbit Fitness Band - quality product from Orbit.','Orbit Fitness Band. Long description for the product page.',1999.00,2299.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"orbit\", \"sports\"]',0.00,0,1,0,NULL,'c04aa979-3c9b-45e6-817a-969ba60233e2','03f12f99-596f-4ad2-b355-7ad9ebe4e52c','814831d4-d28c-4511-b499-af51471af49a','2026-12-09 19:17:19.284',NULL),('14830b68-a874-4026-8181-94ba10ea079a','MB-3003','Acme Fast Charger 65W','acme-fast-charger-65w','Acme Fast Charger 65W - quality product from Acme.','Acme Fast Charger 65W. Long description for the product page.',1999.00,2299.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"acme\", \"mobiles\"]',4.50,2,1,0,NULL,'2097e88b-5b2c-482a-8294-ac7e0f059ad5','f5f2778c-99e1-4103-ab44-fcc5ae2d6afc','015ec036-f3d8-11f1-bee4-f42679825569','2026-12-09 19:17:19.311',NULL),('169bd14d-0558-43e4-a16b-ccc1bf946351','E2E-D4D645','E2E Gadget d4d645','e2e-gadget-d4d645','created by e2e',NULL,1200.00,NULL,NULL,0.500,NULL,NULL,NULL,NULL,'[\"e2e\", \"gadget\"]',0.00,0,0,1,'2026-12-09 13:57:51','d4ed13cb-fe57-4a2c-9bfe-97321d09e004','f5f2778c-99e1-4103-ab44-fcc5ae2d6afc','3192deec-0478-41db-9ae2-2bca13e2f29d','2026-12-09 19:27:36.517','2026-12-09 13:57:50.851'),('194fe59a-1e55-40b4-90ff-0422ee3fa43e','CP-2005','Orbit 27\" Monitor','orbit-27-monitor','Orbit 27\" Monitor - quality product from Orbit.','Orbit 27\" Monitor. Long description for the product page.',15999.00,18399.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"computers\", \"orbit\"]',0.00,0,1,0,NULL,'6b29e22e-33be-4616-ba07-50c17b2c19e4','03f12f99-596f-4ad2-b355-7ad9ebe4e52c','528450a1-365c-48b5-926c-be5eb366e076','2026-12-09 19:17:19.371',NULL),('1b15788e-e8dd-42a2-9cdf-40d74d2ae6b7','HK-5003','Acme Mixer Grinder','acme-mixer-grinder','Acme Mixer Grinder - quality product from Acme.','Acme Mixer Grinder. Long description for the product page.',3799.00,4369.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"acme\", \"home & kitchen\"]',3.50,2,1,0,NULL,'a7a33100-7cf0-4d4e-bddd-d8df90fffea1','f5f2778c-99e1-4103-ab44-fcc5ae2d6afc','01621b07-f3d8-11f1-bee4-f42679825569','2026-12-09 19:17:19.290',NULL),('1e075c49-d77f-4797-9543-6c8da9188f75','EL-1001','Acme 4K Smart TV 43\"','acme-4k-smart-tv-43','Acme 4K Smart TV 43\" - quality product from Acme.','Acme 4K Smart TV 43\". Long description for the product page.',32999.00,37949.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"acme\", \"electronics\"]',4.00,2,1,0,NULL,'83b3a039-ea49-439d-9d50-9c66d0ba1447','f5f2778c-99e1-4103-ab44-fcc5ae2d6afc','016150c6-f3d8-11f1-bee4-f42679825569','2026-12-09 19:17:19.225',NULL),('247c3eff-8bbd-474b-8503-f78e10bb657d','SP-7004','Nova Dumbbell Set 20kg','nova-dumbbell-set-20kg','Nova Dumbbell Set 20kg - quality product from Nova.','Nova Dumbbell Set 20kg. Long description for the product page.',3299.00,3794.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"nova\", \"sports\"]',0.00,0,1,0,NULL,'c04aa979-3c9b-45e6-817a-969ba60233e2','3c9f7643-d0ca-4100-ac9c-4643e82939b1','497f9c2b-fbeb-4b69-b134-d5a3db31a334','2026-12-09 19:17:19.306',NULL),('2cbac59b-3ba9-4a18-a5a3-d1e86a2dd831','HK-5001','Pinnacle Air Fryer 4L','pinnacle-air-fryer-4l','Pinnacle Air Fryer 4L - quality product from Pinnacle.','Pinnacle Air Fryer 4L. Long description for the product page.',5999.00,6899.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"home & kitchen\", \"pinnacle\"]',0.00,0,1,0,NULL,'a7a33100-7cf0-4d4e-bddd-d8df90fffea1','34a2e67b-37d5-4795-8ce9-75f42c749abb','8c19a451-3f07-4b0a-a6e9-3f4bd7f57986','2026-12-09 19:17:19.244',NULL),('3dbff19f-754a-412f-a715-45e54b767203','FS-4003','Aero Cotton T-Shirt (Pack of 3)','aero-cotton-t-shirt-pack-of-3','Aero Cotton T-Shirt (Pack of 3) - quality product from Aero.','Aero Cotton T-Shirt (Pack of 3). Long description for the product page.',1199.00,1379.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"aero\", \"fashion\"]',4.00,2,1,0,NULL,'a6d71062-7d40-4a5b-acc8-834df1a66412','edffe273-6c60-4c84-89cf-5076ef7dd84a','01630640-f3d8-11f1-bee4-f42679825569','2026-12-09 19:17:19.392',NULL),('3f414f8a-5e97-4a9b-af3c-18efafc6596f','SP-7001','Aero Yoga Mat','aero-yoga-mat','Aero Yoga Mat - quality product from Aero.','Aero Yoga Mat. Long description for the product page.',999.00,1149.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"aero\", \"sports\"]',0.00,0,1,0,NULL,'c04aa979-3c9b-45e6-817a-969ba60233e2','edffe273-6c60-4c84-89cf-5076ef7dd84a','fd7f0876-b854-4efe-b88a-b8fb7e2e7bf8','2026-12-09 19:17:19.381',NULL),('40f2091a-08a6-47c8-8390-56504d1d49ed','FS-4004','Pinnacle Leather Wallet','pinnacle-leather-wallet','Pinnacle Leather Wallet - quality product from Pinnacle.','Pinnacle Leather Wallet. Long description for the product page.',1599.00,1839.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"fashion\", \"pinnacle\"]',0.00,0,1,0,NULL,'a6d71062-7d40-4a5b-acc8-834df1a66412','34a2e67b-37d5-4795-8ce9-75f42c749abb','71455047-c887-4916-b83a-ac360ebd6bb4','2026-12-09 19:17:19.296',NULL),('45592e50-eb5d-4b37-be0d-00e06d84dbc3','SP-7002','Urban Cricket Bat','urban-cricket-bat','Urban Cricket Bat - quality product from Urban.','Urban Cricket Bat. Long description for the product page.',2499.00,2874.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"sports\", \"urban\"]',0.00,0,1,0,NULL,'c04aa979-3c9b-45e6-817a-969ba60233e2','16b1f427-f1d2-4c34-b947-d17301eecafd','52ffb2a4-4969-4008-841d-15bb48052678','2026-12-09 19:17:19.412',NULL),('48380e76-5836-499f-b7c1-36fc090c0137','BK-6003','Designing Data-Intensive Applications','designing-data-intensive-applications','Designing Data-Intensive Applications - quality product from Pinnacle.','Designing Data-Intensive Applications. Long description for the product page.',1299.00,1494.00,NULL,0.400,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"books\", \"pinnacle\"]',0.00,0,1,0,NULL,'d4ed13cb-fe57-4a2c-9bfe-97321d09e004','34a2e67b-37d5-4795-8ce9-75f42c749abb','8c38d90e-f3db-11f1-bee4-f42679825569','2026-12-09 19:17:19.355','2026-12-09 14:19:30.111'),('4ec95bf4-69ff-480c-b0e5-57ff14cff08c','CP-2003','Zenith Mechanical Keyboard','zenith-mechanical-keyboard','Zenith Mechanical Keyboard - quality product from Zenith.','Zenith Mechanical Keyboard. Long description for the product page.',4599.00,5289.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"computers\", \"zenith\"]',0.00,0,1,0,NULL,'6b29e22e-33be-4616-ba07-50c17b2c19e4','57044086-66bd-4940-a2a7-5f70b4c0e3d4','f9d877d6-ff59-4764-858e-95145d3a7e2c','2026-12-09 19:17:19.334',NULL),('4f76f3d6-5809-4465-974e-50003cc5d95e','E2E-4DA6F2','E2E Gadget 4da6f2','e2e-gadget-4da6f2','created by e2e',NULL,1200.00,NULL,NULL,0.500,NULL,NULL,NULL,NULL,'[\"e2e\", \"gadget\"]',0.00,0,0,1,'2026-12-09 14:19:30','d4ed13cb-fe57-4a2c-9bfe-97321d09e004','f5f2778c-99e1-4103-ab44-fcc5ae2d6afc','624198ce-c962-4fb2-b765-59227cd7daa2','2026-12-09 19:49:17.842','2026-12-09 14:19:30.111'),('69009389-4ebc-4f9e-8b5c-f36af89342e5','CP-2001','Pinnacle Ultrabook 14','pinnacle-ultrabook-14','Pinnacle Ultrabook 14 - quality product from Pinnacle.','Pinnacle Ultrabook 14. Long description for the product page.',74999.00,86249.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"computers\", \"pinnacle\"]',0.00,0,1,0,NULL,'6b29e22e-33be-4616-ba07-50c17b2c19e4','34a2e67b-37d5-4795-8ce9-75f42c749abb','aa6f0736-1943-4c7c-8eb8-7d30404ef5bc','2026-12-09 19:17:19.361',NULL),('706a2fda-15f6-49c5-aba5-c41bbd859494','FS-4002','Urban Running Shoes','urban-running-shoes','Urban Running Shoes - quality product from Urban.','Urban Running Shoes. Long description for the product page.',4299.00,4944.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"fashion\", \"urban\"]',0.00,0,1,0,NULL,'a6d71062-7d40-4a5b-acc8-834df1a66412','16b1f427-f1d2-4c34-b947-d17301eecafd','de559520-85b7-43f8-9882-6080b46e2c47','2026-12-09 19:17:19.265',NULL),('710c4d49-c75a-476c-b27a-8b77c71eac62','EL-1006','Aero Wireless Earbuds','aero-wireless-earbuds','Aero Wireless Earbuds - quality product from Aero.','Aero Wireless Earbuds. Long description for the product page.',3499.00,4024.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"aero\", \"electronics\"]',5.00,1,1,0,NULL,'83b3a039-ea49-439d-9d50-9c66d0ba1447','edffe273-6c60-4c84-89cf-5076ef7dd84a','0164731a-f3d8-11f1-bee4-f42679825569','2026-12-09 19:17:19.402',NULL),('7abf06a0-083f-4a57-8682-efd4dceb7790','E2E-867768','E2E Gadget 867768','e2e-gadget-867768','created by e2e',NULL,1200.00,NULL,NULL,0.500,NULL,NULL,NULL,NULL,'[\"e2e\", \"gadget\"]',0.00,0,0,1,'2026-12-09 13:56:55','d4ed13cb-fe57-4a2c-9bfe-97321d09e004','f5f2778c-99e1-4103-ab44-fcc5ae2d6afc','b9f0c074-d982-4ffa-8677-90336cb801dc','2026-12-09 19:26:41.436','2026-12-09 13:56:55.419'),('7c98a073-dc62-4ec4-a544-53ffd51f4a5f','E2E-F1D018','E2E Gadget f1d018','e2e-gadget-f1d018','created by e2e',NULL,1200.00,NULL,NULL,0.500,NULL,NULL,NULL,NULL,'[\"e2e\", \"gadget\"]',0.00,0,0,1,'2026-12-09 13:56:24','d4ed13cb-fe57-4a2c-9bfe-97321d09e004','f5f2778c-99e1-4103-ab44-fcc5ae2d6afc','b836414a-b7d3-48c9-8c1b-dcd4063970fe','2026-12-09 19:25:40.113','2026-12-09 13:56:24.478'),('847d3005-8d56-4aac-8df2-05e85f5dba04','SP-7005','Zenith Football Size 5','zenith-football-size-5','Zenith Football Size 5 - quality product from Zenith.','Zenith Football Size 5. Long description for the product page.',799.00,919.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"sports\", \"zenith\"]',0.00,0,1,0,NULL,'c04aa979-3c9b-45e6-817a-969ba60233e2','57044086-66bd-4940-a2a7-5f70b4c0e3d4','6db643a6-77d0-497c-9b6d-f2a3b617f6fc','2026-12-09 19:17:19.236',NULL),('86189d1f-30ab-4747-b399-8cbfd31eb2a9','CP-2004','Nova Wireless Mouse','nova-wireless-mouse','Nova Wireless Mouse - quality product from Nova.','Nova Wireless Mouse. Long description for the product page.',1299.00,1494.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"computers\", \"nova\"]',0.00,0,1,0,NULL,'6b29e22e-33be-4616-ba07-50c17b2c19e4','3c9f7643-d0ca-4100-ac9c-4643e82939b1','b33f13fb-efe3-4b24-bdd1-9af0b763216b','2026-12-09 19:17:19.376',NULL),('99b22d37-3796-4763-8290-306104899f17','BK-6004','Domain-Driven Design','domain-driven-design','Domain-Driven Design - quality product from Pinnacle.','Domain-Driven Design. Long description for the product page.',1499.00,1724.00,NULL,0.400,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"books\", \"pinnacle\"]',0.00,0,1,0,NULL,'d4ed13cb-fe57-4a2c-9bfe-97321d09e004','34a2e67b-37d5-4795-8ce9-75f42c749abb','8c38db2d-f3db-11f1-bee4-f42679825569','2026-12-09 19:17:19.397','2026-12-09 14:19:30.111'),('9ec66b64-a8dc-47af-b349-17dd1c3eef10','BK-6002','Clean Architecture','clean-architecture','Clean Architecture - quality product from Pinnacle.','Clean Architecture. Long description for the product page.',799.00,919.00,NULL,0.400,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"books\", \"pinnacle\"]',0.00,0,1,0,NULL,'d4ed13cb-fe57-4a2c-9bfe-97321d09e004','34a2e67b-37d5-4795-8ce9-75f42c749abb','8c38dbe3-f3db-11f1-bee4-f42679825569','2026-12-09 19:17:19.271','2026-12-09 14:19:30.111'),('9f1b7efb-7156-4fe0-8cdb-7e3d84643dd1','HK-5002','Lumen Smart Bulb (4 pack)','lumen-smart-bulb-4-pack','Lumen Smart Bulb (4 pack) - quality product from Lumen.','Lumen Smart Bulb (4 pack). Long description for the product page.',1899.00,2184.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"home & kitchen\", \"lumen\"]',0.00,0,1,0,NULL,'a7a33100-7cf0-4d4e-bddd-d8df90fffea1','c66dfeb0-ccda-4f82-bc99-05aeedfde56a','e47914b2-5a1c-4637-856b-cb84065a57bf','2026-12-09 19:17:19.316',NULL),('9fd9bc3b-38f0-4083-9aec-4df87385713f','CP-2002','Acme Gaming Laptop 16','acme-gaming-laptop-16','Acme Gaming Laptop 16 - quality product from Acme.','Acme Gaming Laptop 16. Long description for the product page.',109999.00,126499.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"acme\", \"computers\"]',4.00,1,1,0,NULL,'6b29e22e-33be-4616-ba07-50c17b2c19e4','f5f2778c-99e1-4103-ab44-fcc5ae2d6afc','0161b2ae-f3d8-11f1-bee4-f42679825569','2026-12-09 19:17:19.345',NULL),('a8591d08-145e-4de9-9b67-80141806c16e','EL-1003','Nova Bluetooth Speaker','nova-bluetooth-speaker','Nova Bluetooth Speaker - quality product from Nova.','Nova Bluetooth Speaker. Long description for the product page.',2499.00,2874.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"electronics\", \"nova\"]',0.00,0,1,0,NULL,'83b3a039-ea49-439d-9d50-9c66d0ba1447','3c9f7643-d0ca-4100-ac9c-4643e82939b1','3f7d87c0-b9b0-4231-bd2e-492c73e4f94e','2026-12-09 19:17:19.366',NULL),('bbbcc158-c1ad-4a05-b359-ce1c6d409746','CP-2006','Aero 1TB Portable SSD','aero-1tb-portable-ssd','Aero 1TB Portable SSD - quality product from Aero.','Aero 1TB Portable SSD. Long description for the product page.',7499.00,8624.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"aero\", \"computers\"]',3.00,1,1,0,NULL,'6b29e22e-33be-4616-ba07-50c17b2c19e4','edffe273-6c60-4c84-89cf-5076ef7dd84a','0163c0bc-f3d8-11f1-bee4-f42679825569','2026-12-09 19:17:19.340',NULL),('bc75c0b6-54bd-4f8c-9d11-d5efaaa6af72','EL-1002','Zenith Noise-Cancel Headphones','zenith-noise-cancel-headphones','Zenith Noise-Cancel Headphones - quality product from Zenith.','Zenith Noise-Cancel Headphones. Long description for the product page.',8999.00,10349.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"electronics\", \"zenith\"]',4.00,5,1,0,NULL,'83b3a039-ea49-439d-9d50-9c66d0ba1447','57044086-66bd-4940-a2a7-5f70b4c0e3d4','8ae866e3-f3db-11f1-bee4-f42679825569','2026-12-09 19:17:19.251',NULL),('c0f0b0aa-a4e6-484d-a1a8-719c7c561cd6','MB-3004','Orbit Phone Case','orbit-phone-case','Orbit Phone Case - quality product from Orbit.','Orbit Phone Case. Long description for the product page.',499.00,574.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"mobiles\", \"orbit\"]',0.00,0,1,0,NULL,'2097e88b-5b2c-482a-8294-ac7e0f059ad5','03f12f99-596f-4ad2-b355-7ad9ebe4e52c','0f4c0ed0-dbc1-4931-8fc5-7054b84d2744','2026-12-09 19:17:19.350',NULL),('c7125359-6e01-47bf-8cca-50ee5543d4f1','HK-5004','Zenith Non-stick Cookware Set','zenith-non-stick-cookware-set','Zenith Non-stick Cookware Set - quality product from Zenith.','Zenith Non-stick Cookware Set. Long description for the product page.',2999.00,3449.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"home & kitchen\", \"zenith\"]',0.00,0,1,0,NULL,'a7a33100-7cf0-4d4e-bddd-d8df90fffea1','57044086-66bd-4940-a2a7-5f70b4c0e3d4','f3ad0eee-d0f1-4df5-8d5d-936f0262a746','2026-12-09 19:17:19.327',NULL),('cedde7e2-64e3-4c37-a387-66a46b9ee487','EL-1005','Lumen LED Desk Lamp','lumen-led-desk-lamp','Lumen LED Desk Lamp - quality product from Lumen.','Lumen LED Desk Lamp. Long description for the product page.',1299.00,1494.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"electronics\", \"lumen\"]',0.00,0,1,0,NULL,'83b3a039-ea49-439d-9d50-9c66d0ba1447','c66dfeb0-ccda-4f82-bc99-05aeedfde56a','55965569-9be7-4b73-b8c7-56cfbb5e4834','2026-12-09 19:17:19.301',NULL),('d0236bc1-49c9-453d-b4d4-77cefe18bb7a','SP-7006','Acme Badminton Racket','acme-badminton-racket','Acme Badminton Racket - quality product from Acme.','Acme Badminton Racket. Long description for the product page.',1599.00,1839.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"acme\", \"sports\"]',5.00,1,1,0,NULL,'c04aa979-3c9b-45e6-817a-969ba60233e2','f5f2778c-99e1-4103-ab44-fcc5ae2d6afc','015e37ac-f3d8-11f1-bee4-f42679825569','2026-12-09 19:17:19.407',NULL),('e1817c1d-05bf-4f3d-a078-58f26ea8f411','FS-4001','Urban Classic Denim Jacket','urban-classic-denim-jacket','Urban Classic Denim Jacket - quality product from Urban.','Urban Classic Denim Jacket. Long description for the product page.',3499.00,4024.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"fashion\", \"urban\"]',0.00,0,1,0,NULL,'a6d71062-7d40-4a5b-acc8-834df1a66412','16b1f427-f1d2-4c34-b947-d17301eecafd','cebe5b42-c201-4a03-b78e-226a9ca600b5','2026-12-09 19:17:19.386',NULL),('e758b997-8aa2-49b1-9b3c-b67ae4816199','E2E-498321','E2E Gadget 498321','e2e-gadget-498321','created by e2e',NULL,1200.00,NULL,NULL,0.500,NULL,NULL,NULL,NULL,'[\"e2e\", \"gadget\"]',0.00,0,0,1,'2026-12-09 14:07:08','d4ed13cb-fe57-4a2c-9bfe-97321d09e004','f5f2778c-99e1-4103-ab44-fcc5ae2d6afc','4e0074ed-81d8-4290-a6c1-82279593c871','2026-12-09 19:36:54.229','2026-12-09 14:07:08.097'),('f9144ffc-a82c-45c0-9678-2d56282c8245','EL-1004','Orbit Smart Watch','orbit-smart-watch','Orbit Smart Watch - quality product from Orbit.','Orbit Smart Watch. Long description for the product page.',6999.00,8049.00,'/uploads/3d5a080d-885a-4198-832f-c18ed8314ae1.png',1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"electronics\", \"orbit\"]',0.00,0,1,0,NULL,'83b3a039-ea49-439d-9d50-9c66d0ba1447','03f12f99-596f-4ad2-b355-7ad9ebe4e52c','7e6bcd85-2287-43d8-925e-2ff4601e6287','2026-12-09 19:17:19.417',NULL),('ff20dfa6-26d0-408d-bc9d-f951dcb2f5b0','MB-3001','Nova X1 5G Smartphone','nova-x1-5g-smartphone','Nova X1 5G Smartphone - quality product from Nova.','Nova X1 5G Smartphone. Long description for the product page.',24999.00,28749.00,NULL,1.200,30.00,20.00,10.00,'{\"warrantyMonths\":12}','[\"mobiles\", \"nova\"]',0.00,0,1,0,NULL,'2097e88b-5b2c-482a-8294-ac7e0f059ad5','3c9f7643-d0ca-4100-ac9c-4643e82939b1','0492e47a-fdd2-47e4-8a4b-86a68beabfbf','2026-12-09 19:17:19.257',NULL);
/*!40000 ALTER TABLE `ecomjs_products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'ecomjs_catalog'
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
