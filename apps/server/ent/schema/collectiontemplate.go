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

// CollectionTemplate holds the schema definition for the CollectionTemplate entity.
type CollectionTemplate struct {
	ent.Schema
}

// Annotations of the CollectionTemplate.
func (CollectionTemplate) Annotations() []schema.Annotation {
	return []schema.Annotation{
		entsql.Annotation{Table: "collection_templates"},
	}
}

// Fields of the CollectionTemplate.
func (CollectionTemplate) Fields() []ent.Field {
	return []ent.Field{
		field.UUID("id", uuid.UUID{}).
			Default(uuid.New).
			StorageKey("id").
			Immutable(),
		field.String("key").
			StorageKey("key").
			MaxLen(50).
			NotEmpty().
			Unique(),
		field.String("name").
			StorageKey("name").
			MaxLen(100).
			NotEmpty(),
		field.Text("description").
			StorageKey("description").
			Optional().
			Nillable(),
		field.Int16("max_size").
			StorageKey("max_size").
			Min(1).
			Max(100),
		field.Enum("ordering").
			StorageKey("ordering").
			Values("ranked", "unranked"),
		field.Enum("item_type").
			StorageKey("item_type").
			Values("anime"),
		field.Bool("is_active").
			StorageKey("is_active").
			Default(true),
		field.Time("created_at").
			StorageKey("created_at").
			Default(time.Now).
			Immutable(),
	}
}

// Edges of the CollectionTemplate.
func (CollectionTemplate) Edges() []ent.Edge {
	return []ent.Edge{
		edge.To("collections", UserCollection.Type),
	}
}

// Indexes of the CollectionTemplate.
func (CollectionTemplate) Indexes() []ent.Index {
	return []ent.Index{
		index.Fields("key").
			Unique(),
	}
}
