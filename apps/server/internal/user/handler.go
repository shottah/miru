package user

import (
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"strconv"

	"github.com/google/uuid"
	"github.com/shottah/miru/apps/server/internal/ctxutil"
)

// Handler handles HTTP requests for users.
type Handler struct {
	repo *Repository
}

// NewHandler creates a new user handler.
func NewHandler(repo *Repository) *Handler {
	return &Handler{repo: repo}
}

// ErrorResponse represents a JSON error response.
type ErrorResponse struct {
	Error string `json:"error"`
}

// HandleSearchUsers handles GET /api/users/search?q={query}
func (h *Handler) HandleSearchUsers(w http.ResponseWriter, r *http.Request) {
	currentUserID, ok := ctxutil.GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	query := r.URL.Query().Get("q")
	if query == "" {
		h.respondError(w, http.StatusBadRequest, "search query is required")
		return
	}

	limit, offset := h.parsePagination(r)

	users, err := h.repo.SearchByUsername(r.Context(), query, limit, offset)
	if err != nil {
		log.Printf("Failed to search users: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to search users")
		return
	}

	// Convert to UserSearchResult format, excluding the current user
	results := make([]UserSearchResult, 0, len(users))
	for _, u := range users {
		// Skip the current user in search results
		if u.ID == currentUserID {
			continue
		}
		results = append(results, UserSearchResult{
			User:             u.ToPublic(),
			IsFriend:         false,
			FriendshipStatus: "none",
		})
	}

	h.respondJSON(w, http.StatusOK, map[string]interface{}{
		"users":  results,
		"limit":  limit,
		"offset": offset,
	})
}

// HandleGetUserProfile handles GET /api/users/{userId}/profile
func (h *Handler) HandleGetUserProfile(w http.ResponseWriter, r *http.Request) {
	_, ok := ctxutil.GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	userIDStr := r.PathValue("userId")
	userID, err := uuid.Parse(userIDStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "invalid user id")
		return
	}

	user, err := h.repo.FindByID(r.Context(), userID)
	if err != nil {
		if errors.Is(err, ErrUserNotFound) {
			h.respondError(w, http.StatusNotFound, "user not found")
			return
		}
		log.Printf("Failed to get user profile: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to get user profile")
		return
	}

	h.respondJSON(w, http.StatusOK, user.ToPublic())
}

// HandleGetCurrentUser handles GET /api/user/me
func (h *Handler) HandleGetCurrentUser(w http.ResponseWriter, r *http.Request) {
	userID, ok := ctxutil.GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	user, err := h.repo.FindByID(r.Context(), userID)
	if err != nil {
		if errors.Is(err, ErrUserNotFound) {
			h.respondError(w, http.StatusNotFound, "user not found")
			return
		}
		log.Printf("Failed to get current user: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to get user")
		return
	}

	h.respondJSON(w, http.StatusOK, user.ToPublic())
}

// UpdateUsernameRequest is the request body for updating username.
type UpdateUsernameRequest struct {
	Username string `json:"username"`
}

// HandleUpdateUsername handles PUT /api/user/username
func (h *Handler) HandleUpdateUsername(w http.ResponseWriter, r *http.Request) {
	userID, ok := ctxutil.GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	var req UpdateUsernameRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.respondError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	// Validate username
	if len(req.Username) < 3 || len(req.Username) > 30 {
		h.respondError(w, http.StatusBadRequest, "username must be between 3 and 30 characters")
		return
	}

	// Check for valid characters (alphanumeric and underscore only)
	for _, c := range req.Username {
		if !((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9') || c == '_') {
			h.respondError(w, http.StatusBadRequest, "username can only contain letters, numbers, and underscores")
			return
		}
	}

	user, err := h.repo.UpdateUsername(r.Context(), userID, req.Username)
	if err != nil {
		if errors.Is(err, ErrUsernameExists) {
			h.respondError(w, http.StatusConflict, "username already taken")
			return
		}
		log.Printf("Failed to update username: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to update username")
		return
	}

	h.respondJSON(w, http.StatusOK, user.ToPublic())
}

// HandleCheckUsername handles GET /api/user/username/check?username={username}
func (h *Handler) HandleCheckUsername(w http.ResponseWriter, r *http.Request) {
	_, ok := ctxutil.GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	username := r.URL.Query().Get("username")
	if username == "" {
		h.respondError(w, http.StatusBadRequest, "username is required")
		return
	}

	_, err := h.repo.FindByUsername(r.Context(), username)
	available := errors.Is(err, ErrUserNotFound)

	h.respondJSON(w, http.StatusOK, map[string]bool{
		"available": available,
	})
}

func (h *Handler) parsePagination(r *http.Request) (limit, offset int) {
	limit = 20
	offset = 0

	if limitStr := r.URL.Query().Get("limit"); limitStr != "" {
		if l, err := strconv.Atoi(limitStr); err == nil && l > 0 && l <= 50 {
			limit = l
		}
	}
	if offsetStr := r.URL.Query().Get("offset"); offsetStr != "" {
		if o, err := strconv.Atoi(offsetStr); err == nil && o >= 0 {
			offset = o
		}
	}

	return limit, offset
}

func (h *Handler) respondJSON(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(data); err != nil {
		log.Printf("Failed to encode response: %v", err)
	}
}

func (h *Handler) respondError(w http.ResponseWriter, status int, message string) {
	h.respondJSON(w, status, ErrorResponse{Error: message})
}
