# Miru MVP Features

Anime tracking platform inspired by Letterboxd. Mobile-first, social-focused.

## Architecture

```
Mobile App (React Native/Expo)  →  Go Server  →  AniList GraphQL API
Web App (Next.js)               →      ↓
                                   PostgreSQL
                                (users, logs, ratings)
```

- Go server proxies AniList API (caching, rate limits, key protection)
- Shared logic in `packages/shared/`

---

## Phase 1: MVP

### 1. Authentication
- **Priority:** P0
- **Platforms:** All
- Email/password registration
- OAuth providers (Google, Apple) - critical for mobile conversion
- JWT-based session management

### 2. Anime Data (AniList Proxy)
- **Priority:** P0
- **Platforms:** Server
- Pass-through to AniList GraphQL API
- Response caching (reduce API calls)
- Rate limit management
- Endpoints needed:
  - Search anime by title
  - Get anime details (synopsis, poster, genres, episode count, etc.)
  - Get seasonal anime
  - Get trending/popular

### 3. Anime Search
- **Priority:** P0
- **Platforms:** All
- Search by title with autocomplete
- Display results: poster, title, year, episode count
- Filter by status (optional for MVP)

### 4. Anime Detail Pages
- **Priority:** P0
- **Platforms:** Web, Mobile
- Display:
  - Poster/banner image
  - Title (romaji, english, native)
  - Synopsis
  - Genres/tags
  - Episode count
  - Average rating (community)
  - Your rating/status (if logged)
  - Episode checklist (if tracking)

### 5. Episode Tracking (Checklist)
- **Priority:** P0
- **Platforms:** All
- Mark individual episodes as watched (not just a counter)
- Supports:
  - Non-linear watching (watch ep 5 before ep 3)
  - Rewatches (track which episodes rewatched)
  - Watch date per episode (optional)
- Episode list view with checkboxes
- Quick "mark all up to X" action

### 6. Series Status
- **Priority:** P0
- **Platforms:** All
- Status options:
  - **Watching** - Currently watching
  - **Completed** - Finished all episodes
  - **Plan to Watch** - On watchlist
  - **On Hold** - Paused
  - **Dropped** - Abandoned
- Auto-update status when all episodes marked watched

### 7. Star Ratings
- **Priority:** P0
- **Platforms:** All
- 1-5 stars with half-star increments (0.5 - 5.0)
- Series-level only (not per-episode)
- Simple tap/click interface
- Optional (can log without rating)

### 8. User Profiles
- **Priority:** P0
- **Platforms:** Web, Mobile
- Display:
  - Username
  - Avatar
  - Bio
  - **Top 4 favorites** (poster grid - key Letterboxd feature)
  - Stats: anime watched, episodes watched, hours logged
- Edit profile functionality

### 9. Watchlist View
- **Priority:** P0
- **Platforms:** Web, Mobile
- Grid/list of "Plan to Watch" anime
- Quick actions: start watching, remove
- Sort by: date added, title, popularity

---

## Phase 2: Social Foundation

### 10. Follow System
- **Priority:** P1
- Asymmetric following (Twitter-style)
- Follow/unfollow users
- Followers/following counts on profile
- Following list view

### 11. Activity Feed
- **Priority:** P1
- Feed of activity from followed users
- Activity types:
  - Started watching [anime]
  - Completed [anime]
  - Rated [anime] X stars
  - Reviewed [anime]
- Chronological, paginated

### 12. Reviews
- **Priority:** P1
- Text reviews attached to anime
- No minimum character count
- Spoiler tag support
- Like/helpful count
- Display on anime detail page

### 13. Diary View
- **Priority:** P1
- Chronological log of watching activity
- Calendar or timeline visualization
- Filter by year/month
- "My year in anime" view

---

## Phase 3: Discovery & Engagement

### 14. User Lists
- **Priority:** P2
- User-created collections
- Public/private toggle
- Title + description
- Ordered or unordered
- Examples: "Best Sports Anime", "Comfort Watches"

### 15. Trending/Popular
- **Priority:** P2
- "Popular this week"
- "Highest rated"
- "Most watched"
- Based on community activity

### 16. Seasonal Browse
- **Priority:** P2
- Browse by anime season (Winter 2025, Spring 2025, etc.)
- Grid view with posters
- Filter by status, genre

### 17. Comments
- **Priority:** P2
- Reply to reviews
- Threaded comments
- Notifications for replies

### 18. Notifications
- **Priority:** P2
- In-app notifications
- Push notifications (mobile)
- Types: new follower, review liked, comment reply

---

## Phase 4: Future

| Feature | Description |
|---------|-------------|
| Stats Dashboard | Genre breakdowns, time watched, viewing patterns |
| Recommendations | "Based on your ratings..." |
| Import from MAL/AniList | Migrate existing lists |
| Where to Watch | Links to streaming services |
| Friends' Ratings | "Your friends rated this..." on anime pages |
| Year in Review | Annual wrapped-style summary |
| Data Export | Backup/export user data |

---

## Key Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Episode tracking | Checklist (not counter) | Track exact episodes, support non-linear watching |
| Platform priority | Mobile-first, equal investment | MAL mobile is bad, opportunity here |
| Data source | AniList API via Go proxy | Free, comprehensive, cacheable |
| Rating scale | 5-star (half increments) | Simple, Letterboxd-style |
| Following model | Asymmetric | Lower friction than friend requests |

---

## MVP Success Criteria

A user can:
1. Sign up / sign in
2. Search for an anime
3. View anime details
4. Add to watchlist OR start watching
5. Mark individual episodes as watched
6. Rate the series
7. See their profile with stats and Top 4
8. Browse their watchlist

---

## Differentiators vs MAL/AniList

1. **Letterboxd aesthetic** - Clean, poster-forward design
2. **Social-first** - Activity feed over completionist tables
3. **Simple ratings** - 5-star scale, not 1-100
4. **Mobile-first** - Native, polished mobile experience
5. **Episode checklist** - Granular tracking without complexity
6. **Top 4 favorites** - Profile identity/self-expression
