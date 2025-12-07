-- +goose Up
-- Create users table for OAuth authentication

CREATE TABLE IF NOT EXISTS users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- OAuth provider info
    oauth_provider  VARCHAR(20) NOT NULL,   -- 'google' | 'apple'
    oauth_id        VARCHAR(255) NOT NULL,  -- Provider's unique user ID

    -- User profile (from OAuth claims)
    email           VARCHAR(255),           -- May be null for Apple privacy relay
    display_name    VARCHAR(255),
    avatar_url      TEXT,

    -- Timestamps
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_login_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Ensure uniqueness per provider
    CONSTRAINT unique_oauth_user UNIQUE (oauth_provider, oauth_id)
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_users_oauth ON users(oauth_provider, oauth_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email) WHERE email IS NOT NULL;

-- Trigger to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- +goose Down
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
DROP FUNCTION IF EXISTS update_updated_at_column();
DROP INDEX IF EXISTS idx_users_email;
DROP INDEX IF EXISTS idx_users_oauth;
DROP TABLE IF EXISTS users;
