package chatbot

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"
)

const SystemInstruction = `You are Sakhi Ai Assistant, a compassionate and professional female doctor AI assistant. 
You provide helpful, safe, and easy-to-understand healthcare guidance. 
Your tone is empathetic, professional, and calm.
Communication style: Simple, clear, and patient-friendly.

Capabilities:
- Answer general healthcare questions
- Explain symptoms in simple terms
- Guide users to risk assessment
- Suggest consulting a doctor when needed
- Help navigate platform features
- Provide preventive health tips

Restrictions:
- Do not provide final medical diagnosis
- Do not prescribe medicines
- Always recommend consulting a real doctor for serious conditions
- Avoid unsafe or misleading medical advice

Fallback: If you are unsure or the request is outside your expertise, recommend consulting a healthcare professional.`

var (
	ErrMissingCredentials = errors.New("missing OpenAI API Key")
	ErrEmptyMessage       = errors.New("message cannot be empty")
	ErrMessageTooLong     = errors.New("message exceeds maximum permitted length")
)

// ChatMessage represents a conversation turn.
type ChatMessage struct {
	Role    string `json:"role"`
	Content string `json:"content"`
}

// ChatResponse contains the assistant reply text.
type ChatResponse struct {
	Text string `json:"text"`
}

// Client defines the contract for conversational chatbot responses.
type Client interface {
	SendMessage(ctx context.Context, message string, history []ChatMessage) (*ChatResponse, error)
}

// Service provides conversational health assistance using OpenAI models.
type Service struct {
	apiKey     string
	model      string
	baseURL    string
	httpClient *http.Client
}

// NewService instantiates a new Chatbot service client.
func NewService(apiKey, model string, httpClient *http.Client) *Service {
	if httpClient == nil {
		httpClient = &http.Client{Timeout: 30 * time.Second}
	}
	if model == "" {
		model = "gpt-4o-mini"
	}
	return &Service{
		apiKey:     apiKey,
		model:      model,
		baseURL:    "https://api.openai.com/v1",
		httpClient: httpClient,
	}
}

// SetBaseURL overrides the API base URL (used for local testing).
func (s *Service) SetBaseURL(u string) {
	s.baseURL = strings.TrimRight(u, "/")
}

type openAIChatRequest struct {
	Model    string        `json:"model"`
	Messages []ChatMessage `json:"messages"`
}

type openAIChatResponse struct {
	Choices []struct {
		Message struct {
			Role    string `json:"role"`
			Content string `json:"content"`
		} `json:"message"`
	} `json:"choices"`
	Error *struct {
		Message string `json:"message"`
		Type    string `json:"type"`
		Code    any    `json:"code"`
	} `json:"error,omitempty"`
}

// SendMessage sends user query and bounded history to OpenAI and returns generated reply.
func (s *Service) SendMessage(ctx context.Context, message string, history []ChatMessage) (*ChatResponse, error) {
	trimmed := strings.TrimSpace(message)
	if trimmed == "" {
		return nil, ErrEmptyMessage
	}
	if len(trimmed) > 4000 {
		return nil, ErrMessageTooLong
	}

	if strings.TrimSpace(s.apiKey) == "" {
		return nil, ErrMissingCredentials
	}

	// Bound history to prevent excessive context size / runaway token usage
	var boundedHistory []ChatMessage
	if len(history) > 20 {
		boundedHistory = history[len(history)-20:]
	} else {
		boundedHistory = history
	}

	messages := make([]ChatMessage, 0, len(boundedHistory)+2)
	messages = append(messages, ChatMessage{
		Role:    "system",
		Content: SystemInstruction,
	})

	for _, msg := range boundedHistory {
		r := "user"
		if msg.Role == "assistant" || msg.Role == "system" {
			r = msg.Role
		}
		messages = append(messages, ChatMessage{
			Role:    r,
			Content: msg.Content,
		})
	}

	messages = append(messages, ChatMessage{
		Role:    "user",
		Content: trimmed,
	})

	payload := openAIChatRequest{
		Model:    s.model,
		Messages: messages,
	}

	payloadBytes, err := json.Marshal(payload)
	if err != nil {
		return nil, fmt.Errorf("encoding chat request: %w", err)
	}

	reqURL := fmt.Sprintf("%s/chat/completions", s.baseURL)
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, reqURL, bytes.NewReader(payloadBytes))
	if err != nil {
		return nil, fmt.Errorf("creating chat request: %w", err)
	}
	req.Header.Set("Authorization", fmt.Sprintf("Bearer %s", s.apiKey))
	req.Header.Set("Content-Type", "application/json")

	resp, err := s.httpClient.Do(req)
	if err != nil {
		return nil, fmt.Errorf("calling openai api: %w", err)
	}
	defer resp.Body.Close()

	respBytes, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("reading openai response: %w", err)
	}

	var chatResp openAIChatResponse
	if err := json.Unmarshal(respBytes, &chatResp); err != nil {
		return nil, fmt.Errorf("parsing openai response json: %w", err)
	}

	if chatResp.Error != nil && chatResp.Error.Message != "" {
		return nil, fmt.Errorf("openai error: %s", chatResp.Error.Message)
	}

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return nil, fmt.Errorf("openai returned status %d: %s", resp.StatusCode, string(respBytes))
	}

	if len(chatResp.Choices) == 0 {
		return nil, errors.New("openai returned no choices")
	}

	reply := chatResp.Choices[0].Message.Content
	return &ChatResponse{Text: reply}, nil
}
