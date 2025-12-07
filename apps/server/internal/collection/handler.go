package collection

import (
	"context"
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"sync"

	"github.com/google/uuid"
	"github.com/shottah/miru/apps/server/internal/anilist"
	"github.com/shottah/miru/apps/server/internal/auth"
)

// Handler handles HTTP requests for collections.
type Handler struct {
	repo          *Repository
	anilistClient *anilist.Client
}

// NewHandler creates a new collection handler.
func NewHandler(repo *Repository, anilistClient *anilist.Client) *Handler {
	return &Handler{repo: repo, anilistClient: anilistClient}
}

// ErrorResponse represents a JSON error response.
type ErrorResponse struct {
	Error string `json:"error"`
}

// HandleListTemplates handles GET /api/collections/templates
// Returns all active collection templates.
func (h *Handler) HandleListTemplates(w http.ResponseWriter, r *http.Request) {
	templates, err := h.repo.ListActiveTemplates(r.Context())
	if err != nil {
		log.Printf("Failed to list templates: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to list templates")
		return
	}

	h.respondJSON(w, http.StatusOK, TemplateListResponse{Templates: templates})
}

// HandleGetTemplate handles GET /api/collections/templates/{key}
// Returns a specific collection template by key.
func (h *Handler) HandleGetTemplate(w http.ResponseWriter, r *http.Request) {
	key := r.PathValue("key")
	if key == "" {
		h.respondError(w, http.StatusBadRequest, "template key is required")
		return
	}

	template, err := h.repo.GetTemplateByKey(r.Context(), key)
	if err != nil {
		if errors.Is(err, ErrTemplateNotFound) {
			h.respondError(w, http.StatusNotFound, "template not found")
			return
		}
		log.Printf("Failed to get template: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to get template")
		return
	}

	h.respondJSON(w, http.StatusOK, template)
}

// HandleListMyCollections handles GET /api/user/collections
// Returns all collections for the authenticated user.
func (h *Handler) HandleListMyCollections(w http.ResponseWriter, r *http.Request) {
	userID, ok := auth.GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	collections, err := h.repo.ListUserCollections(r.Context(), userID)
	if err != nil {
		log.Printf("Failed to list user collections: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to list collections")
		return
	}

	h.respondJSON(w, http.StatusOK, CollectionListResponse{Collections: collections})
}

// HandleGetMyCollection handles GET /api/user/collections/{key}
// Returns a specific collection for the authenticated user with full anime details.
func (h *Handler) HandleGetMyCollection(w http.ResponseWriter, r *http.Request) {
	userID, ok := auth.GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	key := r.PathValue("key")
	if key == "" {
		h.respondError(w, http.StatusBadRequest, "collection key is required")
		return
	}

	collection, items, err := h.repo.GetUserCollectionByKey(r.Context(), userID, key)
	if err != nil {
		if errors.Is(err, ErrCollectionNotFound) {
			h.respondError(w, http.StatusNotFound, "collection not found")
			return
		}
		log.Printf("Failed to get user collection: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to get collection")
		return
	}

	// Fetch anime details for all items
	itemsWithAnime := h.enrichItemsWithAnime(r.Context(), items)

	h.respondJSON(w, http.StatusOK, CollectionResponse{
		Collection: *collection,
		Items:      itemsWithAnime,
	})
}

// HandleSetCollection handles PUT /api/user/collections/{key}
// Sets the items in a user's collection.
func (h *Handler) HandleSetCollection(w http.ResponseWriter, r *http.Request) {
	userID, ok := auth.GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	key := r.PathValue("key")
	if key == "" {
		h.respondError(w, http.StatusBadRequest, "collection key is required")
		return
	}

	var req SetCollectionItemsRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.respondError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	collection, items, err := h.repo.SetCollectionItems(r.Context(), userID, key, req.AnimeIDs)
	if err != nil {
		switch {
		case errors.Is(err, ErrTemplateNotFound):
			h.respondError(w, http.StatusNotFound, "collection template not found")
		case errors.Is(err, ErrAnimeNotInLibrary):
			h.respondError(w, http.StatusBadRequest, "one or more anime not in your library")
		case errors.Is(err, ErrCollectionFull):
			h.respondError(w, http.StatusBadRequest, "collection exceeds maximum size")
		default:
			log.Printf("Failed to set collection items: %v", err)
			h.respondError(w, http.StatusInternalServerError, "failed to set collection items")
		}
		return
	}

	// Fetch anime details for all items
	itemsWithAnime := h.enrichItemsWithAnime(r.Context(), items)

	h.respondJSON(w, http.StatusOK, CollectionResponse{
		Collection: *collection,
		Items:      itemsWithAnime,
	})
}

// HandleDeleteCollection handles DELETE /api/user/collections/{key}
// Deletes a user's collection.
func (h *Handler) HandleDeleteCollection(w http.ResponseWriter, r *http.Request) {
	userID, ok := auth.GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	key := r.PathValue("key")
	if key == "" {
		h.respondError(w, http.StatusBadRequest, "collection key is required")
		return
	}

	err := h.repo.DeleteCollection(r.Context(), userID, key)
	if err != nil {
		if errors.Is(err, ErrCollectionNotFound) {
			h.respondError(w, http.StatusNotFound, "collection not found")
			return
		}
		log.Printf("Failed to delete collection: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to delete collection")
		return
	}

	h.respondJSON(w, http.StatusOK, map[string]string{"message": "collection deleted"})
}

// HandleCreateCustomCollection handles POST /api/user/collections/custom
// Creates a new custom collection for the authenticated user.
func (h *Handler) HandleCreateCustomCollection(w http.ResponseWriter, r *http.Request) {
	userID, ok := auth.GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	var req CreateCustomCollectionRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.respondError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if err := req.Validate(); err != nil {
		h.respondError(w, http.StatusBadRequest, err.Error())
		return
	}

	collection, err := h.repo.CreateCustomCollection(r.Context(), userID, req)
	if err != nil {
		if errors.Is(err, ErrDuplicateKey) {
			h.respondError(w, http.StatusConflict, "collection with this key already exists")
			return
		}
		log.Printf("Failed to create custom collection: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to create collection")
		return
	}

	h.respondJSON(w, http.StatusCreated, CollectionResponse{
		Collection: *collection,
		Items:      []CollectionItemWithAnime{},
	})
}

// HandleListUserCollections handles GET /api/users/{userId}/collections
// Returns all collections for a specified user (public view).
func (h *Handler) HandleListUserCollections(w http.ResponseWriter, r *http.Request) {
	userIDStr := r.PathValue("userId")
	if userIDStr == "" {
		h.respondError(w, http.StatusBadRequest, "user id is required")
		return
	}

	targetUserID, err := uuid.Parse(userIDStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "invalid user id")
		return
	}

	collections, err := h.repo.ListUserCollectionsForUser(r.Context(), targetUserID)
	if err != nil {
		log.Printf("Failed to list user collections: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to list collections")
		return
	}

	h.respondJSON(w, http.StatusOK, CollectionListResponse{Collections: collections})
}

// HandleGetUserCollection handles GET /api/users/{userId}/collections/{key}
// Returns a specific collection for a specified user with full anime details (public view).
func (h *Handler) HandleGetUserCollection(w http.ResponseWriter, r *http.Request) {
	userIDStr := r.PathValue("userId")
	if userIDStr == "" {
		h.respondError(w, http.StatusBadRequest, "user id is required")
		return
	}

	targetUserID, err := uuid.Parse(userIDStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "invalid user id")
		return
	}

	key := r.PathValue("key")
	if key == "" {
		h.respondError(w, http.StatusBadRequest, "collection key is required")
		return
	}

	collection, items, err := h.repo.GetUserCollectionByKeyForUser(r.Context(), targetUserID, key)
	if err != nil {
		if errors.Is(err, ErrCollectionNotFound) {
			h.respondError(w, http.StatusNotFound, "collection not found")
			return
		}
		log.Printf("Failed to get user collection: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to get collection")
		return
	}

	// Fetch anime details for all items
	itemsWithAnime := h.enrichItemsWithAnime(r.Context(), items)

	h.respondJSON(w, http.StatusOK, CollectionResponse{
		Collection: *collection,
		Items:      itemsWithAnime,
	})
}

// enrichItemsWithAnime fetches anime details for collection items concurrently.
func (h *Handler) enrichItemsWithAnime(ctx context.Context, items []CollectionItem) []CollectionItemWithAnime {
	if len(items) == 0 {
		return []CollectionItemWithAnime{}
	}

	result := make([]CollectionItemWithAnime, len(items))
	var wg sync.WaitGroup

	// Limit concurrency to avoid overwhelming AniList API
	semaphore := make(chan struct{}, 10)

	for i, item := range items {
		wg.Add(1)
		go func(idx int, it CollectionItem) {
			defer wg.Done()

			semaphore <- struct{}{}        // Acquire
			defer func() { <-semaphore }() // Release

			anime, err := h.anilistClient.GetByID(ctx, it.AnimeID)
			if err != nil {
				log.Printf("Failed to fetch anime %d: %v", it.AnimeID, err)
				// Still include the item, just without anime details
				result[idx] = CollectionItemWithAnime{
					CollectionItem: it,
					Anime:          nil,
				}
				return
			}

			result[idx] = CollectionItemWithAnime{
				CollectionItem: it,
				Anime:          anime,
			}
		}(i, item)
	}

	wg.Wait()
	return result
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
