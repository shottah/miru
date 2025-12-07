-- +goose Up
-- Create anime_interactions table
-- Purpose: Store user interactions with anime (likes, watched, watchlist)

CREATE TABLE IF NOT EXISTS anime_interactions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Foreign keys
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    anime_id        INTEGER NOT NULL,  -- AniList anime ID (external)

    -- Interaction flags
    is_liked        BOOLEAN NOT NULL DEFAULT FALSE,
    is_watched      BOOLEAN NOT NULL DEFAULT FALSE,
    is_watchlisted  BOOLEAN NOT NULL DEFAULT FALSE,

    -- Timestamps
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    liked_at        TIMESTAMPTZ,
    watched_at      TIMESTAMPTZ,
    watchlisted_at  TIMESTAMPTZ,

    -- Ensure one row per user-anime combination
    CONSTRAINT unique_user_anime UNIQUE (user_id, anime_id)
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_anime_interactions_user_id ON anime_interactions(user_id);
CREATE INDEX IF NOT EXISTS idx_anime_interactions_anime_id ON anime_interactions(anime_id);

-- Partial indexes for efficient list queries
CREATE INDEX IF NOT EXISTS idx_anime_interactions_user_liked ON anime_interactions(user_id) WHERE is_liked = TRUE;
CREATE INDEX IF NOT EXISTS idx_anime_interactions_user_watched ON anime_interactions(user_id) WHERE is_watched = TRUE;
CREATE INDEX IF NOT EXISTS idx_anime_interactions_user_watchlist ON anime_interactions(user_id) WHERE is_watchlisted = TRUE;

-- Trigger to auto-update updated_at timestamp
DROP TRIGGER IF EXISTS update_anime_interactions_updated_at ON anime_interactions;
CREATE TRIGGER update_anime_interactions_updated_at
    BEFORE UPDATE ON anime_interactions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- +goose Down
DROP TRIGGER IF EXISTS update_anime_interactions_updated_at ON anime_interactions;
DROP INDEX IF EXISTS idx_anime_interactions_user_watchlist;
DROP INDEX IF EXISTS idx_anime_interactions_user_watched;
DROP INDEX IF EXISTS idx_anime_interactions_user_liked;
DROP INDEX IF EXISTS idx_anime_interactions_anime_id;
DROP INDEX IF EXISTS idx_anime_interactions_user_id;
DROP TABLE IF EXISTS anime_interactions;
