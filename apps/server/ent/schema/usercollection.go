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

// UserCollection holds the schema definition for the UserCollection entity.
type UserCollection struct {
	ent.Schema
}

// Annotations of the UserCollection.
func (UserCollection) Annotations() []schema.Annotation {
	return []schema.Annotation{
		entsql.Annotation{Table: "user_collections"},
	}
}

// Fields of the UserCollection.
func (UserCollection) Fields() []ent.Field {
	return []ent.Field{
		field.UUID("id", uuid.UUID{}).
			Default(uuid.New).
			StorageKey("id").
			Immutable(),
		field.UUID("user_id", uuid.UUID{}).
			StorageKey("user_id"),
		field.UUID("template_id", uuid.UUID{}).
			StorageKey("template_id").
			Optional().
			Nillable(),
		field.String("custom_key").
			StorageKey("custom_key").
			MaxLen(50).
			Optional().
			Nillable(),
		field.String("custom_name").
			StorageKey("custom_name").
			MaxLen(100).
			Optional().
			Nillable(),
		field.Int16("custom_max_size").
			StorageKey("custom_max_size").
			Min(1).
			Max(100).
			Optional().
			Nillable(),
		field.Enum("custom_ordering").
			StorageKey("custom_ordering").
			Values("ranked", "unranked").
			Optional().
			Nillable(),
		field.Enum("item_type").
			StorageKey("item_type").
			Values("anime").
			Default("anime"),
		field.Time("created_at").
			StorageKey("created_at").
			Default(time.Now).
			Immutable(),
		field.Time("updated_at").
			StorageKey("updated_at").
			Default(time.Now).
			UpdateDefault(time.Now),
	}
}

// Edges of the UserCollection.
func (UserCollection) Edges() []ent.Edge {
	return []ent.Edge{
		edge.From("user", User.Type).
			Ref("collections").
			Field("user_id").
			Required().
			Unique(),
		edge.From("template", CollectionTemplate.Type).
			Ref("collections").
			Field("template_id").
			Unique(),
		edge.To("items", UserCollectionItem.Type),
	}
}

// Indexes of the UserCollection.
func (UserCollection) Indexes() []ent.Index {
	return []ent.Index{
		index.Fields("user_id", "template_id").
			Unique(),
		index.Fields("user_id", "custom_key").
			Unique(),
	}
}
