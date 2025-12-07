package auth

import (
	"context"
	"crypto/rsa"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"math/big"
	"net/http"
	"sync"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/shottah/miru/apps/server/internal/user"
)

const (
	// AppleJWKSURL is the endpoint for Apple's public keys.
	AppleJWKSURL = "https://appleid.apple.com/auth/keys"

	// AppleIssuer is the expected issuer for Apple ID tokens.
	AppleIssuer = "https://appleid.apple.com"

	// JWKSCacheDuration is how long to cache Apple's public keys.
	JWKSCacheDuration = 24 * time.Hour
)

// ErrInvalidAppleToken is returned when an Apple ID token is invalid.
var ErrInvalidAppleToken = errors.New("invalid Apple ID token")

// AppleJWK represents a single JSON Web Key from Apple.
type AppleJWK struct {
	Kty string `json:"kty"` // Key type (RSA)
	Kid string `json:"kid"` // Key ID
	Use string `json:"use"` // Key use (sig)
	Alg string `json:"alg"` // Algorithm (RS256)
	N   string `json:"n"`   // RSA modulus
	E   string `json:"e"`   // RSA exponent
}

// AppleJWKS represents Apple's JSON Web Key Set.
type AppleJWKS struct {
	Keys []AppleJWK `json:"keys"`
}

// AppleIDTokenClaims represents the claims in an Apple ID token.
type AppleIDTokenClaims struct {
	jwt.RegisteredClaims
	Email         string `json:"email,omitempty"`
	EmailVerified any    `json:"email_verified,omitempty"` // Can be bool or string
	IsPrivateEmail any   `json:"is_private_email,omitempty"`
	AuthTime      int64  `json:"auth_time,omitempty"`
}

// AppleUserInfo represents additional user info provided by Apple on first sign-in.
// This data is only available during the initial authorization.
type AppleUserInfo struct {
	Name *struct {
		FirstName string `json:"firstName,omitempty"`
		LastName  string `json:"lastName,omitempty"`
	} `json:"name,omitempty"`
	Email string `json:"email,omitempty"`
}

// AppleVerifier verifies Apple ID tokens using JWKS.
type AppleVerifier struct {
	clientID   string
	httpClient *http.Client

	// JWKS cache
	mu         sync.RWMutex
	jwksCache  *AppleJWKS
	cacheTime  time.Time
}

// NewAppleVerifier creates a new Apple token verifier.
func NewAppleVerifier(clientID string) *AppleVerifier {
	return &AppleVerifier{
		clientID: clientID,
		httpClient: &http.Client{
			Timeout: 10 * time.Second,
		},
	}
}

// Verify validates an Apple ID token and returns the user information.
// userInfo contains optional user data provided by Apple on first sign-in.
func (v *AppleVerifier) Verify(ctx context.Context, idToken string, userInfo *AppleUserInfo) (*user.OAuthUser, error) {
	// Parse the token header to get the key ID
	token, _, err := jwt.NewParser().ParseUnverified(idToken, &AppleIDTokenClaims{})
	if err != nil {
		return nil, fmt.Errorf("%w: failed to parse token: %v", ErrInvalidAppleToken, err)
	}

	kid, ok := token.Header["kid"].(string)
	if !ok {
		return nil, fmt.Errorf("%w: missing kid header", ErrInvalidAppleToken)
	}

	// Get Apple's public key for this token
	publicKey, err := v.getPublicKey(ctx, kid)
	if err != nil {
		return nil, err
	}

	// Verify and parse the token
	claims := &AppleIDTokenClaims{}
	parsedToken, err := jwt.ParseWithClaims(idToken, claims, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodRSA); !ok {
			return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
		}
		return publicKey, nil
	})
	if err != nil {
		return nil, fmt.Errorf("%w: %v", ErrInvalidAppleToken, err)
	}

	if !parsedToken.Valid {
		return nil, ErrInvalidAppleToken
	}

	// Validate issuer
	if claims.Issuer != AppleIssuer {
		return nil, fmt.Errorf("%w: invalid issuer", ErrInvalidAppleToken)
	}

	// Validate audience (client ID)
	auds := claims.Audience
	validAudience := false
	for _, aud := range auds {
		if aud == v.clientID {
			validAudience = true
			break
		}
	}
	if !validAudience {
		return nil, fmt.Errorf("%w: token was not issued for this application", ErrInvalidAppleToken)
	}

	// Build OAuth user
	oauthUser := &user.OAuthUser{
		Provider:   user.ProviderApple,
		ProviderID: claims.Subject,
	}

	// Set email if verified
	if claims.Email != "" && isEmailVerified(claims.EmailVerified) {
		oauthUser.Email = &claims.Email
	}

	// Use user info from Apple if provided (only on first sign-in)
	if userInfo != nil {
		if userInfo.Name != nil {
			displayName := ""
			if userInfo.Name.FirstName != "" {
				displayName = userInfo.Name.FirstName
			}
			if userInfo.Name.LastName != "" {
				if displayName != "" {
					displayName += " "
				}
				displayName += userInfo.Name.LastName
			}
			if displayName != "" {
				oauthUser.DisplayName = &displayName
			}
		}
		// Apple may provide email in userInfo as well
		if userInfo.Email != "" && oauthUser.Email == nil {
			oauthUser.Email = &userInfo.Email
		}
	}

	return oauthUser, nil
}

// getPublicKey fetches Apple's public key for the given key ID.
func (v *AppleVerifier) getPublicKey(ctx context.Context, kid string) (*rsa.PublicKey, error) {
	jwks, err := v.getJWKS(ctx)
	if err != nil {
		return nil, err
	}

	// Find the key with matching kid
	var jwk *AppleJWK
	for _, key := range jwks.Keys {
		if key.Kid == kid {
			jwk = &key
			break
		}
	}

	if jwk == nil {
		// Key not found - try refreshing the cache
		v.invalidateCache()
		jwks, err = v.getJWKS(ctx)
		if err != nil {
			return nil, err
		}
		for _, key := range jwks.Keys {
			if key.Kid == kid {
				jwk = &key
				break
			}
		}
	}

	if jwk == nil {
		return nil, fmt.Errorf("%w: unknown key ID", ErrInvalidAppleToken)
	}

	return jwkToPublicKey(jwk)
}

// getJWKS fetches and caches Apple's JWKS.
func (v *AppleVerifier) getJWKS(ctx context.Context) (*AppleJWKS, error) {
	v.mu.RLock()
	if v.jwksCache != nil && time.Since(v.cacheTime) < JWKSCacheDuration {
		jwks := v.jwksCache
		v.mu.RUnlock()
		return jwks, nil
	}
	v.mu.RUnlock()

	// Fetch new JWKS
	v.mu.Lock()
	defer v.mu.Unlock()

	// Double-check after acquiring write lock
	if v.jwksCache != nil && time.Since(v.cacheTime) < JWKSCacheDuration {
		return v.jwksCache, nil
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, AppleJWKSURL, nil)
	if err != nil {
		return nil, fmt.Errorf("failed to create JWKS request: %w", err)
	}

	resp, err := v.httpClient.Do(req)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch Apple JWKS: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("Apple JWKS request failed with status: %d", resp.StatusCode)
	}

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("failed to read JWKS response: %w", err)
	}

	var jwks AppleJWKS
	if err := json.Unmarshal(body, &jwks); err != nil {
		return nil, fmt.Errorf("failed to parse JWKS: %w", err)
	}

	v.jwksCache = &jwks
	v.cacheTime = time.Now()

	return &jwks, nil
}

// invalidateCache clears the JWKS cache.
func (v *AppleVerifier) invalidateCache() {
	v.mu.Lock()
	defer v.mu.Unlock()
	v.jwksCache = nil
}

// jwkToPublicKey converts a JWK to an RSA public key.
func jwkToPublicKey(jwk *AppleJWK) (*rsa.PublicKey, error) {
	if jwk.Kty != "RSA" {
		return nil, fmt.Errorf("unsupported key type: %s", jwk.Kty)
	}

	// Decode modulus (n)
	nBytes, err := base64.RawURLEncoding.DecodeString(jwk.N)
	if err != nil {
		return nil, fmt.Errorf("failed to decode modulus: %w", err)
	}
	n := new(big.Int).SetBytes(nBytes)

	// Decode exponent (e)
	eBytes, err := base64.RawURLEncoding.DecodeString(jwk.E)
	if err != nil {
		return nil, fmt.Errorf("failed to decode exponent: %w", err)
	}
	e := int(new(big.Int).SetBytes(eBytes).Int64())

	return &rsa.PublicKey{N: n, E: e}, nil
}

// isEmailVerified checks if email_verified claim is true.
// Apple may send this as a boolean or string.
func isEmailVerified(v any) bool {
	switch val := v.(type) {
	case bool:
		return val
	case string:
		return val == "true"
	default:
		return false
	}
}
