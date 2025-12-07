# Library Feature

The Library screen displays all anime that the user has interacted with (liked, watched, or added to watchlist) in a single unified view.

## Overview

- **Location**: `apps/mobile/app/(tabs)/library.tsx`
- **Backend Endpoint**: `GET /api/user/library`
- **Authentication**: Required

## Features

### Unified List
All anime interactions (liked, watched, watchlisted) appear in a single grid. Each anime appears only once, even if it matches multiple criteria.

### Sorting Options
Users can sort their library by:
- **Recently Added** (default) - Sorted by most recent interaction timestamp
- **A - Z** - Alphabetical by title (ascending)
- **Z - A** - Alphabetical by title (descending)
- **Rating** - By AniList average score (highest first)

Sort preference is persisted using MMKV storage via Zustand.

### Empty States
- **Not authenticated**: Prompts user to sign in
- **Empty library**: Encourages user to discover anime

## Architecture

### Backend

**Endpoint**: `GET /api/user/library`

**Response**:
```json
{
  "items": [
    {
      "anime": { /* AnimeMedia object from AniList */ },
      "interactions": {
        "anime_id": 123,
        "is_liked": true,
        "is_watched": false,
        "is_watchlisted": true,
        "liked_at": "2024-01-15T10:30:00Z",
        "watched_at": null,
        "watchlisted_at": "2024-01-10T08:00:00Z",
        "updated_at": "2024-01-15T10:30:00Z"
      }
    }
  ],
  "total": 1
}
```

**Implementation**:
1. Fetches all interactions where at least one flag is true from PostgreSQL
2. Concurrently fetches anime details from AniList API (with rate limiting)
3. Returns combined response

### Mobile

**Files**:
- `services/interactions.ts` - `getUserLibrary()` API call
- `stores/library-store.ts` - Zustand store for sort preference
- `hooks/use-library.ts` - Data fetching and sorting logic
- `app/(tabs)/library.tsx` - UI implementation

**Data Flow**:
1. `useLibrary` hook fetches data on mount (if authenticated)
2. Items stored in Zustand store (not persisted)
3. Sort option persisted in MMKV
4. `sortedItems` computed via `useMemo` when sort option changes

## Deduplication Strategy

Deduplication happens server-side. The database query filters for interactions where `is_liked = TRUE OR is_watched = TRUE OR is_watchlisted = TRUE`, ensuring each anime appears only once per user in the interactions table.

## Edge Cases

1. **AniList rate limits**: Concurrent requests limited to 10 with semaphore
2. **Failed anime fetches**: Individual failures logged, item excluded from response
3. **Large libraries**: No pagination currently (future enhancement)
4. **Network errors**: Error displayed with pull-to-refresh capability

## Related Files

| File | Purpose |
|------|---------|
| `apps/server/internal/interaction/repository.go` | `GetAllUserInteractions` query |
| `apps/server/internal/interaction/handler.go` | `HandleGetUserLibrary` handler |
| `apps/server/internal/interaction/model.go` | `LibraryInteraction` type |
| `packages/shared/src/index.ts` | `LibraryItem`, `LibraryResponse`, `LibrarySortOption` types |
