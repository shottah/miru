package user

import (
	"context"
	"errors"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/shottah/miru/apps/server/ent"
	"github.com/shottah/miru/apps/server/ent/user"
)

// ErrUserNotFound is returned when a user lookup fails to find a matching user.
var ErrUserNotFound = errors.New("user not found")

// ErrUsernameExists is returned when attempting to set a username that already exists.
var ErrUsernameExists = errors.New("username already exists")

// Repository provides data access operations for users.
type Repository struct {
	client *ent.Client
}

// NewRepository creates a new user repository.
func NewRepository(client *ent.Client) *Repository {
	return &Repository{client: client}
}

// FindByID retrieves a user by their unique ID.
func (r *Repository) FindByID(ctx context.Context, id uuid.UUID) (*User, error) {
	u, err := r.client.User.Get(ctx, id)
	if err != nil {
		if ent.IsNotFound(err) {
			return nil, ErrUserNotFound
		}
		return nil, err
	}
	return entUserToUser(u), nil
}

// FindByOAuth retrieves a user by their OAuth provider and provider-specific ID.
func (r *Repository) FindByOAuth(ctx context.Context, provider OAuthProvider, oauthID string) (*User, error) {
	u, err := r.client.User.Query().
		Where(
			user.OauthProvider(string(provider)),
			user.OauthID(oauthID),
		).
		Only(ctx)
	if err != nil {
		if ent.IsNotFound(err) {
			return nil, ErrUserNotFound
		}
		return nil, err
	}
	return entUserToUser(u), nil
}

// FindByUsername retrieves a user by their username (case-insensitive).
func (r *Repository) FindByUsername(ctx context.Context, username string) (*User, error) {
	u, err := r.client.User.Query().
		Where(user.UsernameEqualFold(username)).
		Only(ctx)
	if err != nil {
		if ent.IsNotFound(err) {
			return nil, ErrUserNotFound
		}
		return nil, err
	}
	return entUserToUser(u), nil
}

// SearchByUsername searches for users whose username contains the query string.
func (r *Repository) SearchByUsername(ctx context.Context, query string, limit, offset int) ([]User, error) {
	users, err := r.client.User.Query().
		Where(
			user.UsernameNotNil(),
			user.UsernameContainsFold(query),
		).
		Order(user.ByUsername()).
		Limit(limit).
		Offset(offset).
		All(ctx)
	if err != nil {
		return nil, err
	}

	result := make([]User, len(users))
	for i, u := range users {
		result[i] = *entUserToUser(u)
	}
	return result, nil
}

// FindOrCreate finds an existing user by OAuth credentials or creates a new one.
// If the user exists, their profile is updated with the latest OAuth data.
// Returns the user and whether they were newly created.
func (r *Repository) FindOrCreate(ctx context.Context, oauthUser OAuthUser) (*User, bool, error) {
	// First, try to find existing user
	existingUser, err := r.FindByOAuth(ctx, oauthUser.Provider, oauthUser.ProviderID)
	if err == nil {
		// User exists - update their profile and last login
		updatedUser, err := r.updateProfile(ctx, existingUser.ID, oauthUser)
		if err != nil {
			return nil, false, err
		}
		return updatedUser, false, nil
	}
	if !errors.Is(err, ErrUserNotFound) {
		return nil, false, err
	}

	// User doesn't exist - create new user
	newUser, err := r.create(ctx, oauthUser)
	if err != nil {
		return nil, false, err
	}
	return newUser, true, nil
}

// create inserts a new user into the database.
func (r *Repository) create(ctx context.Context, oauthUser OAuthUser) (*User, error) {
	builder := r.client.User.Create().
		SetOauthProvider(string(oauthUser.Provider)).
		SetOauthID(oauthUser.ProviderID)

	if oauthUser.Email != nil {
		builder.SetEmail(*oauthUser.Email)
	}
	if oauthUser.DisplayName != nil {
		builder.SetDisplayName(*oauthUser.DisplayName)
	}
	if oauthUser.AvatarURL != nil {
		builder.SetAvatarURL(*oauthUser.AvatarURL)
	}

	u, err := builder.Save(ctx)
	if err != nil {
		return nil, err
	}
	return entUserToUser(u), nil
}

// updateProfile updates a user's profile with new OAuth data and updates last login.
func (r *Repository) updateProfile(ctx context.Context, userID uuid.UUID, oauthUser OAuthUser) (*User, error) {
	builder := r.client.User.UpdateOneID(userID).
		SetLastLoginAt(time.Now())

	if oauthUser.Email != nil {
		builder.SetEmail(*oauthUser.Email)
	}
	if oauthUser.DisplayName != nil {
		builder.SetDisplayName(*oauthUser.DisplayName)
	}
	if oauthUser.AvatarURL != nil {
		builder.SetAvatarURL(*oauthUser.AvatarURL)
	}

	u, err := builder.Save(ctx)
	if err != nil {
		return nil, err
	}
	return entUserToUser(u), nil
}

// UpdateUsername updates a user's username.
func (r *Repository) UpdateUsername(ctx context.Context, userID uuid.UUID, username string) (*User, error) {
	// Check if username is already taken by another user
	existing, err := r.FindByUsername(ctx, username)
	if err == nil && existing.ID != userID {
		return nil, ErrUsernameExists
	}
	if err != nil && !errors.Is(err, ErrUserNotFound) {
		return nil, err
	}

	u, err := r.client.User.UpdateOneID(userID).
		SetUsername(username).
		Save(ctx)
	if err != nil {
		return nil, err
	}
	return entUserToUser(u), nil
}

// UpdateLastLogin updates the last login timestamp for a user.
func (r *Repository) UpdateLastLogin(ctx context.Context, userID uuid.UUID) error {
	return r.client.User.UpdateOneID(userID).
		SetLastLoginAt(time.Now()).
		Exec(ctx)
}

// entUserToUser converts an ent.User to a domain User.
func entUserToUser(u *ent.User) *User {
	return &User{
		ID:            u.ID,
		OAuthProvider: OAuthProvider(u.OauthProvider),
		OAuthID:       u.OauthID,
		Username:      u.Username,
		Email:         u.Email,
		DisplayName:   u.DisplayName,
		AvatarURL:     u.AvatarURL,
		CreatedAt:     u.CreatedAt,
		UpdatedAt:     u.UpdatedAt,
		LastLoginAt:   u.LastLoginAt,
	}
}

// entUserToPublicUser converts an ent.User to a domain PublicUser.
func entUserToPublicUser(u *ent.User) PublicUser {
	return PublicUser{
		ID:          u.ID,
		Username:    u.Username,
		Email:       u.Email,
		DisplayName: u.DisplayName,
		AvatarURL:   u.AvatarURL,
		CreatedAt:   u.CreatedAt,
	}
}

// unused but kept for potential future use
var _ = strings.ToLower
