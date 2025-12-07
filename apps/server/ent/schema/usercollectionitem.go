package schema

import (
	"time"

	"entgo.io/ent"
	"entgo.io/ent/dialect/entsql"
	"entgo.io/ent/schema"
	"entgo.io/ent/schema/edge"
	"entgo.io/ent/schema/field"
	"entgo.io/ent/schema/index"
	"github.com/google/uuid"
)

// UserCollectionItem holds the schema definition for the UserCollectionItem entity.
type UserCollectionItem struct {
	ent.Schema
}

// Annotations of the UserCollectionItem.
func (UserCollectionItem) Annotations() []schema.Annotation {
	return []schema.Annotation{
		entsql.Annotation{Table: "user_collection_items"},
	}
}

// Fields of the UserCollectionItem.
func (UserCollectionItem) Fields() []ent.Field {
	return []ent.Field{
		field.UUID("id", uuid.UUID{}).
			Default(uuid.New).
			StorageKey("id").
			Immutable(),
		field.UUID("collection_id", uuid.UUID{}).
			StorageKey("collection_id"),
		field.Int("anime_id").
			StorageKey("anime_id"),
		field.Int16("rank").
			StorageKey("rank").
			Min(1).
			Optional().
			Nillable(),
		field.Time("added_at").
			StorageKey("added_at").
			Default(time.Now).
			Immutable(),
	}
}

// Edges of the UserCollectionItem.
func (UserCollectionItem) Edges() []ent.Edge {
	return []ent.Edge{
		edge.From("collection", UserCollection.Type).
			Ref("items").
			Field("collection_id").
			Required().
			Unique(),
	}
}

// Indexes of the UserCollectionItem.
func (UserCollectionItem) Indexes() []ent.Index {
	return []ent.Index{
		index.Fields("collection_id", "anime_id").
			Unique(),
		index.Fields("collection_id", "rank").
			Unique(),
	}
}
