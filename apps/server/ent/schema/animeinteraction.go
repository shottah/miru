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

// AnimeInteraction holds the schema definition for the AnimeInteraction entity.
type AnimeInteraction struct {
	ent.Schema
}

// Annotations of the AnimeInteraction.
func (AnimeInteraction) Annotations() []schema.Annotation {
	return []schema.Annotation{
		entsql.Annotation{Table: "anime_interactions"},
	}
}

// Fields of the AnimeInteraction.
func (AnimeInteraction) Fields() []ent.Field {
	return []ent.Field{
		field.UUID("id", uuid.UUID{}).
			Default(uuid.New).
			StorageKey("id").
			Immutable(),
		field.UUID("user_id", uuid.UUID{}).
			StorageKey("user_id"),
		field.Int("anime_id").
			StorageKey("anime_id"),
		field.Bool("is_liked").
			StorageKey("is_liked").
			Default(false),
		field.Bool("is_watched").
			StorageKey("is_watched").
			Default(false),
		field.Bool("is_watchlisted").
			StorageKey("is_watchlisted").
			Default(false),
		field.Time("created_at").
			StorageKey("created_at").
			Default(time.Now).
			Immutable(),
		field.Time("updated_at").
			StorageKey("updated_at").
			Default(time.Now).
			UpdateDefault(time.Now),
		field.Time("liked_at").
			StorageKey("liked_at").
			Optional().
			Nillable(),
		field.Time("watched_at").
			StorageKey("watched_at").
			Optional().
			Nillable(),
		field.Time("watchlisted_at").
			StorageKey("watchlisted_at").
			Optional().
			Nillable(),
	}
}

// Edges of the AnimeInteraction.
func (AnimeInteraction) Edges() []ent.Edge {
	return []ent.Edge{
		edge.From("user", User.Type).
			Ref("interactions").
			Field("user_id").
			Required().
			Unique(),
	}
}

// Indexes of the AnimeInteraction.
func (AnimeInteraction) Indexes() []ent.Index {
	return []ent.Index{
		index.Fields("user_id", "anime_id").
			Unique(),
	}
}
