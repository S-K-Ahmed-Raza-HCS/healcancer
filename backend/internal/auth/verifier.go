package auth

import (
	"errors"
	"strings"

	"github.com/alexedwards/argon2id"
	"golang.org/x/crypto/bcrypt"
)

var (
	ErrUnsupportedHash  = errors.New("unsupported password hash format")
	ErrPasswordMismatch = errors.New("password mismatch")
)

// PasswordVerifier handles verification across both Bcrypt and Argon2id hash formats.
type PasswordVerifier struct {
	argonParams *argon2id.Params
}

// NewPasswordVerifier initializes the dual-verifier with RFC 9106 recommended Argon2id parameters.
func NewPasswordVerifier() *PasswordVerifier {
	return &PasswordVerifier{
		argonParams: &argon2id.Params{
			Memory:      64 * 1024, // 64 MB
			Iterations:  3,
			Parallelism: 4,
			SaltLength:  16,
			KeyLength:   32,
		},
	}
}

// VerifyPassword checks plaintext password against either Bcrypt or Argon2id stored hashes.
func (v *PasswordVerifier) VerifyPassword(plainPassword, hashedPassword string) (bool, error) {
	if hashedPassword == "" || plainPassword == "" {
		return false, ErrPasswordMismatch
	}

	// 1. Staff / Doctor accounts: Argon2 format ($argon2id$ or $argon2i$)
	if strings.HasPrefix(hashedPassword, "$argon2id$") || strings.HasPrefix(hashedPassword, "$argon2i$") {
		match, err := argon2id.ComparePasswordAndHash(plainPassword, hashedPassword)
		if err != nil {
			return false, err
		}
		return match, nil
	}

	// 2. Patient accounts: Bcrypt format ($2a$ or $2b$)
	if strings.HasPrefix(hashedPassword, "$2a$") || strings.HasPrefix(hashedPassword, "$2b$") {
		err := bcrypt.CompareHashAndPassword([]byte(hashedPassword), []byte(plainPassword))
		if err != nil {
			if errors.Is(err, bcrypt.ErrMismatchedHashAndPassword) {
				return false, nil
			}
			return false, err
		}
		return true, nil
	}

	return false, ErrUnsupportedHash
}

// HashPassword creates a new secure password hash using Argon2id.
func (v *PasswordVerifier) HashPassword(plainPassword string) (string, error) {
	return argon2id.CreateHash(plainPassword, v.argonParams)
}
