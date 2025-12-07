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

// User holds the schema definition for the User entity.
type User struct {
	ent.Schema
}

// Annotations of the User.
func (User) Annotations() []schema.Annotation {
	return []schema.Annotation{
		entsql.Annotation{Table: "users"},
	}
}

// Fields of the User.
func (User) Fields() []ent.Field {
	return []ent.Field{
		field.UUID("id", uuid.UUID{}).
			Default(uuid.New).
			StorageKey("id").
			Immutable(),
		field.String("oauth_provider").
			StorageKey("oauth_provider").
			MaxLen(20).
			NotEmpty(),
		field.String("oauth_id").
			StorageKey("oauth_id").
			MaxLen(255).
			NotEmpty(),
		field.String("username").
			StorageKey("username").
			MaxLen(30).
			Optional().
			Nillable(),
		field.String("email").
			StorageKey("email").
			MaxLen(255).
			Optional().
			Nillable(),
		field.String("display_name").
			StorageKey("display_name").
			MaxLen(255).
			Optional().
			Nillable(),
		field.Text("avatar_url").
			StorageKey("avatar_url").
			Optional().
			Nillable(),
		field.Time("created_at").
			StorageKey("created_at").
			Default(time.Now).
			Immutable(),
		field.Time("updated_at").
			StorageKey("updated_at").
			Default(time.Now).
			UpdateDefault(time.Now),
		field.Time("last_login_at").
			StorageKey("last_login_at").
			Default(time.Now),
	}
}

// Edges of the User.
func (User) Edges() []ent.Edge {
	return []ent.Edge{
		edge.To("interactions", AnimeInteraction.Type),
		edge.To("collections", UserCollection.Type),
		// Friendships where this user initiated the request
		edge.To("friendships", Friendship.Type),
		// Friendships where this user received the request
		edge.To("friend_requests", Friendship.Type),
	}
}

// Indexes of the User.
func (User) Indexes() []ent.Index {
	return []ent.Index{
		index.Fields("oauth_provider", "oauth_id").
			Unique(),
	}
}
