# Friendship Feature

The friendship feature allows users to connect with each other using a mutual friends model. Both users must accept a friend request before becoming friends.

## Discovery Methods

Users can find and add friends through three methods:

| Method | Description |
|--------|-------------|
| **Username Search** | Search for users by username in the Discover tab |
| **QR Code** | Scan another user's QR code or share your own |
| **Share Link** | Share a deep link to your profile via messages/social |

## User Flow

### Adding a Friend

1. **Via Search**: Navigate to Discover → Users tab → Search username → Tap "Add Friend"
2. **Via QR Code**: Profile → Add Friend → Scan QR Code (or show your code to be scanned)
3. **Via Link**: Receive shared link → Opens user profile → Tap "Add Friend"

### Friend Request States

```
Stranger → [Send Request] → Pending → [Accept] → Friends
                              ↓
                          [Decline] → Can retry later
```

### Receiving Requests

- Badge indicator on Profile tab
- Friend Requests section in Friends list
- Accept or Decline actions

## Screen Locations

| Screen | Path | Purpose |
|--------|------|---------|
| Profile | `/profile` | Shows friend count, "Add Friend" button |
| Friends List | `/friends` | View all friends and pending requests |
| Add Friend Modal | `/friends/add` | QR code display/scan, share link |
| Discover | `/discover` | Search users (Users tab) |
| User Profile | `/user/[id]` | View another user's public profile |

## Profile Screen Layout

```
┌─────────────────────────────────────────┐
│ ⚙️  Profile                             │
├─────────────────────────────────────────┤
│  [Avatar]  email@example.com            │
│            Member since Dec 2025        │
│                                         │
│  ┌─────────────┐  ┌─────────────────┐   │
│  │ 12 Friends  │  │  + Add Friend   │   │
│  └─────────────┘  └─────────────────┘   │
└─────────────────────────────────────────┘
```

- **Tapping friend count** → Opens Friends list
- **Tapping "Add Friend"** → Opens Add Friend modal

## Discover Screen (Unified Search)

The Discover screen supports searching both anime and users:

```
┌─────────────────────────────────────────┐
│  🔍 Search...                           │
├─────────────────────────────────────────┤
│  [Anime]  [Users]    ← Tab toggle       │
├─────────────────────────────────────────┤
│  User search results with Add button    │
└─────────────────────────────────────────┘
```

- Tab toggle switches between Anime and Users search
- Same search query applies to selected tab
- Anime tab is the default

## Data Model

### Friendships Table

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | User who sent request |
| friend_id | UUID | User who received request |
| status | ENUM | `pending`, `accepted`, `declined` |
| created_at | TIMESTAMP | When request was sent |
| accepted_at | TIMESTAMP | When accepted (nullable) |

### User Model Additions

- `username` - Unique identifier for search/QR (changeable)

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/user/friends` | List accepted friends |
| GET | `/api/user/friends/requests` | List pending incoming requests |
| GET | `/api/user/friends/sent` | List pending outgoing requests |
| POST | `/api/user/friends/request/{userId}` | Send friend request |
| POST | `/api/user/friends/accept/{requestId}` | Accept request |
| POST | `/api/user/friends/decline/{requestId}` | Decline request |
| DELETE | `/api/user/friends/{friendshipId}` | Remove friend |
| GET | `/api/users/search?q={query}` | Search users by username |
| GET | `/api/users/{userId}/profile` | Get public profile |

## Public User Profiles

When a user taps on another user (from search results, friend list, or deep link), they navigate to that user's public profile at `/user/[id]`.

### Currently Displayed
- Avatar (initial letter)
- Username
- Display name
- Member since date
- Friendship action button (Add Friend / Pending / Accept-Decline / Remove Friend)
- Friends badge (if already friends)

### Privacy Note
All user profiles are currently public by default. Privacy controls for what information is shared publicly vs. friends-only will be planned in a future iteration.

## QR Code & Deep Links

### QR Code Format
- Encodes: `miru://user/{userId}`
- Generated per-user, displayed in Add Friend modal

### Deep Link Format
- Pattern: `miru://user/{userId}`
- Opens: User's public profile with "Add Friend" option

## Future Enhancements

### Privacy & Visibility (Planned)
- Profile privacy settings (public/friends-only/private)
- Control which profile fields are visible to non-friends
- Hide activity from specific users

### Social Features
- Push notifications for friend requests
- Block user functionality
- Friend activity feed (see what friends are watching)
- Mutual friends display on profiles

### Discovery
- Friend suggestions based on shared anime interests
- "People you may know" recommendations
