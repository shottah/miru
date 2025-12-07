package collection

import (
	"time"

	"github.com/google/uuid"
	"github.com/shottah/miru/apps/server/internal/anilist"
)

// CollectionOrdering defines how items in a collection are ordered.
type CollectionOrdering string

const (
	// OrderingRanked indicates items have explicit rank positions (1st, 2nd, etc.)
	OrderingRanked CollectionOrdering = "ranked"
	// OrderingUnranked indicates items have no particular order
	OrderingUnranked CollectionOrdering = "unranked"
)

// CollectionItemType defines what type of items a collection contains.
type CollectionItemType string

const (
	// ItemTypeAnime indicates the collection contains anime items
	ItemTypeAnime CollectionItemType = "anime"
)

// CollectionTemplate represents a predefined collection type (e.g., "Top 5 Anime").
// Templates define the structure and constraints for user collections.
type CollectionTemplate struct {
	ID          uuid.UUID          `json:"id"`
	Key         string             `json:"key"`
	Name        string             `json:"name"`
	Description *string            `json:"description,omitempty"`
	MaxSize     int16              `json:"max_size"`
	Ordering    CollectionOrdering `json:"ordering"`
	ItemType    CollectionItemType `json:"item_type"`
	IsActive    bool               `json:"is_active"`
	CreatedAt   time.Time          `json:"created_at"`
}

// UserCollection represents a user's instance of a collection.
// It can be based on a template or fully custom.
type UserCollection struct {
	ID         uuid.UUID  `json:"id"`
	UserID     uuid.UUID  `json:"user_id"`
	TemplateID *uuid.UUID `json:"template_id,omitempty"`

	// Custom fields (used when TemplateID is nil or to override template values)
	CustomKey      *string             `json:"custom_key,omitempty"`
	CustomName     *string             `json:"custom_name,omitempty"`
	CustomMaxSize  *int16              `json:"custom_max_size,omitempty"`
	CustomOrdering *CollectionOrdering `json:"custom_ordering,omitempty"`

	// Resolved fields - these are the effective values after considering template and overrides
	Key      string             `json:"key"`
	Name     string             `json:"name"`
	MaxSize  int16              `json:"max_size"`
	Ordering CollectionOrdering `json:"ordering"`
	ItemType CollectionItemType `json:"item_type"`

	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

// CollectionItem represents a single item in a user's collection.
type CollectionItem struct {
	ID           uuid.UUID `json:"id"`
	CollectionID uuid.UUID `json:"collection_id"`
	AnimeID      int       `json:"anime_id"`
	Rank         *int16    `json:"rank,omitempty"` // Only set for ranked collections
	AddedAt      time.Time `json:"added_at"`
}

// CollectionItemWithAnime extends CollectionItem with full anime details.
type CollectionItemWithAnime struct {
	CollectionItem
	Anime *anilist.AnimeMedia `json:"anime,omitempty"`
}

// CollectionResponse is the API response containing a collection with its items.
type CollectionResponse struct {
	Collection UserCollection            `json:"collection"`
	Items      []CollectionItemWithAnime `json:"items"`
}

// CollectionListResponse is the API response for listing collections.
type CollectionListResponse struct {
	Collections []UserCollection `json:"collections"`
}

// TemplateListResponse is the API response for listing templates.
type TemplateListResponse struct {
	Templates []CollectionTemplate `json:"templates"`
}

// SetCollectionItemsRequest is the request body for setting collection items.
type SetCollectionItemsRequest struct {
	// AnimeIDs is the ordered list of anime IDs for the collection.
	// For ranked collections, the order determines the rank (index + 1).
	// All anime must be in the user's library (liked, watched, or watchlisted).
	AnimeIDs []int `json:"anime_ids"`
}

// CreateCustomCollectionRequest is the request body for creating a custom collection.
type CreateCustomCollectionRequest struct {
	Key      string             `json:"key"`
	Name     string             `json:"name"`
	MaxSize  int16              `json:"max_size"`
	Ordering CollectionOrdering `json:"ordering"`
}

// Validate validates the CreateCustomCollectionRequest.
func (r *CreateCustomCollectionRequest) Validate() error {
	if r.Key == "" {
		return ErrInvalidKey
	}
	if len(r.Key) > 50 {
		return ErrKeyTooLong
	}
	if r.Name == "" {
		return ErrInvalidName
	}
	if len(r.Name) > 100 {
		return ErrNameTooLong
	}
	if r.MaxSize <= 0 || r.MaxSize > 100 {
		return ErrInvalidMaxSize
	}
	if r.Ordering != OrderingRanked && r.Ordering != OrderingUnranked {
		return ErrInvalidOrdering
	}
	return nil
}

// resolveFields sets the effective field values by preferring custom values over template values.
func (uc *UserCollection) resolveFields(templateKey, templateName *string, templateMaxSize *int16, templateOrdering *CollectionOrdering) {
	// Key: prefer custom, fallback to template
	if uc.CustomKey != nil && *uc.CustomKey != "" {
		uc.Key = *uc.CustomKey
	} else if templateKey != nil {
		uc.Key = *templateKey
	}

	// Name: prefer custom, fallback to template
	if uc.CustomName != nil && *uc.CustomName != "" {
		uc.Name = *uc.CustomName
	} else if templateName != nil {
		uc.Name = *templateName
	}

	// MaxSize: prefer custom, fallback to template
	if uc.CustomMaxSize != nil && *uc.CustomMaxSize > 0 {
		uc.MaxSize = *uc.CustomMaxSize
	} else if templateMaxSize != nil {
		uc.MaxSize = *templateMaxSize
	}

	// Ordering: prefer custom, fallback to template
	if uc.CustomOrdering != nil && *uc.CustomOrdering != "" {
		uc.Ordering = *uc.CustomOrdering
	} else if templateOrdering != nil {
		uc.Ordering = *templateOrdering
	}
}
