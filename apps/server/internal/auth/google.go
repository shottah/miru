package auth

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"time"

	"github.com/shottah/miru/apps/server/internal/user"
)

const (
	// GoogleTokenInfoURL is the endpoint for verifying Google ID tokens.
	GoogleTokenInfoURL = "https://oauth2.googleapis.com/tokeninfo"
)

// ErrInvalidGoogleToken is returned when a Google ID token is invalid.
var ErrInvalidGoogleToken = errors.New("invalid Google ID token")

// GoogleTokenInfo represents the response from Google's tokeninfo endpoint.
type GoogleTokenInfo struct {
	// Subject (unique Google user ID)
	Sub string `json:"sub"`
	// Email address
	Email string `json:"email"`
	// Whether email is verified
	EmailVerified string `json:"email_verified"`
	// User's full name
	Name string `json:"name"`
	// URL of user's profile picture
	Picture string `json:"picture"`
	// Client ID the token was issued for
	Aud string `json:"aud"`
	// Issuer (accounts.google.com or https://accounts.google.com)
	Iss string `json:"iss"`
	// Expiration time (Unix timestamp)
	Exp string `json:"exp"`
	// Error description (present if token is invalid)
	ErrorDescription string `json:"error_description,omitempty"`
}

// GoogleVerifier verifies Google ID tokens.
type GoogleVerifier struct {
	clientIDs  []string
	httpClient *http.Client
}

// NewGoogleVerifier creates a new Google token verifier.
// Accepts multiple client IDs to support both iOS and Android platforms.
func NewGoogleVerifier(clientIDs []string) *GoogleVerifier {
	return &GoogleVerifier{
		clientIDs: clientIDs,
		httpClient: &http.Client{
			Timeout: 10 * time.Second,
		},
	}
}

// Verify validates a Google ID token and returns the user information.
func (v *GoogleVerifier) Verify(ctx context.Context, idToken string) (*user.OAuthUser, error) {
	// Call Google's tokeninfo endpoint
	req, err := http.NewRequestWithContext(ctx, http.MethodGet,
		GoogleTokenInfoURL+"?id_token="+idToken, nil)
	if err != nil {
		return nil, fmt.Errorf("failed to create request: %w", err)
	}

	resp, err := v.httpClient.Do(req)
	if err != nil {
		return nil, fmt.Errorf("failed to verify token with Google: %w", err)
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("failed to read response: %w", err)
	}

	var tokenInfo GoogleTokenInfo
	if err := json.Unmarshal(body, &tokenInfo); err != nil {
		return nil, fmt.Errorf("failed to parse token info: %w", err)
	}

	// Check for error response
	if tokenInfo.ErrorDescription != "" {
		return nil, fmt.Errorf("%w: %s", ErrInvalidGoogleToken, tokenInfo.ErrorDescription)
	}

	// Validate the audience (client ID) - check if it matches any configured client ID
	validAudience := false
	for _, clientID := range v.clientIDs {
		if tokenInfo.Aud == clientID {
			validAudience = true
			break
		}
	}
	if !validAudience {
		return nil, fmt.Errorf("%w: token was not issued for this application", ErrInvalidGoogleToken)
	}

	// Validate the issuer
	if tokenInfo.Iss != "accounts.google.com" && tokenInfo.Iss != "https://accounts.google.com" {
		return nil, fmt.Errorf("%w: invalid issuer", ErrInvalidGoogleToken)
	}

	// Build OAuth user
	oauthUser := &user.OAuthUser{
		Provider:   user.ProviderGoogle,
		ProviderID: tokenInfo.Sub,
	}

	// Set optional fields
	if tokenInfo.Email != "" && tokenInfo.EmailVerified == "true" {
		oauthUser.Email = &tokenInfo.Email
	}
	if tokenInfo.Name != "" {
		oauthUser.DisplayName = &tokenInfo.Name
	}
	if tokenInfo.Picture != "" {
		oauthUser.AvatarURL = &tokenInfo.Picture
	}

	return oauthUser, nil
}
