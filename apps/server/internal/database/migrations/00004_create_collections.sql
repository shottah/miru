-- +goose Up
-- Create collections system for user-defined ranked/unranked lists
-- Supports system templates (e.g. "Top 5 Anime") and custom user collections

-- Collection ordering type
CREATE TYPE collection_ordering AS ENUM ('ranked', 'unranked');

-- Collection item type (for future: characters, studios, etc.)
CREATE TYPE collection_item_type AS ENUM ('anime');

-- System-defined collection templates (e.g. "Top 5 Anime")
-- These are the "official" collection types users can fill
CREATE TABLE collection_templates (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key             VARCHAR(50) NOT NULL UNIQUE,      -- e.g. 'top_5_anime'
    name            VARCHAR(100) NOT NULL,            -- e.g. 'Top 5 Anime'
    description     TEXT,                             -- Optional description
    max_size        SMALLINT NOT NULL CHECK (max_size >= 1 AND max_size <= 100),
    ordering        collection_ordering NOT NULL,     -- 'ranked' or 'unranked'
    item_type       collection_item_type NOT NULL,    -- 'anime' for now
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,    -- Can be disabled
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- User's collection instances
-- Can reference a template OR be fully custom (template_id NULL)
CREATE TABLE user_collections (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    -- Template reference (NULL for custom user-created collections)
    template_id     UUID REFERENCES collection_templates(id) ON DELETE SET NULL,

    -- Custom collection fields (used when template_id is NULL, or to override)
    custom_key      VARCHAR(50),                      -- User's custom key
    custom_name     VARCHAR(100),                     -- User's custom name
    custom_max_size SMALLINT CHECK (custom_max_size >= 1 AND custom_max_size <= 100),
    custom_ordering collection_ordering,

    item_type       collection_item_type NOT NULL DEFAULT 'anime',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Each user can only have ONE collection per template
    CONSTRAINT unique_user_template UNIQUE (user_id, template_id),
    -- Custom collections need unique keys per user
    CONSTRAINT unique_user_custom_key UNIQUE (user_id, custom_key)
);

-- Collection items (the actual anime in the collection)
CREATE TABLE user_collection_items (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    collection_id   UUID NOT NULL REFERENCES user_collections(id) ON DELETE CASCADE,
    anime_id        INTEGER NOT NULL,                 -- AniList ID
    rank            SMALLINT CHECK (rank >= 1),       -- NULL for unranked collections
    added_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT unique_collection_anime UNIQUE (collection_id, anime_id),
    CONSTRAINT unique_collection_rank UNIQUE (collection_id, rank)
);

-- Indexes
CREATE INDEX idx_collection_templates_key ON collection_templates(key);
CREATE INDEX idx_collection_templates_active ON collection_templates(is_active) WHERE is_active = TRUE;
CREATE INDEX idx_user_collections_user_id ON user_collections(user_id);
CREATE INDEX idx_user_collections_template_id ON user_collections(template_id);
CREATE INDEX idx_user_collection_items_collection_id ON user_collection_items(collection_id);
CREATE INDEX idx_user_collection_items_anime_id ON user_collection_items(anime_id);

-- Auto-update timestamp trigger
CREATE TRIGGER update_user_collections_updated_at
    BEFORE UPDATE ON user_collections
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Seed the default "Top 5 Anime" template
INSERT INTO collection_templates (key, name, description, max_size, ordering, item_type)
VALUES ('top_5_anime', 'Top 5 Anime', 'Your all-time favorite anime', 5, 'ranked', 'anime');

-- +goose Down
DROP TRIGGER IF EXISTS update_user_collections_updated_at ON user_collections;
DROP INDEX IF EXISTS idx_user_collection_items_anime_id;
DROP INDEX IF EXISTS idx_user_collection_items_collection_id;
DROP INDEX IF EXISTS idx_user_collections_template_id;
DROP INDEX IF EXISTS idx_user_collections_user_id;
DROP INDEX IF EXISTS idx_collection_templates_active;
DROP INDEX IF EXISTS idx_collection_templates_key;
DROP TABLE IF EXISTS user_collection_items;
DROP TABLE IF EXISTS user_collections;
DROP TABLE IF EXISTS collection_templates;
DROP TYPE IF EXISTS collection_item_type;
DROP TYPE IF EXISTS collection_ordering;
