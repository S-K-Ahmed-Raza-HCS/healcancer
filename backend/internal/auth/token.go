package auth

import (
	"errors"
	"fmt"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"healcancer/backend/internal/models"
)

var (
	ErrInvalidToken = errors.New("invalid or expired authentication token")
	ErrMissingToken = errors.New("missing authentication token")
)

// UserClaims defines JWT token payload.
type UserClaims struct {
	UserID             string      `json:"sub"`
	ClerkID            *string     `json:"clerkId,omitempty"`
	Email              string      `json:"email"`
	Role               models.Role `json:"role"`
	Name               string      `json:"name"`
	PatientID          *string     `json:"patientId,omitempty"`
	MustChangePassword bool        `json:"mustChangePassword,omitempty"`
	Country            *string     `json:"country,omitempty"`
	jwt.RegisteredClaims
}

// TokenManager signs and validates HMAC-SHA256 JWT tokens.
type TokenManager struct {
	secretKey []byte
	expiry    time.Duration
}

// NewTokenManager initializes a JWT token manager with secret key and expiration lifetime.
func NewTokenManager(secret string, expiry time.Duration) *TokenManager {
	return &TokenManager{
		secretKey: []byte(secret),
		expiry:    expiry,
	}
}

// GenerateToken generates a signed JWT string for an authenticated identity.
func (tm *TokenManager) GenerateToken(userID, email, name string, role models.Role, patientID *string) (string, error) {
	return tm.GenerateTokenWithMustChange(userID, nil, email, name, role, patientID, false)
}

// GenerateTokenWithClerkID generates a signed JWT string with optional Clerk ID for identity mapping.
func (tm *TokenManager) GenerateTokenWithClerkID(userID string, clerkID *string, email, name string, role models.Role, patientID *string) (string, error) {
	return tm.GenerateTokenWithMustChange(userID, clerkID, email, name, role, patientID, false)
}

// GenerateTokenWithMustChange generates a signed JWT string including the mustChangePassword flag.
func (tm *TokenManager) GenerateTokenWithMustChange(userID string, clerkID *string, email, name string, role models.Role, patientID *string, mustChangePassword bool) (string, error) {
	return tm.GenerateTokenWithCountry(userID, clerkID, email, name, role, patientID, mustChangePassword, nil)
}

// GenerateTokenWithCountry generates a signed JWT string including country and mustChangePassword flag.
func (tm *TokenManager) GenerateTokenWithCountry(userID string, clerkID *string, email, name string, role models.Role, patientID *string, mustChangePassword bool, country *string) (string, error) {
	now := time.Now()
	claims := UserClaims{
		UserID:             userID,
		ClerkID:            clerkID,
		Email:              email,
		Role:               role,
		Name:               name,
		PatientID:          patientID,
		MustChangePassword: mustChangePassword,
		Country:            country,
		RegisteredClaims: jwt.RegisteredClaims{
			Subject:   userID,
			IssuedAt:  jwt.NewNumericDate(now),
			ExpiresAt: jwt.NewNumericDate(now.Add(tm.expiry)),
			Issuer:    "healcancer-backend",
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	tokenString, err := token.SignedString(tm.secretKey)
	if err != nil {
		return "", fmt.Errorf("signing jwt token: %w", err)
	}

	return tokenString, nil
}

// ValidateToken parses and validates a signed JWT token string.
func (tm *TokenManager) ValidateToken(tokenStr string) (*UserClaims, error) {
	token, err := jwt.ParseWithClaims(tokenStr, &UserClaims{}, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
		}
		return tm.secretKey, nil
	})

	if err != nil {
		return nil, ErrInvalidToken
	}

	claims, ok := token.Claims.(*UserClaims)
	if !ok || !token.Valid {
		return nil, ErrInvalidToken
	}

	return claims, nil
}
