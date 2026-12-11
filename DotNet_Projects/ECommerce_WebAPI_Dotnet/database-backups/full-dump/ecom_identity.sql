-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: 127.0.0.1    Database: ecom_identity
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
-- Current Database: `ecom_identity`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `ecom_identity` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `ecom_identity`;

--
-- Table structure for table `AspNetRoleClaims`
--

DROP TABLE IF EXISTS `AspNetRoleClaims`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `AspNetRoleClaims` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `RoleId` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `ClaimType` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `ClaimValue` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  PRIMARY KEY (`Id`),
  KEY `IX_AspNetRoleClaims_RoleId` (`RoleId`),
  CONSTRAINT `FK_AspNetRoleClaims_AspNetRoles_RoleId` FOREIGN KEY (`RoleId`) REFERENCES `AspNetRoles` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `AspNetRoleClaims`
--

LOCK TABLES `AspNetRoleClaims` WRITE;
/*!40000 ALTER TABLE `AspNetRoleClaims` DISABLE KEYS */;
/*!40000 ALTER TABLE `AspNetRoleClaims` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `AspNetRoles`
--

DROP TABLE IF EXISTS `AspNetRoles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `AspNetRoles` (
  `Id` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `Name` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `NormalizedName` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `ConcurrencyStamp` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `RoleNameIndex` (`NormalizedName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `AspNetRoles`
--

LOCK TABLES `AspNetRoles` WRITE;
/*!40000 ALTER TABLE `AspNetRoles` DISABLE KEYS */;
INSERT INTO `AspNetRoles` VALUES ('08df55c5-63aa-4da5-8c5d-2c81316b63a1','Admin','ADMIN',NULL),('08df55c5-63b9-41c7-867d-c32b51998d43','Manager','MANAGER',NULL),('08df55c5-63b9-4d92-82eb-e86240cb1977','Customer','CUSTOMER',NULL);
/*!40000 ALTER TABLE `AspNetRoles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `AspNetUserClaims`
--

DROP TABLE IF EXISTS `AspNetUserClaims`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `AspNetUserClaims` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `UserId` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `ClaimType` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `ClaimValue` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  PRIMARY KEY (`Id`),
  KEY `IX_AspNetUserClaims_UserId` (`UserId`),
  CONSTRAINT `FK_AspNetUserClaims_AspNetUsers_UserId` FOREIGN KEY (`UserId`) REFERENCES `AspNetUsers` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `AspNetUserClaims`
--

LOCK TABLES `AspNetUserClaims` WRITE;
/*!40000 ALTER TABLE `AspNetUserClaims` DISABLE KEYS */;
/*!40000 ALTER TABLE `AspNetUserClaims` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `AspNetUserLogins`
--

DROP TABLE IF EXISTS `AspNetUserLogins`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `AspNetUserLogins` (
  `LoginProvider` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ProviderKey` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ProviderDisplayName` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `UserId` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  PRIMARY KEY (`LoginProvider`,`ProviderKey`),
  KEY `IX_AspNetUserLogins_UserId` (`UserId`),
  CONSTRAINT `FK_AspNetUserLogins_AspNetUsers_UserId` FOREIGN KEY (`UserId`) REFERENCES `AspNetUsers` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `AspNetUserLogins`
--

LOCK TABLES `AspNetUserLogins` WRITE;
/*!40000 ALTER TABLE `AspNetUserLogins` DISABLE KEYS */;
/*!40000 ALTER TABLE `AspNetUserLogins` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `AspNetUserRoles`
--

DROP TABLE IF EXISTS `AspNetUserRoles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `AspNetUserRoles` (
  `UserId` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `RoleId` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  PRIMARY KEY (`UserId`,`RoleId`),
  KEY `IX_AspNetUserRoles_RoleId` (`RoleId`),
  CONSTRAINT `FK_AspNetUserRoles_AspNetRoles_RoleId` FOREIGN KEY (`RoleId`) REFERENCES `AspNetRoles` (`Id`) ON DELETE CASCADE,
  CONSTRAINT `FK_AspNetUserRoles_AspNetUsers_UserId` FOREIGN KEY (`UserId`) REFERENCES `AspNetUsers` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `AspNetUserRoles`
--

LOCK TABLES `AspNetUserRoles` WRITE;
/*!40000 ALTER TABLE `AspNetUserRoles` DISABLE KEYS */;
INSERT INTO `AspNetUserRoles` VALUES ('08df55c5-63ca-4b6e-8d08-424d9ebb2009','08df55c5-63aa-4da5-8c5d-2c81316b63a1'),('08df55c5-63ef-467a-85f6-611d6f8fa0fb','08df55c5-63aa-4da5-8c5d-2c81316b63a1'),('08df55c5-63fd-4759-8dcc-6856299778e2','08df55c5-63b9-41c7-867d-c32b51998d43'),('08df55c5-640b-417e-8714-b78ace151b16','08df55c5-63b9-4d92-82eb-e86240cb1977'),('08df55c5-641a-4e0c-86ce-0759f14966c8','08df55c5-63b9-4d92-82eb-e86240cb1977'),('08df55c8-edc4-4eb7-8404-af636ef45848','08df55c5-63b9-4d92-82eb-e86240cb1977'),('08df55ca-1c8c-4705-8b29-67d368f588c3','08df55c5-63b9-4d92-82eb-e86240cb1977'),('08df55ca-bfc7-4ee6-860f-0b54f105ca54','08df55c5-63b9-4d92-82eb-e86240cb1977'),('08df55cb-0483-42ff-89af-f809f2b74909','08df55c5-63b9-4d92-82eb-e86240cb1977'),('08df55cd-7b90-41d7-89da-a0dea4beacf2','08df55c5-63b9-4d92-82eb-e86240cb1977');
/*!40000 ALTER TABLE `AspNetUserRoles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `AspNetUserTokens`
--

DROP TABLE IF EXISTS `AspNetUserTokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `AspNetUserTokens` (
  `UserId` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `LoginProvider` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Value` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  PRIMARY KEY (`UserId`,`LoginProvider`,`Name`),
  CONSTRAINT `FK_AspNetUserTokens_AspNetUsers_UserId` FOREIGN KEY (`UserId`) REFERENCES `AspNetUsers` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `AspNetUserTokens`
--

LOCK TABLES `AspNetUserTokens` WRITE;
/*!40000 ALTER TABLE `AspNetUserTokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `AspNetUserTokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `AspNetUsers`
--

DROP TABLE IF EXISTS `AspNetUsers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `AspNetUsers` (
  `Id` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `FirstName` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `LastName` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `IsActive` tinyint(1) NOT NULL,
  `CreatedAt` datetime(6) NOT NULL,
  `UserName` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `NormalizedUserName` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `Email` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `NormalizedEmail` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `EmailConfirmed` tinyint(1) NOT NULL,
  `PasswordHash` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `SecurityStamp` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `ConcurrencyStamp` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `PhoneNumber` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `PhoneNumberConfirmed` tinyint(1) NOT NULL,
  `TwoFactorEnabled` tinyint(1) NOT NULL,
  `LockoutEnd` datetime(6) DEFAULT NULL,
  `LockoutEnabled` tinyint(1) NOT NULL,
  `AccessFailedCount` int NOT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `UserNameIndex` (`NormalizedUserName`),
  KEY `EmailIndex` (`NormalizedEmail`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `AspNetUsers`
--

LOCK TABLES `AspNetUsers` WRITE;
/*!40000 ALTER TABLE `AspNetUsers` DISABLE KEYS */;
INSERT INTO `AspNetUsers` VALUES ('08df55c5-63ca-4b6e-8d08-424d9ebb2009','Abhi','G',1,'2026-12-09 07:23:58.007578','abhig','ABHIG','abhig@ecom.local','ABHIG@ECOM.LOCAL',1,'AQAAAAIAAYagAAAAEMfa4FXQgx4sZW3FcUJ2s52rNHDwDR7KdkHhHC78B9/0cbIyWi7hJn3laER04dG/OQ==','MQSEZU6T2LFHTFATG7JMZQ5D35NO33C7','888ab17d-05a4-4a6d-aab6-46685eb2f33f',NULL,0,0,NULL,1,1),('08df55c5-63ef-467a-85f6-611d6f8fa0fb','System','Admin',1,'2026-12-09 07:23:58.270505','admin','ADMIN','admin@ecom.local','ADMIN@ECOM.LOCAL',1,'AQAAAAIAAYagAAAAEP6SkouagVGJ5t0wxJCwpY4NrtaSDO2a5YUADsJq8P6huz7qk9uXqKEhtZvmZgCPxQ==','H5A6CTGGL33NBTWRIBQC325YDAOX3T2X','2d1a6342-a109-4f1a-a867-4a874b8bd8ad',NULL,0,0,NULL,1,0),('08df55c5-63fd-4759-8dcc-6856299778e2','Mona','Manager',1,'2026-12-09 07:23:58.360557','manager1','MANAGER1','manager1@ecom.local','MANAGER1@ECOM.LOCAL',1,'AQAAAAIAAYagAAAAEMRJsg5p4H0XQao2KeVNpusUXuq3HNvlNuzPHIQuDjMbctA5DLlmt+SCRKB8cpqM/Q==','LVT54YF6MGCGRU4KDIPU3XJKL3KU3KD2','c43f451f-b198-4d88-97c8-33114f47f4fc',NULL,0,0,NULL,1,0),('08df55c5-640b-417e-8714-b78ace151b16','Alice','Customer',1,'2026-12-09 07:23:58.450399','alice','ALICE','alice@ecom.local','ALICE@ECOM.LOCAL',1,'AQAAAAIAAYagAAAAEN7Z+P59iVCbrrLjw+zqyiW3N89729ztMqHxyLho1lc45DOsxTi03ma19P6YXyLy7A==','5Q64N45LZKVU6PQUMQ6J2X3U6S24UB52','cd8a2516-3f2c-438b-a68f-c0d00010149a',NULL,0,0,NULL,1,0),('08df55c5-641a-4e0c-86ce-0759f14966c8','Bob','Customer',1,'2026-12-09 07:23:58.540035','bob','BOB','bob@ecom.local','BOB@ECOM.LOCAL',1,'AQAAAAIAAYagAAAAECEF4zoob3wPicCIimPgVBWGcIL0D0iTlWd9Ix6oVrzAoQQELyi8RYsBktjN+jhBtg==','NDJM75ABQ2AHHGUHPCVQEJ5ZW2W6Z7K3','6db837e2-16a8-4953-ba49-f8c7ec4c3906',NULL,0,0,NULL,1,0),('08df55c8-edc4-4eb7-8404-af636ef45848','Test','Customer',1,'2026-12-09 07:49:17.669696','cust_a77dce','CUST_A77DCE','cust_a77dce@ecom.local','CUST_A77DCE@ECOM.LOCAL',0,'AQAAAAIAAYagAAAAEA74mFoaxECyAiXvZlKwmzijz2+8/mjQ7Vm3/HHx4zqPzwJ+lPYOh7d4UozjPK0ROg==','EQFZOTZXJRPH5F4PY27MEOKO6D2Z3FR6','e099ad43-e1e9-413c-85f7-58eeee16a9b2',NULL,0,0,NULL,1,0),('08df55ca-1c8c-4705-8b29-67d368f588c3','Test','Customer',1,'2026-12-09 07:57:44.026537','cust_6bb6dd','CUST_6BB6DD','cust_6bb6dd@ecom.local','CUST_6BB6DD@ECOM.LOCAL',0,'AQAAAAIAAYagAAAAECYmS379/w6pjEOEYA88NNP0CdCaZv6gwv9F3AY/ENBBO9zZfYolEzWHtRkqslXLBw==','NKGO57P4CWR6SYUWFDD5EVEL2HKHARRM','f8b6714b-b332-4819-86fc-07b680ffa4f4',NULL,0,0,NULL,1,0),('08df55ca-bfc7-4ee6-860f-0b54f105ca54','Test','Customer',1,'2026-12-09 08:02:19.059506','cust_10c803','CUST_10C803','cust_10c803@ecom.local','CUST_10C803@ECOM.LOCAL',0,'AQAAAAIAAYagAAAAEEu7/7O2JgdEiTwhRa6u35+uUt74TUoxww0y4xRYtp7qq/BbcdN5ocXYu1tjNXPG+w==','DL4W4JZWUEGOIGSZNUSK4DNIWGUQE5LM','8487d662-f52f-4c10-b40a-0607e968fedc',NULL,0,0,NULL,1,0),('08df55cb-0483-42ff-89af-f809f2b74909','Test','Customer',1,'2026-12-09 08:04:15.045061','cust_29ee12','CUST_29EE12','cust_29ee12@ecom.local','CUST_29EE12@ECOM.LOCAL',0,'AQAAAAIAAYagAAAAEKMGuzWTaICEXJJU11NT//e+oVASuwTD+xCAiDQ6Nu5ChSCnkFLUWlAwtQOc0XrgZw==','EEPNTPZHNZRR4HXMYJC26UCJKK3TBXSJ','1adda3d7-d5b0-4de4-8c14-3d5dc5938748',NULL,0,0,NULL,1,0),('08df55cd-7b90-41d7-89da-a0dea4beacf2','Test','Customer',1,'2026-12-09 08:21:53.790750','cust_9746f9','CUST_9746F9','cust_9746f9@ecom.local','CUST_9746F9@ECOM.LOCAL',0,'AQAAAAIAAYagAAAAEIdBbPqQSXgp/65ahWqYWY+F9GMa7d4AmOFup811E68VcnCsyEjpQ3z/Smk5kED5lQ==','YMGQBAIYJMOHDWEEGK52XEV6NTSQVLPQ','72e2d768-6182-4a19-b817-6d84c2d6bb84',NULL,0,0,NULL,1,0);
/*!40000 ALTER TABLE `AspNetUsers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `OpenIddictApplications`
--

DROP TABLE IF EXISTS `OpenIddictApplications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `OpenIddictApplications` (
  `Id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ApplicationType` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `ClientId` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `ClientSecret` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `ClientType` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `ConcurrencyToken` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `ConsentType` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `DisplayName` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `DisplayNames` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `JsonWebKeySet` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `Permissions` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `PostLogoutRedirectUris` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `Properties` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `RedirectUris` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `Requirements` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `Settings` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `IX_OpenIddictApplications_ClientId` (`ClientId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `OpenIddictApplications`
--

LOCK TABLES `OpenIddictApplications` WRITE;
/*!40000 ALTER TABLE `OpenIddictApplications` DISABLE KEYS */;
INSERT INTO `OpenIddictApplications` VALUES ('5fb42424-d48e-47c0-8f13-96894246c52a',NULL,'gateway','AQAAAAEAACcQAAAAEPdaSJDwMf1ybNhpQfAAzPk/KRfJ1c5fV63/EAx6lR9CvBF3HVlQFbZGMk9QKnm8Gg==','confidential','7ae5d4e8-6d65-44d3-be0c-3870b54e06f8',NULL,'gateway',NULL,NULL,'[\"ept:token\",\"gt:client_credentials\",\"scp:api\"]',NULL,NULL,NULL,NULL,NULL),('66b2e7e9-288f-48d8-adea-bdf2d43eaa56',NULL,'order-service','AQAAAAEAACcQAAAAEP2nYnWyRtOS+tR1gT2aaW6akys9u1IO07fJlumcY07iILDuzA1bwAZ87LUhpIG7WA==','confidential','aa522361-2a91-42a3-ab7f-e5a52acf8108',NULL,'order-service',NULL,NULL,'[\"ept:token\",\"gt:client_credentials\",\"scp:api\"]',NULL,NULL,NULL,NULL,NULL),('7e10011d-2113-4d02-ba47-0bcec2ff05ea',NULL,'ecom-web',NULL,'public','e7c755c3-cc9b-4be9-a063-2ea07327435d',NULL,'ECom web / Swagger / SPA',NULL,NULL,'[\"ept:token\",\"ept:authorization\",\"ept:logout\",\"gt:password\",\"gt:refresh_token\",\"gt:authorization_code\",\"rst:code\",\"scp:email\",\"scp:profile\",\"scp:roles\",\"scp:api\",\"scp:offline_access\",\"scp:openid\"]','[\"http://localhost:4200/\"]',NULL,'[\"http://localhost:26080/swagger/oauth2-redirect.html\",\"http://localhost:4200/callback\",\"http://localhost:5173/callback\"]','[\"ft:pkce\"]',NULL),('878f986f-d2cf-4cdc-9dbc-e345e74bda9a',NULL,'review-service','AQAAAAEAACcQAAAAEN6Ilx4J8Ne0GJRYepDSgywIOzdyQ8T1I32ByKBau8S9VArVzwFiL7cQxyhiTtSM4A==','confidential','0032f602-51e3-4f46-8f95-bc1c053480be',NULL,'review-service',NULL,NULL,'[\"ept:token\",\"gt:client_credentials\",\"scp:api\"]',NULL,NULL,NULL,NULL,NULL),('f42e5400-7f4c-4341-a0d2-fee1fc880957',NULL,'wishlist-service','AQAAAAEAACcQAAAAEHlZL59Ay1t62TXvlEkvzcfX6hEK9T3ptnRetKByjqUdYZe+lPEwdllkzszRXtjZXQ==','confidential','36a569b8-295f-4f02-800a-d502be40f357',NULL,'wishlist-service',NULL,NULL,'[\"ept:token\",\"gt:client_credentials\",\"scp:api\"]',NULL,NULL,NULL,NULL,NULL),('ff6c9a20-6595-473d-b980-b22322df6762',NULL,'cart-service','AQAAAAEAACcQAAAAEELzVVg58Gwyl13+WDnUJvJ/24YYqFhyl7nUOoDytd1ktSzEToD5HvMWwhDNmtW/Ig==','confidential','33b1dcd6-81e8-445a-8404-e2df0a76fe29',NULL,'cart-service',NULL,NULL,'[\"ept:token\",\"gt:client_credentials\",\"scp:api\"]',NULL,NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `OpenIddictApplications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `OpenIddictAuthorizations`
--

DROP TABLE IF EXISTS `OpenIddictAuthorizations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `OpenIddictAuthorizations` (
  `Id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ApplicationId` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `ConcurrencyToken` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `CreationDate` datetime(6) DEFAULT NULL,
  `Properties` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `Scopes` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `Status` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `Subject` varchar(400) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `Type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  PRIMARY KEY (`Id`),
  KEY `IX_OpenIddictAuthorizations_ApplicationId_Status_Subject_Type` (`ApplicationId`,`Status`,`Subject`,`Type`),
  CONSTRAINT `FK_OpenIddictAuthorizations_OpenIddictApplications_ApplicationId` FOREIGN KEY (`ApplicationId`) REFERENCES `OpenIddictApplications` (`Id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `OpenIddictAuthorizations`
--

LOCK TABLES `OpenIddictAuthorizations` WRITE;
/*!40000 ALTER TABLE `OpenIddictAuthorizations` DISABLE KEYS */;
INSERT INTO `OpenIddictAuthorizations` VALUES ('01427ff1-9311-4159-b2eb-9e60a73b8e29','7e10011d-2113-4d02-ba47-0bcec2ff05ea','3d1edbfd-7856-4792-8826-3269de1d8472','2026-12-09 08:02:26.944784',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-63fd-4759-8dcc-6856299778e2','ad-hoc'),('025c3e15-c13c-4028-b38b-64ab9885092e','7e10011d-2113-4d02-ba47-0bcec2ff05ea','6a6ec2e3-024f-4f1c-abfb-6fd99cb76e6b','2026-12-09 08:04:16.208709',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','ad-hoc'),('08e6b31d-125a-4d84-8676-c7a87a25ba1e','7e10011d-2113-4d02-ba47-0bcec2ff05ea','9b05fa4f-988a-4b6c-accd-6ae83b7fb543','2026-12-09 07:57:52.587378',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-641a-4e0c-86ce-0759f14966c8','ad-hoc'),('0b0eac4b-f931-412c-b71a-f7a6ecd8d5ac','7e10011d-2113-4d02-ba47-0bcec2ff05ea','d42225fd-384a-42d4-8d76-072089169c2a','2026-12-09 08:01:12.803264',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','ad-hoc'),('203871dd-c2c6-4b44-9617-59eb95419887','7e10011d-2113-4d02-ba47-0bcec2ff05ea','5217a470-f77c-42ab-8026-2aad8a1918a1','2026-12-09 07:59:25.703789',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','ad-hoc'),('23da47ec-fe8f-4eba-8148-8d17a86d7dbd','7e10011d-2113-4d02-ba47-0bcec2ff05ea','36996b0d-218d-4635-9da7-bc6d70103b17','2026-12-09 07:57:50.254377',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','ad-hoc'),('24db2603-bbdb-44de-a9d6-ff3828e8c001','7e10011d-2113-4d02-ba47-0bcec2ff05ea','46b288e3-00ef-44af-af4c-98b25f67861a','2026-12-09 08:04:16.714869',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-641a-4e0c-86ce-0759f14966c8','ad-hoc'),('25265af3-9556-4115-8776-67eed002ef7f','7e10011d-2113-4d02-ba47-0bcec2ff05ea','f842703d-4923-4ace-9bff-a1f1c00411ac','2026-12-09 08:21:55.196549',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-63fd-4759-8dcc-6856299778e2','ad-hoc'),('27e6e99c-815d-4284-bc14-4f31d53a4437','7e10011d-2113-4d02-ba47-0bcec2ff05ea','acaded18-cc46-47d9-bb64-128818e5accf','2026-12-09 08:04:59.256207',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-640b-417e-8714-b78ace151b16','ad-hoc'),('2a4c4183-6715-4ea0-923b-d733817099f8','7e10011d-2113-4d02-ba47-0bcec2ff05ea','2629ad9e-59ba-4d2b-9744-702711023e40','2026-12-09 07:49:20.352392',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-63fd-4759-8dcc-6856299778e2','ad-hoc'),('31db9f50-4887-4b81-88cc-e001692a3e34','7e10011d-2113-4d02-ba47-0bcec2ff05ea','6b709ab1-c714-4d49-9c7c-e6b4fb922ba6','2026-12-09 08:04:16.587851',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-640b-417e-8714-b78ace151b16','ad-hoc'),('32a97d92-ebe9-42b1-a5b3-5a5552a0f09a','7e10011d-2113-4d02-ba47-0bcec2ff05ea','c5247d5a-d896-4009-938c-0c0eda075a4a','2026-12-09 08:21:54.936143',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','ad-hoc'),('3ce3d0b7-cf47-447e-a26a-839fd681f42b','7e10011d-2113-4d02-ba47-0bcec2ff05ea','1449ef0e-ba3e-4a0c-b676-aa73c0e0712e','2026-12-09 07:49:21.054283',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-641a-4e0c-86ce-0759f14966c8','ad-hoc'),('3f1d6538-9bff-486a-9116-02316f643cc6','7e10011d-2113-4d02-ba47-0bcec2ff05ea','f111873d-d7bd-4a46-b7e1-bf1f7186d7e2','2026-12-09 07:24:15.752375',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','ad-hoc'),('41ef4b0c-e65e-4bf3-b60c-0ef9180b0478','7e10011d-2113-4d02-ba47-0bcec2ff05ea','58d52c6d-f01c-4d1b-8d78-7045cbf2ddb0','2026-12-09 08:21:55.430933',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-641a-4e0c-86ce-0759f14966c8','ad-hoc'),('4324060d-0de6-41b0-aa91-6581524c818a','7e10011d-2113-4d02-ba47-0bcec2ff05ea','903d9a47-9a6d-4bd4-90c5-2a3b7dd7116b','2026-12-09 08:21:43.146045',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-640b-417e-8714-b78ace151b16','ad-hoc'),('46eea02b-03b3-4ba6-a718-64f0e09ef0b3','7e10011d-2113-4d02-ba47-0bcec2ff05ea','35121139-06cc-428e-b749-603abec8ed9e','2026-12-09 07:25:17.099879',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','ad-hoc'),('52e618a2-4b92-46b3-9cf3-d68c69bd0203','7e10011d-2113-4d02-ba47-0bcec2ff05ea','b16c59c0-64e4-4f50-bc4d-d82e0602e879','2026-12-09 08:21:54.575139',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55cd-7b90-41d7-89da-a0dea4beacf2','ad-hoc'),('54109a8a-31d0-4b25-8510-f26a819e5a32','7e10011d-2113-4d02-ba47-0bcec2ff05ea','a311a97e-2345-4e51-bff9-2b8779b7c1d3','2026-12-09 07:49:19.673733',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','ad-hoc'),('5ed230c3-1819-4b0f-95f5-83b0634985d1','7e10011d-2113-4d02-ba47-0bcec2ff05ea','be10c9aa-6715-46a3-b39b-b62e008c9685','2026-12-09 07:24:49.744284',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','ad-hoc'),('68fa5d15-b8b9-4e94-942d-2cf876c791a2','7e10011d-2113-4d02-ba47-0bcec2ff05ea','1f77a2f0-021f-4229-94ba-7e678dcddb19','2026-12-09 07:24:51.834489',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','ad-hoc'),('6c593eee-c821-446a-a696-cff848d5f9e9','7e10011d-2113-4d02-ba47-0bcec2ff05ea','60ada1a0-0419-43fe-8271-f57ceaf6ec1e','2026-12-09 08:04:16.460607',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-63fd-4759-8dcc-6856299778e2','ad-hoc'),('75a7bad6-4e43-4b44-be10-47be8dbdbbbe','7e10011d-2113-4d02-ba47-0bcec2ff05ea','1905cb41-d8a7-4849-ba71-8a8fe87575bd','2026-12-09 07:24:23.484321',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','ad-hoc'),('7843b14a-7f76-4f46-aa58-4355f375f433','7e10011d-2113-4d02-ba47-0bcec2ff05ea','3bba8bef-063c-42fa-9630-9fd5f0b65a57','2026-12-09 07:49:19.247599',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c8-edc4-4eb7-8404-af636ef45848','ad-hoc'),('7d2526a6-9c23-4183-9042-48250a0054d2','7e10011d-2113-4d02-ba47-0bcec2ff05ea','76d2e7b5-8b2d-4686-a586-f11996765b68','2026-12-09 07:57:52.125426',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-640b-417e-8714-b78ace151b16','ad-hoc'),('7eccf8be-4fce-4ffb-b279-9d4fe61f5e1d','7e10011d-2113-4d02-ba47-0bcec2ff05ea','0beb0c57-531b-4659-a404-30d224944779','2026-12-09 07:29:47.136691',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-640b-417e-8714-b78ace151b16','ad-hoc'),('8141302a-a9d4-4812-a1ef-466f6e3718ed','7e10011d-2113-4d02-ba47-0bcec2ff05ea','abc18afb-bca2-409c-870d-4e88d34c0829','2026-12-09 08:02:24.325208',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55ca-bfc7-4ee6-860f-0b54f105ca54','ad-hoc'),('92c52851-d487-45cf-8bba-faad64ed1bb6','7e10011d-2113-4d02-ba47-0bcec2ff05ea','ba37cb47-967e-45d6-82d5-6914c157f942','2026-12-09 08:02:27.873922',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-641a-4e0c-86ce-0759f14966c8','ad-hoc'),('946157b6-95ef-43cd-ae38-3e76bc7c4fdd','7e10011d-2113-4d02-ba47-0bcec2ff05ea','da7afb4b-d8c7-4d12-83a3-23154309177e','2026-12-09 07:49:20.736431',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-640b-417e-8714-b78ace151b16','ad-hoc'),('9e04e65b-a976-4d3b-a00e-bdc6106f7311','7e10011d-2113-4d02-ba47-0bcec2ff05ea','4eca4b40-b344-4963-b4ea-f993a0673d9c','2026-12-09 08:02:25.911880',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','ad-hoc'),('a27c7c36-b64c-471a-8e88-015b978e2d49','7e10011d-2113-4d02-ba47-0bcec2ff05ea','947dfc2c-bf50-44e4-b605-36c0ba360918','2026-12-09 08:04:15.839875',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55cb-0483-42ff-89af-f809f2b74909','ad-hoc'),('a73dc1cf-1fce-41f9-a667-57c09b645bbe','7e10011d-2113-4d02-ba47-0bcec2ff05ea','d0e4f691-422e-4789-b134-113960bf8e3d','2026-12-09 07:57:51.633376',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-63fd-4759-8dcc-6856299778e2','ad-hoc'),('ae896861-a643-4f80-aa61-885eda1bf035','7e10011d-2113-4d02-ba47-0bcec2ff05ea','100d3dd5-7101-431b-87ee-91511960f0d6','2026-12-09 08:02:27.403967',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-640b-417e-8714-b78ace151b16','ad-hoc'),('c5474c53-f6fb-4fd8-bb49-98ff8188a295','7e10011d-2113-4d02-ba47-0bcec2ff05ea','ec16922f-1c10-4603-b801-1b299414ff23','2026-12-09 08:13:41.106702',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-640b-417e-8714-b78ace151b16','ad-hoc'),('d6d9d73d-1dc5-43a6-a600-b67ad09ef97c','7e10011d-2113-4d02-ba47-0bcec2ff05ea','4e6797db-8715-439c-9b4d-589de55f8685','2026-12-09 07:57:48.794718',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55ca-1c8c-4705-8b29-67d368f588c3','ad-hoc'),('e7985898-9b65-414d-b0dc-aec6132e11a0','7e10011d-2113-4d02-ba47-0bcec2ff05ea','550930eb-f581-476c-aba1-30a23d77ba25','2026-12-09 07:49:44.776623',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','ad-hoc'),('ed2ce21c-a283-4d25-906f-242415f4c95f','7e10011d-2113-4d02-ba47-0bcec2ff05ea','4f500cf2-7003-4658-8d1b-5fc1df61cc5c','2026-12-09 08:17:34.556612',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-640b-417e-8714-b78ace151b16','ad-hoc'),('ef844afd-0d46-44d7-8498-4f8bbb8c703f','7e10011d-2113-4d02-ba47-0bcec2ff05ea','b79e8b4e-ac10-44b8-867f-363f72e40185','2026-12-09 08:21:55.313768',NULL,'[\"openid\",\"profile\",\"email\",\"roles\",\"offline_access\",\"api\"]','valid','08df55c5-640b-417e-8714-b78ace151b16','ad-hoc');
/*!40000 ALTER TABLE `OpenIddictAuthorizations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `OpenIddictScopes`
--

DROP TABLE IF EXISTS `OpenIddictScopes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `OpenIddictScopes` (
  `Id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ConcurrencyToken` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `Description` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `Descriptions` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `DisplayName` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `DisplayNames` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `Name` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `Properties` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `Resources` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `IX_OpenIddictScopes_Name` (`Name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `OpenIddictScopes`
--

LOCK TABLES `OpenIddictScopes` WRITE;
/*!40000 ALTER TABLE `OpenIddictScopes` DISABLE KEYS */;
/*!40000 ALTER TABLE `OpenIddictScopes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `OpenIddictTokens`
--

DROP TABLE IF EXISTS `OpenIddictTokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `OpenIddictTokens` (
  `Id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ApplicationId` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `AuthorizationId` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `ConcurrencyToken` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `CreationDate` datetime(6) DEFAULT NULL,
  `ExpirationDate` datetime(6) DEFAULT NULL,
  `Payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `Properties` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `RedemptionDate` datetime(6) DEFAULT NULL,
  `ReferenceId` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `Status` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `Subject` varchar(400) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `Type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `IX_OpenIddictTokens_ReferenceId` (`ReferenceId`),
  KEY `IX_OpenIddictTokens_ApplicationId_Status_Subject_Type` (`ApplicationId`,`Status`,`Subject`,`Type`),
  KEY `IX_OpenIddictTokens_AuthorizationId` (`AuthorizationId`),
  CONSTRAINT `FK_OpenIddictTokens_OpenIddictApplications_ApplicationId` FOREIGN KEY (`ApplicationId`) REFERENCES `OpenIddictApplications` (`Id`),
  CONSTRAINT `FK_OpenIddictTokens_OpenIddictAuthorizations_AuthorizationId` FOREIGN KEY (`AuthorizationId`) REFERENCES `OpenIddictAuthorizations` (`Id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `OpenIddictTokens`
--

LOCK TABLES `OpenIddictTokens` WRITE;
/*!40000 ALTER TABLE `OpenIddictTokens` DISABLE KEYS */;
INSERT INTO `OpenIddictTokens` VALUES ('0126283b-147c-46f6-a0d1-b9f6d1533bfd','7e10011d-2113-4d02-ba47-0bcec2ff05ea','7843b14a-7f76-4f46-aa58-4355f375f433','b3e172d6-2c45-489d-b6e2-f47115f49ba8','2026-12-09 07:49:19.000000','2026-12-09 08:09:19.000000',NULL,NULL,NULL,NULL,'valid','08df55c8-edc4-4eb7-8404-af636ef45848','id_token'),('01880de5-2c40-4375-bfc5-ac8db52668ca','7e10011d-2113-4d02-ba47-0bcec2ff05ea','a27c7c36-b64c-471a-8e88-015b978e2d49','ae4a0fd5-375e-4d0d-bf97-b171b384c109','2026-12-09 08:04:15.000000','2026-12-16 08:04:15.000000',NULL,NULL,'2026-12-09 08:04:16.985915',NULL,'redeemed','08df55cb-0483-42ff-89af-f809f2b74909','refresh_token'),('02660239-058e-4437-b735-d09f6941f747','878f986f-d2cf-4cdc-9dbc-e345e74bda9a',NULL,'3787d151-9f98-415d-8a3d-a085563be65a','2026-12-09 08:02:59.000000','2026-12-09 08:17:59.000000',NULL,NULL,NULL,NULL,'valid','review-service','access_token'),('03280973-c161-4b32-84f6-5945be3bef92','7e10011d-2113-4d02-ba47-0bcec2ff05ea','08e6b31d-125a-4d84-8676-c7a87a25ba1e','a5e5db80-7983-4e9c-9484-d7b6421ea570','2026-12-09 07:57:52.000000','2026-12-16 07:57:52.000000',NULL,NULL,NULL,NULL,'revoked','08df55c5-641a-4e0c-86ce-0759f14966c8','refresh_token'),('055638b2-9b31-466c-91a5-3ac26d49170b','7e10011d-2113-4d02-ba47-0bcec2ff05ea','01427ff1-9311-4159-b2eb-9e60a73b8e29','b80aeeec-8f16-46d4-acff-6d2ed618eb13','2026-12-09 08:02:26.000000','2026-12-16 08:02:26.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63fd-4759-8dcc-6856299778e2','refresh_token'),('05b9b45d-62fa-4123-b033-5904f60cbd95','7e10011d-2113-4d02-ba47-0bcec2ff05ea','4324060d-0de6-41b0-aa91-6581524c818a','7cb2407f-bae5-4968-93cd-54d8dbf0218d','2026-12-09 08:21:43.000000','2026-12-16 08:21:43.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','refresh_token'),('064e6717-3831-4f8b-978d-b5d33274b1e1','7e10011d-2113-4d02-ba47-0bcec2ff05ea','e7985898-9b65-414d-b0dc-aec6132e11a0','c1c97f35-a036-454e-a2d8-af3f2af5fbf1','2026-12-09 07:49:44.000000','2026-12-16 07:49:44.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','refresh_token'),('069847d8-e2bd-4db3-a807-42cf5e518b61','7e10011d-2113-4d02-ba47-0bcec2ff05ea','27e6e99c-815d-4284-bc14-4f31d53a4437','f466055a-3fc1-46f4-b1ac-d2071a152dc8','2026-12-09 08:04:59.000000','2026-12-09 08:24:59.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','id_token'),('06e1a6ca-d1df-49e8-bb9a-55d0719ed707','7e10011d-2113-4d02-ba47-0bcec2ff05ea','92c52851-d487-45cf-8bba-faad64ed1bb6','94012652-35f6-4714-a150-2379f8e7eb5e','2026-12-09 08:02:27.000000','2026-12-16 08:02:27.000000',NULL,NULL,NULL,NULL,'revoked','08df55c5-641a-4e0c-86ce-0759f14966c8','refresh_token'),('0af08d1e-279f-4d2a-8252-9c662af458ed','7e10011d-2113-4d02-ba47-0bcec2ff05ea','ef844afd-0d46-44d7-8498-4f8bbb8c703f','e446426c-477c-4d2b-a9ff-8d13787c713d','2026-12-09 08:21:55.000000','2026-12-09 08:36:55.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','access_token'),('0ba3c7bb-98b6-4f40-95cc-457edf05d7d3','7e10011d-2113-4d02-ba47-0bcec2ff05ea','7d2526a6-9c23-4183-9042-48250a0054d2','9917b5e7-b9f5-448e-81e9-efef0e51a1da','2026-12-09 07:57:52.000000','2026-12-09 08:12:52.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','access_token'),('0f9b37db-e43d-4506-9bea-d57b36bd1639','7e10011d-2113-4d02-ba47-0bcec2ff05ea','203871dd-c2c6-4b44-9617-59eb95419887','a71fa379-493f-4c26-920b-c651bb7b8032','2026-12-09 07:59:25.000000','2026-12-09 08:19:25.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','id_token'),('118062f4-348f-484a-93d7-af93f8176ae8','7e10011d-2113-4d02-ba47-0bcec2ff05ea','24db2603-bbdb-44de-a9d6-ff3828e8c001','827980f2-1198-4b9a-825e-48ed79619bde','2026-12-09 08:04:16.000000','2026-12-16 08:04:16.000000',NULL,NULL,NULL,NULL,'revoked','08df55c5-641a-4e0c-86ce-0759f14966c8','refresh_token'),('181a3429-5227-4cb6-aeab-04e932e77ce1','7e10011d-2113-4d02-ba47-0bcec2ff05ea','7eccf8be-4fce-4ffb-b279-9d4fe61f5e1d','9e154511-02fa-4f60-b12e-6dd18233713d','2026-12-09 07:29:47.000000','2026-12-16 07:29:47.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','refresh_token'),('1922d76c-431b-4420-9b8d-ffc1c01468a1','7e10011d-2113-4d02-ba47-0bcec2ff05ea','e7985898-9b65-414d-b0dc-aec6132e11a0','5a72c589-5b36-49e9-9e9e-6e3aed698b83','2026-12-09 07:49:44.000000','2026-12-09 08:09:44.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','id_token'),('197e512a-9ea8-49e4-bc35-2ddd35b81a5a','7e10011d-2113-4d02-ba47-0bcec2ff05ea','75a7bad6-4e43-4b44-be10-47be8dbdbbbe','715718cd-36ff-4637-9ba6-616f48dbfeb9','2026-12-09 07:24:23.000000','2026-12-09 07:44:23.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','id_token'),('1c48984b-b0d5-4592-8f86-37b81e96943e','7e10011d-2113-4d02-ba47-0bcec2ff05ea','7843b14a-7f76-4f46-aa58-4355f375f433','fbd0e0dd-8f98-464c-a9d5-a52e5717e959','2026-12-09 07:49:19.000000','2026-12-09 08:04:19.000000',NULL,NULL,NULL,NULL,'valid','08df55c8-edc4-4eb7-8404-af636ef45848','access_token'),('1e2f2e74-546d-4bab-855a-86b0a2cfd715','7e10011d-2113-4d02-ba47-0bcec2ff05ea','d6d9d73d-1dc5-43a6-a600-b67ad09ef97c','9cd3e639-ca16-4cc2-9b4d-e0b025ba5d7e','2026-12-09 07:57:49.000000','2026-12-09 08:17:49.000000',NULL,NULL,NULL,NULL,'valid','08df55ca-1c8c-4705-8b29-67d368f588c3','id_token'),('20a93add-530e-417a-91a4-604b96a5a089','7e10011d-2113-4d02-ba47-0bcec2ff05ea','3f1d6538-9bff-486a-9116-02316f643cc6','5f9e94d1-d201-463c-91bc-4a5a6100c532','2026-12-09 07:24:15.000000','2026-12-09 07:44:15.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','id_token'),('2129823b-50f5-48f3-8838-7dd4863d7f5c','7e10011d-2113-4d02-ba47-0bcec2ff05ea','946157b6-95ef-43cd-ae38-3e76bc7c4fdd','e86ab43c-41d3-4a0d-8a74-7f43eeec055d','2026-12-09 07:49:20.000000','2026-12-09 08:09:20.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','id_token'),('236da9c0-a75d-4c41-befd-94976df52a9b','7e10011d-2113-4d02-ba47-0bcec2ff05ea','7843b14a-7f76-4f46-aa58-4355f375f433','9cf19f84-408e-41e8-acd4-d3ad4acb875e','2026-12-09 07:49:21.000000','2026-12-09 08:04:21.000000',NULL,NULL,NULL,NULL,'valid','08df55c8-edc4-4eb7-8404-af636ef45848','access_token'),('23d2afca-f011-4f66-a131-d02c5f96a3ee','7e10011d-2113-4d02-ba47-0bcec2ff05ea','3f1d6538-9bff-486a-9116-02316f643cc6','1a73c064-b93b-44df-8361-504c1051678f','2026-12-09 07:24:15.000000','2026-12-16 07:24:15.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','refresh_token'),('25cf1974-ce58-4eaf-aa7c-cac79ee784e3','7e10011d-2113-4d02-ba47-0bcec2ff05ea','8141302a-a9d4-4812-a1ef-466f6e3718ed','3b5d8939-89d2-424b-a049-ef800bdc94d2','2026-12-09 08:02:24.000000','2026-12-09 08:22:24.000000',NULL,NULL,NULL,NULL,'valid','08df55ca-bfc7-4ee6-860f-0b54f105ca54','id_token'),('28094371-385e-470e-a9ba-0d5172d68d1a','7e10011d-2113-4d02-ba47-0bcec2ff05ea','7843b14a-7f76-4f46-aa58-4355f375f433','d7083a23-b7aa-43b9-812d-3c8b3bfb700a','2026-12-09 07:49:21.000000','2026-12-09 08:09:21.000000',NULL,NULL,NULL,NULL,'valid','08df55c8-edc4-4eb7-8404-af636ef45848','id_token'),('282584c9-5d49-4e7c-aecd-864af89d1bba','7e10011d-2113-4d02-ba47-0bcec2ff05ea','ef844afd-0d46-44d7-8498-4f8bbb8c703f','125d9dbd-3fa7-423c-aa4e-98f83daae436','2026-12-09 08:21:55.000000','2026-12-16 08:21:55.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','refresh_token'),('291aff80-c4bc-491f-ac84-611ee8a9a370','878f986f-d2cf-4cdc-9dbc-e345e74bda9a',NULL,'b243f482-750b-4650-9a67-0f93ca74e491','2026-12-09 07:58:30.000000','2026-12-09 08:13:30.000000',NULL,NULL,NULL,NULL,'valid','review-service','access_token'),('2a260275-b4b0-4f43-8a76-45400881c5b2','7e10011d-2113-4d02-ba47-0bcec2ff05ea','68fa5d15-b8b9-4e94-942d-2cf876c791a2','778a48c0-c1e0-4d90-912b-1372507b16ae','2026-12-09 07:24:51.000000','2026-12-16 07:24:51.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','refresh_token'),('2a845663-2670-4074-a8ec-32ba8da006f5','7e10011d-2113-4d02-ba47-0bcec2ff05ea','946157b6-95ef-43cd-ae38-3e76bc7c4fdd','a0605e4a-c7da-46f5-9b42-081e93f85c7d','2026-12-09 07:49:20.000000','2026-12-09 08:04:20.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','access_token'),('2af7d8f9-8ecf-4445-b2c7-7305c644e2e2','7e10011d-2113-4d02-ba47-0bcec2ff05ea','7843b14a-7f76-4f46-aa58-4355f375f433','4f7d2fc3-8b22-4348-8cec-43961ee5fd0b','2026-12-09 07:49:19.000000','2026-12-16 07:49:19.000000',NULL,NULL,'2026-12-09 07:49:21.742775',NULL,'redeemed','08df55c8-edc4-4eb7-8404-af636ef45848','refresh_token'),('2f1a3477-0351-4b98-89e7-1969844c7bb3','7e10011d-2113-4d02-ba47-0bcec2ff05ea','a73dc1cf-1fce-41f9-a667-57c09b645bbe','18af26d6-5bf6-4729-86c3-b520ea587311','2026-12-09 07:57:51.000000','2026-12-09 08:17:51.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63fd-4759-8dcc-6856299778e2','id_token'),('31ff8ed3-c3f5-44ce-ac6a-d1fdc1acef04','7e10011d-2113-4d02-ba47-0bcec2ff05ea','25265af3-9556-4115-8776-67eed002ef7f','38ce4a7e-0d4b-4b53-828a-9d97bb2c4c53','2026-12-09 08:21:55.000000','2026-12-09 08:36:55.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63fd-4759-8dcc-6856299778e2','access_token'),('338a99ba-ea69-4539-9fab-c4a5333c5c7e','7e10011d-2113-4d02-ba47-0bcec2ff05ea','d6d9d73d-1dc5-43a6-a600-b67ad09ef97c','8c2b0a31-a4d5-49f7-8351-8677d0338906','2026-12-09 07:57:53.000000','2026-12-16 07:57:53.000000',NULL,NULL,NULL,NULL,'valid','08df55ca-1c8c-4705-8b29-67d368f588c3','refresh_token'),('3420f2fe-d2ff-4669-806c-cd0ab52ab530','5fb42424-d48e-47c0-8f13-96894246c52a',NULL,'be5cb55a-6d5b-4fdc-a710-2d37905c4173','2026-12-09 08:02:28.000000','2026-12-09 08:17:28.000000',NULL,NULL,NULL,NULL,'valid','gateway','access_token'),('34a0c493-d28f-4aee-81d8-677aa660fbed','7e10011d-2113-4d02-ba47-0bcec2ff05ea','a73dc1cf-1fce-41f9-a667-57c09b645bbe','e3cee136-036d-4cbc-8642-93491a3e1645','2026-12-09 07:57:51.000000','2026-12-16 07:57:51.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63fd-4759-8dcc-6856299778e2','refresh_token'),('38049333-44cd-4347-928e-15cc5a755eb7','7e10011d-2113-4d02-ba47-0bcec2ff05ea','a73dc1cf-1fce-41f9-a667-57c09b645bbe','2e0d9008-6cb6-4c5c-8646-83ceaa938fbc','2026-12-09 07:57:51.000000','2026-12-09 08:12:51.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63fd-4759-8dcc-6856299778e2','access_token'),('38fd4cc1-7287-409c-8b88-d3b48b4b7130','7e10011d-2113-4d02-ba47-0bcec2ff05ea','ed2ce21c-a283-4d25-906f-242415f4c95f','b252af2c-0a34-402e-81af-143ccaa3bf63','2026-12-09 08:17:34.000000','2026-12-16 08:17:34.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','refresh_token'),('3b174b2c-62d9-4829-abd7-4a826aa1c0b6','7e10011d-2113-4d02-ba47-0bcec2ff05ea','a27c7c36-b64c-471a-8e88-015b978e2d49','c9d20f57-9d1e-4cfb-ad4a-881b0056fcf2','2026-12-09 08:04:15.000000','2026-12-09 08:24:15.000000',NULL,NULL,NULL,NULL,'valid','08df55cb-0483-42ff-89af-f809f2b74909','id_token'),('3c03d648-1bd6-4252-9379-f6624deb7971','7e10011d-2113-4d02-ba47-0bcec2ff05ea','3ce3d0b7-cf47-447e-a26a-839fd681f42b','9d041b2e-4fc3-41e9-adeb-095de8a7851e','2026-12-09 07:49:21.000000','2026-12-09 08:04:21.000000',NULL,NULL,NULL,NULL,'revoked','08df55c5-641a-4e0c-86ce-0759f14966c8','access_token'),('3e467c4a-afdb-4e03-8606-29f7dcce68b7','7e10011d-2113-4d02-ba47-0bcec2ff05ea','d6d9d73d-1dc5-43a6-a600-b67ad09ef97c','27813bea-3d6a-4d57-b160-3b8c9147d5ee','2026-12-09 07:57:53.000000','2026-12-09 08:17:53.000000',NULL,NULL,NULL,NULL,'valid','08df55ca-1c8c-4705-8b29-67d368f588c3','id_token'),('3e67aba2-7d71-4120-bb6f-a1709fe68152','7e10011d-2113-4d02-ba47-0bcec2ff05ea','a27c7c36-b64c-471a-8e88-015b978e2d49','cbdbb237-113f-4e3b-934a-49f3ffb8a422','2026-12-09 08:04:15.000000','2026-12-09 08:19:15.000000',NULL,NULL,NULL,NULL,'valid','08df55cb-0483-42ff-89af-f809f2b74909','access_token'),('416c92d6-1770-4a54-9d90-e1d3e1a44867','7e10011d-2113-4d02-ba47-0bcec2ff05ea','31db9f50-4887-4b81-88cc-e001692a3e34','6c45d185-7fdf-428f-93b7-6c39268a8650','2026-12-09 08:04:16.000000','2026-12-16 08:04:16.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','refresh_token'),('4424dfeb-0541-4ae3-8a62-a04640449f2c','7e10011d-2113-4d02-ba47-0bcec2ff05ea','025c3e15-c13c-4028-b38b-64ab9885092e','8cbcbc5d-3ba2-4e02-8aa1-94b68a67421d','2026-12-09 08:04:16.000000','2026-12-16 08:04:16.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','refresh_token'),('45696af3-618e-4ff6-80ea-f46d776d17ad','7e10011d-2113-4d02-ba47-0bcec2ff05ea','d6d9d73d-1dc5-43a6-a600-b67ad09ef97c','3f4b9a9b-b7b1-4521-9c46-1b0cf12d2923','2026-12-09 07:57:53.000000','2026-12-09 08:12:53.000000',NULL,NULL,NULL,NULL,'valid','08df55ca-1c8c-4705-8b29-67d368f588c3','access_token'),('47c1f066-98d7-465e-aed8-ca92a16fa744','7e10011d-2113-4d02-ba47-0bcec2ff05ea','7d2526a6-9c23-4183-9042-48250a0054d2','c0e8313d-0e05-4317-a285-b3cf6daed7ed','2026-12-09 07:57:52.000000','2026-12-16 07:57:52.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','refresh_token'),('4be9c5ea-20d5-4c45-b497-6280313d1966','7e10011d-2113-4d02-ba47-0bcec2ff05ea','4324060d-0de6-41b0-aa91-6581524c818a','b303bf1e-4986-4a65-9a7b-5c0d438426b0','2026-12-09 08:21:43.000000','2026-12-09 08:41:43.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','id_token'),('4c401671-34da-42c9-9710-1cd45895a905','7e10011d-2113-4d02-ba47-0bcec2ff05ea','3ce3d0b7-cf47-447e-a26a-839fd681f42b','de1b5eb1-13e0-4fcd-9147-0e3f38615348','2026-12-09 07:49:21.000000','2026-12-09 08:09:21.000000',NULL,NULL,NULL,NULL,'revoked','08df55c5-641a-4e0c-86ce-0759f14966c8','id_token'),('51b4e954-0649-4624-a36a-4d19ddbdad47','7e10011d-2113-4d02-ba47-0bcec2ff05ea','75a7bad6-4e43-4b44-be10-47be8dbdbbbe','a66a3d14-a599-4fe1-b06a-06c6a19e1e2b','2026-12-09 07:24:23.000000','2026-12-09 07:39:23.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','access_token'),('53e3b2b0-29e4-43e9-9ec6-ebd5800a2b15','5fb42424-d48e-47c0-8f13-96894246c52a',NULL,'5698e67c-e449-498e-8452-b3ca0b8b1e16','2026-12-09 07:49:21.000000','2026-12-09 08:04:21.000000',NULL,NULL,NULL,NULL,'valid','gateway','access_token'),('56302720-6c4a-4d90-924f-a9ed155b2dca','7e10011d-2113-4d02-ba47-0bcec2ff05ea','52e618a2-4b92-46b3-9cf3-d68c69bd0203','0d4c4feb-086d-4245-95db-262ee4fe2b13','2026-12-09 08:21:55.000000','2026-12-09 08:36:55.000000',NULL,NULL,NULL,NULL,'valid','08df55cd-7b90-41d7-89da-a0dea4beacf2','access_token'),('56a9584f-3699-4b85-9cb0-f444313c67f4','7e10011d-2113-4d02-ba47-0bcec2ff05ea','46eea02b-03b3-4ba6-a718-64f0e09ef0b3','a3e93473-0e45-4fc3-a1d9-8e14315d3429','2026-12-09 07:25:17.000000','2026-12-09 07:45:17.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','id_token'),('586a180a-8c55-43bc-b4b3-eceb190bae3c','7e10011d-2113-4d02-ba47-0bcec2ff05ea','52e618a2-4b92-46b3-9cf3-d68c69bd0203','b84f5f46-fd26-4888-bdfc-78b11555f0e4','2026-12-09 08:21:54.000000','2026-12-09 08:41:54.000000',NULL,NULL,NULL,NULL,'valid','08df55cd-7b90-41d7-89da-a0dea4beacf2','id_token'),('5be1837d-a3fe-4c03-bc6e-ae359eaa700d','5fb42424-d48e-47c0-8f13-96894246c52a',NULL,'6094e72d-697a-4617-b686-7e2b10c89187','2026-12-09 08:21:55.000000','2026-12-09 08:36:55.000000',NULL,NULL,NULL,NULL,'valid','gateway','access_token'),('5c849a95-9a94-4e0d-8a6d-03c2679b8e77','7e10011d-2113-4d02-ba47-0bcec2ff05ea','c5474c53-f6fb-4fd8-bb49-98ff8188a295','b2a1bd42-0846-4011-b177-e88f4750f3c4','2026-12-09 08:13:41.000000','2026-12-09 08:28:41.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','access_token'),('65032172-a7b5-420c-a64c-e119752b1456','7e10011d-2113-4d02-ba47-0bcec2ff05ea','75a7bad6-4e43-4b44-be10-47be8dbdbbbe','9b95f655-934b-4ac1-8fa2-c9f210c3c567','2026-12-09 07:24:23.000000','2026-12-16 07:24:23.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','refresh_token'),('662dd172-a465-426f-ac8a-5aa05773eccf','7e10011d-2113-4d02-ba47-0bcec2ff05ea','23da47ec-fe8f-4eba-8148-8d17a86d7dbd','74f90ac2-684f-4eaa-9b80-402ba5ce16ce','2026-12-09 07:57:50.000000','2026-12-16 07:57:50.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','refresh_token'),('68929797-0532-4e1a-9abd-ecb83e665115','7e10011d-2113-4d02-ba47-0bcec2ff05ea','a27c7c36-b64c-471a-8e88-015b978e2d49','5ef9fb2c-f979-4283-9540-907217fa2efb','2026-12-09 08:04:16.000000','2026-12-09 08:24:16.000000',NULL,NULL,NULL,NULL,'valid','08df55cb-0483-42ff-89af-f809f2b74909','id_token'),('6a4c96be-4c34-4d5c-a8f6-aae41ca0a61d','7e10011d-2113-4d02-ba47-0bcec2ff05ea','25265af3-9556-4115-8776-67eed002ef7f','e8b2fda4-3a12-406c-9175-088a2abd3f0c','2026-12-09 08:21:55.000000','2026-12-09 08:41:55.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63fd-4759-8dcc-6856299778e2','id_token'),('6b7ffb66-138f-4841-b068-e7bdd1df6198','7e10011d-2113-4d02-ba47-0bcec2ff05ea','24db2603-bbdb-44de-a9d6-ff3828e8c001','b9a27d85-315c-40b0-9151-70acdbba15f1','2026-12-09 08:04:16.000000','2026-12-09 08:19:16.000000',NULL,NULL,NULL,NULL,'revoked','08df55c5-641a-4e0c-86ce-0759f14966c8','access_token'),('6c22ada2-c2d3-43cd-a96c-6dbec44c53c2','7e10011d-2113-4d02-ba47-0bcec2ff05ea','7843b14a-7f76-4f46-aa58-4355f375f433','40f15510-7103-4323-800b-7423cb77fdd7','2026-12-09 07:49:21.000000','2026-12-16 07:49:21.000000',NULL,NULL,NULL,NULL,'valid','08df55c8-edc4-4eb7-8404-af636ef45848','refresh_token'),('6d25cfb5-8358-4ce5-8b22-9d846c3e3894','7e10011d-2113-4d02-ba47-0bcec2ff05ea','9e04e65b-a976-4d3b-a00e-bdc6106f7311','b6b8a499-b457-4cf7-8104-18ac441aa820','2026-12-09 08:02:25.000000','2026-12-09 08:22:25.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','id_token'),('6ea68e9e-008f-4713-a721-a845c6830648','7e10011d-2113-4d02-ba47-0bcec2ff05ea','52e618a2-4b92-46b3-9cf3-d68c69bd0203','f1ec6d96-58c2-417b-a17a-d796759b0893','2026-12-09 08:21:54.000000','2026-12-09 08:36:54.000000',NULL,NULL,NULL,NULL,'valid','08df55cd-7b90-41d7-89da-a0dea4beacf2','access_token'),('71a878c6-c932-4a54-9ded-6b9617b7bb42','7e10011d-2113-4d02-ba47-0bcec2ff05ea','5ed230c3-1819-4b0f-95f5-83b0634985d1','a72371d5-3fa0-429a-92ea-032b46f9dcb4','2026-12-09 07:24:49.000000','2026-12-16 07:24:49.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','refresh_token'),('72550f05-e6d2-4bb7-9c77-ee4acbbc054d','7e10011d-2113-4d02-ba47-0bcec2ff05ea','31db9f50-4887-4b81-88cc-e001692a3e34','39a9ff65-325c-41cc-bcc6-9e5585a71a51','2026-12-09 08:04:16.000000','2026-12-09 08:19:16.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','access_token'),('72dc898d-208a-4d2c-ba6f-eb4ba148a5ce','7e10011d-2113-4d02-ba47-0bcec2ff05ea','54109a8a-31d0-4b25-8510-f26a819e5a32','a261dc39-8ef2-4ea2-9074-967b75919683','2026-12-09 07:49:19.000000','2026-12-16 07:49:19.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','refresh_token'),('746da0b2-bee7-4ee3-8cc4-249ae05abbfd','7e10011d-2113-4d02-ba47-0bcec2ff05ea','23da47ec-fe8f-4eba-8148-8d17a86d7dbd','84839a0d-2fda-4155-8855-ccdf02911f76','2026-12-09 07:57:50.000000','2026-12-09 08:17:50.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','id_token'),('785d10ed-aa3e-4623-9451-266c5beef8e3','7e10011d-2113-4d02-ba47-0bcec2ff05ea','32a97d92-ebe9-42b1-a5b3-5a5552a0f09a','c5e2def0-0478-4161-9898-1de6a4cbb258','2026-12-09 08:21:54.000000','2026-12-09 08:41:54.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','id_token'),('792c419a-db0e-466c-a5b2-a27fbcdd8bb2','7e10011d-2113-4d02-ba47-0bcec2ff05ea','41ef4b0c-e65e-4bf3-b60c-0ef9180b0478','31876e31-7f04-4dda-abf8-488bc9941563','2026-12-09 08:21:55.000000','2026-12-16 08:21:55.000000',NULL,NULL,NULL,NULL,'revoked','08df55c5-641a-4e0c-86ce-0759f14966c8','refresh_token'),('79d12620-cdaa-43cf-a2f5-7ae6d5a373db','7e10011d-2113-4d02-ba47-0bcec2ff05ea','32a97d92-ebe9-42b1-a5b3-5a5552a0f09a','cc4f4ab2-ec4f-419e-8554-3b6468a34daa','2026-12-09 08:21:54.000000','2026-12-09 08:36:54.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','access_token'),('7a7f1486-6504-4d97-b344-bfb59c5e4301','7e10011d-2113-4d02-ba47-0bcec2ff05ea','92c52851-d487-45cf-8bba-faad64ed1bb6','36642e04-efed-461f-9321-73cb8d06f5e9','2026-12-09 08:02:27.000000','2026-12-09 08:22:27.000000',NULL,NULL,NULL,NULL,'revoked','08df55c5-641a-4e0c-86ce-0759f14966c8','id_token'),('7d4d4e36-52fe-40cf-88a7-32ac13745fbc','7e10011d-2113-4d02-ba47-0bcec2ff05ea','8141302a-a9d4-4812-a1ef-466f6e3718ed','bfe68ebf-b36f-43f1-847c-f6c452ebfa97','2026-12-09 08:02:28.000000','2026-12-16 08:02:28.000000',NULL,NULL,NULL,NULL,'valid','08df55ca-bfc7-4ee6-860f-0b54f105ca54','refresh_token'),('7e2f0a87-90af-445d-8c81-a355d62dffc6','66b2e7e9-288f-48d8-adea-bdf2d43eaa56',NULL,'b432518a-62d8-4e1f-ba47-c296306ca287','2026-12-09 08:04:22.000000','2026-12-09 08:19:22.000000',NULL,NULL,NULL,NULL,'valid','order-service','access_token'),('7eca6fa4-01bb-43fe-b0c9-8e849a8bf0b5','7e10011d-2113-4d02-ba47-0bcec2ff05ea','d6d9d73d-1dc5-43a6-a600-b67ad09ef97c','204e12c0-e188-4cf0-97e2-080f53104620','2026-12-09 07:57:49.000000','2026-12-16 07:57:49.000000',NULL,NULL,'2026-12-09 07:57:53.484284',NULL,'redeemed','08df55ca-1c8c-4705-8b29-67d368f588c3','refresh_token'),('7f5258f7-4aad-4965-8cd7-f9249759e24a','7e10011d-2113-4d02-ba47-0bcec2ff05ea','a27c7c36-b64c-471a-8e88-015b978e2d49','250a009e-13e8-4dbe-ae7b-eda167506722','2026-12-09 08:04:16.000000','2026-12-16 08:04:16.000000',NULL,NULL,NULL,NULL,'valid','08df55cb-0483-42ff-89af-f809f2b74909','refresh_token'),('7f7bfb70-728b-4fa7-987c-80fadd833282','7e10011d-2113-4d02-ba47-0bcec2ff05ea','025c3e15-c13c-4028-b38b-64ab9885092e','4ba1b98b-f45f-4d6e-a3d0-3aea48fcae60','2026-12-09 08:04:16.000000','2026-12-09 08:24:16.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','id_token'),('83e86654-e103-480f-ab1f-231ee7d926e8','7e10011d-2113-4d02-ba47-0bcec2ff05ea','ae896861-a643-4f80-aa61-885eda1bf035','baaa13bd-456a-4c81-af49-c88294ac0766','2026-12-09 08:02:27.000000','2026-12-09 08:22:27.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','id_token'),('855ce120-d310-4e2b-aac1-9f0742749cd2','7e10011d-2113-4d02-ba47-0bcec2ff05ea','3f1d6538-9bff-486a-9116-02316f643cc6','0aadbb1b-22e4-4190-9be6-655da0696238','2026-12-09 07:24:15.000000','2026-12-09 07:39:15.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','access_token'),('85b14415-c6c7-48fa-aea4-e851f1bfe3ee','7e10011d-2113-4d02-ba47-0bcec2ff05ea','54109a8a-31d0-4b25-8510-f26a819e5a32','06ae8df7-87dc-404f-a3b5-ccdfb0de7fa5','2026-12-09 07:49:19.000000','2026-12-09 08:09:19.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','id_token'),('85b65004-6dab-4422-9cc8-d50874b620dc','7e10011d-2113-4d02-ba47-0bcec2ff05ea','54109a8a-31d0-4b25-8510-f26a819e5a32','05fba642-f9cd-459d-91f1-aca15ac1fc9a','2026-12-09 07:49:19.000000','2026-12-09 08:04:19.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','access_token'),('85b7b723-9699-4720-ad72-3fc4d0a60547','7e10011d-2113-4d02-ba47-0bcec2ff05ea','68fa5d15-b8b9-4e94-942d-2cf876c791a2','ded31df7-3fda-4731-a18f-503f881aa41b','2026-12-09 07:24:51.000000','2026-12-09 07:39:51.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','access_token'),('87c7e0b7-9bb5-4e28-a9eb-cd79b819b55e','7e10011d-2113-4d02-ba47-0bcec2ff05ea','41ef4b0c-e65e-4bf3-b60c-0ef9180b0478','8394491a-c0f9-4f8c-87a4-e9a1ef5cfa3f','2026-12-09 08:21:55.000000','2026-12-09 08:41:55.000000',NULL,NULL,NULL,NULL,'revoked','08df55c5-641a-4e0c-86ce-0759f14966c8','id_token'),('8ad2f0fb-bf71-40a0-aef8-89c748a9b435','7e10011d-2113-4d02-ba47-0bcec2ff05ea','3ce3d0b7-cf47-447e-a26a-839fd681f42b','4d669e7c-a141-4833-9f0d-a01c573208a7','2026-12-09 07:49:21.000000','2026-12-16 07:49:21.000000',NULL,NULL,NULL,NULL,'revoked','08df55c5-641a-4e0c-86ce-0759f14966c8','refresh_token'),('8d8aa1c3-c18d-4683-9f24-4560cbad203e','7e10011d-2113-4d02-ba47-0bcec2ff05ea','5ed230c3-1819-4b0f-95f5-83b0634985d1','89924174-e5a5-4a5c-8c94-4fa85dad32ee','2026-12-09 07:24:49.000000','2026-12-09 07:39:49.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','access_token'),('8da7d232-388b-4fdc-a888-2a5c2453b89c','7e10011d-2113-4d02-ba47-0bcec2ff05ea','2a4c4183-6715-4ea0-923b-d733817099f8','955263ce-f5c9-472d-aadb-29f249daa801','2026-12-09 07:49:20.000000','2026-12-09 08:04:20.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63fd-4759-8dcc-6856299778e2','access_token'),('90afcf70-6d1e-4157-a81a-029e923d5508','7e10011d-2113-4d02-ba47-0bcec2ff05ea','203871dd-c2c6-4b44-9617-59eb95419887','d0054146-57e5-46da-9e40-01bf12a60ef7','2026-12-09 07:59:25.000000','2026-12-16 07:59:25.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','refresh_token'),('90d63bb1-f782-49fa-a8e0-5100bd38f995','7e10011d-2113-4d02-ba47-0bcec2ff05ea','ef844afd-0d46-44d7-8498-4f8bbb8c703f','72b87702-2f1b-4e0d-bfac-a9ced7e3537c','2026-12-09 08:21:55.000000','2026-12-09 08:41:55.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','id_token'),('9271e655-b2e3-470b-83ce-b5c8a78bff41','7e10011d-2113-4d02-ba47-0bcec2ff05ea','46eea02b-03b3-4ba6-a718-64f0e09ef0b3','a87f504b-5f3b-40b7-a4b6-01ea595f7e31','2026-12-09 07:25:17.000000','2026-12-16 07:25:17.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','refresh_token'),('9275d637-bd41-40b6-9f82-ee16d5f4f298','7e10011d-2113-4d02-ba47-0bcec2ff05ea','08e6b31d-125a-4d84-8676-c7a87a25ba1e','496d6ff4-e20d-446e-9352-3777c8a3f7af','2026-12-09 07:57:52.000000','2026-12-09 08:12:52.000000',NULL,NULL,NULL,NULL,'revoked','08df55c5-641a-4e0c-86ce-0759f14966c8','access_token'),('943bc525-ebe7-411b-ad1e-66e0086bf60b','7e10011d-2113-4d02-ba47-0bcec2ff05ea','0b0eac4b-f931-412c-b71a-f7a6ecd8d5ac','fd641512-cae4-4db0-abde-37f6f8290afb','2026-12-09 08:01:12.000000','2026-12-09 08:21:12.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','id_token'),('9c16abb8-1301-453b-bb5a-a7f443ba3440','7e10011d-2113-4d02-ba47-0bcec2ff05ea','e7985898-9b65-414d-b0dc-aec6132e11a0','cca86fae-0c09-49a7-9dc5-cc5bb04f1797','2026-12-09 07:49:44.000000','2026-12-09 08:04:44.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','access_token'),('9c3605ea-8a34-4482-bc2d-c2f2038bf0e2','7e10011d-2113-4d02-ba47-0bcec2ff05ea','8141302a-a9d4-4812-a1ef-466f6e3718ed','71f92a21-6de5-474e-b4c5-8699a30d410b','2026-12-09 08:02:24.000000','2026-12-09 08:17:24.000000',NULL,NULL,NULL,NULL,'valid','08df55ca-bfc7-4ee6-860f-0b54f105ca54','access_token'),('a05776a5-2071-4f6c-a343-240d751de981','7e10011d-2113-4d02-ba47-0bcec2ff05ea','92c52851-d487-45cf-8bba-faad64ed1bb6','6fb2ed2e-5b81-416f-be99-130c09ff96b4','2026-12-09 08:02:27.000000','2026-12-09 08:17:27.000000',NULL,NULL,NULL,NULL,'revoked','08df55c5-641a-4e0c-86ce-0759f14966c8','access_token'),('a1a3150b-0887-4910-9d76-19c9cdf926fd','7e10011d-2113-4d02-ba47-0bcec2ff05ea','27e6e99c-815d-4284-bc14-4f31d53a4437','f88bcd8d-6c14-4660-96cc-c1cef2077e1a','2026-12-09 08:04:59.000000','2026-12-16 08:04:59.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','refresh_token'),('a1f190fd-8559-4b3e-bebb-e67c1e365937','7e10011d-2113-4d02-ba47-0bcec2ff05ea','203871dd-c2c6-4b44-9617-59eb95419887','37a5c790-3c9b-4fc4-bc4e-95d3de7d251a','2026-12-09 07:59:25.000000','2026-12-09 08:14:25.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','access_token'),('a445b125-6426-4bb1-8e7b-474f5ea52d6e','7e10011d-2113-4d02-ba47-0bcec2ff05ea','0b0eac4b-f931-412c-b71a-f7a6ecd8d5ac','8aa36d7d-4a31-4100-877f-9cf8f3e2fb1c','2026-12-09 08:01:12.000000','2026-12-16 08:01:12.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','refresh_token'),('a6dc108f-cf11-4a38-bafb-4689746390d1','7e10011d-2113-4d02-ba47-0bcec2ff05ea','24db2603-bbdb-44de-a9d6-ff3828e8c001','08010387-1bdd-408f-b305-6e34b1cc15d7','2026-12-09 08:04:16.000000','2026-12-09 08:24:16.000000',NULL,NULL,NULL,NULL,'revoked','08df55c5-641a-4e0c-86ce-0759f14966c8','id_token'),('a7ef1f4e-af0f-4f34-8dfc-7566a70356e6','7e10011d-2113-4d02-ba47-0bcec2ff05ea','32a97d92-ebe9-42b1-a5b3-5a5552a0f09a','9fe236c3-c10a-4b90-b738-862a6fc50a2d','2026-12-09 08:21:54.000000','2026-12-16 08:21:54.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','refresh_token'),('a9f2687e-38a6-48be-b8f7-6f6517f1e537','7e10011d-2113-4d02-ba47-0bcec2ff05ea','01427ff1-9311-4159-b2eb-9e60a73b8e29','03717b7a-ce89-45fb-b9c5-befa61aaa01a','2026-12-09 08:02:26.000000','2026-12-09 08:22:26.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63fd-4759-8dcc-6856299778e2','id_token'),('aa72763b-22a6-4ea3-bd1f-4d9b5121ddf9','7e10011d-2113-4d02-ba47-0bcec2ff05ea','01427ff1-9311-4159-b2eb-9e60a73b8e29','a96380b1-7933-416c-a3ee-8c3293c5afdb','2026-12-09 08:02:26.000000','2026-12-09 08:17:26.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63fd-4759-8dcc-6856299778e2','access_token'),('aab537c3-77cb-47e3-abf1-a518cf10a379','7e10011d-2113-4d02-ba47-0bcec2ff05ea','7d2526a6-9c23-4183-9042-48250a0054d2','221b71f9-f10a-4fec-be52-69fbc94f0728','2026-12-09 07:57:52.000000','2026-12-09 08:17:52.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','id_token'),('afea3837-5d10-4d23-a92d-b50daf0422e3','7e10011d-2113-4d02-ba47-0bcec2ff05ea','08e6b31d-125a-4d84-8676-c7a87a25ba1e','d01a2de3-efcf-472a-b15e-5e912d3dc847','2026-12-09 07:57:52.000000','2026-12-09 08:17:52.000000',NULL,NULL,NULL,NULL,'revoked','08df55c5-641a-4e0c-86ce-0759f14966c8','id_token'),('b01c479d-41d9-47ce-9d5a-85f6988c107e','7e10011d-2113-4d02-ba47-0bcec2ff05ea','4324060d-0de6-41b0-aa91-6581524c818a','bf9ec3a0-414b-4e63-976d-be9390bd57be','2026-12-09 08:21:43.000000','2026-12-09 08:36:43.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','access_token'),('b22594a2-3a02-44fc-8139-02d2cb26e64d','7e10011d-2113-4d02-ba47-0bcec2ff05ea','46eea02b-03b3-4ba6-a718-64f0e09ef0b3','20152ea5-fbc5-470d-84ac-7f01be985557','2026-12-09 07:25:17.000000','2026-12-09 07:40:17.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','access_token'),('b22d68d2-49c0-4524-8bcb-e5e0c8e98554','7e10011d-2113-4d02-ba47-0bcec2ff05ea','27e6e99c-815d-4284-bc14-4f31d53a4437','7affb411-470f-4bdc-bbbe-6a471a4f5592','2026-12-09 08:04:59.000000','2026-12-09 08:19:59.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','access_token'),('b2621e6f-db96-4765-8f45-43f372e8e992','7e10011d-2113-4d02-ba47-0bcec2ff05ea','31db9f50-4887-4b81-88cc-e001692a3e34','c89f11f4-595a-4a11-8f27-1c9a09f50be6','2026-12-09 08:04:16.000000','2026-12-09 08:24:16.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','id_token'),('b440a387-bd90-446b-91fa-54f0da670f64','7e10011d-2113-4d02-ba47-0bcec2ff05ea','6c593eee-c821-446a-a696-cff848d5f9e9','d5bde278-9f44-4dc0-98ad-a69bec0faaf6','2026-12-09 08:04:16.000000','2026-12-09 08:19:16.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63fd-4759-8dcc-6856299778e2','access_token'),('b7a2ec48-7705-4650-b72b-7ef0aa15afaa','7e10011d-2113-4d02-ba47-0bcec2ff05ea','5ed230c3-1819-4b0f-95f5-83b0634985d1','caa9862d-aa08-4438-91a0-49e6bae8bc89','2026-12-09 07:24:49.000000','2026-12-09 07:44:49.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','id_token'),('ba5e210d-6e20-4fb4-a89e-942d3c55bbaa','7e10011d-2113-4d02-ba47-0bcec2ff05ea','52e618a2-4b92-46b3-9cf3-d68c69bd0203','27ce446b-ed56-4576-bb5f-06c31e330155','2026-12-09 08:21:54.000000','2026-12-16 08:21:54.000000',NULL,NULL,'2026-12-09 08:21:55.709611',NULL,'redeemed','08df55cd-7b90-41d7-89da-a0dea4beacf2','refresh_token'),('bb0ffc6d-fca6-4566-a043-c90b3a83cf8a','7e10011d-2113-4d02-ba47-0bcec2ff05ea','23da47ec-fe8f-4eba-8148-8d17a86d7dbd','0ea9896f-b990-4f7a-867e-41faeb493547','2026-12-09 07:57:50.000000','2026-12-09 08:12:50.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','access_token'),('bb7280a2-7dae-4ded-a816-82db828a608d','7e10011d-2113-4d02-ba47-0bcec2ff05ea','a27c7c36-b64c-471a-8e88-015b978e2d49','c9567a25-bef7-4d1e-b255-454124338038','2026-12-09 08:04:16.000000','2026-12-09 08:19:16.000000',NULL,NULL,NULL,NULL,'valid','08df55cb-0483-42ff-89af-f809f2b74909','access_token'),('bc9ad88e-42b6-48bc-9ad3-30f78e3a3e0f','7e10011d-2113-4d02-ba47-0bcec2ff05ea','8141302a-a9d4-4812-a1ef-466f6e3718ed','02c4032d-88ab-4687-b0f1-43ad32ce7b9c','2026-12-09 08:02:28.000000','2026-12-09 08:22:28.000000',NULL,NULL,NULL,NULL,'valid','08df55ca-bfc7-4ee6-860f-0b54f105ca54','id_token'),('be7a5081-5bbe-4abc-8f14-d762cb6f04ce','7e10011d-2113-4d02-ba47-0bcec2ff05ea','9e04e65b-a976-4d3b-a00e-bdc6106f7311','95e03606-bb19-4d0a-a412-de09023c38b8','2026-12-09 08:02:25.000000','2026-12-09 08:17:25.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','access_token'),('c2a3657f-a5a3-42d9-a8ca-2cef036102dd','7e10011d-2113-4d02-ba47-0bcec2ff05ea','0b0eac4b-f931-412c-b71a-f7a6ecd8d5ac','cabf94e9-dece-4120-9ad2-bd94e4820204','2026-12-09 08:01:12.000000','2026-12-09 08:16:12.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','access_token'),('c4573484-09b4-43d9-b229-ca92b7ba3245','7e10011d-2113-4d02-ba47-0bcec2ff05ea','025c3e15-c13c-4028-b38b-64ab9885092e','ba126472-28d2-4607-af69-746281294d2f','2026-12-09 08:04:16.000000','2026-12-09 08:19:16.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','access_token'),('c5b5c04d-7abe-4d07-88fb-17a4bbdd3014','7e10011d-2113-4d02-ba47-0bcec2ff05ea','2a4c4183-6715-4ea0-923b-d733817099f8','f2eb2a46-2680-48da-b4ba-74a4400a5a58','2026-12-09 07:49:20.000000','2026-12-16 07:49:20.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63fd-4759-8dcc-6856299778e2','refresh_token'),('c8c8f61f-add1-4124-a104-6b61f80c9f10','5fb42424-d48e-47c0-8f13-96894246c52a',NULL,'22d1484f-83b1-4e2e-9432-d68b80484db5','2026-12-09 08:04:16.000000','2026-12-09 08:19:16.000000',NULL,NULL,NULL,NULL,'valid','gateway','access_token'),('c8dd0323-5a08-4e51-b531-c4a51c18392e','7e10011d-2113-4d02-ba47-0bcec2ff05ea','7eccf8be-4fce-4ffb-b279-9d4fe61f5e1d','55cf85af-3642-4b97-b872-c13787122cb3','2026-12-09 07:29:47.000000','2026-12-09 07:44:47.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','access_token'),('cd8c503c-7f25-4b96-9edc-95b43623d52f','7e10011d-2113-4d02-ba47-0bcec2ff05ea','68fa5d15-b8b9-4e94-942d-2cf876c791a2','f109cc9f-ac08-441c-9915-6d7cd635ec18','2026-12-09 07:24:51.000000','2026-12-09 07:44:51.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','id_token'),('cd9fde0f-840f-4113-9c97-4f8095f9dca9','66b2e7e9-288f-48d8-adea-bdf2d43eaa56',NULL,'d5ee01d7-68af-4f22-b944-52a59a25cbbe','2026-12-09 08:22:01.000000','2026-12-09 08:37:01.000000',NULL,NULL,NULL,NULL,'valid','order-service','access_token'),('ce06e182-c5c1-478f-bc20-19913b772ad8','878f986f-d2cf-4cdc-9dbc-e345e74bda9a',NULL,'4e910af6-eea4-435c-9670-a62b28f46ace','2026-12-09 08:22:14.000000','2026-12-09 08:37:14.000000',NULL,NULL,NULL,NULL,'valid','review-service','access_token'),('ceb0c341-a943-4d9f-9cfd-4439e292318e','7e10011d-2113-4d02-ba47-0bcec2ff05ea','6c593eee-c821-446a-a696-cff848d5f9e9','82606cb4-ffbd-4fac-80d5-39213f2c851f','2026-12-09 08:04:16.000000','2026-12-16 08:04:16.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63fd-4759-8dcc-6856299778e2','refresh_token'),('cf52cee8-4861-444e-9c9e-9a5892aab045','7e10011d-2113-4d02-ba47-0bcec2ff05ea','ae896861-a643-4f80-aa61-885eda1bf035','a759cb94-d831-415a-99ef-9d870b916a2f','2026-12-09 08:02:27.000000','2026-12-09 08:17:27.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','access_token'),('d104e211-50f1-43ff-824e-5019b88ba789','7e10011d-2113-4d02-ba47-0bcec2ff05ea','c5474c53-f6fb-4fd8-bb49-98ff8188a295','63914c25-b659-4e31-9a89-4a8d4d4ff697','2026-12-09 08:13:41.000000','2026-12-09 08:33:41.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','id_token'),('d3d81444-4c8f-495c-8952-535a313a5a87','7e10011d-2113-4d02-ba47-0bcec2ff05ea','52e618a2-4b92-46b3-9cf3-d68c69bd0203','d9c2d11d-1da5-4dec-ae1f-c8203aedec49','2026-12-09 08:21:55.000000','2026-12-09 08:41:55.000000',NULL,NULL,NULL,NULL,'valid','08df55cd-7b90-41d7-89da-a0dea4beacf2','id_token'),('d745f528-43b1-4c4d-95c0-c05f710409f3','7e10011d-2113-4d02-ba47-0bcec2ff05ea','946157b6-95ef-43cd-ae38-3e76bc7c4fdd','32ff7fce-9a2b-4f97-8efa-6e592a8d5c2d','2026-12-09 07:49:20.000000','2026-12-16 07:49:20.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','refresh_token'),('d7ba2088-0d64-423d-a90e-c0e3804abfcc','5fb42424-d48e-47c0-8f13-96894246c52a',NULL,'6f26b787-6ad3-48a0-8a44-3bd40b373eb5','2026-12-09 07:57:53.000000','2026-12-09 08:12:53.000000',NULL,NULL,NULL,NULL,'valid','gateway','access_token'),('dd083094-4282-4a45-9233-47009a805d04','7e10011d-2113-4d02-ba47-0bcec2ff05ea','9e04e65b-a976-4d3b-a00e-bdc6106f7311','01a155ac-b55d-4cd9-91a9-b1bf054b0425','2026-12-09 08:02:25.000000','2026-12-16 08:02:25.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63ca-4b6e-8d08-424d9ebb2009','refresh_token'),('e4361a7b-e201-4045-8cea-a001caae0b59','66b2e7e9-288f-48d8-adea-bdf2d43eaa56',NULL,'9c3dad24-12a5-4e68-a50f-ef2868c991dc','2026-12-09 07:58:06.000000','2026-12-09 08:13:06.000000',NULL,NULL,NULL,NULL,'valid','order-service','access_token'),('e4721932-108d-4f80-9801-7694926cac93','7e10011d-2113-4d02-ba47-0bcec2ff05ea','c5474c53-f6fb-4fd8-bb49-98ff8188a295','189d21a2-c67d-4be4-9bb7-8c83534f753b','2026-12-09 08:13:41.000000','2026-12-16 08:13:41.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','refresh_token'),('e612aae3-350f-4f36-89b4-f6d58c2c3882','7e10011d-2113-4d02-ba47-0bcec2ff05ea','8141302a-a9d4-4812-a1ef-466f6e3718ed','a74e04ed-0e0c-42d1-803a-08fb4d820678','2026-12-09 08:02:24.000000','2026-12-16 08:02:24.000000',NULL,NULL,'2026-12-09 08:02:28.895900',NULL,'redeemed','08df55ca-bfc7-4ee6-860f-0b54f105ca54','refresh_token'),('eb49128c-2cbf-46be-89ae-531bfa7806e8','66b2e7e9-288f-48d8-adea-bdf2d43eaa56',NULL,'3eb3c4ed-1dfe-40dc-89ae-770981dfdac8','2026-12-09 08:02:40.000000','2026-12-09 08:17:40.000000',NULL,NULL,NULL,NULL,'valid','order-service','access_token'),('eb7f0556-af12-43be-b8cc-afbb90727722','7e10011d-2113-4d02-ba47-0bcec2ff05ea','ae896861-a643-4f80-aa61-885eda1bf035','6bda8eaf-dca9-4422-8ca7-d1b25ffaa9eb','2026-12-09 08:02:27.000000','2026-12-16 08:02:27.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','refresh_token'),('eca38339-07b5-4dfe-b2f5-b1a6db11d46e','7e10011d-2113-4d02-ba47-0bcec2ff05ea','8141302a-a9d4-4812-a1ef-466f6e3718ed','db88043d-3f8e-4221-843f-822ba824ef22','2026-12-09 08:02:28.000000','2026-12-09 08:17:28.000000',NULL,NULL,NULL,NULL,'valid','08df55ca-bfc7-4ee6-860f-0b54f105ca54','access_token'),('ed774e46-ba79-4158-89c9-4022b3586c7b','7e10011d-2113-4d02-ba47-0bcec2ff05ea','ed2ce21c-a283-4d25-906f-242415f4c95f','45a89c7b-5292-45ed-9d37-7cac6753df66','2026-12-09 08:17:34.000000','2026-12-09 08:37:34.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','id_token'),('ee546a72-3338-4dbc-a548-f3549a5c86bd','7e10011d-2113-4d02-ba47-0bcec2ff05ea','2a4c4183-6715-4ea0-923b-d733817099f8','36404e0a-5775-4f82-995b-a57636d16fa8','2026-12-09 07:49:20.000000','2026-12-09 08:09:20.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63fd-4759-8dcc-6856299778e2','id_token'),('ef8e0d2b-46da-4864-b28d-cc45fde7f1d0','7e10011d-2113-4d02-ba47-0bcec2ff05ea','41ef4b0c-e65e-4bf3-b60c-0ef9180b0478','dbb0e4cd-9e90-4664-b48f-2dfeecf709fd','2026-12-09 08:21:55.000000','2026-12-09 08:36:55.000000',NULL,NULL,NULL,NULL,'revoked','08df55c5-641a-4e0c-86ce-0759f14966c8','access_token'),('f48ba757-22d8-41da-8461-2cc41da62113','7e10011d-2113-4d02-ba47-0bcec2ff05ea','ed2ce21c-a283-4d25-906f-242415f4c95f','942ed679-ded1-4d5d-85dd-dbfc71de9411','2026-12-09 08:17:34.000000','2026-12-09 08:32:34.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','access_token'),('f4973d6a-0624-4b0b-8379-83fbaff0f30b','7e10011d-2113-4d02-ba47-0bcec2ff05ea','d6d9d73d-1dc5-43a6-a600-b67ad09ef97c','843f8a5b-690d-4413-bc77-ed41984d12db','2026-12-09 07:57:49.000000','2026-12-09 08:12:49.000000',NULL,NULL,NULL,NULL,'valid','08df55ca-1c8c-4705-8b29-67d368f588c3','access_token'),('f8169c44-69f2-45f3-9239-d99815ab4386','7e10011d-2113-4d02-ba47-0bcec2ff05ea','6c593eee-c821-446a-a696-cff848d5f9e9','a0bb991d-e679-4c46-8809-f05ff76f291f','2026-12-09 08:04:16.000000','2026-12-09 08:24:16.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63fd-4759-8dcc-6856299778e2','id_token'),('fc185e5f-e1eb-4c79-a337-579810be5773','878f986f-d2cf-4cdc-9dbc-e345e74bda9a',NULL,'35edf77a-db45-4fb5-8478-e571c549d295','2026-12-09 08:04:36.000000','2026-12-09 08:19:36.000000',NULL,NULL,NULL,NULL,'valid','review-service','access_token'),('fdc3bf84-162b-43c5-95c9-e357fcbe7c85','7e10011d-2113-4d02-ba47-0bcec2ff05ea','52e618a2-4b92-46b3-9cf3-d68c69bd0203','7bcac6e2-6d80-40cf-a8c4-13721e623831','2026-12-09 08:21:55.000000','2026-12-16 08:21:55.000000',NULL,NULL,NULL,NULL,'valid','08df55cd-7b90-41d7-89da-a0dea4beacf2','refresh_token'),('fed23eeb-457e-4bed-bd21-f50c4153ffef','7e10011d-2113-4d02-ba47-0bcec2ff05ea','25265af3-9556-4115-8776-67eed002ef7f','175d5e77-53b2-4eb3-b96f-3f99fd338f59','2026-12-09 08:21:55.000000','2026-12-16 08:21:55.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-63fd-4759-8dcc-6856299778e2','refresh_token'),('ff30d3b4-fb55-44ab-a24f-002805374e02','7e10011d-2113-4d02-ba47-0bcec2ff05ea','7eccf8be-4fce-4ffb-b279-9d4fe61f5e1d','c34a1b3d-1b89-47a0-abe7-079f712196c0','2026-12-09 07:29:47.000000','2026-12-09 07:49:47.000000',NULL,NULL,NULL,NULL,'valid','08df55c5-640b-417e-8714-b78ace151b16','id_token');
/*!40000 ALTER TABLE `OpenIddictTokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `__EFMigrationsHistory`
--

DROP TABLE IF EXISTS `__EFMigrationsHistory`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `__EFMigrationsHistory` (
  `MigrationId` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ProductVersion` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  PRIMARY KEY (`MigrationId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `__EFMigrationsHistory`
--

LOCK TABLES `__EFMigrationsHistory` WRITE;
/*!40000 ALTER TABLE `__EFMigrationsHistory` DISABLE KEYS */;
INSERT INTO `__EFMigrationsHistory` VALUES ('20261209072308_InitialCreate','8.0.10');
/*!40000 ALTER TABLE `__EFMigrationsHistory` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `inbox_messages`
--

DROP TABLE IF EXISTS `inbox_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `inbox_messages` (
  `Id` bigint NOT NULL AUTO_INCREMENT,
  `MessageId` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `Consumer` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Type` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ProcessedAt` datetime(6) NOT NULL,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `IX_inbox_messages_MessageId_Consumer` (`MessageId`,`Consumer`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `inbox_messages`
--

LOCK TABLES `inbox_messages` WRITE;
/*!40000 ALTER TABLE `inbox_messages` DISABLE KEYS */;
/*!40000 ALTER TABLE `inbox_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `outbox_messages`
--

DROP TABLE IF EXISTS `outbox_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `outbox_messages` (
  `Id` char(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
  `Transport` varchar(16) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Destination` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `RoutingKey` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Type` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `Payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `CorrelationId` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `CreatedAt` datetime(6) NOT NULL,
  `ProcessedAt` datetime(6) DEFAULT NULL,
  `Attempts` int NOT NULL,
  `NextAttemptAt` datetime(6) NOT NULL,
  `Error` varchar(1000) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  PRIMARY KEY (`Id`),
  KEY `IX_outbox_messages_ProcessedAt_NextAttemptAt` (`ProcessedAt`,`NextAttemptAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `outbox_messages`
--

LOCK TABLES `outbox_messages` WRITE;
/*!40000 ALTER TABLE `outbox_messages` DISABLE KEYS */;
INSERT INTO `outbox_messages` VALUES ('11095b87-3571-427e-8baa-3679ddb70bcc','kafka','ecom.user-events','08df55cd-7b90-41d7-89da-a0dea4beacf2','UserRegistered','{\"UserId\":\"08df55cd-7b90-41d7-89da-a0dea4beacf2\",\"UserName\":\"cust_9746f9\",\"Email\":\"cust_9746f9@ecom.local\",\"FirstName\":\"Test\",\"LastName\":\"Customer\",\"Roles\":[\"Customer\"],\"MessageId\":\"11095b87-3571-427e-8baa-3679ddb70bcc\",\"OccurredOn\":\"2026-12-09T08:21:54.1411434Z\",\"CorrelationId\":\"a192c0f774f14ff5be6467862f33a035\"}','a192c0f774f14ff5be6467862f33a035','2026-12-09 08:21:54.157052','2026-12-09 08:21:55.563880',0,'2026-12-09 08:21:54.157079',NULL),('4725ae5a-b01b-4577-a1a8-bc65d21f5a57','kafka','ecom.user-events','08df55c8-edc4-4eb7-8404-af636ef45848','UserRegistered','{\"UserId\":\"08df55c8-edc4-4eb7-8404-af636ef45848\",\"UserName\":\"cust_a77dce\",\"Email\":\"cust_a77dce@ecom.local\",\"FirstName\":\"Test\",\"LastName\":\"Customer\",\"Roles\":[\"Customer\"],\"MessageId\":\"4725ae5a-b01b-4577-a1a8-bc65d21f5a57\",\"OccurredOn\":\"2026-12-09T07:49:18.2939498Z\",\"CorrelationId\":\"bb62dd9787b94bb4b0d9a6a7605aab54\"}','bb62dd9787b94bb4b0d9a6a7605aab54','2026-12-09 07:49:18.320257','2026-12-09 07:49:19.900698',0,'2026-12-09 07:49:18.320337',NULL),('4b6967e9-f708-406f-8678-44accd4b034f','kafka','ecom.user-events','08df55c5-640b-417e-8714-b78ace151b16','UserRegistered','{\"UserId\":\"08df55c5-640b-417e-8714-b78ace151b16\",\"UserName\":\"alice\",\"Email\":\"alice@ecom.local\",\"FirstName\":\"Alice\",\"LastName\":\"Customer\",\"Roles\":[\"Customer\"],\"MessageId\":\"4b6967e9-f708-406f-8678-44accd4b034f\",\"OccurredOn\":\"2026-12-09T07:23:58.5369568Z\",\"CorrelationId\":null}',NULL,'2026-12-09 07:23:58.537018','2026-12-09 07:24:01.045900',0,'2026-12-09 07:23:58.537018',NULL),('9a6ee233-a1c8-47c9-a541-4375821d5a1b','kafka','ecom.user-events','08df55ca-bfc7-4ee6-860f-0b54f105ca54','UserRegistered','{\"UserId\":\"08df55ca-bfc7-4ee6-860f-0b54f105ca54\",\"UserName\":\"cust_10c803\",\"Email\":\"cust_10c803@ecom.local\",\"FirstName\":\"Test\",\"LastName\":\"Customer\",\"Roles\":[\"Customer\"],\"MessageId\":\"9a6ee233-a1c8-47c9-a541-4375821d5a1b\",\"OccurredOn\":\"2026-12-09T08:02:20.79235Z\",\"CorrelationId\":\"1cd0e54d04e14c8cbf158b6d1f977088\"}','1cd0e54d04e14c8cbf158b6d1f977088','2026-12-09 08:02:20.856605','2026-12-09 08:02:23.202223',0,'2026-12-09 08:02:20.856752',NULL),('b435e10f-3484-49a5-af63-c727d4c79449','kafka','ecom.user-events','08df55c5-63ca-4b6e-8d08-424d9ebb2009','UserRegistered','{\"UserId\":\"08df55c5-63ca-4b6e-8d08-424d9ebb2009\",\"UserName\":\"abhig\",\"Email\":\"abhig@ecom.local\",\"FirstName\":\"Abhi\",\"LastName\":\"G\",\"Roles\":[\"Admin\"],\"MessageId\":\"b435e10f-3484-49a5-af63-c727d4c79449\",\"OccurredOn\":\"2026-12-09T07:23:58.2243452Z\",\"CorrelationId\":null}',NULL,'2026-12-09 07:23:58.242577','2026-12-09 07:24:01.009672',0,'2026-12-09 07:23:58.242599',NULL),('c316b14f-7ec2-41e1-a685-1f3f2d6e36b5','kafka','ecom.user-events','08df55c5-63fd-4759-8dcc-6856299778e2','UserRegistered','{\"UserId\":\"08df55c5-63fd-4759-8dcc-6856299778e2\",\"UserName\":\"manager1\",\"Email\":\"manager1@ecom.local\",\"FirstName\":\"Mona\",\"LastName\":\"Manager\",\"Roles\":[\"Manager\"],\"MessageId\":\"c316b14f-7ec2-41e1-a685-1f3f2d6e36b5\",\"OccurredOn\":\"2026-12-09T07:23:58.4468168Z\",\"CorrelationId\":null}',NULL,'2026-12-09 07:23:58.446878','2026-12-09 07:24:01.036193',0,'2026-12-09 07:23:58.446878',NULL),('c6d2e715-406e-414d-95e8-5648dff80319','kafka','ecom.user-events','08df55ca-1c8c-4705-8b29-67d368f588c3','UserRegistered','{\"UserId\":\"08df55ca-1c8c-4705-8b29-67d368f588c3\",\"UserName\":\"cust_6bb6dd\",\"Email\":\"cust_6bb6dd@ecom.local\",\"FirstName\":\"Test\",\"LastName\":\"Customer\",\"Roles\":[\"Customer\"],\"MessageId\":\"c6d2e715-406e-414d-95e8-5648dff80319\",\"OccurredOn\":\"2026-12-09T07:57:46.9645553Z\",\"CorrelationId\":\"154868a01fd047998f920455f501c064\"}','154868a01fd047998f920455f501c064','2026-12-09 07:57:47.038400','2026-12-09 07:57:48.792658',0,'2026-12-09 07:57:47.038522',NULL),('c7e63339-507b-4bc9-b827-537f75e4da89','kafka','ecom.user-events','08df55c5-641a-4e0c-86ce-0759f14966c8','UserRegistered','{\"UserId\":\"08df55c5-641a-4e0c-86ce-0759f14966c8\",\"UserName\":\"bob\",\"Email\":\"bob@ecom.local\",\"FirstName\":\"Bob\",\"LastName\":\"Customer\",\"Roles\":[\"Customer\"],\"MessageId\":\"c7e63339-507b-4bc9-b827-537f75e4da89\",\"OccurredOn\":\"2026-12-09T07:23:58.6392331Z\",\"CorrelationId\":null}',NULL,'2026-12-09 07:23:58.639302','2026-12-09 07:24:01.055623',0,'2026-12-09 07:23:58.639302',NULL),('d71b63ad-eb30-4eab-82dd-661c069b5112','kafka','ecom.user-events','08df55cb-0483-42ff-89af-f809f2b74909','UserRegistered','{\"UserId\":\"08df55cb-0483-42ff-89af-f809f2b74909\",\"UserName\":\"cust_29ee12\",\"Email\":\"cust_29ee12@ecom.local\",\"FirstName\":\"Test\",\"LastName\":\"Customer\",\"Roles\":[\"Customer\"],\"MessageId\":\"d71b63ad-eb30-4eab-82dd-661c069b5112\",\"OccurredOn\":\"2026-12-09T08:04:15.4232819Z\",\"CorrelationId\":\"62a4d671621d4e4b82707352fdc102d6\"}','62a4d671621d4e4b82707352fdc102d6','2026-12-09 08:04:15.438183','2026-12-09 08:04:17.202206',0,'2026-12-09 08:04:15.438210',NULL),('ff776de0-1d81-4cb3-bfb7-ddd94bee72a3','kafka','ecom.user-events','08df55c5-63ef-467a-85f6-611d6f8fa0fb','UserRegistered','{\"UserId\":\"08df55c5-63ef-467a-85f6-611d6f8fa0fb\",\"UserName\":\"admin\",\"Email\":\"admin@ecom.local\",\"FirstName\":\"System\",\"LastName\":\"Admin\",\"Roles\":[\"Admin\"],\"MessageId\":\"ff776de0-1d81-4cb3-bfb7-ddd94bee72a3\",\"OccurredOn\":\"2026-12-09T07:23:58.3574492Z\",\"CorrelationId\":null}',NULL,'2026-12-09 07:23:58.357573','2026-12-09 07:24:01.024196',0,'2026-12-09 07:23:58.357573',NULL);
/*!40000 ALTER TABLE `outbox_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'ecom_identity'
--

--
-- Dumping routines for database 'ecom_identity'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-09 13:55:09
