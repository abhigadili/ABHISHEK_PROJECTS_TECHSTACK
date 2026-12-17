-- Manual alternative to `alembic upgrade head` (identical to migration 0001; run `alembic stamp head` afterwards).
-- mysql -u summarizer_user -p ai_document_summarizer_db < sql/02_create_tables.sql
USE ai_document_summarizer_db;

CREATE TABLE IF NOT EXISTS users (
  id INT NOT NULL AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL,   -- UTC
  updated_at DATETIME NOT NULL,   -- UTC
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS documents (
  id INT NOT NULL AUTO_INCREMENT,
  user_id INT NOT NULL,
  original_filename VARCHAR(255) NOT NULL,
  stored_filename VARCHAR(100) NOT NULL,
  file_type VARCHAR(10) NOT NULL,
  file_size BIGINT NOT NULL,
  total_pages INT NULL,
  total_words INT NULL,
  total_characters INT NULL,
  extraction_status VARCHAR(20) NOT NULL,
  extraction_error TEXT NULL,
  storage_path VARCHAR(500) NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_documents_stored_filename (stored_filename),
  KEY ix_documents_user_created (user_id, created_at),
  KEY ix_documents_user_type (user_id, file_type),
  CONSTRAINT fk_documents_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS summaries (
  id INT NOT NULL AUTO_INCREMENT,
  document_id INT NOT NULL,
  summary_type VARCHAR(30) NOT NULL,
  summary_length VARCHAR(20) NOT NULL,
  custom_word_count INT NULL,
  style VARCHAR(30) NOT NULL,
  include_options JSON NULL,
  model_name VARCHAR(100) NOT NULL,
  title VARCHAR(255) NULL,
  summary_content MEDIUMTEXT NULL,
  keywords JSON NULL,
  key_takeaways JSON NULL,
  extras JSON NULL,
  token_usage INT NULL,
  chunk_count INT NULL,
  progress_done INT NOT NULL DEFAULT 0,
  progress_total INT NOT NULL DEFAULT 0,
  processing_status VARCHAR(20) NOT NULL,
  error_message TEXT NULL,
  created_at DATETIME NOT NULL,
  completed_at DATETIME NULL,
  PRIMARY KEY (id),
  KEY ix_summaries_document (document_id, created_at),
  KEY ix_summaries_status (processing_status),
  CONSTRAINT fk_summaries_document FOREIGN KEY (document_id) REFERENCES documents (id) ON DELETE CASCADE,
  CONSTRAINT ck_summaries_status CHECK (processing_status IN ('pending','processing','completed','failed'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
