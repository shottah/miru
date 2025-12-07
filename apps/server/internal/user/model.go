// Package user provides user domain types and operations.
package user

import (
	"time"

	"github.com/google/uuid"
)

// OAuthProvider represents the supported OAuth providers.
type OAuthProvider string

const (
	ProviderGoogle OAuthProvider = "google"
	ProviderApple  OAuthProvider = "apple"
)

// User represents a user in the system.
type User struct {
	ID            uuid.UUID     `json:"id"`
	OAuthProvider OAuthProvider `json:"oauth_provider"`
	OAuthID       string        `json:"oauth_id"`
	Username      *string       `json:"username,omitempty"`
	Email         *string       `json:"email,omitempty"`
	DisplayName   *string       `json:"display_name,omitempty"`
	AvatarURL     *string       `json:"avatar_url,omitempty"`
	CreatedAt     time.Time     `json:"created_at"`
	UpdatedAt     time.Time     `json:"updated_at"`
	LastLoginAt   time.Time     `json:"last_login_at"`
}

// OAuthUser represents the data extracted from an OAuth ID token.
// This is used when creating or updating a user from OAuth credentials.
type OAuthUser struct {
	Provider    OAuthProvider
	ProviderID  string
	Email       *string
	DisplayName *string
	AvatarURL   *string
}

// PublicUser represents the user data safe to expose in API responses.
type PublicUser struct {
	ID          uuid.UUID `json:"id"`
	Username    *string   `json:"username,omitempty"`
	Email       *string   `json:"email,omitempty"`
	DisplayName *string   `json:"display_name,omitempty"`
	AvatarURL   *string   `json:"avatar_url,omitempty"`
	CreatedAt   time.Time `json:"created_at"`
}

// ToPublic converts a User to a PublicUser for API responses.
func (u *User) ToPublic() PublicUser {
	return PublicUser{
		ID:          u.ID,
		Username:    u.Username,
		Email:       u.Email,
		DisplayName: u.DisplayName,
		AvatarURL:   u.AvatarURL,
		CreatedAt:   u.CreatedAt,
	}
}

// UserSearchResult represents a user in search results with friendship info.
type UserSearchResult struct {
	User             PublicUser `json:"user"`
	IsFriend         bool       `json:"is_friend"`
	FriendshipStatus string     `json:"friendship_status"` // none, pending_sent, pending_received, friends
}
