package auth

import (
	"context"
	"net/http"
	"strings"

	"github.com/google/uuid"
	"github.com/shottah/miru/apps/server/internal/ctxutil"
)

// Middleware provides authentication middleware functionality.
type Middleware struct {
	jwtService *JWTService
}

// NewMiddleware creates a new auth middleware.
func NewMiddleware(jwtService *JWTService) *Middleware {
	return &Middleware{
		jwtService: jwtService,
	}
}

// RequireAuth is middleware that requires a valid JWT in the Authorization header.
// It extracts the user ID and adds it to the request context.
func (m *Middleware) RequireAuth(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// Extract token from Authorization header
		authHeader := r.Header.Get("Authorization")
		if authHeader == "" {
			m.respondUnauthorized(w, "missing authorization header")
			return
		}

		// Expect "Bearer <token>" format
		parts := strings.SplitN(authHeader, " ", 2)
		if len(parts) != 2 || !strings.EqualFold(parts[0], "Bearer") {
			m.respondUnauthorized(w, "invalid authorization header format")
			return
		}

		token := parts[1]
		if token == "" {
			m.respondUnauthorized(w, "missing token")
			return
		}

		// Validate the token
		claims, err := m.jwtService.ValidateToken(token)
		if err != nil {
			m.respondUnauthorized(w, "invalid or expired token")
			return
		}

		// Add user ID to context
		ctx := context.WithValue(r.Context(), ctxutil.UserIDKey, claims.UserID)
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

// OptionalAuth is middleware that extracts user ID if a valid JWT is present,
// but does not require authentication. Useful for endpoints that behave
// differently for authenticated vs unauthenticated users.
func (m *Middleware) OptionalAuth(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		authHeader := r.Header.Get("Authorization")
		if authHeader == "" {
			next.ServeHTTP(w, r)
			return
		}

		parts := strings.SplitN(authHeader, " ", 2)
		if len(parts) != 2 || !strings.EqualFold(parts[0], "Bearer") {
			next.ServeHTTP(w, r)
			return
		}

		token := parts[1]
		claims, err := m.jwtService.ValidateToken(token)
		if err != nil {
			// Invalid token, but that's okay for optional auth
			next.ServeHTTP(w, r)
			return
		}

		// Add user ID to context
		ctx := context.WithValue(r.Context(), ctxutil.UserIDKey, claims.UserID)
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

// GetUserID extracts the user ID from the request context.
// Returns the user ID and true if present, or uuid.Nil and false if not.
// Deprecated: Use ctxutil.GetUserID instead.
func GetUserID(ctx context.Context) (uuid.UUID, bool) {
	return ctxutil.GetUserID(ctx)
}

// respondUnauthorized sends a 401 Unauthorized response.
func (m *Middleware) respondUnauthorized(w http.ResponseWriter, message string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusUnauthorized)
	w.Write([]byte(`{"error":"` + message + `"}`))
}
