package places_test

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"healcancer/backend/internal/places"
)

func TestPlaces_MissingCredentials(t *testing.T) {
	svc := places.NewService("", nil)
	ctx := context.Background()

	_, err := svc.SearchNearby(ctx, 12.9716, 77.5946, "both")
	if err != places.ErrMissingCredentials {
		t.Fatalf("expected ErrMissingCredentials, got: %v", err)
	}
}

func TestPlaces_InvalidCoordinates(t *testing.T) {
	svc := places.NewService("fake-key", nil)
	ctx := context.Background()

	testCases := []struct {
		lat float64
		lng float64
	}{
		{95.0, 77.0},
		{-95.0, 77.0},
		{12.0, 195.0},
		{12.0, -195.0},
	}

	for _, tc := range testCases {
		_, err := svc.SearchNearby(ctx, tc.lat, tc.lng, "both")
		if err != places.ErrInvalidLocation {
			t.Errorf("expected ErrInvalidLocation for (%f, %f), got %v", tc.lat, tc.lng, err)
		}
	}
}

func TestPlaces_SuccessfulNearbySearch(t *testing.T) {
	ts := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		q := r.URL.Query()
		if q.Get("key") != "test-api-key" {
			http.Error(w, `{"status":"REQUEST_DENIED","error_message":"bad key"}`, http.StatusOK)
			return
		}

		keyword := q.Get("keyword")
		typeParam := q.Get("type")

		var results []map[string]any

		if strings.Contains(keyword, "hospital") || typeParam == "hospital" {
			results = append(results, map[string]any{
				"place_id": "hosp-1",
				"name":     "Apollo Cancer Hospital",
				"vicinity": "Bannerghatta Road, Bangalore",
				"geometry": map[string]any{
					"location": map[string]float64{"lat": 12.9000, "lng": 77.6000},
				},
				"rating": 4.6,
				"opening_hours": map[string]any{
					"open_now": true,
				},
				"types": []string{"hospital", "health", "point_of_interest"},
			})
		}

		if strings.Contains(keyword, "lab") {
			results = append(results, map[string]any{
				"place_id": "lab-1",
				"name":     "Dr. Lal PathLabs",
				"vicinity": "Jayanagar, Bangalore",
				"geometry": map[string]any{
					"location": map[string]float64{"lat": 12.9200, "lng": 77.5800},
				},
				"rating": 4.2,
				"types":  []string{"laboratory", "health"},
			})
		}

		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(map[string]any{
			"status":  "OK",
			"results": results,
		})
	}))
	defer ts.Close()

	svc := places.NewService("test-api-key", ts.Client())
	svc.SetBaseURL(ts.URL)
	ctx := context.Background()

	resp, err := svc.SearchNearby(ctx, 12.9716, 77.5946, "both")
	if err != nil {
		t.Fatalf("unexpected search error: %v", err)
	}

	if len(resp.Places) != 2 {
		t.Fatalf("expected 2 facilities, got %d", len(resp.Places))
	}

	// Verify distance sorting: closer facility first
	if resp.Places[0].Distance > resp.Places[1].Distance {
		t.Errorf("expected places to be sorted by distance ascending: %f > %f",
			resp.Places[0].Distance, resp.Places[1].Distance)
	}

	// Verify type classification
	foundHospital := false
	foundLab := false
	for _, p := range resp.Places {
		if p.ID == "hosp-1" && p.Type == "hospital" {
			foundHospital = true
		}
		if p.ID == "lab-1" && p.Type == "lab" {
			foundLab = true
		}
	}

	if !foundHospital {
		t.Errorf("expected hospital facility with type 'hospital'")
	}
	if !foundLab {
		t.Errorf("expected lab facility with type 'lab'")
	}
}

func TestPlaces_UpstreamErrors(t *testing.T) {
	tsDenied := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(map[string]any{
			"status":        "REQUEST_DENIED",
			"error_message": "The provided API key is invalid.",
		})
	}))
	defer tsDenied.Close()

	svc := places.NewService("invalid-key", tsDenied.Client())
	svc.SetBaseURL(tsDenied.URL)
	ctx := context.Background()

	_, err := svc.SearchNearby(ctx, 12.9716, 77.5946, "hospital")
	if err == nil {
		t.Fatalf("expected error for REQUEST_DENIED status, got nil")
	}
	if !strings.Contains(err.Error(), "API key is invalid") {
		t.Errorf("expected error message mentioning invalid key, got: %v", err)
	}
}
