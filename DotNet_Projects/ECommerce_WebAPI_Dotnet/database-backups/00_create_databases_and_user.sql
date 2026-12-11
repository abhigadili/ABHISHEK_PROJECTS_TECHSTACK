-- Run ONCE as a MySQL admin (root) on a new machine. Creates the application user and the 10 per-service databases.
-- Change the password if you like, then put the same values in .env.local (MYSQL_USER / MYSQL_PASSWORD).
CREATE USER IF NOT EXISTS 'abhig'@'%' IDENTIFIED BY 'Pass@123';
CREATE USER IF NOT EXISTS 'abhig'@'localhost' IDENTIFIED BY 'Pass@123';
CREATE DATABASE IF NOT EXISTS ecom_identity     CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE DATABASE IF NOT EXISTS ecom_customer     CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE DATABASE IF NOT EXISTS ecom_catalog      CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE DATABASE IF NOT EXISTS ecom_inventory    CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE DATABASE IF NOT EXISTS ecom_cart         CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE DATABASE IF NOT EXISTS ecom_order        CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE DATABASE IF NOT EXISTS ecom_payment      CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE DATABASE IF NOT EXISTS ecom_shipping     CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE DATABASE IF NOT EXISTS ecom_notification CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE DATABASE IF NOT EXISTS ecom_review       CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
-- ecom_test_catalog is only needed by the integration tests (tests/ECom.Integration.Tests); the service creates its schema itself.
CREATE DATABASE IF NOT EXISTS ecom_test_catalog CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
GRANT ALL PRIVILEGES ON `ecom\_%`.* TO 'abhig'@'%';
GRANT ALL PRIVILEGES ON `ecom\_%`.* TO 'abhig'@'localhost';
FLUSH PRIVILEGES;
