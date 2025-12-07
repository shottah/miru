package interaction

import (
	"encoding/json"
	"log"
	"net/http"
	"strconv"
	"sync"

	"github.com/shottah/miru/apps/server/internal/anilist"
	"github.com/shottah/miru/apps/server/internal/auth"
)

// Handler handles HTTP requests for anime interactions
type Handler struct {
	repo          *Repository
	anilistClient *anilist.Client
}

// NewHandler creates a new interaction handler
func NewHandler(repo *Repository, anilistClient *anilist.Client) *Handler {
	return &Handler{repo: repo, anilistClient: anilistClient}
}

// ErrorResponse represents a JSON error response
type ErrorResponse struct {
	Error string `json:"error"`
}

// HandleGetStatus handles GET /api/anime/{id}/interactions
// Returns the current user's interaction status for an anime
func (h *Handler) HandleGetStatus(w http.ResponseWriter, r *http.Request) {
	userID, ok := auth.GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	animeIDStr := r.PathValue("id")
	animeID, err := strconv.Atoi(animeIDStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "invalid anime id")
		return
	}

	status, err := h.repo.GetStatus(r.Context(), userID, animeID)
	if err != nil {
		log.Printf("Failed to get interaction status: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to get interaction status")
		return
	}

	h.respondJSON(w, http.StatusOK, status)
}

// HandleToggleLike handles POST /api/anime/{id}/like
func (h *Handler) HandleToggleLike(w http.ResponseWriter, r *http.Request) {
	h.handleToggle(w, r, InteractionLike)
}

// HandleToggleWatched handles POST /api/anime/{id}/watched
func (h *Handler) HandleToggleWatched(w http.ResponseWriter, r *http.Request) {
	h.handleToggle(w, r, InteractionWatched)
}

// HandleToggleWatchlist handles POST /api/anime/{id}/watchlist
func (h *Handler) HandleToggleWatchlist(w http.ResponseWriter, r *http.Request) {
	h.handleToggle(w, r, InteractionWatchlist)
}

func (h *Handler) handleToggle(w http.ResponseWriter, r *http.Request, interactionType InteractionType) {
	userID, ok := auth.GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	animeIDStr := r.PathValue("id")
	animeID, err := strconv.Atoi(animeIDStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "invalid anime id")
		return
	}

	var newValue bool
	switch interactionType {
	case InteractionLike:
		newValue, err = h.repo.ToggleLike(r.Context(), userID, animeID)
	case InteractionWatched:
		newValue, err = h.repo.ToggleWatched(r.Context(), userID, animeID)
	case InteractionWatchlist:
		newValue, err = h.repo.ToggleWatchlist(r.Context(), userID, animeID)
	}

	if err != nil {
		log.Printf("Failed to toggle %s: %v", interactionType, err)
		h.respondError(w, http.StatusInternalServerError, "failed to update interaction")
		return
	}

	h.respondJSON(w, http.StatusOK, ToggleResponse{
		AnimeID: animeID,
		Type:    string(interactionType),
		Value:   newValue,
	})
}

// HandleGetUserLiked handles GET /api/user/liked
func (h *Handler) HandleGetUserLiked(w http.ResponseWriter, r *http.Request) {
	h.handleGetUserList(w, r, InteractionLike)
}

// HandleGetUserWatched handles GET /api/user/watched
func (h *Handler) HandleGetUserWatched(w http.ResponseWriter, r *http.Request) {
	h.handleGetUserList(w, r, InteractionWatched)
}

// HandleGetUserWatchlist handles GET /api/user/watchlist
func (h *Handler) HandleGetUserWatchlist(w http.ResponseWriter, r *http.Request) {
	h.handleGetUserList(w, r, InteractionWatchlist)
}

func (h *Handler) handleGetUserList(w http.ResponseWriter, r *http.Request, interactionType InteractionType) {
	userID, ok := auth.GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	// Parse pagination
	limit := 20
	offset := 0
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

	var animeIDs []int
	var err error
	switch interactionType {
	case InteractionLike:
		animeIDs, err = h.repo.GetUserLikedAnime(r.Context(), userID, limit, offset)
	case InteractionWatched:
		animeIDs, err = h.repo.GetUserWatchedAnime(r.Context(), userID, limit, offset)
	case InteractionWatchlist:
		animeIDs, err = h.repo.GetUserWatchlist(r.Context(), userID, limit, offset)
	}

	if err != nil {
		log.Printf("Failed to get user %s list: %v", interactionType, err)
		h.respondError(w, http.StatusInternalServerError, "failed to get list")
		return
	}

	h.respondJSON(w, http.StatusOK, map[string]interface{}{
		"anime_ids": animeIDs,
		"limit":     limit,
		"offset":    offset,
	})
}

// LibraryItem represents an anime with its interaction status for the library
type LibraryItem struct {
	Anime        *anilist.AnimeMedia `json:"anime"`
	Interactions LibraryInteraction  `json:"interactions"`
}

// LibraryResponse is the response for the library endpoint
type LibraryResponse struct {
	Items []LibraryItem `json:"items"`
	Total int           `json:"total"`
}

// HandleGetUserLibrary handles GET /api/user/library
// Returns all anime the user has interacted with (liked, watched, or watchlisted)
// with full anime details and interaction flags
func (h *Handler) HandleGetUserLibrary(w http.ResponseWriter, r *http.Request) {
	userID, ok := auth.GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	// Get all user interactions
	interactions, err := h.repo.GetAllUserInteractions(r.Context(), userID)
	if err != nil {
		log.Printf("Failed to get user interactions: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to get library")
		return
	}

	// If no interactions, return empty list
	if len(interactions) == 0 {
		h.respondJSON(w, http.StatusOK, LibraryResponse{
			Items: []LibraryItem{},
			Total: 0,
		})
		return
	}

	// Fetch anime details concurrently with rate limiting
	items := make([]LibraryItem, len(interactions))
	var wg sync.WaitGroup
	errChan := make(chan error, len(interactions))

	// Limit concurrency to avoid overwhelming AniList API
	semaphore := make(chan struct{}, 10)

	for i, interaction := range interactions {
		wg.Add(1)
		go func(idx int, inter LibraryInteraction) {
			defer wg.Done()

			semaphore <- struct{}{}        // Acquire
			defer func() { <-semaphore }() // Release

			anime, err := h.anilistClient.GetByID(r.Context(), inter.AnimeID)
			if err != nil {
				// Log but don't fail the whole request for individual anime fetch failures
				log.Printf("Failed to fetch anime %d: %v", inter.AnimeID, err)
				errChan <- err
				return
			}

			items[idx] = LibraryItem{
				Anime:        anime,
				Interactions: inter,
			}
		}(i, interaction)
	}

	wg.Wait()
	close(errChan)

	// Filter out any items where anime fetch failed (nil anime)
	validItems := make([]LibraryItem, 0, len(items))
	for _, item := range items {
		if item.Anime != nil {
			validItems = append(validItems, item)
		}
	}

	h.respondJSON(w, http.StatusOK, LibraryResponse{
		Items: validItems,
		Total: len(validItems),
	})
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
