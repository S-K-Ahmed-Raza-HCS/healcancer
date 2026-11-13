package repository

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/jackc/pgx/v5"
	"healcancer/backend/internal/models"
)

// RegionalAssessmentsFilter defines criteria for querying regional screening assessments.
type RegionalAssessmentsFilter struct {
	Country string
	State   string
	LGA     string
	Program string
	Status  *int
	Bucket  string
	Search  string
	Limit   int
	Offset  int
}

// RegionalDashboardStats contains high-level KPIs for regional coordinators.
type RegionalDashboardStats struct {
	TotalAssessments  int `json:"totalAssessments"`
	TotalNigeria      int `json:"totalNigeria"`
	TotalIndia        int `json:"totalIndia"`
	UrgentHighPending int `json:"urgentHighPending"`
	ContactedCount    int `json:"contactedCount"`
	EscalatedCount    int `json:"escalatedCount"`
	FollowUpScheduled int `json:"followUpScheduled"`
}

// StateBreakdownItem represents aggregated screening metrics per State.
type StateBreakdownItem struct {
	State      string `json:"state"`
	Total      int    `json:"total"`
	HighRisk   int    `json:"highRisk"`
	MediumRisk int    `json:"mediumRisk"`
	LowRisk    int    `json:"lowRisk"`
	Pending    int    `json:"pending"`
	Contacted  int    `json:"contacted"`
	Escalated  int    `json:"escalated"`
	Completed  int    `json:"completed"`
	UniqueLGAs int    `json:"uniqueLgas"`
}

// LGABreakdownItem represents aggregated screening metrics per State + LGA.
type LGABreakdownItem struct {
	State      string `json:"state"`
	LGA        string `json:"lga"`
	Total      int    `json:"total"`
	HighRisk   int    `json:"highRisk"`
	MediumRisk int    `json:"mediumRisk"`
	LowRisk    int    `json:"lowRisk"`
	Pending    int    `json:"pending"`
	Contacted  int    `json:"contacted"`
}

// ProgramBreakdownItem represents screening counts grouped by outreach program tag.
type ProgramBreakdownItem struct {
	Program   string `json:"program"`
	Total     int    `json:"total"`
	HighRisk  int    `json:"highRisk"`
	Contacted int    `json:"contacted"`
}

// RegionalLocationBreakdown aggregates State, LGA, and Program statistics for Regional Admin analytics.
type RegionalLocationBreakdown struct {
	Country              string                 `json:"country"`
	TotalScreenings      int                    `json:"totalScreenings"`
	MissingLocationCount int                    `json:"missingLocationCount"`
	StatesCovered        int                    `json:"statesCovered"`
	LGAsCovered          int                    `json:"lgasCovered"`
	StateStats           []StateBreakdownItem   `json:"stateStats"`
	LGAStats             []LGABreakdownItem     `json:"lgaStats"`
	ProgramStats         []ProgramBreakdownItem `json:"programStats"`
}

func buildRegionalAssessmentsWhere(filter RegionalAssessmentsFilter) (string, []any, int) {
	var whereClauses []string
	var args []any
	argIdx := 1

	if filter.Country != "" && !strings.EqualFold(filter.Country, "ALL") {
		whereClauses = append(whereClauses, fmt.Sprintf(`LOWER("country") = LOWER($%d)`, argIdx))
		args = append(args, filter.Country)
		argIdx++
	}

	if strings.TrimSpace(filter.State) != "" && !strings.EqualFold(filter.State, "ALL") {
		whereClauses = append(whereClauses, fmt.Sprintf(`LOWER(COALESCE("state", '')) = LOWER($%d)`, argIdx))
		args = append(args, strings.TrimSpace(filter.State))
		argIdx++
	}

	if strings.TrimSpace(filter.LGA) != "" && !strings.EqualFold(filter.LGA, "ALL") {
		whereClauses = append(whereClauses, fmt.Sprintf(`LOWER(COALESCE("lga", '')) = LOWER($%d)`, argIdx))
		args = append(args, strings.TrimSpace(filter.LGA))
		argIdx++
	}

	if strings.TrimSpace(filter.Program) != "" && !strings.EqualFold(filter.Program, "ALL") {
		whereClauses = append(whereClauses, fmt.Sprintf(`LOWER(COALESCE("program", '')) = LOWER($%d)`, argIdx))
		args = append(args, strings.TrimSpace(filter.Program))
		argIdx++
	}

	if filter.Status != nil {
		whereClauses = append(whereClauses, fmt.Sprintf(`"status" = $%d`, argIdx))
		args = append(args, *filter.Status)
		argIdx++
	}

	if filter.Bucket != "" && !strings.EqualFold(filter.Bucket, "ALL") {
		whereClauses = append(whereClauses, fmt.Sprintf(`UPPER("bucket") = UPPER($%d)`, argIdx))
		args = append(args, filter.Bucket)
		argIdx++
	}

	if strings.TrimSpace(filter.Search) != "" {
		searchTerm := "%" + strings.TrimSpace(filter.Search) + "%"
		whereClauses = append(whereClauses, fmt.Sprintf(`("name" ILIKE $%d OR "phone" ILIKE $%d OR COALESCE("email", '') ILIKE $%d OR COALESCE("state", '') ILIKE $%d OR COALESCE("lga", '') ILIKE $%d OR COALESCE("program", '') ILIKE $%d)`, argIdx, argIdx, argIdx, argIdx, argIdx, argIdx))
		args = append(args, searchTerm)
		argIdx++
	}

	whereSQL := ""
	if len(whereClauses) > 0 {
		whereSQL = "WHERE " + strings.Join(whereClauses, " AND ")
	}
	return whereSQL, args, argIdx
}

// ListRegionalRiskAssessments retrieves filtered risk assessments for regional coordinators.
func (r *Repository) ListRegionalRiskAssessments(ctx context.Context, filter RegionalAssessmentsFilter) ([]models.RiskAssessment, int, error) {
	whereSQL, args, argIdx := buildRegionalAssessmentsWhere(filter)

	// 1. Get total count
	countQuery := fmt.Sprintf(`SELECT COUNT(*) FROM "RiskAssessment" %s;`, whereSQL)
	var totalCount int
	if err := r.pool.QueryRow(ctx, countQuery, args...).Scan(&totalCount); err != nil {
		return nil, 0, fmt.Errorf("counting regional assessments: %w", err)
	}

	// 2. Fetch paginated rows
	limit := filter.Limit
	if limit <= 0 {
		limit = 20
	}
	offset := filter.Offset
	if offset < 0 {
		offset = 0
	}

	dataQuery := fmt.Sprintf(`
		SELECT "id", "name", "age", "phone", "gender", "answers", "triggerQuestionIds",
		       "bucket", "score", "reasons", "recommendedAction", "email", "country",
		       "state", "lga", "program", "contactNotes", "lastContactedAt", "status", "createdAt", "updatedAt"
		FROM "RiskAssessment"
		%s
		ORDER BY
			CASE
				WHEN "bucket" IN ('HIGH', 'URGENT', 'DANGEROUS') THEN 1
				WHEN "bucket" = 'MEDIUM' THEN 2
				WHEN "bucket" = 'LOW' THEN 3
				ELSE 4
			END ASC,
			"createdAt" DESC
		LIMIT $%d OFFSET $%d;
	`, whereSQL, argIdx, argIdx+1)

	args = append(args, limit, offset)

	rows, err := r.pool.Query(ctx, dataQuery, args...)
	if err != nil {
		return nil, 0, fmt.Errorf("querying regional assessments: %w", err)
	}
	defer rows.Close()

	var assessments []models.RiskAssessment
	for rows.Next() {
		var ra models.RiskAssessment
		if err := rows.Scan(
			&ra.ID, &ra.Name, &ra.Age, &ra.Phone, &ra.Gender, &ra.Answers, &ra.TriggerQuestionIDs,
			&ra.Bucket, &ra.Score, &ra.Reasons, &ra.RecommendedAction, &ra.Email, &ra.Country,
			&ra.State, &ra.LGA, &ra.Program, &ra.ContactNotes, &ra.LastContactedAt, &ra.Status, &ra.CreatedAt, &ra.UpdatedAt,
		); err != nil {
			return nil, 0, fmt.Errorf("scanning regional risk assessment: %w", err)
		}
		assessments = append(assessments, ra)
	}

	if assessments == nil {
		assessments = []models.RiskAssessment{}
	}

	return assessments, totalCount, nil
}

// UpdateRegionalRiskAssessmentStatus updates assessment follow-up status, notes, and contact timestamp.
func (r *Repository) UpdateRegionalRiskAssessmentStatus(ctx context.Context, id string, status int, contactNotes *string, actorID string) (*models.RiskAssessment, error) {
	query := `
		UPDATE "RiskAssessment"
		SET "status" = $1,
		    "contactNotes" = COALESCE($2, "contactNotes"),
		    "lastContactedAt" = CASE WHEN $1 = 1 THEN NOW() ELSE "lastContactedAt" END,
		    "updatedAt" = NOW()
		WHERE "id" = $3
		RETURNING "id", "name", "age", "phone", "gender", "answers", "triggerQuestionIds",
		          "bucket", "score", "reasons", "recommendedAction", "email", "country",
		          "state", "lga", "program", "contactNotes", "lastContactedAt", "status", "createdAt", "updatedAt";
	`

	var ra models.RiskAssessment
	err := r.pool.QueryRow(ctx, query, status, contactNotes, id).Scan(
		&ra.ID, &ra.Name, &ra.Age, &ra.Phone, &ra.Gender, &ra.Answers, &ra.TriggerQuestionIDs,
		&ra.Bucket, &ra.Score, &ra.Reasons, &ra.RecommendedAction, &ra.Email, &ra.Country,
		&ra.State, &ra.LGA, &ra.Program, &ra.ContactNotes, &ra.LastContactedAt, &ra.Status, &ra.CreatedAt, &ra.UpdatedAt,
	)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("updating regional risk assessment: %w", err)
	}

	r.LogAudit("UPDATE", "RiskAssessment", ra.ID, actorID, map[string]any{
		"newStatus":     status,
		"contactNotes":  contactNotes,
		"channel":       "regional_dashboard",
	})

	return &ra, nil
}

// GetRegionalDashboardStats calculates overview KPIs for regional desks.
func (r *Repository) GetRegionalDashboardStats(ctx context.Context, countryScope string) (*RegionalDashboardStats, error) {
	var scopeSQL string
	var args []any
	if countryScope != "" && !strings.EqualFold(countryScope, "ALL") {
		scopeSQL = `WHERE LOWER("country") = LOWER($1)`
		args = append(args, countryScope)
	}

	query := fmt.Sprintf(`
		SELECT 
			COUNT(*) as total,
			COUNT(*) FILTER (WHERE LOWER("country") = 'nigeria') as total_nigeria,
			COUNT(*) FILTER (WHERE LOWER("country") = 'india') as total_india,
			COUNT(*) FILTER (WHERE "bucket" IN ('HIGH', 'URGENT', 'DANGEROUS') AND "status" = 0) as urgent_pending,
			COUNT(*) FILTER (WHERE "status" = 1) as contacted,
			COUNT(*) FILTER (WHERE "status" = 2) as escalated,
			COUNT(*) FILTER (WHERE "status" = 3) as completed
		FROM "RiskAssessment"
		%s;
	`, scopeSQL)

	var stats RegionalDashboardStats
	err := r.pool.QueryRow(ctx, query, args...).Scan(
		&stats.TotalAssessments,
		&stats.TotalNigeria,
		&stats.TotalIndia,
		&stats.UrgentHighPending,
		&stats.ContactedCount,
		&stats.EscalatedCount,
		&stats.FollowUpScheduled,
	)
	if err != nil {
		return nil, fmt.Errorf("fetching regional stats: %w", err)
	}

	return &stats, nil
}

// GetRegionalLocationBreakdown returns state-level, LGA-level, and program-level screening counts.
func (r *Repository) GetRegionalLocationBreakdown(ctx context.Context, countryScope, stateFilter, programFilter string) (*RegionalLocationBreakdown, error) {
	baseFilter := RegionalAssessmentsFilter{
		Country: countryScope,
		Program: programFilter,
	}
	baseWhere, baseArgs, _ := buildRegionalAssessmentsWhere(baseFilter)

	scopeDisplay := countryScope
	if scopeDisplay == "" {
		scopeDisplay = "ALL"
	}

	breakdown := &RegionalLocationBreakdown{
		Country:      scopeDisplay,
		StateStats:   []StateBreakdownItem{},
		LGAStats:     []LGABreakdownItem{},
		ProgramStats: []ProgramBreakdownItem{},
	}

	// 1. State-level aggregation (filtered by country + optional program)
	stateQuery := fmt.Sprintf(`
		SELECT
			COALESCE(NULLIF(TRIM("state"), ''), 'Unspecified') AS state_name,
			COUNT(*) AS total,
			COUNT(*) FILTER (WHERE UPPER("bucket") IN ('HIGH', 'URGENT', 'DANGEROUS')) AS high_risk,
			COUNT(*) FILTER (WHERE UPPER("bucket") = 'MEDIUM') AS medium_risk,
			COUNT(*) FILTER (WHERE UPPER("bucket") = 'LOW') AS low_risk,
			COUNT(*) FILTER (WHERE "status" = 0) AS pending,
			COUNT(*) FILTER (WHERE "status" = 1) AS contacted,
			COUNT(*) FILTER (WHERE "status" = 2) AS escalated,
			COUNT(*) FILTER (WHERE "status" = 3) AS completed,
			COUNT(DISTINCT NULLIF(TRIM("lga"), '')) AS unique_lgas
		FROM "RiskAssessment"
		%s
		GROUP BY state_name
		ORDER BY total DESC, state_name ASC;
	`, baseWhere)

	stateRows, err := r.pool.Query(ctx, stateQuery, baseArgs...)
	if err != nil {
		return nil, fmt.Errorf("aggregating regional state breakdown: %w", err)
	}
	defer stateRows.Close()

	uniqueLGAStates := 0
	for stateRows.Next() {
		var item StateBreakdownItem
		if err := stateRows.Scan(
			&item.State, &item.Total, &item.HighRisk, &item.MediumRisk, &item.LowRisk,
			&item.Pending, &item.Contacted, &item.Escalated, &item.Completed, &item.UniqueLGAs,
		); err != nil {
			return nil, fmt.Errorf("scanning state breakdown: %w", err)
		}
		breakdown.TotalScreenings += item.Total
		if item.State == "Unspecified" {
			breakdown.MissingLocationCount = item.Total
		} else {
			uniqueLGAStates++
		}
		breakdown.StateStats = append(breakdown.StateStats, item)
	}
	breakdown.StatesCovered = uniqueLGAStates

	// 2. LGA-level aggregation (respects optional stateFilter as well)
	lgaFilter := RegionalAssessmentsFilter{
		Country: countryScope,
		State:   stateFilter,
		Program: programFilter,
	}
	lgaWhere, lgaArgs, _ := buildRegionalAssessmentsWhere(lgaFilter)

	lgaQuery := fmt.Sprintf(`
		SELECT
			COALESCE(NULLIF(TRIM("state"), ''), 'Unspecified') AS state_name,
			COALESCE(NULLIF(TRIM("lga"), ''), 'Unspecified') AS lga_name,
			COUNT(*) AS total,
			COUNT(*) FILTER (WHERE UPPER("bucket") IN ('HIGH', 'URGENT', 'DANGEROUS')) AS high_risk,
			COUNT(*) FILTER (WHERE UPPER("bucket") = 'MEDIUM') AS medium_risk,
			COUNT(*) FILTER (WHERE UPPER("bucket") = 'LOW') AS low_risk,
			COUNT(*) FILTER (WHERE "status" = 0) AS pending,
			COUNT(*) FILTER (WHERE "status" = 1) AS contacted
		FROM "RiskAssessment"
		%s
		GROUP BY state_name, lga_name
		ORDER BY total DESC, state_name ASC, lga_name ASC;
	`, lgaWhere)

	lgaRows, err := r.pool.Query(ctx, lgaQuery, lgaArgs...)
	if err != nil {
		return nil, fmt.Errorf("aggregating regional LGA breakdown: %w", err)
	}
	defer lgaRows.Close()

	coveredLGAs := 0
	for lgaRows.Next() {
		var item LGABreakdownItem
		if err := lgaRows.Scan(
			&item.State, &item.LGA, &item.Total, &item.HighRisk, &item.MediumRisk,
			&item.LowRisk, &item.Pending, &item.Contacted,
		); err != nil {
			return nil, fmt.Errorf("scanning LGA breakdown: %w", err)
		}
		if item.LGA != "Unspecified" {
			coveredLGAs++
		}
		breakdown.LGAStats = append(breakdown.LGAStats, item)
	}
	breakdown.LGAsCovered = coveredLGAs

	// 3. Program-level aggregation (filtered by country + optional stateFilter, ignoring programFilter so coordinators see all programs)
	progFilter := RegionalAssessmentsFilter{
		Country: countryScope,
		State:   stateFilter,
	}
	progWhere, progArgs, _ := buildRegionalAssessmentsWhere(progFilter)
	progQuery := fmt.Sprintf(`
		SELECT
			COALESCE(NULLIF(TRIM("program"), ''), 'Direct / Organic') AS program_name,
			COUNT(*) AS total,
			COUNT(*) FILTER (WHERE UPPER("bucket") IN ('HIGH', 'URGENT', 'DANGEROUS')) AS high_risk,
			COUNT(*) FILTER (WHERE "status" = 1) AS contacted
		FROM "RiskAssessment"
		%s
		GROUP BY program_name
		ORDER BY total DESC, program_name ASC;
	`, progWhere)

	progRows, err := r.pool.Query(ctx, progQuery, progArgs...)
	if err != nil {
		return nil, fmt.Errorf("aggregating program breakdown: %w", err)
	}
	defer progRows.Close()

	for progRows.Next() {
		var item ProgramBreakdownItem
		if err := progRows.Scan(&item.Program, &item.Total, &item.HighRisk, &item.Contacted); err != nil {
			return nil, fmt.Errorf("scanning program breakdown: %w", err)
		}
		breakdown.ProgramStats = append(breakdown.ProgramStats, item)
	}

	return breakdown, nil
}
