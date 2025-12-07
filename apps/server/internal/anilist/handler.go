package anilist

import (
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"strconv"
)

// Handler handles HTTP requests for anime-related endpoints.
type Handler struct {
	client *Client
}

// NewHandler creates a new anilist handler.
func NewHandler(client *Client) *Handler {
	return &Handler{
		client: client,
	}
}

// ErrorResponse represents a JSON error response.
type ErrorResponse struct {
	Error string `json:"error"`
}

// HandleSearch handles GET /api/anime/search
// Query parameters:
//   - q: search query (title)
//   - genre: filter by genre
//   - year: filter by year
//   - season: filter by season (WINTER, SPRING, SUMMER, FALL)
//   - status: filter by status (FINISHED, RELEASING, NOT_YET_RELEASED, CANCELLED, HIATUS)
//   - page: page number (default: 1)
//   - perPage: results per page (default: 20, max: 50)
func (h *Handler) HandleSearch(w http.ResponseWriter, r *http.Request) {
	params := DefaultSearchParams()

	// Parse query parameter
	if q := r.URL.Query().Get("q"); q != "" {
		params.Query = &q
	}

	// Parse genre parameter
	if genre := r.URL.Query().Get("genre"); genre != "" {
		params.Genre = &genre
	}

	// Parse year parameter
	if yearStr := r.URL.Query().Get("year"); yearStr != "" {
		year, err := strconv.Atoi(yearStr)
		if err != nil {
			h.respondError(w, http.StatusBadRequest, "invalid year parameter")
			return
		}
		params.Year = &year
	}

	// Parse season parameter
	if seasonStr := r.URL.Query().Get("season"); seasonStr != "" {
		season := MediaSeason(seasonStr)
		// Validate season value
		validSeason := false
		for _, s := range AllMediaSeasons() {
			if s == season {
				validSeason = true
				break
			}
		}
		if !validSeason {
			h.respondError(w, http.StatusBadRequest, "invalid season parameter")
			return
		}
		params.Season = &season
	}

	// Parse status parameter
	if statusStr := r.URL.Query().Get("status"); statusStr != "" {
		status := MediaStatus(statusStr)
		// Validate status value
		validStatus := false
		for _, s := range AllMediaStatuses() {
			if s == status {
				validStatus = true
				break
			}
		}
		if !validStatus {
			h.respondError(w, http.StatusBadRequest, "invalid status parameter")
			return
		}
		params.Status = &status
	}

	// Parse pagination parameters
	if pageStr := r.URL.Query().Get("page"); pageStr != "" {
		page, err := strconv.Atoi(pageStr)
		if err != nil || page < 1 {
			h.respondError(w, http.StatusBadRequest, "invalid page parameter")
			return
		}
		params.Page = page
	}

	if perPageStr := r.URL.Query().Get("perPage"); perPageStr != "" {
		perPage, err := strconv.Atoi(perPageStr)
		if err != nil || perPage < 1 || perPage > 50 {
			h.respondError(w, http.StatusBadRequest, "invalid perPage parameter (must be 1-50)")
			return
		}
		params.PerPage = perPage
	}

	// Execute search
	result, err := h.client.Search(r.Context(), params)
	if err != nil {
		h.handleClientError(w, err)
		return
	}

	h.respondJSON(w, http.StatusOK, result)
}

// HandleGetByID handles GET /api/anime/{id}
// Path parameter:
//   - id: AniList anime ID
func (h *Handler) HandleGetByID(w http.ResponseWriter, r *http.Request) {
	// Extract ID from path
	idStr := r.PathValue("id")
	if idStr == "" {
		h.respondError(w, http.StatusBadRequest, "missing anime id")
		return
	}

	id, err := strconv.Atoi(idStr)
	if err != nil {
		h.respondError(w, http.StatusBadRequest, "invalid anime id")
		return
	}

	// Fetch anime by ID
	anime, err := h.client.GetByID(r.Context(), id)
	if err != nil {
		h.handleClientError(w, err)
		return
	}

	h.respondJSON(w, http.StatusOK, anime)
}

// HandleFilters handles GET /api/anime/filters
// Returns available filter options for the search UI.
func (h *Handler) HandleFilters(w http.ResponseWriter, r *http.Request) {
	options, err := h.client.GetFilterOptions(r.Context())
	if err != nil {
		h.handleClientError(w, err)
		return
	}

	h.respondJSON(w, http.StatusOK, options)
}

// handleClientError handles errors from the AniList client and responds appropriately.
func (h *Handler) handleClientError(w http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, ErrRateLimited):
		// Return 429 with Retry-After header
		w.Header().Set("Retry-After", "60")
		h.respondError(w, http.StatusTooManyRequests, "rate limit exceeded, please try again later")
	case errors.Is(err, ErrNotFound):
		h.respondError(w, http.StatusNotFound, "anime not found")
	case errors.Is(err, ErrAPIError):
		log.Printf("AniList API error: %v", err)
		h.respondError(w, http.StatusBadGateway, "upstream API error")
	default:
		log.Printf("Unexpected error: %v", err)
		h.respondError(w, http.StatusInternalServerError, "internal server error")
	}
}

// respondJSON sends a JSON response.
func (h *Handler) respondJSON(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(data); err != nil {
		log.Printf("Failed to encode response: %v", err)
	}
}

// respondError sends a JSON error response.
func (h *Handler) respondError(w http.ResponseWriter, status int, message string) {
	h.respondJSON(w, status, ErrorResponse{Error: message})
}
