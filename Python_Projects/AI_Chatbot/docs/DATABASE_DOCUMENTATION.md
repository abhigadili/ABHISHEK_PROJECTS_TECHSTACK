# Database Documentation

## Creating the database (local Ubuntu MySQL)
MySQL 8 is installed locally. The app does not assume any credentials – you supply them via `backend/.env`.

1. Check the server: `systemctl is-active mysql` (start: `sudo systemctl start mysql`).
2. Edit the password in `backend/sql/01_create_database.sql`, then run it as an admin:
   ```bash
   cd backend && sudo mysql < sql/01_create_database.sql
   ```
   It creates database `ai_chatbot` (utf8mb4 / `utf8mb4_unicode_ci`) and a user `chatbot_user@localhost` limited to that database. You may instead use any existing account.
3. Put the credentials in `backend/.env`:
   `DATABASE_URL=mysql+pymysql://chatbot_user:YOUR_PASSWORD@localhost:3306/ai_chatbot?charset=utf8mb4`
4. Test: `mysql -u chatbot_user -p ai_chatbot -e "select 1"`, then start the backend and open `/api/health` (`"database":"up"`).

## Creating the tables
Either (recommended) `cd backend && alembic upgrade head`, or `mysql -u chatbot_user -p ai_chatbot < sql/02_create_tables.sql` followed by `alembic stamp head`.

## Schema
### `users`
| Column | Type | Notes |
|---|---|---|
| id | INT PK AUTO_INCREMENT | |
| username | VARCHAR(50) | UNIQUE `uq_users_username` |
| email | VARCHAR(255) | UNIQUE `uq_users_email` (stored lower-case) |
| password_hash | VARCHAR(255) | bcrypt hash; never returned by the API |
| is_active | TINYINT(1) | default 1 |
| created_at / updated_at | DATETIME | UTC |

### `conversations`
| Column | Type | Notes |
|---|---|---|
| id | INT PK AUTO_INCREMENT | |
| user_id | INT NOT NULL | FK → `users.id` **ON DELETE CASCADE** (`fk_conversations_user`) |
| title | VARCHAR(255) | auto-generated or user-renamed |
| model_name | VARCHAR(100) | last model used |
| created_at / updated_at | DATETIME | UTC; `updated_at` bumps on every message/rename |
Index `ix_conversations_user_updated (user_id, updated_at)` – serves “my conversations, newest first”.

### `messages`
| Column | Type | Notes |
|---|---|---|
| id | INT PK AUTO_INCREMENT | also the ordering key |
| conversation_id | INT NOT NULL | FK → `conversations.id` **ON DELETE CASCADE** (`fk_messages_conversation`) |
| role | VARCHAR(20) | CHECK `role IN ('user','assistant')` (`ck_messages_role`) |
| content | MEDIUMTEXT | up to 16 MB |
| token_usage | INT NULL | total tokens reported by OpenAI for assistant messages |
| created_at | DATETIME | UTC |
Index `ix_messages_conversation_id_id (conversation_id, id)` – loading a conversation in order.

### Relationships and cascade
`User 1—* Conversation 1—* Message`. Deleting a user deletes their conversations; deleting a conversation deletes its messages (enforced by InnoDB, and mirrored in ORM with `passive_deletes=True`). **No API keys are stored in the database.**
Access control: every conversation query includes `user_id`, so one user cannot read or change another’s data.

## SQLAlchemy models
`app/models/{user,conversation,message}.py` use 2.0-style `Mapped[...]`/`mapped_column`. `UTCDateTime` stores UTC and returns tz-aware values. `Base.metadata` is what Alembic reads (`migrations/env.py`).

## Migrations (Alembic)
- Config: `alembic.ini` (no URL), `migrations/env.py` (URL from `settings.database_url`).
- `alembic upgrade head`, `alembic downgrade base`, `alembic current`, `alembic upgrade head --sql` (print SQL, no DB needed).
- Create future migrations: `alembic revision --autogenerate -m "describe change"` and review the file before applying.

## CRUD operations (where they live)
| Operation | Code |
|---|---|
| Create user | `UserRepository.create` |
| Create/list/get/rename/delete conversation | `ConversationRepository.create / list_for_user / get_for_user / update / delete` |
| Add/list/clear/delete message | `ChatRepository.add_message / list_messages / clear / delete_message` |

## Example SQL
```sql
-- a user's conversations, newest first
SELECT id, title, model_name, updated_at FROM conversations WHERE user_id = 1 ORDER BY updated_at DESC LIMIT 50;

-- a conversation in order
SELECT id, role, LEFT(content, 80) AS preview, token_usage, created_at FROM messages WHERE conversation_id = 1 ORDER BY id;

-- tokens used per user
SELECT u.username, COALESCE(SUM(m.token_usage),0) AS tokens
FROM users u LEFT JOIN conversations c ON c.user_id=u.id LEFT JOIN messages m ON m.conversation_id=c.id
GROUP BY u.id;

-- cascade demo
DELETE FROM conversations WHERE id = 1;   -- its messages disappear too
```
