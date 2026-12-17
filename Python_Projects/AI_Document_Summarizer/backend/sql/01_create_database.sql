-- Run as a MySQL admin:  sudo mysql < sql/01_create_database.sql
-- Edit the password BEFORE running. Do not commit real passwords.
CREATE DATABASE IF NOT EXISTS ai_document_summarizer_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'summarizer_user'@'localhost' IDENTIFIED BY 'REPLACE_WITH_A_STRONG_PASSWORD';
GRANT ALL PRIVILEGES ON ai_document_summarizer_db.* TO 'summarizer_user'@'localhost';
FLUSH PRIVILEGES;
