package friendship

import (
	"context"
	"errors"
	"time"

	"entgo.io/ent/dialect/sql"
	"github.com/google/uuid"
	"github.com/shottah/miru/apps/server/ent"
	"github.com/shottah/miru/apps/server/ent/friendship"
	"github.com/shottah/miru/apps/server/ent/user"
	domainUser "github.com/shottah/miru/apps/server/internal/user"
)

var (
	// ErrFriendshipNotFound is returned when a friendship lookup fails.
	ErrFriendshipNotFound = errors.New("friendship not found")
	// ErrFriendshipExists is returned when a friendship already exists.
	ErrFriendshipExists = errors.New("friendship already exists")
	// ErrCannotFriendSelf is returned when trying to friend yourself.
	ErrCannotFriendSelf = errors.New("cannot send friend request to yourself")
)

// Repository provides data access operations for friendships.
type Repository struct {
	client *ent.Client
}

// NewRepository creates a new friendship repository.
func NewRepository(client *ent.Client) *Repository {
	return &Repository{client: client}
}

// GetFriends returns all accepted friends for a user.
func (r *Repository) GetFriends(ctx context.Context, userID uuid.UUID, limit, offset int) ([]FriendshipWithUser, error) {
	// Query friendships where user is either the requester or the receiver
	friendships, err := r.client.Friendship.Query().
		Where(
			friendship.StatusEQ(friendship.StatusAccepted),
			friendship.Or(
				friendship.UserID(userID),
				friendship.FriendID(userID),
			),
		).
		WithUser().
		WithFriend().
		Order(friendship.ByAcceptedAt(sql.OrderDesc())).
		Limit(limit).
		Offset(offset).
		All(ctx)
	if err != nil {
		return nil, err
	}

	result := make([]FriendshipWithUser, len(friendships))
	for i, f := range friendships {
		// Determine which user is the "friend" (the other party)
		var friendUser *ent.User
		if f.UserID == userID {
			friendUser = f.Edges.Friend
		} else {
			friendUser = f.Edges.User
		}

		result[i] = FriendshipWithUser{
			Friendship: entFriendshipToFriendship(f),
			Friend:     entUserToPublicUser(friendUser),
		}
	}

	return result, nil
}

// GetPendingRequests returns incoming friend requests for a user.
func (r *Repository) GetPendingRequests(ctx context.Context, userID uuid.UUID, limit, offset int) ([]FriendRequest, error) {
	friendships, err := r.client.Friendship.Query().
		Where(
			friendship.FriendID(userID),
			friendship.StatusEQ(friendship.StatusPending),
		).
		WithUser().
		Order(friendship.ByCreatedAt(sql.OrderDesc())).
		Limit(limit).
		Offset(offset).
		All(ctx)
	if err != nil {
		return nil, err
	}

	result := make([]FriendRequest, len(friendships))
	for i, f := range friendships {
		result[i] = FriendRequest{
			Friendship: entFriendshipToFriendship(f),
			Sender:     entUserToPublicUser(f.Edges.User),
		}
	}

	return result, nil
}

// GetSentRequests returns outgoing friend requests for a user.
func (r *Repository) GetSentRequests(ctx context.Context, userID uuid.UUID, limit, offset int) ([]FriendshipWithUser, error) {
	friendships, err := r.client.Friendship.Query().
		Where(
			friendship.UserID(userID),
			friendship.StatusEQ(friendship.StatusPending),
		).
		WithFriend().
		Order(friendship.ByCreatedAt(sql.OrderDesc())).
		Limit(limit).
		Offset(offset).
		All(ctx)
	if err != nil {
		return nil, err
	}

	result := make([]FriendshipWithUser, len(friendships))
	for i, f := range friendships {
		result[i] = FriendshipWithUser{
			Friendship: entFriendshipToFriendship(f),
			Friend:     entUserToPublicUser(f.Edges.Friend),
		}
	}

	return result, nil
}

// SendRequest creates a new friend request.
func (r *Repository) SendRequest(ctx context.Context, userID, friendID uuid.UUID) (*Friendship, error) {
	if userID == friendID {
		return nil, ErrCannotFriendSelf
	}

	// Check if friendship already exists (in either direction)
	existing, _ := r.GetFriendshipBetween(ctx, userID, friendID)
	if existing != nil {
		return nil, ErrFriendshipExists
	}

	f, err := r.client.Friendship.Create().
		SetUserID(userID).
		SetFriendID(friendID).
		SetStatus(friendship.StatusPending).
		Save(ctx)
	if err != nil {
		return nil, err
	}

	result := entFriendshipToFriendship(f)
	return &result, nil
}

// AcceptRequest accepts a pending friend request.
func (r *Repository) AcceptRequest(ctx context.Context, requestID, userID uuid.UUID) (*Friendship, error) {
	now := time.Now()

	// Update the friendship if it exists and the user is the recipient
	count, err := r.client.Friendship.Update().
		Where(
			friendship.ID(requestID),
			friendship.FriendID(userID),
			friendship.StatusEQ(friendship.StatusPending),
		).
		SetStatus(friendship.StatusAccepted).
		SetAcceptedAt(now).
		Save(ctx)
	if err != nil {
		return nil, err
	}
	if count == 0 {
		return nil, ErrFriendshipNotFound
	}

	// Fetch the updated friendship
	f, err := r.client.Friendship.Get(ctx, requestID)
	if err != nil {
		return nil, err
	}

	result := entFriendshipToFriendship(f)
	return &result, nil
}

// DeclineRequest declines a pending friend request.
func (r *Repository) DeclineRequest(ctx context.Context, requestID, userID uuid.UUID) error {
	count, err := r.client.Friendship.Update().
		Where(
			friendship.ID(requestID),
			friendship.FriendID(userID),
			friendship.StatusEQ(friendship.StatusPending),
		).
		SetStatus(friendship.StatusDeclined).
		Save(ctx)
	if err != nil {
		return err
	}
	if count == 0 {
		return ErrFriendshipNotFound
	}

	return nil
}

// RemoveFriend removes a friendship.
func (r *Repository) RemoveFriend(ctx context.Context, friendshipID, userID uuid.UUID) error {
	count, err := r.client.Friendship.Delete().
		Where(
			friendship.ID(friendshipID),
			friendship.StatusEQ(friendship.StatusAccepted),
			friendship.Or(
				friendship.UserID(userID),
				friendship.FriendID(userID),
			),
		).
		Exec(ctx)
	if err != nil {
		return err
	}
	if count == 0 {
		return ErrFriendshipNotFound
	}

	return nil
}

// GetFriendshipBetween returns the friendship between two users if it exists.
func (r *Repository) GetFriendshipBetween(ctx context.Context, userID, otherUserID uuid.UUID) (*Friendship, error) {
	f, err := r.client.Friendship.Query().
		Where(
			friendship.Or(
				friendship.And(
					friendship.UserID(userID),
					friendship.FriendID(otherUserID),
				),
				friendship.And(
					friendship.UserID(otherUserID),
					friendship.FriendID(userID),
				),
			),
		).
		Only(ctx)
	if err != nil {
		if ent.IsNotFound(err) {
			return nil, ErrFriendshipNotFound
		}
		return nil, err
	}

	result := entFriendshipToFriendship(f)
	return &result, nil
}

// GetFriendCount returns the number of friends and pending requests for a user.
func (r *Repository) GetFriendCount(ctx context.Context, userID uuid.UUID) (*FriendCount, error) {
	// Count accepted friendships
	friendCount, err := r.client.Friendship.Query().
		Where(
			friendship.StatusEQ(friendship.StatusAccepted),
			friendship.Or(
				friendship.UserID(userID),
				friendship.FriendID(userID),
			),
		).
		Count(ctx)
	if err != nil {
		return nil, err
	}

	// Count pending requests received
	pendingCount, err := r.client.Friendship.Query().
		Where(
			friendship.FriendID(userID),
			friendship.StatusEQ(friendship.StatusPending),
		).
		Count(ctx)
	if err != nil {
		return nil, err
	}

	return &FriendCount{
		Count:           friendCount,
		PendingRequests: pendingCount,
	}, nil
}

// GetFriendshipStatus returns the friendship status between current user and another user.
func (r *Repository) GetFriendshipStatus(ctx context.Context, userID, otherUserID uuid.UUID) (*Friendship, error) {
	return r.GetFriendshipBetween(ctx, userID, otherUserID)
}

// entFriendshipToFriendship converts an ent.Friendship to a domain Friendship.
func entFriendshipToFriendship(f *ent.Friendship) Friendship {
	return Friendship{
		ID:         f.ID,
		UserID:     f.UserID,
		FriendID:   f.FriendID,
		Status:     Status(f.Status),
		CreatedAt:  f.CreatedAt,
		AcceptedAt: f.AcceptedAt,
	}
}

// entUserToPublicUser converts an ent.User to a domain PublicUser.
func entUserToPublicUser(u *ent.User) domainUser.PublicUser {
	return domainUser.PublicUser{
		ID:          u.ID,
		Username:    u.Username,
		Email:       u.Email,
		DisplayName: u.DisplayName,
		AvatarURL:   u.AvatarURL,
		CreatedAt:   u.CreatedAt,
	}
}

// unused but kept for consistency with user package
var _ = user.Table
