package main

import (
	"context"
	"encoding/json"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/shottah/miru/apps/server/config"
	"github.com/shottah/miru/apps/server/internal/anilist"
	"github.com/shottah/miru/apps/server/internal/auth"
	"github.com/shottah/miru/apps/server/internal/collection"
	"github.com/shottah/miru/apps/server/internal/database"
	"github.com/shottah/miru/apps/server/internal/friendship"
	"github.com/shottah/miru/apps/server/internal/interaction"
	"github.com/shottah/miru/apps/server/internal/user"
)

func main() {
	// Load configuration
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("Failed to load configuration: %v", err)
	}

	// Create context for graceful shutdown
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	// Connect to database
	db, err := database.New(ctx, cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer db.Close()
	log.Println("Connected to PostgreSQL database")

	// Create ent client
	entClient, err := database.NewEntClient(db)
	if err != nil {
		log.Fatalf("Failed to create ent client: %v", err)
	}
	defer entClient.Close()
	log.Println("Initialized ent ORM client")

	// Initialize services
	jwtService := auth.NewJWTService(cfg.JWTSecret)
	googleVerifier := auth.NewGoogleVerifier(cfg.GoogleClientIDs())
	appleVerifier := auth.NewAppleVerifier(cfg.AppleClientID)

	// Initialize repositories
	userRepo := user.NewRepository(entClient)
	interactionRepo := interaction.NewRepository(entClient)
	friendshipRepo := friendship.NewRepository(entClient)
	collectionRepo := collection.NewRepository(entClient)

	// Initialize AniList client
	anilistClient := anilist.NewClient()

	// Initialize handlers
	authHandler := auth.NewHandler(jwtService, googleVerifier, appleVerifier, userRepo)
	authMiddleware := auth.NewMiddleware(jwtService)
	interactionHandler := interaction.NewHandler(interactionRepo, anilistClient)
	anilistHandler := anilist.NewHandler(anilistClient)
	userHandler := user.NewHandler(userRepo)
	friendshipHandler := friendship.NewHandler(friendshipRepo)
	collectionHandler := collection.NewHandler(collectionRepo, anilistClient)

	// Create router
	mux := http.NewServeMux()

	// Health check endpoint
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		json.NewEncoder(w).Encode(map[string]string{"status": "ok"})
	})

	// Register auth routes (public endpoints)
	mux.HandleFunc("POST /auth/google", authHandler.HandleGoogleAuth)
	mux.HandleFunc("POST /auth/apple", authHandler.HandleAppleAuth)

	// Register protected auth routes
	mux.Handle("GET /auth/me", authMiddleware.RequireAuth(
		http.HandlerFunc(authHandler.HandleMe),
	))

	// Register anime routes (public - passthrough to AniList API)
	mux.HandleFunc("GET /api/anime/filters", anilistHandler.HandleFilters)
	mux.HandleFunc("GET /api/anime/search", anilistHandler.HandleSearch)
	mux.HandleFunc("GET /api/anime/{id}", anilistHandler.HandleGetByID)

	// Register anime interaction routes (protected)
	mux.Handle("GET /api/anime/{id}/interactions", authMiddleware.RequireAuth(
		http.HandlerFunc(interactionHandler.HandleGetStatus),
	))
	mux.Handle("POST /api/anime/{id}/like", authMiddleware.RequireAuth(
		http.HandlerFunc(interactionHandler.HandleToggleLike),
	))
	mux.Handle("POST /api/anime/{id}/watched", authMiddleware.RequireAuth(
		http.HandlerFunc(interactionHandler.HandleToggleWatched),
	))
	mux.Handle("POST /api/anime/{id}/watchlist", authMiddleware.RequireAuth(
		http.HandlerFunc(interactionHandler.HandleToggleWatchlist),
	))

	// Register user list routes (protected)
	mux.Handle("GET /api/user/liked", authMiddleware.RequireAuth(
		http.HandlerFunc(interactionHandler.HandleGetUserLiked),
	))
	mux.Handle("GET /api/user/watched", authMiddleware.RequireAuth(
		http.HandlerFunc(interactionHandler.HandleGetUserWatched),
	))
	mux.Handle("GET /api/user/watchlist", authMiddleware.RequireAuth(
		http.HandlerFunc(interactionHandler.HandleGetUserWatchlist),
	))
	mux.Handle("GET /api/user/library", authMiddleware.RequireAuth(
		http.HandlerFunc(interactionHandler.HandleGetUserLibrary),
	))

	// Register user routes (protected)
	mux.Handle("GET /api/user/me", authMiddleware.RequireAuth(
		http.HandlerFunc(userHandler.HandleGetCurrentUser),
	))
	mux.Handle("PUT /api/user/username", authMiddleware.RequireAuth(
		http.HandlerFunc(userHandler.HandleUpdateUsername),
	))
	mux.Handle("GET /api/user/username/check", authMiddleware.RequireAuth(
		http.HandlerFunc(userHandler.HandleCheckUsername),
	))
	mux.Handle("GET /api/users/search", authMiddleware.RequireAuth(
		http.HandlerFunc(userHandler.HandleSearchUsers),
	))
	mux.Handle("GET /api/users/{userId}/profile", authMiddleware.RequireAuth(
		http.HandlerFunc(userHandler.HandleGetUserProfile),
	))

	// Register friendship routes (protected)
	mux.Handle("GET /api/user/friends", authMiddleware.RequireAuth(
		http.HandlerFunc(friendshipHandler.HandleGetFriends),
	))
	mux.Handle("GET /api/user/friends/count", authMiddleware.RequireAuth(
		http.HandlerFunc(friendshipHandler.HandleGetFriendCount),
	))
	mux.Handle("GET /api/user/friends/requests", authMiddleware.RequireAuth(
		http.HandlerFunc(friendshipHandler.HandleGetPendingRequests),
	))
	mux.Handle("GET /api/user/friends/sent", authMiddleware.RequireAuth(
		http.HandlerFunc(friendshipHandler.HandleGetSentRequests),
	))
	mux.Handle("POST /api/user/friends/request/{userId}", authMiddleware.RequireAuth(
		http.HandlerFunc(friendshipHandler.HandleSendRequest),
	))
	mux.Handle("POST /api/user/friends/accept/{requestId}", authMiddleware.RequireAuth(
		http.HandlerFunc(friendshipHandler.HandleAcceptRequest),
	))
	mux.Handle("POST /api/user/friends/decline/{requestId}", authMiddleware.RequireAuth(
		http.HandlerFunc(friendshipHandler.HandleDeclineRequest),
	))
	mux.Handle("DELETE /api/user/friends/{friendshipId}", authMiddleware.RequireAuth(
		http.HandlerFunc(friendshipHandler.HandleRemoveFriend),
	))
	mux.Handle("GET /api/user/friends/status/{userId}", authMiddleware.RequireAuth(
		http.HandlerFunc(friendshipHandler.HandleGetFriendshipStatus),
	))

	// Register collection template routes (public)
	mux.HandleFunc("GET /api/collections/templates", collectionHandler.HandleListTemplates)
	mux.HandleFunc("GET /api/collections/templates/{key}", collectionHandler.HandleGetTemplate)

	// Register user collection routes (protected)
	mux.Handle("GET /api/user/collections", authMiddleware.RequireAuth(
		http.HandlerFunc(collectionHandler.HandleListMyCollections),
	))
	mux.Handle("GET /api/user/collections/{key}", authMiddleware.RequireAuth(
		http.HandlerFunc(collectionHandler.HandleGetMyCollection),
	))
	mux.Handle("PUT /api/user/collections/{key}", authMiddleware.RequireAuth(
		http.HandlerFunc(collectionHandler.HandleSetCollection),
	))
	mux.Handle("DELETE /api/user/collections/{key}", authMiddleware.RequireAuth(
		http.HandlerFunc(collectionHandler.HandleDeleteCollection),
	))
	mux.Handle("POST /api/user/collections/custom", authMiddleware.RequireAuth(
		http.HandlerFunc(collectionHandler.HandleCreateCustomCollection),
	))

	// Register other user collection routes (protected)
	mux.Handle("GET /api/users/{userId}/collections", authMiddleware.RequireAuth(
		http.HandlerFunc(collectionHandler.HandleListUserCollections),
	))
	mux.Handle("GET /api/users/{userId}/collections/{key}", authMiddleware.RequireAuth(
		http.HandlerFunc(collectionHandler.HandleGetUserCollection),
	))

	// Create server
	server := &http.Server{
		Addr:         cfg.Address(),
		Handler:      mux,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	// Start server in goroutine
	go func() {
		log.Printf("Starting Miru server on %s", cfg.Address())
		if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Server error: %v", err)
		}
	}()

	// Wait for interrupt signal
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	log.Println("Shutting down server...")

	// Graceful shutdown with timeout
	shutdownCtx, shutdownCancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer shutdownCancel()

	if err := server.Shutdown(shutdownCtx); err != nil {
		log.Fatalf("Server forced to shutdown: %v", err)
	}

	log.Println("Server exited gracefully")
}
