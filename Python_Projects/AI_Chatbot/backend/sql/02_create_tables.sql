-- Manual alternative to `alembic upgrade head` (same schema as migration 0001).
-- Usage: mysql -u <user> -p ai_chatbot < sql/02_create_tables.sql
-- If you use this script, run `alembic stamp head` afterwards so Alembic knows the schema is current.
USE ai_chatbot;

CREATE TABLE IF NOT EXISTS users (
  id            INT          NOT NULL AUTO_INCREMENT,
  username      VARCHAR(50)  NOT NULL,
  email         VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  is_active     TINYINT(1)   NOT NULL DEFAULT 1,
  created_at    DATETIME     NOT NULL,  -- UTC
  updated_at    DATETIME     NOT NULL,  -- UTC
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS conversations (
  id         INT          NOT NULL AUTO_INCREMENT,
  user_id    INT          NOT NULL,
  title      VARCHAR(255) NOT NULL,
  model_name VARCHAR(100) NOT NULL,
  created_at DATETIME     NOT NULL,
  updated_at DATETIME     NOT NULL,
  PRIMARY KEY (id),
  KEY ix_conversations_user_updated (user_id, updated_at),
  CONSTRAINT fk_conversations_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS messages (
  id              INT         NOT NULL AUTO_INCREMENT,
  conversation_id INT         NOT NULL,
  role            VARCHAR(20) NOT NULL,
  content         MEDIUMTEXT  NOT NULL,
  token_usage     INT         NULL,
  created_at      DATETIME    NOT NULL,
  PRIMARY KEY (id),
  KEY ix_messages_conversation_id_id (conversation_id, id),
  CONSTRAINT fk_messages_conversation FOREIGN KEY (conversation_id) REFERENCES conversations (id) ON DELETE CASCADE,
  CONSTRAINT ck_messages_role CHECK (role IN ('user', 'assistant'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
