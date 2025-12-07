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

// Friendship holds the schema definition for the Friendship entity.
type Friendship struct {
	ent.Schema
}

// Annotations of the Friendship.
func (Friendship) Annotations() []schema.Annotation {
	return []schema.Annotation{
		entsql.Annotation{Table: "friendships"},
	}
}

// Fields of the Friendship.
func (Friendship) Fields() []ent.Field {
	return []ent.Field{
		field.UUID("id", uuid.UUID{}).
			Default(uuid.New).
			StorageKey("id").
			Immutable(),
		field.UUID("user_id", uuid.UUID{}).
			StorageKey("user_id"),
		field.UUID("friend_id", uuid.UUID{}).
			StorageKey("friend_id"),
		field.Enum("status").
			StorageKey("status").
			Values("pending", "accepted", "declined").
			Default("pending"),
		field.Time("created_at").
			StorageKey("created_at").
			Default(time.Now).
			Immutable(),
		field.Time("accepted_at").
			StorageKey("accepted_at").
			Optional().
			Nillable(),
	}
}

// Edges of the Friendship.
func (Friendship) Edges() []ent.Edge {
	return []ent.Edge{
		edge.From("user", User.Type).
			Ref("friendships").
			Field("user_id").
			Required().
			Unique(),
		edge.From("friend", User.Type).
			Ref("friend_requests").
			Field("friend_id").
			Required().
			Unique(),
	}
}

// Indexes of the Friendship.
func (Friendship) Indexes() []ent.Index {
	return []ent.Index{
		index.Fields("user_id", "friend_id").
			Unique(),
	}
}
