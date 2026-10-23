package server

import (
	"context"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"healcancer/backend/internal/auth"
	"healcancer/backend/internal/chatbot"
	"healcancer/backend/internal/config"
	"healcancer/backend/internal/database"
	"healcancer/backend/internal/gemini"
	"healcancer/backend/internal/ocr"
	"healcancer/backend/internal/pdf"
	"healcancer/backend/internal/places"
	"healcancer/backend/internal/repository"
	"healcancer/backend/internal/sakhi"
	"healcancer/backend/internal/storage"
)

// Server coordinates HTTP routing, middleware, database connection, and authentication.
type Server struct {
	Router        *chi.Mux
	Config        *config.Config
	DB            *database.DB
	Repo          *repository.Repository
	TokenManager  *auth.TokenManager
	Verifier      *auth.PasswordVerifier
	Authenticator *auth.Authenticator
	PDFService    *pdf.Service
	Storage       storage.Uploader
	SakhiClient   sakhi.Client
	PlacesClient  places.Client
	GeminiClient  gemini.Client
	ChatbotClient chatbot.Client
	OCRClient     ocr.Client
	httpServer    *http.Server
}

// New constructs the server with complete middleware stack and dependencies.
func New(cfg *config.Config, db *database.DB) *Server {
	r := chi.NewRouter()

	repo := repository.New(db.Pool)
	tm := auth.NewTokenManager(cfg.JWTSecret, cfg.JWTExpiry)
	verifier := auth.NewPasswordVerifier()
	authenticator := auth.NewAuthenticator(tm)
	pdfSvc := pdf.NewService()
	storageSvc := storage.NewService(cfg.CloudinaryCloudName, cfg.CloudinaryAPIKey, cfg.CloudinaryAPISecret, "uploads", cfg.Environment)
	sakhiSvc := sakhi.NewService(cfg.SakhiAPIBaseURL, cfg.SakhiAdminEmail, cfg.SakhiAdminPassword, nil)
	placesSvc := places.NewService(cfg.GoogleMapsServerAPIKey, nil)
	geminiSvc := gemini.NewService(cfg.GeminiAPIKey, cfg.GeminiModel, nil)
	chatbotSvc := chatbot.NewService(cfg.OpenAIAPIKey, cfg.OpenAIModel, nil)
	ocrSvc := ocr.NewService(cfg.VisionAPIKey, nil)

	s := &Server{
		Router:        r,
		Config:        cfg,
		DB:            db,
		Repo:          repo,
		TokenManager:  tm,
		Verifier:      verifier,
		Authenticator: authenticator,
		PDFService:    pdfSvc,
		Storage:       storageSvc,
		SakhiClient:   sakhiSvc,
		PlacesClient:  placesSvc,
		GeminiClient:  geminiSvc,
		ChatbotClient: chatbotSvc,
		OCRClient:     ocrSvc,
	}

	s.setupMiddleware()
	s.setupRoutes()

	s.httpServer = &http.Server{
		Addr:         ":" + cfg.Port,
		Handler:      r,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 30 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	return s
}

func (s *Server) setupMiddleware() {
	s.Router.Use(middleware.RequestID)
	s.Router.Use(middleware.RealIP)
	s.Router.Use(middleware.Logger)
	s.Router.Use(middleware.Recoverer)
	s.Router.Use(middleware.Timeout(60 * time.Second))

	// CORS configuration for local development and Caddy reverse proxy
	s.Router.Use(cors.Handler(cors.Options{
		AllowedOrigins:   s.Config.AllowedOrigins,
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type", "X-CSRF-Token", "X-Requested-With"},
		ExposedHeaders:   []string{"Link"},
		AllowCredentials: true,
		MaxAge:           300,
	}))

	// Token extraction middleware across all routes
	s.Router.Use(s.Authenticator.Authenticate)
}

// Start begins listening for incoming HTTP requests.
func (s *Server) Start() error {
	return s.httpServer.ListenAndServe()
}

// Shutdown gracefully stops the server.
func (s *Server) Shutdown(ctx context.Context) error {
	return s.httpServer.Shutdown(ctx)
}
