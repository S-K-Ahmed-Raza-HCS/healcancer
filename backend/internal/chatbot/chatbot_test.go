package chatbot_test

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"healcancer/backend/internal/chatbot"
)

func TestChatbot_Validation(t *testing.T) {
	svc := chatbot.NewService("fake-key", "gpt-4o-mini", nil)
	ctx := context.Background()

	// 1. Empty message
	_, err := svc.SendMessage(ctx, "   ", nil)
	if err != chatbot.ErrEmptyMessage {
		t.Errorf("expected ErrEmptyMessage, got %v", err)
	}

	// 2. Too long message
	longMsg := strings.Repeat("A", 4001)
	_, err = svc.SendMessage(ctx, longMsg, nil)
	if err != chatbot.ErrMessageTooLong {
		t.Errorf("expected ErrMessageTooLong, got %v", err)
	}

	// 3. Missing API key
	noKeySvc := chatbot.NewService("", "", nil)
	_, err = noKeySvc.SendMessage(ctx, "Hello", nil)
	if err != chatbot.ErrMissingCredentials {
		t.Errorf("expected ErrMissingCredentials, got %v", err)
	}
}

func TestChatbot_SuccessfulConversation(t *testing.T) {
	ts := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("Authorization") != "Bearer test-openai-key" {
			http.Error(w, `{"error":{"message":"Invalid API key"}}`, http.StatusUnauthorized)
			return
		}

		var req struct {
			Model    string `json:"model"`
			Messages []struct {
				Role    string `json:"role"`
				Content string `json:"content"`
			} `json:"messages"`
		}
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			http.Error(w, "bad request", http.StatusBadRequest)
			return
		}

		// Verify system instruction is first
		if len(req.Messages) == 0 || req.Messages[0].Role != "system" {
			t.Errorf("expected system message to be first")
		}

		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(map[string]any{
			"choices": []map[string]any{
				{
					"message": map[string]string{
						"role":    "assistant",
						"content": "Hello! I am Sakhi. How can I help you understand your symptoms today?",
					},
				},
			},
		})
	}))
	defer ts.Close()

	svc := chatbot.NewService("test-openai-key", "gpt-4o-mini", ts.Client())
	svc.SetBaseURL(ts.URL)
	ctx := context.Background()

	history := []chatbot.ChatMessage{
		{Role: "user", Content: "Hi"},
		{Role: "assistant", Content: "Welcome back"},
	}

	resp, err := svc.SendMessage(ctx, "I feel fatigued", history)
	if err != nil {
		t.Fatalf("unexpected chatbot error: %v", err)
	}

	if !strings.Contains(resp.Text, "Sakhi") {
		t.Errorf("expected assistant response, got '%s'", resp.Text)
	}
}

func TestChatbot_UpstreamErrors(t *testing.T) {
	ts500 := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		http.Error(w, `{"error":{"message":"Server is currently overloaded"}}`, http.StatusServiceUnavailable)
	}))
	defer ts500.Close()

	svc := chatbot.NewService("test-key", "gpt-4o-mini", ts500.Client())
	svc.SetBaseURL(ts500.URL)
	ctx := context.Background()

	_, err := svc.SendMessage(ctx, "Is this cancer?", nil)
	if err == nil {
		t.Fatalf("expected error on 503 response, got nil")
	}
	if !strings.Contains(err.Error(), "overloaded") {
		t.Errorf("expected error message to contain 'overloaded', got: %v", err)
	}
}
