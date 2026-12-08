-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: localhost    Database: cricket_universe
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
-- Current Database: `cricket_universe`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `cricket_universe` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `cricket_universe`;

--
-- Table structure for table `Department`
--

DROP TABLE IF EXISTS `Department`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Department` (
  `department_id` int NOT NULL,
  `department_name` varchar(100) NOT NULL,
  `location` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`department_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Department`
--

LOCK TABLES `Department` WRITE;
/*!40000 ALTER TABLE `Department` DISABLE KEYS */;
INSERT INTO `Department` VALUES (1,'IT','Hyderabad'),(2,'HR','Bangalore'),(3,'Finance','Chennai'),(4,'Marketing','Mumbai'),(5,'Operations','Pune'),(6,'Legal','Delhi');
/*!40000 ALTER TABLE `Department` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Employee`
--

DROP TABLE IF EXISTS `Employee`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Employee` (
  `employee_id` int NOT NULL,
  `employee_name` varchar(100) NOT NULL,
  `manager_id` int DEFAULT NULL,
  `department_id` int DEFAULT NULL,
  `salary` decimal(10,2) DEFAULT NULL,
  `age` int DEFAULT NULL,
  PRIMARY KEY (`employee_id`),
  KEY `fk_employee_department` (`department_id`),
  KEY `fk_employee_manager` (`manager_id`),
  CONSTRAINT `fk_employee_department` FOREIGN KEY (`department_id`) REFERENCES `Department` (`department_id`),
  CONSTRAINT `fk_employee_manager` FOREIGN KEY (`manager_id`) REFERENCES `Employee` (`employee_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Employee`
--

LOCK TABLES `Employee` WRITE;
/*!40000 ALTER TABLE `Employee` DISABLE KEYS */;
INSERT INTO `Employee` VALUES (101,'John',NULL,1,90000.00,40),(102,'Alice',101,1,75000.00,32),(103,'Bob',101,1,70000.00,30),(104,'David',101,2,65000.00,35),(105,'Emma',104,2,60000.00,28),(106,'Michael',NULL,3,85000.00,38),(107,'Sophia',106,3,72000.00,31),(108,'Daniel',106,3,68000.00,29),(109,'Olivia',101,4,55000.00,26),(110,'James',101,1,50000.00,24),(111,'Robert',NULL,5,80000.00,42),(112,'Grace',NULL,NULL,45000.00,25),(113,'Abhi',101,1,90000.00,35),(114,'Anil',101,3,85000.00,34);
/*!40000 ALTER TABLE `Employee` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `EmployeeProject`
--

DROP TABLE IF EXISTS `EmployeeProject`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `EmployeeProject` (
  `employee_id` int NOT NULL,
  `project_id` int NOT NULL,
  `assigned_date` date DEFAULT NULL,
  PRIMARY KEY (`employee_id`,`project_id`),
  KEY `fk_ep_project` (`project_id`),
  CONSTRAINT `fk_ep_employee` FOREIGN KEY (`employee_id`) REFERENCES `Employee` (`employee_id`),
  CONSTRAINT `fk_ep_project` FOREIGN KEY (`project_id`) REFERENCES `Project` (`project_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `EmployeeProject`
--

LOCK TABLES `EmployeeProject` WRITE;
/*!40000 ALTER TABLE `EmployeeProject` DISABLE KEYS */;
INSERT INTO `EmployeeProject` VALUES (101,201,'2026-01-10'),(102,201,'2026-01-15'),(102,202,'2026-02-10'),(103,201,'2026-02-01'),(103,202,'2026-02-15'),(104,203,'2026-01-20'),(105,203,'2026-02-05'),(106,204,'2026-01-25'),(106,206,'2026-03-10'),(107,204,'2026-02-10'),(108,206,'2026-03-15'),(109,205,'2026-03-05'),(110,202,'2026-03-01');
/*!40000 ALTER TABLE `EmployeeProject` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Project`
--

DROP TABLE IF EXISTS `Project`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Project` (
  `project_id` int NOT NULL,
  `project_name` varchar(100) NOT NULL,
  `department_id` int DEFAULT NULL,
  PRIMARY KEY (`project_id`),
  KEY `fk_project_department` (`department_id`),
  CONSTRAINT `fk_project_department` FOREIGN KEY (`department_id`) REFERENCES `Department` (`department_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Project`
--

LOCK TABLES `Project` WRITE;
/*!40000 ALTER TABLE `Project` DISABLE KEYS */;
INSERT INTO `Project` VALUES (201,'E-Commerce Platform',1),(202,'Mobile Application',1),(203,'Recruitment System',2),(204,'Financial Reporting',3),(205,'Marketing Campaign',4),(206,'Internal Audit',3),(207,'Legal Compliance',6);
/*!40000 ALTER TABLE `Project` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `appointments`
--

DROP TABLE IF EXISTS `appointments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `appointments` (
  `id` int NOT NULL,
  `scheduled_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `appointments`
--

LOCK TABLES `appointments` WRITE;
/*!40000 ALTER TABLE `appointments` DISABLE KEYS */;
INSERT INTO `appointments` VALUES (1,'2026-08-01 14:30:00');
/*!40000 ALTER TABLE `appointments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `audit_countries`
--

DROP TABLE IF EXISTS `audit_countries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_countries` (
  `audit_id` int NOT NULL AUTO_INCREMENT,
  `operation` enum('INSERT','UPDATE','DELETE') NOT NULL,
  `record_id` varchar(20) NOT NULL,
  `old_name` varchar(100) DEFAULT NULL,
  `new_name` varchar(100) DEFAULT NULL,
  `old_captain` varchar(100) DEFAULT NULL,
  `new_captain` varchar(100) DEFAULT NULL,
  `old_coach` varchar(100) DEFAULT NULL,
  `new_coach` varchar(100) DEFAULT NULL,
  `old_world_cups_won` int DEFAULT NULL,
  `new_world_cups_won` int DEFAULT NULL,
  `changed_by` varchar(255) DEFAULT 'system',
  `changed_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`audit_id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_countries`
--

LOCK TABLES `audit_countries` WRITE;
/*!40000 ALTER TABLE `audit_countries` DISABLE KEYS */;
INSERT INTO `audit_countries` VALUES (1,'UPDATE','aus','Australia','Australia','Pat Cummins','Pat Cummins','Andrew McDonald','Andrew McDonald',6,6,'system','2026-07-01 13:43:13'),(2,'INSERT','test-jdbc',NULL,'TestLand',NULL,'Test Captain',NULL,'Test Coach',NULL,0,'system','2026-07-01 14:31:21'),(3,'UPDATE','test-jdbc','TestLand','TestLand','Test Captain','New Captain','Test Coach','Test Coach',0,1,'system','2026-07-01 14:31:21'),(4,'DELETE','test-jdbc','TestLand',NULL,'New Captain',NULL,'Test Coach',NULL,1,NULL,'system','2026-07-01 14:31:21'),(5,'INSERT','test-jdbc',NULL,'TestLand',NULL,'Test Captain',NULL,'Test Coach',NULL,0,'system','2026-07-01 14:31:33'),(6,'UPDATE','test-jdbc','TestLand','TestLand','Test Captain','New Captain','Test Coach','Test Coach',0,1,'system','2026-07-01 14:31:33'),(7,'DELETE','test-jdbc','TestLand',NULL,'New Captain',NULL,'Test Coach',NULL,1,NULL,'system','2026-07-01 14:31:33'),(8,'INSERT','tst',NULL,'Testland',NULL,NULL,NULL,NULL,NULL,0,'system','2026-07-01 18:42:45'),(9,'UPDATE','tst','Testland','Testland Updated',NULL,NULL,NULL,NULL,0,1,'system','2026-07-01 18:42:45'),(10,'DELETE','tst','Testland Updated',NULL,NULL,NULL,NULL,NULL,1,NULL,'system','2026-07-01 18:42:45'),(11,'INSERT','tst',NULL,'Testland',NULL,NULL,NULL,NULL,NULL,0,'system','2026-07-01 19:03:13'),(12,'DELETE','tst','Testland',NULL,NULL,NULL,NULL,NULL,0,NULL,'system','2026-07-01 19:03:13'),(13,'INSERT','tst',NULL,'Testland',NULL,NULL,NULL,NULL,NULL,0,'system','2026-07-01 19:06:31'),(14,'UPDATE','tst','Testland','Testland Updated',NULL,NULL,NULL,NULL,0,1,'system','2026-07-01 19:06:31'),(15,'DELETE','tst','Testland Updated',NULL,NULL,NULL,NULL,NULL,1,NULL,'system','2026-07-01 19:06:31');
/*!40000 ALTER TABLE `audit_countries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `audit_cricketers`
--

DROP TABLE IF EXISTS `audit_cricketers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_cricketers` (
  `audit_id` int NOT NULL AUTO_INCREMENT,
  `operation` enum('INSERT','UPDATE','DELETE') NOT NULL,
  `record_id` varchar(100) NOT NULL,
  `old_name` varchar(100) DEFAULT NULL,
  `new_name` varchar(100) DEFAULT NULL,
  `old_team_id` varchar(60) DEFAULT NULL,
  `new_team_id` varchar(60) DEFAULT NULL,
  `old_role` varchar(60) DEFAULT NULL,
  `new_role` varchar(60) DEFAULT NULL,
  `old_runs` int DEFAULT NULL,
  `new_runs` int DEFAULT NULL,
  `old_wickets` int DEFAULT NULL,
  `new_wickets` int DEFAULT NULL,
  `changed_by` varchar(255) DEFAULT 'system',
  `changed_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`audit_id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_cricketers`
--

LOCK TABLES `audit_cricketers` WRITE;
/*!40000 ALTER TABLE `audit_cricketers` DISABLE KEYS */;
/*!40000 ALTER TABLE `audit_cricketers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `audit_leagues`
--

DROP TABLE IF EXISTS `audit_leagues`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_leagues` (
  `audit_id` int NOT NULL AUTO_INCREMENT,
  `operation` enum('INSERT','UPDATE','DELETE') NOT NULL,
  `record_id` varchar(60) NOT NULL,
  `old_name` varchar(200) DEFAULT NULL,
  `new_name` varchar(200) DEFAULT NULL,
  `old_country_id` varchar(20) DEFAULT NULL,
  `new_country_id` varchar(20) DEFAULT NULL,
  `old_format` varchar(20) DEFAULT NULL,
  `new_format` varchar(20) DEFAULT NULL,
  `changed_by` varchar(255) DEFAULT 'system',
  `changed_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`audit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_leagues`
--

LOCK TABLES `audit_leagues` WRITE;
/*!40000 ALTER TABLE `audit_leagues` DISABLE KEYS */;
/*!40000 ALTER TABLE `audit_leagues` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `audit_teams`
--

DROP TABLE IF EXISTS `audit_teams`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_teams` (
  `audit_id` int NOT NULL AUTO_INCREMENT,
  `operation` enum('INSERT','UPDATE','DELETE') NOT NULL,
  `record_id` varchar(60) NOT NULL,
  `old_name` varchar(200) DEFAULT NULL,
  `new_name` varchar(200) DEFAULT NULL,
  `old_league_id` varchar(60) DEFAULT NULL,
  `new_league_id` varchar(60) DEFAULT NULL,
  `old_captain` varchar(100) DEFAULT NULL,
  `new_captain` varchar(100) DEFAULT NULL,
  `old_titles` int DEFAULT NULL,
  `new_titles` int DEFAULT NULL,
  `changed_by` varchar(255) DEFAULT 'system',
  `changed_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`audit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_teams`
--

LOCK TABLES `audit_teams` WRITE;
/*!40000 ALTER TABLE `audit_teams` DISABLE KEYS */;
/*!40000 ALTER TABLE `audit_teams` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bad_settings`
--

DROP TABLE IF EXISTS `bad_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bad_settings` (
  `id_val` int NOT NULL AUTO_INCREMENT,
  `setting_key` varchar(100) DEFAULT NULL,
  `setting_value` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`id_val`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bad_settings`
--

LOCK TABLES `bad_settings` WRITE;
/*!40000 ALTER TABLE `bad_settings` DISABLE KEYS */;
INSERT INTO `bad_settings` VALUES (1,NULL,'test_value');
/*!40000 ALTER TABLE `bad_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `countries`
--

DROP TABLE IF EXISTS `countries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `countries` (
  `id` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `short_name` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `flag` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `background` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `established` int DEFAULT NULL,
  `world_cups_won` int DEFAULT '0',
  `board` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `coach` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `captain` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `famous_players` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `countries`
--

LOCK TABLES `countries` WRITE;
/*!40000 ALTER TABLE `countries` DISABLE KEYS */;
INSERT INTO `countries` VALUES ('aus','Australia','AUS','🇦🇺','Australia is the most successful team in ICC Cricket World Cup history, having lifted the trophy a record six times (1987, 1999, 2003, 2007, 2015, and 2023). Cricket Australia oversees a rich domestic structure that includes the Sheffield Shield (First-Class), the Big Bash League (T20), and the Marsh Cup (List-A). The Australians are renowned for their aggressive brand of cricket, a formidable fast-bowling tradition, and a culture of producing world-class talent generation after generation. The Baggy Green cap remains one of the most coveted symbols in international sport.','/images/countries/australia-bg.jpg',1905,6,'Cricket Australia','Andrew McDonald','Pat Cummins','[\"Don Bradman\", \"Shane Warne\", \"Glenn McGrath\", \"Ricky Ponting\", \"Adam Gilchrist\", \"Steve Waugh\", \"Matthew Hayden\", \"Brett Lee\"]','2026-07-01 11:25:30','2026-07-01 11:25:30'),('eng','England','ENG','🏴󠁧󠁢󠁥󠁮󠁧󠁿','England is the birthplace of cricket — the sport was codified here in the 18th century, and the Laws of Cricket are still maintained by the MCC at Lord\'s in London. England have won the ICC Cricket World Cup three times: the 1979 Women\'s World Cup, the 2017 Women\'s World Cup, and a thrilling men\'s title in 2019 decided by a Super Over at Lord\'s. Under Ben Stokes and Brendon McCullum, England embraced \"Bazball\" — a positive, attacking approach that has revitalised Test cricket. The County Championship, spanning 18 counties, is one of the oldest and most competitive domestic structures in world cricket.','/images/countries/england-bg.jpg',1877,3,'ECB','Brendon McCullum','Ben Stokes','[\"W.G. Grace\", \"Ian Botham\", \"Alastair Cook\", \"Andrew Flintoff\", \"James Anderson\", \"Kevin Pietersen\", \"Graeme Swann\", \"Joe Root\"]','2026-07-01 11:25:30','2026-07-01 11:25:30'),('ind','India','IND','🇮🇳','India is the most powerful nation in world cricket, home to the Board of Control for Cricket in India (BCCI) — the richest cricket board on the planet. The Indian Premier League (IPL), launched in 2008, revolutionised franchise cricket globally and made India the financial epicentre of the sport. The Men in Blue have won the ICC Cricket World Cup twice (1983 and 2011), and captured the T20 World Cup twice (2007 and 2024). With a fanbase surpassing a billion passionate supporters, every Indian match is a national event watched by millions across continents.','/images/countries/india-bg.jpg',1928,2,'BCCI','Gautam Gambhir','Rohit Sharma','[\"Sachin Tendulkar\", \"Rahul Dravid\", \"Sourav Ganguly\", \"Anil Kumble\", \"MS Dhoni\", \"Virat Kohli\", \"Kapil Dev\", \"Sunil Gavaskar\"]','2026-07-01 11:25:30','2026-07-01 11:25:30'),('nz','New Zealand','NZ','🇳🇿','New Zealand — the Black Caps — punch well above their weight for a nation of just five million people and are widely regarded as the most sporting team in world cricket. New Zealand Cricket (NZC) administers the game through the Plunket Shield, Ford Trophy, and Super Smash competitions. The Black Caps reached back-to-back ICC final appearances, winning the inaugural World Test Championship in 2021 by defeating India at Southampton. Under former captain Kane Williamson the team built an enduring reputation for disciplined, high-quality cricket and exemplary sportsmanship on the global stage.','/images/countries/new-zealand-bg.jpg',1894,0,'NZC','Gary Stead','Kane Williamson','[\"Richard Hadlee\", \"Martin Crowe\", \"Stephen Fleming\", \"Daniel Vettori\", \"Brendon McCullum\", \"Kane Williamson\", \"Ross Taylor\", \"Trent Boult\"]','2026-07-01 11:25:30','2026-07-01 11:25:30'),('pak','Pakistan','PAK','🇵🇰','Pakistan is one of the most exciting and unpredictable teams in world cricket, a side capable of beating anyone on any given day. The Pakistan Cricket Board (PCB) governs the sport in a country where cricket is a unifying national passion. Pakistan\'s finest hour came in the 1992 ICC Cricket World Cup, where Imran Khan led a spirited comeback campaign to lift the trophy in Melbourne. The Pakistan Super League (PSL), launched in 2016, has grown into a major T20 franchise competition, developing emerging domestic talent alongside global stars.','/images/countries/pakistan-bg.jpg',1948,1,'PCB','Gary Kirsten','Babar Azam','[\"Imran Khan\", \"Wasim Akram\", \"Waqar Younis\", \"Javed Miandad\", \"Inzamam-ul-Haq\", \"Shoaib Akhtar\", \"Younis Khan\", \"Shahid Afridi\"]','2026-07-01 12:26:22','2026-07-01 12:26:22'),('sa','South Africa','SA','🇿🇦','South Africa — the Proteas — are perennial World Cup contenders who have narrowly missed ICC trophy glory on multiple occasions, most memorably in the dramatic 1999 semi-final tie against Australia. Cricket South Africa (CSA) reintegrated the national team into international cricket in 1992 after the end of apartheid-era isolation. The country boasts exceptional fast-bowling talent, powerful batting depth, and a fiercely competitive domestic structure. The SA20 franchise league, launched in January 2023, has rapidly become one of the most watched T20 competitions in the world.','/images/countries/south-africa-bg.jpg',1909,0,'CSA','Shukri Conrad','Temba Bavuma','[\"Graeme Pollock\", \"Barry Richards\", \"Allan Donald\", \"Hansie Cronje\", \"Shaun Pollock\", \"Jacques Kallis\", \"AB de Villiers\", \"Dale Steyn\"]','2026-07-01 11:25:30','2026-07-01 11:25:30'),('sri-lanka','Sri Lanka','SL','🏳️','','',1990,1,'SLB','S Jayasurya','Dasun Shanaka','[\"S Jayasurya\", \"K Sangakkara\", \"M Jayawardane\", \"C Vaas\", \"M Muralidharan\"]','2026-07-01 12:03:24','2026-07-01 12:03:24');
/*!40000 ALTER TABLE `countries` ENABLE KEYS */;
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
/*!50003 CREATE*/ /*!50017 DEFINER=`abhig`@`localhost`*/ /*!50003 TRIGGER `trg_countries_after_insert` AFTER INSERT ON `countries` FOR EACH ROW BEGIN
    INSERT INTO audit_countries (operation, record_id, new_name, new_captain, new_coach, new_world_cups_won)
    VALUES ('INSERT', NEW.id, NEW.name, NEW.captain, NEW.coach, NEW.world_cups_won);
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
/*!50003 CREATE*/ /*!50017 DEFINER=`abhig`@`localhost`*/ /*!50003 TRIGGER `trg_countries_after_update` AFTER UPDATE ON `countries` FOR EACH ROW BEGIN
    INSERT INTO audit_countries (operation, record_id, old_name, new_name, old_captain, new_captain,
                                 old_coach, new_coach, old_world_cups_won, new_world_cups_won)
    VALUES ('UPDATE', NEW.id, OLD.name, NEW.name, OLD.captain, NEW.captain,
            OLD.coach, NEW.coach, OLD.world_cups_won, NEW.world_cups_won);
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
/*!50003 CREATE*/ /*!50017 DEFINER=`abhig`@`localhost`*/ /*!50003 TRIGGER `trg_countries_after_delete` AFTER DELETE ON `countries` FOR EACH ROW BEGIN
    INSERT INTO audit_countries (operation, record_id, old_name, old_captain, old_coach, old_world_cups_won)
    VALUES ('DELETE', OLD.id, OLD.name, OLD.captain, OLD.coach, OLD.world_cups_won);
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `countriesTest`
--

DROP TABLE IF EXISTS `countriesTest`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `countriesTest` (
  `code` char(2) DEFAULT NULL,
  `name` varchar(950) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `countriesTest`
--

LOCK TABLES `countriesTest` WRITE;
/*!40000 ALTER TABLE `countriesTest` DISABLE KEYS */;
INSERT INTO `countriesTest` VALUES ('US','United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States '),('IN','India');
/*!40000 ALTER TABLE `countriesTest` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `countriesTest3`
--

DROP TABLE IF EXISTS `countriesTest3`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `countriesTest3` (
  `code` char(200) DEFAULT NULL,
  `name` varchar(15950) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `countriesTest3`
--

LOCK TABLES `countriesTest3` WRITE;
/*!40000 ALTER TABLE `countriesTest3` DISABLE KEYS */;
INSERT INTO `countriesTest3` VALUES ('US','United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States United States '),('IN','India');
/*!40000 ALTER TABLE `countriesTest3` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cricketers`
--

DROP TABLE IF EXISTS `cricketers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cricketers` (
  `id` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `team_id` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `country` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role` enum('Batsman','Bowler','All-rounder','Wicketkeeper-Batsman','Wicketkeeper') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Batsman',
  `batting_style` enum('Right-handed','Left-handed') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Right-handed',
  `bowling_style` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `age` int DEFAULT NULL,
  `matches` int DEFAULT '0',
  `runs` int DEFAULT '0',
  `wickets` int DEFAULT '0',
  `description` text COLLATE utf8mb4_unicode_ci,
  `image` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `team_id` (`team_id`),
  CONSTRAINT `cricketers_ibfk_1` FOREIGN KEY (`team_id`) REFERENCES `teams` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cricketers`
--

LOCK TABLES `cricketers` WRITE;
/*!40000 ALTER TABLE `cricketers` DISABLE KEYS */;
INSERT INTO `cricketers` VALUES ('ab-de-villiers-rcb','rcb','AB de Villiers','South Africa','Wicketkeeper-Batsman','Right-handed','Right-arm medium',40,184,5162,0,'AB de Villiers — \'Mr 360\' — is widely regarded as one of the greatest batsmen to ever play the game. Capable of playing any shot to any part of the ground, ABD played for RCB from 2011 to 2021, forming one of cricket\'s most devastating batting partnerships with Virat Kohli. Retired since 2021, his RCB legacy is unmatched.','/images/players/ab-de-villiers.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('alex-hales-iu','islamabad-united','Alex Hales','England','Batsman','Right-handed','Right-arm medium',35,70,2030,0,'Alex Hales is an aggressive right-handed opening batsman and one of the most prolific run-scorers in T20 franchise cricket worldwide. His partnership with Shadab Khan helped Islamabad United win the 2023 PSL title. Hales brings unmatched powerplay destruction with towering sixes over long-on and the ability to set the tempo from the first ball.','/images/players/alex-hales.jpg','2026-07-01 12:26:22','2026-07-01 12:26:22'),('andre-russell-kkr','kkr','Andre Russell','West Indies','All-rounder','Right-handed','Right-arm fast-medium',36,119,3006,110,'Andre Russell is one of the most feared match-winners in T20 cricket — an extraordinarily powerful batsman who can hit sixes off any bowler, and a right-arm pacer who generates genuine pace. \'Dre Russ\' single-handedly won numerous matches for KKR from seemingly impossible situations.','/images/players/andre-russell.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('andrew-tye-ps','perth-scorchers','Andrew Tye','Australia','Bowler','Right-handed','Right-arm medium-fast',37,85,120,105,'Andrew Tye is one of the BBL\'s most experienced and crafty death bowlers, renowned for his knuckleball, slower ball, and well-disguised variations that consistently outfox batsmen in the final overs. He was the BBL\'s leading wicket-taker on multiple occasions and a mainstay of Perth Scorchers\' dominant bowling attack across title campaigns.','/images/players/andrew-tye.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('ashton-turner-ps','perth-scorchers','Ashton Turner','Australia','Batsman','Right-handed','Right-arm off-break',31,88,2200,22,'Ashton Turner is the captain of Perth Scorchers and a charismatic attacking middle-order batsman, who became a household name after his astonishing 84 off 43 balls to help Australia chase 359 against India in 2019. Under Turner the Scorchers have maintained their status as one of the BBL\'s most consistent sides.','/images/players/ashton-turner.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('babar-azam-kk','karachi-kings','Babar Azam','Pakistan','Batsman','Right-handed','Right-arm medium',29,95,2913,0,'Babar Azam is Pakistan\'s premier batsman and a former top-ranked batsman across all three formats simultaneously — a rare feat in international cricket. Known for his classical elegance and ability to build innings under pressure, Babar is the backbone of both Pakistan and Karachi Kings. His cover drive is considered one of the most aesthetically pleasing shots in contemporary cricket.','/images/players/babar-azam.jpg','2026-07-01 12:26:22','2026-07-01 12:26:22'),('bhuvneshwar-kumar-srh','srh','Bhuvneshwar Kumar','India','Bowler','Right-handed','Right-arm medium-fast',34,162,475,181,'Bhuvneshwar Kumar is one of the greatest swing bowlers in Indian cricket history, moving the ball both ways with pinpoint accuracy. A foundational player for SRH since their inception, Bhuvi is especially effective in the powerplay and death overs. He is also a capable lower-order batsman who has rescued India in several tight finishes.','/images/players/bhuvneshwar-kumar.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('dan-christian-ss','sydney-sixers','Dan Christian','Australia','All-rounder','Right-handed','Right-arm medium-fast',41,130,1820,110,'Dan Christian is a veteran T20 franchise all-rounder who has played in cricket leagues around the world, earning a reputation as one of the most reliable death bowlers and hard-hitting lower-order batsmen. His death-over economy rate is among the best in BBL history and his vast experience is a key leadership resource for the Sixers.','/images/players/dan-christian.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('deepak-chahar-csk','csk','Deepak Chahar','India','Bowler','Right-handed','Right-arm medium-fast',31,75,280,78,'Deepak Chahar is one of the most skilful powerplay bowlers in T20 cricket, renowned for swinging the new ball both ways. He is the only Indian bowler to take a hat-trick in T20 Internationals — his 6/7 against Bangladesh in 2019 remains the best T20I bowling figures by any Indian. His lower-order batting contributions are also invaluable for CSK.','/images/players/deepak-chahar.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('faf-du-plessis-rcb','rcb','Faf du Plessis','South Africa','Batsman','Right-handed','Right-arm medium',40,119,3415,0,'Faf du Plessis is one of South Africa\'s finest modern batsmen, bringing elegance, experience, and match-winning ability to RCB as their captain. Known for his impeccable timing and 360-degree cricket, du Plessis was the key leader in RCB\'s long-awaited IPL title triumph.','/images/players/faf-du-plessis.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('fakhar-zaman-lq','lahore-qalandars','Fakhar Zaman','Pakistan','Batsman','Left-handed','Right-arm medium',34,83,2307,0,'Fakhar Zaman is one of Pakistan\'s most explosive and popular opening batsmen, famous for his high-risk, high-reward approach. He scored Pakistan\'s first-ever ODI double century (210* against Zimbabwe in 2018) and is a consistent powerplay threat for Lahore Qalandars. Fakhar uses strong wrists to produce unusual and powerful shots from virtually any delivery.','/images/players/fakhar-zaman.jpg','2026-07-01 12:26:22','2026-07-01 12:26:22'),('glenn-maxwell-rcb','rcb','Glenn Maxwell','Australia','All-rounder','Right-handed','Right-arm off-break',36,115,2607,35,'Glenn Maxwell is one of cricket\'s most destructive and innovative batsmen. The \'Big Show\' is most famous for his remarkable 201* against Afghanistan at the 2023 ODI World Cup — scored while cramping — widely hailed as one of the greatest ODI innings ever. He brings explosive, unconventional batting and useful off-spin to RCB.','/images/players/glenn-maxwell.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('glenn-maxwell-stars','melbourne-stars','Glenn Maxwell','Australia','All-rounder','Right-handed','Right-arm off-break',36,80,2105,48,'Glenn Maxwell is the Melbourne Stars\' captain and most high-profile star, widely considered one of the most entertaining cricketers in the world due to his extraordinary range of unconventional shots. Despite the Stars\' title drought, Maxwell consistently delivers explosive performances at the MCG — one of the most iconic venues in world sport.','/images/players/glenn-maxwell-stars.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('hardik-pandya-mi','mi','Hardik Pandya','India','All-rounder','Right-handed','Right-arm fast-medium',31,115,2100,65,'Hardik Pandya is one of the most impactful all-rounders in world T20 cricket — a destructive middle-order batsman capable of clearing the largest grounds, and a sharp right-arm pacer who can bowl at 140+ km/h. He played a pivotal role in India\'s 2024 T20 World Cup triumph with vital bowling contributions in the final.','/images/players/hardik-pandya.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('heinrich-klaasen-srh','srh','Heinrich Klaasen','South Africa','Wicketkeeper-Batsman','Right-handed','Right-arm medium',33,55,1788,0,'Heinrich Klaasen is one of the most explosive middle-order finishers in T20 cricket. He scored a brilliant century as part of SRH\'s record-breaking 287/3 in the 2024 IPL. He also produced a spectacular 76 off 52 balls for South Africa against India in the 2024 T20 World Cup semi-final, nearly pulling off an impossible chase.','/images/players/heinrich-klaasen.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('hilton-cartwright-stars','melbourne-stars','Hilton Cartwright','Australia','All-rounder','Right-handed','Right-arm fast-medium',31,65,1380,42,'Hilton Cartwright is a reliable and consistent all-rounder for Melbourne Stars, providing valuable middle-order batting depth and economical fast-medium bowling through the middle overs. Born in Zimbabwe and raised in Western Australia, Cartwright has represented Australia internationally and is a technically sound contributor across both departments.','/images/players/hilton-cartwright.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('imad-wasim-kk','karachi-kings','Imad Wasim','Pakistan','All-rounder','Left-handed','Left-arm orthodox spin',35,90,1210,85,'Imad Wasim is a vital cog in Karachi Kings\' line-up as a left-arm spinner highly effective in T20 cricket and a capable left-handed middle-order batsman. He was Karachi Kings\' captain when they won the PSL title in 2020, bringing calm tactical leadership to the franchise.','/images/players/imad-wasim.jpg','2026-07-01 12:26:22','2026-07-01 12:26:22'),('jasprit-bumrah-mi','mi','Jasprit Bumrah','India','Bowler','Right-handed','Right-arm fast',30,120,56,145,'Jasprit Bumrah is widely considered the best fast bowler in the world across all formats, remarkable for his unorthodox action, yorker accuracy, and sharp pace from a short run-up. He consistently leads India\'s pace attack across Tests, ODIs, and T20Is and was named Player of the Series in the 2024 India tour of Australia.','/images/players/jasprit-bumrah.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('josh-hazlewood-ss','sydney-sixers','Josh Hazlewood','Australia','Bowler','Right-handed','Right-arm fast-medium',33,50,45,68,'Josh Hazlewood is one of Australia\'s most consistent pace bowlers, known for impeccable line and length and the ability to swing the ball relentlessly. A key part of Australia\'s feared pace trio alongside Cummins and Starc, Hazlewood brings T20 expertise to Sydney Sixers with tight spells in both the powerplay and at the death.','/images/players/josh-hazlewood.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('marcus-stoinis-stars','melbourne-stars','Marcus Stoinis','Australia','All-rounder','Right-handed','Right-arm fast-medium',34,90,2420,72,'Marcus Stoinis is a powerful right-handed all-rounder equally at home opening or finishing an innings. His exceptional athleticism in the field complements his aggressive batting and useful right-arm seam bowling. His partnership with Maxwell provides Melbourne Stars with their most potent batting threat.','/images/players/marcus-stoinis.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('mitchell-marsh-ps','perth-scorchers','Mitchell Marsh','Australia','All-rounder','Right-handed','Right-arm fast-medium',32,72,1780,48,'Mitchell Marsh is one of Australia\'s premier T20 all-rounders — a powerful right-hand batsman and useful right-arm seam bowler who delivers match-winning performances. He is consistently one of the most impactful batsmen in the BBL for Perth Scorchers and was a key contributor to Australia\'s multiple ICC title campaigns.','/images/players/mitchell-marsh.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('moises-henriques-ss','sydney-sixers','Moises Henriques','Australia','All-rounder','Right-handed','Right-arm medium-fast',37,110,2380,95,'Moises Henriques is the experienced captain and heartbeat of Sydney Sixers, having played for the franchise since the very first BBL season. A versatile right-hand bat and medium-pacer, Henriques led the Sixers to back-to-back titles in BBL|09 and BBL|10. His calm leadership and ability to contribute in both departments make him one of the BBL\'s most reliable performers.','/images/players/moises-henriques.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('ms-dhoni-csk','csk','MS Dhoni','India','Wicketkeeper-Batsman','Right-handed','Right-arm medium',43,250,5082,0,'Mahendra Singh Dhoni is widely regarded as one of the greatest captains and finishers in cricket history. The \'Captain Cool\' led India to three ICC trophies (2007 T20 WC, 2011 ODI WC, 2013 Champions Trophy) and CSK to five IPL titles. Renowned for his helicopter shot, ice-cold temperament under pressure, and lightning-fast stumpings, Dhoni is an icon of the modern game.','/images/players/ms-dhoni.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('naseem-shah-iu','islamabad-united','Naseem Shah','Pakistan','Bowler','Right-handed','Right-arm fast',21,40,88,47,'Naseem Shah is one of Pakistan\'s brightest fast-bowling prospects, possessing genuine raw pace at just 21 and an ability to nip the ball off the pitch. He famously hit two sixes off the last two balls to win an Asia Cup match for Pakistan against Afghanistan in 2022, and continues to develop rapidly for Islamabad United in the PSL.','/images/players/naseem-shah.jpg','2026-07-01 12:26:22','2026-07-01 12:26:22'),('pat-cummins-srh','srh','Pat Cummins','Australia','Bowler','Right-handed','Right-arm fast',31,45,280,56,'Pat Cummins is the captain of both Australia and SRH, and the world\'s top-ranked Test bowler. He holds the record for the highest IPL auction price — fetching Rs 20.5 crore in 2024. He delivers crucial wickets in powerplay and death phases with ice-cool consistency and genuine express pace.','/images/players/pat-cummins.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('rashid-khan-lq','lahore-qalandars','Rashid Khan','Afghanistan','All-rounder','Right-handed','Right-arm leg-break',25,110,1050,158,'Rashid Khan is arguably the best T20 bowler in the world, a right-arm leg-spinner who bowls with exceptional accuracy, sharp turn, and his googly at near-medium pace without any visible change in action. Playing in seven global T20 leagues, Rashid is a prized asset in franchise cricket worldwide and Afghanistan\'s talisman across all formats.','/images/players/rashid-khan.jpg','2026-07-01 12:26:22','2026-07-01 12:26:22'),('ravindra-jadeja-csk','csk','Ravindra Jadeja','India','All-rounder','Left-handed','Left-arm orthodox spin',35,230,2692,132,'Ravindra Jadeja is one of the most complete cricketers of his generation — a hard-hitting left-hand bat, reliable left-arm spinner, and one of the finest fielders in the history of the game. A key pillar of both CSK and the Indian national team across all formats, \'Sir Jadeja\' (as fans call him) is known for his relentless work-rate and match-winning lower-order cameos.','/images/players/ravindra-jadeja.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('rohit-sharma-mi','mi','Rohit Sharma','India','Batsman','Right-handed','Right-arm off-break',37,243,6211,15,'Rohit Sharma is India\'s Test and ODI captain and the most prolific run-scorer in IPL history with over 6,000 runs. Known as the \'Hitman\', Rohit is renowned for his effortless timing and powerful square cuts. He is the only batsman to have scored three ODI double hundreds and led Mumbai Indians to five IPL titles.','/images/players/rohit-sharma.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('ruturaj-gaikwad-csk','csk','Ruturaj Gaikwad','India','Batsman','Right-handed','Right-arm off-break',27,80,2520,0,'Ruturaj Gaikwad is one of India\'s most exciting young batsmen, named the IPL\'s best young cricketer multiple times for his stylish, elegant technique. The CSK captain scored an outstanding 583 runs in the 2021 IPL season to win the Orange Cap, and has since established himself as a key figure in India\'s white-ball future.','/images/players/ruturaj-gaikwad.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('shadab-khan-iu','islamabad-united','Shadab Khan','Pakistan','All-rounder','Right-handed','Right-arm leg-break',25,80,1102,92,'Shadab Khan is the captain of Islamabad United and Pakistan\'s premier leg-spin all-rounder. A genuine wicket-taker at any stage of a T20 innings, Shadab combines sharp leg-break and googly variations with hard-hitting lower-order batting. He was instrumental in both of Islamabad United\'s PSL title-winning campaigns.','/images/players/shadab-khan.jpg','2026-07-01 12:26:22','2026-07-01 12:26:22'),('shaheen-afridi-lq','lahore-qalandars','Shaheen Shah Afridi','Pakistan','Bowler','Left-handed','Left-arm fast',24,55,125,72,'Shaheen Shah Afridi is Pakistan\'s most fearsome fast bowler and one of the premier left-arm pacers in world cricket. At just 24, he has already established himself as a match-winner in all three formats, swinging the new ball prodigiously and bowling an unplayable inswinging yorker. He is the captain and heartbeat of Lahore Qalandars\' back-to-back PSL title-winning campaigns.','/images/players/shaheen-afridi.jpg','2026-07-01 12:26:22','2026-07-01 12:26:22'),('sharjeel-khan-kk','karachi-kings','Sharjeel Khan','Pakistan','Batsman','Left-handed','Right-arm off-break',34,65,1650,0,'Sharjeel Khan is one of the most destructive left-handed openers in PSL history, capable of annihilating opposition attacks in the powerplay with aggressive hitting over extra cover and through the leg side. After returning from a ban, he reclaimed his place as one of Pakistan\'s most feared white-ball openers.','/images/players/sharjeel-khan.jpg','2026-07-01 12:26:22','2026-07-01 12:26:22'),('shreyas-iyer-kkr','kkr','Shreyas Iyer','India','Batsman','Right-handed','Right-arm medium',29,115,3243,0,'Shreyas Iyer is a technically sound middle-order batsman with the ability to accelerate when needed. Under his captaincy KKR lifted their third IPL title in 2024, ending a decade-long wait. Shreyas is known for his clean hitting down the ground and match-winning knocks in high-pressure knockouts.','/images/players/shreyas-iyer.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('sunil-narine-kkr','kkr','Sunil Narine','West Indies','All-rounder','Left-handed','Right-arm off-break',36,177,1879,177,'Sunil Narine is one of KKR\'s most influential players — an elite mystery spinner and a remarkably destructive pinch-hitter who transformed himself from lower-order hitter to explosive opener. His combination of miserly bowling and ferocious hitting makes him one of T20 cricket\'s most unique all-round assets.','/images/players/sunil-narine.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('suryakumar-yadav-mi','mi','Suryakumar Yadav','India','Batsman','Right-handed','Right-arm medium',34,130,3190,3,'Suryakumar Yadav — \'SKY\' — is the number-one ranked T20 International batsman in the world, famous for his 360-degree stroke play and ability to hit into non-traditional areas of the field. SKY made a stunning boundary catch in the 2024 T20 World Cup final that helped India clinch the title.','/images/players/suryakumar-yadav.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('travis-head-srh','srh','Travis Head','Australia','Batsman','Left-handed','Right-arm off-break',30,38,1322,5,'Travis Head has become one of the most feared openers in T20 cricket after destructive performances for SRH in the 2024 IPL. His left-handed aggressive approach with a strike rate regularly exceeding 175 makes him one of the most exciting batsmen in the format. He was also the hero of Australia\'s 2023 ODI World Cup final with a match-winning century.','/images/players/travis-head.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('varun-chakravarthy-kkr','kkr','Varun Chakravarthy','India','Bowler','Right-handed','Right-arm mystery spin',32,60,45,81,'Varun Chakravarthy is one of the most intriguing mystery spinners in Indian cricket, capable of bowling multiple variations — carrom ball, googly, top-spinner — all from the same action. His exceptional form for KKR in the 2024 IPL, where he was the joint-leading wicket-taker, earned him a return to the Indian T20 national side.','/images/players/varun-chakravarthy.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('virat-kohli-rcb','rcb','Virat Kohli','India','Batsman','Right-handed','Right-arm medium',35,237,7263,4,'Virat Kohli is the all-time leading run-scorer in IPL history and one of the greatest batsmen of the modern era across all formats. Known for his immense passion, fitness, and ability to chase targets, Kohli has scored over 7,000 IPL runs including the only century scored in an IPL final.','/images/players/virat-kohli.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30');
/*!40000 ALTER TABLE `cricketers` ENABLE KEYS */;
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
/*!50003 CREATE*/ /*!50017 DEFINER=`abhig`@`localhost`*/ /*!50003 TRIGGER `trg_cricketers_after_insert` AFTER INSERT ON `cricketers` FOR EACH ROW BEGIN
    INSERT INTO audit_cricketers (operation, record_id, new_name, new_team_id, new_role, new_runs, new_wickets)
    VALUES ('INSERT', NEW.id, NEW.name, NEW.team_id, NEW.role, NEW.runs, NEW.wickets);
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
/*!50003 CREATE*/ /*!50017 DEFINER=`abhig`@`localhost`*/ /*!50003 TRIGGER `trg_cricketers_after_update` AFTER UPDATE ON `cricketers` FOR EACH ROW BEGIN
    INSERT INTO audit_cricketers (operation, record_id, old_name, new_name, old_team_id, new_team_id,
                                  old_role, new_role, old_runs, new_runs, old_wickets, new_wickets)
    VALUES ('UPDATE', NEW.id, OLD.name, NEW.name, OLD.team_id, NEW.team_id,
            OLD.role, NEW.role, OLD.runs, NEW.runs, OLD.wickets, NEW.wickets);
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
/*!50003 CREATE*/ /*!50017 DEFINER=`abhig`@`localhost`*/ /*!50003 TRIGGER `trg_cricketers_after_delete` AFTER DELETE ON `cricketers` FOR EACH ROW BEGIN
    INSERT INTO audit_cricketers (operation, record_id, old_name, old_team_id, old_role, old_runs, old_wickets)
    VALUES ('DELETE', OLD.id, OLD.name, OLD.team_id, OLD.role, OLD.runs, OLD.wickets);
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `customers`
--

DROP TABLE IF EXISTS `customers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `customers` (
  `name` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customers`
--

LOCK TABLES `customers` WRITE;
/*!40000 ALTER TABLE `customers` DISABLE KEYS */;
INSERT INTO `customers` VALUES ('Alice'),('Adam'),('Bob'),('Carol');
/*!40000 ALTER TABLE `customers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customers_list`
--

DROP TABLE IF EXISTS `customers_list`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `customers_list` (
  `id` int NOT NULL,
  `name` varchar(100) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customers_list`
--

LOCK TABLES `customers_list` WRITE;
/*!40000 ALTER TABLE `customers_list` DISABLE KEYS */;
INSERT INTO `customers_list` VALUES (1,'Alice'),(2,'Bob');
/*!40000 ALTER TABLE `customers_list` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `distances`
--

DROP TABLE IF EXISTS `distances`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `distances` (
  `id` int NOT NULL,
  `meters` double unsigned DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `distances`
--

LOCK TABLES `distances` WRITE;
/*!40000 ALTER TABLE `distances` DISABLE KEYS */;
INSERT INTO `distances` VALUES (1,5.5);
/*!40000 ALTER TABLE `distances` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `double_money`
--

DROP TABLE IF EXISTS `double_money`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `double_money` (
  `a` double DEFAULT NULL,
  `b` double DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `double_money`
--

LOCK TABLES `double_money` WRITE;
/*!40000 ALTER TABLE `double_money` DISABLE KEYS */;
INSERT INTO `double_money` VALUES (19.1,7.1);
/*!40000 ALTER TABLE `double_money` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `emp_data`
--

DROP TABLE IF EXISTS `emp_data`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `emp_data` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) DEFAULT NULL,
  `sal` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `emp_data`
--

LOCK TABLES `emp_data` WRITE;
/*!40000 ALTER TABLE `emp_data` DISABLE KEYS */;
INSERT INTO `emp_data` VALUES (1,'e1',5000),(2,'e2',25000),(3,'e3',55000),(4,'e4',NULL),(5,'e5',25000);
/*!40000 ALTER TABLE `emp_data` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employee_skills`
--

DROP TABLE IF EXISTS `employee_skills`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employee_skills` (
  `id` int NOT NULL AUTO_INCREMENT,
  `employee` varchar(100) DEFAULT NULL,
  `skill` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employee_skills`
--

LOCK TABLES `employee_skills` WRITE;
/*!40000 ALTER TABLE `employee_skills` DISABLE KEYS */;
INSERT INTO `employee_skills` VALUES (1,'Abhi','SQL'),(2,'Anil','JAVA'),(3,'Abhi','JAVA'),(4,'Abhi','ANGULAR'),(5,'Anil','REACT'),(6,'Anil','ANGULAR'),(7,'Abhi','DOT NET'),(8,'Abhi','SQL');
/*!40000 ALTER TABLE `employee_skills` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `events_table`
--

DROP TABLE IF EXISTS `events_table`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `events_table` (
  `id` int NOT NULL AUTO_INCREMENT,
  `status` varchar(20) DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `priority` int DEFAULT ((1 + 1)),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `events_table`
--

LOCK TABLES `events_table` WRITE;
/*!40000 ALTER TABLE `events_table` DISABLE KEYS */;
INSERT INTO `events_table` VALUES (1,'pending','2026-09-11 07:42:35','2026-09-11 07:42:35',2),(2,'pending','2026-09-11 07:43:01','2026-09-11 07:43:01',2);
/*!40000 ALTER TABLE `events_table` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `events_table2`
--

DROP TABLE IF EXISTS `events_table2`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `events_table2` (
  `id` int NOT NULL AUTO_INCREMENT,
  `status` varchar(20) DEFAULT 'pending',
  `dummy_val` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `priority` int DEFAULT ((`dummy_val` + 1)),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `events_table2`
--

LOCK TABLES `events_table2` WRITE;
/*!40000 ALTER TABLE `events_table2` DISABLE KEYS */;
INSERT INTO `events_table2` VALUES (1,'pending',2,'2026-09-11 07:50:07','2026-09-11 07:50:07',3);
/*!40000 ALTER TABLE `events_table2` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `events_table3`
--

DROP TABLE IF EXISTS `events_table3`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `events_table3` (
  `id` int NOT NULL AUTO_INCREMENT,
  `status` varchar(20) DEFAULT 'pending',
  `dummy_val` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `priority` int DEFAULT ((`dummy_val` + 1)),
  PRIMARY KEY (`id`),
  UNIQUE KEY `dummy_val` (`dummy_val`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `events_table3`
--

LOCK TABLES `events_table3` WRITE;
/*!40000 ALTER TABLE `events_table3` DISABLE KEYS */;
/*!40000 ALTER TABLE `events_table3` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `export_records`
--

DROP TABLE IF EXISTS `export_records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `export_records` (
  `name` varchar(20) DEFAULT NULL,
  `amount` decimal(10,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `export_records`
--

LOCK TABLES `export_records` WRITE;
/*!40000 ALTER TABLE `export_records` DISABLE KEYS */;
INSERT INTO `export_records` VALUES ('Alice',99.50);
/*!40000 ALTER TABLE `export_records` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lap_times`
--

DROP TABLE IF EXISTS `lap_times`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lap_times` (
  `car` varchar(30) DEFAULT NULL,
  `lap_time` time(3) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lap_times`
--

LOCK TABLES `lap_times` WRITE;
/*!40000 ALTER TABLE `lap_times` DISABLE KEYS */;
INSERT INTO `lap_times` VALUES ('Car #7','01:32:00.456');
/*!40000 ALTER TABLE `lap_times` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lap_times1`
--

DROP TABLE IF EXISTS `lap_times1`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lap_times1` (
  `car` varchar(30) DEFAULT NULL,
  `lap_time` time(3) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lap_times1`
--

LOCK TABLES `lap_times1` WRITE;
/*!40000 ALTER TABLE `lap_times1` DISABLE KEYS */;
/*!40000 ALTER TABLE `lap_times1` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lap_times2`
--

DROP TABLE IF EXISTS `lap_times2`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lap_times2` (
  `car` varchar(30) DEFAULT NULL,
  `lap_time` time(6) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lap_times2`
--

LOCK TABLES `lap_times2` WRITE;
/*!40000 ALTER TABLE `lap_times2` DISABLE KEYS */;
INSERT INTO `lap_times2` VALUES ('Car #7','01:32:00.456000'),('Car #8','01:32:00.000000');
/*!40000 ALTER TABLE `lap_times2` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leagues`
--

DROP TABLE IF EXISTS `leagues`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leagues` (
  `id` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `country_id` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `established` int DEFAULT NULL,
  `format` enum('Test','ODI','T20','First-Class','List-A') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'T20',
  `trophy` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `image` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `country_id` (`country_id`),
  CONSTRAINT `leagues_ibfk_1` FOREIGN KEY (`country_id`) REFERENCES `countries` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leagues`
--

LOCK TABLES `leagues` WRITE;
/*!40000 ALTER TABLE `leagues` DISABLE KEYS */;
INSERT INTO `leagues` VALUES ('bbl','aus','Big Bash League','The BBL is Australia\'s premier franchise T20 competition, launched in 2011 to replace the older state-based Twenty20 Big Bash. Known for its family-friendly atmosphere, innovative broadcast innovations, and consistently high match quality, it draws large crowds every Australian summer season.',2011,'T20','Big Bash Trophy','/images/leagues/bbl.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('charlotte-edwards-cup','eng','Charlotte Edwards Cup','The Charlotte Edwards Cup is England\'s regional women\'s T20 competition, named after the legendary England Women\'s captain. Launched in 2021, it runs alongside The Hundred and provides a domestic T20 platform for aspiring English women cricketers.',2021,'T20','Charlotte Edwards Cup','/images/leagues/charlotte-edwards-cup.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('county-championship','eng','County Championship','The County Championship is one of the oldest domestic cricket competitions in the world, contested by the 18 first-class counties of England and Wales. Dating back to 1890, it is the pinnacle of First-Class cricket in England and the primary breeding ground for England Test players.',1890,'First-Class','County Championship Trophy','/images/leagues/county-championship.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('csa-one-day-cup','sa','CSA One Day Cup','The CSA One Day Cup is South Africa\'s provincial 50-over competition, designed to prepare players for international ODI cricket. Contested between the six major provincial teams, it provides List-A cricket experience and serves as a key selection ground for the national ODI squad.',1981,'List-A','CSA One Day Cup','/images/leagues/csa-one-day-cup.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('csa-t20-challenge','sa','CSA T20 Challenge','The CSA T20 Challenge is the provincial T20 competition in South Africa, contested between the six major provincial sides. It acts as a feeder competition for the SA20 and provides vital T20 experience for domestic players seeking franchise contracts and national team selection.',2003,'T20','CSA T20 Challenge Trophy','/images/leagues/csa-t20-challenge.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('duleep','ind','Duleep Trophy','The Duleep Trophy is a prestigious First-Class competition where Indian players are divided into zonal teams — a crucial stepping stone for those aspiring to break into the Test national side. Named after the Jam Sahib of Nawanagar, K.S. Duleepsinhji, it has a rich history dating back to 1961.',1961,'First-Class','Duleep Trophy','/images/leagues/duleep.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('ford-trophy','nz','Ford Trophy','The Ford Trophy is New Zealand\'s premier List-A / 50-over domestic competition for the six major associations. It mirrors the ODI format and provides essential preparation for New Zealand players targeting international one-day selection and the Cricket World Cup squad.',1971,'List-A','Ford Trophy','/images/leagues/ford-trophy.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('four-day-series','sa','Four Day Series','The Four Day Series is South Africa\'s premier First-Class domestic competition, replacing the Sunfoil Series. Contested between the six provincial sides over four-day matches, it is the backbone of South African red-ball cricket and the primary pathway to Test match selection.',2004,'First-Class','Four Day Series Trophy','/images/leagues/four-day-series.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('hawke-cup','nz','Hawke Cup','The Hawke Cup is New Zealand\'s premier challenge cricket competition for minor associations, operating on a challenge system where the current holder defends against challenger associations. Named after Lord Hawke, it has been contested since 1910 and gives provincial talent vital first-class experience.',1910,'First-Class','Hawke Cup','/images/leagues/hawke-cup.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('hjs','nz','Hallyburton Johnstone Shield','The Hallyburton Johnstone Shield is New Zealand\'s premier domestic women\'s one-day competition, providing the 50-over pathway for women cricketers who aspire to represent the White Ferns. It is a cornerstone of the NZC women\'s cricket development pathway.',1972,'List-A','Hallyburton Johnstone Shield','/images/leagues/hjs.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('ipl','ind','Indian Premier League','The IPL is the most watched and commercially valuable T20 franchise competition in the world, attracting top international talent to play alongside India\'s best. Founded in 2008 by the BCCI, the league transformed cricket into a premium entertainment product blending sport with Bollywood glamour.',2008,'T20','IPL Trophy','/images/leagues/ipl.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('marsh-cup','aus','Marsh Cup','The Marsh Cup (formerly Matador BBQs One-Day Cup and Ford Ranger Cup) is Australia\'s domestic List-A competition, serving as the 50-over pathway for state players aspiring to represent Australia in ODIs. It provides valuable preparation ahead of international one-day series.',1969,'List-A','Marsh Cup','/images/leagues/marsh-cup.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('national-t20-cup','pak','National T20 Cup','Pakistan\'s National T20 Cup is the domestic T20 competition that serves as the feeder tournament for the PSL, helping scouts identify emerging T20 talent from across the country\'s provincial teams. It provides a vital platform for young players to showcase their skills in the shortest format.',2004,'T20','National T20 Cup','/images/leagues/national-t20-cup.jpg','2026-07-01 12:26:22','2026-07-01 12:26:22'),('ncl-aus','aus','National Cricket League','The National Cricket League was the previous title of Australia\'s premier List-A domestic competition before it underwent rebrandings. It laid the structural foundation for what became the Marsh Cup and gave generations of Australian players vital 50-over experience.',1969,'List-A','National Cricket League Trophy','/images/leagues/ncl-aus.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('one-day-cup','eng','One Day Cup','The One Day Cup (previously the Royal London One-Day Cup) is the premier 50-over domestic competition for English counties, providing players with vital List-A experience. It acts as a developmental bridge between county cricket and international ODI cricket for England hopefuls.',1963,'List-A','One Day Cup','/images/leagues/one-day-cup.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('pakistan-cup','pak','Pakistan Cup','The Pakistan Cup is the country\'s premier List-A / 50-over domestic competition, contested between regional teams. It replicates the ODI format and is instrumental in preparing Pakistani players for international one-day cricket, providing consistent 50-over match experience.',2016,'List-A','Pakistan Cup','/images/leagues/pakistan-cup.jpg','2026-07-01 12:26:22','2026-07-01 12:26:22'),('pcb-womens-league','pak','PCB Women\'s League','The PCB Women\'s League is Pakistan\'s domestic cricket competition for women, administered by the Pakistan Cricket Board. The league plays a crucial role in developing female cricket talent in Pakistan and provides a structured competitive environment for women aspiring to represent the national team.',2010,'T20','PCB Women\'s League Trophy','/images/leagues/pcb-womens-league.jpg','2026-07-01 12:26:22','2026-07-01 12:26:22'),('plunket-shield','nz','Plunket Shield','The Plunket Shield is New Zealand\'s premier First-Class competition, one of the oldest in the Southern Hemisphere. Named after Lord Plunket, a former Governor-General of New Zealand, it has been contested since 1906 and is the key proving ground for Black Caps Test aspirants.',1906,'First-Class','Plunket Shield','/images/leagues/plunket-shield.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('premier-cricket-aus','aus','Premier Cricket','Premier Cricket is the highest level of club cricket in each Australian state, acting as the entry point into the professional pathway. Many current BBL and Sheffield Shield players rose through Premier Cricket, making it an essential talent pipeline for Australian cricket.',1905,'First-Class','Premier Cricket Shield','/images/leagues/premier-cricket-aus.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('president-trophy','pak','President Trophy','The President Trophy is Pakistan\'s oldest First-Class domestic competition for departmental teams, providing a second tier of red-ball cricket alongside the Quaid-e-Azam Trophy. It has historically been instrumental in giving Pakistan\'s departmental cricket structure a competitive annual championship.',1953,'First-Class','President Trophy','/images/leagues/president-trophy.jpg','2026-07-01 12:26:22','2026-07-01 12:26:22'),('provincial-t20','sa','Provincial T20','South Africa\'s Provincial T20 competition features the country\'s provincial sides competing at the sub-franchise level. It provides a broader pool of T20 talent from which CSA selectors and SA20 franchises can identify players for higher-level competitions.',2004,'T20','Provincial T20 Trophy','/images/leagues/provincial-t20.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('psl','pak','Pakistan Super League','The PSL is Pakistan\'s marquee T20 franchise competition, launched in 2016, that has grown into one of the most entertaining and competitive leagues in the world. It returned cricket to Pakistan after years of security concerns and has produced a string of exciting young Pakistani talent alongside marquee international signings.',2016,'T20','PSL Trophy','/images/leagues/psl.jpg','2026-07-01 12:26:22','2026-07-01 12:26:22'),('quaid-e-azam','pak','Quaid-e-Azam Trophy','The Quaid-e-Azam Trophy is Pakistan\'s premier First-Class domestic competition, named after the nation\'s founder Mohammad Ali Jinnah. Contested between departmental and regional teams, it is the backbone of Pakistani red-ball cricket and the primary pathway to the Test national side.',1953,'First-Class','Quaid-e-Azam Trophy','/images/leagues/quaid-e-azam.jpg','2026-07-01 12:26:22','2026-07-01 12:26:22'),('ranji','ind','Ranji Trophy','The Ranji Trophy is India\'s premier First-Class domestic competition, named after cricketing legend K.S. Ranjitsinhji. Established in 1934, it is the backbone of Indian cricket providing a pathway for players to graduate into the national side. Teams represent states and zones across the country.',1934,'First-Class','Ranji Trophy','/images/leagues/ranji.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('rhf-trophy','eng','Rachael Heyhoe Flint Trophy','The Rachael Heyhoe Flint Trophy is England\'s regional women\'s One Day competition, named in honour of the trailblazing England women\'s captain who helped establish the women\'s game internationally. It provides the primary List-A pathway for English women cricketers.',2020,'List-A','Rachael Heyhoe Flint Trophy','/images/leagues/rhf-trophy.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('sa20','sa','SA20','South Africa\'s SA20 is a franchise T20 competition launched in January 2023, featuring six teams backed by IPL franchise owners. The league has quickly become one of the world\'s premier T20 competitions, showcasing South Africa\'s domestic talent alongside top international players.',2023,'T20','SA20 Trophy','/images/leagues/sa20.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('sheffield-shield','aus','Sheffield Shield','The Sheffield Shield is Australia\'s oldest and most prestigious domestic First-Class competition, contested since 1892 between the six state teams. It is the primary breeding ground for Australian Test players and is considered one of the strongest First-Class competitions anywhere in the world.',1892,'First-Class','Sheffield Shield','/images/leagues/sheffield-shield.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('smat','ind','Syed Mushtaq Ali Trophy','The Syed Mushtaq Ali Trophy (SMAT) is the national T20 tournament for Indian states, named after legendary Indian cricketer Syed Mushtaq Ali. It serves as the primary T20 feeder competition for the IPL auction pool and helps identify emerging domestic T20 specialists.',2006,'T20','Syed Mushtaq Ali Trophy','/images/leagues/smat.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('super-smash','nz','Super Smash','The Super Smash is New Zealand\'s domestic T20 competition, featuring the six major associations. Played during the New Zealand summer, it provides high-quality domestic T20 cricket and acts as a feeder for the national T20 squad ahead of international tournaments.',2005,'T20','Super Smash Trophy','/images/leagues/super-smash.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('super-smash-women','nz','Dream11 Super Smash Women','The women\'s Super Smash is New Zealand\'s domestic T20 competition for women, providing a high-quality T20 platform for aspiring White Ferns players. It runs alongside the men\'s Super Smash and helps NZC identify and develop female T20 talent for international competitions.',2005,'T20','Women\'s Super Smash Trophy','/images/leagues/super-smash-women.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('t20-blast','eng','T20 Blast','The T20 Blast is England\'s county-based T20 competition, the most widely attended domestic T20 tournament in England. The Blast consistently draws large local crowds and serves as a platform for international stars to compete alongside county regulars across the English summer.',2003,'T20','T20 Blast Trophy','/images/leagues/t20-blast.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('the-hundred','eng','The Hundred','The Hundred is England\'s innovative 100-ball format franchise competition launched in 2021 by the ECB to attract a younger, broader audience to cricket. Eight city-based franchises compete in a fast, action-packed format with unique rules designed to make the game more accessible for first-time fans.',2021,'T20','The Hundred Trophy','/images/leagues/the-hundred.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('vijay-hazare','ind','Vijay Hazare Trophy','The Vijay Hazare Trophy is India\'s flagship List-A / 50-over domestic competition, serving the same role for ODI cricket that the Ranji Trophy does for Test cricket. Named after India\'s legendary batsman Vijay Hazare, it allows states to compete at the one-day format and is key preparation for the national ODI team.',2002,'List-A','Vijay Hazare Trophy','/images/leagues/vijay-hazare.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('wbbl','aus','Women\'s Big Bash League','The WBBL is the women\'s counterpart to the BBL and is widely regarded as the highest-quality women\'s T20 competition in the world, attracting the best female cricketers from every nation. Since its 2015 launch it has helped grow the women\'s game in Australia enormously.',2015,'T20','WBBL Trophy','/images/leagues/wbbl.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('womens-provincial-league','sa','Women\'s Provincial League','The Women\'s Provincial League is South Africa\'s domestic cricket competition for women, providing competitive cricket at provincial level. It acts as the talent nursery for the Momentum Proteas (national women\'s team) and is vital to the long-term growth of women\'s cricket in the country.',2000,'T20','Women\'s Provincial League Trophy','/images/leagues/womens-provincial-league.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30'),('wpl','ind','Women\'s Premier League','The WPL is India\'s franchise T20 competition for women, launched in 2023 by the BCCI to mirror the success of the IPL. The league has provided a major platform for women cricketers to showcase their talent in front of packed stadiums and a global television audience.',2023,'T20','WPL Trophy','/images/leagues/wpl.jpg','2026-07-01 11:25:30','2026-07-01 11:25:30');
/*!40000 ALTER TABLE `leagues` ENABLE KEYS */;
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
/*!50003 CREATE*/ /*!50017 DEFINER=`abhig`@`localhost`*/ /*!50003 TRIGGER `trg_leagues_after_insert` AFTER INSERT ON `leagues` FOR EACH ROW BEGIN
    INSERT INTO audit_leagues (operation, record_id, new_name, new_country_id, new_format)
    VALUES ('INSERT', NEW.id, NEW.name, NEW.country_id, NEW.format);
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
/*!50003 CREATE*/ /*!50017 DEFINER=`abhig`@`localhost`*/ /*!50003 TRIGGER `trg_leagues_after_update` AFTER UPDATE ON `leagues` FOR EACH ROW BEGIN
    INSERT INTO audit_leagues (operation, record_id, old_name, new_name, old_country_id, new_country_id,
                               old_format, new_format)
    VALUES ('UPDATE', NEW.id, OLD.name, NEW.name, OLD.country_id, NEW.country_id,
            OLD.format, NEW.format);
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
/*!50003 CREATE*/ /*!50017 DEFINER=`abhig`@`localhost`*/ /*!50003 TRIGGER `trg_leagues_after_delete` AFTER DELETE ON `leagues` FOR EACH ROW BEGIN
    INSERT INTO audit_leagues (operation, record_id, old_name, old_country_id, old_format)
    VALUES ('DELETE', OLD.id, OLD.name, OLD.country_id, OLD.format);
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `loginusers`
--

DROP TABLE IF EXISTS `loginusers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `loginusers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('user','admin') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'user',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `last_login` timestamp NULL DEFAULT NULL,
  `refresh_token_hash` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `refresh_token_expires` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `loginusers`
--

LOCK TABLES `loginusers` WRITE;
/*!40000 ALTER TABLE `loginusers` DISABLE KEYS */;
INSERT INTO `loginusers` VALUES (1,'Admin','admin@cricket.com','$2b$12$0qPOAr6DIprjr1HXpEGRJuWjCEz5ZMyTVCRJec2IqgGEymkOlX/Ea','admin',1,NULL,NULL,NULL,'2026-07-01 12:26:22','2026-07-01 12:26:22'),(2,'Abhishek G','agadili@loyaltymethods.com','$2b$12$Q69Bk/RZ.EZ8gi4d4b2hZebAH8Dq065pxCpudri2eq1fV6K.BHD7.','user',1,'2026-07-01 12:39:32','801813e3de2ec32475a2aca76c0d48cb5942bb90c6929db3a9f134de0090d8b4','2026-07-08 12:39:32','2026-07-01 12:38:57','2026-07-01 12:39:32');
/*!40000 ALTER TABLE `loginusers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `logs`
--

DROP TABLE IF EXISTS `logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `logs` (
  `id` int NOT NULL COMMENT 'Surrogate key',
  `message` text COMMENT 'Raw log line',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Application audit log';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `logs`
--

LOCK TABLES `logs` WRITE;
/*!40000 ALTER TABLE `logs` DISABLE KEYS */;
/*!40000 ALTER TABLE `logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `multi_ts`
--

DROP TABLE IF EXISTS `multi_ts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `multi_ts` (
  `id` int NOT NULL,
  `started_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `approved_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `multi_ts`
--

LOCK TABLES `multi_ts` WRITE;
/*!40000 ALTER TABLE `multi_ts` DISABLE KEYS */;
INSERT INTO `multi_ts` VALUES (1,'2026-08-04 17:40:46','2026-08-04 17:41:13');
/*!40000 ALTER TABLE `multi_ts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `narrow_ids`
--

DROP TABLE IF EXISTS `narrow_ids`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `narrow_ids` (
  `id` smallint DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `narrow_ids`
--

LOCK TABLES `narrow_ids` WRITE;
/*!40000 ALTER TABLE `narrow_ids` DISABLE KEYS */;
INSERT INTO `narrow_ids` VALUES (1),(2),(3);
/*!40000 ALTER TABLE `narrow_ids` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `nullable_amounts`
--

DROP TABLE IF EXISTS `nullable_amounts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `nullable_amounts` (
  `label` varchar(20) DEFAULT NULL,
  `val` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `nullable_amounts`
--

LOCK TABLES `nullable_amounts` WRITE;
/*!40000 ALTER TABLE `nullable_amounts` DISABLE KEYS */;
INSERT INTO `nullable_amounts` VALUES ('a',5),('b',NULL),('c',1);
/*!40000 ALTER TABLE `nullable_amounts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` int NOT NULL,
  `status` enum('pending','shipped','delivered','cancelled') DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1,'shipped'),(2,'delivered');
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders_list`
--

DROP TABLE IF EXISTS `orders_list`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders_list` (
  `order_id` int NOT NULL,
  `id` int DEFAULT NULL,
  `amount` decimal(6,2) NOT NULL,
  `name` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`order_id`),
  KEY `idx_customer_id` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders_list`
--

LOCK TABLES `orders_list` WRITE;
/*!40000 ALTER TABLE `orders_list` DISABLE KEYS */;
INSERT INTO `orders_list` VALUES (100,1,250.00,'Alice'),(101,3,300.00,NULL);
/*!40000 ALTER TABLE `orders_list` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `org_chart`
--

DROP TABLE IF EXISTS `org_chart`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `org_chart` (
  `name` varchar(30) DEFAULT NULL,
  `depth` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `org_chart`
--

LOCK TABLES `org_chart` WRITE;
/*!40000 ALTER TABLE `org_chart` DISABLE KEYS */;
INSERT INTO `org_chart` VALUES ('CEO',0),('VP Engineering',1),('Senior Engineer',2);
/*!40000 ALTER TABLE `org_chart` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `page_views`
--

DROP TABLE IF EXISTS `page_views`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `page_views` (
  `page_url` varchar(200) NOT NULL,
  `views` int DEFAULT '1',
  `last_viewed` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`page_url`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `page_views`
--

LOCK TABLES `page_views` WRITE;
/*!40000 ALTER TABLE `page_views` DISABLE KEYS */;
INSERT INTO `page_views` VALUES ('/contact',7,'2026-08-06 09:35:09'),('/home',3,'2026-08-06 09:30:01'),('/home2',1,'2026-08-06 11:10:31');
/*!40000 ALTER TABLE `page_views` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `publications`
--

DROP TABLE IF EXISTS `publications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `publications` (
  `title` varchar(100) DEFAULT NULL,
  `year_published` year DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `publications`
--

LOCK TABLES `publications` WRITE;
/*!40000 ALTER TABLE `publications` DISABLE KEYS */;
INSERT INTO `publications` VALUES ('MySQL Reference Manual',2029),('MySQL Reference Manual',1995),('MySQL Reference Manual',0000),('MySQL Reference Manual',2005),('MySQL Reference Manual',2001),('MySQL Reference Manual',0000),('MySQL Reference Manual',2001),('MySQL Reference Manual',2028),('MySQL Reference Manual',2038),('MySQL Reference Manual',1978),('MySQL Reference Manual',2058),('MySQL Reference Manual',2068),('MySQL Reference Manual',1975),('MySQL Reference Manual',1974),('MySQL Reference Manual',1972),('MySQL Reference Manual',1970),('MySQL Reference Manual',2069),('MySQL Reference Manual',0000),('MySQL Reference Manual',0000),('MySQL Reference Manual',0000),('MySQL Reference Manual',0000);
/*!40000 ALTER TABLE `publications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `publications1`
--

DROP TABLE IF EXISTS `publications1`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `publications1` (
  `title` varchar(100) DEFAULT NULL,
  `year_published` year DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `publications1`
--

LOCK TABLES `publications1` WRITE;
/*!40000 ALTER TABLE `publications1` DISABLE KEYS */;
INSERT INTO `publications1` VALUES ('MySQL Reference Manual',0000),('MySQL Reference Manual',0000),('MySQL Reference Manual',0000),('MySQL Reference Manual',0000),('MySQL Reference Manual',0000),('MySQL Reference Manual',2155),('MySQL Reference Manual',0000);
/*!40000 ALTER TABLE `publications1` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `race_results`
--

DROP TABLE IF EXISTS `race_results`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `race_results` (
  `runner` varchar(50) DEFAULT NULL,
  `elapsed` time DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `race_results`
--

LOCK TABLES `race_results` WRITE;
/*!40000 ALTER TABLE `race_results` DISABLE KEYS */;
INSERT INTO `race_results` VALUES ('Ultra Runner','30:15:45');
/*!40000 ALTER TABLE `race_results` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `raw_prices`
--

DROP TABLE IF EXISTS `raw_prices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `raw_prices` (
  `id` int NOT NULL,
  `float_rounded` float DEFAULT NULL,
  `decimal_rounded` decimal(10,0) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `raw_prices`
--

LOCK TABLES `raw_prices` WRITE;
/*!40000 ALTER TABLE `raw_prices` DISABLE KEYS */;
INSERT INTO `raw_prices` VALUES (1,2.675,3);
/*!40000 ALTER TABLE `raw_prices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sales`
--

DROP TABLE IF EXISTS `sales`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sales` (
  `id` int NOT NULL AUTO_INCREMENT,
  `salesperson` varchar(50) DEFAULT NULL,
  `region` varchar(30) DEFAULT NULL,
  `amount` decimal(10,2) DEFAULT NULL,
  `sale_date` date DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sales`
--

LOCK TABLES `sales` WRITE;
/*!40000 ALTER TABLE `sales` DISABLE KEYS */;
INSERT INTO `sales` VALUES (1,'Alice','West',1200.00,'2026-01-05'),(2,'Alice','West',800.00,'2026-02-10'),(3,'Bob','East',1500.00,'2026-01-15'),(4,'Bob','East',300.00,'2026-03-01'),(5,'Carol','West',2200.00,'2026-02-20'),(6,'Dave','North',600.00,'2026-01-25'),(7,'Dave','North',900.00,'2026-03-10');
/*!40000 ALTER TABLE `sales` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sales2`
--

DROP TABLE IF EXISTS `sales2`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sales2` (
  `id` int NOT NULL AUTO_INCREMENT,
  `salesperson` varchar(50) DEFAULT NULL,
  `region` varchar(30) DEFAULT NULL,
  `amount` decimal(10,2) DEFAULT NULL,
  `sale_date` date DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sales2`
--

LOCK TABLES `sales2` WRITE;
/*!40000 ALTER TABLE `sales2` DISABLE KEYS */;
INSERT INTO `sales2` VALUES (1,'Alice','West',1200.00,'2026-01-05'),(2,'Alice','West',800.00,'2026-02-10'),(3,'Bob','East',1500.00,'2026-01-15'),(4,'Bob','East',300.00,'2026-03-01'),(5,'Carol','West',2200.00,'2026-02-20'),(6,'Dave','North',600.00,'2026-01-25'),(7,'Dave','North',900.00,'2026-03-10');
/*!40000 ALTER TABLE `sales2` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sales_partitions`
--

DROP TABLE IF EXISTS `sales_partitions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sales_partitions` (
  `sale_id` int DEFAULT NULL,
  `sale_date` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
/*!50100 PARTITION BY RANGE (year(`sale_date`))
(PARTITION p2024 VALUES LESS THAN (2025) ENGINE = InnoDB,
 PARTITION p2025 VALUES LESS THAN (2026) ENGINE = InnoDB,
 PARTITION pmax VALUES LESS THAN MAXVALUE ENGINE = InnoDB) */;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sales_partitions`
--

LOCK TABLES `sales_partitions` WRITE;
/*!40000 ALTER TABLE `sales_partitions` DISABLE KEYS */;
INSERT INTO `sales_partitions` VALUES (4,'2000-01-01'),(5,'2009-01-01'),(6,'2016-01-01'),(9,'2001-01-01'),(10,'2019-01-01'),(2,'2025-01-01'),(7,'2025-09-01'),(3,'2026-01-01'),(8,'2026-08-01'),(11,'2026-06-01'),(12,'2026-10-01'),(13,'2026-11-01'),(1,'2026-05-01');
/*!40000 ALTER TABLE `sales_partitions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sales_partitions2`
--

DROP TABLE IF EXISTS `sales_partitions2`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sales_partitions2` (
  `sale_id` int DEFAULT NULL,
  `sale_date` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
/*!50100 PARTITION BY RANGE (year(`sale_date`))
(PARTITION p2024 VALUES LESS THAN (2025) ENGINE = InnoDB,
 PARTITION p2025 VALUES LESS THAN (2026) ENGINE = InnoDB,
 PARTITION pmax VALUES LESS THAN MAXVALUE ENGINE = InnoDB) */;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sales_partitions2`
--

LOCK TABLES `sales_partitions2` WRITE;
/*!40000 ALTER TABLE `sales_partitions2` DISABLE KEYS */;
INSERT INTO `sales_partitions2` VALUES (3,'2000-08-01'),(4,'2001-01-01'),(5,'2019-01-01'),(9,'2025-06-01'),(10,'2025-10-01'),(11,'2025-11-01'),(1,'2026-09-01'),(2,'2026-08-01'),(6,'2026-06-01'),(7,'2026-10-01'),(8,'2026-11-01');
/*!40000 ALTER TABLE `sales_partitions2` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sales_partitions3`
--

DROP TABLE IF EXISTS `sales_partitions3`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sales_partitions3` (
  `sale_id` int DEFAULT NULL,
  `sale_date` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
/*!50100 PARTITION BY RANGE (year(`sale_date`))
(PARTITION p2024 VALUES LESS THAN (2005) ENGINE = InnoDB,
 PARTITION p2025 VALUES LESS THAN (2026) ENGINE = InnoDB,
 PARTITION pmax VALUES LESS THAN MAXVALUE ENGINE = InnoDB) */;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sales_partitions3`
--

LOCK TABLES `sales_partitions3` WRITE;
/*!40000 ALTER TABLE `sales_partitions3` DISABLE KEYS */;
INSERT INTO `sales_partitions3` VALUES (3,'2000-08-01'),(4,'2001-01-01'),(5,'2019-01-01'),(9,'2025-06-01'),(10,'2025-10-01'),(11,'2025-11-01'),(1,'2026-09-01'),(2,'2026-08-01'),(6,'2026-06-01'),(7,'2026-10-01'),(8,'2026-11-01');
/*!40000 ALTER TABLE `sales_partitions3` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sales_report`
--

DROP TABLE IF EXISTS `sales_report`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sales_report` (
  `region` varchar(20) DEFAULT NULL,
  `amount` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sales_report`
--

LOCK TABLES `sales_report` WRITE;
/*!40000 ALTER TABLE `sales_report` DISABLE KEYS */;
INSERT INTO `sales_report` VALUES ('West',950),('East',12500),('North',3);
/*!40000 ALTER TABLE `sales_report` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `short_codes`
--

DROP TABLE IF EXISTS `short_codes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `short_codes` (
  `code` varchar(10) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `short_codes`
--

LOCK TABLES `short_codes` WRITE;
/*!40000 ALTER TABLE `short_codes` DISABLE KEYS */;
INSERT INTO `short_codes` VALUES ('AB');
/*!40000 ALTER TABLE `short_codes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `store_hours`
--

DROP TABLE IF EXISTS `store_hours`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `store_hours` (
  `day_name` varchar(10) DEFAULT NULL,
  `opens` time DEFAULT NULL,
  `closes` time DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `store_hours`
--

LOCK TABLES `store_hours` WRITE;
/*!40000 ALTER TABLE `store_hours` DISABLE KEYS */;
INSERT INTO `store_hours` VALUES ('Monday','09:00:00','18:30:00');
/*!40000 ALTER TABLE `store_hours` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `teams`
--

DROP TABLE IF EXISTS `teams`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `teams` (
  `id` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `league_id` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `captain` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `coach` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `home_ground` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `titles` int DEFAULT '0',
  `logo` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `league_id` (`league_id`),
  CONSTRAINT `teams_ibfk_1` FOREIGN KEY (`league_id`) REFERENCES `leagues` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `teams`
--

LOCK TABLES `teams` WRITE;
/*!40000 ALTER TABLE `teams` DISABLE KEYS */;
INSERT INTO `teams` VALUES ('csk','ipl','Chennai Super Kings','Ruturaj Gaikwad','Stephen Fleming','MA Chidambaram Stadium, Chennai',5,'/images/teams/csk.png','Chennai Super Kings are one of the most successful and beloved franchises in IPL history, having won the title five times (2010, 2011, 2018, 2021, 2023). Known as the \"Yellow Army\", CSK is famous for their calm, experience-driven approach under former captain MS Dhoni, their unwavering loyalty to core players, and their record of reaching the playoffs in almost every season they have competed.','2026-07-01 11:25:30','2026-07-01 11:25:30'),('islamabad-united','psl','Islamabad United','Shadab Khan','Mike Hesson','Rawalpindi Cricket Stadium, Rawalpindi',2,'/images/teams/islamabad-united.png','Islamabad United were the inaugural PSL champions (2016) and won a second title in 2018, making them the most decorated franchise in PSL history alongside Lahore Qalandars. Known for their analytical, data-driven approach and smart player recruitment, United have consistently blended experienced internationals with talented young Pakistanis.','2026-07-01 12:26:22','2026-07-01 12:26:22'),('karachi-kings','psl','Karachi Kings','Babar Azam','Mohammad Yousuf','National Stadium, Karachi',1,'/images/teams/karachi-kings.png','Karachi Kings are the franchise representing Pakistan\'s largest city and cricket heartland. They won the PSL title in 2020 under Imad Wasim. Led by superstar batsman Babar Azam, the Kings are consistently one of the most followed franchises in the PSL and enjoy a fanatical support base in the city of Karachi.','2026-07-01 12:26:22','2026-07-01 12:26:22'),('kkr','ipl','Kolkata Knight Riders','Shreyas Iyer','Chandrakant Pandit','Eden Gardens, Kolkata',3,'/images/teams/kkr.png','Kolkata Knight Riders, co-owned by Bollywood superstar Shah Rukh Khan, are a three-time IPL champions (2012, 2014, 2024). Eden Gardens — their home ground and the largest cricket stadium in India — provides one of the most electric atmospheres in world cricket. KKR are known for their roster of explosive power-hitters and mystery spinners.','2026-07-01 11:25:30','2026-07-01 11:25:30'),('lahore-qalandars','psl','Lahore Qalandars','Shaheen Afridi','Aaqib Javed','Gaddafi Stadium, Lahore',2,'/images/teams/lahore-qalandars.png','Lahore Qalandars have transformed from PSL underdogs to back-to-back champions (2022, 2023), driven by an outstanding team culture and prolific fast-bowling spearhead Shaheen Shah Afridi. Their elite academy programme has been widely praised for developing young Pakistani talent, and they play in front of passionate crowds at the iconic Gaddafi Stadium.','2026-07-01 12:26:22','2026-07-01 12:26:22'),('melbourne-stars','bbl','Melbourne Stars','Glenn Maxwell','David Hussey','Melbourne Cricket Ground, Melbourne',0,'/images/teams/melbourne-stars.png','Melbourne Stars play their home games at the iconic Melbourne Cricket Ground — the largest cricket venue in the world — in front of huge home crowds. Despite consistently fielding world-class players including Glenn Maxwell, they are famously yet to win the BBL title, making them one of the tournament\'s most intriguing stories.','2026-07-01 11:25:30','2026-07-01 11:25:30'),('mi','ipl','Mumbai Indians','Hardik Pandya','Mark Boucher','Wankhede Stadium, Mumbai',5,'/images/teams/mi.png','Mumbai Indians are the most successful franchise in IPL history, having lifted the title five times (2013, 2015, 2017, 2019, 2020). Owned by Reliance Industries, MI have built a reputation for exceptional player development, producing stars like Rohit Sharma, Jasprit Bumrah, and Hardik Pandya. Their fan base — the \'Paltan\' — is one of the largest in world sport.','2026-07-01 11:25:30','2026-07-01 11:25:30'),('mi-cape-town','sa20','MI Cape Town','Kagiso Rabada','Simon Katich','Newlands Cricket Ground, Cape Town',1,'/images/teams/mi-cape-town.png','MI Cape Town are the SA20 franchise backed by the Mumbai Indians ownership group. Playing in the beautiful shadow of Table Mountain at Newlands, they won the inaugural SA20 title in 2023. The franchise blends South African pace-bowling firepower led by Kagiso Rabada with marquee international batting talent.','2026-07-01 11:25:30','2026-07-01 11:25:30'),('paarl-royals','sa20','Paarl Royals','David Miller','Graeme Smith','Boland Park, Paarl',1,'/images/teams/paarl-royals.png','Paarl Royals are affiliated with Rajasthan Royals from the IPL and carry forward that franchise\'s ethos of smart player identification and development. They won the SA20 title in 2024, with dangerous South African finisher David Miller leading the charge in a memorable final.','2026-07-01 11:25:30','2026-07-01 11:25:30'),('perth-scorchers','bbl','Perth Scorchers','Ashton Turner','Adam Voges','Optus Stadium, Perth',4,'/images/teams/perth-scorchers.png','Perth Scorchers are tied with Sydney Sixers as the most decorated BBL franchise with four titles (BBL|02, BBL|03, BBL|06, BBL|11). The Scorchers are famous for their relentless pace attack, exemplary fielding, and the electric atmosphere at Optus Stadium in Perth, the largest cricket ground in Australia.','2026-07-01 11:25:30','2026-07-01 11:25:30'),('rcb','ipl','Royal Challengers Bengaluru','Faf du Plessis','Andy Flower','M. Chinnaswamy Stadium, Bengaluru',1,'/images/teams/rcb.png','Royal Challengers Bengaluru are one of the IPL\'s most popular franchises, known for their passionate fan base (\'RCB Army\') and their ability to attract world-class batting talent including Virat Kohli and AB de Villiers. After years of near-misses, RCB finally broke their title drought to lift the IPL trophy in 2024 under captain Faf du Plessis.','2026-07-01 11:25:30','2026-07-01 11:25:30'),('srh','ipl','Sunrisers Hyderabad','Pat Cummins','Daniel Vettori','Rajiv Gandhi International Cricket Stadium, Hyderabad',1,'/images/teams/srh.png','Sunrisers Hyderabad won their maiden IPL title in 2016 under David Warner and have consistently been known for producing high scores and attacking batting. In their 2024 campaign they set multiple IPL records for big totals, showcasing the explosive potential of their batting line-up featuring Travis Head and Heinrich Klaasen.','2026-07-01 11:25:30','2026-07-01 11:25:30'),('sunrisers-eastern-cape','sa20','Sunrisers Eastern Cape','Aiden Markram','Rob Walter','St George\'s Park, Gqeberha',1,'/images/teams/sunrisers-eastern-cape.png','Sunrisers Eastern Cape, backed by the Sunrisers Hyderabad ownership group, are one of the powerhouse franchises of SA20 cricket. The 2025 SA20 champions under Aiden Markram are known for their disciplined pace attack and experienced batting line-up that combines South African depth with quality international recruits.','2026-07-01 11:25:30','2026-07-01 11:25:30'),('sydney-sixers','bbl','Sydney Sixers','Moises Henriques','Greg Shipperd','Sydney Cricket Ground, Sydney',4,'/images/teams/sydney-sixers.png','The Sydney Sixers are the most successful team in BBL history with four titles (BBL|02, BBL|09, BBL|10, BBL|12). Known as the Magenta, they combine experienced NSW players with savvy international recruits and are renowned for their strong team culture and consistent finals appearances every season.','2026-07-01 11:25:30','2026-07-01 11:25:30');
/*!40000 ALTER TABLE `teams` ENABLE KEYS */;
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
/*!50003 CREATE*/ /*!50017 DEFINER=`abhig`@`localhost`*/ /*!50003 TRIGGER `trg_teams_after_insert` AFTER INSERT ON `teams` FOR EACH ROW BEGIN
    INSERT INTO audit_teams (operation, record_id, new_name, new_league_id, new_captain, new_titles)
    VALUES ('INSERT', NEW.id, NEW.name, NEW.league_id, NEW.captain, NEW.titles);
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
/*!50003 CREATE*/ /*!50017 DEFINER=`abhig`@`localhost`*/ /*!50003 TRIGGER `trg_teams_after_update` AFTER UPDATE ON `teams` FOR EACH ROW BEGIN
    INSERT INTO audit_teams (operation, record_id, old_name, new_name, old_league_id, new_league_id,
                             old_captain, new_captain, old_titles, new_titles)
    VALUES ('UPDATE', NEW.id, OLD.name, NEW.name, OLD.league_id, NEW.league_id,
            OLD.captain, NEW.captain, OLD.titles, NEW.titles);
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
/*!50003 CREATE*/ /*!50017 DEFINER=`abhig`@`localhost`*/ /*!50003 TRIGGER `trg_teams_after_delete` AFTER DELETE ON `teams` FOR EACH ROW BEGIN
    INSERT INTO audit_teams (operation, record_id, old_name, old_league_id, old_captain, old_titles)
    VALUES ('DELETE', OLD.id, OLD.name, OLD.league_id, OLD.captain, OLD.titles);
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `tickets`
--

DROP TABLE IF EXISTS `tickets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tickets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `subject` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tickets`
--

LOCK TABLES `tickets` WRITE;
/*!40000 ALTER TABLE `tickets` DISABLE KEYS */;
INSERT INTO `tickets` VALUES (1,'Cannot log in - resolved','2026-08-04 17:30:27','2026-08-04 17:31:39');
/*!40000 ALTER TABLE `tickets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_profiles`
--

DROP TABLE IF EXISTS `user_profiles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_profiles` (
  `id` int NOT NULL,
  `preferences` json DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_profiles`
--

LOCK TABLES `user_profiles` WRITE;
/*!40000 ALTER TABLE `user_profiles` DISABLE KEYS */;
INSERT INTO `user_profiles` VALUES (1,'{\"theme\": \"dark\", \"notifications\": {\"sms\": false, \"email\": true}}');
/*!40000 ALTER TABLE `user_profiles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `v_all_players_detail`
--

DROP TABLE IF EXISTS `v_all_players_detail`;
/*!50001 DROP VIEW IF EXISTS `v_all_players_detail`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `v_all_players_detail` AS SELECT 
 1 AS `player_id`,
 1 AS `player_name`,
 1 AS `role`,
 1 AS `batting_style`,
 1 AS `bowling_style`,
 1 AS `age`,
 1 AS `matches`,
 1 AS `runs`,
 1 AS `wickets`,
 1 AS `player_country_origin`,
 1 AS `team_id`,
 1 AS `team_name`,
 1 AS `team_captain`,
 1 AS `home_ground`,
 1 AS `league_id`,
 1 AS `league_name`,
 1 AS `league_format`,
 1 AS `country_id`,
 1 AS `country_name`,
 1 AS `country_short_name`,
 1 AS `country_flag`,
 1 AS `cricket_board`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `v_countries_leagues`
--

DROP TABLE IF EXISTS `v_countries_leagues`;
/*!50001 DROP VIEW IF EXISTS `v_countries_leagues`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `v_countries_leagues` AS SELECT 
 1 AS `country_id`,
 1 AS `country_name`,
 1 AS `short_name`,
 1 AS `flag`,
 1 AS `board`,
 1 AS `country_captain`,
 1 AS `world_cups_won`,
 1 AS `league_id`,
 1 AS `league_name`,
 1 AS `league_format`,
 1 AS `league_established`,
 1 AS `league_description`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `v_teams_players`
--

DROP TABLE IF EXISTS `v_teams_players`;
/*!50001 DROP VIEW IF EXISTS `v_teams_players`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `v_teams_players` AS SELECT 
 1 AS `team_id`,
 1 AS `team_name`,
 1 AS `team_captain`,
 1 AS `team_coach`,
 1 AS `home_ground`,
 1 AS `team_titles`,
 1 AS `player_id`,
 1 AS `player_name`,
 1 AS `player_role`,
 1 AS `batting_style`,
 1 AS `bowling_style`,
 1 AS `age`,
 1 AS `matches`,
 1 AS `runs`,
 1 AS `wickets`*/;
SET character_set_client = @saved_cs_client;

--
-- Table structure for table `wide_ids`
--

DROP TABLE IF EXISTS `wide_ids`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `wide_ids` (
  `id` bigint DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `wide_ids`
--

LOCK TABLES `wide_ids` WRITE;
/*!40000 ALTER TABLE `wide_ids` DISABLE KEYS */;
INSERT INTO `wide_ids` VALUES (1),(2),(3),(1),(2),(3);
/*!40000 ALTER TABLE `wide_ids` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'cricket_universe'
--

--
-- Dumping routines for database 'cricket_universe'
--
/*!50003 DROP FUNCTION IF EXISTS `fn_batting_average` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` FUNCTION `fn_batting_average`(p_runs INT, p_matches INT) RETURNS decimal(10,2)
    DETERMINISTIC
BEGIN
    IF p_matches IS NULL OR p_matches = 0 THEN
        RETURN 0.00;
    END IF;
    RETURN ROUND(p_runs / p_matches, 2);
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP FUNCTION IF EXISTS `fn_format_player_label` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` FUNCTION `fn_format_player_label`(p_name VARCHAR(100) CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci,
                                        p_role VARCHAR(60)  CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci,
                                        p_team VARCHAR(200) CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci) RETURNS varchar(300) CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci
    DETERMINISTIC
BEGIN
    RETURN CONCAT(p_name, ' [', p_role, '] — ', p_team);
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP FUNCTION IF EXISTS `fn_player_grade` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` FUNCTION `fn_player_grade`(p_runs INT, p_wickets INT, p_role VARCHAR(60) CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci) RETURNS varchar(20) CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci
    DETERMINISTIC
BEGIN
    DECLARE grade VARCHAR(20) CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci;
    IF p_role = 'Batsman' OR p_role = 'Wicketkeeper-Batsman' THEN
        SET grade = CASE
            WHEN p_runs >= 8000 THEN 'Legendary'
            WHEN p_runs >= 5000 THEN 'Elite'
            WHEN p_runs >= 3000 THEN 'Excellent'
            WHEN p_runs >= 1000 THEN 'Good'
            ELSE 'Developing'
        END;
    ELSEIF p_role = 'Bowler' THEN
        SET grade = CASE
            WHEN p_wickets >= 200 THEN 'Legendary'
            WHEN p_wickets >= 100 THEN 'Elite'
            WHEN p_wickets >= 50  THEN 'Excellent'
            WHEN p_wickets >= 20  THEN 'Good'
            ELSE 'Developing'
        END;
    ELSE
        SET grade = CASE
            WHEN p_runs >= 5000 AND p_wickets >= 100 THEN 'Legendary'
            WHEN p_runs >= 3000 OR  p_wickets >= 50  THEN 'Elite'
            WHEN p_runs >= 1000 OR  p_wickets >= 20  THEN 'Good'
            ELSE 'Developing'
        END;
    END IF;
    RETURN grade;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `EmployeeCount` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` PROCEDURE `EmployeeCount`(
    OUT total INT
)
BEGIN
    SELECT COUNT(*) INTO total
    FROM Employee;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `GetDashboard` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` PROCEDURE `GetDashboard`()
BEGIN
    SELECT * FROM Employee;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `GetDashboard1` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` PROCEDURE `GetDashboard1`()
BEGIN
    SELECT * FROM Employee;
    SELECT * FROM Employee;
    SELECT * FROM Employee;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `GetDashboard3` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` PROCEDURE `GetDashboard3`()
BEGIN
    SELECT * FROM Employee;
    SELECT e2.employee_id, e2.employee_name FROM Employee e2;
    SELECT e3.manager_id, e3.department_id, e3.salary FROM Employee e3;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `GetDashboard4` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` PROCEDURE `GetDashboard4`()
BEGIN
    SELECT * FROM Employee;
    SELECT e2.employee_id, e2.employee_name FROM Employee e2;
    SELECT e3.manager_id, e3.department_id, e3.salary FROM Employee e3;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `GetEmployees` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` PROCEDURE `GetEmployees`()
BEGIN
    SELECT * FROM Employee;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `sp_all_players_detail` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` PROCEDURE `sp_all_players_detail`(
    IN p_country_id VARCHAR(20) CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci,
    IN p_role       VARCHAR(60) CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci
)
BEGIN
    SELECT
        cr.id              AS player_id,
        cr.name            AS player_name,
        cr.role,
        cr.batting_style,
        cr.bowling_style,
        cr.age,
        cr.matches,
        cr.runs,
        cr.wickets,
        t.id               AS team_id,
        t.name             AS team_name,
        t.captain          AS team_captain,
        l.id               AS league_id,
        l.name             AS league_name,
        l.format           AS league_format,
        c.id               AS country_id,
        c.name             AS country_name,
        c.short_name       AS country_code,
        c.flag
    FROM cricketers cr
    JOIN teams   t ON t.id  = cr.team_id
    JOIN leagues l ON l.id  = t.league_id
    JOIN countries c ON c.id = l.country_id
    WHERE (p_country_id IS NULL OR p_country_id = '' OR c.id   = p_country_id)
      AND (p_role       IS NULL OR p_role       = '' OR cr.role = p_role)
    ORDER BY c.name, l.name, t.name, cr.name;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `sp_analytics_demo` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` PROCEDURE `sp_analytics_demo`()
BEGIN
    
    SELECT
        role,
        COUNT(*)                                                 AS player_count,
        SUM(runs)                                                AS total_runs,
        MAX(runs)                                                AS highest_score,
        MIN(runs)                                                AS lowest_score,
        ROUND(AVG(runs), 2)                                      AS avg_runs,
        SUM(wickets)                                             AS total_wickets,
        ROUND(AVG(wickets), 2)                                   AS avg_wickets,
        ROUND(SUM(runs) / NULLIF(SUM(matches), 0), 2)           AS overall_average
    FROM cricketers
    GROUP BY role
    HAVING COUNT(*) > 0
    ORDER BY total_runs DESC;

    
    SELECT
        cr.name, cr.role, cr.runs, cr.wickets,
        t.name AS team, l.name AS league, l.format, c.name AS country, c.world_cups_won
    FROM cricketers cr
    INNER JOIN teams   t ON t.id = cr.team_id
    INNER JOIN leagues l ON l.id = t.league_id
    INNER JOIN countries c ON c.id = l.country_id
    ORDER BY c.name, cr.runs DESC;

    
    SELECT
        c.name, c.board,
        COUNT(l.id)                              AS league_count,
        COALESCE(SUM(l.established), 0)          AS sum_established_years
    FROM countries c
    LEFT JOIN leagues l ON l.country_id = c.id
    GROUP BY c.id, c.name, c.board
    ORDER BY league_count DESC;

    
    SELECT
        cr.name,
        UPPER(cr.name)                             AS name_upper,
        LENGTH(cr.name)                            AS name_length,
        SUBSTRING(cr.name, 1, 5)                   AS name_prefix,
        CONCAT(cr.name, ' (', cr.role, ')')        AS display_label,
        ROUND(cr.runs / NULLIF(cr.matches, 0), 2)  AS batting_avg,
        FLOOR(cr.runs / 100)                       AS centuries_approx,
        COALESCE(cr.bowling_style, 'N/A')          AS bowling_style,
        YEAR(cr.created_at)                        AS joined_year,
        DATE_FORMAT(cr.created_at, '%d %b %Y')    AS joined_formatted,
        DATEDIFF(NOW(), cr.created_at)             AS days_since_added
    FROM cricketers cr
    ORDER BY cr.runs DESC
    LIMIT 20;

    
    SELECT
        cr.name, cr.runs, c.name AS country, country_avg.avg_runs
    FROM cricketers cr
    JOIN teams   t ON t.id = cr.team_id
    JOIN leagues l ON l.id = t.league_id
    JOIN countries c ON c.id = l.country_id
    JOIN (
        SELECT l2.country_id, ROUND(AVG(cr2.runs), 2) AS avg_runs
        FROM cricketers cr2
        JOIN teams   t2 ON t2.id = cr2.team_id
        JOIN leagues l2 ON l2.id = t2.league_id
        GROUP BY l2.country_id
    ) AS country_avg ON country_avg.country_id = c.id
    WHERE cr.runs > country_avg.avg_runs
    ORDER BY c.name, cr.runs DESC;

    
    SELECT
        cr.name, cr.role, cr.runs, cr.wickets, cr.matches,
        CASE
            WHEN cr.runs >= 5000 AND cr.wickets >= 100 THEN 'Elite All-rounder'
            WHEN cr.runs >= 3000 OR  cr.wickets >= 50  THEN 'Good Performer'
            WHEN cr.runs BETWEEN 1000 AND 2999          THEN 'Developing'
            ELSE 'Emerging'
        END AS performance_tier
    FROM cricketers cr
    WHERE cr.role IN ('All-rounder', 'Batsman', 'Bowler')
      AND cr.matches > 0
    ORDER BY cr.runs DESC, cr.wickets DESC;

    
    SELECT
        t.name AS team, l.name AS league,
        (SELECT COUNT(*) FROM cricketers cr2 WHERE cr2.team_id = t.id) AS player_count,
        (
            SELECT ROUND(AVG(cnt), 1) FROM (
                SELECT COUNT(*) AS cnt
                FROM cricketers cr3
                JOIN teams t3 ON t3.id = cr3.team_id
                WHERE t3.league_id = t.league_id
                GROUP BY cr3.team_id
            ) sub_avg
        ) AS league_avg_players
    FROM teams t
    JOIN leagues l ON l.id = t.league_id
    HAVING player_count > league_avg_players
    ORDER BY player_count DESC;

    
    SELECT c.id, c.name, c.board
    FROM countries c
    WHERE EXISTS (
        SELECT 1 FROM leagues l
        WHERE l.country_id = c.id AND l.format = 'T20'
    )
    ORDER BY c.name;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `sp_cursor_role_run_totals` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` PROCEDURE `sp_cursor_role_run_totals`()
BEGIN
    DECLARE v_done      INT DEFAULT 0;
    DECLARE v_player_id VARCHAR(100) CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci;
    DECLARE v_name      VARCHAR(100) CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci;
    DECLARE v_role      VARCHAR(60)  CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci;
    DECLARE v_runs      INT;
    DECLARE v_matches   INT;

    DECLARE v_bat_runs  BIGINT DEFAULT 0;
    DECLARE v_bowl_runs BIGINT DEFAULT 0;
    DECLARE v_all_runs  BIGINT DEFAULT 0;
    DECLARE v_wk_runs   BIGINT DEFAULT 0;
    DECLARE v_wkb_runs  BIGINT DEFAULT 0;

    DECLARE cur_players CURSOR FOR
        SELECT id, name, role, runs, matches FROM cricketers ORDER BY role, name;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = 1;

    DROP TEMPORARY TABLE IF EXISTS tmp_role_totals;
    CREATE TEMPORARY TABLE tmp_role_totals (
        role         VARCHAR(60)    CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci,
        total_runs   BIGINT,
        player_count INT,
        avg_runs     DECIMAL(10,2)
    );

    OPEN cur_players;

    read_loop: LOOP
        FETCH cur_players INTO v_player_id, v_name, v_role, v_runs, v_matches;
        IF v_done THEN LEAVE read_loop; END IF;

        CASE v_role
            WHEN 'Batsman'             THEN SET v_bat_runs  = v_bat_runs  + COALESCE(v_runs, 0);
            WHEN 'Bowler'              THEN SET v_bowl_runs = v_bowl_runs + COALESCE(v_runs, 0);
            WHEN 'All-rounder'         THEN SET v_all_runs  = v_all_runs  + COALESCE(v_runs, 0);
            WHEN 'Wicketkeeper'        THEN SET v_wk_runs   = v_wk_runs   + COALESCE(v_runs, 0);
            WHEN 'Wicketkeeper-Batsman'THEN SET v_wkb_runs  = v_wkb_runs  + COALESCE(v_runs, 0);
            ELSE BEGIN END;
        END CASE;
    END LOOP;

    CLOSE cur_players;

    INSERT INTO tmp_role_totals
    SELECT role, SUM(runs), COUNT(*), ROUND(AVG(runs), 2)
    FROM cricketers
    GROUP BY role;

    SELECT * FROM tmp_role_totals ORDER BY total_runs DESC;
    DROP TEMPORARY TABLE IF EXISTS tmp_role_totals;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `sp_list_countries` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` PROCEDURE `sp_list_countries`(
    IN p_search VARCHAR(100) CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci
)
BEGIN
    IF p_search IS NULL OR p_search = '' THEN
        SELECT id, name, short_name, flag, description, board, captain, coach,
               world_cups_won, established, famous_players, created_at
        FROM countries
        ORDER BY name;
    ELSE
        SELECT id, name, short_name, flag, description, board, captain, coach,
               world_cups_won, established, famous_players, created_at
        FROM countries
        WHERE name       LIKE CONCAT('%', p_search, '%')
           OR short_name LIKE CONCAT('%', p_search, '%')
           OR board      LIKE CONCAT('%', p_search, '%')
        ORDER BY name;
    END IF;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `sp_list_leagues` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` PROCEDURE `sp_list_leagues`(
    IN p_country_id VARCHAR(20)  CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci,
    IN p_search     VARCHAR(100) CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci
)
BEGIN
    SELECT l.id, l.name, l.country_id, c.name AS country_name,
           l.description, l.format, l.established, l.trophy, l.image, l.created_at
    FROM leagues l
    JOIN countries c ON c.id = l.country_id
    WHERE (p_country_id IS NULL OR p_country_id = '' OR l.country_id = p_country_id)
      AND (p_search IS NULL OR p_search = '' OR l.name LIKE CONCAT('%', p_search, '%'))
    ORDER BY c.name, l.name;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `sp_list_players` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` PROCEDURE `sp_list_players`(
    IN p_team_id VARCHAR(60) CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci,
    IN p_role    VARCHAR(60) CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci
)
BEGIN
    SELECT cr.id, cr.name, cr.team_id, t.name AS team_name,
           cr.role, cr.batting_style, cr.bowling_style,
           cr.age, cr.matches, cr.runs, cr.wickets,
           cr.country, cr.description, cr.image, cr.created_at
    FROM cricketers cr
    JOIN teams t ON t.id = cr.team_id
    WHERE (p_team_id IS NULL OR p_team_id = '' OR cr.team_id = p_team_id)
      AND (p_role    IS NULL OR p_role    = '' OR cr.role    = p_role)
    ORDER BY t.name, cr.name;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `sp_list_teams` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` PROCEDURE `sp_list_teams`(
    IN p_league_id VARCHAR(60) CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci
)
BEGIN
    SELECT t.id, t.name, t.league_id, l.name AS league_name,
           t.captain, t.coach, t.home_ground, t.titles, t.logo, t.description, t.created_at
    FROM teams t
    JOIN leagues l ON l.id = t.league_id
    WHERE (p_league_id IS NULL OR p_league_id = '' OR t.league_id = p_league_id)
    ORDER BY l.name, t.name;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `sp_window_functions_demo` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`abhig`@`localhost` PROCEDURE `sp_window_functions_demo`()
BEGIN
    
    SELECT
        cr.name,
        t.name                                                            AS team,
        cr.runs,
        RANK()       OVER (PARTITION BY cr.team_id ORDER BY cr.runs DESC) AS run_rank,
        DENSE_RANK() OVER (PARTITION BY cr.team_id ORDER BY cr.runs DESC) AS run_dense_rank,
        ROW_NUMBER() OVER (PARTITION BY cr.team_id ORDER BY cr.runs DESC) AS row_num
    FROM cricketers cr
    JOIN teams t ON t.id = cr.team_id
    ORDER BY t.name, run_rank;

    
    SELECT
        c.name                                                             AS country,
        cr.name                                                            AS player,
        cr.runs,
        SUM(cr.runs) OVER (PARTITION BY c.id ORDER BY cr.runs DESC)        AS cumulative_runs,
        ROUND(AVG(cr.runs) OVER (PARTITION BY c.id), 2)                   AS country_avg_runs,
        cr.runs - AVG(cr.runs) OVER (PARTITION BY c.id)                   AS deviation_from_avg
    FROM cricketers cr
    JOIN teams   t ON t.id = cr.team_id
    JOIN leagues l ON l.id = t.league_id
    JOIN countries c ON c.id = l.country_id
    ORDER BY c.name, cr.runs DESC;

    
    SELECT
        name   AS team,
        titles,
        NTILE(4) OVER (ORDER BY titles DESC) AS quartile
    FROM teams
    ORDER BY quartile, titles DESC;

    
    SELECT
        cr.name,
        t.name                                                          AS team,
        cr.runs,
        LAG(cr.runs)  OVER (PARTITION BY cr.team_id ORDER BY cr.runs)  AS prev_player_runs,
        LEAD(cr.runs) OVER (PARTITION BY cr.team_id ORDER BY cr.runs)  AS next_player_runs,
        cr.runs - LAG(cr.runs, 1, 0) OVER (PARTITION BY cr.team_id ORDER BY cr.runs) AS diff_from_prev
    FROM cricketers cr
    JOIN teams t ON t.id = cr.team_id
    ORDER BY t.name, cr.runs;

    
    SELECT DISTINCT
        l.name                                                            AS league,
        COUNT(t.id) OVER (PARTITION BY l.id)                             AS total_teams,
        FIRST_VALUE(t.name) OVER (PARTITION BY l.id ORDER BY t.titles DESC) AS most_titled_team,
        LAST_VALUE(t.name)  OVER (
            PARTITION BY l.id ORDER BY t.titles DESC
            ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
        )                                                                 AS least_titled_team
    FROM leagues l
    JOIN teams t ON t.league_id = l.id
    ORDER BY l.name;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Current Database: `cricket_universe`
--

USE `cricket_universe`;

--
-- Final view structure for view `v_all_players_detail`
--

/*!50001 DROP VIEW IF EXISTS `v_all_players_detail`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`abhig`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_all_players_detail` AS select `cr`.`id` AS `player_id`,`cr`.`name` AS `player_name`,`cr`.`role` AS `role`,`cr`.`batting_style` AS `batting_style`,`cr`.`bowling_style` AS `bowling_style`,`cr`.`age` AS `age`,`cr`.`matches` AS `matches`,`cr`.`runs` AS `runs`,`cr`.`wickets` AS `wickets`,`cr`.`country` AS `player_country_origin`,`t`.`id` AS `team_id`,`t`.`name` AS `team_name`,`t`.`captain` AS `team_captain`,`t`.`home_ground` AS `home_ground`,`l`.`id` AS `league_id`,`l`.`name` AS `league_name`,`l`.`format` AS `league_format`,`c`.`id` AS `country_id`,`c`.`name` AS `country_name`,`c`.`short_name` AS `country_short_name`,`c`.`flag` AS `country_flag`,`c`.`board` AS `cricket_board` from (((`cricketers` `cr` join `teams` `t` on((`t`.`id` = `cr`.`team_id`))) join `leagues` `l` on((`l`.`id` = `t`.`league_id`))) join `countries` `c` on((`c`.`id` = `l`.`country_id`))) order by `c`.`name`,`l`.`name`,`t`.`name`,`cr`.`name` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_countries_leagues`
--

/*!50001 DROP VIEW IF EXISTS `v_countries_leagues`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`abhig`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_countries_leagues` AS select `c`.`id` AS `country_id`,`c`.`name` AS `country_name`,`c`.`short_name` AS `short_name`,`c`.`flag` AS `flag`,`c`.`board` AS `board`,`c`.`captain` AS `country_captain`,`c`.`world_cups_won` AS `world_cups_won`,`l`.`id` AS `league_id`,`l`.`name` AS `league_name`,`l`.`format` AS `league_format`,`l`.`established` AS `league_established`,`l`.`description` AS `league_description` from (`countries` `c` left join `leagues` `l` on((`l`.`country_id` = `c`.`id`))) order by `c`.`name`,`l`.`name` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_teams_players`
--

/*!50001 DROP VIEW IF EXISTS `v_teams_players`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`abhig`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_teams_players` AS select `t`.`id` AS `team_id`,`t`.`name` AS `team_name`,`t`.`captain` AS `team_captain`,`t`.`coach` AS `team_coach`,`t`.`home_ground` AS `home_ground`,`t`.`titles` AS `team_titles`,`cr`.`id` AS `player_id`,`cr`.`name` AS `player_name`,`cr`.`role` AS `player_role`,`cr`.`batting_style` AS `batting_style`,`cr`.`bowling_style` AS `bowling_style`,`cr`.`age` AS `age`,`cr`.`matches` AS `matches`,`cr`.`runs` AS `runs`,`cr`.`wickets` AS `wickets` from (`teams` `t` left join `cricketers` `cr` on((`cr`.`team_id` = `t`.`id`))) order by `t`.`name`,`cr`.`name` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-25 17:59:32
