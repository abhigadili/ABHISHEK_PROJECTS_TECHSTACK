-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: library_management_test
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
-- Current Database: `library_management_test`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `library_management_test` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `library_management_test`;

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `actor_id` bigint unsigned DEFAULT NULL,
  `action` varchar(60) NOT NULL,
  `entity_type` varchar(40) NOT NULL,
  `entity_id` varchar(40) DEFAULT NULL,
  `details` json DEFAULT NULL,
  `ip_address` varchar(64) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ix_audit_actor` (`actor_id`,`created_at`),
  KEY `ix_audit_entity` (`entity_type`,`entity_id`),
  KEY `ix_audit_created` (`created_at`),
  CONSTRAINT `fk_audit_actor` FOREIGN KEY (`actor_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=296 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
INSERT INTO `audit_logs` VALUES (1,2,'book.create','book','14','{\"title\": \"Book mv9j75t50\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:04'),(2,4,'member.register','user','4','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:04'),(3,2,'loan.issue','loan','1',NULL,'127.0.0.1','2026-10-15 12:45:04'),(4,2,'book.create','book','15','{\"title\": \"Book mv9j761x2\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:05'),(5,5,'member.register','user','5','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:05'),(6,6,'member.register','user','6','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:05'),(7,2,'loan.issue','loan','2',NULL,'127.0.0.1','2026-10-15 12:45:05'),(8,2,'book.create','book','16','{\"title\": \"Book mv9j76395\", \"copies\": 2}','127.0.0.1','2026-10-15 12:45:05'),(9,2,'loan.issue','loan','3',NULL,'127.0.0.1','2026-10-15 12:45:05'),(10,2,'loan.issue','loan','4',NULL,'127.0.0.1','2026-10-15 12:45:05'),(11,7,'member.register','user','7','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:05'),(12,2,'book.create','book','17','{\"title\": \"Book mv9j76c97\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:05'),(13,2,'loan.issue','loan','5',NULL,'127.0.0.1','2026-10-15 12:45:05'),(14,2,'book.create','book','18','{\"title\": \"Book mv9j76cn8\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:05'),(15,2,'loan.issue','loan','6',NULL,'127.0.0.1','2026-10-15 12:45:05'),(16,2,'book.create','book','19','{\"title\": \"Book mv9j76d19\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:05'),(17,2,'loan.issue','loan','7',NULL,'127.0.0.1','2026-10-15 12:45:05'),(18,2,'book.create','book','20','{\"title\": \"Book mv9j76dga\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:05'),(19,2,'loan.issue','loan','8',NULL,'127.0.0.1','2026-10-15 12:45:05'),(20,2,'book.create','book','21','{\"title\": \"Book mv9j76dtb\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:05'),(21,2,'loan.issue','loan','9',NULL,'127.0.0.1','2026-10-15 12:45:05'),(22,2,'book.create','book','22','{\"title\": \"Book mv9j76e5c\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:05'),(23,2,'book.create','book','23','{\"title\": \"Book mv9j76m6d\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:05'),(24,8,'member.register','user','8','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:06'),(25,9,'member.register','user','9','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:06'),(26,11,'member.register','user','11','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:06'),(27,10,'member.register','user','10','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:06'),(28,2,'loan.issue','loan','10',NULL,'127.0.0.1','2026-10-15 12:45:06'),(29,12,'member.register','user','12','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:06'),(30,2,'book.create','book','24','{\"title\": \"Book mv9j76vdj\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:06'),(31,2,'book.create','book','25','{\"title\": \"Book mv9j76vek\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:06'),(32,2,'book.create','book','26','{\"title\": \"Book mv9j76vel\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:06'),(33,2,'book.create','book','27','{\"title\": \"Book mv9j76vem\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:06'),(34,2,'book.create','book','28','{\"title\": \"Book mv9j76vjn\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:06'),(35,2,'book.create','book','31','{\"title\": \"Book mv9j76vkq\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:06'),(36,2,'book.create','book','29','{\"title\": \"Book mv9j76vjo\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:06'),(37,2,'book.create','book','30','{\"title\": \"Book mv9j76vjp\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:06'),(38,2,'loan.issue','loan','11',NULL,'127.0.0.1','2026-10-15 12:45:06'),(39,2,'loan.issue','loan','12',NULL,'127.0.0.1','2026-10-15 12:45:06'),(40,2,'loan.issue','loan','13',NULL,'127.0.0.1','2026-10-15 12:45:06'),(41,2,'loan.issue','loan','14',NULL,'127.0.0.1','2026-10-15 12:45:06'),(42,2,'loan.issue','loan','15',NULL,'127.0.0.1','2026-10-15 12:45:06'),(43,13,'member.register','user','13','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:06'),(44,1,'member.suspended','user','13','{\"from\": \"active\", \"reason\": \"x\"}','127.0.0.1','2026-10-15 12:45:06'),(45,2,'book.create','book','32','{\"title\": \"Book mv9j77cvs\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:06'),(46,14,'member.register','user','14','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:06'),(47,2,'book.create','book','33','{\"title\": \"Book mv9j77deu\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:06'),(48,1,'membership.renew','user','14','{\"end\": \"2027-10-15\", \"start\": \"2026-10-15\", \"typeId\": 3}','127.0.0.1','2026-10-15 12:45:06'),(49,2,'book.create','book','34','{\"title\": \"Book mv9j77dtv\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:06'),(50,2,'loan.issue','loan','16',NULL,'127.0.0.1','2026-10-15 12:45:06'),(51,15,'member.register','user','15','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:06'),(52,2,'book.create','book','35','{\"title\": \"Book mv9j77eex\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:07'),(53,2,'loan.issue','loan','17',NULL,'127.0.0.1','2026-10-15 12:45:07'),(54,2,'book.create','book','36','{\"title\": \"Book mv9j77esy\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:07'),(55,16,'member.register','user','16','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:07'),(56,2,'fine.create','fine','1','{\"type\": \"manual\", \"amount\": 12, \"memberId\": 16}','127.0.0.1','2026-10-15 12:45:07'),(57,2,'book.create','book','37','{\"title\": \"Book mv9j77fj10\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:07'),(58,2,'payment.record','payment','1','{\"amount\": 12, \"method\": \"cash\", \"memberId\": 16}','127.0.0.1','2026-10-15 12:45:07'),(59,2,'book.create','book','38','{\"title\": \"Book mv9j77g311\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:07'),(60,2,'loan.issue','loan','18',NULL,'127.0.0.1','2026-10-15 12:45:07'),(61,17,'member.register','user','17','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:07'),(62,2,'book.create','book','39','{\"title\": \"Book mv9j77om13\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:07'),(63,2,'book.create','book','40','{\"title\": \"Book mv9j77wn14\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:07'),(64,18,'member.register','user','18','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:07'),(65,2,'loan.issue','loan','19',NULL,'127.0.0.1','2026-10-15 12:45:07'),(66,2,'loan.return.good','loan','19','{\"fines\": []}','127.0.0.1','2026-10-15 12:45:07'),(67,2,'loan.issue','loan','20',NULL,'127.0.0.1','2026-10-15 12:45:07'),(68,2,'loan.return.good','loan','20','{\"fines\": []}','127.0.0.1','2026-10-15 12:45:07'),(69,19,'member.register','user','19','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:07'),(70,2,'book.create','book','41','{\"title\": \"Book mv9j785p17\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:07'),(71,2,'loan.issue','loan','21',NULL,'127.0.0.1','2026-10-15 12:45:07'),(72,2,'loan.return.good','loan','21','{\"fines\": [{\"type\": \"overdue\", \"amount\": 2.5}]}','127.0.0.1','2026-10-15 12:45:08'),(73,2,'book.create','book','42','{\"title\": \"Book mv9j786i18\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:08'),(74,2,'loan.issue','loan','22',NULL,'127.0.0.1','2026-10-15 12:45:08'),(75,2,'loan.return.good','loan','22','{\"fines\": [{\"type\": \"overdue\", \"amount\": 20}]}','127.0.0.1','2026-10-15 12:45:08'),(76,20,'member.register','user','20','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:08'),(77,2,'book.create','book','43','{\"title\": \"Book mv9j78eq1a\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:08'),(78,2,'loan.issue','loan','23',NULL,'127.0.0.1','2026-10-15 12:45:08'),(79,2,'loan.return.good','loan','23','{\"fines\": []}','127.0.0.1','2026-10-15 12:45:08'),(80,2,'book.create','book','44','{\"title\": \"Book mv9j78fa1b\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:08'),(81,2,'loan.issue','loan','24',NULL,'127.0.0.1','2026-10-15 12:45:08'),(82,2,'loan.return.good','loan','24','{\"fines\": [{\"type\": \"overdue\", \"amount\": 0.5}]}','127.0.0.1','2026-10-15 12:45:08'),(83,21,'member.register','user','21','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:08'),(84,2,'book.create','book','45','{\"title\": \"Book mv9j78np1d\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:08'),(85,2,'loan.issue','loan','25',NULL,'127.0.0.1','2026-10-15 12:45:08'),(86,2,'loan.return.lost','loan','25','{\"fines\": [{\"type\": \"lost\", \"amount\": 35}]}','127.0.0.1','2026-10-15 12:45:08'),(87,22,'member.register','user','22','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:08'),(88,2,'book.create','book','46','{\"title\": \"Book mv9j78op1f\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:08'),(89,2,'loan.issue','loan','26',NULL,'127.0.0.1','2026-10-15 12:45:08'),(90,2,'loan.return.damaged','loan','26','{\"fines\": [{\"type\": \"damage\", \"amount\": 7.25}]}','127.0.0.1','2026-10-15 12:45:08'),(91,2,'book.create','book','47','{\"title\": \"Book mv9j78p81g\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:08'),(92,23,'member.register','user','23','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:08'),(93,2,'loan.issue','loan','27',NULL,'127.0.0.1','2026-10-15 12:45:08'),(94,2,'loan.return.damaged','loan','27','{\"fines\": [{\"type\": \"damage\", \"amount\": 10}]}','127.0.0.1','2026-10-15 12:45:08'),(95,24,'member.register','user','24','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:08'),(96,2,'book.create','book','48','{\"title\": \"Book mv9j78xp1j\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:08'),(97,2,'loan.issue','loan','28',NULL,'127.0.0.1','2026-10-15 12:45:08'),(98,24,'loan.renew','loan','28','{\"old\": \"2026-10-29\", \"newDue\": \"2026-11-12\"}','127.0.0.1','2026-10-15 12:45:09'),(99,2,'loan.renew','loan','28','{\"old\": \"2026-11-12\", \"newDue\": \"2026-11-26\"}','127.0.0.1','2026-10-15 12:45:09'),(100,25,'member.register','user','25','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:09'),(101,26,'member.register','user','26','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:09'),(102,2,'book.create','book','49','{\"title\": \"Book mv9j796h1m\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:09'),(103,2,'loan.issue','loan','29',NULL,'127.0.0.1','2026-10-15 12:45:09'),(104,26,'reservation.create','reservation','1','{\"bookId\": 49, \"memberId\": 26}','127.0.0.1','2026-10-15 12:45:09'),(105,2,'book.create','book','50','{\"title\": \"Book mv9j79791n\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:09'),(106,2,'loan.issue','loan','30',NULL,'127.0.0.1','2026-10-15 12:45:09'),(107,2,'loan.return.good','loan','30','{\"fines\": [{\"type\": \"overdue\", \"amount\": 0.5}]}','127.0.0.1','2026-10-15 12:45:09'),(108,2,'book.create','book','51','{\"title\": \"Book mv9j79ff1o\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:09'),(109,27,'member.register','user','27','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:09'),(110,29,'member.register','user','29','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:09'),(111,28,'member.register','user','28','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:09'),(112,30,'member.register','user','30','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:09'),(113,2,'loan.issue','loan','31',NULL,'127.0.0.1','2026-10-15 12:45:09'),(114,28,'reservation.create','reservation','2','{\"bookId\": 51, \"memberId\": 28}','127.0.0.1','2026-10-15 12:45:09'),(115,29,'reservation.create','reservation','3','{\"bookId\": 51, \"memberId\": 29}','127.0.0.1','2026-10-15 12:45:09'),(116,2,'loan.return.good','loan','31','{\"fines\": []}','127.0.0.1','2026-10-15 12:45:09'),(117,28,'reservation.cancel','reservation','2',NULL,'127.0.0.1','2026-10-15 12:45:09'),(118,2,'loan.issue','loan','32',NULL,'127.0.0.1','2026-10-15 12:45:09'),(119,2,'book.create','book','52','{\"title\": \"Book mv9j79pg1t\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:09'),(120,33,'member.register','user','33','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:10'),(121,31,'member.register','user','31','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:10'),(122,32,'member.register','user','32','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:10'),(123,2,'loan.issue','loan','33',NULL,'127.0.0.1','2026-10-15 12:45:10'),(124,33,'reservation.create','reservation','4','{\"bookId\": 52, \"memberId\": 33}','127.0.0.1','2026-10-15 12:45:10'),(125,32,'reservation.create','reservation','5','{\"bookId\": 52, \"memberId\": 32}','127.0.0.1','2026-10-15 12:45:10'),(126,2,'loan.return.good','loan','33','{\"fines\": []}','127.0.0.1','2026-10-15 12:45:10'),(127,2,'book.create','book','53','{\"title\": \"Book mv9j79yo1x\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:10'),(128,34,'member.register','user','34','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:10'),(129,35,'member.register','user','35','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:10'),(130,37,'member.register','user','37','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:10'),(131,36,'member.register','user','36','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:10'),(132,2,'loan.issue','loan','34',NULL,'127.0.0.1','2026-10-15 12:45:10'),(133,35,'reservation.create','reservation','6','{\"bookId\": 53, \"memberId\": 35}','127.0.0.1','2026-10-15 12:45:10'),(134,36,'reservation.create','reservation','7','{\"bookId\": 53, \"memberId\": 36}','127.0.0.1','2026-10-15 12:45:10'),(135,37,'reservation.create','reservation','8','{\"bookId\": 53, \"memberId\": 37}','127.0.0.1','2026-10-15 12:45:10'),(136,2,'loan.return.good','loan','34','{\"fines\": []}','127.0.0.1','2026-10-15 12:45:10'),(137,38,'member.register','user','38','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:10'),(138,39,'member.register','user','39','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:10'),(139,2,'book.create','book','54','{\"title\": \"Book mv9j7a8924\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:10'),(140,2,'loan.issue','loan','35',NULL,'127.0.0.1','2026-10-15 12:45:10'),(141,38,'reservation.create','reservation','9','{\"bookId\": 54, \"memberId\": 38}','127.0.0.1','2026-10-15 12:45:10'),(142,40,'member.register','user','40','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:11'),(143,2,'book.create','book','55','{\"title\": \"Book mv9j7ast1\", \"copies\": 2}','127.0.0.1','2026-10-15 12:45:11'),(144,2,'loan.issue','loan','36',NULL,'127.0.0.1','2026-10-15 12:45:11'),(145,41,'member.register','user','41','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:11'),(146,42,'member.register','user','42','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:11'),(147,2,'book.create','book','56','{\"title\": \"Book mv9j7b294\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:11'),(148,2,'loan.issue','loan','37',NULL,'127.0.0.1','2026-10-15 12:45:11'),(149,2,'fine.create','fine','9','{\"type\": \"manual\", \"amount\": 3, \"memberId\": 41}','127.0.0.1','2026-10-15 12:45:11'),(150,43,'member.register','user','43','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:12'),(151,2,'book.create','book','57','{\"title\": \"Book mv9j7bbh6\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:12'),(152,2,'loan.issue','loan','38',NULL,'127.0.0.1','2026-10-15 12:45:12'),(153,44,'member.register','user','44','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:12'),(154,2,'book.create','book','58','{\"title\": \"=HYPERLINK(\\\"http://evil.example\\\",\\\"x\\\"),with,comma\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:12'),(155,2,'report.export','report','inventory','{\"rows\": 1}','127.0.0.1','2026-10-15 12:45:12'),(156,2,'book.import','book',NULL,'{\"rows\": 2}','127.0.0.1','2026-10-15 12:45:12'),(157,45,'member.register','user','45','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:13'),(158,46,'member.register','user','46','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:13'),(159,2,'fine.create','fine','10','{\"type\": \"manual\", \"amount\": 4, \"memberId\": 46}','127.0.0.1','2026-10-15 12:45:13'),(160,2,'book.create','book','61','{\"title\": \"Book mv9j7chmd\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:13'),(161,2,'loan.issue','loan','39',NULL,'127.0.0.1','2026-10-15 12:45:13'),(162,1,'settings.update','settings',NULL,'{\"max_outstanding_balance\": \"3\"}','127.0.0.1','2026-10-15 12:45:13'),(163,2,'book.create','book','62','{\"title\": \"Book mv9j7ci4e\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:13'),(164,1,'settings.update','settings',NULL,'{\"max_outstanding_balance\": \"10\"}','127.0.0.1','2026-10-15 12:45:13'),(165,47,'member.register','user','47','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:14'),(166,2,'book.create','book','63','{\"title\": \"Book mv9j7cxvg\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:14'),(167,2,'fine.create','fine','11','{\"type\": \"manual\", \"amount\": 2, \"memberId\": 47}','127.0.0.1','2026-10-15 12:45:14'),(168,1,'member.suspended','user','47','{\"from\": \"active\", \"reason\": \"audit\"}','127.0.0.1','2026-10-15 12:45:14'),(169,1,'member_type.create','member_type','5','{\"name\": \"Gold mv9j7ddbh\"}','127.0.0.1','2026-10-15 12:45:14'),(170,48,'member.register','user','48','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:14'),(171,2,'book.create','book','64','{\"title\": \"Book mv9j7ddqj\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:14'),(172,2,'loan.issue','loan','40',NULL,'127.0.0.1','2026-10-15 12:45:14'),(173,2,'book.create','book','65','{\"title\": \"Book mv9j7de5k\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:14'),(174,2,'loan.issue','loan','41',NULL,'127.0.0.1','2026-10-15 12:45:14'),(175,2,'book.create','book','66','{\"title\": \"Book mv9j7deil\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:14'),(176,2,'member.create','user','49',NULL,'127.0.0.1','2026-10-15 12:45:15'),(177,2,'membership.change','user','49','{\"end\": \"2027-10-15\", \"start\": \"2026-10-15\", \"typeId\": 4}','127.0.0.1','2026-10-15 12:45:15'),(178,50,'member.register','user','50','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:15'),(179,2,'book.create','book','67','{\"title\": \"Book mv9j7dv9o\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:15'),(180,2,'loan.issue','loan','42',NULL,'127.0.0.1','2026-10-15 12:45:15'),(181,51,'member.register','user','51','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:15'),(182,2,'book.create','book','68','{\"title\": \"Book mv9j7e3lq\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:15'),(183,52,'member.register','user','52','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:16'),(184,2,'book.create','book','69','{\"title\": \"Book mv9j7ejjs\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:16'),(185,2,'loan.issue','loan','43',NULL,'127.0.0.1','2026-10-15 12:45:16'),(186,2,'loan.return.good','loan','43','{\"fines\": []}','127.0.0.1','2026-10-15 12:45:16'),(187,1,'settings.update','settings',NULL,'{\"review_moderation\": \"true\"}','127.0.0.1','2026-10-15 12:45:16'),(188,2,'review.approved','review','1',NULL,'127.0.0.1','2026-10-15 12:45:16'),(189,1,'settings.update','settings',NULL,'{\"review_moderation\": \"false\"}','127.0.0.1','2026-10-15 12:45:16'),(190,2,'book.create','book','70','{\"title\": \"The Test Book\", \"copies\": 3}','127.0.0.1','2026-10-15 12:45:17'),(191,2,'book.create','book','71','{\"title\": \"NoIsbn mv9j7fdg0\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:17'),(192,2,'book.create','book','72','{\"title\": \"Book mv9j7flk4\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:17'),(193,2,'book.update','book','72','{\"title\": \"Edited Title\"}','127.0.0.1','2026-10-15 12:45:17'),(194,53,'member.register','user','53','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:17'),(195,54,'member.register','user','54','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:17'),(196,2,'book.create','book','73','{\"title\": \"Book mv9j7fvr7\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:17'),(197,55,'member.register','user','55','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:18'),(198,2,'loan.issue','loan','44',NULL,'127.0.0.1','2026-10-15 12:45:18'),(199,2,'book.create','book','74','{\"title\": \"Book mv9j7g4n9\", \"copies\": 2}','127.0.0.1','2026-10-15 12:45:18'),(200,2,'copy.add','book','74','{\"count\": 2, \"copyIds\": [101, 102]}','127.0.0.1','2026-10-15 12:45:18'),(201,2,'copy.update','copy','99','{\"status\": \"damaged\"}','127.0.0.1','2026-10-15 12:45:18'),(202,2,'copy.update','copy','100','{\"status\": \"lost\"}','127.0.0.1','2026-10-15 12:45:18'),(203,2,'copy.update','copy','101','{\"status\": \"withdrawn\"}','127.0.0.1','2026-10-15 12:45:18'),(204,2,'copy.delete','copy','102',NULL,'127.0.0.1','2026-10-15 12:45:18'),(205,2,'book.create','book','75','{\"title\": \"Book mv9j7gl5a\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:18'),(206,56,'member.register','user','56','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:18'),(207,2,'loan.issue','loan','45',NULL,'127.0.0.1','2026-10-15 12:45:18'),(208,2,'loan.return.good','loan','45','{\"fines\": []}','127.0.0.1','2026-10-15 12:45:18'),(209,2,'book.archive','book','75',NULL,'127.0.0.1','2026-10-15 12:45:18'),(210,2,'book.restore','book','75',NULL,'127.0.0.1','2026-10-15 12:45:18'),(211,2,'book.create','book','76','{\"title\": \"Book mv9j7gmtc\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:18'),(212,1,'book.delete','book','76',NULL,'127.0.0.1','2026-10-15 12:45:18'),(213,2,'category.create','category','13','{\"name\": \"Parent mv9j7h21d\"}','127.0.0.1','2026-10-15 12:45:19'),(214,2,'category.create','category','14','{\"name\": \"Child mv9j7h27e\"}','127.0.0.1','2026-10-15 12:45:19'),(215,1,'category.archive','category','13',NULL,'127.0.0.1','2026-10-15 12:45:19'),(216,1,'category.delete','category','14',NULL,'127.0.0.1','2026-10-15 12:45:19'),(217,2,'author.create','author','14','{\"name\": \"Author mv9j7h2rf\"}','127.0.0.1','2026-10-15 12:45:19'),(218,2,'publisher.create','publisher','10','{\"name\": \"Pub mv9j7h2wg\"}','127.0.0.1','2026-10-15 12:45:19'),(219,2,'book.create','book','77','{\"title\": \"Book mv9j7h35i\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:19'),(220,1,'author.archive','author','14',NULL,'127.0.0.1','2026-10-15 12:45:19'),(221,1,'publisher.archive','publisher','10',NULL,'127.0.0.1','2026-10-15 12:45:19'),(222,57,'member.register','user','57','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:20'),(223,58,'member.register','user','58','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:20'),(224,59,'member.register','user','59','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:20'),(225,60,'member.register','user','60','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:20'),(226,61,'member.register','user','61','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:20'),(227,62,'member.register','user','62','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:20'),(228,63,'member.register','user','63','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:20'),(229,64,'member.register','user','64','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:20'),(230,64,'auth.lockout','user','64',NULL,'127.0.0.1','2026-10-15 12:45:20'),(231,65,'member.register','user','65','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:20'),(232,1,'member.suspended','user','65','{\"from\": \"active\", \"reason\": \"test\"}','127.0.0.1','2026-10-15 12:45:20'),(233,1,'member.active','user','65','{\"from\": \"suspended\", \"reason\": null}','127.0.0.1','2026-10-15 12:45:20'),(234,66,'member.register','user','66','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:20'),(235,66,'auth.password_change','user','66',NULL,'127.0.0.1','2026-10-15 12:45:20'),(236,67,'member.register','user','67','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:20'),(237,67,'auth.password_reset_requested','user','67',NULL,'127.0.0.1','2026-10-15 12:45:20'),(238,67,'auth.password_reset','user','67',NULL,'127.0.0.1','2026-10-15 12:45:20'),(239,67,'auth.password_reset_requested','user','67',NULL,'127.0.0.1','2026-10-15 12:45:20'),(240,68,'member.register','user','68','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:21'),(241,2,'fine.create','fine','12','{\"type\": \"manual\", \"amount\": 5, \"memberId\": 68}','127.0.0.1','2026-10-15 12:45:21'),(242,69,'member.register','user','69','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:21'),(243,2,'fine.create','fine','13','{\"type\": \"manual\", \"amount\": 5, \"memberId\": 69}','127.0.0.1','2026-10-15 12:45:21'),(244,2,'payment.record','payment','2','{\"amount\": 3, \"method\": \"cash\", \"memberId\": 69}','127.0.0.1','2026-10-15 12:45:21'),(245,2,'payment.record','payment','3','{\"amount\": 2, \"method\": \"card\", \"memberId\": 69}','127.0.0.1','2026-10-15 12:45:21'),(246,70,'member.register','user','70','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:22'),(247,2,'fine.create','fine','14','{\"type\": \"manual\", \"amount\": 4, \"memberId\": 70}','127.0.0.1','2026-10-15 12:45:22'),(248,2,'fine.create','fine','15','{\"type\": \"manual\", \"amount\": 4, \"memberId\": 70}','127.0.0.1','2026-10-15 12:45:22'),(249,2,'fine.create','fine','16','{\"type\": \"manual\", \"amount\": 4, \"memberId\": 70}','127.0.0.1','2026-10-15 12:45:22'),(250,2,'payment.record','payment','4','{\"amount\": 6, \"method\": \"cash\", \"memberId\": 70}','127.0.0.1','2026-10-15 12:45:22'),(251,2,'payment.record','payment','5','{\"amount\": 4, \"method\": \"cash\", \"memberId\": 70}','127.0.0.1','2026-10-15 12:45:22'),(252,71,'member.register','user','71','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:22'),(253,2,'fine.create','fine','17','{\"type\": \"manual\", \"amount\": 5, \"memberId\": 71}','127.0.0.1','2026-10-15 12:45:22'),(254,2,'payment.record','payment','6','{\"amount\": 3, \"method\": \"cash\", \"memberId\": 71}','127.0.0.1','2026-10-15 12:45:22'),(255,72,'member.register','user','72','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:23'),(256,2,'fine.create','fine','18','{\"type\": \"manual\", \"amount\": 10, \"memberId\": 72}','127.0.0.1','2026-10-15 12:45:23'),(257,2,'fine.waive','fine','18','{\"amount\": 4, \"reason\": \"Hardship\"}','127.0.0.1','2026-10-15 12:45:23'),(258,2,'payment.record','payment','7','{\"amount\": 2, \"method\": \"cash\", \"memberId\": 72}','127.0.0.1','2026-10-15 12:45:23'),(259,2,'fine.waive','fine','18','{\"amount\": \"full\", \"reason\": \"Goodwill\"}','127.0.0.1','2026-10-15 12:45:23'),(260,73,'member.register','user','73','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:23'),(261,2,'fine.create','fine','19','{\"type\": \"manual\", \"amount\": 3, \"memberId\": 73}','127.0.0.1','2026-10-15 12:45:23'),(262,2,'fine.waive','fine','19','{\"amount\": \"full\", \"reason\": \"Full waiver\"}','127.0.0.1','2026-10-15 12:45:23'),(263,74,'member.register','user','74','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:23'),(264,2,'fine.create','fine','20','{\"type\": \"manual\", \"amount\": 6, \"memberId\": 74}','127.0.0.1','2026-10-15 12:45:23'),(265,2,'payment.record','payment','8','{\"amount\": 6, \"method\": \"cash\", \"memberId\": 74}','127.0.0.1','2026-10-15 12:45:23'),(266,1,'payment.refund','payment','8','{\"reason\": \"Paid in error\", \"refundId\": 9}','127.0.0.1','2026-10-15 12:45:23'),(267,75,'member.register','user','75','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:24'),(268,2,'fine.create','fine','21','{\"type\": \"manual\", \"amount\": 5, \"memberId\": 75}','127.0.0.1','2026-10-15 12:45:24'),(269,76,'member.register','user','76','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:24'),(270,77,'member.register','user','77','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:24'),(271,2,'fine.create','fine','22','{\"type\": \"manual\", \"amount\": 2, \"memberId\": 76}','127.0.0.1','2026-10-15 12:45:24'),(272,2,'payment.record','payment','10','{\"amount\": 2, \"method\": \"cash\", \"memberId\": 76}','127.0.0.1','2026-10-15 12:45:24'),(273,78,'member.register','user','78','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:25'),(274,79,'member.register','user','79','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:25'),(275,80,'member.register','user','80','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:25'),(276,2,'book.create','book','78','{\"title\": \"Book mv9j7m104\", \"copies\": 1}','127.0.0.1','2026-10-15 12:45:25'),(277,2,'loan.issue','loan','46',NULL,'127.0.0.1','2026-10-15 12:45:25'),(278,1,'staff.create','user','81','{\"role\": \"librarian\"}','127.0.0.1','2026-10-15 12:45:26'),(279,1,'staff.suspended','user','81','{\"reason\": \"audit\"}','127.0.0.1','2026-10-15 12:45:26'),(280,82,'member.register','user','82','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:26'),(281,83,'member.register','user','83','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:27'),(282,83,'profile.update','user','83',NULL,'127.0.0.1','2026-10-15 12:45:27'),(283,83,'profile.update','user','83',NULL,'127.0.0.1','2026-10-15 12:45:27'),(284,84,'member.register','user','84','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:27'),(285,84,'profile.picture_set','user','84','{\"mime\": \"image/png\", \"bytes\": 70}','127.0.0.1','2026-10-15 12:45:27'),(286,84,'profile.picture_set','user','84','{\"mime\": \"image/jpeg\", \"bytes\": 22}','127.0.0.1','2026-10-15 12:45:27'),(287,84,'profile.picture_set','user','84','{\"mime\": \"image/webp\", \"bytes\": 32}','127.0.0.1','2026-10-15 12:45:27'),(288,84,'profile.picture_removed','user','84',NULL,'127.0.0.1','2026-10-15 12:45:27'),(289,85,'member.register','user','85','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:27'),(290,86,'member.register','user','86','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:27'),(291,87,'member.register','user','87','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:27'),(292,86,'profile.picture_set','user','86','{\"mime\": \"image/png\", \"bytes\": 70}','127.0.0.1','2026-10-15 12:45:27'),(293,2,'profile.picture_set','user','86','{\"mime\": \"image/jpeg\", \"bytes\": 22}','127.0.0.1','2026-10-15 12:45:27'),(294,88,'member.register','user','88','{\"status\": \"active\"}','127.0.0.1','2026-10-15 12:45:27'),(295,88,'profile.picture_set','user','88','{\"mime\": \"image/png\", \"bytes\": 70}','127.0.0.1','2026-10-15 12:45:27');
/*!40000 ALTER TABLE `audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `authors`
--

DROP TABLE IF EXISTS `authors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `authors` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(190) NOT NULL,
  `biography` text,
  `nationality` varchar(80) DEFAULT NULL,
  `date_of_birth` date DEFAULT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `status` enum('active','archived') NOT NULL DEFAULT 'active',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ix_authors_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `authors`
--

LOCK TABLES `authors` WRITE;
/*!40000 ALTER TABLE `authors` DISABLE KEYS */;
INSERT INTO `authors` VALUES (1,'George Orwell',NULL,'British','1903-06-25',NULL,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(2,'Jane Austen',NULL,'British','1775-12-16',NULL,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(3,'Robert C. Martin',NULL,'American','1952-12-05',NULL,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(4,'Martin Fowler',NULL,'British','1963-12-18',NULL,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(5,'Harper Lee',NULL,'American','1926-04-28',NULL,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(6,'J.K. Rowling',NULL,'British','1965-07-31',NULL,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(7,'Yuval Noah Harari',NULL,'Israeli','1976-02-24',NULL,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(8,'Thomas H. Cormen',NULL,'American',NULL,NULL,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(9,'Frank Herbert',NULL,'American','1920-10-08',NULL,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(10,'Agatha Christie',NULL,'British','1890-09-15',NULL,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(11,'Martin Kleppmann',NULL,'British',NULL,NULL,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(12,'Carl Sagan',NULL,'American','1934-11-09',NULL,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(13,'Impmv9j7btj9 Author',NULL,NULL,NULL,NULL,'active','2026-10-15 12:45:12','2026-10-15 12:45:12'),(14,'Author mv9j7h2rf',NULL,'Kenyan','1970-01-01',NULL,'archived','2026-10-15 12:45:19','2026-10-15 12:45:19');
/*!40000 ALTER TABLE `authors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `book_authors`
--

DROP TABLE IF EXISTS `book_authors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `book_authors` (
  `book_id` bigint unsigned NOT NULL,
  `author_id` int unsigned NOT NULL,
  `position` smallint unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`book_id`,`author_id`),
  KEY `ix_book_authors_author` (`author_id`),
  CONSTRAINT `fk_ba_author` FOREIGN KEY (`author_id`) REFERENCES `authors` (`id`),
  CONSTRAINT `fk_ba_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `book_authors`
--

LOCK TABLES `book_authors` WRITE;
/*!40000 ALTER TABLE `book_authors` DISABLE KEYS */;
INSERT INTO `book_authors` VALUES (1,1,0),(2,2,0),(3,3,0),(4,4,0),(5,5,0),(6,6,0),(7,7,0),(8,8,0),(9,9,0),(10,10,0),(11,11,0),(12,12,0),(13,7,0),(14,1,0),(15,1,0),(16,1,0),(17,1,0),(18,1,0),(19,1,0),(20,1,0),(21,1,0),(22,1,0),(23,1,0),(24,1,0),(25,1,0),(26,1,0),(27,1,0),(28,1,0),(29,1,0),(30,1,0),(31,1,0),(32,1,0),(33,1,0),(34,1,0),(35,1,0),(36,1,0),(37,1,0),(38,1,0),(39,1,0),(40,1,0),(41,1,0),(42,1,0),(43,1,0),(44,1,0),(45,1,0),(46,1,0),(47,1,0),(48,1,0),(49,1,0),(50,1,0),(51,1,0),(52,1,0),(53,1,0),(54,1,0),(55,1,0),(56,1,0),(57,1,0),(58,1,0),(59,1,1),(59,13,0),(60,13,0),(61,1,0),(62,1,0),(63,1,0),(64,1,0),(65,1,0),(66,1,0),(67,1,0),(68,1,0),(69,1,0),(70,1,0),(70,2,1),(71,1,0),(72,3,0),(73,1,0),(74,1,0),(75,1,0),(77,14,0),(78,1,0);
/*!40000 ALTER TABLE `book_authors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `book_categories`
--

DROP TABLE IF EXISTS `book_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `book_categories` (
  `book_id` bigint unsigned NOT NULL,
  `category_id` int unsigned NOT NULL,
  PRIMARY KEY (`book_id`,`category_id`),
  KEY `ix_bc_category` (`category_id`),
  CONSTRAINT `fk_bc_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_bc_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `book_categories`
--

LOCK TABLES `book_categories` WRITE;
/*!40000 ALTER TABLE `book_categories` DISABLE KEYS */;
INSERT INTO `book_categories` VALUES (1,1),(2,1),(5,1),(6,1),(9,1),(10,1),(59,1),(70,1),(1,2),(2,2),(5,2),(1,3),(9,3),(70,3),(10,4),(6,5),(7,6),(12,6),(7,7),(13,7),(12,8),(3,9),(4,9),(8,9),(11,9),(3,10),(4,10),(8,10),(72,10),(11,11),(59,12);
/*!40000 ALTER TABLE `book_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `book_copies`
--

DROP TABLE IF EXISTS `book_copies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `book_copies` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `book_id` bigint unsigned NOT NULL,
  `accession_number` varchar(40) NOT NULL,
  `status` enum('available','on_loan','held','damaged','lost','withdrawn') NOT NULL DEFAULT 'available',
  `shelf_location` varchar(100) DEFAULT NULL,
  `condition_notes` varchar(255) DEFAULT NULL,
  `acquired_on` date DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_copies_accession` (`accession_number`),
  KEY `ix_copies_book_status` (`book_id`,`status`),
  CONSTRAINT `fk_copies_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=107 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `book_copies`
--

LOCK TABLES `book_copies` WRITE;
/*!40000 ALTER TABLE `book_copies` DISABLE KEYS */;
INSERT INTO `book_copies` VALUES (1,1,'ACC-00001-1','available','A-01-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(2,1,'ACC-00001-2','available','A-01-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(3,1,'ACC-00001-3','available','A-01-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(4,2,'ACC-00002-1','available','A-01-2',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(5,2,'ACC-00002-2','available','A-01-2',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(6,3,'ACC-00003-1','available','T-02-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(7,3,'ACC-00003-2','available','T-02-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(8,3,'ACC-00003-3','available','T-02-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(9,4,'ACC-00004-1','available','T-02-2',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(10,4,'ACC-00004-2','available','T-02-2',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(11,5,'ACC-00005-1','available','A-02-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(12,5,'ACC-00005-2','available','A-02-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(13,5,'ACC-00005-3','available','A-02-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(14,6,'ACC-00006-1','available','A-03-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(15,6,'ACC-00006-2','available','A-03-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(16,7,'ACC-00007-1','available','H-01-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(17,7,'ACC-00007-2','available','H-01-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(18,7,'ACC-00007-3','available','H-01-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(19,8,'ACC-00008-1','available','T-03-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(20,8,'ACC-00008-2','available','T-03-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(21,9,'ACC-00009-1','available','A-04-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(22,9,'ACC-00009-2','available','A-04-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(23,9,'ACC-00009-3','available','A-04-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(24,10,'ACC-00010-1','available','A-05-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(25,10,'ACC-00010-2','available','A-05-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(26,11,'ACC-00011-1','available','T-04-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(27,11,'ACC-00011-2','available','T-04-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(28,11,'ACC-00011-3','available','T-04-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(29,12,'ACC-00012-1','available','S-01-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(30,12,'ACC-00012-2','available','S-01-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(31,13,'ACC-00013-1','available','H-02-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(32,13,'ACC-00013-2','available','H-02-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(33,13,'ACC-00013-3','available','H-02-1',NULL,'2026-01-15','2026-10-15 18:15:03','2026-10-15 18:15:03'),(34,14,'ACC-00014-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:04','2026-10-15 12:45:04'),(35,15,'ACC-00015-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:05','2026-10-15 12:45:05'),(36,16,'ACC-00016-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:05','2026-10-15 12:45:05'),(37,16,'ACC-00016-2','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:05','2026-10-15 12:45:05'),(38,17,'ACC-00017-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:05','2026-10-15 12:45:05'),(39,18,'ACC-00018-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:05','2026-10-15 12:45:05'),(40,19,'ACC-00019-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:05','2026-10-15 12:45:05'),(41,20,'ACC-00020-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:05','2026-10-15 12:45:05'),(42,21,'ACC-00021-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:05','2026-10-15 12:45:05'),(43,22,'ACC-00022-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:05','2026-10-15 12:45:05'),(44,23,'ACC-00023-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:05','2026-10-15 12:45:06'),(45,24,'ACC-00024-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:06','2026-10-15 12:45:06'),(46,25,'ACC-00025-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:06','2026-10-15 12:45:06'),(47,26,'ACC-00026-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:06','2026-10-15 12:45:06'),(48,27,'ACC-00027-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:06','2026-10-15 12:45:06'),(49,29,'ACC-00029-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:06','2026-10-15 12:45:06'),(50,28,'ACC-00028-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:06','2026-10-15 12:45:06'),(51,30,'ACC-00030-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:06','2026-10-15 12:45:06'),(52,31,'ACC-00031-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:06','2026-10-15 12:45:06'),(53,32,'ACC-00032-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:06','2026-10-15 12:45:06'),(54,33,'ACC-00033-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:06','2026-10-15 12:45:06'),(55,34,'ACC-00034-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:06','2026-10-15 12:45:06'),(56,35,'ACC-00035-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:06','2026-10-15 12:45:07'),(57,36,'ACC-00036-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:07','2026-10-15 12:45:07'),(58,37,'ACC-00037-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:07','2026-10-15 12:45:07'),(59,38,'ACC-00038-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:07','2026-10-15 12:45:07'),(60,39,'ACC-00039-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:07','2026-10-15 12:45:07'),(61,40,'ACC-00040-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:07','2026-10-15 12:45:07'),(62,41,'ACC-00041-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:07','2026-10-15 12:45:08'),(63,42,'ACC-00042-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:08','2026-10-15 12:45:08'),(64,43,'ACC-00043-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:08','2026-10-15 12:45:08'),(65,44,'ACC-00044-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:08','2026-10-15 12:45:08'),(66,45,'ACC-00045-1','lost',NULL,NULL,'2026-10-15','2026-10-15 12:45:08','2026-10-15 12:45:08'),(67,46,'ACC-00046-1','damaged',NULL,NULL,'2026-10-15','2026-10-15 12:45:08','2026-10-15 12:45:08'),(68,47,'ACC-00047-1','damaged',NULL,NULL,'2026-10-15','2026-10-15 12:45:08','2026-10-15 12:45:08'),(69,48,'ACC-00048-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:08','2026-10-15 12:45:08'),(70,49,'ACC-00049-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:09','2026-10-15 12:45:09'),(71,50,'ACC-00050-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:09','2026-10-15 12:45:09'),(72,51,'ACC-00051-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:09','2026-10-15 12:45:09'),(73,52,'ACC-00052-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:09','2026-10-15 12:45:10'),(74,53,'ACC-00053-1','held',NULL,NULL,'2026-10-15','2026-10-15 12:45:10','2026-10-15 12:45:10'),(75,54,'ACC-00054-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:10','2026-10-15 12:45:10'),(76,55,'ACC-00055-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:11','2026-10-15 12:45:11'),(77,55,'ACC-00055-2','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:11','2026-10-15 12:45:11'),(78,56,'ACC-00056-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:11','2026-10-15 12:45:11'),(79,57,'ACC-00057-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:12','2026-10-15 12:45:12'),(80,58,'ACC-00058-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:12','2026-10-15 12:45:12'),(81,59,'ACC-00059-1','available','I-1',NULL,'2026-10-15','2026-10-15 12:45:12','2026-10-15 12:45:12'),(82,59,'ACC-00059-2','available','I-1',NULL,'2026-10-15','2026-10-15 12:45:12','2026-10-15 12:45:12'),(83,60,'ACC-00060-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:12','2026-10-15 12:45:12'),(84,61,'ACC-00061-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:13','2026-10-15 12:45:13'),(85,62,'ACC-00062-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:13','2026-10-15 12:45:13'),(86,63,'ACC-00063-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:14','2026-10-15 12:45:14'),(87,64,'ACC-00064-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:14','2026-10-15 12:45:14'),(88,65,'ACC-00065-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:14','2026-10-15 12:45:14'),(89,66,'ACC-00066-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:14','2026-10-15 12:45:14'),(90,67,'ACC-00067-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:15','2026-10-15 12:45:15'),(91,68,'ACC-00068-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:15','2026-10-15 12:45:15'),(92,69,'ACC-00069-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:16','2026-10-15 12:45:16'),(93,70,'ACC-00070-1','available','Z-01',NULL,'2026-10-15','2026-10-15 12:45:17','2026-10-15 12:45:17'),(94,70,'ACC-00070-2','available','Z-01',NULL,'2026-10-15','2026-10-15 12:45:17','2026-10-15 12:45:17'),(95,70,'ACC-00070-3','available','Z-01',NULL,'2026-10-15','2026-10-15 12:45:17','2026-10-15 12:45:17'),(96,71,'ACC-00071-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:17','2026-10-15 12:45:17'),(97,72,'ACC-00072-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:17','2026-10-15 12:45:17'),(98,73,'ACC-00073-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:17','2026-10-15 12:45:18'),(99,74,'ACC-00074-1','damaged',NULL,NULL,'2026-10-15','2026-10-15 12:45:18','2026-10-15 12:45:18'),(100,74,'ACC-00074-2','lost',NULL,NULL,'2026-10-15','2026-10-15 12:45:18','2026-10-15 12:45:18'),(101,74,'ACC-00074-3','withdrawn','Q-9',NULL,'2026-10-15','2026-10-15 12:45:18','2026-10-15 12:45:18'),(103,75,'ACC-00075-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:18','2026-10-15 12:45:18'),(105,77,'ACC-00077-1','available',NULL,NULL,'2026-10-15','2026-10-15 12:45:19','2026-10-15 12:45:19'),(106,78,'ACC-00078-1','on_loan',NULL,NULL,'2026-10-15','2026-10-15 12:45:25','2026-10-15 12:45:25');
/*!40000 ALTER TABLE `book_copies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `books`
--

DROP TABLE IF EXISTS `books`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `books` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `isbn10` char(10) DEFAULT NULL,
  `isbn13` char(13) DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `subtitle` varchar(255) DEFAULT NULL,
  `description` text,
  `publisher_id` int unsigned DEFAULT NULL,
  `edition` varchar(40) DEFAULT NULL,
  `publication_year` smallint unsigned DEFAULT NULL,
  `language` varchar(40) NOT NULL DEFAULT 'English',
  `pages` smallint unsigned DEFAULT NULL,
  `cover_url` varchar(500) DEFAULT NULL,
  `location` varchar(100) DEFAULT NULL,
  `format` enum('hardcover','paperback','ebook','audiobook','other') NOT NULL DEFAULT 'paperback',
  `acquisition_date` date DEFAULT NULL,
  `acquisition_cost` decimal(10,2) DEFAULT NULL,
  `status` enum('active','archived') NOT NULL DEFAULT 'active',
  `created_by` bigint unsigned DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_books_isbn13` (`isbn13`),
  UNIQUE KEY `uq_books_isbn10` (`isbn10`),
  KEY `ix_books_title` (`title`),
  KEY `ix_books_publisher` (`publisher_id`),
  KEY `ix_books_year` (`publication_year`),
  KEY `ix_books_language` (`language`),
  KEY `ix_books_status_created` (`status`,`created_at`),
  KEY `fk_books_creator` (`created_by`),
  FULLTEXT KEY `ft_books_text` (`title`,`subtitle`,`description`),
  CONSTRAINT `fk_books_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_books_publisher` FOREIGN KEY (`publisher_id`) REFERENCES `publishers` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=79 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `books`
--

LOCK TABLES `books` WRITE;
/*!40000 ALTER TABLE `books` DISABLE KEYS */;
INSERT INTO `books` VALUES (1,'0451524934','9780451524935','1984',NULL,'A dystopian novel about surveillance, propaganda and the fragility of truth.',1,NULL,1949,'English',328,NULL,'A-01-1','paperback','2026-01-15',9.99,'active',NULL,'2026-10-15 18:15:03','2026-10-15 18:15:03'),(2,'0141439513','9780141439518','Pride and Prejudice',NULL,'Elizabeth Bennet navigates manners, morality and marriage in Regency England.',1,NULL,1813,'English',432,NULL,'A-01-2','paperback','2026-01-15',8.50,'active',NULL,'2026-10-15 18:15:03','2026-10-15 18:15:03'),(3,'0132350882','9780132350884','Clean Code','A Handbook of Agile Software Craftsmanship','Practical advice for writing readable, maintainable code.',3,NULL,2008,'English',464,NULL,'T-02-1','paperback','2026-01-15',39.99,'active',NULL,'2026-10-15 18:15:03','2026-10-15 18:15:03'),(4,'0134757599','9780134757599','Refactoring','Improving the Design of Existing Code','Catalog of refactorings with examples in JavaScript.',3,NULL,2018,'English',448,NULL,'T-02-2','hardcover','2026-01-15',49.99,'active',NULL,'2026-10-15 18:15:03','2026-10-15 18:15:03'),(5,'0061120081','9780061120084','To Kill a Mockingbird',NULL,'A young girl in Alabama witnesses injustice and learns empathy.',6,NULL,1960,'English',336,NULL,'A-02-1','paperback','2026-01-15',10.99,'active',NULL,'2026-10-15 18:15:03','2026-10-15 18:15:03'),(6,'1408855658','9781408855652','Harry Potter and the Philosopher\'s Stone',NULL,'A boy discovers he is a wizard and begins his first year at Hogwarts.',5,NULL,1997,'English',352,NULL,'A-03-1','paperback','2026-01-15',12.99,'active',NULL,'2026-10-15 18:15:03','2026-10-15 18:15:03'),(7,'0062316117','9780062316110','Sapiens','A Brief History of Humankind','A sweeping history of how Homo sapiens came to dominate the planet.',6,NULL,2015,'English',464,NULL,'H-01-1','paperback','2026-01-15',18.00,'active',NULL,'2026-10-15 18:15:03','2026-10-15 18:15:03'),(8,'0262033844','9780262033848','Introduction to Algorithms',NULL,'The standard university textbook on algorithms.',7,NULL,2009,'English',1312,NULL,'T-03-1','hardcover','2026-01-15',89.00,'active',NULL,'2026-10-15 18:15:03','2026-10-15 18:15:03'),(9,'0441172717','9780441172719','Dune',NULL,'Politics, religion and ecology on the desert planet Arrakis.',1,NULL,1965,'English',688,NULL,'A-04-1','paperback','2026-01-15',11.99,'active',NULL,'2026-10-15 18:15:03','2026-10-15 18:15:03'),(10,'0062073508','9780062073501','Murder on the Orient Express',NULL,'Hercule Poirot investigates a murder aboard a snowbound train.',6,NULL,1934,'English',288,NULL,'A-05-1','paperback','2026-01-15',9.50,'active',NULL,'2026-10-15 18:15:03','2026-10-15 18:15:03'),(11,'1449373321','9781449373320','Designing Data-Intensive Applications',NULL,'The big ideas behind reliable, scalable and maintainable data systems.',2,NULL,2017,'English',616,NULL,'T-04-1','paperback','2026-01-15',44.99,'active',NULL,'2026-10-15 18:15:03','2026-10-15 18:15:03'),(12,'0345539435','9780345539434','Cosmos',NULL,'A personal voyage through the universe and the history of science.',4,NULL,1980,'English',432,NULL,'S-01-1','paperback','2026-01-15',14.99,'active',NULL,'2026-10-15 18:15:03','2026-10-15 18:15:03'),(13,NULL,NULL,'Local History of Springfield','Locally published, no ISBN','A locally published history of the town, held in the reference section.',8,NULL,1987,'English',210,NULL,'H-02-1','hardcover','2026-01-15',NULL,'active',NULL,'2026-10-15 18:15:03','2026-10-15 18:15:03'),(14,NULL,NULL,'Book mv9j75t50',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:04','2026-10-15 12:45:04'),(15,NULL,NULL,'Book mv9j761x2',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:05','2026-10-15 12:45:05'),(16,NULL,NULL,'Book mv9j76395',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:05','2026-10-15 12:45:05'),(17,NULL,NULL,'Book mv9j76c97',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:05','2026-10-15 12:45:05'),(18,NULL,NULL,'Book mv9j76cn8',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:05','2026-10-15 12:45:05'),(19,NULL,NULL,'Book mv9j76d19',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:05','2026-10-15 12:45:05'),(20,NULL,NULL,'Book mv9j76dga',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:05','2026-10-15 12:45:05'),(21,NULL,NULL,'Book mv9j76dtb',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:05','2026-10-15 12:45:05'),(22,NULL,NULL,'Book mv9j76e5c',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:05','2026-10-15 12:45:05'),(23,NULL,NULL,'Book mv9j76m6d',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:05','2026-10-15 12:45:05'),(24,NULL,NULL,'Book mv9j76vdj',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:06','2026-10-15 12:45:06'),(25,NULL,NULL,'Book mv9j76vek',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:06','2026-10-15 12:45:06'),(26,NULL,NULL,'Book mv9j76vel',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:06','2026-10-15 12:45:06'),(27,NULL,NULL,'Book mv9j76vem',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:06','2026-10-15 12:45:06'),(28,NULL,NULL,'Book mv9j76vjn',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:06','2026-10-15 12:45:06'),(29,NULL,NULL,'Book mv9j76vjo',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:06','2026-10-15 12:45:06'),(30,NULL,NULL,'Book mv9j76vjp',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:06','2026-10-15 12:45:06'),(31,NULL,NULL,'Book mv9j76vkq',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:06','2026-10-15 12:45:06'),(32,NULL,NULL,'Book mv9j77cvs',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:06','2026-10-15 12:45:06'),(33,NULL,NULL,'Book mv9j77deu',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:06','2026-10-15 12:45:06'),(34,NULL,NULL,'Book mv9j77dtv',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:06','2026-10-15 12:45:06'),(35,NULL,NULL,'Book mv9j77eex',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:06','2026-10-15 12:45:06'),(36,NULL,NULL,'Book mv9j77esy',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:07','2026-10-15 12:45:07'),(37,NULL,NULL,'Book mv9j77fj10',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:07','2026-10-15 12:45:07'),(38,NULL,NULL,'Book mv9j77g311',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:07','2026-10-15 12:45:07'),(39,NULL,NULL,'Book mv9j77om13',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:07','2026-10-15 12:45:07'),(40,NULL,NULL,'Book mv9j77wn14',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:07','2026-10-15 12:45:07'),(41,NULL,NULL,'Book mv9j785p17',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:07','2026-10-15 12:45:07'),(42,NULL,NULL,'Book mv9j786i18',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:08','2026-10-15 12:45:08'),(43,NULL,NULL,'Book mv9j78eq1a',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:08','2026-10-15 12:45:08'),(44,NULL,NULL,'Book mv9j78fa1b',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:08','2026-10-15 12:45:08'),(45,NULL,NULL,'Book mv9j78np1d',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,30.00,'active',2,'2026-10-15 12:45:08','2026-10-15 12:45:08'),(46,NULL,NULL,'Book mv9j78op1f',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:08','2026-10-15 12:45:08'),(47,NULL,NULL,'Book mv9j78p81g',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:08','2026-10-15 12:45:08'),(48,NULL,NULL,'Book mv9j78xp1j',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:08','2026-10-15 12:45:08'),(49,NULL,NULL,'Book mv9j796h1m',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:09','2026-10-15 12:45:09'),(50,NULL,NULL,'Book mv9j79791n',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:09','2026-10-15 12:45:09'),(51,NULL,NULL,'Book mv9j79ff1o',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:09','2026-10-15 12:45:09'),(52,NULL,NULL,'Book mv9j79pg1t',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:09','2026-10-15 12:45:09'),(53,NULL,NULL,'Book mv9j79yo1x',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:10','2026-10-15 12:45:10'),(54,NULL,NULL,'Book mv9j7a8924',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:10','2026-10-15 12:45:10'),(55,NULL,NULL,'Book mv9j7ast1',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:11','2026-10-15 12:45:11'),(56,NULL,NULL,'Book mv9j7b294',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:11','2026-10-15 12:45:11'),(57,NULL,NULL,'Book mv9j7bbh6',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:12','2026-10-15 12:45:12'),(58,NULL,NULL,'=HYPERLINK(\"http://evil.example\",\"x\"),with,comma',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:12','2026-10-15 12:45:12'),(59,NULL,'9781861972712','Impmv9j7btj9 One',NULL,NULL,9,NULL,2019,'English',NULL,NULL,'I-1','hardcover',NULL,NULL,'active',2,'2026-10-15 12:45:12','2026-10-15 12:45:12'),(60,NULL,NULL,'Impmv9j7btj9 Two, the sequel',NULL,NULL,NULL,NULL,2020,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:12','2026-10-15 12:45:12'),(61,NULL,NULL,'Book mv9j7chmd',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:13','2026-10-15 12:45:13'),(62,NULL,NULL,'Book mv9j7ci4e',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:13','2026-10-15 12:45:13'),(63,NULL,NULL,'Book mv9j7cxvg',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:14','2026-10-15 12:45:14'),(64,NULL,NULL,'Book mv9j7ddqj',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:14','2026-10-15 12:45:14'),(65,NULL,NULL,'Book mv9j7de5k',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:14','2026-10-15 12:45:14'),(66,NULL,NULL,'Book mv9j7deil',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:14','2026-10-15 12:45:14'),(67,NULL,NULL,'Book mv9j7dv9o',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:15','2026-10-15 12:45:15'),(68,NULL,NULL,'Book mv9j7e3lq',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:15','2026-10-15 12:45:15'),(69,NULL,NULL,'Book mv9j7ejjs',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:16','2026-10-15 12:45:16'),(70,NULL,'9780306406157','The Test Book','Vol 1',NULL,1,NULL,2020,'English',NULL,NULL,'Z-01','hardcover',NULL,NULL,'active',2,'2026-10-15 12:45:17','2026-10-15 12:45:17'),(71,NULL,NULL,'NoIsbn mv9j7fdg0',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:17','2026-10-15 12:45:17'),(72,NULL,NULL,'Edited Title',NULL,NULL,NULL,NULL,2001,'French',NULL,NULL,NULL,'ebook',NULL,NULL,'active',2,'2026-10-15 12:45:17','2026-10-15 12:45:17'),(73,NULL,NULL,'Book mv9j7fvr7',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:17','2026-10-15 12:45:17'),(74,NULL,NULL,'Book mv9j7g4n9',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:18','2026-10-15 12:45:18'),(75,NULL,NULL,'Book mv9j7gl5a',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:18','2026-10-15 12:45:18'),(77,NULL,NULL,'Book mv9j7h35i',NULL,NULL,10,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:19','2026-10-15 12:45:19'),(78,NULL,NULL,'Book mv9j7m104',NULL,NULL,NULL,NULL,NULL,'English',NULL,NULL,NULL,'paperback',NULL,NULL,'active',2,'2026-10-15 12:45:25','2026-10-15 12:45:25');
/*!40000 ALTER TABLE `books` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `slug` varchar(140) NOT NULL,
  `description` varchar(500) DEFAULT NULL,
  `parent_id` int unsigned DEFAULT NULL,
  `status` enum('active','archived') NOT NULL DEFAULT 'active',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_categories_slug` (`slug`),
  UNIQUE KEY `uq_categories_name` (`name`),
  KEY `ix_categories_parent` (`parent_id`),
  CONSTRAINT `fk_categories_parent` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'Fiction','fiction',NULL,NULL,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(2,'Classics','classics',NULL,1,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(3,'Science Fiction','science-fiction',NULL,1,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(4,'Mystery','mystery',NULL,1,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(5,'Fantasy','fantasy',NULL,1,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(6,'Non-Fiction','non-fiction',NULL,NULL,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(7,'History','history',NULL,6,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(8,'Science','science',NULL,6,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(9,'Technology','technology',NULL,NULL,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(10,'Programming','programming',NULL,9,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(11,'Databases','databases',NULL,9,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(12,'Impmv9j7btj9 Cat','impmv9j7btj9-cat',NULL,NULL,'active','2026-10-15 12:45:12','2026-10-15 12:45:12'),(13,'Parent mv9j7h21d','parent-mv9j7h21d',NULL,NULL,'archived','2026-10-15 12:45:19','2026-10-15 12:45:19');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `favorites`
--

DROP TABLE IF EXISTS `favorites`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `favorites` (
  `user_id` bigint unsigned NOT NULL,
  `book_id` bigint unsigned NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`,`book_id`),
  KEY `ix_favorites_book` (`book_id`),
  CONSTRAINT `fk_fav_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_fav_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `favorites`
--

LOCK TABLES `favorites` WRITE;
/*!40000 ALTER TABLE `favorites` DISABLE KEYS */;
/*!40000 ALTER TABLE `favorites` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `fines`
--

DROP TABLE IF EXISTS `fines`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `fines` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `loan_id` bigint unsigned DEFAULT NULL,
  `fine_type` enum('overdue','lost','damage','manual') NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `waived_amount` decimal(10,2) NOT NULL DEFAULT '0.00',
  `paid_amount` decimal(10,2) NOT NULL DEFAULT '0.00',
  `status` enum('outstanding','partial','paid','waived') NOT NULL DEFAULT 'outstanding',
  `reason` varchar(255) DEFAULT NULL,
  `waiver_reason` varchar(255) DEFAULT NULL,
  `created_by` bigint unsigned DEFAULT NULL,
  `waived_by` bigint unsigned DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ix_fines_user_status` (`user_id`,`status`),
  KEY `ix_fines_loan` (`loan_id`),
  KEY `ix_fines_created` (`created_at`),
  KEY `fk_fines_creator` (`created_by`),
  KEY `fk_fines_waiver` (`waived_by`),
  CONSTRAINT `fk_fines_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_fines_loan` FOREIGN KEY (`loan_id`) REFERENCES `loans` (`id`),
  CONSTRAINT `fk_fines_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_fines_waiver` FOREIGN KEY (`waived_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `ck_fines_amounts` CHECK (((`amount` >= 0) and (`waived_amount` >= 0) and (`paid_amount` >= 0) and ((`waived_amount` + `paid_amount`) <= `amount`)))
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `fines`
--

LOCK TABLES `fines` WRITE;
/*!40000 ALTER TABLE `fines` DISABLE KEYS */;
INSERT INTO `fines` VALUES (1,16,NULL,'manual',12.00,0.00,12.00,'paid','Test fine',NULL,2,NULL,'2026-10-15 12:45:07','2026-10-15 12:45:07'),(2,19,21,'overdue',2.50,0.00,0.00,'outstanding','Overdue 5 day(s) for \"Book mv9j785p17\" (5 chargeable)',NULL,2,NULL,'2026-10-15 12:45:08','2026-10-15 12:45:08'),(3,19,22,'overdue',20.00,0.00,0.00,'outstanding','Overdue 100 day(s) for \"Book mv9j786i18\" (100 chargeable)',NULL,2,NULL,'2026-10-15 12:45:08','2026-10-15 12:45:08'),(4,20,24,'overdue',0.50,0.00,0.00,'outstanding','Overdue 5 day(s) for \"Book mv9j78fa1b\" (2 chargeable)',NULL,2,NULL,'2026-10-15 12:45:08','2026-10-15 12:45:08'),(5,21,25,'lost',35.00,0.00,0.00,'outstanding','Lost book: \"Book mv9j78np1d\"',NULL,2,NULL,'2026-10-15 12:45:08','2026-10-15 12:45:08'),(6,22,26,'damage',7.25,0.00,0.00,'outstanding','Damaged book: \"Book mv9j78op1f\"',NULL,2,NULL,'2026-10-15 12:45:08','2026-10-15 12:45:08'),(7,23,27,'damage',10.00,0.00,0.00,'outstanding','Damaged book: \"Book mv9j78p81g\"',NULL,2,NULL,'2026-10-15 12:45:08','2026-10-15 12:45:08'),(8,25,30,'overdue',0.50,0.00,0.00,'outstanding','Overdue 1 day(s) for \"Book mv9j79791n\" (1 chargeable)',NULL,2,NULL,'2026-10-15 12:45:09','2026-10-15 12:45:09'),(9,41,NULL,'manual',3.00,0.00,0.00,'outstanding','Late card',NULL,2,NULL,'2026-10-15 12:45:11','2026-10-15 12:45:11'),(10,46,NULL,'manual',4.00,0.00,0.00,'outstanding','Policy test',NULL,2,NULL,'2026-10-15 12:45:13','2026-10-15 12:45:13'),(11,47,NULL,'manual',2.00,0.00,0.00,'outstanding','Audit',NULL,2,NULL,'2026-10-15 12:45:14','2026-10-15 12:45:14'),(12,68,NULL,'manual',5.00,0.00,0.00,'outstanding','Test fine',NULL,2,NULL,'2026-10-15 12:45:21','2026-10-15 12:45:21'),(13,69,NULL,'manual',5.00,0.00,5.00,'paid','Test fine',NULL,2,NULL,'2026-10-15 12:45:21','2026-10-15 12:45:21'),(14,70,NULL,'manual',4.00,0.00,4.00,'paid','Test fine',NULL,2,NULL,'2026-10-15 12:45:22','2026-10-15 12:45:22'),(15,70,NULL,'manual',4.00,0.00,2.00,'partial','Test fine',NULL,2,NULL,'2026-10-15 12:45:22','2026-10-15 12:45:22'),(16,70,NULL,'manual',4.00,0.00,4.00,'paid','Test fine',NULL,2,NULL,'2026-10-15 12:45:22','2026-10-15 12:45:22'),(17,71,NULL,'manual',5.00,0.00,3.00,'partial','Test fine',NULL,2,NULL,'2026-10-15 12:45:22','2026-10-15 12:45:22'),(18,72,NULL,'manual',10.00,8.00,2.00,'paid','Test fine','Goodwill',2,2,'2026-10-15 12:45:23','2026-10-15 12:45:23'),(19,73,NULL,'manual',3.00,3.00,0.00,'waived','Test fine','Full waiver',2,2,'2026-10-15 12:45:23','2026-10-15 12:45:23'),(20,74,NULL,'manual',6.00,0.00,0.00,'outstanding','Test fine',NULL,2,NULL,'2026-10-15 12:45:23','2026-10-15 12:45:23'),(21,75,NULL,'manual',5.00,0.00,0.00,'outstanding','Test fine',NULL,2,NULL,'2026-10-15 12:45:24','2026-10-15 12:45:24'),(22,76,NULL,'manual',2.00,0.00,2.00,'paid','Test fine',NULL,2,NULL,'2026-10-15 12:45:24','2026-10-15 12:45:24');
/*!40000 ALTER TABLE `fines` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `library_settings`
--

DROP TABLE IF EXISTS `library_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `library_settings` (
  `setting_key` varchar(80) NOT NULL,
  `value` varchar(1000) NOT NULL,
  `value_type` enum('string','number','boolean','text') NOT NULL DEFAULT 'string',
  `category` varchar(40) NOT NULL DEFAULT 'general',
  `description` varchar(255) DEFAULT NULL,
  `updated_by` bigint unsigned DEFAULT NULL,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_key`),
  KEY `fk_settings_user` (`updated_by`),
  CONSTRAINT `fk_settings_user` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `library_settings`
--

LOCK TABLES `library_settings` WRITE;
/*!40000 ALTER TABLE `library_settings` DISABLE KEYS */;
INSERT INTO `library_settings` VALUES ('block_borrowing_if_overdue','true','boolean','circulation','Members with an overdue loan cannot borrow or renew',NULL,'2026-10-15 18:15:03'),('currency_symbol','$','string','general','Currency symbol shown for money',NULL,'2026-10-15 18:15:03'),('damage_default_charge','10.00','number','fines','Default damage charge',NULL,'2026-10-15 18:15:03'),('default_member_type_id','3','number','membership','Membership type given to self-registered members',NULL,'2026-10-15 18:15:03'),('due_soon_days','3','number','notifications','Send a reminder this many days before the due date',NULL,'2026-10-15 18:15:03'),('library_about','A community library lending books, offering study spaces and reading programmes for everyone.','text','general','About text',NULL,'2026-10-15 18:15:03'),('library_address','1 Library Square, Springfield','string','general','Street address',NULL,'2026-10-15 18:15:03'),('library_email','info@library.example','string','general','Contact email',NULL,'2026-10-15 18:15:03'),('library_hours','Mon-Fri 09:00-20:00; Sat 10:00-16:00; Sun closed','text','general','Opening hours',NULL,'2026-10-15 18:15:03'),('library_name','City Public Library','string','general','Name shown across the application',NULL,'2026-10-15 18:15:03'),('library_phone','+1 555 0100','string','general','Contact phone',NULL,'2026-10-15 18:15:03'),('lost_book_default_charge','25.00','number','fines','Lost-book charge when the book has no acquisition cost',NULL,'2026-10-15 18:15:03'),('lost_book_processing_fee','5.00','number','fines','Fee added on top of the replacement cost of a lost book',NULL,'2026-10-15 18:15:03'),('max_outstanding_balance','10','number','fines','Borrowing is blocked once unpaid fines reach this amount',1,'2026-10-15 12:45:13'),('registration_requires_approval','false','boolean','membership','New self-registered members stay pending until staff activate them',NULL,'2026-10-15 18:15:03'),('reservation_hold_days','3','number','reservations','Days a returned copy is held for the next member in the queue',NULL,'2026-10-15 18:15:03'),('review_moderation','false','boolean','reviews','New reviews need staff approval before they are shown',1,'2026-10-15 12:45:16');
/*!40000 ALTER TABLE `library_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `loan_renewals`
--

DROP TABLE IF EXISTS `loan_renewals`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `loan_renewals` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `loan_id` bigint unsigned NOT NULL,
  `renewed_by` bigint unsigned DEFAULT NULL,
  `old_due_date` date NOT NULL,
  `new_due_date` date NOT NULL,
  `renewed_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ix_renewals_loan` (`loan_id`),
  KEY `fk_renewals_user` (`renewed_by`),
  CONSTRAINT `fk_renewals_loan` FOREIGN KEY (`loan_id`) REFERENCES `loans` (`id`),
  CONSTRAINT `fk_renewals_user` FOREIGN KEY (`renewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `loan_renewals`
--

LOCK TABLES `loan_renewals` WRITE;
/*!40000 ALTER TABLE `loan_renewals` DISABLE KEYS */;
INSERT INTO `loan_renewals` VALUES (1,28,24,'2026-10-29','2026-11-12','2026-10-15 12:45:09'),(2,28,2,'2026-11-12','2026-11-26','2026-10-15 12:45:09');
/*!40000 ALTER TABLE `loan_renewals` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `loans`
--

DROP TABLE IF EXISTS `loans`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `loans` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `book_id` bigint unsigned NOT NULL,
  `copy_id` bigint unsigned NOT NULL,
  `issued_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `due_date` date NOT NULL,
  `returned_at` datetime DEFAULT NULL,
  `renewal_count` smallint unsigned NOT NULL DEFAULT '0',
  `status` enum('active','returned','lost') NOT NULL DEFAULT 'active',
  `return_condition` enum('good','damaged','lost') DEFAULT NULL,
  `issued_by` bigint unsigned DEFAULT NULL,
  `returned_processed_by` bigint unsigned DEFAULT NULL,
  `reservation_id` bigint unsigned DEFAULT NULL,
  `notes` varchar(255) DEFAULT NULL,
  `open_copy_id` bigint unsigned GENERATED ALWAYS AS (if((`status` = _utf8mb4'active'),`copy_id`,NULL)) STORED,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_loans_one_open_per_copy` (`open_copy_id`),
  KEY `ix_loans_user_status` (`user_id`,`status`),
  KEY `ix_loans_book` (`book_id`),
  KEY `ix_loans_copy` (`copy_id`),
  KEY `ix_loans_due` (`status`,`due_date`),
  KEY `ix_loans_issued` (`issued_at`),
  KEY `fk_loans_issuer` (`issued_by`),
  KEY `fk_loans_returner` (`returned_processed_by`),
  CONSTRAINT `fk_loans_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`),
  CONSTRAINT `fk_loans_copy` FOREIGN KEY (`copy_id`) REFERENCES `book_copies` (`id`),
  CONSTRAINT `fk_loans_issuer` FOREIGN KEY (`issued_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_loans_returner` FOREIGN KEY (`returned_processed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_loans_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=47 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `loans`
--

LOCK TABLES `loans` WRITE;
/*!40000 ALTER TABLE `loans` DISABLE KEYS */;
INSERT INTO `loans` (`id`, `user_id`, `book_id`, `copy_id`, `issued_at`, `due_date`, `returned_at`, `renewal_count`, `status`, `return_condition`, `issued_by`, `returned_processed_by`, `reservation_id`, `notes`) VALUES (1,4,14,34,'2026-10-15 12:45:04','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(2,5,15,35,'2026-10-15 12:45:05','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(3,5,16,36,'2026-10-15 12:45:05','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(4,6,16,37,'2026-10-15 12:45:05','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(5,7,17,38,'2026-10-15 12:45:05','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(6,7,18,39,'2026-10-15 12:45:05','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(7,7,19,40,'2026-10-15 12:45:05','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(8,7,20,41,'2026-10-15 12:45:05','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(9,7,21,42,'2026-10-15 12:45:05','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(10,9,23,44,'2026-10-15 12:45:06','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(11,12,24,45,'2026-10-15 12:45:06','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(12,12,27,48,'2026-10-15 12:45:06','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(13,12,25,46,'2026-10-15 12:45:06','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(14,12,26,47,'2026-10-15 12:45:06','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(15,12,28,50,'2026-10-15 12:45:06','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(16,14,34,55,'2026-10-15 12:45:06','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(17,15,35,56,'2026-10-15 12:45:07','2026-10-13',NULL,0,'active',NULL,2,NULL,NULL,NULL),(18,16,38,59,'2026-10-15 12:45:07','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(19,18,40,61,'2026-10-15 12:45:07','2026-10-29','2026-10-15 12:45:07',0,'returned','good',2,2,NULL,NULL),(20,18,40,61,'2026-10-15 12:45:07','2026-10-29','2026-10-15 12:45:07',0,'returned','good',2,2,NULL,NULL),(21,19,41,62,'2026-10-15 12:45:07','2026-10-10','2026-10-15 12:45:08',0,'returned','good',2,2,NULL,NULL),(22,19,42,63,'2026-10-15 12:45:08','2026-07-07','2026-10-15 12:45:08',0,'returned','good',2,2,NULL,NULL),(23,20,43,64,'2026-10-15 12:45:08','2026-10-12','2026-10-15 12:45:08',0,'returned','good',2,2,NULL,NULL),(24,20,44,65,'2026-10-15 12:45:08','2026-10-10','2026-10-15 12:45:08',0,'returned','good',2,2,NULL,NULL),(25,21,45,66,'2026-10-15 12:45:08','2026-10-29','2026-10-15 12:45:08',0,'lost','lost',2,2,NULL,NULL),(26,22,46,67,'2026-10-15 12:45:08','2026-10-29','2026-10-15 12:45:08',0,'returned','damaged',2,2,NULL,NULL),(27,23,47,68,'2026-10-15 12:45:08','2026-10-29','2026-10-15 12:45:08',0,'returned','damaged',2,2,NULL,NULL),(28,24,48,69,'2026-10-15 12:45:08','2026-11-26',NULL,2,'active',NULL,2,NULL,NULL,NULL),(29,25,49,70,'2026-10-15 12:45:09','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(30,25,50,71,'2026-10-15 12:45:09','2026-10-14','2026-10-15 12:45:09',0,'returned','good',2,2,NULL,NULL),(31,27,51,72,'2026-10-15 12:45:09','2026-10-29','2026-10-15 12:45:09',0,'returned','good',2,2,NULL,NULL),(32,29,51,72,'2026-10-15 12:45:09','2026-10-29',NULL,0,'active',NULL,2,NULL,3,NULL),(33,31,52,73,'2026-10-15 12:45:10','2026-10-29','2026-10-15 12:45:10',0,'returned','good',2,2,NULL,NULL),(34,34,53,74,'2026-10-15 12:45:10','2026-10-29','2026-10-15 12:45:10',0,'returned','good',2,2,NULL,NULL),(35,39,54,75,'2026-10-15 12:45:10','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(36,40,55,76,'2026-10-15 12:45:11','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(37,41,56,78,'2026-10-15 12:45:11','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(38,43,57,79,'2026-10-15 12:45:12','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(39,46,61,84,'2026-10-15 12:45:13','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(40,48,64,87,'2026-10-15 12:45:14','2026-10-22',NULL,0,'active',NULL,2,NULL,NULL,NULL),(41,48,65,88,'2026-10-15 12:45:14','2026-10-22',NULL,0,'active',NULL,2,NULL,NULL,NULL),(42,50,67,90,'2026-10-15 12:45:15','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(43,52,69,92,'2026-10-15 12:45:16','2026-10-29','2026-10-15 12:45:16',0,'returned','good',2,2,NULL,NULL),(44,55,73,98,'2026-10-15 12:45:18','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL),(45,56,75,103,'2026-10-15 12:45:18','2026-10-29','2026-10-15 12:45:18',0,'returned','good',2,2,NULL,NULL),(46,79,78,106,'2026-10-15 12:45:25','2026-10-29',NULL,0,'active',NULL,2,NULL,NULL,NULL);
/*!40000 ALTER TABLE `loans` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `member_profiles`
--

DROP TABLE IF EXISTS `member_profiles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `member_profiles` (
  `user_id` bigint unsigned NOT NULL,
  `member_code` varchar(20) NOT NULL,
  `date_of_birth` date DEFAULT NULL,
  `gender` enum('female','male','other','undisclosed') DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  `city` varchar(80) DEFAULT NULL,
  `state` varchar(80) DEFAULT NULL,
  `postal_code` varchar(20) DEFAULT NULL,
  `country` varchar(80) DEFAULT NULL,
  `registration_date` date NOT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uq_member_code` (`member_code`),
  CONSTRAINT `fk_member_profiles_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `member_profiles`
--

LOCK TABLES `member_profiles` WRITE;
/*!40000 ALTER TABLE `member_profiles` DISABLE KEYS */;
INSERT INTO `member_profiles` VALUES (3,'LM2026000003',NULL,NULL,NULL,'Springfield',NULL,NULL,'USA','2026-10-15'),(4,'LM2026000004',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(5,'LM2026000005',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(6,'LM2026000006',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(7,'LM2026000007',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(8,'LM2026000008',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(9,'LM2026000009',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(10,'LM2026000010',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(11,'LM2026000011',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(12,'LM2026000012',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(13,'LM2026000013',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(14,'LM2026000014',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(15,'LM2026000015',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(16,'LM2026000016',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(17,'LM2026000017',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(18,'LM2026000018',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(19,'LM2026000019',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(20,'LM2026000020',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(21,'LM2026000021',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(22,'LM2026000022',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(23,'LM2026000023',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(24,'LM2026000024',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(25,'LM2026000025',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(26,'LM2026000026',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(27,'LM2026000027',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(28,'LM2026000028',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(29,'LM2026000029',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(30,'LM2026000030',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(31,'LM2026000031',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(32,'LM2026000032',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(33,'LM2026000033',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(34,'LM2026000034',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(35,'LM2026000035',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(36,'LM2026000036',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(37,'LM2026000037',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(38,'LM2026000038',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(39,'LM2026000039',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(40,'LM2026000040',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(41,'LM2026000041',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(42,'LM2026000042',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(43,'LM2026000043',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(44,'LM2026000044',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(45,'LM2026000045',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(46,'LM2026000046',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(47,'LM2026000047',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(48,'LM2026000048',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(49,'LM2026000049',NULL,NULL,'1 St','Town',NULL,'1','US','2026-10-15'),(50,'LM2026000050',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(51,'LM2026000051',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(52,'LM2026000052',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(53,'LM2026000053',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(54,'LM2026000054',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(55,'LM2026000055',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(56,'LM2026000056',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(57,'LM2026000057',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(58,'LM2026000058',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(59,'LM2026000059',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(60,'LM2026000060',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(61,'LM2026000061',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(62,'LM2026000062',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(63,'LM2026000063',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(64,'LM2026000064',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(65,'LM2026000065',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(66,'LM2026000066',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(67,'LM2026000067',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(68,'LM2026000068',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(69,'LM2026000069',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(70,'LM2026000070',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(71,'LM2026000071',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(72,'LM2026000072',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(73,'LM2026000073',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(74,'LM2026000074',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(75,'LM2026000075',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(76,'LM2026000076',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(77,'LM2026000077',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(78,'LM2026000078',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(79,'LM2026000079',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(80,'LM2026000080',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(82,'LM2026000082',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(83,'LM2026000083',NULL,'female','12 Main St','Shelbyville',NULL,'12345','USA','2026-10-15'),(84,'LM2026000084',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(85,'LM2026000085',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(86,'LM2026000086',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(87,'LM2026000087',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15'),(88,'LM2026000088',NULL,NULL,'12 Main St','Springfield',NULL,'12345','USA','2026-10-15');
/*!40000 ALTER TABLE `member_profiles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `member_types`
--

DROP TABLE IF EXISTS `member_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `member_types` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(60) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `max_loans` smallint unsigned NOT NULL DEFAULT '5',
  `loan_days` smallint unsigned NOT NULL DEFAULT '14',
  `max_renewals` smallint unsigned NOT NULL DEFAULT '2',
  `renewal_days` smallint unsigned NOT NULL DEFAULT '14',
  `max_reservations` smallint unsigned NOT NULL DEFAULT '5',
  `fine_per_day` decimal(8,2) NOT NULL DEFAULT '0.50',
  `grace_days` smallint unsigned NOT NULL DEFAULT '0',
  `max_fine_per_loan` decimal(10,2) DEFAULT NULL,
  `membership_days` smallint unsigned NOT NULL DEFAULT '365',
  `membership_fee` decimal(10,2) NOT NULL DEFAULT '0.00',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_member_types_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `member_types`
--

LOCK TABLES `member_types` WRITE;
/*!40000 ALTER TABLE `member_types` DISABLE KEYS */;
INSERT INTO `member_types` VALUES (1,'Student','Students with a valid ID',5,14,2,14,5,0.25,1,10.00,365,0.00,1,'2026-10-15 18:15:03','2026-10-15 18:15:03'),(2,'Faculty','Teaching and research staff',10,30,3,30,8,0.25,3,15.00,730,0.00,1,'2026-10-15 18:15:03','2026-10-15 18:15:03'),(3,'General','General public membership',5,14,2,14,5,0.50,0,20.00,365,10.00,1,'2026-10-15 18:15:03','2026-10-15 18:15:03'),(4,'Premium','Extended limits and loan periods',15,28,4,28,10,0.50,2,25.00,365,40.00,1,'2026-10-15 18:15:03','2026-10-15 18:15:03'),(5,'Gold mv9j7ddbh',NULL,2,7,1,7,2,1.00,0,5.00,30,0.00,1,'2026-10-15 12:45:14','2026-10-15 12:45:14');
/*!40000 ALTER TABLE `member_types` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `memberships`
--

DROP TABLE IF EXISTS `memberships`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `memberships` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `member_type_id` int unsigned NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `status` enum('active','expired','suspended','cancelled') NOT NULL DEFAULT 'active',
  `created_by` bigint unsigned DEFAULT NULL,
  `notes` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ix_memberships_user` (`user_id`,`status`,`end_date`),
  KEY `ix_memberships_type` (`member_type_id`),
  KEY `ix_memberships_end` (`status`,`end_date`),
  KEY `fk_memberships_creator` (`created_by`),
  CONSTRAINT `fk_memberships_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_memberships_type` FOREIGN KEY (`member_type_id`) REFERENCES `member_types` (`id`),
  CONSTRAINT `fk_memberships_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=88 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `memberships`
--

LOCK TABLES `memberships` WRITE;
/*!40000 ALTER TABLE `memberships` DISABLE KEYS */;
INSERT INTO `memberships` VALUES (1,3,3,'2026-10-15','2027-10-15','active',NULL,NULL,'2026-10-15 18:15:04'),(2,4,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:04'),(3,5,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:05'),(4,6,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:05'),(5,7,1,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:05'),(6,8,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:05'),(7,9,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:06'),(8,10,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:06'),(9,11,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:06'),(10,12,1,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:06'),(11,13,3,'2026-10-15','2027-10-15','suspended',NULL,'Self registration','2026-10-15 12:45:06'),(12,14,3,'2026-10-15','2026-10-13','expired',NULL,'Self registration','2026-10-15 12:45:06'),(13,14,3,'2026-10-15','2027-10-15','active',1,'Renewal','2026-10-15 12:45:06'),(14,15,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:06'),(15,16,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:07'),(16,17,3,'2026-10-15','2026-10-14','expired',NULL,'Self registration','2026-10-15 12:45:07'),(17,18,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:07'),(18,19,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:07'),(19,20,2,'2026-10-15','2028-10-14','active',NULL,'Self registration','2026-10-15 12:45:08'),(20,21,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:08'),(21,22,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:08'),(22,23,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:08'),(23,24,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:08'),(24,25,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:09'),(25,26,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:09'),(26,27,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:09'),(27,28,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:09'),(28,29,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:09'),(29,30,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:09'),(30,31,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:10'),(31,33,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:10'),(32,32,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:10'),(33,34,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:10'),(34,35,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:10'),(35,36,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:10'),(36,37,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:10'),(37,38,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:10'),(38,39,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:10'),(39,40,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:11'),(40,41,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:11'),(41,42,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:11'),(42,43,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:12'),(43,44,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:12'),(44,45,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:13'),(45,46,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:13'),(46,47,3,'2026-10-15','2027-10-15','suspended',NULL,'Self registration','2026-10-15 12:45:14'),(47,48,5,'2026-10-15','2026-11-14','active',NULL,'Self registration','2026-10-15 12:45:14'),(48,49,1,'2026-10-15','2027-10-15','expired',2,'Registered by staff','2026-10-15 12:45:15'),(49,49,4,'2026-10-15','2027-10-15','active',2,'Type change','2026-10-15 12:45:15'),(50,50,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:15'),(51,51,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:15'),(52,52,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:16'),(53,53,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:17'),(54,54,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:17'),(55,55,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:18'),(56,56,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:18'),(57,57,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:20'),(58,58,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:20'),(59,59,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:20'),(60,60,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:20'),(61,61,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:20'),(62,62,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:20'),(63,63,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:20'),(64,64,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:20'),(65,65,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:20'),(66,66,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:20'),(67,67,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:20'),(68,68,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:21'),(69,69,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:21'),(70,70,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:22'),(71,71,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:22'),(72,72,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:23'),(73,73,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:23'),(74,74,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:23'),(75,75,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:24'),(76,76,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:24'),(77,77,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:24'),(78,78,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:25'),(79,79,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:25'),(80,80,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:25'),(81,82,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:26'),(82,83,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:27'),(83,84,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:27'),(84,85,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:27'),(85,86,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:27'),(86,87,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:27'),(87,88,3,'2026-10-15','2027-10-15','active',NULL,'Self registration','2026-10-15 12:45:27');
/*!40000 ALTER TABLE `memberships` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `type` varchar(40) NOT NULL,
  `title` varchar(150) NOT NULL,
  `message` varchar(500) NOT NULL,
  `link` varchar(255) DEFAULT NULL,
  `dedupe_key` varchar(120) DEFAULT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT '0',
  `read_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_notifications_dedupe` (`dedupe_key`),
  KEY `ix_notifications_user` (`user_id`,`is_read`,`created_at`),
  CONSTRAINT `fk_notifications_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=201 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (1,4,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:04'),(2,4,'loan_issued','Book issued','\"Book mv9j75t50\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:04'),(3,5,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:05'),(4,6,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:05'),(5,5,'loan_issued','Book issued','\"Book mv9j761x2\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:05'),(6,5,'loan_issued','Book issued','\"Book mv9j76395\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:05'),(7,6,'loan_issued','Book issued','\"Book mv9j76395\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:05'),(8,7,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:05'),(9,7,'loan_issued','Book issued','\"Book mv9j76c97\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:05'),(10,7,'loan_issued','Book issued','\"Book mv9j76cn8\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:05'),(11,7,'loan_issued','Book issued','\"Book mv9j76d19\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:05'),(12,7,'loan_issued','Book issued','\"Book mv9j76dga\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:05'),(13,7,'loan_issued','Book issued','\"Book mv9j76dtb\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:05'),(14,8,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:05'),(15,9,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:06'),(16,10,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:06'),(17,11,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:06'),(18,9,'loan_issued','Book issued','\"Book mv9j76m6d\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:06'),(19,12,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:06'),(20,12,'loan_issued','Book issued','\"Book mv9j76vdj\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:06'),(21,12,'loan_issued','Book issued','\"Book mv9j76vem\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:06'),(22,12,'loan_issued','Book issued','\"Book mv9j76vek\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:06'),(23,12,'loan_issued','Book issued','\"Book mv9j76vel\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:06'),(24,12,'loan_issued','Book issued','\"Book mv9j76vjn\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:06'),(25,13,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:06'),(26,13,'account_status','Account status changed','Your account is now suspended: x.','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:06'),(27,14,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:06'),(28,14,'membership','Membership updated','Your membership is valid until 2027-10-15.','/member/membership',NULL,0,NULL,'2026-10-15 12:45:06'),(29,14,'loan_issued','Book issued','\"Book mv9j77dtv\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:06'),(30,15,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:06'),(31,15,'loan_issued','Book issued','\"Book mv9j77eex\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:07'),(32,16,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:07'),(33,16,'fine_created','A fine was added to your account','Test fine (amount 12.00).','/member/fines',NULL,0,NULL,'2026-10-15 12:45:07'),(34,16,'payment','Payment received','We received 12.00 (receipt RCPT-20261015-000001). Remaining balance: 0.00.','/member/fines',NULL,0,NULL,'2026-10-15 12:45:07'),(35,16,'loan_issued','Book issued','\"Book mv9j77g311\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:07'),(36,17,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:07'),(37,15,'overdue','Book overdue','\"Book mv9j77eex\" is 2 day(s) overdue. Fines may apply.','/member/loans','overdue:17:2026-10-15',0,NULL,'2026-10-15 12:45:07'),(38,17,'membership_expired','Membership expired','Your membership expired on 2026-10-14. Visit the library to renew.','/member/membership','mem-expired:16',0,NULL,'2026-10-15 12:45:07'),(40,18,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:07'),(41,18,'loan_issued','Book issued','\"Book mv9j77wn14\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:07'),(42,18,'loan_returned','Book returned','\"Book mv9j77wn14\" was returned.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:07'),(43,18,'loan_issued','Book issued','\"Book mv9j77wn14\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:07'),(44,18,'loan_returned','Book returned','\"Book mv9j77wn14\" was returned.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:07'),(45,19,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:07'),(46,19,'loan_issued','Book issued','\"Book mv9j785p17\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:07'),(47,19,'fine_created','A fine was added to your account','Overdue 5 day(s) for \"Book mv9j785p17\" (5 chargeable) (amount 2.50).','/member/fines',NULL,0,NULL,'2026-10-15 12:45:08'),(48,19,'loan_returned','Book returned','\"Book mv9j785p17\" was returned. Fines were added to your account.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:08'),(49,19,'loan_issued','Book issued','\"Book mv9j786i18\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:08'),(50,19,'fine_created','A fine was added to your account','Overdue 100 day(s) for \"Book mv9j786i18\" (100 chargeable) (amount 20.00).','/member/fines',NULL,0,NULL,'2026-10-15 12:45:08'),(51,19,'loan_returned','Book returned','\"Book mv9j786i18\" was returned. Fines were added to your account.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:08'),(52,20,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:08'),(53,20,'loan_issued','Book issued','\"Book mv9j78eq1a\" is due on 2026-11-14.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:08'),(54,20,'loan_returned','Book returned','\"Book mv9j78eq1a\" was returned.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:08'),(55,20,'loan_issued','Book issued','\"Book mv9j78fa1b\" is due on 2026-11-14.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:08'),(56,20,'fine_created','A fine was added to your account','Overdue 5 day(s) for \"Book mv9j78fa1b\" (2 chargeable) (amount 0.50).','/member/fines',NULL,0,NULL,'2026-10-15 12:45:08'),(57,20,'loan_returned','Book returned','\"Book mv9j78fa1b\" was returned. Fines were added to your account.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:08'),(58,21,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:08'),(59,21,'loan_issued','Book issued','\"Book mv9j78np1d\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:08'),(60,21,'fine_created','A fine was added to your account','Lost book: \"Book mv9j78np1d\" (amount 35.00).','/member/fines',NULL,0,NULL,'2026-10-15 12:45:08'),(61,21,'loan_returned','Book returned','\"Book mv9j78np1d\" was recorded as lost. Fines were added to your account.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:08'),(62,22,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:08'),(63,22,'loan_issued','Book issued','\"Book mv9j78op1f\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:08'),(64,22,'fine_created','A fine was added to your account','Damaged book: \"Book mv9j78op1f\" (amount 7.25).','/member/fines',NULL,0,NULL,'2026-10-15 12:45:08'),(65,22,'loan_returned','Book returned','\"Book mv9j78op1f\" was returned. Fines were added to your account.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:08'),(66,23,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:08'),(67,23,'loan_issued','Book issued','\"Book mv9j78p81g\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:08'),(68,23,'fine_created','A fine was added to your account','Damaged book: \"Book mv9j78p81g\" (amount 10.00).','/member/fines',NULL,0,NULL,'2026-10-15 12:45:08'),(69,23,'loan_returned','Book returned','\"Book mv9j78p81g\" was returned. Fines were added to your account.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:08'),(70,24,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:08'),(71,24,'loan_issued','Book issued','\"Book mv9j78xp1j\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:08'),(72,24,'loan_renewed','Loan renewed','New due date: 2026-11-12.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:09'),(73,24,'loan_renewed','Loan renewed','New due date: 2026-11-26.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:09'),(74,25,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:09'),(75,26,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:09'),(76,25,'loan_issued','Book issued','\"Book mv9j796h1m\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:09'),(77,25,'loan_issued','Book issued','\"Book mv9j79791n\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:09'),(78,25,'fine_created','A fine was added to your account','Overdue 1 day(s) for \"Book mv9j79791n\" (1 chargeable) (amount 0.50).','/member/fines',NULL,0,NULL,'2026-10-15 12:45:09'),(79,25,'loan_returned','Book returned','\"Book mv9j79791n\" was returned. Fines were added to your account.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:09'),(80,27,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:09'),(81,28,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:09'),(82,29,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:09'),(83,30,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:09'),(84,27,'loan_issued','Book issued','\"Book mv9j79ff1o\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:09'),(85,28,'reservation_ready','Your reserved book is ready','\"Book mv9j79ff1o\" is being held for you for 3 day(s). Please collect it at the desk.','/member/reservations',NULL,0,NULL,'2026-10-15 12:45:09'),(86,27,'loan_returned','Book returned','\"Book mv9j79ff1o\" was returned.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:09'),(87,29,'reservation_ready','Your reserved book is ready','\"Book mv9j79ff1o\" is being held for you for 3 day(s). Please collect it at the desk.','/member/reservations',NULL,0,NULL,'2026-10-15 12:45:09'),(88,29,'loan_issued','Book issued','\"Book mv9j79ff1o\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:09'),(89,31,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:10'),(90,33,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:10'),(91,32,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:10'),(92,31,'loan_issued','Book issued','\"Book mv9j79pg1t\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:10'),(93,33,'reservation_ready','Your reserved book is ready','\"Book mv9j79pg1t\" is being held for you for 3 day(s). Please collect it at the desk.','/member/reservations',NULL,0,NULL,'2026-10-15 12:45:10'),(94,31,'loan_returned','Book returned','\"Book mv9j79pg1t\" was returned.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:10'),(95,32,'reservation_ready','Your reserved book is ready','\"Book mv9j79pg1t\" is being held for you for 3 day(s). Please collect it at the desk.','/member/reservations',NULL,0,NULL,'2026-10-15 12:45:10'),(96,33,'reservation_expired','Reservation expired','Your hold on \"Book mv9j79pg1t\" expired because it was not collected in time.','/member/reservations',NULL,0,NULL,'2026-10-15 12:45:10'),(98,32,'reservation_expired','Reservation expired','Your hold on \"Book mv9j79pg1t\" expired because it was not collected in time.','/member/reservations',NULL,0,NULL,'2026-10-15 12:45:10'),(100,34,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:10'),(101,35,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:10'),(102,36,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:10'),(103,37,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:10'),(104,34,'loan_issued','Book issued','\"Book mv9j79yo1x\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:10'),(105,35,'reservation_ready','Your reserved book is ready','\"Book mv9j79yo1x\" is being held for you for 3 day(s). Please collect it at the desk.','/member/reservations',NULL,0,NULL,'2026-10-15 12:45:10'),(106,34,'loan_returned','Book returned','\"Book mv9j79yo1x\" was returned.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:10'),(107,38,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:10'),(108,39,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:10'),(109,39,'loan_issued','Book issued','\"Book mv9j7a8924\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:10'),(110,40,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:11'),(111,40,'loan_issued','Book issued','\"Book mv9j7ast1\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:11'),(112,41,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:11'),(113,42,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:11'),(114,41,'loan_issued','Book issued','\"Book mv9j7b294\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:11'),(115,41,'fine_created','A fine was added to your account','Late card (amount 3.00).','/member/fines',NULL,0,NULL,'2026-10-15 12:45:11'),(116,43,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:12'),(117,43,'loan_issued','Book issued','\"Book mv9j7bbh6\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:12'),(118,44,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:12'),(119,45,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:13'),(120,46,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:13'),(121,46,'fine_created','A fine was added to your account','Policy test (amount 4.00).','/member/fines',NULL,0,NULL,'2026-10-15 12:45:13'),(122,46,'loan_issued','Book issued','\"Book mv9j7chmd\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:13'),(123,47,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:14'),(124,47,'fine_created','A fine was added to your account','Audit (amount 2.00).','/member/fines',NULL,0,NULL,'2026-10-15 12:45:14'),(125,47,'account_status','Account status changed','Your account is now suspended: audit.','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:14'),(126,48,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:14'),(127,48,'loan_issued','Book issued','\"Book mv9j7ddqj\" is due on 2026-10-22.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:14'),(128,48,'loan_issued','Book issued','\"Book mv9j7de5k\" is due on 2026-10-22.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:14'),(129,49,'welcome','Welcome to the library','Your membership has been created by library staff.','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:15'),(130,49,'membership','Membership updated','Your membership is valid until 2027-10-15.','/member/membership',NULL,0,NULL,'2026-10-15 12:45:15'),(131,50,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,1,'2026-10-15 12:45:15','2026-10-15 12:45:15'),(132,50,'loan_issued','Book issued','\"Book mv9j7dv9o\" is due on 2026-10-29.','/member/loans',NULL,1,'2026-10-15 12:45:15','2026-10-15 12:45:15'),(133,51,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:15'),(134,52,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:16'),(135,52,'loan_issued','Book issued','\"Book mv9j7ejjs\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:16'),(136,52,'loan_returned','Book returned','\"Book mv9j7ejjs\" was returned.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:16'),(137,53,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:17'),(138,54,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:17'),(139,55,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:18'),(140,55,'loan_issued','Book issued','\"Book mv9j7fvr7\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:18'),(141,56,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:18'),(142,56,'loan_issued','Book issued','\"Book mv9j7gl5a\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:18'),(143,56,'loan_returned','Book returned','\"Book mv9j7gl5a\" was returned.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:18'),(144,57,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:20'),(145,58,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:20'),(146,59,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:20'),(147,60,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:20'),(148,61,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:20'),(149,62,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:20'),(150,63,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:20'),(151,64,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:20'),(152,65,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:20'),(153,65,'account_status','Account status changed','Your account is now suspended: test.','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:20'),(154,65,'account_status','Account status changed','Your account is active.','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:20'),(155,66,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:20'),(156,67,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:20'),(157,68,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:21'),(158,68,'fine_created','A fine was added to your account','Test fine (amount 5.00).','/member/fines',NULL,0,NULL,'2026-10-15 12:45:21'),(159,69,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:21'),(160,69,'fine_created','A fine was added to your account','Test fine (amount 5.00).','/member/fines',NULL,0,NULL,'2026-10-15 12:45:21'),(161,69,'payment','Payment received','We received 3.00 (receipt RCPT-20261015-000002). Remaining balance: 2.00.','/member/fines',NULL,0,NULL,'2026-10-15 12:45:21'),(162,69,'payment','Payment received','We received 2.00 (receipt RCPT-20261015-000003). Remaining balance: 0.00.','/member/fines',NULL,0,NULL,'2026-10-15 12:45:21'),(163,70,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:22'),(164,70,'fine_created','A fine was added to your account','Test fine (amount 4.00).','/member/fines',NULL,0,NULL,'2026-10-15 12:45:22'),(165,70,'fine_created','A fine was added to your account','Test fine (amount 4.00).','/member/fines',NULL,0,NULL,'2026-10-15 12:45:22'),(166,70,'fine_created','A fine was added to your account','Test fine (amount 4.00).','/member/fines',NULL,0,NULL,'2026-10-15 12:45:22'),(167,70,'payment','Payment received','We received 6.00 (receipt RCPT-20261015-000004). Remaining balance: 6.00.','/member/fines',NULL,0,NULL,'2026-10-15 12:45:22'),(168,70,'payment','Payment received','We received 4.00 (receipt RCPT-20261015-000005). Remaining balance: 2.00.','/member/fines',NULL,0,NULL,'2026-10-15 12:45:22'),(169,71,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:22'),(170,71,'fine_created','A fine was added to your account','Test fine (amount 5.00).','/member/fines',NULL,0,NULL,'2026-10-15 12:45:22'),(171,71,'payment','Payment received','We received 3.00 (receipt RCPT-20261015-000006). Remaining balance: 2.00.','/member/fines',NULL,0,NULL,'2026-10-15 12:45:22'),(172,72,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:23'),(173,72,'fine_created','A fine was added to your account','Test fine (amount 10.00).','/member/fines',NULL,0,NULL,'2026-10-15 12:45:23'),(174,72,'fine_waived','A fine was waived','4.00 was waived: Hardship','/member/fines',NULL,0,NULL,'2026-10-15 12:45:23'),(175,72,'payment','Payment received','We received 2.00 (receipt RCPT-20261015-000007). Remaining balance: 4.00.','/member/fines',NULL,0,NULL,'2026-10-15 12:45:23'),(176,72,'fine_waived','A fine was waived','4.00 was waived: Goodwill','/member/fines',NULL,0,NULL,'2026-10-15 12:45:23'),(177,73,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:23'),(178,73,'fine_created','A fine was added to your account','Test fine (amount 3.00).','/member/fines',NULL,0,NULL,'2026-10-15 12:45:23'),(179,73,'fine_waived','A fine was waived','3.00 was waived: Full waiver','/member/fines',NULL,0,NULL,'2026-10-15 12:45:23'),(180,74,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:23'),(181,74,'fine_created','A fine was added to your account','Test fine (amount 6.00).','/member/fines',NULL,0,NULL,'2026-10-15 12:45:23'),(182,74,'payment','Payment received','We received 6.00 (receipt RCPT-20261015-000008). Remaining balance: 0.00.','/member/fines',NULL,0,NULL,'2026-10-15 12:45:23'),(183,74,'payment','Payment reversed','Payment RCPT-20261015-000008 was reversed: Paid in error','/member/fines',NULL,0,NULL,'2026-10-15 12:45:23'),(184,75,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:24'),(185,75,'fine_created','A fine was added to your account','Test fine (amount 5.00).','/member/fines',NULL,0,NULL,'2026-10-15 12:45:24'),(186,76,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:24'),(187,77,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:24'),(188,76,'fine_created','A fine was added to your account','Test fine (amount 2.00).','/member/fines',NULL,0,NULL,'2026-10-15 12:45:24'),(189,76,'payment','Payment received','We received 2.00 (receipt RCPT-20261015-000010). Remaining balance: 0.00.','/member/fines',NULL,0,NULL,'2026-10-15 12:45:24'),(190,78,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:25'),(191,79,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:25'),(192,80,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:25'),(193,79,'loan_issued','Book issued','\"Book mv9j7m104\" is due on 2026-10-29.','/member/loans',NULL,0,NULL,'2026-10-15 12:45:25'),(194,82,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:26'),(195,83,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:27'),(196,84,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:27'),(197,85,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:27'),(198,86,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:27'),(199,87,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:27'),(200,88,'welcome','Welcome to the library','Your membership is active. Happy reading!','/member/dashboard',NULL,0,NULL,'2026-10-15 12:45:27');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `token_hash` char(64) NOT NULL,
  `expires_at` datetime NOT NULL,
  `used_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_prt_hash` (`token_hash`),
  KEY `ix_prt_user` (`user_id`),
  CONSTRAINT `fk_prt_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
INSERT INTO `password_reset_tokens` VALUES (1,67,'2a80452da4346a09dec1a5e769b8c74657d31f554240b25515a1c750839294a6','2026-10-15 13:45:20','2026-10-15 12:45:20','2026-10-15 12:45:20'),(2,67,'e7304f17e87f7a20fd6a553709d148fec2c224d3bc21441afa16ccd23741c09a','2026-10-15 12:44:20',NULL,'2026-10-15 12:45:20');
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payment_allocations`
--

DROP TABLE IF EXISTS `payment_allocations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payment_allocations` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `payment_id` bigint unsigned NOT NULL,
  `fine_id` bigint unsigned NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_pa_payment` (`payment_id`),
  KEY `ix_pa_fine` (`fine_id`),
  CONSTRAINT `fk_pa_fine` FOREIGN KEY (`fine_id`) REFERENCES `fines` (`id`),
  CONSTRAINT `fk_pa_payment` FOREIGN KEY (`payment_id`) REFERENCES `payments` (`id`),
  CONSTRAINT `ck_pa_amount` CHECK ((`amount` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payment_allocations`
--

LOCK TABLES `payment_allocations` WRITE;
/*!40000 ALTER TABLE `payment_allocations` DISABLE KEYS */;
INSERT INTO `payment_allocations` VALUES (1,1,1,12.00),(2,2,13,3.00),(3,3,13,2.00),(4,4,14,4.00),(5,4,15,2.00),(6,5,16,4.00),(7,6,17,3.00),(8,7,18,2.00),(9,8,20,6.00),(10,10,22,2.00);
/*!40000 ALTER TABLE `payment_allocations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `receipt_number` varchar(30) NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `kind` enum('payment','refund') NOT NULL DEFAULT 'payment',
  `amount` decimal(10,2) NOT NULL,
  `method` enum('cash','card','online','cheque','other') NOT NULL DEFAULT 'cash',
  `reference` varchar(100) DEFAULT NULL,
  `notes` varchar(255) DEFAULT NULL,
  `reverses_payment_id` bigint unsigned DEFAULT NULL,
  `received_by` bigint unsigned DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_payments_receipt` (`receipt_number`),
  UNIQUE KEY `uq_payments_one_reversal` (`reverses_payment_id`),
  KEY `ix_payments_user` (`user_id`,`created_at`),
  KEY `ix_payments_created` (`created_at`),
  KEY `fk_payments_receiver` (`received_by`),
  CONSTRAINT `fk_payments_receiver` FOREIGN KEY (`received_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_payments_reverses` FOREIGN KEY (`reverses_payment_id`) REFERENCES `payments` (`id`),
  CONSTRAINT `fk_payments_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `ck_payments_amount` CHECK ((`amount` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
INSERT INTO `payments` VALUES (1,'RCPT-20261015-000001',16,'payment',12.00,'cash',NULL,NULL,NULL,2,'2026-10-15 12:45:07'),(2,'RCPT-20261015-000002',69,'payment',3.00,'cash','DESK-001',NULL,NULL,2,'2026-10-15 12:45:21'),(3,'RCPT-20261015-000003',69,'payment',2.00,'card','TERM-77',NULL,NULL,2,'2026-10-15 12:45:21'),(4,'RCPT-20261015-000004',70,'payment',6.00,'cash',NULL,NULL,NULL,2,'2026-10-15 12:45:22'),(5,'RCPT-20261015-000005',70,'payment',4.00,'cash',NULL,NULL,NULL,2,'2026-10-15 12:45:22'),(6,'RCPT-20261015-000006',71,'payment',3.00,'cash',NULL,NULL,NULL,2,'2026-10-15 12:45:22'),(7,'RCPT-20261015-000007',72,'payment',2.00,'cash',NULL,NULL,NULL,2,'2026-10-15 12:45:23'),(8,'RCPT-20261015-000008',74,'payment',6.00,'cash',NULL,NULL,NULL,2,'2026-10-15 12:45:23'),(9,'REFUND-000009',74,'refund',6.00,'cash',NULL,'Paid in error',8,1,'2026-10-15 12:45:23'),(10,'RCPT-20261015-000010',76,'payment',2.00,'cash',NULL,NULL,NULL,2,'2026-10-15 12:45:24');
/*!40000 ALTER TABLE `payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `publishers`
--

DROP TABLE IF EXISTS `publishers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `publishers` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(190) NOT NULL,
  `address` varchar(255) DEFAULT NULL,
  `email` varchar(190) DEFAULT NULL,
  `phone` varchar(40) DEFAULT NULL,
  `website` varchar(255) DEFAULT NULL,
  `status` enum('active','archived') NOT NULL DEFAULT 'active',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_publishers_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `publishers`
--

LOCK TABLES `publishers` WRITE;
/*!40000 ALTER TABLE `publishers` DISABLE KEYS */;
INSERT INTO `publishers` VALUES (1,'Penguin Classics',NULL,NULL,NULL,NULL,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(2,'O\'Reilly Media',NULL,NULL,NULL,NULL,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(3,'Addison-Wesley',NULL,NULL,NULL,NULL,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(4,'Vintage Books',NULL,NULL,NULL,NULL,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(5,'Bloomsbury',NULL,NULL,NULL,NULL,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(6,'HarperCollins',NULL,NULL,NULL,NULL,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(7,'MIT Press',NULL,NULL,NULL,NULL,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(8,'Oxford University Press',NULL,NULL,NULL,NULL,'active','2026-10-15 18:15:03','2026-10-15 18:15:03'),(9,'Impmv9j7btj9 Pub',NULL,NULL,NULL,NULL,'active','2026-10-15 12:45:12','2026-10-15 12:45:12'),(10,'Pub mv9j7h2wg',NULL,'a@b.co',NULL,'https://example.org','archived','2026-10-15 12:45:19','2026-10-15 12:45:19');
/*!40000 ALTER TABLE `publishers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reservations`
--

DROP TABLE IF EXISTS `reservations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reservations` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `book_id` bigint unsigned NOT NULL,
  `copy_id` bigint unsigned DEFAULT NULL,
  `status` enum('pending','ready','fulfilled','cancelled','expired') NOT NULL DEFAULT 'pending',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ready_at` datetime DEFAULT NULL,
  `expires_at` datetime DEFAULT NULL,
  `closed_at` datetime DEFAULT NULL,
  `open_key` varchar(40) GENERATED ALWAYS AS (if((`status` in (_utf8mb4'pending',_utf8mb4'ready')),concat(`user_id`,_utf8mb4'-',`book_id`),NULL)) STORED,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_reservations_one_open` (`open_key`),
  KEY `ix_reservations_book_status` (`book_id`,`status`,`created_at`),
  KEY `ix_reservations_user` (`user_id`,`status`),
  KEY `ix_reservations_expiry` (`status`,`expires_at`),
  KEY `fk_res_copy` (`copy_id`),
  CONSTRAINT `fk_res_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`),
  CONSTRAINT `fk_res_copy` FOREIGN KEY (`copy_id`) REFERENCES `book_copies` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_res_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reservations`
--

LOCK TABLES `reservations` WRITE;
/*!40000 ALTER TABLE `reservations` DISABLE KEYS */;
INSERT INTO `reservations` (`id`, `user_id`, `book_id`, `copy_id`, `status`, `created_at`, `ready_at`, `expires_at`, `closed_at`) VALUES (1,26,49,NULL,'pending','2026-10-15 12:45:09',NULL,NULL,NULL),(2,28,51,72,'cancelled','2026-10-15 12:45:09','2026-10-15 12:45:09','2026-10-18 12:45:09','2026-10-15 12:45:09'),(3,29,51,72,'fulfilled','2026-10-15 12:45:09','2026-10-15 12:45:09','2026-10-18 12:45:09','2026-10-15 12:45:09'),(4,33,52,73,'expired','2026-10-15 12:45:10','2026-10-15 12:45:10','2026-10-15 11:45:10','2026-10-15 12:45:10'),(5,32,52,73,'expired','2026-10-15 12:45:10','2026-10-15 12:45:10','2026-10-15 11:45:10','2026-10-15 12:45:10'),(6,35,53,74,'ready','2026-10-15 12:45:10','2026-10-15 12:45:10','2026-10-18 12:45:10',NULL),(7,36,53,NULL,'pending','2026-10-15 12:45:10',NULL,NULL,NULL),(8,37,53,NULL,'pending','2026-10-15 12:45:10',NULL,NULL,NULL),(9,38,54,NULL,'pending','2026-10-15 12:45:10',NULL,NULL,NULL);
/*!40000 ALTER TABLE `reservations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `book_id` bigint unsigned NOT NULL,
  `rating` tinyint unsigned NOT NULL,
  `comment` varchar(2000) DEFAULT NULL,
  `status` enum('pending','approved','rejected') NOT NULL DEFAULT 'approved',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_reviews_user_book` (`user_id`,`book_id`),
  KEY `ix_reviews_book` (`book_id`,`status`),
  CONSTRAINT `fk_reviews_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_reviews_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ck_reviews_rating` CHECK ((`rating` between 1 and 5))
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
INSERT INTO `reviews` VALUES (1,52,69,3,'Meh','approved','2026-10-15 12:45:16','2026-10-15 12:45:16');
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `id` tinyint unsigned NOT NULL,
  `name` varchar(30) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_roles_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'admin','Full administration of the library'),(2,'librarian','Circulation, inventory, members and fines'),(3,'member','Library patron');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `schema_migrations`
--

DROP TABLE IF EXISTS `schema_migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `schema_migrations` (
  `filename` varchar(190) NOT NULL,
  `applied_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`filename`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `schema_migrations`
--

LOCK TABLES `schema_migrations` WRITE;
/*!40000 ALTER TABLE `schema_migrations` DISABLE KEYS */;
INSERT INTO `schema_migrations` VALUES ('001_init_schema.sql','2026-10-15 18:15:03');
/*!40000 ALTER TABLE `schema_migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `id` char(64) NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `expires_at` datetime NOT NULL,
  `ip_address` varchar(64) DEFAULT NULL,
  `user_agent` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ix_sessions_user` (`user_id`),
  KEY `ix_sessions_expires` (`expires_at`),
  CONSTRAINT `fk_sessions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
INSERT INTO `sessions` VALUES ('0297bbb50fa18d0fa8250fcfe19b54897251f82f2c6e1a5fb19a800ce2fc77d5',8,'2026-10-22 12:45:06','127.0.0.1','','2026-10-15 12:45:06'),('02ec57c806d2a9faf14ab96cd46f53f89cb24d19cb17b6e66eeccba8ec978632',79,'2026-10-22 12:45:25','127.0.0.1','','2026-10-15 12:45:25'),('0347a5795c0912fbc3086ffcd830b6653ed48c75e8e70819cece061e935c4b65',2,'2026-10-22 12:45:06','127.0.0.1','','2026-10-15 12:45:06'),('04ca88b2de188112bdf9bb9c9027511f5c24844cc02d1f4902b1992ab5e76f70',36,'2026-10-22 12:45:10','127.0.0.1','','2026-10-15 12:45:10'),('08fdcf43af8961ecea0a713ca38bb34e5fa81cd0762e1c9780984e8f776d9ef3',56,'2026-10-22 12:45:18','127.0.0.1','','2026-10-15 12:45:18'),('0a804e5d2d8ff7d888bc1d6e6de655e8bb792f592afb6164fec2b0bba23b8636',1,'2026-10-22 12:45:06','127.0.0.1','','2026-10-15 12:45:06'),('0b5b157af478da7a689c762a5794cef27114cb93a594e98f4e622e490851dd94',2,'2026-10-22 12:45:07','127.0.0.1','','2026-10-15 12:45:07'),('0f55b629da19179f9d82e75a94b9105f8c42d8f1716a0222abaffa42f1ee7f87',2,'2026-10-22 12:45:13','127.0.0.1','','2026-10-15 12:45:13'),('0f5ae19339da5e7a3535d4deaca6dccce4e2ea4584a8d314761140caba2493e4',71,'2026-10-22 12:45:22','127.0.0.1','','2026-10-15 12:45:22'),('0f77445ccb1cfd2940b3a7e7c54cf0bc084cd88085386e9d1f4f03bbda0972ef',2,'2026-10-22 12:45:25','127.0.0.1','','2026-10-15 12:45:25'),('115a290968947664d870e38317a5c823947afae9611dc14aefafb4278926ef20',69,'2026-10-22 12:45:21','127.0.0.1','','2026-10-15 12:45:21'),('11d3bd6c732bd2766476c2af52e4016c482d510c9bf7ae77ab91664e8151da32',2,'2026-10-22 12:45:08','127.0.0.1','','2026-10-15 12:45:08'),('132068e41aeb1b3e02c5e9aa63392bef59303647d53e431441ba6796a4caaabf',62,'2026-10-22 12:45:20','127.0.0.1','','2026-10-15 12:45:20'),('15359ff1d542a1485cb6bf1473efc7b6e44f69eff93fe4c2fcbeb3cdd009d680',37,'2026-10-22 12:45:10','127.0.0.1','','2026-10-15 12:45:10'),('1a3a3007aaff7c90b33db2922f77a6970796176d7a1df6b8c92e49ee0e373ee2',1,'2026-10-22 12:45:15','127.0.0.1','','2026-10-15 12:45:15'),('1d90b142baa8346a00f53aaa5168414f762b78dab8e331ec3e4c056f0f3090a8',2,'2026-10-22 12:45:13','127.0.0.1','','2026-10-15 12:45:13'),('1e0da7546b864fb2fa387cd45f21ecc598b1f7a8db78ad776a1ed5713db510b6',27,'2026-10-22 12:45:09','127.0.0.1','','2026-10-15 12:45:09'),('1eb48da7c4e8e7b39cb762fce7a420d79cd544f4946010c89302454779eb331c',66,'2026-10-22 12:45:20','127.0.0.1','','2026-10-15 12:45:20'),('219efec0282d8bc2198d102670468ce9fdbe8f9e36b2c7a4089278ddf05abe42',2,'2026-10-22 12:45:14','127.0.0.1','','2026-10-15 12:45:14'),('232a4a1f98073d61e75b42153749ee94ebaad08a396e24d5640e6ac86f058848',60,'2026-10-22 12:45:20','127.0.0.1','','2026-10-15 12:45:20'),('258ac306afce4f7afc691be6248507f5c531c07956c6588919d99c1f4eaaaaa0',2,'2026-10-22 12:45:11','127.0.0.1','','2026-10-15 12:45:11'),('25e2cb1e93565f2bc4f667ebe006786d58b89d4dd09b7a9d89ad1ef063c6aef2',39,'2026-10-22 12:45:10','127.0.0.1','','2026-10-15 12:45:10'),('27350c83cf6aaf07c4364356432e564dbb72eca6020af33ef6034ce5a38c157c',2,'2026-10-22 12:45:15','127.0.0.1','','2026-10-15 12:45:15'),('2abded1d1ce7a82035a00d6058af7ec1c83e20c4a9c0be32ba725004acc060e1',2,'2026-10-22 12:45:07','127.0.0.1','','2026-10-15 12:45:07'),('2ac01283c78afb9ff5a2b043de07b653aac1accc87d39311f14bb0faf466c476',55,'2026-10-22 12:45:18','127.0.0.1','','2026-10-15 12:45:18'),('2e661126ff77cb410a5eccf6bd6c4e84980c9e349b3e4d23de1f2d2d68f91b38',24,'2026-10-22 12:45:08','127.0.0.1','','2026-10-15 12:45:08'),('2eef30d49e688d3b9d223aa03d0d2e09fb23ee28e7a657adea805d2105ba3476',86,'2026-10-22 12:45:27','127.0.0.1','','2026-10-15 12:45:27'),('2f33586bc7bd966414eed65a202113d6c69924cc6ea7eaafda70b0cb79d5cbfe',2,'2026-10-22 12:45:21','127.0.0.1','','2026-10-15 12:45:21'),('306446079c9e7801eb87755b8856d4f27bccdd02c162584b75c5341787c803c6',1,'2026-10-22 12:45:14','127.0.0.1','','2026-10-15 12:45:14'),('31226dd79a70f50ad8ba9b1a059ceb11a315afc4a6a1bb949f569561e5ec7748',43,'2026-10-22 12:45:12','127.0.0.1','','2026-10-15 12:45:12'),('333ad963e28c787689da2bdb689efcaed80595d153148d4b7b0bd9299882e222',51,'2026-10-22 12:45:15','127.0.0.1','','2026-10-15 12:45:15'),('353cc836f199f690a286036ef3c63e2ca09b33cea452d7aec96a5bebc120ffc0',9,'2026-10-22 12:45:06','127.0.0.1','','2026-10-15 12:45:06'),('3803558549345cd41cc3850e22ebad30b83695988d071e6795eb35fc02965f5c',52,'2026-10-22 12:45:16','127.0.0.1','','2026-10-15 12:45:16'),('390c838fecf95e96b09f9ba473f6561d4960bf864a91ea6e2b28ca6430d8221b',82,'2026-10-22 12:45:26','127.0.0.1','','2026-10-15 12:45:26'),('39f3de8deedebb755c075de6a6a9497a02ff105c84b936a337ef781bc682f8da',2,'2026-10-22 12:45:08','127.0.0.1','','2026-10-15 12:45:08'),('3a7b2d30b4bc3cfd099aeedff604a5490d6ce2ef6d4193483e3ffd4c105e8882',2,'2026-10-22 12:45:05','127.0.0.1','','2026-10-15 12:45:05'),('4079d5a82463a325cc11009110c47ba47c2905b18056df3bd206cb950de796f6',2,'2026-10-22 12:45:24','127.0.0.1','','2026-10-15 12:45:24'),('41c6a74bc2755425b293f9e040121f0c79a88838a76898edf4019fb1f188554b',64,'2026-10-22 12:45:20','127.0.0.1','','2026-10-15 12:45:20'),('4422c82dda4d667ba3ff83d85d255d0b9fad422b3fb07939360635909fd00063',1,'2026-10-22 12:45:13','127.0.0.1','','2026-10-15 12:45:13'),('456d34319d78f839893a26296dd84739d6900aab3cb8f42ea4be3affad06ac72',22,'2026-10-22 12:45:08','127.0.0.1','','2026-10-15 12:45:08'),('4588d2d91987aadf542de911c2dbf22402599383b30a3ba2040ca8cf1a2bab33',87,'2026-10-22 12:45:27','127.0.0.1','','2026-10-15 12:45:27'),('466bcc89d569fe4845bf25109ca8392cb5cb8c5e1f505ebb0c4c1b51bb159868',83,'2026-10-22 12:45:27','127.0.0.1','','2026-10-15 12:45:27'),('46e6871c7993f5b874f4883ba278c0a1cd1c9ee249c6935ffb2595dd403955e2',2,'2026-10-22 12:45:18','127.0.0.1','','2026-10-15 12:45:18'),('49a059f48358dc4f96e43ad2c30a773cabe228daddde970557b25f82a788bb88',20,'2026-10-22 12:45:08','127.0.0.1','','2026-10-15 12:45:08'),('51c2dffc667a0b87e956e58551b518e6325bd1c44c0229484c9428d5335b54d3',62,'2026-10-22 12:45:20','127.0.0.1','','2026-10-15 12:45:20'),('52d8779296bd383697ef8372b8615a7fa32b484143ce50a8333b1007b382a3af',42,'2026-10-22 12:45:11','127.0.0.1','','2026-10-15 12:45:11'),('542cdd035d39a001d2d709364f8dccdd7d2681b18d47d5514da0b0b18e440e75',61,'2026-10-22 12:45:20','127.0.0.1','','2026-10-15 12:45:20'),('5a860b136230228b1bc77870c2b233e7cdace11a25b0649880bb6b98e41575bc',15,'2026-10-22 12:45:06','127.0.0.1','','2026-10-15 12:45:06'),('5cb92dca46169554a726ec17209761c573182b60c6752940edee8df01039536c',2,'2026-10-22 12:45:11','127.0.0.1','','2026-10-15 12:45:11'),('5f23b63a1a0306314e2feaaf7ff7f33c6934220bfd64b0f6107bb7052c0f8de7',46,'2026-10-22 12:45:13','127.0.0.1','','2026-10-15 12:45:13'),('5f962adf19f5cfbc1d38ebc116bd6507b6d6f8dc7899dff612cfe6f5358a4a52',80,'2026-10-22 12:45:25','127.0.0.1','','2026-10-15 12:45:25'),('5fd74d62927d0609cb231f1ac4c7c41ea624a682f9f877250917c7161deb6142',2,'2026-10-22 12:45:14','127.0.0.1','','2026-10-15 12:45:14'),('618625b39438aa18497dff8d9ae24d76e0ab5c8f6e8d0bf60fab172666a26812',30,'2026-10-22 12:45:09','127.0.0.1','','2026-10-15 12:45:09'),('628a777425ba8b15c27cebb799986b6d08fa769c0bdaf1eb4bc46bffb0ff112d',1,'2026-10-22 12:45:26','127.0.0.1','','2026-10-15 12:45:26'),('66a2e85efbc48db22accc08617ce70d373ac3ed1467774b995b87e93421d6e35',1,'2026-10-22 12:45:20','127.0.0.1','','2026-10-15 12:45:20'),('671c7d4b2f0d7827fa9ae10963f6ddc89e9cbc36841de7be862cbce64f7cdbbd',77,'2026-10-22 12:45:24','127.0.0.1','','2026-10-15 12:45:24'),('6778614abd6509a576cba7aa70bca58254ec2fd9d5547a179b64c1917e8e479e',2,'2026-10-22 12:45:12','127.0.0.1','','2026-10-15 12:45:12'),('69c2e089e23f4d7deb8ec1d82a04cbae158023d06bc87b7dbc78f228c421f9c0',14,'2026-10-22 12:45:06','127.0.0.1','','2026-10-15 12:45:06'),('6c43426421988a53c1450d35afcd0c97e011019c3fd48daba97d8bda3d352e20',38,'2026-10-22 12:45:10','127.0.0.1','','2026-10-15 12:45:10'),('6d07e0f0a7f230588bd6ec9b0ceb648859b0ba72a208932ea1f3dc82aeacc1da',18,'2026-10-22 12:45:07','127.0.0.1','','2026-10-15 12:45:07'),('6fb3d08ea5242643abb84d15e14d6243b53010cdd1a13b72d34c5003657a0543',34,'2026-10-22 12:45:10','127.0.0.1','','2026-10-15 12:45:10'),('6fb6d865c0331b87a3383da0e088cfd361a2386932c48dac5cb6f1dbf3921ebd',35,'2026-10-22 12:45:10','127.0.0.1','','2026-10-15 12:45:10'),('71217a8d02e9301861fb47396f455d02490d873ffa71b8eb6d6befb2f8ec0acc',1,'2026-10-22 12:45:19','127.0.0.1','','2026-10-15 12:45:19'),('72de9fe4f68b77393da59830e78ae2fac34119f1b9fdb79f39809f56fe2e1b1f',73,'2026-10-22 12:45:23','127.0.0.1','','2026-10-15 12:45:23'),('7306a6c198f50e6f26ba8c65254431c1c824b93e847dd74c1524bda9513ea362',57,'2026-10-22 12:45:20','127.0.0.1','','2026-10-15 12:45:20'),('749a2d23f9448ce8072cc9d7ae9ffa22ad39e4c18e2725781aada74c85e9fbd0',2,'2026-10-22 12:45:16','127.0.0.1','','2026-10-15 12:45:16'),('75e134ccfa45e9b1e1c3745c2304816ac985c7eaac97754d913cbe0799495988',59,'2026-10-22 12:45:20','127.0.0.1','','2026-10-15 12:45:20'),('76dcbf0da0da63b17f082fe4b4538e5830c2d9e577deb66305d75c9c7ea6d304',50,'2026-10-22 12:45:15','127.0.0.1','','2026-10-15 12:45:15'),('79597a4c2067135dcfabff4ecc9eff0e580a1286996a43af11fc5d4b55396553',2,'2026-10-22 12:45:22','127.0.0.1','','2026-10-15 12:45:22'),('7ccb50bf3a8b2aa82dac03048cb5ae878915eeb520c358a3cd829526248df100',2,'2026-10-22 12:45:24','127.0.0.1','','2026-10-15 12:45:24'),('7d360788d45622f0165e762b550fa04bf4e73342dcd417bafeed1cdb8102af75',66,'2026-10-22 12:45:20','127.0.0.1','','2026-10-15 12:45:20'),('7d45c4f16adaa32514a0b13ae965bb2c85cab98cab430ce1eca4b282ebcb46aa',19,'2026-10-22 12:45:07','127.0.0.1','','2026-10-15 12:45:07'),('7d99f9acbe4fdc6750ab82db36097e769d49c337148249504bc5c96717675f17',2,'2026-10-22 12:45:06','127.0.0.1','','2026-10-15 12:45:06'),('7e19cf563e2c4c42f58c255ad32f881af1a46aaac823befb4cb322451e3d62f9',6,'2026-10-22 12:45:05','127.0.0.1','','2026-10-15 12:45:05'),('80981094170b95ebf954307119c625e00fa0caeae14a0865c60f62af8e940126',1,'2026-10-22 12:45:18','127.0.0.1','','2026-10-15 12:45:18'),('8153b43968f04fe5e482c82be38b7a82f733f939c2e24b4cf7a95ee6de463e17',2,'2026-10-22 12:45:23','127.0.0.1','','2026-10-15 12:45:23'),('82e15f95211dae51941b4d7bddc19b936b3e507f893967efa487bb05477e1f66',7,'2026-10-22 12:45:05','127.0.0.1','','2026-10-15 12:45:05'),('83c3f77093a98a0e59b9269e5a0d819a2aa00a83c63d579d882da71864f7eb14',2,'2026-10-22 12:45:21','127.0.0.1','','2026-10-15 12:45:21'),('87c6093e4802dd1d72d626bd2aa9d7599d3807a8d2e0fdcd34a2353871b5363c',68,'2026-10-22 12:45:21','127.0.0.1','','2026-10-15 12:45:21'),('8896cfde40ffc833a17fae799277d112a91d3de512685d8d39e2184eb623e5be',45,'2026-10-22 12:45:13','127.0.0.1','','2026-10-15 12:45:13'),('8d870898ddb7858229c896bd6721cd8d63f378b7a742e36af34894a4afbc0d29',10,'2026-10-22 12:45:06','127.0.0.1','','2026-10-15 12:45:06'),('91411d85792a705ace687522a004d7f48bda4dedc78e2bdc3bc1474777339a8e',23,'2026-10-22 12:45:08','127.0.0.1','','2026-10-15 12:45:08'),('91d44bd5fd75749302938bbaf8b85d29c4b1778223de2a0773ebcdd6ab01af7b',2,'2026-10-22 12:45:12','127.0.0.1','','2026-10-15 12:45:12'),('924c323ec2ea9a79e6f3a3668d749c4039c2564cd55a1e240327af0bcd923bd4',2,'2026-10-22 12:45:19','127.0.0.1','','2026-10-15 12:45:19'),('95562797619c06af75959aafee8360a7a38a19fc8d74f75ead52119a50401b26',70,'2026-10-22 12:45:22','127.0.0.1','','2026-10-15 12:45:22'),('9591e3b781833874a5b566379a21afc99a37d79f128635cf2afd22324bd2d8d6',2,'2026-10-22 12:45:09','127.0.0.1','','2026-10-15 12:45:09'),('95d47a99f79f12abb2ec92d320ee98f1d3d23dd01d6748a7b8c329274cb94bce',58,'2026-10-22 12:45:20','127.0.0.1','','2026-10-15 12:45:20'),('96c8ea59f41ed02f4aeb0556054f545306ea9c7f9e162ae52383d0c85f4a4a01',2,'2026-10-22 12:45:10','127.0.0.1','','2026-10-15 12:45:10'),('9702036a0a777d613dc19ac2803ff2559a091a5a693ca46cc244a58ced73a090',53,'2026-10-22 12:45:17','127.0.0.1','','2026-10-15 12:45:17'),('97874b85688ea902861437b8b646a30514c012cb1d3d793c990325e6c637d6c4',63,'2026-10-22 12:45:20','127.0.0.1','','2026-10-15 12:45:20'),('9a17ada92e8cf323a65c9711805eff79f7bfcff4468f4e80b4a91826cd00f99b',2,'2026-10-22 12:45:15','127.0.0.1','','2026-10-15 12:45:15'),('9a2599bacf68143a44d9d8700da81b64b419c232e0caae51ed57318be5ce3b3b',88,'2026-10-22 12:45:27','127.0.0.1','','2026-10-15 12:45:27'),('9a813174eb3a057c72f8410a7b5027a4b97508c7cc750f5d3ced91d794bf655a',88,'2026-10-22 12:45:27','127.0.0.1','','2026-10-15 12:45:27'),('9bff54184f16b6cea94fb566391f39d3fa3dcc60ff9ddcf0bf8f397db9e76e1c',84,'2026-10-22 12:45:27','127.0.0.1','','2026-10-15 12:45:27'),('9ee0eee8c21dfe85e106d74a30e31a04b2bea989dbfb4d1d5cebaeb001c71b76',44,'2026-10-22 12:45:12','127.0.0.1','','2026-10-15 12:45:12'),('a249800e44690fbe00bc99210024a3fee938c3f07518293d09a5f7a3c979d78a',29,'2026-10-22 12:45:09','127.0.0.1','','2026-10-15 12:45:09'),('a2942a392d76337f0e08ffa6fb89c52363731490cb39e1a343c3313ddf62f2e6',76,'2026-10-22 12:45:24','127.0.0.1','','2026-10-15 12:45:24'),('a4dfd06691697fd863757b63a307f9b87b3fef52384b3634a35d35d6b286d78f',1,'2026-10-22 12:45:23','127.0.0.1','','2026-10-15 12:45:23'),('a79854dee0299f145f5a5d65adf515dda307db4fadb3b3700df7998094568c97',26,'2026-10-22 12:45:09','127.0.0.1','','2026-10-15 12:45:09'),('a86d5529c43d0eb8bc06cb39cb88ef035c3a6a3faa6ddcbbc865b49546a387c4',2,'2026-10-22 12:45:23','127.0.0.1','','2026-10-15 12:45:23'),('a8edb034e7b987295aeaec464ebf13a29f399106deae854997e5957ce0bc4f69',5,'2026-10-22 12:45:05','127.0.0.1','','2026-10-15 12:45:05'),('a92788d743dc4d400e4d6137b27aeef57ec384013d86836d1d51e195fa64aa5a',75,'2026-10-22 12:45:24','127.0.0.1','','2026-10-15 12:45:24'),('aa274e9a5e28f19ac9c84973d113f9d99023b9450a69dc129a94993e1ce70a94',21,'2026-10-22 12:45:08','127.0.0.1','','2026-10-15 12:45:08'),('abcd8a8858730351f6993f54b58f52181dbd281dcecf8938e872df058bf25055',54,'2026-10-22 12:45:17','127.0.0.1','','2026-10-15 12:45:17'),('b06ce51e92f086fdf0c713075f62975e6b87b626dfe59f7ad650f96a87836b3c',33,'2026-10-22 12:45:10','127.0.0.1','','2026-10-15 12:45:10'),('b1cee78ffdfbafe5e7c3157de12a81f97d3ec41becfcb1dbbb046c94f1da63a5',2,'2026-10-22 12:45:05','127.0.0.1','','2026-10-15 12:45:05'),('b1ee6a3fad5a223ef013ce7d3fe9c14ef9ff6dc1ab51bd65066d262e83d9262b',32,'2026-10-22 12:45:10','127.0.0.1','','2026-10-15 12:45:10'),('b2d0bbe0c73354942eddfc1912719d4477e8284697f997c571cb68f829509f2e',48,'2026-10-22 12:45:14','127.0.0.1','','2026-10-15 12:45:14'),('b59903d78731d522a9976a4220dadcabab7b04ab2fc3718e903e093094325f5c',2,'2026-10-22 12:45:17','127.0.0.1','','2026-10-15 12:45:17'),('b6d254836a6047becb3bb7eaa37f200a2f66abe7770a14e751a472329ac7d6f7',1,'2026-10-22 12:45:13','127.0.0.1','','2026-10-15 12:45:13'),('b96930a1e7823f8c8b8ca99f518336ce595120aad6dd65540c9c25b1c2492cb8',2,'2026-10-22 12:45:04','127.0.0.1','','2026-10-15 12:45:04'),('bb29842780534cddeed3654c9598a451441f4df88f05fb9bd5a11de88f7ecdaa',2,'2026-10-22 12:45:08','127.0.0.1','','2026-10-15 12:45:08'),('bde7eb29f9f6baafb08261d2167479a62b8c6c67166ea10670393d0fd61aa535',11,'2026-10-22 12:45:06','127.0.0.1','','2026-10-15 12:45:06'),('be0262af0623ff3e5920b02843f2ac01c0783a3bb2361eeec788b54221ddf4e7',31,'2026-10-22 12:45:10','127.0.0.1','','2026-10-15 12:45:10'),('bf4bca1a6d65f9630b0f95577ace8c972ff2932daa231cbeb854d3b2bc9e2c7b',2,'2026-10-22 12:45:09','127.0.0.1','','2026-10-15 12:45:09'),('bff6cfa3ddbc113343e36ab6fc257d73e4d1f4bdff74e0009b66255db4f24e2b',4,'2026-10-22 12:45:04','127.0.0.1','','2026-10-15 12:45:04'),('c0397865587bc84212dcb165e844f74ee7e992d1495831fbb4e689331e9908ed',41,'2026-10-22 12:45:11','127.0.0.1','','2026-10-15 12:45:11'),('c416cf972684e516b3d926a219a202f2964c212bfe02467c7f4a31fe478e0975',25,'2026-10-22 12:45:09','127.0.0.1','','2026-10-15 12:45:09'),('c7e37a613df54ddb24c6eb0a1a16cdb0d3f2fbe3d7190f6be66b6c0e42ae902a',2,'2026-10-22 12:45:22','127.0.0.1','','2026-10-15 12:45:22'),('c7fbf6c4fddd2d8004b2347a236c8b8ac449f675f16fd68185d974b5b637227a',2,'2026-10-22 12:45:07','127.0.0.1','','2026-10-15 12:45:07'),('c85b416a79a28fe8c1294e78a93a8bb8b60e62f841567049e048e5857efca139',1,'2026-10-22 12:45:26','127.0.0.1','','2026-10-15 12:45:26'),('cb5971bc7356e66a7419aff927d0e6402d35107d98a9a97eed7359e2ddff87d4',12,'2026-10-22 12:45:06','127.0.0.1','','2026-10-15 12:45:06'),('cc90eb4e67a6f743fdb25ccf4478a9aa3c18cfcfd34bae0d23b1a91195715f07',2,'2026-10-22 12:45:17','127.0.0.1','','2026-10-15 12:45:17'),('ce629b035c6352bbc90d1e92ee458e63808718f32ea6482974449a6bb024531c',2,'2026-10-22 12:45:09','127.0.0.1','','2026-10-15 12:45:09'),('cea1262a399a6ec2e3d0d6fff53c18cd0d0fa50298ccabfa367b064c37ad6176',78,'2026-10-22 12:45:25','127.0.0.1','','2026-10-15 12:45:25'),('cead98ada7da2a96099fc5cc8e09b9a2ccb140e8194fad3b578795c41eb780d6',72,'2026-10-22 12:45:23','127.0.0.1','','2026-10-15 12:45:23'),('cf27116e2c50bd851bde9ca1e654a5aa02b0b65397b30d30442378bfd8a7d5a1',17,'2026-10-22 12:45:07','127.0.0.1','','2026-10-15 12:45:07'),('d138ad997726d8939806ce8c9d74bf8ae086c23423b6eb6908adcc156e09a9f6',16,'2026-10-22 12:45:07','127.0.0.1','','2026-10-15 12:45:07'),('d4d2a528f08735bac34f6632358e2cb23f18575f3b7d20787018a9837031bb3c',2,'2026-10-22 12:45:25','127.0.0.1','','2026-10-15 12:45:25'),('d59d93d8699d6bc53731581caa3f4f3164de06c476bdd4f853e7e6dfe414c98d',67,'2026-10-22 12:45:20','127.0.0.1','','2026-10-15 12:45:20'),('d9ca627d4744459bdbc35ee465c28206acfd4b16d4e8a4e585e1e55f0a4a720c',2,'2026-10-22 12:45:18','127.0.0.1','','2026-10-15 12:45:18'),('e53114488af08be9c6682f897281d679338838f1f5ee2cf5b8b2b402373a3672',2,'2026-10-22 12:45:17','127.0.0.1','','2026-10-15 12:45:17'),('e589c4ab0ad67290f49735bcdcf81d89d6d8840a6da79469c4e4831b1a084584',65,'2026-10-22 12:45:20','127.0.0.1','','2026-10-15 12:45:20'),('ea380e6ff2aad61749abe873f854aae1794c0d38ec57906046b034429ca4ada0',40,'2026-10-22 12:45:11','127.0.0.1','','2026-10-15 12:45:11'),('ec2a7d4034e58603ef4d56a5cae727ddd0cd2339fdbb54c7d2eeed4110896ca1',74,'2026-10-22 12:45:23','127.0.0.1','','2026-10-15 12:45:23'),('f03d8f7110d1b663fa7127f715a711a6ec5a22619bfb1eccd38332ab0530528d',2,'2026-10-22 12:45:17','127.0.0.1','','2026-10-15 12:45:17'),('f0fec29ac9293126f362692d7708711a5f266d1d611fb5934d6fe7f18493006b',1,'2026-10-22 12:45:26','127.0.0.1','','2026-10-15 12:45:26'),('f30880ad3b90fdeececf5dc75ab24c04cd0d56348e697b1bba4f9443d7d0519f',2,'2026-10-22 12:45:27','127.0.0.1','','2026-10-15 12:45:27'),('f346e6c1337c5adbd00531aa6d2b598b6284ac8e8c5322b7380f16c58779c10a',64,'2026-10-22 12:45:20','127.0.0.1','','2026-10-15 12:45:20'),('f6094a01ca7518ffa5437e4bd1f22f3b32331062eb54bd88dd551854717f90e1',85,'2026-10-22 12:45:27','127.0.0.1','','2026-10-15 12:45:27'),('fb9a9f78446b81ab6328a10c61153dc8479fae77363fb987d556efe4fd8e6050',2,'2026-10-22 12:45:10','127.0.0.1','','2026-10-15 12:45:10'),('fce047e7c56d2efe8d739be11a8c4b2c73a42344bceecd9d48ebf6d23872fd41',2,'2026-10-22 12:45:05','127.0.0.1','','2026-10-15 12:45:05'),('fd8ffdc4165053b833d5ee27f2ee2d063d24e1070a1abd29550edd0e1f3c0375',2,'2026-10-22 12:45:15','127.0.0.1','','2026-10-15 12:45:15'),('fdee7b2a15d7e2d12ec4fb242e9b45dae3a898869166123917496718882ac3b0',28,'2026-10-22 12:45:09','127.0.0.1','','2026-10-15 12:45:09'),('ffff5861fc673886de4f6cd4a2e26b39a6cff0d2475c0e95ed6b524703da020a',2,'2026-10-22 12:45:12','127.0.0.1','','2026-10-15 12:45:12');
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_images`
--

DROP TABLE IF EXISTS `user_images`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_images` (
  `user_id` bigint unsigned NOT NULL,
  `mime_type` varchar(50) NOT NULL,
  `size_bytes` int unsigned NOT NULL,
  `sha256` char(64) NOT NULL,
  `data` longblob NOT NULL,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  CONSTRAINT `fk_user_images_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_images`
--

LOCK TABLES `user_images` WRITE;
/*!40000 ALTER TABLE `user_images` DISABLE KEYS */;
INSERT INTO `user_images` VALUES (58,'image/png',70,'c414cd0e204de974f73753c7e28d7638e7b3691bb8b1a2bab6b25bb7fed7ce77',0x89504E470D0A1A0A0000000D49484452000000010000000108060000001F15C4890000000D4944415478DA63FCCFC0500F000485018084A98C210000000049454E44AE426082,'2026-10-15 12:45:20'),(86,'image/jpeg',22,'d20f6ffd523b78a86cd2f916fa34af5d1918d75f7b142237c752ad6b254213ab',0xFFD8FFE000104A46494600010100000100010000FFD9,'2026-10-15 12:45:27'),(88,'image/png',70,'c414cd0e204de974f73753c7e28d7638e7b3691bb8b1a2bab6b25bb7fed7ce77',0x89504E470D0A1A0A0000000D49484452000000010000000108060000001F15C4890000000D4944415478DA63FCCFC0500F000485018084A98C210000000049454E44AE426082,'2026-10-15 12:45:27');
/*!40000 ALTER TABLE `user_images` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `email` varchar(190) NOT NULL,
  `password_hash` varchar(100) NOT NULL,
  `full_name` varchar(150) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `role_id` tinyint unsigned NOT NULL,
  `status` enum('pending','active','suspended','inactive') NOT NULL DEFAULT 'active',
  `status_reason` varchar(255) DEFAULT NULL,
  `failed_login_count` int unsigned NOT NULL DEFAULT '0',
  `locked_until` datetime DEFAULT NULL,
  `last_login_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `ix_users_role_status` (`role_id`,`status`),
  KEY `ix_users_name` (`full_name`),
  CONSTRAINT `fk_users_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=89 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin@library.local','$2b$12$W4EDwXDeF9Vn38mS5fn9VOCTvT.cM3TuvmZcyRsPQ8nwLLQs90L0u','Alice Admin',NULL,1,'active',NULL,0,NULL,'2026-10-15 12:45:26','2026-10-15 18:15:04','2026-10-15 12:45:26'),(2,'librarian@library.local','$2b$12$W4EDwXDeF9Vn38mS5fn9VOCTvT.cM3TuvmZcyRsPQ8nwLLQs90L0u','Liam Librarian',NULL,2,'active',NULL,0,NULL,'2026-10-15 12:45:27','2026-10-15 18:15:04','2026-10-15 12:45:27'),(3,'member@library.local','$2b$12$W4EDwXDeF9Vn38mS5fn9VOCTvT.cM3TuvmZcyRsPQ8nwLLQs90L0u','Maya Member',NULL,3,'active',NULL,0,NULL,NULL,'2026-10-15 18:15:04','2026-10-15 18:15:04'),(4,'mmv9j75tm1@example.org','$2b$04$m3jgtihBuHFuy44SKIbrk.v8av0mkyUDtfOl3tNuG/3u2XuEkxOhi','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:04','2026-10-15 12:45:04'),(5,'mmv9j76253@example.org','$2b$04$3oaAlV6NtzBHfk6S8skQ.uDhn9sTEeCh2OMGtENE/3ag1zjYY.FdO','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:05','2026-10-15 12:45:05'),(6,'mmv9j762f4@example.org','$2b$04$HQSEop/Bvs8Nw4.AsvjvOOCYZ1w2U9bIb/AKlRw8oqrrLmOU9Yakq','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:05','2026-10-15 12:45:05'),(7,'mmv9j76by6@example.org','$2b$04$BE/SjgwyAGpycnCAbvO3Q.MKdTLz75yHpwIxK13MLsYrxpwN8Vske','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:05','2026-10-15 12:45:05'),(8,'mmv9j76mce@example.org','$2b$04$OlyPPiWPSSlj387D/KQ0MOIfkM.JQNI2uzd8Otf.h9yJQaydKImSC','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:05','2026-10-15 12:45:05'),(9,'mmv9j76mcf@example.org','$2b$04$txhflN3tf5qIjxtyVRJRX.sTEHNxnf6hX6dAqhp6aUfQJvsJ/qFYO','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:05','2026-10-15 12:45:05'),(10,'mmv9j76mdg@example.org','$2b$04$2NrqK7rQEtiRKvKzjeQt.esQl2FnRRPn1OocF.dod3aRml5tA7A2S','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:06','2026-10-15 12:45:06'),(11,'mmv9j76mdh@example.org','$2b$04$xLrVMLDJ.k9WVd.QK99uXeZ5ybaSf/Xt8E.IUXUEmknUC.nw8Vv8m','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:06','2026-10-15 12:45:06'),(12,'mmv9j76v2i@example.org','$2b$04$C406cQ3S42cBY54QI7GtFe3LW6ARLD90f476bLhDKNA3zPHrPF1Ce','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:06','2026-10-15 12:45:06'),(13,'mmv9j77cer@example.org','$2b$04$M/1IGmTyHFvCoZxH/WV5h.V7yqD5C3kfoe5OYnL0N9QDMaCyuIrrG','Test Member','+1 555 0101',3,'suspended','x',0,NULL,NULL,'2026-10-15 12:45:06','2026-10-15 12:45:06'),(14,'mmv9j77d4t@example.org','$2b$04$Z/yIFma3wht2fe9Is2tVm.GJZ1649zdxt7Tibf3Wy4yJz3JkuAsj6','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:06','2026-10-15 12:45:06'),(15,'mmv9j77e5w@example.org','$2b$04$mvG6fA.H/huALcQLWWlsfuY6zFGfhs91V.ofDJ8ESRnom/ELOdsuu','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:06','2026-10-15 12:45:06'),(16,'mmv9j77f0z@example.org','$2b$04$38EsxFLtDVBFIkLacfvlievYM4RNJgyQ3jlFij6avb4/.FKG5D9EW','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:07','2026-10-15 12:45:07'),(17,'mmv9j77o612@example.org','$2b$04$hJ88A17GHoyB3o4w2bv.2ee8EBS1qxzJTOxzGixSfFTeZrFmc8Z7i','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:07','2026-10-15 12:45:07'),(18,'mmv9j77wt15@example.org','$2b$04$Hs7Omwg8fyIJuAAj.jIWEuD1phcaI5vmu4fReNDxWFCHzqE77QUDK','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:07','2026-10-15 12:45:07'),(19,'mmv9j785h16@example.org','$2b$04$/YACWy3HknB3EP0QGBvuIusf0iiIdKnP0FAQN2kTqOyWCRIrmEiBe','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:07','2026-10-15 12:45:07'),(20,'mmv9j78eh19@example.org','$2b$04$Cca8BuabanFMaL4imXE3g.algOWQHhQSFMOcUxwWGr6os57VW3o3y','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:08','2026-10-15 12:45:08'),(21,'mmv9j78ng1c@example.org','$2b$04$YdICrKg/rmhV1lu4YFu0pewSlOxEeP3BhdPT8uZAqD4k0lNmMbR/S','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:08','2026-10-15 12:45:08'),(22,'mmv9j78og1e@example.org','$2b$04$D3CLx79opzdIubQ.fQaLKec8cClM9XulqTBJaxhYn4RX9hrbOLfOS','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:08','2026-10-15 12:45:08'),(23,'mmv9j78pe1h@example.org','$2b$04$ZTOiFfQ3ADPzoQhHpYFk7uWsjk10bvv1scMqY4j3SLI8niCXFDNEu','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:08','2026-10-15 12:45:08'),(24,'mmv9j78xf1i@example.org','$2b$04$Ex9uwKhI.sFlJ8vbof4AnuCFY35drZdjIM7AKr48dYaIBuwRnat6K','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:08','2026-10-15 12:45:08'),(25,'mmv9j795y1k@example.org','$2b$04$DFNL3hHHlInigWEmCvvmTOqvcyy/D1KZnxXZLwAW4a7F23TkXhkaO','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:09','2026-10-15 12:45:09'),(26,'mmv9j79681l@example.org','$2b$04$jkE.Ewh88FQeOs/4xYGMH.CEypv4adAr7DvEKNGoEDebqPawu.DKi','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:09','2026-10-15 12:45:09'),(27,'mmv9j79fm1p@example.org','$2b$04$NEapFuPMPyt7kioGgEc8/eY5NWfLdYPISv44vB7UY7EpAnqAmr/Vq','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:09','2026-10-15 12:45:09'),(28,'mmv9j79fm1q@example.org','$2b$04$8ZqZ6QoKuKRObi.rPo3BXuMaFkOx1QTRjkEhKUaftgKwQa2ksTL2O','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:09','2026-10-15 12:45:09'),(29,'mmv9j79fm1r@example.org','$2b$04$ZfBlI7Qu76DNIZI45z1piuJRwTi9ODGEHGw5cC28Ivaklz8RynTRO','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:09','2026-10-15 12:45:09'),(30,'mmv9j79fm1s@example.org','$2b$04$SCbwSRuFqNU.dBjIsckJWuKhTI.H0LnoGz.U92OMz/fC/Y4w9RTZy','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:09','2026-10-15 12:45:09'),(31,'mmv9j79pm1u@example.org','$2b$04$XHBu5Q5eiu1I6qbh3h51teE7K9oYzZ62dk6xT1t3tJ4YQFynlUugS','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:10','2026-10-15 12:45:10'),(32,'mmv9j79pm1w@example.org','$2b$04$XqO4Md8G25ENxfqSWyLzEuFTtJ7gmbUG3B.VbF450z6Aliyh2Vida','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:10','2026-10-15 12:45:10'),(33,'mmv9j79pm1v@example.org','$2b$04$ud5HbSFVTY7bhLDfmWY7FucJz7Vbp0KXN1.BvvhjU5wb0.mnRNhZC','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:10','2026-10-15 12:45:10'),(34,'mmv9j79yu1y@example.org','$2b$04$EYlYcp5dY/91m8evsWLeoOelgTDSo3ax6ijIa3XJw4ygzU.r50NIG','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:10','2026-10-15 12:45:10'),(35,'mmv9j79z21z@example.org','$2b$04$PyzegxgMi3tTlKdB4poPMOBFDwkWaSAFRIFatAFqLCp1WW2yWQMta','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:10','2026-10-15 12:45:10'),(36,'mmv9j79z321@example.org','$2b$04$mwUMPNx2Lc/O0aDZFOw2VuPYRQDZCWMDRFD36fozCaCu6m5ufINRm','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:10','2026-10-15 12:45:10'),(37,'mmv9j79z320@example.org','$2b$04$AExChIdWlYsGhJhkyDkD7eb.sl864LmqVzPWtirx0s8tFF2iBwtZC','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:10','2026-10-15 12:45:10'),(38,'mmv9j7a7r22@example.org','$2b$04$4e8YfWkx4GBvvBHPYJwi5uLkoQTFTSVV9wFPA5R0cXLO8IIZthKiu','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:10','2026-10-15 12:45:10'),(39,'mmv9j7a7z23@example.org','$2b$04$TElJ3oRnAKi3wkv.82wFbO7o0uS9rQkPab3BmvAGK/Fjp2Sr4ytAa','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:10','2026-10-15 12:45:10'),(40,'mmv9j7ase0@example.org','$2b$04$mSxix75uYaQRsEYMuy966exFSOwC.m4i3AnfsjhzcIZBaym3pq.Ne','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:11','2026-10-15 12:45:11'),(41,'mmv9j7b1q2@example.org','$2b$04$RIfjJvzAN6oc.lfSGrnK..yRh6U3z2zo3PypqrL0sqcGy.85BZhqm','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:11','2026-10-15 12:45:11'),(42,'mmv9j7b1z3@example.org','$2b$04$YwnEtU7jbSc93XZf4zw1BeiTfBge7CcTTXTTSF/ub.FupXtOA1A5a','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:11','2026-10-15 12:45:11'),(43,'mmv9j7bb65@example.org','$2b$04$HatM7HxSzSkF/gRrHPAzlOXfVnpKqDaUlJJBKy.tNkowM6EKpnPGu','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:12','2026-10-15 12:45:12'),(44,'mmv9j7bld7@example.org','$2b$04$aK3M3Enkdi5wt9CQ0O0zweAbFcNPsAy/mldnjxFHguL3C4LVfbSwe','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:12','2026-10-15 12:45:12'),(45,'mmv9j7c1rb@example.org','$2b$04$ptUHSEDtZGtqPvDvxPXP4OQAXHImyJ7YiIKeYiHp6VQeig/V0n6Im','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:13','2026-10-15 12:45:13'),(46,'mmv9j7ch0c@example.org','$2b$04$j4fKo/38z4ir5XJZBLLktuNLi.n3ub9tTAnvW7cXnuVX9T1uoqUHK','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:13','2026-10-15 12:45:13'),(47,'mmv9j7cxlf@example.org','$2b$04$FMF9dCQVKakwF1iKEVmQUOGmOpPx0he3yBg5zXgekGQ.b1TLFb5eW','Test Member','+1 555 0101',3,'suspended','audit',0,NULL,NULL,'2026-10-15 12:45:14','2026-10-15 12:45:14'),(48,'mmv9j7ddhi@example.org','$2b$04$4qgza3p9tW9Qh1nlLB.ij.LHqIuXbf5aQsvS4nzwyRa8dQIHM7tWG','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:14','2026-10-15 12:45:14'),(49,'smv9j7dmgm@example.org','$2b$04$Lni7Mh1C8BSMgsVG0Xzqhe9uWJGWKqdAx2gSv9FFIHuM7jws7yq2G','Walk In','555-0100',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:15','2026-10-15 12:45:15'),(50,'mmv9j7duzn@example.org','$2b$04$KSTmGW2huidHlE9AXJZMYO9J20A8fp2a37vSN3dJ.EwmUvsC7QHjS','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:15','2026-10-15 12:45:15'),(51,'mmv9j7e3cp@example.org','$2b$04$XSkGoKFJVAuWAQP5ZlwwCuLyiKRSFBNBTFB6TQfuovZInmp.P5SkG','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:15','2026-10-15 12:45:15'),(52,'mmv9j7ejar@example.org','$2b$04$6P.cLViEpD7tLawUQoZwcO6gQKe0dgEg2uil7PSTT/hjX8Po./k8K','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:16','2026-10-15 12:45:16'),(53,'mmv9j7fm75@example.org','$2b$04$0hDIhT4wvuPHRnq55jMfI.6rci4BAW3GxLVe4/AVs5Py4iZQ/k00S','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:17','2026-10-15 12:45:17'),(54,'mmv9j7fmp6@example.org','$2b$04$Xllpt52KHnKH/P8xTBzj9ukYiyiPZu0ypG.9oOT.c6k5JBohpraFq','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:17','2026-10-15 12:45:17'),(55,'mmv9j7fvz8@example.org','$2b$04$LNmLDmbGb9R1aoCGc3/Qzu1nEhR18WmI6OMKHj7DZYK2FL1t4fjN.','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:18','2026-10-15 12:45:18'),(56,'mmv9j7glbb@example.org','$2b$04$pIDJTqF5PzgxNCPqXkIVPeB4WyBd5Z5eUXPLCjE3QtDupmlOhnWtq','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:18','2026-10-15 12:45:18'),(57,'mmv9j7hew0@example.org','$2b$04$JbfAQLVjb5CZxVqk0lqvGe7Ff.PM2xU1FEglxNSmqeH5BelTFQIdu','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:20','2026-10-15 12:45:20'),(58,'mmv9j7hgj1@example.org','$2b$04$.AZ9IZuBrMLRhKQ/PHqtdukTeePj2vX38np9R2y/j/D7TxzD6ngc6','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:20','2026-10-15 12:45:20'),(59,'mmv9j7hhg7@example.org','$2b$04$ZADOYCke38itICB6dSKWkujI8gNlIaJi14Sw9Z3/VkErsmIpgSopG','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:20','2026-10-15 12:45:20'),(60,'mmv9j7hhw9@example.org','$2b$04$/mj5qevPVyE0pXswR8NtueB2uXRBpt6qEfKiNAxj7KALpf95Ye1Ta','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:20','2026-10-15 12:45:20'),(61,'mmv9j7hi7a@example.org','$2b$04$uB6grg/UzXhtfzIW5o2AN..NChwYMYRBcvqjYlKgMCelO4v1Rh7OS','Test Member','+1 555 0101',3,'active',NULL,0,NULL,'2026-10-15 12:45:20','2026-10-15 12:45:20','2026-10-15 12:45:20'),(62,'mmv9j7hiwb@example.org','$2b$04$HN6kiDgSPY8Fu2EQIu6T1eqbPJkX4xbNfvzIZjsW.pvJSkKec4wj2','Test Member','+1 555 0101',3,'active',NULL,0,NULL,'2026-10-15 12:45:20','2026-10-15 12:45:20','2026-10-15 12:45:20'),(63,'mmv9j7hjcc@example.org','$2b$04$qKDxVL30PMXOWRAMwyNC8.Eer3uAe4gODHb.jLyayCLl2.fD60clS','Test Member','+1 555 0101',3,'active',NULL,1,NULL,NULL,'2026-10-15 12:45:20','2026-10-15 12:45:20'),(64,'mmv9j7hjtd@example.org','$2b$04$95b/VI6VmM70y1HAK4GqyeIPt5arXR.ln0654qasO/kPMX5KPvjeO','Test Member','+1 555 0101',3,'active',NULL,0,NULL,'2026-10-15 12:45:20','2026-10-15 12:45:20','2026-10-15 12:45:20'),(65,'mmv9j7hkxe@example.org','$2b$04$XJqIHji7Mf.ko6khxwWXn.lPWq9.6HAv05w43khguBzNEAEcJV/y.','Test Member','+1 555 0101',3,'active',NULL,0,NULL,'2026-10-15 12:45:20','2026-10-15 12:45:20','2026-10-15 12:45:20'),(66,'mmv9j7hu2f@example.org','$2b$04$c7RVhfDDnCraNgLaIeMgeOnCNlbf4Xp2APb6zrZMF83eS4BmoEzgq','Test Member','+1 555 0101',3,'active',NULL,0,NULL,'2026-10-15 12:45:20','2026-10-15 12:45:20','2026-10-15 12:45:20'),(67,'mmv9j7hv1g@example.org','$2b$04$xE4FmnI2Z5CxAiOd1dfIce3b0PD.UrvbQ.wtwMjnp.w50lcIMmOuG','Test Member','+1 555 0101',3,'active',NULL,0,NULL,'2026-10-15 12:45:20','2026-10-15 12:45:20','2026-10-15 12:45:20'),(68,'mmv9j7ijo0@example.org','$2b$04$hgADlWT2FvFYXiG4bX8b1e3tzzf0Rot9q3wEjeDPv1xy8xD/p/pyC','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:21','2026-10-15 12:45:21'),(69,'mmv9j7iut1@example.org','$2b$04$HhJiBAbvVqC3UKw/7JL3/.9Fc/cBL64dNafqx.X1jGBmALxAMLpWa','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:21','2026-10-15 12:45:21'),(70,'mmv9j7j742@example.org','$2b$04$rGxrM6sNJfGvCwy7tNzdneCksXgkunuj33xlVWSoN2jIn.rByo0pS','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:22','2026-10-15 12:45:22'),(71,'mmv9j7jje3@example.org','$2b$04$XPzOyuvQ6qsv4aSEbivrYu80FnyZvMalrDW9hE.yPcizuwH19kRF.','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:22','2026-10-15 12:45:22'),(72,'mmv9j7jtv4@example.org','$2b$04$On.0dXq/20byxwX/SWO9JOdCFXGPZWcpb5KRFzCWBXw28SRZkydNa','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:23','2026-10-15 12:45:23'),(73,'mmv9j7jv95@example.org','$2b$04$yO7JYF6Rvy5IUHAsZSFKPeAkQQ7mzLf7LjYN5pMoSneGetAHw25Wi','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:23','2026-10-15 12:45:23'),(74,'mmv9j7kc86@example.org','$2b$04$7mLJepmzBty17Q4z5qjJGem.BN.xEhTpHpBF3l9mDZAo1fxeZrFrq','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:23','2026-10-15 12:45:23'),(75,'mmv9j7kna7@example.org','$2b$04$VQjW8fWH5YrWbrM8KUIPAu0MDDajtz0FumBgbguYxfXmsKpqJ5Yki','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:24','2026-10-15 12:45:24'),(76,'mmv9j7kys8@example.org','$2b$04$RJ2S0MrzNtTBvQTCMQXAheE/C2ZVFzysYZkgbbqquIklEo0udMFKS','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:24','2026-10-15 12:45:24'),(77,'mmv9j7kz79@example.org','$2b$04$EoDHaZoPw24rLZQR2dDlD.bNynq0n.ih7qRCtyUUFXTVykf.0jDgS','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:24','2026-10-15 12:45:24'),(78,'mmv9j7lga0@example.org','$2b$04$DXpOG.nlsaDSIwObQdSb2OhkRS9Jhv94gekY6lySp8LoUE/kKMMny','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:25','2026-10-15 12:45:25'),(79,'mmv9j7m0h2@example.org','$2b$04$qWf3PaZyViEYD4Rr8KtYGui3rFyqxn5N577Bbxn.4VXSbVaaXyejW','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:25','2026-10-15 12:45:25'),(80,'mmv9j7m0r3@example.org','$2b$04$dMwPiuQ4/wzlEQUIBDJxeuAsu4rGZNRN5lvf9zLgcyPs1azxIZPLe','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:25','2026-10-15 12:45:25'),(81,'lmv9j7mah5@x.co','$2b$04$0/.XmNf0a4xYW/gzlSdrfu3Hc/gAx/NCpvJwLqzSbqeUITmHnBM8u','Temp Lib',NULL,2,'suspended','audit',0,NULL,NULL,'2026-10-15 12:45:26','2026-10-15 12:45:26'),(82,'mmv9j7mr16@example.org','$2b$04$lDTZbkvJpxiCC2q34MqN3eWGtWAcFUUbVkY8/4iX28ZATFGlS2j.e','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:26','2026-10-15 12:45:26'),(83,'mmv9j7n2k0@example.org','$2b$04$010/eAlLMKZHKxRJXSuCZOypYg.gGqlS4lF1tR2XZ4E8rCWJpmPyG','Renamed Person','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:27','2026-10-15 12:45:27'),(84,'mmv9j7n4s1@example.org','$2b$04$ax9YSGNoWcI0cCVI/vT.fOBx4LZW6NqINvVrxjerbgb3bEnIPxNEK','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:27','2026-10-15 12:45:27'),(85,'mmv9j7n672@example.org','$2b$04$DF9lS4UsmOg7jq515HiJyuB/zM28BkhzEi763YfN3jBnxusph.B3W','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:27','2026-10-15 12:45:27'),(86,'mmv9j7n6n3@example.org','$2b$04$fsqI0wbQVxU0WnAbPv7rduJr/ergPB2n5WD/0JKY1zcxUTyQCllRm','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:27','2026-10-15 12:45:27'),(87,'mmv9j7n6w4@example.org','$2b$04$KPAvP9pwU5SiEK8zILj.L.iwB95zoOncsy2yT/qPz7yaQ2IKJ8lUS','Test Member','+1 555 0101',3,'active',NULL,0,NULL,NULL,'2026-10-15 12:45:27','2026-10-15 12:45:27'),(88,'mmv9j7ng25@example.org','$2b$04$7gVfR9jf/MajLPvWmb0pWOKl49ACgwI7kriebWn5VIfeEFI5iWv5G','Test Member','+1 555 0101',3,'active',NULL,0,NULL,'2026-10-15 12:45:27','2026-10-15 12:45:27','2026-10-15 12:45:27');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'library_management_test'
--

--
-- Dumping routines for database 'library_management_test'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-25 17:59:35
