-- MySQL dump 10.13  Distrib 8.0.42, for Linux (x86_64)
--
-- Host: 127.0.0.1    Database: ecom_customer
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
-- Dumping data for table `Addresses`
--

LOCK TABLES `Addresses` WRITE;
/*!40000 ALTER TABLE `Addresses` DISABLE KEYS */;
INSERT INTO `Addresses` (`Id`, `CustomerProfileId`, `Label`, `FullName`, `Line1`, `Line2`, `City`, `State`, `PostalCode`, `Country`, `Phone`, `IsDefault`, `CreatedAt`, `UpdatedAt`, `IsDeleted`, `DeletedAt`, `ConcurrencyStamp`) VALUES ('00d600b5-e7d3-4422-960e-a76a218d6f28','cd6d7b84-a403-4ef9-84e7-844922dd3219','Home','Test Customer','12 MG Road',NULL,'Bengaluru','KA','560001','India','9999999999',1,'2026-12-09 08:21:59.523653',NULL,0,NULL,'0e47c05d-6b77-4568-a48f-e8af7b9d74de'),('2e9a6886-66c7-4446-8945-65b436a74d27','516d55d0-1e84-40e3-ae01-a2ff98adbd96','Home','Test Customer','12 MG Road',NULL,'Bengaluru','KA','560001','India','9999999999',1,'2026-12-09 07:58:01.137284',NULL,0,NULL,'847ab453-f4cf-41b8-a530-c54dcfa95e55'),('52fc0651-a9ea-4a2b-b3b7-f48f662b9c5b','6abaa5da-4d91-41a8-8037-6c05020f058e','Home','Test Customer','12 MG Road',NULL,'Bengaluru','KA','560001','India','9999999999',1,'2026-12-09 08:04:20.754449',NULL,0,NULL,'97100319-6127-4aac-95f3-087f89b28a8d'),('7dbfeea3-dec8-4269-bd84-b7076ec938d6','03cc6b52-a075-4f31-866a-94a87a7f4996','Home','Test Customer','12 MG Road',NULL,'Bengaluru','KA','560001','India','9999999999',1,'2026-12-09 08:02:35.896125',NULL,0,NULL,'c02d7256-c53d-4f83-80ca-ef415b0f97b5');
/*!40000 ALTER TABLE `Addresses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `Customers`
--

LOCK TABLES `Customers` WRITE;
/*!40000 ALTER TABLE `Customers` DISABLE KEYS */;
INSERT INTO `Customers` (`Id`, `UserId`, `UserName`, `Email`, `FirstName`, `LastName`, `Phone`, `DateOfBirth`, `CreatedAt`, `UpdatedAt`, `IsDeleted`, `DeletedAt`, `ConcurrencyStamp`) VALUES ('019148c9-093c-484d-be62-b1c20811669c','08df55c5-641a-4e0c-86ce-0759f14966c8','bob','bob@ecom.local','Bob','Customer',NULL,NULL,'2026-12-09 07:40:33.250639',NULL,0,NULL,'5796dad7-9f12-4d5b-bafb-58c7d4f23410'),('03cc6b52-a075-4f31-866a-94a87a7f4996','08df55ca-bfc7-4ee6-860f-0b54f105ca54','cust_10c803','cust_10c803@ecom.local','Test','Customer',NULL,NULL,'2026-12-09 08:02:24.203912',NULL,0,NULL,'63328564-91d2-49bb-84f5-4fa67d018cde'),('262cbae4-3f20-4826-8f33-4af73384bc72','08df55c5-63ca-4b6e-8d08-424d9ebb2009','abhig','abhig@ecom.local','Abhi','G',NULL,NULL,'2026-12-09 07:40:32.965921',NULL,0,NULL,'ca1393c4-b9d5-402a-9399-60380ee6c353'),('2d5dae4b-cdd4-45fe-913d-4fd4daf6f2a0','08df55c5-63fd-4759-8dcc-6856299778e2','manager1','manager1@ecom.local','Mona','Manager',NULL,NULL,'2026-12-09 07:40:33.296092',NULL,0,NULL,'6f5d78ae-403f-41c7-b292-7ee719cee2c6'),('37cbc825-8611-4e24-9091-9f7c2015374c','08df55c5-63ef-467a-85f6-611d6f8fa0fb','admin','admin@ecom.local','System','Admin',NULL,NULL,'2026-12-09 07:40:33.275007',NULL,0,NULL,'abd6a685-cd15-4d4c-af70-a0c919f5b330'),('516d55d0-1e84-40e3-ae01-a2ff98adbd96','08df55ca-1c8c-4705-8b29-67d368f588c3','cust_6bb6dd','cust_6bb6dd@ecom.local','Test','Customer',NULL,NULL,'2026-12-09 07:57:49.419454',NULL,0,NULL,'9a2ecfbc-081c-428e-b5ab-596ac17919de'),('6abaa5da-4d91-41a8-8037-6c05020f058e','08df55cb-0483-42ff-89af-f809f2b74909','cust_29ee12','cust_29ee12@ecom.local','Test','Customer',NULL,NULL,'2026-12-09 08:04:18.509193',NULL,0,NULL,'1a7eba32-1ae5-4e0f-b94b-3f5217f76c9a'),('cd6d7b84-a403-4ef9-84e7-844922dd3219','08df55cd-7b90-41d7-89da-a0dea4beacf2','cust_9746f9','cust_9746f9@ecom.local','Test','Customer',NULL,NULL,'2026-12-09 08:21:58.040075',NULL,0,NULL,'5b903f53-f510-49a5-8429-0a94a8f2c108'),('e1bdd9fc-3665-42ba-a6f8-2612bba7d055','08df55c5-640b-417e-8714-b78ace151b16','alice','alice@ecom.local','Alice','Customer',NULL,NULL,'2026-12-09 07:40:33.313850',NULL,0,NULL,'afbb46bf-22f5-458c-9483-a777427f4f53'),('e5f095bd-323c-4902-ac66-d4c555ab767f','08df55c8-edc4-4eb7-8404-af636ef45848','cust_a77dce','cust_a77dce@ecom.local','Test','Customer',NULL,NULL,'2026-12-09 07:49:19.900693',NULL,0,NULL,'a1bef450-538c-468b-b591-bd053a8d7669');
/*!40000 ALTER TABLE `Customers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `WishlistItems`
--

LOCK TABLES `WishlistItems` WRITE;
/*!40000 ALTER TABLE `WishlistItems` DISABLE KEYS */;
INSERT INTO `WishlistItems` (`Id`, `CustomerProfileId`, `ProductId`, `ProductName`, `PriceAtAdd`, `CreatedAt`, `UpdatedAt`, `IsDeleted`, `DeletedAt`, `ConcurrencyStamp`) VALUES ('3a4d429a-590f-46f2-86ae-89df9d8141de','cd6d7b84-a403-4ef9-84e7-844922dd3219','30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f','Zenith Noise-Cancel Headphones',8999.00,'2026-12-09 08:21:59.683240',NULL,1,'2026-12-09 08:21:59.776607','3cce5301-1738-4911-aeb8-ad1c4a929ede'),('5bcee5c8-9304-44ab-9d9f-2a347dc1d720','6abaa5da-4d91-41a8-8037-6c05020f058e','30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f','Zenith Noise-Cancel Headphones',8999.00,'2026-12-09 08:04:20.915855',NULL,1,'2026-12-09 08:04:20.998849','a55d4159-9140-4bfe-a871-9f5873151182'),('855990e2-1d13-4697-ace7-80ce1da57877','516d55d0-1e84-40e3-ae01-a2ff98adbd96','30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f','Zenith Noise-Cancel Headphones',8999.00,'2026-12-09 07:58:01.735387',NULL,1,'2026-12-09 07:58:02.043193','8b025edc-d2e9-4c6b-9db8-c2ba61a64b03'),('9afdb511-3696-46e8-9ddf-20674faf4b99','03cc6b52-a075-4f31-866a-94a87a7f4996','30f9b873-a1b2-9a32-4bdd-14fa6a95fd9f','Zenith Noise-Cancel Headphones',8999.00,'2026-12-09 08:02:36.414743',NULL,1,'2026-12-09 08:02:36.688288','ded75aee-316c-49ce-ba82-cb45afaed04b');
/*!40000 ALTER TABLE `WishlistItems` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `__EFMigrationsHistory`
--

LOCK TABLES `__EFMigrationsHistory` WRITE;
/*!40000 ALTER TABLE `__EFMigrationsHistory` DISABLE KEYS */;
INSERT INTO `__EFMigrationsHistory` (`MigrationId`, `ProductVersion`) VALUES ('20261209073940_InitialCreate','8.0.10');
/*!40000 ALTER TABLE `__EFMigrationsHistory` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `inbox_messages`
--

LOCK TABLES `inbox_messages` WRITE;
/*!40000 ALTER TABLE `inbox_messages` DISABLE KEYS */;
INSERT INTO `inbox_messages` (`Id`, `MessageId`, `Consumer`, `Type`, `ProcessedAt`) VALUES (1,'b435e10f-3484-49a5-af63-c727d4c79449','customer-service','UserRegistered','2026-12-09 07:40:32.768313'),(2,'c7e63339-507b-4bc9-b827-537f75e4da89','customer-service','UserRegistered','2026-12-09 07:40:33.246987'),(3,'ff776de0-1d81-4cb3-bfb7-ddd94bee72a3','customer-service','UserRegistered','2026-12-09 07:40:33.271380'),(4,'c316b14f-7ec2-41e1-a685-1f3f2d6e36b5','customer-service','UserRegistered','2026-12-09 07:40:33.292987'),(5,'4b6967e9-f708-406f-8678-44accd4b034f','customer-service','UserRegistered','2026-12-09 07:40:33.312139'),(6,'4725ae5a-b01b-4577-a1a8-bc65d21f5a57','customer-service','UserRegistered','2026-12-09 07:49:19.897243'),(7,'c6d2e715-406e-414d-95e8-5648dff80319','customer-service','UserRegistered','2026-12-09 07:57:48.982793'),(8,'9a6ee233-a1c8-47c9-a541-4375821d5a1b','customer-service','UserRegistered','2026-12-09 08:02:23.591961'),(9,'d71b63ad-eb30-4eab-82dd-661c069b5112','customer-service','UserRegistered','2026-12-09 08:04:18.364443'),(10,'11095b87-3571-427e-8baa-3679ddb70bcc','customer-service','UserRegistered','2026-12-09 08:21:57.950553');
/*!40000 ALTER TABLE `inbox_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `outbox_messages`
--

LOCK TABLES `outbox_messages` WRITE;
/*!40000 ALTER TABLE `outbox_messages` DISABLE KEYS */;
/*!40000 ALTER TABLE `outbox_messages` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-09 13:55:09
