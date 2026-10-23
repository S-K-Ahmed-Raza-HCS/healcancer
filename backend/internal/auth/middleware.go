package auth

import (
	"context"
	"net/http"
	"strings"

	"healcancer/backend/internal/models"
)

type contextKey string

const userContextKey contextKey = "healcancer_user"

// Authenticator provides HTTP middleware for extracting and enforcing JWT claims.
type Authenticator struct {
	tokenManager *TokenManager
}

// NewAuthenticator creates an authenticator middleware handler.
func NewAuthenticator(tm *TokenManager) *Authenticator {
	return &Authenticator{tokenManager: tm}
}

// Authenticate extracts JWT from Authorization header ("Bearer <token>") or HttpOnly cookie.
func (a *Authenticator) Authenticate(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		tokenStr := ""

		// 1. Try Authorization header
		authHeader := r.Header.Get("Authorization")
		if authHeader != "" && strings.HasPrefix(authHeader, "Bearer ") {
			tokenStr = strings.TrimPrefix(authHeader, "Bearer ")
		}

		// 2. Fallback to HttpOnly session cookie
		if tokenStr == "" {
			if cookie, err := r.Cookie("healcancer_session"); err == nil {
				tokenStr = cookie.Value
			}
		}

		if tokenStr == "" {
			next.ServeHTTP(w, r)
			return
		}

		claims, err := a.tokenManager.ValidateToken(tokenStr)
		if err != nil {
			// Invalid token: continue unauthenticated
			next.ServeHTTP(w, r)
			return
		}

		ctx := context.WithValue(r.Context(), userContextKey, claims)
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

// RequireAuth blocks unauthenticated requests with HTTP 401 Unauthorized.
func (a *Authenticator) RequireAuth(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		claims, ok := r.Context().Value(userContextKey).(*UserClaims)
		if !ok || claims == nil {
			http.Error(w, `{"error":"unauthorized","message":"valid authentication token required"}`, http.StatusUnauthorized)
			return
		}
		next.ServeHTTP(w, r)
	})
}

// RequireRole enforces specific role authorization, returning HTTP 403 Forbidden on mismatch.
func (a *Authenticator) RequireRole(allowedRoles ...models.Role) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			claims, ok := r.Context().Value(userContextKey).(*UserClaims)
			if !ok || claims == nil {
				http.Error(w, `{"error":"unauthorized","message":"authentication required"}`, http.StatusUnauthorized)
				return
			}

			// SUPERADMIN has universal bypass
			if claims.Role == models.RoleSuperAdmin {
				next.ServeHTTP(w, r)
				return
			}

			for _, role := range allowedRoles {
				if claims.Role == role {
					next.ServeHTTP(w, r)
					return
				}
			}

			http.Error(w, `{"error":"forbidden","message":"insufficient permissions for resource"}`, http.StatusForbidden)
		})
	}
}

// GetUserFromContext retrieves UserClaims from the HTTP request context.
func GetUserFromContext(ctx context.Context) *UserClaims {
	if claims, ok := ctx.Value(userContextKey).(*UserClaims); ok {
		return claims
	}
	return nil
}
