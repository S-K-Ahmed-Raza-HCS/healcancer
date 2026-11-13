package server_test

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/google/uuid"
	"healcancer/backend/internal/models"
)

func TestRegional_StateLGAProgramFilteringBreakdownAndExport(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	tag := uuid.New().String()[:8]
	progTag := "Outreach-" + tag
	name := "Regional Filter Patient " + tag

	// 1. Submit a Nigeria screening with State=Rivers, LGA=Obio/Akpor, Program=Outreach-<tag>
	payload := fmt.Sprintf(`{
		"name": "%s",
		"age": 49,
		"phone": "+2348011122233",
		"country": "Nigeria",
		"state": "Rivers",
		"lga": "Obio/Akpor",
		"program": "%s",
		"answers": {"q12": "heavy"}
	}`, name, progTag)

	req := httptest.NewRequest(http.MethodPost, "/api/risk-men", bytes.NewBufferString(payload))
	req.Header.Set("Content-Type", "application/json")
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 creating Nigeria risk assessment, got %d: %s", rr.Code, rr.Body.String())
	}

	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "RiskAssessment" WHERE "program" = $1`, progTag)
	})

	// Issue a FOREIGN_ADMIN token scoped to Nigeria
	ngCountry := "Nigeria"
	token, err := srv.TokenManager.GenerateTokenWithCountry(
		"usr_ng_coord_"+tag, nil, "coord_"+tag+"@test.local", "Kenneth Test",
		models.RoleForeignAdmin, nil, false, &ngCountry,
	)
	if err != nil {
		t.Fatalf("failed to generate foreign admin token: %v", err)
	}

	// 2. Filter GET /api/regional/risk-assessments by state, lga, and program
	listURL := fmt.Sprintf("/api/regional/risk-assessments?country=Nigeria&state=Rivers&lga=Obio%%2FAkpor&program=%s", progTag)
	req = httptest.NewRequest(http.MethodGet, listURL, nil)
	req.Header.Set("Authorization", "Bearer "+token)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 from filtered regional list, got %d: %s", rr.Code, rr.Body.String())
	}

	var listResp struct {
		Data  []models.RiskAssessment `json:"data"`
		Total int                     `json:"total"`
	}
	if err := json.Unmarshal(rr.Body.Bytes(), &listResp); err != nil {
		t.Fatalf("failed to unmarshal list response: %v", err)
	}
	if listResp.Total != 1 || len(listResp.Data) != 1 {
		t.Fatalf("expected 1 filtered assessment, got total=%d len=%d", listResp.Total, len(listResp.Data))
	}
	if listResp.Data[0].State == nil || *listResp.Data[0].State != "Rivers" ||
		listResp.Data[0].LGA == nil || *listResp.Data[0].LGA != "Obio/Akpor" ||
		listResp.Data[0].Program == nil || *listResp.Data[0].Program != progTag {
		t.Fatalf("unexpected location/program fields stored: %+v", listResp.Data[0])
	}

	// 3. Query GET /api/regional/location-breakdown?country=Nigeria&state=Rivers&program=...
	bdURL := fmt.Sprintf("/api/regional/location-breakdown?country=Nigeria&state=Rivers&program=%s", progTag)
	req = httptest.NewRequest(http.MethodGet, bdURL, nil)
	req.Header.Set("Authorization", "Bearer "+token)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 from location-breakdown, got %d: %s", rr.Code, rr.Body.String())
	}

	var bdResp struct {
		TotalScreenings int `json:"totalScreenings"`
		StatesCovered   int `json:"statesCovered"`
		LGAsCovered     int `json:"lgasCovered"`
		StateStats      []struct {
			State string `json:"state"`
			Total int    `json:"total"`
		} `json:"stateStats"`
		LGAStats []struct {
			State string `json:"state"`
			LGA   string `json:"lga"`
			Total int    `json:"total"`
		} `json:"lgaStats"`
	}
	if err := json.Unmarshal(rr.Body.Bytes(), &bdResp); err != nil {
		t.Fatalf("failed to decode breakdown JSON: %v", err)
	}
	if bdResp.TotalScreenings != 1 || bdResp.StatesCovered != 1 || bdResp.LGAsCovered != 1 {
		t.Fatalf("unexpected breakdown totals: %+v", bdResp)
	}
	if len(bdResp.LGAStats) != 1 || bdResp.LGAStats[0].LGA != "Obio/Akpor" {
		t.Fatalf("expected Obio/Akpor in lgaStats, got %+v", bdResp.LGAStats)
	}

	// 4. Query GET /api/regional/export?country=Nigeria&state=Rivers&program=...
	exportURL := fmt.Sprintf("/api/regional/export?country=Nigeria&state=Rivers&program=%s", progTag)
	req = httptest.NewRequest(http.MethodGet, exportURL, nil)
	req.Header.Set("Authorization", "Bearer "+token)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 from regional CSV export, got %d: %s", rr.Code, rr.Body.String())
	}
	bodyCSV := rr.Body.String()
	if !strings.Contains(bodyCSV, "Outreach Program") || !strings.Contains(bodyCSV, "Obio/Akpor") || !strings.Contains(bodyCSV, progTag) {
		t.Fatalf("expected CSV headers and Obio/Akpor/program row, got:\n%s", bodyCSV)
	}
}

