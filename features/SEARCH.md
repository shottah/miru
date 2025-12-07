# Anime Search & Discovery

## Overview

The search and discovery feature enables users to find anime using AniList's GraphQL API. Users can search by title and apply filters (genre, year, status, season), then preview anime details in a bottom sheet that expands to full screen.

## Architecture

```
Mobile App (Expo)              Go Server                 AniList API
┌─────────────────┐           ┌─────────────┐           ┌──────────────┐
│ Discover Screen │ ───────►  │ /api/anime/ │ ───────►  │ GraphQL API  │
│ Search + Filter │           │   search    │           │              │
│ Results Grid    │           │   {id}      │           │              │
│ Detail Sheet    │ ◄───────  │   filters   │ ◄───────  │              │
└─────────────────┘           └─────────────┘           └──────────────┘
```

## Data Source

**AniList GraphQL API**
- Endpoint: `https://graphql.anilist.co`
- Rate limit: 90 requests/minute
- No authentication required for public data
- Documentation: https://anilist.gitbook.io/anilist-apiv2-docs

## API Endpoints

### Search Anime

```
GET /api/anime/search
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| q | string | Search query (title) |
| genre | string | Filter by genre |
| year | number | Filter by year |
| season | string | Filter by season (WINTER, SPRING, SUMMER, FALL) |
| status | string | Filter by status (FINISHED, RELEASING, NOT_YET_RELEASED, CANCELLED, HIATUS) |
| page | number | Page number (default: 1) |
| perPage | number | Results per page (default: 20, max: 50) |

**Response:**
```json
{
  "media": [
    {
      "id": 1,
      "title": {
        "romaji": "Cowboy Bebop",
        "english": "Cowboy Bebop",
        "native": "カウボーイビバップ"
      },
      "description": "...",
      "format": "TV",
      "status": "FINISHED",
      "episodes": 26,
      "season": "SPRING",
      "seasonYear": 1998,
      "averageScore": 86,
      "genres": ["Action", "Adventure", "Drama", "Sci-Fi"],
      "coverImage": {
        "extraLarge": "https://...",
        "large": "https://...",
        "medium": "https://...",
        "color": "#e4a15d"
      },
      "bannerImage": "https://..."
    }
  ],
  "pageInfo": {
    "total": 100,
    "currentPage": 1,
    "lastPage": 5,
    "hasNextPage": true
  }
}
```

### Get Anime by ID

```
GET /api/anime/{id}
```

**Response:** Single anime object with full details.

### Get Filter Options

```
GET /api/anime/filters
```

**Response:**
```json
{
  "genres": ["Action", "Adventure", "Comedy", ...],
  "years": [2025, 2024, 2023, ...],
  "seasons": ["WINTER", "SPRING", "SUMMER", "FALL"],
  "statuses": ["FINISHED", "RELEASING", "NOT_YET_RELEASED", "CANCELLED", "HIATUS"]
}
```

## Mobile Implementation

### Search Flow

1. User navigates to Discover tab
2. Search bar with 300ms debounce captures input
3. Filter chips allow additional filtering
4. Results display in a scrollable grid
5. Tapping an item opens bottom sheet preview
6. Dragging up expands to full details

### Bottom Sheet Behavior

Uses Expo Router's `formSheet` presentation with detents:

| Detent | Height | Content |
|--------|--------|---------|
| 0.4 | 40% | Preview: cover image, title, score |
| 0.85 | 85% | Expanded: description, genres, details |
| 1.0 | 100% | Full screen: complete information |

### Components

- `SearchBar` - Text input with debounce and clear button
- `FilterBar` - Horizontal scroll of filter chips
- `AnimeCard` - Grid item with cover image and title
- `AnimeGrid` - FlatList with 2-column grid, infinite scroll
- `AnimeDetail` - formSheet modal with expandable content

## File Structure

### Server
```
apps/server/internal/anilist/
├── types.go      # Go structs for AniList data
├── queries.go    # GraphQL query templates
├── client.go     # HTTP client for AniList API
└── handler.go    # HTTP handlers
```

### Mobile
```
apps/mobile/
├── app/
│   ├── (tabs)/discover.tsx       # Search UI
│   └── anime/[id].tsx            # Detail sheet
├── components/anime/
│   ├── search-bar.tsx
│   ├── filter-bar.tsx
│   ├── anime-card.tsx
│   └── anime-grid.tsx
├── hooks/
│   └── use-anime-search.ts
└── services/
    └── anime.ts
```

## Design Considerations

- **No Server Caching**: Direct pass-through to AniList for fresh data
- **Debounced Search**: 300ms delay prevents excessive API calls
- **Liquid Glass**: Detail sheet uses transparent background for iOS 26+ glass effect
- **Optimized Images**: Uses `expo-image` for caching and progressive loading
- **Pagination**: Infinite scroll with "load more" threshold

## Rate Limiting

AniList allows 90 requests per minute. The server should:
1. Rely on debounced client requests
2. Return 429 status if rate limited by AniList
3. Include retry-after header when applicable
