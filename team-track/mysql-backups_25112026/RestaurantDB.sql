-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: RestaurantDB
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
-- Current Database: `RestaurantDB`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `RestaurantDB` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `RestaurantDB`;

--
-- Table structure for table `Categories`
--

DROP TABLE IF EXISTS `Categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Categories` (
  `category_id` bigint NOT NULL AUTO_INCREMENT,
  `category_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `category_type` enum('CUISINE','MENU_ITEM') COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`category_id`),
  UNIQUE KEY `uq_category_name_type` (`category_name`,`category_type`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Categories`
--

LOCK TABLES `Categories` WRITE;
/*!40000 ALTER TABLE `Categories` DISABLE KEYS */;
INSERT INTO `Categories` VALUES (1,'Italian','CUISINE','Pizza, pasta and Italian classics'),(2,'Indian','CUISINE','North and South Indian cuisine'),(3,'Chinese','CUISINE','Chinese and Indo-Chinese dishes'),(4,'Fast Food','CUISINE','Burgers, fries and quick bites'),(5,'Appetizer','MENU_ITEM','Starters and small plates'),(6,'Main Course','MENU_ITEM','Primary dishes'),(7,'Dessert','MENU_ITEM','Sweets and desserts'),(8,'Beverage','MENU_ITEM','Drinks, both hot and cold'),(9,'Mexican','CUISINE','Tacos and burritos');
/*!40000 ALTER TABLE `Categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Menu_Item_Images`
--

DROP TABLE IF EXISTS `Menu_Item_Images`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Menu_Item_Images` (
  `image_id` bigint NOT NULL AUTO_INCREMENT,
  `menu_item_id` bigint NOT NULL,
  `image_url` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_primary` tinyint(1) DEFAULT '0',
  `uploaded_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`image_id`),
  KEY `fk_image_menuitem` (`menu_item_id`),
  CONSTRAINT `fk_image_menuitem` FOREIGN KEY (`menu_item_id`) REFERENCES `Menu_Items` (`menu_item_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Menu_Item_Images`
--

LOCK TABLES `Menu_Item_Images` WRITE;
/*!40000 ALTER TABLE `Menu_Item_Images` DISABLE KEYS */;
INSERT INTO `Menu_Item_Images` VALUES (1,1,'/images/menu/margherita.jpg',1,'2026-07-01 20:11:12'),(2,4,'/images/menu/butter-chicken.jpg',1,'2026-07-01 20:11:12'),(3,7,'/images/menu/kung-pao.jpg',1,'2026-07-01 20:11:12'),(4,9,'/images/menu/cheeseburger.jpg',1,'2026-07-01 20:11:12');
/*!40000 ALTER TABLE `Menu_Item_Images` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Menu_Items`
--

DROP TABLE IF EXISTS `Menu_Items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Menu_Items` (
  `menu_item_id` bigint NOT NULL AUTO_INCREMENT,
  `restaurant_id` bigint NOT NULL,
  `category_id` bigint NOT NULL,
  `name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `price` decimal(10,2) NOT NULL,
  `is_vegetarian` tinyint(1) DEFAULT '0',
  `is_available` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`menu_item_id`),
  KEY `fk_menuitem_restaurant` (`restaurant_id`),
  KEY `fk_menuitem_category` (`category_id`),
  CONSTRAINT `fk_menuitem_category` FOREIGN KEY (`category_id`) REFERENCES `Categories` (`category_id`),
  CONSTRAINT `fk_menuitem_restaurant` FOREIGN KEY (`restaurant_id`) REFERENCES `Restaurants` (`restaurant_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Menu_Items`
--

LOCK TABLES `Menu_Items` WRITE;
/*!40000 ALTER TABLE `Menu_Items` DISABLE KEYS */;
INSERT INTO `Menu_Items` VALUES (1,1,6,'Margherita Pizza','Classic tomato, mozzarella and basil',450.00,1,1,'2026-07-01 20:11:12'),(2,1,6,'Chicken Alfredo','Creamy alfredo pasta with grilled chicken',520.00,0,1,'2026-07-01 20:11:12'),(3,1,7,'Tiramisu','Coffee-soaked ladyfingers with mascarpone',250.00,1,1,'2026-07-01 20:11:12'),(4,2,6,'Butter Chicken','Chicken in a rich tomato-butter gravy',420.00,0,1,'2026-07-01 20:11:12'),(5,2,6,'Paneer Tikka Masala','Grilled paneer in a spiced curry',380.00,1,1,'2026-07-01 20:11:12'),(6,2,8,'Masala Chai','Spiced Indian tea',60.00,1,1,'2026-07-01 20:11:12'),(7,3,6,'Kung Pao Chicken','Wok-tossed chicken with peanuts and chilies',360.00,0,1,'2026-07-01 20:11:12'),(8,3,5,'Spring Rolls','Crispy vegetable spring rolls',180.00,1,1,'2026-07-01 20:11:12'),(9,4,6,'Classic Cheeseburger','Beef patty, cheddar, lettuce, tomato',220.00,0,1,'2026-07-01 20:11:12'),(10,4,6,'Veggie Burger','Grilled vegetable patty with special sauce',200.00,1,1,'2026-07-01 20:11:12');
/*!40000 ALTER TABLE `Menu_Items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Restaurant_Address`
--

DROP TABLE IF EXISTS `Restaurant_Address`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Restaurant_Address` (
  `address_id` bigint NOT NULL AUTO_INCREMENT,
  `restaurant_id` bigint NOT NULL,
  `address_line1` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address_line2` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `city` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `state` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `postal_code` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `country` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `latitude` decimal(9,6) DEFAULT NULL,
  `longitude` decimal(9,6) DEFAULT NULL,
  PRIMARY KEY (`address_id`),
  KEY `fk_raddress_restaurant` (`restaurant_id`),
  CONSTRAINT `fk_raddress_restaurant` FOREIGN KEY (`restaurant_id`) REFERENCES `Restaurants` (`restaurant_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Restaurant_Address`
--

LOCK TABLES `Restaurant_Address` WRITE;
/*!40000 ALTER TABLE `Restaurant_Address` DISABLE KEYS */;
INSERT INTO `Restaurant_Address` VALUES (1,1,'12 MG Road',NULL,'Bengaluru','Karnataka','560001','India',12.975900,77.605900),(2,2,'45 Park Street',NULL,'Kolkata','West Bengal','700016','India',22.552600,88.352900),(3,3,'78 Anna Salai',NULL,'Chennai','Tamil Nadu','600002','India',13.060000,80.264400),(4,4,'23 Sector 15',NULL,'Gurugram','Haryana','122001','India',28.459500,77.026600);
/*!40000 ALTER TABLE `Restaurant_Address` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Restaurant_Hours`
--

DROP TABLE IF EXISTS `Restaurant_Hours`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Restaurant_Hours` (
  `hours_id` bigint NOT NULL AUTO_INCREMENT,
  `restaurant_id` bigint NOT NULL,
  `day_of_week` tinyint NOT NULL COMMENT '0=Sunday .. 6=Saturday',
  `open_time` time DEFAULT NULL,
  `close_time` time DEFAULT NULL,
  `is_closed` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`hours_id`),
  KEY `fk_hours_restaurant` (`restaurant_id`),
  CONSTRAINT `fk_hours_restaurant` FOREIGN KEY (`restaurant_id`) REFERENCES `Restaurants` (`restaurant_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Restaurant_Hours`
--

LOCK TABLES `Restaurant_Hours` WRITE;
/*!40000 ALTER TABLE `Restaurant_Hours` DISABLE KEYS */;
INSERT INTO `Restaurant_Hours` VALUES (1,1,1,'11:00:00','23:00:00',0),(2,1,2,'11:00:00','23:00:00',0),(3,2,1,'10:00:00','22:30:00',0),(4,2,2,'10:00:00','22:30:00',0),(5,3,1,'11:30:00','22:00:00',0),(6,3,2,'11:30:00','22:00:00',0),(7,4,1,'09:00:00','23:59:00',0),(8,4,2,'09:00:00','23:59:00',0);
/*!40000 ALTER TABLE `Restaurant_Hours` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Restaurant_Offers`
--

DROP TABLE IF EXISTS `Restaurant_Offers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Restaurant_Offers` (
  `offer_id` bigint NOT NULL AUTO_INCREMENT,
  `restaurant_id` bigint NOT NULL,
  `title` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `discount_percent` decimal(5,2) DEFAULT NULL,
  `min_order_amount` decimal(10,2) DEFAULT NULL,
  `valid_from` date DEFAULT NULL,
  `valid_to` date DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  PRIMARY KEY (`offer_id`),
  KEY `fk_offer_restaurant` (`restaurant_id`),
  CONSTRAINT `fk_offer_restaurant` FOREIGN KEY (`restaurant_id`) REFERENCES `Restaurants` (`restaurant_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Restaurant_Offers`
--

LOCK TABLES `Restaurant_Offers` WRITE;
/*!40000 ALTER TABLE `Restaurant_Offers` DISABLE KEYS */;
INSERT INTO `Restaurant_Offers` VALUES (1,1,'20% Off Weekdays','Get 20% off on orders above 500',20.00,500.00,'2026-01-01','2026-12-31',1),(2,2,'Flat 100 Off','Flat 100 off on orders above 400',NULL,400.00,'2026-01-01','2026-12-31',1),(3,4,'Combo Deal 15% Off','15% off on combo meals',15.00,300.00,'2026-01-01','2026-12-31',1);
/*!40000 ALTER TABLE `Restaurant_Offers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Restaurant_Ratings`
--

DROP TABLE IF EXISTS `Restaurant_Ratings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Restaurant_Ratings` (
  `rating_id` bigint NOT NULL AUTO_INCREMENT,
  `restaurant_id` bigint NOT NULL,
  `customer_id` bigint NOT NULL COMMENT 'reference to a customer id from OrderDB — no cross-DB FK',
  `rating` tinyint NOT NULL,
  `review_text` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`rating_id`),
  KEY `fk_rating_restaurant` (`restaurant_id`),
  CONSTRAINT `fk_rating_restaurant` FOREIGN KEY (`restaurant_id`) REFERENCES `Restaurants` (`restaurant_id`) ON DELETE CASCADE,
  CONSTRAINT `chk_rating_range` CHECK ((`rating` between 1 and 5))
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Restaurant_Ratings`
--

LOCK TABLES `Restaurant_Ratings` WRITE;
/*!40000 ALTER TABLE `Restaurant_Ratings` DISABLE KEYS */;
INSERT INTO `Restaurant_Ratings` VALUES (1,1,1,5,'Best pizza in town!','2026-07-01 20:11:12'),(2,2,2,4,'Great flavours, quick delivery','2026-07-01 20:11:12'),(3,3,1,4,'Loved the spring rolls','2026-07-01 20:11:12'),(4,4,3,3,'Good but a bit pricey','2026-07-01 20:11:12');
/*!40000 ALTER TABLE `Restaurant_Ratings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Restaurants`
--

DROP TABLE IF EXISTS `Restaurants`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Restaurants` (
  `restaurant_id` bigint NOT NULL AUTO_INCREMENT,
  `category_id` bigint NOT NULL,
  `name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `price_range` enum('$','$$','$$$') COLLATE utf8mb4_unicode_ci DEFAULT '$$',
  `average_rating` decimal(2,1) DEFAULT '0.0',
  `total_ratings` int DEFAULT '0',
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`restaurant_id`),
  KEY `fk_restaurant_category` (`category_id`),
  CONSTRAINT `fk_restaurant_category` FOREIGN KEY (`category_id`) REFERENCES `Categories` (`category_id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Restaurants`
--

LOCK TABLES `Restaurants` WRITE;
/*!40000 ALTER TABLE `Restaurants` DISABLE KEYS */;
INSERT INTO `Restaurants` VALUES (1,1,'Bella Italia','Authentic wood-fired pizza and handmade pasta','9800000001','contact@bellaitalia.example','$$',4.5,120,1,'2026-07-01 20:11:12','2026-07-01 20:11:12'),(2,2,'Spice Route','Traditional Indian curries and tandoori grills','9800000002','contact@spiceroute.example','$$',4.3,98,1,'2026-07-01 20:11:12','2026-07-01 20:11:12'),(3,3,'Golden Dragon','Indo-Chinese favourites and noodle bowls','9800000003','contact@goldendragon.example','$',4.1,76,1,'2026-07-01 20:11:12','2026-07-01 20:11:12'),(4,4,'Burger Junction','Classic American burgers and crispy fries','9800000004','contact@burgerjunction.example','$',4.0,150,1,'2026-07-01 20:11:12','2026-07-01 20:11:12');
/*!40000 ALTER TABLE `Restaurants` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'RestaurantDB'
--

--
-- Dumping routines for database 'RestaurantDB'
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
