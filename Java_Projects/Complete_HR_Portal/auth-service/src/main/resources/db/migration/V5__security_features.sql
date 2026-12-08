-- Demo two-factor authentication flag (the one-time code is returned by the API in this demo build).
ALTER TABLE user_accounts ADD COLUMN two_factor_enabled bit(1) NOT NULL DEFAULT b'0';
