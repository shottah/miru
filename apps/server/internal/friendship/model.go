// Package friendship provides friendship domain types and operations.
package friendship

import (
	"time"

	"github.com/google/uuid"
	"github.com/shottah/miru/apps/server/internal/user"
)

// Status represents the state of a friendship request.
type Status string

const (
	StatusPending  Status = "pending"
	StatusAccepted Status = "accepted"
	StatusDeclined Status = "declined"
)

// Friendship represents a friend relationship between two users.
type Friendship struct {
	ID         uuid.UUID  `json:"id"`
	UserID     uuid.UUID  `json:"user_id"`
	FriendID   uuid.UUID  `json:"friend_id"`
	Status     Status     `json:"status"`
	CreatedAt  time.Time  `json:"created_at"`
	AcceptedAt *time.Time `json:"accepted_at,omitempty"`
}

// FriendshipWithUser includes the friend's user details.
type FriendshipWithUser struct {
	Friendship
	Friend user.PublicUser `json:"friend"`
}

// FriendRequest represents an incoming friend request with sender details.
type FriendRequest struct {
	Friendship
	Sender user.PublicUser `json:"sender"`
}

// FriendCount holds the count of friends for a user.
type FriendCount struct {
	Count           int `json:"count"`
	PendingRequests int `json:"pending_requests"`
}
