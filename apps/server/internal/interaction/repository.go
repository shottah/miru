package interaction

import (
	"context"
	"errors"
	"time"

	"entgo.io/ent/dialect/sql"
	"github.com/google/uuid"
	"github.com/shottah/miru/apps/server/ent"
	"github.com/shottah/miru/apps/server/ent/animeinteraction"
)

// ErrInteractionNotFound is returned when an interaction is not found
var ErrInteractionNotFound = errors.New("interaction not found")

// Repository provides data access for anime interactions
type Repository struct {
	client *ent.Client
}

// NewRepository creates a new interaction repository
func NewRepository(client *ent.Client) *Repository {
	return &Repository{client: client}
}

// GetStatus retrieves the interaction status for a user-anime pair
func (r *Repository) GetStatus(ctx context.Context, userID uuid.UUID, animeID int) (*InteractionStatus, error) {
	interaction, err := r.client.AnimeInteraction.Query().
		Where(
			animeinteraction.UserID(userID),
			animeinteraction.AnimeID(animeID),
		).
		Only(ctx)
	if err != nil {
		if ent.IsNotFound(err) {
			// No interaction exists - return default (all false)
			return &InteractionStatus{AnimeID: animeID}, nil
		}
		return nil, err
	}

	return &InteractionStatus{
		AnimeID:       interaction.AnimeID,
		IsLiked:       interaction.IsLiked,
		IsWatched:     interaction.IsWatched,
		IsWatchlisted: interaction.IsWatchlisted,
	}, nil
}

// ToggleLike toggles the like status for an anime
func (r *Repository) ToggleLike(ctx context.Context, userID uuid.UUID, animeID int) (bool, error) {
	return r.toggleInteraction(ctx, userID, animeID, toggleLike)
}

// ToggleWatched toggles the watched status for an anime
func (r *Repository) ToggleWatched(ctx context.Context, userID uuid.UUID, animeID int) (bool, error) {
	return r.toggleInteraction(ctx, userID, animeID, toggleWatched)
}

// ToggleWatchlist toggles the watchlist status for an anime
func (r *Repository) ToggleWatchlist(ctx context.Context, userID uuid.UUID, animeID int) (bool, error) {
	return r.toggleInteraction(ctx, userID, animeID, toggleWatchlist)
}

type toggleType int

const (
	toggleLike toggleType = iota
	toggleWatched
	toggleWatchlist
)

// toggleInteraction is the internal method to toggle any interaction type
func (r *Repository) toggleInteraction(ctx context.Context, userID uuid.UUID, animeID int, toggle toggleType) (bool, error) {
	// Try to get existing interaction
	existing, err := r.client.AnimeInteraction.Query().
		Where(
			animeinteraction.UserID(userID),
			animeinteraction.AnimeID(animeID),
		).
		Only(ctx)

	now := time.Now()

	if ent.IsNotFound(err) {
		// Create new interaction with the flag set to true
		builder := r.client.AnimeInteraction.Create().
			SetUserID(userID).
			SetAnimeID(animeID)

		switch toggle {
		case toggleLike:
			builder.SetIsLiked(true).SetLikedAt(now)
		case toggleWatched:
			builder.SetIsWatched(true).SetWatchedAt(now)
		case toggleWatchlist:
			builder.SetIsWatchlisted(true).SetWatchlistedAt(now)
		}

		_, err := builder.Save(ctx)
		if err != nil {
			return false, err
		}
		return true, nil
	}
	if err != nil {
		return false, err
	}

	// Update existing interaction by toggling the flag
	var newValue bool
	builder := existing.Update()

	switch toggle {
	case toggleLike:
		newValue = !existing.IsLiked
		builder.SetIsLiked(newValue)
		if newValue {
			builder.SetLikedAt(now)
		} else {
			builder.ClearLikedAt()
		}
	case toggleWatched:
		newValue = !existing.IsWatched
		builder.SetIsWatched(newValue)
		if newValue {
			builder.SetWatchedAt(now)
		} else {
			builder.ClearWatchedAt()
		}
	case toggleWatchlist:
		newValue = !existing.IsWatchlisted
		builder.SetIsWatchlisted(newValue)
		if newValue {
			builder.SetWatchlistedAt(now)
		} else {
			builder.ClearWatchlistedAt()
		}
	}

	_, err = builder.Save(ctx)
	if err != nil {
		return false, err
	}

	return newValue, nil
}

// GetUserLikedAnime returns all anime IDs liked by a user
func (r *Repository) GetUserLikedAnime(ctx context.Context, userID uuid.UUID, limit, offset int) ([]int, error) {
	interactions, err := r.client.AnimeInteraction.Query().
		Where(
			animeinteraction.UserID(userID),
			animeinteraction.IsLiked(true),
		).
		Order(animeinteraction.ByLikedAt(sql.OrderDesc(), sql.OrderNullsLast())).
		Limit(limit).
		Offset(offset).
		All(ctx)
	if err != nil {
		return nil, err
	}

	animeIDs := make([]int, len(interactions))
	for i, interaction := range interactions {
		animeIDs[i] = interaction.AnimeID
	}
	return animeIDs, nil
}

// GetUserWatchedAnime returns all anime IDs watched by a user
func (r *Repository) GetUserWatchedAnime(ctx context.Context, userID uuid.UUID, limit, offset int) ([]int, error) {
	interactions, err := r.client.AnimeInteraction.Query().
		Where(
			animeinteraction.UserID(userID),
			animeinteraction.IsWatched(true),
		).
		Order(animeinteraction.ByWatchedAt(sql.OrderDesc(), sql.OrderNullsLast())).
		Limit(limit).
		Offset(offset).
		All(ctx)
	if err != nil {
		return nil, err
	}

	animeIDs := make([]int, len(interactions))
	for i, interaction := range interactions {
		animeIDs[i] = interaction.AnimeID
	}
	return animeIDs, nil
}

// GetUserWatchlist returns all anime IDs in a user's watchlist
func (r *Repository) GetUserWatchlist(ctx context.Context, userID uuid.UUID, limit, offset int) ([]int, error) {
	interactions, err := r.client.AnimeInteraction.Query().
		Where(
			animeinteraction.UserID(userID),
			animeinteraction.IsWatchlisted(true),
		).
		Order(animeinteraction.ByWatchlistedAt(sql.OrderDesc(), sql.OrderNullsLast())).
		Limit(limit).
		Offset(offset).
		All(ctx)
	if err != nil {
		return nil, err
	}

	animeIDs := make([]int, len(interactions))
	for i, interaction := range interactions {
		animeIDs[i] = interaction.AnimeID
	}
	return animeIDs, nil
}

// GetAllUserInteractions returns all interactions for a user (where at least one flag is true)
func (r *Repository) GetAllUserInteractions(ctx context.Context, userID uuid.UUID) ([]LibraryInteraction, error) {
	interactions, err := r.client.AnimeInteraction.Query().
		Where(
			animeinteraction.UserID(userID),
			animeinteraction.Or(
				animeinteraction.IsLiked(true),
				animeinteraction.IsWatched(true),
				animeinteraction.IsWatchlisted(true),
			),
		).
		Order(animeinteraction.ByUpdatedAt(sql.OrderDesc())).
		All(ctx)
	if err != nil {
		return nil, err
	}

	result := make([]LibraryInteraction, len(interactions))
	for i, interaction := range interactions {
		result[i] = entInteractionToLibraryInteraction(interaction)
	}
	return result, nil
}

// entInteractionToLibraryInteraction converts an ent.AnimeInteraction to a domain LibraryInteraction.
func entInteractionToLibraryInteraction(i *ent.AnimeInteraction) LibraryInteraction {
	return LibraryInteraction{
		AnimeID:       i.AnimeID,
		IsLiked:       i.IsLiked,
		IsWatched:     i.IsWatched,
		IsWatchlisted: i.IsWatchlisted,
		LikedAt:       i.LikedAt,
		WatchedAt:     i.WatchedAt,
		WatchlistedAt: i.WatchlistedAt,
		UpdatedAt:     i.UpdatedAt,
	}
}

// entInteractionToInteraction converts an ent.AnimeInteraction to a domain Interaction.
func entInteractionToInteraction(i *ent.AnimeInteraction) *Interaction {
	return &Interaction{
		ID:            i.ID,
		UserID:        i.UserID,
		AnimeID:       i.AnimeID,
		IsLiked:       i.IsLiked,
		IsWatched:     i.IsWatched,
		IsWatchlisted: i.IsWatchlisted,
		CreatedAt:     i.CreatedAt,
		UpdatedAt:     i.UpdatedAt,
		LikedAt:       i.LikedAt,
		WatchedAt:     i.WatchedAt,
		WatchlistedAt: i.WatchlistedAt,
	}
}
