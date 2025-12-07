-- +goose Up
-- Add username field to users and create friendships table

-- Add username column to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS username VARCHAR(30);

-- Create unique index on username (case-insensitive)
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username ON users(LOWER(username)) WHERE username IS NOT NULL;

-- Create friendships table for friend requests and relationships
CREATE TABLE IF NOT EXISTS friendships (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- The user who sent the friend request
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    -- The user who received the friend request
    friend_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    -- Request status: 'pending', 'accepted', 'declined'
    status          VARCHAR(20) NOT NULL DEFAULT 'pending',

    -- Timestamps
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    accepted_at     TIMESTAMPTZ,

    -- Prevent duplicate friend requests
    CONSTRAINT unique_friendship UNIQUE (user_id, friend_id),

    -- Prevent self-friending
    CONSTRAINT no_self_friend CHECK (user_id != friend_id)
);

-- Index for looking up incoming friend requests
CREATE INDEX IF NOT EXISTS idx_friendships_friend_status ON friendships(friend_id, status);

-- Index for looking up a user's friends (accepted)
CREATE INDEX IF NOT EXISTS idx_friendships_user_accepted ON friendships(user_id) WHERE status = 'accepted';

-- Index for looking up outgoing requests
CREATE INDEX IF NOT EXISTS idx_friendships_user_pending ON friendships(user_id) WHERE status = 'pending';

-- +goose Down
DROP INDEX IF EXISTS idx_friendships_user_pending;
DROP INDEX IF EXISTS idx_friendships_user_accepted;
DROP INDEX IF EXISTS idx_friendships_friend_status;
DROP TABLE IF EXISTS friendships;
DROP INDEX IF EXISTS idx_users_username;
ALTER TABLE users DROP COLUMN IF EXISTS username;
