-- Run as a MySQL admin user (e.g. `sudo mysql < sql/01_create_database.sql`).
-- Edit the user name / password below BEFORE running; do not commit real passwords.
CREATE DATABASE IF NOT EXISTS ai_chatbot CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'chatbot_user'@'localhost' IDENTIFIED BY 'AbhiChat@123';
GRANT ALL PRIVILEGES ON ai_chatbot.* TO 'chatbot_user'@'localhost';
FLUSH PRIVILEGES;
