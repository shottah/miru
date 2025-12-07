# Authentication

OAuth-only authentication using Google and Apple sign-in. No email/password.

## Architecture

```
┌─────────────┐     1. OAuth      ┌─────────────────┐
│  Mobile App │ ───────────────►  │ Google / Apple  │
│   (Expo)    │ ◄───────────────  │                 │
└─────────────┘   2. ID Token     └─────────────────┘
       │
       │ 3. POST /auth/{provider}
       │    { id_token: "..." }
       ▼
┌─────────────┐     4. Verify     ┌─────────────────┐
│  Go Server  │ ───────────────►  │ Provider JWKS   │
│             │                   │                 │
└─────────────┘                   └─────────────────┘
       │
       │ 5. Create/find user
       ▼
┌─────────────┐
│ PostgreSQL  │
└─────────────┘
       │
       │ 6. Return session JWT
       ▼
┌─────────────┐
│  Mobile App │  stores JWT in SecureStore
└─────────────┘
```

## API Endpoints

### POST /auth/google
Exchange Google ID token for session JWT.

**Request:**
```json
{
  "id_token": "eyJhbGciOiJSUzI1NiIs..."
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "email": "user@gmail.com",
    "display_name": "John Doe",
    "avatar_url": "https://...",
    "created_at": "2025-01-01T00:00:00Z"
  }
}
```

### POST /auth/apple
Exchange Apple ID token for session JWT.

**Request:**
```json
{
  "id_token": "eyJhbGciOiJSUzI1NiIs...",
  "user": {
    "name": { "firstName": "John", "lastName": "Doe" },
    "email": "user@privaterelay.appleid.com"
  }
}
```

Note: Apple only provides user info on first sign-in. The `user` field is optional.

**Response:** Same as Google.

### GET /auth/me
Get current authenticated user.

**Headers:**
```
Authorization: Bearer <session_jwt>
```

**Response:**
```json
{
  "id": "uuid",
  "email": "user@gmail.com",
  "display_name": "John Doe",
  "avatar_url": "https://...",
  "created_at": "2025-01-01T00:00:00Z"
}
```

## Database Schema

```sql
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    oauth_provider  VARCHAR(20) NOT NULL,  -- 'google' | 'apple'
    oauth_id        VARCHAR(255) NOT NULL, -- Provider's unique user ID
    email           VARCHAR(255),          -- May be null (Apple privacy)
    display_name    VARCHAR(255),
    avatar_url      TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_login_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (oauth_provider, oauth_id)
);
```

## JWT Strategy

- **Algorithm:** HS256
- **Expiration:** 7 days
- **Payload:**
  ```json
  {
    "user_id": "uuid",
    "iss": "miru",
    "exp": 1234567890,
    "iat": 1234567890
  }
  ```

No refresh tokens for MVP. User re-authenticates after 7 days.

## Mobile Implementation

1. User taps "Sign in with Google" or "Sign in with Apple"
2. `expo-auth-session` opens OAuth flow in browser/native
3. User authenticates with provider
4. App receives ID token via redirect
5. App sends ID token to Go server
6. Server verifies token, creates/finds user, returns session JWT
7. App stores JWT in `expo-secure-store`
8. App includes `Authorization: Bearer <jwt>` in all API requests

## Security

- ID tokens verified server-side against provider's public keys
- JWTs signed with secret (min 32 characters)
- Tokens stored in Keychain (iOS) / Keystore (Android) via SecureStore
- HTTPS required in production
- PKCE used for OAuth flows

## Environment Variables

### Server
```
DATABASE_URL=postgres://...
JWT_SECRET=<32+ character secret>
GOOGLE_CLIENT_ID=<google-client-id>
APPLE_CLIENT_ID=com.miru.app
```

### Mobile
```
EXPO_PUBLIC_API_URL=http://localhost:8080
EXPO_PUBLIC_GOOGLE_CLIENT_ID_IOS=<ios-client-id>
EXPO_PUBLIC_GOOGLE_CLIENT_ID_ANDROID=<android-client-id>
```
