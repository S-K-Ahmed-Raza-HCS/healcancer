package places

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"math"
	"net/http"
	"net/url"
	"sort"
	"strings"
	"time"
)

var (
	ErrMissingCredentials = errors.New("missing Google Maps API Key")
	ErrInvalidLocation    = errors.New("invalid location coordinates")
)

// Location models latitude and longitude coordinates.
type Location struct {
	Lat float64 `json:"lat"`
	Lng float64 `json:"lng"`
}

// PlaceItem represents a medical facility returned to the client.
type PlaceItem struct {
	ID       string   `json:"id"`
	Name     string   `json:"name"`
	Address  string   `json:"address"`
	Location Location `json:"location"`
	Rating   float64  `json:"rating"`
	OpenNow  *bool    `json:"openNow"`
	Distance float64  `json:"distance"`
	Type     string   `json:"type"`
}

// PlacesResponse wraps the list of nearby facilities.
type PlacesResponse struct {
	Places []PlaceItem `json:"places"`
}

// Client defines the interface for searching nearby medical facilities.
type Client interface {
	SearchNearby(ctx context.Context, lat, lng float64, placeType string) (*PlacesResponse, error)
}

// Service queries the Google Places API for nearby healthcare providers.
type Service struct {
	apiKey     string
	baseURL    string
	httpClient *http.Client
}

// NewService creates a new Google Places service client.
func NewService(apiKey string, httpClient *http.Client) *Service {
	if httpClient == nil {
		httpClient = &http.Client{Timeout: 15 * time.Second}
	}
	return &Service{
		apiKey:     apiKey,
		baseURL:    "https://maps.googleapis.com/maps/api/place/nearbysearch/json",
		httpClient: httpClient,
	}
}

// SetBaseURL overrides the API endpoint (used primarily in automated tests).
func (s *Service) SetBaseURL(u string) {
	s.baseURL = u
}

// Haversine calculates great-circle distance between two points in kilometers.
func getDistanceInKm(lat1, lon1, lat2, lon2 float64) float64 {
	const R = 6371.0 // Radius of Earth in km
	dLat := (lat2 - lat1) * (math.Pi / 180.0)
	dLon := (lon2 - lon1) * (math.Pi / 180.0)
	a := math.Sin(dLat/2.0)*math.Sin(dLat/2.0) +
		math.Cos(lat1*(math.Pi/180.0))*math.Cos(lat2*(math.Pi/180.0))*
			math.Sin(dLon/2.0)*math.Sin(dLon/2.0)
	c := 2.0 * math.Atan2(math.Sqrt(a), math.Sqrt(1.0-a))
	return R * c
}

type googlePlaceResult struct {
	PlaceID          string `json:"place_id"`
	Name             string `json:"name"`
	Vicinity         string `json:"vicinity"`
	FormattedAddress string `json:"formatted_address"`
	Geometry         struct {
		Location struct {
			Lat float64 `json:"lat"`
			Lng float64 `json:"lng"`
		} `json:"location"`
	} `json:"geometry"`
	Rating       float64 `json:"rating"`
	OpeningHours *struct {
		OpenNow *bool `json:"open_now"`
	} `json:"opening_hours"`
	Types []string `json:"types"`
}

type googlePlacesAPIResponse struct {
	Status       string              `json:"status"`
	ErrorMessage string              `json:"error_message,omitempty"`
	Results      []googlePlaceResult `json:"results"`
}

func determineType(place googlePlaceResult, defaultType string) string {
	nameLower := strings.ToLower(place.Name)
	var typeList []string
	for _, t := range place.Types {
		typeList = append(typeList, strings.ToLower(t))
	}

	isHospital := containsAny(typeList, "hospital", "health") ||
		strings.Contains(nameLower, "hospital") ||
		strings.Contains(nameLower, "clinic")
	isLab := containsAny(typeList, "laboratory") ||
		strings.Contains(nameLower, "lab") ||
		strings.Contains(nameLower, "diagnostic")

	if defaultType == "hospital" {
		if isHospital {
			return "hospital"
		}
		return "lab"
	}
	if isLab {
		return "lab"
	}
	return "hospital"
}

func containsAny(slice []string, targets ...string) bool {
	for _, item := range slice {
		for _, target := range targets {
			if strings.Contains(item, target) {
				return true
			}
		}
	}
	return false
}

// SearchNearby queries Google Places API for hospitals and/or laboratories within 10 km.
func (s *Service) SearchNearby(ctx context.Context, lat, lng float64, placeType string) (*PlacesResponse, error) {
	if math.IsNaN(lat) || math.IsInf(lat, 0) || math.IsNaN(lng) || math.IsInf(lng, 0) ||
		lat < -90.0 || lat > 90.0 || lng < -180.0 || lng > 180.0 {
		return nil, ErrInvalidLocation
	}

	if strings.TrimSpace(s.apiKey) == "" {
		return nil, ErrMissingCredentials
	}

	if placeType == "" {
		placeType = "both"
	}

	fetchPlaces := func(params map[string]string) ([]googlePlaceResult, error) {
		reqURL, err := url.Parse(s.baseURL)
		if err != nil {
			return nil, fmt.Errorf("parsing places url: %w", err)
		}

		q := reqURL.Query()
		q.Set("location", fmt.Sprintf("%f,%f", lat, lng))
		q.Set("radius", "10000")
		q.Set("key", s.apiKey)
		for k, v := range params {
			q.Set(k, v)
		}
		reqURL.RawQuery = q.Encode()

		req, err := http.NewRequestWithContext(ctx, http.MethodGet, reqURL.String(), nil)
		if err != nil {
			return nil, fmt.Errorf("creating places request: %w", err)
		}

		resp, err := s.httpClient.Do(req)
		if err != nil {
			return nil, fmt.Errorf("fetching places upstream: %w", err)
		}
		defer resp.Body.Close()

		if resp.StatusCode < 200 || resp.StatusCode >= 300 {
			return nil, fmt.Errorf("upstream places error status %d", resp.StatusCode)
		}

		var apiResp googlePlacesAPIResponse
		if err := json.NewDecoder(resp.Body).Decode(&apiResp); err != nil {
			return nil, fmt.Errorf("decoding places response: %w", err)
		}

		switch apiResp.Status {
		case "OK", "ZERO_RESULTS":
			return apiResp.Results, nil
		default:
			msg := apiResp.ErrorMessage
			if msg == "" {
				msg = fmt.Sprintf("Google Places API status: %s", apiResp.Status)
			}
			return nil, errors.New(msg)
		}
	}

	resultsMap := make(map[string]PlaceItem)

	// Fetch hospitals if requested
	if placeType == "hospital" || placeType == "both" {
		hResults1, err1 := fetchPlaces(map[string]string{"keyword": "hospital clinic medical"})
		if err1 == nil {
			for _, p := range hResults1 {
				if p.PlaceID != "" && (p.Geometry.Location.Lat != 0 || p.Geometry.Location.Lng != 0) {
					dist := getDistanceInKm(lat, lng, p.Geometry.Location.Lat, p.Geometry.Location.Lng)
					addr := p.Vicinity
					if addr == "" {
						addr = p.FormattedAddress
					}
					if addr == "" {
						addr = "Address not available"
					}
					var openNow *bool
					if p.OpeningHours != nil {
						openNow = p.OpeningHours.OpenNow
					}
					resultsMap[p.PlaceID] = PlaceItem{
						ID:       p.PlaceID,
						Name:     p.Name,
						Address:  addr,
						Location: Location{Lat: p.Geometry.Location.Lat, Lng: p.Geometry.Location.Lng},
						Rating:   p.Rating,
						OpenNow:  openNow,
						Distance: dist,
						Type:     determineType(p, "hospital"),
					}
				}
			}
		}

		hResults2, err2 := fetchPlaces(map[string]string{"type": "hospital"})
		if err2 == nil {
			for _, p := range hResults2 {
				if p.PlaceID != "" && (p.Geometry.Location.Lat != 0 || p.Geometry.Location.Lng != 0) {
					if _, exists := resultsMap[p.PlaceID]; !exists {
						dist := getDistanceInKm(lat, lng, p.Geometry.Location.Lat, p.Geometry.Location.Lng)
						addr := p.Vicinity
						if addr == "" {
							addr = p.FormattedAddress
						}
						if addr == "" {
							addr = "Address not available"
						}
						var openNow *bool
						if p.OpeningHours != nil {
							openNow = p.OpeningHours.OpenNow
						}
						resultsMap[p.PlaceID] = PlaceItem{
							ID:       p.PlaceID,
							Name:     p.Name,
							Address:  addr,
							Location: Location{Lat: p.Geometry.Location.Lat, Lng: p.Geometry.Location.Lng},
							Rating:   p.Rating,
							OpenNow:  openNow,
							Distance: dist,
							Type:     determineType(p, "hospital"),
						}
					}
				}
			}
		}

		if err1 != nil && err2 != nil {
			return nil, err1
		}
	}

	// Fetch laboratories if requested
	if placeType == "laboratory" || placeType == "lab" || placeType == "both" {
		lResults, err := fetchPlaces(map[string]string{"keyword": "lab laboratory diagnostics"})
		if err == nil {
			for _, p := range lResults {
				if p.PlaceID != "" && (p.Geometry.Location.Lat != 0 || p.Geometry.Location.Lng != 0) {
					if _, exists := resultsMap[p.PlaceID]; !exists {
						dist := getDistanceInKm(lat, lng, p.Geometry.Location.Lat, p.Geometry.Location.Lng)
						addr := p.Vicinity
						if addr == "" {
							addr = p.FormattedAddress
						}
						if addr == "" {
							addr = "Address not available"
						}
						var openNow *bool
						if p.OpeningHours != nil {
							openNow = p.OpeningHours.OpenNow
						}
						resultsMap[p.PlaceID] = PlaceItem{
							ID:       p.PlaceID,
							Name:     p.Name,
							Address:  addr,
							Location: Location{Lat: p.Geometry.Location.Lat, Lng: p.Geometry.Location.Lng},
							Rating:   p.Rating,
							OpenNow:  openNow,
							Distance: dist,
							Type:     determineType(p, "lab"),
						}
					}
				}
			}
		} else if len(resultsMap) == 0 {
			return nil, err
		}
	}

	var placesList []PlaceItem
	for _, item := range resultsMap {
		placesList = append(placesList, item)
	}

	// Sort by distance ascending
	sort.Slice(placesList, func(i, j int) bool {
		return placesList[i].Distance < placesList[j].Distance
	})

	if placesList == nil {
		placesList = []PlaceItem{}
	}

	return &PlacesResponse{Places: placesList}, nil
}
