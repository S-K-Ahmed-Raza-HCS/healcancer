package gemini

import (
	"bytes"
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"
)

var (
	ErrMissingCredentials = errors.New("missing Gemini API Key")
	ErrEmptyContext       = errors.New("patient context cannot be empty")
	ErrEmptyOCRText       = errors.New("OCR text cannot be empty")
)

// TrendsData models historical wellness stability indicators.
type TrendsData struct {
	HealthScore []float64 `json:"healthScore"`
	Dates       []string  `json:"dates"`
}

// ReportAnalysisResult represents the simple, empathetic clinical summary for patients.
type ReportAnalysisResult struct {
	Summary      string     `json:"summary"`
	Issues       []string   `json:"issues"`
	Improvements []string   `json:"improvements"`
	RiskLevel    string     `json:"riskLevel"`
	NextSteps    []string   `json:"nextSteps"`
	Trends       TrendsData `json:"trends"`
}

// HistoryAnalysisResult represents extracted entities from OCR medical documents.
type HistoryAnalysisResult struct {
	Summary              string           `json:"summary"`
	DrugExtracts         []map[string]any `json:"drugExtracts"`
	DiagnosticProcedures []map[string]any `json:"diagnosticProcedures"`
	SurgicalRadiation    []map[string]any `json:"surgicalRadiation"`
}

// MedicalDocumentAnalysisResult represents extracted drug names, diagnostic procedures,
// and surgical/radiation therapies from patient reports and prescriptions.
type MedicalDocumentAnalysisResult struct {
	DrugExtracts         []string `json:"drugExtracts"`
	DiagnosticProcedures []string `json:"diagnosticProcedures"`
	SurgicalRadiation    []string `json:"surgicalRadiation"`
}

// Client defines the contract for Gemini AI clinical workflows.
type Client interface {
	AnalyzeReports(ctx context.Context, patientContext map[string]any) (*ReportAnalysisResult, error)
	AnalyzeHistory(ctx context.Context, ocrText string) (*HistoryAnalysisResult, error)
	AnalyzeMedicalDocuments(ctx context.Context, fileData []byte, mimeType string) (*MedicalDocumentAnalysisResult, error)
}

// Service provides generative clinical analysis using Google Gemini.
type Service struct {
	apiKey     string
	model      string
	baseURL    string
	httpClient *http.Client
}

// NewService instantiates a new Gemini generative service client.
func NewService(apiKey, model string, httpClient *http.Client) *Service {
	if httpClient == nil {
		httpClient = &http.Client{Timeout: 30 * time.Second}
	}
	if model == "" {
		model = "gemini-2.0-flash"
	}
	return &Service{
		apiKey:     apiKey,
		model:      model,
		baseURL:    "https://generativelanguage.googleapis.com/v1beta",
		httpClient: httpClient,
	}
}

// SetBaseURL overrides the endpoint URL (used for local test mocking).
func (s *Service) SetBaseURL(u string) {
	s.baseURL = strings.TrimRight(u, "/")
}

type geminiInlineData struct {
	MimeType string `json:"mimeType"`
	Data     string `json:"data"`
}

type geminiPart struct {
	Text       string            `json:"text,omitempty"`
	InlineData *geminiInlineData `json:"inlineData,omitempty"`
}

type geminiContent struct {
	Parts []geminiPart `json:"parts"`
}

type geminiRequest struct {
	Contents []geminiContent `json:"contents"`
}

type geminiCandidate struct {
	Content struct {
		Parts []geminiPart `json:"parts"`
	} `json:"content"`
}

type geminiResponse struct {
	Candidates []geminiCandidate `json:"candidates"`
	Error      *struct {
		Code    int    `json:"code"`
		Message string `json:"message"`
		Status  string `json:"status"`
	} `json:"error,omitempty"`
}

func (s *Service) generateContent(ctx context.Context, prompt string) (string, error) {
	return s.generateContentWithParts(ctx, []geminiPart{{Text: prompt}})
}

func (s *Service) generateContentWithParts(ctx context.Context, parts []geminiPart) (string, error) {
	if strings.TrimSpace(s.apiKey) == "" {
		return "", ErrMissingCredentials
	}

	endpoint := fmt.Sprintf("%s/models/%s:generateContent?key=%s", s.baseURL, s.model, s.apiKey)

	reqPayload := geminiRequest{
		Contents: []geminiContent{
			{Parts: parts},
		},
	}

	payloadBytes, err := json.Marshal(reqPayload)
	if err != nil {
		return "", fmt.Errorf("encoding gemini request: %w", err)
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, endpoint, bytes.NewReader(payloadBytes))
	if err != nil {
		return "", fmt.Errorf("creating gemini request: %w", err)
	}
	req.Header.Set("Content-Type", "application/json")

	resp, err := s.httpClient.Do(req)
	if err != nil {
		return "", fmt.Errorf("executing gemini request: %w", err)
	}
	defer resp.Body.Close()

	respBytes, err := io.ReadAll(resp.Body)
	if err != nil {
		return "", fmt.Errorf("reading gemini response body: %w", err)
	}

	var gResp geminiResponse
	if err := json.Unmarshal(respBytes, &gResp); err != nil {
		return "", fmt.Errorf("parsing gemini response json: %w", err)
	}

	if gResp.Error != nil && gResp.Error.Message != "" {
		return "", fmt.Errorf("gemini api error (%d): %s", gResp.Error.Code, gResp.Error.Message)
	}

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return "", fmt.Errorf("gemini api returned status %d: %s", resp.StatusCode, string(respBytes))
	}

	if len(gResp.Candidates) == 0 || len(gResp.Candidates[0].Content.Parts) == 0 {
		return "", errors.New("gemini returned no content candidates")
	}

	return gResp.Candidates[0].Content.Parts[0].Text, nil
}

func cleanJSONMarkdown(raw string) string {
	cleaned := strings.TrimSpace(raw)
	if strings.HasPrefix(cleaned, "```json") {
		cleaned = strings.TrimPrefix(cleaned, "```json")
	} else if strings.HasPrefix(cleaned, "```") {
		cleaned = strings.TrimPrefix(cleaned, "```")
	}
	if strings.HasSuffix(cleaned, "```") {
		cleaned = strings.TrimSuffix(cleaned, "```")
	}
	return strings.TrimSpace(cleaned)
}

// AnalyzeReports generates simple, empathetic non-medical summaries of a patient's medical journey.
func (s *Service) AnalyzeReports(ctx context.Context, patientContext map[string]any) (*ReportAnalysisResult, error) {
	if len(patientContext) == 0 {
		return nil, ErrEmptyContext
	}

	contextJSON, err := json.Marshal(patientContext)
	if err != nil {
		return nil, fmt.Errorf("encoding patient context: %w", err)
	}

	prompt := fmt.Sprintf(`
You are an oncology assistant helping a patient understand their medical journey.
Context: %s

Please analyze this patient's medical history and provide a summary in simple, empathetic, non-medical language.

Respond STRICTLY in the following JSON format:
{
  "summary": "A 2-3 sentence reassuring summary of the current health state.",
  "issues": ["List of 2-3 key issues detected, translated to simple terms"],
  "improvements": ["List of 2-3 areas that are improving or need focus"],
  "riskLevel": "LOW",
  "nextSteps": ["List of 2-3 actionable next steps for the patient"],
  "trends": {
    "healthScore": [80, 85],
    "dates": ["YYYY-MM-DD", "YYYY-MM-DD"]
  }
}

The healthScore should be a number from 0 to 100 representing overall health stability based on the timeline of reports.
Ensure the riskLevel matches the latest clinical findings (LOW, MEDIUM, or HIGH).
If there are no reports, base the analysis on the initial risk assessment.
Output ONLY valid JSON.
`, string(contextJSON))

	rawText, err := s.generateContent(ctx, prompt)
	if err != nil {
		return nil, err
	}

	cleanedJSON := cleanJSONMarkdown(rawText)
	var result ReportAnalysisResult
	if err := json.Unmarshal([]byte(cleanedJSON), &result); err != nil {
		return nil, fmt.Errorf("parsing gemini report analysis JSON: %w (raw output: %s)", err, rawText)
	}

	if result.RiskLevel == "" {
		result.RiskLevel = "MEDIUM"
	}

	return &result, nil
}

// AnalyzeHistory extracts drug regimens, diagnostic procedures, and surgical radiation records from OCR text.
func (s *Service) AnalyzeHistory(ctx context.Context, ocrText string) (*HistoryAnalysisResult, error) {
	if strings.TrimSpace(ocrText) == "" {
		return nil, ErrEmptyOCRText
	}

	prompt := fmt.Sprintf(`
Analyze the following medical text (OCR extraction from patient documents) and extract the following entities into a rigidly structured JSON format:
1. "summary": A professional 3-4 sentence clinical summary of the patient's condition, key history, and current plan.
2. "drugExtracts": Array of objects { "name": string, "dosage": string, "frequency": string, "duration": string }.
3. "diagnosticProcedures": Array of objects { "testName": string, "result": string, "date": string }.
4. "surgicalRadiation": Array of objects { "procedure": string, "date": string, "notes": string }.

If a field is missing, use null or empty string. Do not hallucinate.

Text to analyze:
"%s"

Output ONLY valid JSON.
`, ocrText)

	rawText, err := s.generateContent(ctx, prompt)
	if err != nil {
		return nil, err
	}

	cleanedJSON := cleanJSONMarkdown(rawText)
	var result HistoryAnalysisResult
	if err := json.Unmarshal([]byte(cleanedJSON), &result); err != nil {
		return nil, fmt.Errorf("parsing gemini history analysis JSON: %w (raw output: %s)", err, rawText)
	}

	if result.DrugExtracts == nil {
		result.DrugExtracts = []map[string]any{}
	}
	if result.DiagnosticProcedures == nil {
		result.DiagnosticProcedures = []map[string]any{}
	}
	if result.SurgicalRadiation == nil {
		result.SurgicalRadiation = []map[string]any{}
	}
	if result.Summary == "" {
		result.Summary = "No summary generated."
	}

	return &result, nil
}

// AnalyzeMedicalDocuments analyzes raw document image/PDF bytes and extracts drug findings,
// diagnostic procedures, and surgical/radiation treatments.
func (s *Service) AnalyzeMedicalDocuments(ctx context.Context, fileData []byte, mimeType string) (*MedicalDocumentAnalysisResult, error) {
	prompt := `
Analyze the provided medical documents (prescriptions, reports, etc.).
Extract and categorize the findings into these three specific categories:

1. All Drug extract/ Chemo drugs (List all medication names found)
2. Diagnostic procedures (List tests, scans, or diagnostic procedures mentioned)
3. Radiation/surgical (List any radiation therapies or surgical procedures mentioned)

Return the result ONLY as a VALID JSON object with the following structure:
{
  "drugExtracts": ["drug1", "drug2"],
  "diagnosticProcedures": ["biopsy", "CT scan"],
  "surgicalRadiation": ["mastectomy", "radiation therapy"]
}

If a category has no findings, return an empty array for it. Do not include markdown code blocks or explanations, just the raw JSON string.
`

	parts := []geminiPart{{Text: prompt}}
	if len(fileData) > 0 {
		if mimeType == "" {
			mimeType = "image/jpeg"
		}
		b64 := base64.StdEncoding.EncodeToString(fileData)
		parts = append(parts, geminiPart{
			InlineData: &geminiInlineData{
				MimeType: mimeType,
				Data:     b64,
			},
		})
	}

	rawText, err := s.generateContentWithParts(ctx, parts)
	if err != nil {
		return nil, err
	}

	cleanedJSON := cleanJSONMarkdown(rawText)
	var result MedicalDocumentAnalysisResult
	if err := json.Unmarshal([]byte(cleanedJSON), &result); err != nil {
		return nil, fmt.Errorf("parsing gemini medical documents analysis JSON: %w (raw output: %s)", err, rawText)
	}

	if result.DrugExtracts == nil {
		result.DrugExtracts = []string{}
	}
	if result.DiagnosticProcedures == nil {
		result.DiagnosticProcedures = []string{}
	}
	if result.SurgicalRadiation == nil {
		result.SurgicalRadiation = []string{}
	}

	return &result, nil
}
