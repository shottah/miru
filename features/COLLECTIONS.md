# Collections Feature

The collections feature allows users to create and display ranked or unranked lists of anime on their profiles. The MVP implementation focuses on "Top 5 Anime" as a system-defined collection.

## Overview

Collections are flexible lists that can be:
- **System-defined**: Predefined templates like "Top 5 Anime"
- **User-defined**: Custom collections with user-chosen names and sizes

## MVP: Top 5 Anime

The initial implementation focuses on the "Top 5 Anime" collection:

| Property | Value |
|----------|-------|
| Key | `top_5_anime` |
| Name | Top 5 Anime |
| Max Size | 5 |
| Ordering | Ranked (1-5) |
| Item Type | Anime |

## User Flow

### Setting Up Top 5

1. Navigate to Profile tab
2. See "Set Your Top 5 Anime" call-to-action card
3. Tap to open full-screen selection flow
4. Select 1-5 anime from your library (liked/watched anime only)
5. Drag to reorder (rank 1-5)
6. Save → Confetti celebration!

### Viewing Top 5

- **Own Profile**: Shows ranked list with Edit button
- **Other Users**: Shows their Top 5 if set (hidden if not set)

## Screen Locations

| Screen | Path | Purpose |
|--------|------|---------|
| Profile | `/profile` | Shows Top 5 preview or CTA |
| User Profile | `/user/[id]` | Shows other user's Top 5 |
| Collection Editor | `/collections/[key]` | Full-screen selection/ranking |

## Profile Screen Layout

### Without Top 5 Set

```
┌─────────────────────────────────────────┐
│ ⚙️  Profile                             │
├─────────────────────────────────────────┤
│  [Avatar]  @username                    │
│            email@example.com            │
│            Member since Dec 2025        │
│                                         │
│  ┌─────────────┐  ┌─────────────────┐   │
│  │ 12 Friends  │  │  + Add Friend   │   │
│  └─────────────┘  └─────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐    │
│  │ 🏆 Set Your Top 5 Anime         │    │
│  │                                 │    │
│  │ Show the world your all-time    │    │
│  │ favorite anime                  │    │
│  │                        [→]      │    │
│  └─────────────────────────────────┘    │
└─────────────────────────────────────────┘
```

### With Top 5 Set

```
┌─────────────────────────────────────────┐
│ ⚙️  Profile                             │
├─────────────────────────────────────────┤
│  [Avatar]  @username                    │
│            ...                          │
│                                         │
│  MY TOP 5 ANIME                 [Edit]  │
│  ┌─────────────────────────────────┐    │
│  │ 1  [Cover] Attack on Titan  9.2 │    │
│  │─────────────────────────────────│    │
│  │ 2  [Cover] Death Note       9.0 │    │
│  │─────────────────────────────────│    │
│  │ 3  [Cover] Fullmetal Alch.. 9.1 │    │
│  │─────────────────────────────────│    │
│  │ 4  [Cover] Steins;Gate      9.1 │    │
│  │─────────────────────────────────│    │
│  │ 5  [Cover] Hunter x Hunter  9.0 │    │
│  └─────────────────────────────────┘    │
└─────────────────────────────────────────┘
```

## Collection Editor Flow

### Step 1: Selection

```
┌─────────────────────────────────────────┐
│ ✕        Select Your Top 5              │
├─────────────────────────────────────────┤
│  Choose up to 5 anime from your library │
│                                         │
│  🔍 Search library...                   │
│                                         │
│  [Recent] [A-Z] [Rating]   ← Sort pills │
├─────────────────────────────────────────┤
│  [Cover] Attack on Titan        [✓]     │
│  9.2 • Liked • Watched                  │
│─────────────────────────────────────────│
│  [Cover] Death Note             [ ]     │
│  9.0 • Liked                            │
│─────────────────────────────────────────│
│  ... more anime from library ...        │
│                                         │
├─────────────────────────────────────────┤
│        [ Continue (2/5) → ]             │
└─────────────────────────────────────────┘
```

### Step 2: Ranking (Ranked Collections Only)

```
┌─────────────────────────────────────────┐
│ ←        Rank Your Top 5                │
├─────────────────────────────────────────┤
│  Drag to reorder. Your #1 is your       │
│  all-time favorite!                     │
├─────────────────────────────────────────┤
│  ≡  1  [Cover] Attack on Titan          │
│                                         │
│  ≡  2  [Cover] Death Note               │
│                                         │
│  ≡  3  [Cover] Fullmetal Alch...        │
│                                         │
├─────────────────────────────────────────┤
│          [ Save Top 5 ]                 │
└─────────────────────────────────────────┘
```

### Step 3: Celebration

- Confetti animation on successful save
- "Top 5 Saved!" message
- Auto-returns to profile after 3 seconds

## Data Model

### Collection Templates Table

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| key | VARCHAR(50) | Unique identifier (e.g., `top_5_anime`) |
| name | VARCHAR(100) | Display name |
| description | TEXT | Optional description |
| max_size | SMALLINT | Maximum items allowed (1-100) |
| ordering | ENUM | `ranked` or `unranked` |
| item_type | ENUM | `anime` (future: `character`, etc.) |
| is_active | BOOLEAN | Whether template is available |
| created_at | TIMESTAMP | When created |

### User Collections Table

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | Owner of the collection |
| template_id | UUID | Reference to template (nullable for custom) |
| custom_key | VARCHAR(50) | Custom collection key (if no template) |
| custom_name | VARCHAR(100) | Custom collection name |
| custom_max_size | SMALLINT | Custom max size override |
| custom_ordering | ENUM | Custom ordering override |
| item_type | ENUM | `anime` |
| created_at | TIMESTAMP | When created |
| updated_at | TIMESTAMP | When last modified |

### User Collection Items Table

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| collection_id | UUID | Parent collection |
| anime_id | INTEGER | AniList anime ID |
| rank | SMALLINT | Position (1-based, nullable for unranked) |
| added_at | TIMESTAMP | When added |

## API Endpoints

### Templates (Public)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/collections/templates` | List all active templates |
| GET | `/api/collections/templates/{key}` | Get template by key |

### User Collections (Protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/user/collections` | List current user's collections |
| GET | `/api/user/collections/{key}` | Get collection by template key |
| PUT | `/api/user/collections/{key}` | Set/update collection items |
| DELETE | `/api/user/collections/{key}` | Delete collection |
| POST | `/api/user/collections/custom` | Create custom collection |

### Other User Collections (Protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/{userId}/collections` | List user's collections |
| GET | `/api/users/{userId}/collections/{key}` | Get user's collection by key |

## Validation Rules

- Anime must be in user's library (liked OR watched OR watchlisted)
- Item count: 1 to max_size (minimum 1 required)
- No duplicate anime IDs in same collection
- Atomic replacement (entire collection updated at once)
- Ranked collections: rank derived from array order
- Custom collection keys must be unique per user

## Future Enhancements

### Additional Templates

| Key | Name | Size | Ordering |
|-----|------|------|----------|
| `top_5_characters` | Top 5 Characters | 5 | Ranked |
| `top_10_opening_songs` | Top 10 Opening Songs | 10 | Ranked |
| `favorite_studios` | Favorite Studios | 10 | Unranked |

### Custom Collections

Users will be able to create custom collections with:
- Custom name (e.g., "Best Isekai Anime")
- Custom size (1-100 items)
- Ranked or unranked ordering

### Visibility Controls

- Public (default) - visible to everyone
- Friends only - visible to accepted friends
- Private - only visible to owner

### Social Features

- Share collection via deep link
- Compare collections with friends
- "Collections in common" on friend profiles

### Discovery

- Browse popular collections
- Collection templates suggested by community
- "Users with similar Top 5" recommendations
