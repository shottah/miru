package collection

import (
	"context"

	"entgo.io/ent/dialect/sql"
	"github.com/google/uuid"
	"github.com/shottah/miru/apps/server/ent"
	"github.com/shottah/miru/apps/server/ent/animeinteraction"
	"github.com/shottah/miru/apps/server/ent/collectiontemplate"
	"github.com/shottah/miru/apps/server/ent/usercollection"
	"github.com/shottah/miru/apps/server/ent/usercollectionitem"
)

// Repository provides data access for collections.
type Repository struct {
	client *ent.Client
}

// NewRepository creates a new collection repository.
func NewRepository(client *ent.Client) *Repository {
	return &Repository{client: client}
}

// ListActiveTemplates returns all active collection templates.
func (r *Repository) ListActiveTemplates(ctx context.Context) ([]CollectionTemplate, error) {
	templates, err := r.client.CollectionTemplate.Query().
		Where(collectiontemplate.IsActive(true)).
		Order(collectiontemplate.ByName()).
		All(ctx)
	if err != nil {
		return nil, err
	}

	result := make([]CollectionTemplate, len(templates))
	for i, t := range templates {
		result[i] = entTemplateToTemplate(t)
	}
	return result, nil
}

// GetTemplateByKey returns a collection template by its key.
func (r *Repository) GetTemplateByKey(ctx context.Context, key string) (*CollectionTemplate, error) {
	t, err := r.client.CollectionTemplate.Query().
		Where(
			collectiontemplate.Key(key),
			collectiontemplate.IsActive(true),
		).
		Only(ctx)
	if err != nil {
		if ent.IsNotFound(err) {
			return nil, ErrTemplateNotFound
		}
		return nil, err
	}

	result := entTemplateToTemplate(t)
	return &result, nil
}

// ListUserCollections returns all collections for a user.
func (r *Repository) ListUserCollections(ctx context.Context, userID uuid.UUID) ([]UserCollection, error) {
	collections, err := r.client.UserCollection.Query().
		Where(usercollection.UserID(userID)).
		WithTemplate().
		Order(usercollection.ByCreatedAt(sql.OrderDesc())).
		All(ctx)
	if err != nil {
		return nil, err
	}

	result := make([]UserCollection, len(collections))
	for i, uc := range collections {
		result[i] = entUserCollectionToUserCollection(uc)
	}
	return result, nil
}

// GetUserCollectionByKey returns a user's collection by key along with its items.
func (r *Repository) GetUserCollectionByKey(ctx context.Context, userID uuid.UUID, key string) (*UserCollection, []CollectionItem, error) {
	// Query for collection with template and items
	uc, err := r.client.UserCollection.Query().
		Where(
			usercollection.UserID(userID),
			usercollection.Or(
				usercollection.CustomKey(key),
				usercollection.HasTemplateWith(collectiontemplate.Key(key)),
			),
		).
		WithTemplate().
		WithItems(func(q *ent.UserCollectionItemQuery) {
			q.Order(
				usercollectionitem.ByRank(sql.OrderAsc(), sql.OrderNullsLast()),
				usercollectionitem.ByAddedAt(),
			)
		}).
		Only(ctx)
	if err != nil {
		if ent.IsNotFound(err) {
			return nil, nil, ErrCollectionNotFound
		}
		return nil, nil, err
	}

	collection := entUserCollectionToUserCollection(uc)
	items := make([]CollectionItem, len(uc.Edges.Items))
	for i, item := range uc.Edges.Items {
		items[i] = entItemToItem(item)
	}

	return &collection, items, nil
}

// SetCollectionItems sets the items in a user's collection.
// Creates the user_collections row if it doesn't exist.
// For ranked collections, rank = array index + 1.
// All anime must be in the user's library.
func (r *Repository) SetCollectionItems(ctx context.Context, userID uuid.UUID, key string, animeIDs []int) (*UserCollection, []CollectionItem, error) {
	tx, err := r.client.Tx(ctx)
	if err != nil {
		return nil, nil, err
	}
	defer func() {
		if err != nil {
			tx.Rollback()
		}
	}()

	// Check if a template exists for this key
	var template *ent.CollectionTemplate
	t, err := tx.CollectionTemplate.Query().
		Where(
			collectiontemplate.Key(key),
			collectiontemplate.IsActive(true),
		).
		Only(ctx)
	if err != nil && !ent.IsNotFound(err) {
		return nil, nil, err
	}
	if err == nil {
		template = t
	}

	// Try to get existing collection
	var collection *ent.UserCollection
	uc, err := tx.UserCollection.Query().
		Where(
			usercollection.UserID(userID),
			usercollection.Or(
				usercollection.CustomKey(key),
				usercollection.HasTemplateWith(collectiontemplate.Key(key)),
			),
		).
		WithTemplate().
		Only(ctx)
	if err != nil && !ent.IsNotFound(err) {
		return nil, nil, err
	}
	if err == nil {
		collection = uc
	}

	// If no collection exists, create one
	if collection == nil {
		if template == nil {
			// No template found and no existing collection - cannot create without template
			return nil, nil, ErrTemplateNotFound
		}

		// Create new collection based on template
		collection, err = tx.UserCollection.Create().
			SetUserID(userID).
			SetTemplateID(template.ID).
			SetItemType(usercollection.ItemType(template.ItemType)).
			Save(ctx)
		if err != nil {
			return nil, nil, err
		}

		// Reload with template edge
		collection, err = tx.UserCollection.Query().
			Where(usercollection.ID(collection.ID)).
			WithTemplate().
			Only(ctx)
		if err != nil {
			return nil, nil, err
		}
	}

	// Resolve collection properties
	domainCollection := entUserCollectionToUserCollection(collection)

	// Validate anime count against max size
	if len(animeIDs) > int(domainCollection.MaxSize) {
		return nil, nil, ErrCollectionFull
	}

	// Validate all anime are in user's library
	if len(animeIDs) > 0 {
		count, err := tx.AnimeInteraction.Query().
			Where(
				animeinteraction.UserID(userID),
				animeinteraction.AnimeIDIn(animeIDs...),
				animeinteraction.Or(
					animeinteraction.IsLiked(true),
					animeinteraction.IsWatched(true),
					animeinteraction.IsWatchlisted(true),
				),
			).
			Count(ctx)
		if err != nil {
			return nil, nil, err
		}
		if count != len(animeIDs) {
			return nil, nil, ErrAnimeNotInLibrary
		}
	}

	// Delete existing items
	_, err = tx.UserCollectionItem.Delete().
		Where(usercollectionitem.CollectionID(collection.ID)).
		Exec(ctx)
	if err != nil {
		return nil, nil, err
	}

	// Insert new items
	items := make([]CollectionItem, len(animeIDs))
	for i, animeID := range animeIDs {
		builder := tx.UserCollectionItem.Create().
			SetCollectionID(collection.ID).
			SetAnimeID(animeID)

		if domainCollection.Ordering == OrderingRanked {
			rank := int16(i + 1)
			builder.SetRank(rank)
		}

		item, err := builder.Save(ctx)
		if err != nil {
			return nil, nil, err
		}

		items[i] = entItemToItem(item)
	}

	// Update collection's updated_at
	_, err = tx.UserCollection.UpdateOneID(collection.ID).Save(ctx)
	if err != nil {
		return nil, nil, err
	}

	if err := tx.Commit(); err != nil {
		return nil, nil, err
	}

	return &domainCollection, items, nil
}

// DeleteCollection deletes a user's collection and all its items.
func (r *Repository) DeleteCollection(ctx context.Context, userID uuid.UUID, key string) error {
	tx, err := r.client.Tx(ctx)
	if err != nil {
		return err
	}
	defer func() {
		if err != nil {
			tx.Rollback()
		}
	}()

	// Get the collection ID
	uc, err := tx.UserCollection.Query().
		Where(
			usercollection.UserID(userID),
			usercollection.Or(
				usercollection.CustomKey(key),
				usercollection.HasTemplateWith(collectiontemplate.Key(key)),
			),
		).
		Only(ctx)
	if err != nil {
		if ent.IsNotFound(err) {
			return ErrCollectionNotFound
		}
		return err
	}

	// Delete items first (foreign key constraint)
	_, err = tx.UserCollectionItem.Delete().
		Where(usercollectionitem.CollectionID(uc.ID)).
		Exec(ctx)
	if err != nil {
		return err
	}

	// Delete the collection
	err = tx.UserCollection.DeleteOneID(uc.ID).Exec(ctx)
	if err != nil {
		return err
	}

	return tx.Commit()
}

// CreateCustomCollection creates a new custom collection for a user.
func (r *Repository) CreateCustomCollection(ctx context.Context, userID uuid.UUID, req CreateCustomCollectionRequest) (*UserCollection, error) {
	// Check if a collection with this key already exists for the user
	exists, err := r.client.UserCollection.Query().
		Where(
			usercollection.UserID(userID),
			usercollection.Or(
				usercollection.CustomKey(req.Key),
				usercollection.HasTemplateWith(collectiontemplate.Key(req.Key)),
			),
		).
		Exist(ctx)
	if err != nil {
		return nil, err
	}
	if exists {
		return nil, ErrDuplicateKey
	}

	// Also check if a template with this key exists
	templateExists, err := r.client.CollectionTemplate.Query().
		Where(collectiontemplate.Key(req.Key)).
		Exist(ctx)
	if err != nil {
		return nil, err
	}
	if templateExists {
		return nil, ErrDuplicateKey
	}

	// Create the custom collection
	ordering := usercollection.CustomOrdering(req.Ordering)
	uc, err := r.client.UserCollection.Create().
		SetUserID(userID).
		SetCustomKey(req.Key).
		SetCustomName(req.Name).
		SetCustomMaxSize(req.MaxSize).
		SetCustomOrdering(ordering).
		SetItemType(usercollection.ItemTypeAnime).
		Save(ctx)
	if err != nil {
		return nil, err
	}

	result := entUserCollectionToUserCollection(uc)
	return &result, nil
}

// GetUserCollectionByKeyForUser returns another user's collection by key (public view).
func (r *Repository) GetUserCollectionByKeyForUser(ctx context.Context, targetUserID uuid.UUID, key string) (*UserCollection, []CollectionItem, error) {
	return r.GetUserCollectionByKey(ctx, targetUserID, key)
}

// ListUserCollectionsForUser returns all collections for a specified user (public view).
func (r *Repository) ListUserCollectionsForUser(ctx context.Context, targetUserID uuid.UUID) ([]UserCollection, error) {
	return r.ListUserCollections(ctx, targetUserID)
}

// entTemplateToTemplate converts an ent.CollectionTemplate to a domain CollectionTemplate.
func entTemplateToTemplate(t *ent.CollectionTemplate) CollectionTemplate {
	return CollectionTemplate{
		ID:          t.ID,
		Key:         t.Key,
		Name:        t.Name,
		Description: t.Description,
		MaxSize:     t.MaxSize,
		Ordering:    CollectionOrdering(t.Ordering),
		ItemType:    CollectionItemType(t.ItemType),
		IsActive:    t.IsActive,
		CreatedAt:   t.CreatedAt,
	}
}

// entUserCollectionToUserCollection converts an ent.UserCollection to a domain UserCollection.
func entUserCollectionToUserCollection(uc *ent.UserCollection) UserCollection {
	result := UserCollection{
		ID:             uc.ID,
		UserID:         uc.UserID,
		TemplateID:     uc.TemplateID,
		CustomKey:      uc.CustomKey,
		CustomName:     uc.CustomName,
		CustomMaxSize:  uc.CustomMaxSize,
		ItemType:       CollectionItemType(uc.ItemType),
		CreatedAt:      uc.CreatedAt,
		UpdatedAt:      uc.UpdatedAt,
	}

	// Convert custom ordering if set
	if uc.CustomOrdering != nil {
		ordering := CollectionOrdering(*uc.CustomOrdering)
		result.CustomOrdering = &ordering
	}

	// Resolve effective values from template and custom fields
	var templateKey, templateName *string
	var templateMaxSize *int16
	var templateOrdering *CollectionOrdering

	if uc.Edges.Template != nil {
		t := uc.Edges.Template
		templateKey = &t.Key
		templateName = &t.Name
		templateMaxSize = &t.MaxSize
		ordering := CollectionOrdering(t.Ordering)
		templateOrdering = &ordering
	}

	(&result).resolveFields(templateKey, templateName, templateMaxSize, templateOrdering)

	return result
}

// entItemToItem converts an ent.UserCollectionItem to a domain CollectionItem.
func entItemToItem(item *ent.UserCollectionItem) CollectionItem {
	return CollectionItem{
		ID:           item.ID,
		CollectionID: item.CollectionID,
		AnimeID:      item.AnimeID,
		Rank:         item.Rank,
		AddedAt:      item.AddedAt,
	}
}
