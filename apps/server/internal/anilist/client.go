package anilist

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"sync"
	"time"
)

const (
	// anilistEndpoint is the AniList GraphQL API endpoint.
	anilistEndpoint = "https://graphql.anilist.co"

	// rateLimitRequests is the maximum number of requests allowed per rate limit window.
	// AniList allows 90 requests per minute.
	rateLimitRequests = 90

	// rateLimitWindow is the time window for rate limiting.
	rateLimitWindow = time.Minute

	// defaultTimeout is the default HTTP client timeout.
	defaultTimeout = 30 * time.Second
)

var (
	// ErrRateLimited is returned when we've hit the AniList rate limit.
	ErrRateLimited = errors.New("rate limited by AniList API")

	// ErrNotFound is returned when the requested resource doesn't exist.
	ErrNotFound = errors.New("anime not found")

	// ErrAPIError is returned when AniList returns an error response.
	ErrAPIError = errors.New("AniList API error")
)

// Client is an HTTP client for the AniList GraphQL API.
// It handles rate limiting to stay within AniList's 90 req/min limit.
type Client struct {
	httpClient *http.Client
	endpoint   string

	// Rate limiting state
	mu           sync.Mutex
	requestCount int
	windowStart  time.Time
}

// NewClient creates a new AniList API client.
func NewClient() *Client {
	return &Client{
		httpClient: &http.Client{
			Timeout: defaultTimeout,
		},
		endpoint:    anilistEndpoint,
		windowStart: time.Now(),
	}
}

// NewClientWithHTTPClient creates a new AniList API client with a custom HTTP client.
// Useful for testing or custom configurations.
func NewClientWithHTTPClient(httpClient *http.Client) *Client {
	return &Client{
		httpClient:  httpClient,
		endpoint:    anilistEndpoint,
		windowStart: time.Now(),
	}
}

// checkRateLimit checks if we can make a request without exceeding the rate limit.
// Returns true if the request can proceed, false if we should wait.
func (c *Client) checkRateLimit() bool {
	c.mu.Lock()
	defer c.mu.Unlock()

	now := time.Now()

	// Reset counter if we're in a new window
	if now.Sub(c.windowStart) >= rateLimitWindow {
		c.requestCount = 0
		c.windowStart = now
	}

	// Check if we're at the limit
	if c.requestCount >= rateLimitRequests {
		return false
	}

	c.requestCount++
	return true
}

// execute performs a GraphQL request to the AniList API.
func (c *Client) execute(ctx context.Context, query string, variables map[string]interface{}) (*graphQLResponse, error) {
	// Check rate limit before making request
	if !c.checkRateLimit() {
		return nil, ErrRateLimited
	}

	// Build request body
	reqBody := graphQLRequest{
		Query:     query,
		Variables: variables,
	}

	bodyBytes, err := json.Marshal(reqBody)
	if err != nil {
		return nil, fmt.Errorf("failed to marshal request: %w", err)
	}

	// Create HTTP request
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.endpoint, bytes.NewReader(bodyBytes))
	if err != nil {
		return nil, fmt.Errorf("failed to create request: %w", err)
	}

	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "application/json")

	// Execute request
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return nil, fmt.Errorf("request failed: %w", err)
	}
	defer resp.Body.Close()

	// Handle rate limiting response from AniList
	if resp.StatusCode == http.StatusTooManyRequests {
		return nil, ErrRateLimited
	}

	// Read response body
	respBody, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("failed to read response: %w", err)
	}

	// Parse response
	var gqlResp graphQLResponse
	if err := json.Unmarshal(respBody, &gqlResp); err != nil {
		return nil, fmt.Errorf("failed to parse response: %w", err)
	}

	// Check for GraphQL errors
	if len(gqlResp.Errors) > 0 {
		// Check for not found errors
		for _, gqlErr := range gqlResp.Errors {
			if gqlErr.Status == 404 {
				return nil, ErrNotFound
			}
		}
		return nil, fmt.Errorf("%w: %s", ErrAPIError, gqlResp.Errors[0].Message)
	}

	return &gqlResp, nil
}

// Search searches for anime using the provided parameters.
// Returns paginated results sorted by popularity.
func (c *Client) Search(ctx context.Context, params AnimeSearchParams) (*AnimeSearchResponse, error) {
	// Build variables map, only including non-nil values
	variables := make(map[string]interface{})

	if params.Query != nil && *params.Query != "" {
		variables["search"] = *params.Query
	}
	if params.Genre != nil && *params.Genre != "" {
		variables["genre"] = *params.Genre
	}
	if params.Year != nil {
		variables["year"] = *params.Year
	}
	if params.Season != nil {
		variables["season"] = string(*params.Season)
	}
	if params.Status != nil {
		variables["status"] = string(*params.Status)
	}

	// Always include pagination
	if params.Page <= 0 {
		params.Page = 1
	}
	if params.PerPage <= 0 {
		params.PerPage = 20
	}
	// Cap perPage at 50 as per AniList limits
	if params.PerPage > 50 {
		params.PerPage = 50
	}

	variables["page"] = params.Page
	variables["perPage"] = params.PerPage

	// Execute query
	resp, err := c.execute(ctx, searchQuery, variables)
	if err != nil {
		return nil, err
	}

	// Extract page data
	if resp.Data == nil || resp.Data.Page == nil {
		return &AnimeSearchResponse{
			Media: []AnimeMedia{},
			PageInfo: PageInfo{
				Total:       0,
				CurrentPage: params.Page,
				LastPage:    0,
				HasNextPage: false,
			},
		}, nil
	}

	return &AnimeSearchResponse{
		Media:    resp.Data.Page.Media,
		PageInfo: resp.Data.Page.PageInfo,
	}, nil
}

// GetByID fetches a single anime by its AniList ID.
func (c *Client) GetByID(ctx context.Context, id int) (*AnimeMedia, error) {
	variables := map[string]interface{}{
		"id": id,
	}

	resp, err := c.execute(ctx, getByIDQuery, variables)
	if err != nil {
		return nil, err
	}

	if resp.Data == nil || resp.Data.Media == nil {
		return nil, ErrNotFound
	}

	return resp.Data.Media, nil
}

// GetFilterOptions returns the available filter options.
// Genres are fetched from AniList, while seasons, statuses, and years are static.
func (c *Client) GetFilterOptions(ctx context.Context) (*AnimeFilterOptions, error) {
	// Check rate limit
	if !c.checkRateLimit() {
		return nil, ErrRateLimited
	}

	// Fetch genres from AniList
	reqBody := graphQLRequest{
		Query: genresQuery,
	}

	bodyBytes, err := json.Marshal(reqBody)
	if err != nil {
		return nil, fmt.Errorf("failed to marshal request: %w", err)
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.endpoint, bytes.NewReader(bodyBytes))
	if err != nil {
		return nil, fmt.Errorf("failed to create request: %w", err)
	}

	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "application/json")

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return nil, fmt.Errorf("request failed: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode == http.StatusTooManyRequests {
		return nil, ErrRateLimited
	}

	respBody, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("failed to read response: %w", err)
	}

	var genreResp genresResponse
	if err := json.Unmarshal(respBody, &genreResp); err != nil {
		return nil, fmt.Errorf("failed to parse response: %w", err)
	}

	if len(genreResp.Errors) > 0 {
		return nil, fmt.Errorf("%w: %s", ErrAPIError, genreResp.Errors[0].Message)
	}

	// Generate years range (current year down to 1940)
	currentYear := time.Now().Year()
	years := make([]int, 0, currentYear-1940+1)
	for year := currentYear; year >= 1940; year-- {
		years = append(years, year)
	}

	return &AnimeFilterOptions{
		Genres:   genreResp.Data.GenreCollection,
		Years:    years,
		Seasons:  AllMediaSeasons(),
		Statuses: AllMediaStatuses(),
	}, nil
}
