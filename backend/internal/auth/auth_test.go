package auth_test

import (
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/alexedwards/argon2id"
	"golang.org/x/crypto/bcrypt"
	"healcancer/backend/internal/auth"
	"healcancer/backend/internal/models"
)

func TestPasswordVerifier(t *testing.T) {
	v := auth.NewPasswordVerifier()

	// 1. Bcrypt Verification (Patient format)
	plainPatient := "PatientPass123!"
	bcryptHashBytes, err := bcrypt.GenerateFromPassword([]byte(plainPatient), 10)
	if err != nil {
		t.Fatalf("failed to generate bcrypt hash: %v", err)
	}
	bcryptHash := string(bcryptHashBytes)

	valid, err := v.VerifyPassword(plainPatient, bcryptHash)
	if err != nil || !valid {
		t.Errorf("expected bcrypt verification to pass, got valid=%v, err=%v", valid, err)
	}

	// Bcrypt wrong password
	valid, err = v.VerifyPassword("WrongPass!", bcryptHash)
	if err != nil || valid {
		t.Errorf("expected bcrypt wrong password to fail safely, got valid=%v, err=%v", valid, err)
	}

	// 2. Argon2id Verification (Staff format)
	plainStaff := "DoctorPass456!"
	argonHash, err := argon2id.CreateHash(plainStaff, argon2id.DefaultParams)
	if err != nil {
		t.Fatalf("failed to generate argon2id hash: %v", err)
	}

	valid, err = v.VerifyPassword(plainStaff, argonHash)
	if err != nil || !valid {
		t.Errorf("expected argon2id verification to pass, got valid=%v, err=%v", valid, err)
	}

	// Argon2id wrong password
	valid, err = v.VerifyPassword("WrongPass!", argonHash)
	if err != nil || valid {
		t.Errorf("expected argon2id wrong password to fail safely, got valid=%v, err=%v", valid, err)
	}

	// 3. Unsupported hash format
	_, err = v.VerifyPassword("Pass", "plain_unhashed_string")
	if err != auth.ErrUnsupportedHash {
		t.Errorf("expected ErrUnsupportedHash for unhashed string, got %v", err)
	}

	// 4. HashPassword creation
	newHash, err := v.HashPassword("NewDoctorPass789!")
	if err != nil {
		t.Fatalf("failed to hash password with Argon2id: %v", err)
	}
	valid, err = v.VerifyPassword("NewDoctorPass789!", newHash)
	if err != nil || !valid {
		t.Errorf("expected newly generated Argon2id hash to self-verify, got valid=%v, err=%v", valid, err)
	}
}

func TestTokenManager(t *testing.T) {
	tm := auth.NewTokenManager("test_secret_key_1234567890_abcdef", 1*time.Hour)

	patientID := "HCS-TEST-001"
	token, err := tm.GenerateToken("usr_123", "doctor@test.local", "Dr. Test", models.RoleDoctor, &patientID)
	if err != nil {
		t.Fatalf("failed to generate token: %v", err)
	}

	claims, err := tm.ValidateToken(token)
	if err != nil {
		t.Fatalf("failed to validate token: %v", err)
	}

	if claims.UserID != "usr_123" || claims.Role != models.RoleDoctor || claims.Email != "doctor@test.local" {
		t.Errorf("unexpected claims: %+v", claims)
	}

	// Tampered token test
	tampered := token + "tampered"
	_, err = tm.ValidateToken(tampered)
	if err == nil {
		t.Errorf("expected error on tampered token signature, got nil")
	}

	// Expired token test
	expiredTM := auth.NewTokenManager("test_secret_key_1234567890_abcdef", -1*time.Hour)
	expiredToken, _ := expiredTM.GenerateToken("usr_expired", "test@test.local", "Expired", models.RoleUser, nil)
	_, err = tm.ValidateToken(expiredToken)
	if err == nil {
		t.Errorf("expected error on expired token, got nil")
	}
}

func TestAuthMiddleware(t *testing.T) {
	tm := auth.NewTokenManager("test_secret_key_1234567890_abcdef", 1*time.Hour)
	authenticator := auth.NewAuthenticator(tm)

	// Create test handler that requires DOCTOR role
	handler := authenticator.Authenticate(
		authenticator.RequireAuth(
			authenticator.RequireRole(models.RoleDoctor)(
				http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
					w.WriteHeader(http.StatusOK)
					w.Write([]byte("ok"))
				}),
			),
		),
	)

	// Case 1: Unauthenticated -> 401
	req1 := httptest.NewRequest("GET", "/protected", nil)
	rr1 := httptest.NewRecorder()
	handler.ServeHTTP(rr1, req1)
	if rr1.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for unauthenticated request, got %d", rr1.Code)
	}

	// Case 2: Authenticated with wrong role (PATIENT) -> 403
	patientToken, _ := tm.GenerateToken("pat_1", "patient@test.local", "Pat", models.RolePatient, nil)
	req2 := httptest.NewRequest("GET", "/protected", nil)
	req2.Header.Set("Authorization", "Bearer "+patientToken)
	rr2 := httptest.NewRecorder()
	handler.ServeHTTP(rr2, req2)
	if rr2.Code != http.StatusForbidden {
		t.Errorf("expected 403 for wrong role, got %d", rr2.Code)
	}

	// Case 3: Authenticated with correct role (DOCTOR) -> 200
	doctorToken, _ := tm.GenerateToken("doc_1", "doc@test.local", "Doc", models.RoleDoctor, nil)
	req3 := httptest.NewRequest("GET", "/protected", nil)
	req3.Header.Set("Authorization", "Bearer "+doctorToken)
	rr3 := httptest.NewRecorder()
	handler.ServeHTTP(rr3, req3)
	if rr3.Code != http.StatusOK {
		t.Errorf("expected 200 for correct role, got %d", rr3.Code)
	}

	// Case 4: SUPERADMIN role bypasses requirement -> 200
	adminToken, _ := tm.GenerateToken("admin_1", "admin@test.local", "Admin", models.RoleSuperAdmin, nil)
	req4 := httptest.NewRequest("GET", "/protected", nil)
	req4.Header.Set("Authorization", "Bearer "+adminToken)
	rr4 := httptest.NewRecorder()
	handler.ServeHTTP(rr4, req4)
	if rr4.Code != http.StatusOK {
		t.Errorf("expected 200 for SUPERADMIN bypass, got %d", rr4.Code)
	}
}
