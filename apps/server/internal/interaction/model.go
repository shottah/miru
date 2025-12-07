package interaction

import (
	"time"

	"github.com/google/uuid"
)

// InteractionType represents the type of user-anime interaction
type InteractionType string

const (
	InteractionLike      InteractionType = "like"
	InteractionWatched   InteractionType = "watched"
	InteractionWatchlist InteractionType = "watchlist"
)

// Interaction represents a user's interaction with an anime
type Interaction struct {
	ID            uuid.UUID  `json:"id"`
	UserID        uuid.UUID  `json:"user_id"`
	AnimeID       int        `json:"anime_id"`
	IsLiked       bool       `json:"is_liked"`
	IsWatched     bool       `json:"is_watched"`
	IsWatchlisted bool       `json:"is_watchlisted"`
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
	LikedAt       *time.Time `json:"liked_at,omitempty"`
	WatchedAt     *time.Time `json:"watched_at,omitempty"`
	WatchlistedAt *time.Time `json:"watchlisted_at,omitempty"`
}

// InteractionStatus is the API response for an anime's interaction status
type InteractionStatus struct {
	AnimeID       int  `json:"anime_id"`
	IsLiked       bool `json:"is_liked"`
	IsWatched     bool `json:"is_watched"`
	IsWatchlisted bool `json:"is_watchlisted"`
}

// ToggleResponse represents the response after toggling an interaction
type ToggleResponse struct {
	AnimeID int    `json:"anime_id"`
	Type    string `json:"type"`
	Value   bool   `json:"value"`
}

// ToStatus converts an Interaction to InteractionStatus for API responses
func (i *Interaction) ToStatus() InteractionStatus {
	return InteractionStatus{
		AnimeID:       i.AnimeID,
		IsLiked:       i.IsLiked,
		IsWatched:     i.IsWatched,
		IsWatchlisted: i.IsWatchlisted,
	}
}

// LibraryInteraction represents a user's interaction with timestamps for library display
type LibraryInteraction struct {
	AnimeID       int        `json:"anime_id"`
	IsLiked       bool       `json:"is_liked"`
	IsWatched     bool       `json:"is_watched"`
	IsWatchlisted bool       `json:"is_watchlisted"`
	LikedAt       *time.Time `json:"liked_at,omitempty"`
	WatchedAt     *time.Time `json:"watched_at,omitempty"`
	WatchlistedAt *time.Time `json:"watchlisted_at,omitempty"`
	UpdatedAt     time.Time  `json:"updated_at"`
}
