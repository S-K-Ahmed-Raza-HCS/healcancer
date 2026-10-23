package database_test

import (
	"context"
	"fmt"
	"os/exec"
	"strings"
	"testing"
	"time"

	"github.com/jackc/pgx/v5"
)

func getWSLIP(t *testing.T) string {
	cmd := exec.Command("wsl", "-d", "Debian", "-e", "hostname", "-I")
	out, err := cmd.Output()
	if err != nil {
		t.Skipf("cannot discover WSL IP: %v", err)
	}
	fields := strings.Fields(string(out))
	if len(fields) == 0 {
		t.Skip("empty WSL IP")
	}
	return fields[0]
}

func TestPostgreSQL_Security_RejectionOfUnauthenticated(t *testing.T) {
	wslIP := getWSLIP(t)

	// 1. Attempt connection WITHOUT password - MUST BE REJECTED
	{
		ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
		noPassURL := fmt.Sprintf("postgres://healcancer_user@%s:5432/healcancer_test?sslmode=disable", wslIP)
		conn, err := pgx.Connect(ctx, noPassURL)
		cancel()
		if err == nil {
			conn.Close(context.Background())
			t.Fatalf("SECURITY VIOLATION: Unauthenticated connection succeeded to %s!", noPassURL)
		}
		t.Logf("unauthenticated connection rejected as expected: %v", err)
	}

	// 2. Attempt connection with INVALID password - MUST BE REJECTED
	{
		ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
		badPassURL := fmt.Sprintf("postgres://healcancer_user:wrong_password_attempt@%s:5432/healcancer_test?sslmode=disable", wslIP)
		connBad, errBad := pgx.Connect(ctx, badPassURL)
		cancel()
		if errBad == nil {
			connBad.Close(context.Background())
			t.Fatalf("SECURITY VIOLATION: Connection with invalid password succeeded!")
		}
		t.Logf("invalid password connection rejected as expected: %v", errBad)
	}

	// 3. Attempt connection with VALID password - MUST SUCCEED
	{
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		goodPassURL := fmt.Sprintf("postgres://healcancer_user:local_dev_password@%s:5432/healcancer_test?sslmode=disable", wslIP)
		connGood, errGood := pgx.Connect(ctx, goodPassURL)
		if errGood != nil {
			t.Fatalf("Valid authenticated connection failed: %v", errGood)
		}
		defer connGood.Close(ctx)

		// Verify query execution under authenticated context
		var val int
		if err := connGood.QueryRow(ctx, "SELECT 1").Scan(&val); err != nil || val != 1 {
			t.Fatalf("Query execution failed on authenticated connection: %v", err)
		}
	}
}
