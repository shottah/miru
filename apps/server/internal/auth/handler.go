package auth

import (
	"encoding/json"
	"errors"
	"log"
	"net/http"

	"github.com/shottah/miru/apps/server/internal/user"
)

// Handler handles authentication HTTP requests.
type Handler struct {
	jwtService     *JWTService
	googleVerifier *GoogleVerifier
	appleVerifier  *AppleVerifier
	userRepo       *user.Repository
}

// NewHandler creates a new auth handler.
func NewHandler(
	jwtService *JWTService,
	googleVerifier *GoogleVerifier,
	appleVerifier *AppleVerifier,
	userRepo *user.Repository,
) *Handler {
	return &Handler{
		jwtService:     jwtService,
		googleVerifier: googleVerifier,
		appleVerifier:  appleVerifier,
		userRepo:       userRepo,
	}
}

// GoogleAuthRequest represents the request body for Google authentication.
type GoogleAuthRequest struct {
	IDToken string `json:"id_token"`
}

// AppleAuthRequest represents the request body for Apple authentication.
type AppleAuthRequest struct {
	IDToken string         `json:"id_token"`
	User    *AppleUserInfo `json:"user,omitempty"`
}

// AuthResponse represents the response for successful authentication.
type AuthResponse struct {
	Token string          `json:"token"`
	User  user.PublicUser `json:"user"`
}

// ErrorResponse represents an error response.
type ErrorResponse struct {
	Error string `json:"error"`
}

// RegisterRoutes registers auth routes on the provided mux.
func (h *Handler) RegisterRoutes(mux *http.ServeMux) {
	mux.HandleFunc("POST /auth/google", h.HandleGoogleAuth)
	mux.HandleFunc("POST /auth/apple", h.HandleAppleAuth)
	mux.HandleFunc("GET /auth/me", h.HandleMe)
}

// HandleGoogleAuth handles POST /auth/google
func (h *Handler) HandleGoogleAuth(w http.ResponseWriter, r *http.Request) {
	var req GoogleAuthRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.respondError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if req.IDToken == "" {
		h.respondError(w, http.StatusBadRequest, "id_token is required")
		return
	}

	// Verify the Google ID token
	oauthUser, err := h.googleVerifier.Verify(r.Context(), req.IDToken)
	if err != nil {
		log.Printf("Google token verification failed: %v", err)
		if errors.Is(err, ErrInvalidGoogleToken) {
			h.respondError(w, http.StatusUnauthorized, "invalid Google ID token")
		} else {
			h.respondError(w, http.StatusInternalServerError, "failed to verify token")
		}
		return
	}

	// Find or create user
	u, _, err := h.userRepo.FindOrCreate(r.Context(), *oauthUser)
	if err != nil {
		log.Printf("Failed to find or create user: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to process user")
		return
	}

	// Generate JWT
	token, err := h.jwtService.CreateToken(u.ID)
	if err != nil {
		log.Printf("Failed to create JWT: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to create token")
		return
	}

	h.respondJSON(w, http.StatusOK, AuthResponse{
		Token: token,
		User:  u.ToPublic(),
	})
}

// HandleAppleAuth handles POST /auth/apple
func (h *Handler) HandleAppleAuth(w http.ResponseWriter, r *http.Request) {
	var req AppleAuthRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.respondError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if req.IDToken == "" {
		h.respondError(w, http.StatusBadRequest, "id_token is required")
		return
	}

	// Verify the Apple ID token
	oauthUser, err := h.appleVerifier.Verify(r.Context(), req.IDToken, req.User)
	if err != nil {
		log.Printf("Apple token verification failed: %v", err)
		if errors.Is(err, ErrInvalidAppleToken) {
			h.respondError(w, http.StatusUnauthorized, "invalid Apple ID token")
		} else {
			h.respondError(w, http.StatusInternalServerError, "failed to verify token")
		}
		return
	}

	// Find or create user
	u, _, err := h.userRepo.FindOrCreate(r.Context(), *oauthUser)
	if err != nil {
		log.Printf("Failed to find or create user: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to process user")
		return
	}

	// Generate JWT
	token, err := h.jwtService.CreateToken(u.ID)
	if err != nil {
		log.Printf("Failed to create JWT: %v", err)
		h.respondError(w, http.StatusInternalServerError, "failed to create token")
		return
	}

	h.respondJSON(w, http.StatusOK, AuthResponse{
		Token: token,
		User:  u.ToPublic(),
	})
}

// HandleMe handles GET /auth/me
func (h *Handler) HandleMe(w http.ResponseWriter, r *http.Request) {
	// Get user ID from context (set by auth middleware)
	userID, ok := GetUserID(r.Context())
	if !ok {
		h.respondError(w, http.StatusUnauthorized, "authentication required")
		return
	}

	// Fetch user from database
	u, err := h.userRepo.FindByID(r.Context(), userID)
	if err != nil {
		if errors.Is(err, user.ErrUserNotFound) {
			h.respondError(w, http.StatusNotFound, "user not found")
		} else {
			log.Printf("Failed to fetch user: %v", err)
			h.respondError(w, http.StatusInternalServerError, "failed to fetch user")
		}
		return
	}

	h.respondJSON(w, http.StatusOK, u.ToPublic())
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
