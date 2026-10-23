package main

import (
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/alexedwards/argon2id"
	"golang.org/x/crypto/bcrypt"
)

// PasswordVerifier provides unified dual-hash verification across Bcrypt and Argon2id.
type PasswordVerifier struct {
	argonParams *argon2id.Params
}

func NewPasswordVerifier() *PasswordVerifier {
	return &PasswordVerifier{
		argonParams: &argon2id.Params{
			Memory:      64 * 1024, // 64 MB (m=65536)
			Iterations:  3,         // 3 iterations (t=3)
			Parallelism: 4,         // 4 threads (p=4)
			SaltLength:  16,
			KeyLength:   32,
		},
	}
}

func (v *PasswordVerifier) VerifyPassword(hashedPassword, plainPassword string) (bool, error) {
	if hashedPassword == "" || plainPassword == "" {
		return false, errors.New("empty password or hash")
	}

	// 1. Staff / Doctor accounts: Argon2 format ($argon2id$ or $argon2i$)
	if strings.HasPrefix(hashedPassword, "$argon2id$") || strings.HasPrefix(hashedPassword, "$argon2i$") {
		match, err := argon2id.ComparePasswordAndHash(plainPassword, hashedPassword)
		if err != nil {
			return false, fmt.Errorf("argon2 verification failed: %w", err)
		}
		return match, nil
	}

	// 2. Patient accounts: Bcrypt modular crypt format ($2a$, $2b$, $2y$)
	if strings.HasPrefix(hashedPassword, "$2a$") || strings.HasPrefix(hashedPassword, "$2b$") || strings.HasPrefix(hashedPassword, "$2y$") {
		err := bcrypt.CompareHashAndPassword([]byte(hashedPassword), []byte(plainPassword))
		if err != nil {
			if errors.Is(err, bcrypt.ErrMismatchedHashAndPassword) {
				return false, nil
			}
			return false, fmt.Errorf("bcrypt verification failed: %w", err)
		}
		return true, nil
	}

	return false, fmt.Errorf("unrecognized hash algorithm prefix: %s", hashedPassword[:min(len(hashedPassword), 10)])
}

func (v *PasswordVerifier) HashNewPassword(plainPassword string) (string, error) {
	return argon2id.CreateHash(plainPassword, v.argonParams)
}

func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}

func main() {
	verifier := NewPasswordVerifier()

	fmt.Println("=== 1. Cross-Runtime Test: Node.js Generated Hashes -> Go Verifier ===")
	// Node-generated hashes from actual Node.js bcryptjs and argon2 packages:
	nodeBcrypt := "$2b$10$fQkU.AKtQk5H7dwnMjBIJ.Slq0QduuoAiz89s.SZkjZTRmDASLqOW"
	nodeArgon2 := "$argon2id$v=19$m=65536,t=3,p=4$ESa2m6Cu1NChBoFC/AmbGg$S6OZopFyAr/35CyQfZ64gApzG7vEoatQYB+sAMdV63M"
	patientPass := "SyntheticPatientPass123!"
	doctorPass := "SyntheticDoctorPass456!"

	startBcrypt := time.Now()
	bMatch, err := verifier.VerifyPassword(nodeBcrypt, patientPass)
	bDur := time.Since(startBcrypt)
	if err != nil {
		fmt.Printf("Bcrypt verify error: %v\n", err)
	}
	fmt.Printf("[Cross-Runtime] Node Bcrypt Hash Verified in Go: %v (Time: %v)\n", bMatch, bDur)

	startArgon := time.Now()
	aMatch, err := verifier.VerifyPassword(nodeArgon2, doctorPass)
	aDur := time.Since(startArgon)
	if err != nil {
		fmt.Printf("Argon2 verify error: %v\n", err)
	}
	fmt.Printf("[Cross-Runtime] Node Argon2id Hash Verified in Go: %v (Time: %v)\n", aMatch, aDur)

	// Negative check
	wrongMatch, _ := verifier.VerifyPassword(nodeArgon2, "WrongPassword!")
	fmt.Printf("[Negative Test] Wrong password rejected: %v\n", !wrongMatch)

	fmt.Println("\n=== 2. Native Go Password Generation & Self-Verification ===")
	tGen := time.Now()
	newHash, err := verifier.HashNewPassword("NewDoctorPass2026!")
	if err != nil {
		fmt.Printf("Go hash creation error: %v\n", err)
	}
	fmt.Printf("Go Generated Argon2id Hash: %s (Time: %v)\n", newHash, time.Since(tGen))

	tVer := time.Now()
	selfMatch, err := verifier.VerifyPassword(newHash, "NewDoctorPass2026!")
	fmt.Printf("Go Self-Verification: %v (Time: %v)\n", selfMatch, time.Since(tVer))
}
