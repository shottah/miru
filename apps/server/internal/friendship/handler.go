package friendship

import (
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"strconv"

	"github.com/google/uuid"
	"github.com/shottah/miru/apps/server/internal/ctxutil"
)

// Handler handles HTTP requests for friendships.
type Handler struct {
	repo *Repository
}

// NewHandler creates a new friendship handler.
func NewHandler(repo *Repository) *Handler {
	return &Handler{repo: repo}
}

// ErrorResponse represents a JSON error response.
type ErrorResponse struct {
	Error string `json:"error"`
}

// HandleGetFriends handles GET /api/user/friends
func (h *Handler) HandleGetFriends(w http.ResponseWriter, r *http.Request) {
	userID, ok := ctxutil.GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	limit, offset := h.parsePagination(r)

	friends, err := h.repo.GetFriends(r.Context(), userID, limit, offset)
	if err != nil {
		log.Printf("Failed to get friends: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to get friends")
		return
	}

	if friends == nil {
		friends = []FriendshipWithUser{}
	}

	h.respondJSON(w, http.StatusOK, map[string]interface{}{
		"friends": friends,
		"limit":   limit,
		"offset":  offset,
	})
}

// HandleGetPendingRequests handles GET /api/user/friends/requests
func (h *Handler) HandleGetPendingRequests(w http.ResponseWriter, r *http.Request) {
	userID, ok := ctxutil.GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	limit, offset := h.parsePagination(r)

	requests, err := h.repo.GetPendingRequests(r.Context(), userID, limit, offset)
	if err != nil {
		log.Printf("Failed to get pending requests: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to get pending requests")
		return
	}

	if requests == nil {
		requests = []FriendRequest{}
	}

	h.respondJSON(w, http.StatusOK, map[string]interface{}{
		"requests": requests,
		"limit":    limit,
		"offset":   offset,
	})
}

// HandleGetSentRequests handles GET /api/user/friends/sent
func (h *Handler) HandleGetSentRequests(w http.ResponseWriter, r *http.Request) {
	userID, ok := ctxutil.GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	limit, offset := h.parsePagination(r)

	requests, err := h.repo.GetSentRequests(r.Context(), userID, limit, offset)
	if err != nil {
		log.Printf("Failed to get sent requests: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to get sent requests")
		return
	}

	if requests == nil {
		requests = []FriendshipWithUser{}
	}

	h.respondJSON(w, http.StatusOK, map[string]interface{}{
		"requests": requests,
		"limit":    limit,
		"offset":   offset,
	})
}

// HandleSendRequest handles POST /api/user/friends/request/{userId}
func (h *Handler) HandleSendRequest(w http.ResponseWriter, r *http.Request) {
	userID, ok := ctxutil.GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	friendIDStr := r.PathValue("userId")
	friendID, err := uuid.Parse(friendIDStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "invalid user id")
		return
	}

	friendship, err := h.repo.SendRequest(r.Context(), userID, friendID)
	if err != nil {
		if errors.Is(err, ErrCannotFriendSelf) {
			h.respondError(w, http.StatusBadRequest, "cannot send friend request to yourself")
			return
		}
		if errors.Is(err, ErrFriendshipExists) {
			h.respondError(w, http.StatusConflict, "friend request already exists")
			return
		}
		log.Printf("Failed to send friend request: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to send friend request")
		return
	}

	h.respondJSON(w, http.StatusCreated, friendship)
}

// HandleAcceptRequest handles POST /api/user/friends/accept/{requestId}
func (h *Handler) HandleAcceptRequest(w http.ResponseWriter, r *http.Request) {
	userID, ok := ctxutil.GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	requestIDStr := r.PathValue("requestId")
	requestID, err := uuid.Parse(requestIDStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "invalid request id")
		return
	}

	friendship, err := h.repo.AcceptRequest(r.Context(), requestID, userID)
	if err != nil {
		if errors.Is(err, ErrFriendshipNotFound) {
			h.respondError(w, http.StatusNotFound, "friend request not found")
			return
		}
		log.Printf("Failed to accept friend request: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to accept friend request")
		return
	}

	h.respondJSON(w, http.StatusOK, friendship)
}

// HandleDeclineRequest handles POST /api/user/friends/decline/{requestId}
func (h *Handler) HandleDeclineRequest(w http.ResponseWriter, r *http.Request) {
	userID, ok := ctxutil.GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	requestIDStr := r.PathValue("requestId")
	requestID, err := uuid.Parse(requestIDStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "invalid request id")
		return
	}

	err = h.repo.DeclineRequest(r.Context(), requestID, userID)
	if err != nil {
		if errors.Is(err, ErrFriendshipNotFound) {
			h.respondError(w, http.StatusNotFound, "friend request not found")
			return
		}
		log.Printf("Failed to decline friend request: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to decline friend request")
		return
	}

	h.respondJSON(w, http.StatusOK, map[string]string{"status": "declined"})
}

// HandleRemoveFriend handles DELETE /api/user/friends/{friendshipId}
func (h *Handler) HandleRemoveFriend(w http.ResponseWriter, r *http.Request) {
	userID, ok := ctxutil.GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	friendshipIDStr := r.PathValue("friendshipId")
	friendshipID, err := uuid.Parse(friendshipIDStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "invalid friendship id")
		return
	}

	err = h.repo.RemoveFriend(r.Context(), friendshipID, userID)
	if err != nil {
		if errors.Is(err, ErrFriendshipNotFound) {
			h.respondError(w, http.StatusNotFound, "friendship not found")
			return
		}
		log.Printf("Failed to remove friend: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to remove friend")
		return
	}

	h.respondJSON(w, http.StatusOK, map[string]string{"status": "removed"})
}

// HandleGetFriendCount handles GET /api/user/friends/count
func (h *Handler) HandleGetFriendCount(w http.ResponseWriter, r *http.Request) {
	userID, ok := ctxutil.GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	count, err := h.repo.GetFriendCount(r.Context(), userID)
	if err != nil {
		log.Printf("Failed to get friend count: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to get friend count")
		return
	}

	h.respondJSON(w, http.StatusOK, count)
}

// HandleGetFriendshipStatus handles GET /api/user/friends/status/{userId}
func (h *Handler) HandleGetFriendshipStatus(w http.ResponseWriter, r *http.Request) {
	userID, ok := ctxutil.GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	otherUserIDStr := r.PathValue("userId")
	otherUserID, err := uuid.Parse(otherUserIDStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "invalid user id")
		return
	}

	friendship, err := h.repo.GetFriendshipStatus(r.Context(), userID, otherUserID)
	if err != nil {
		if errors.Is(err, ErrFriendshipNotFound) {
			h.respondJSON(w, http.StatusOK, map[string]interface{}{
				"status":     "none",
				"friendship": nil,
			})
			return
		}
		log.Printf("Failed to get friendship status: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to get friendship status")
		return
	}

	// Determine the relationship from current user's perspective
	status := string(friendship.Status)
	if friendship.Status == StatusPending {
		if friendship.UserID == userID {
			status = "sent"
		} else {
			status = "received"
		}
	}

	h.respondJSON(w, http.StatusOK, map[string]interface{}{
		"status":     status,
		"friendship": friendship,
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
