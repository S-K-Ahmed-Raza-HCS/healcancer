package server

import (
	"bytes"
	"encoding/csv"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"
)

func sendJSONError(w http.ResponseWriter, status int, message string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(map[string]interface{}{
		"success": false,
		"error":   message,
	})
}

func parseTimeField(s string) time.Time {
	if s == "" {
		return time.Now().UTC()
	}
	formats := []string{
		time.RFC3339Nano,
		time.RFC3339,
		"2006-01-02T15:04:05.999999",
		"2006-01-02T15:04:05",
		"2006-01-02 15:04:05.999999-07",
		"2006-01-02 15:04:05.999999",
		"2006-01-02 15:04:05",
		"2006-01-02",
	}
	for _, f := range formats {
		if t, err := time.Parse(f, s); err == nil {
			return t.UTC()
		}
	}
	return time.Now().UTC()
}

func strToPtr(s string) *string {
	if s == "" {
		return nil
	}
	return &s
}

// ------------------- BLOGS EXPORT & IMPORT -------------------

func (s *Server) handleBlogsExport(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	rows, err := s.DB.Pool.Query(ctx, `
		SELECT "id", "title", "slug", "content"::text, "status", "isFeatured",
		       COALESCE("authorId", ''), COALESCE("approvedBy", ''), COALESCE("rejectionReason", ''),
		       COALESCE("featuredImage", ''), COALESCE("featuredImageAlt", ''),
		       COALESCE("blogAuthorId", ''), COALESCE("reviewerId", ''),
		       COALESCE("seoTitle", ''), COALESCE("seoDescription", ''), COALESCE("seoKeywords", ''),
		       COALESCE("directSummary", ''), COALESCE("structuredData", ''),
		       COALESCE("originalBlogId", ''), "createdAt", "updatedAt"
		FROM "Blog"
		ORDER BY "createdAt" ASC;
	`)
	if err != nil {
		sendJSONError(w, http.StatusInternalServerError, fmt.Sprintf("Querying blogs: %v", err))
		return
	}
	defer rows.Close()

	var buf bytes.Buffer
	writer := csv.NewWriter(&buf)

	headers := []string{
		"id", "title", "slug", "content", "status", "isFeatured",
		"authorId", "approvedBy", "rejectionReason", "featuredImage", "featuredImageAlt",
		"blogAuthorId", "reviewerId", "seoTitle", "seoDescription", "seoKeywords",
		"directSummary", "structuredData", "originalBlogId", "createdAt", "updatedAt",
	}
	if err := writer.Write(headers); err != nil {
		sendJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}

	for rows.Next() {
		var id, title, slug, content, status, authorId, approvedBy, rejReason string
		var featImg, featImgAlt, blogAuthorId, reviewerId, seoTitle, seoDesc, seoKw string
		var dirSum, structData, origBlogId string
		var isFeatured bool
		var createdAt, updatedAt time.Time

		err := rows.Scan(
			&id, &title, &slug, &content, &status, &isFeatured,
			&authorId, &approvedBy, &rejReason, &featImg, &featImgAlt,
			&blogAuthorId, &reviewerId, &seoTitle, &seoDesc, &seoKw,
			&dirSum, &structData, &origBlogId, &createdAt, &updatedAt,
		)
		if err != nil {
			sendJSONError(w, http.StatusInternalServerError, fmt.Sprintf("Scanning blog row: %v", err))
			return
		}

		featStr := "false"
		if isFeatured {
			featStr = "true"
		}

		record := []string{
			id, title, slug, content, status, featStr,
			authorId, approvedBy, rejReason, featImg, featImgAlt,
			blogAuthorId, reviewerId, seoTitle, seoDesc, seoKw,
			dirSum, structData, origBlogId,
			createdAt.Format(time.RFC3339Nano),
			updatedAt.Format(time.RFC3339Nano),
		}
		if err := writer.Write(record); err != nil {
			sendJSONError(w, http.StatusInternalServerError, err.Error())
			return
		}
	}
	writer.Flush()

	w.Header().Set("Content-Type", "text/csv; charset=utf-8")
	w.Header().Set("Content-Disposition", `attachment; filename="blogs.csv"`)
	w.WriteHeader(http.StatusOK)
	w.Write(buf.Bytes())
}

func (s *Server) handleBlogsImport(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	var csvReader *csv.Reader

	if strings.Contains(r.Header.Get("Content-Type"), "multipart/form-data") {
		if err := r.ParseMultipartForm(32 << 20); err != nil {
			sendJSONError(w, http.StatusBadRequest, fmt.Sprintf("Parsing form: %v", err))
			return
		}
		file, _, err := r.FormFile("file")
		if err != nil {
			sendJSONError(w, http.StatusBadRequest, fmt.Sprintf("Retrieving file: %v", err))
			return
		}
		defer file.Close()
		csvReader = csv.NewReader(file)
	} else {
		csvReader = csv.NewReader(r.Body)
	}

	csvReader.FieldsPerRecord = -1
	csvReader.LazyQuotes = true

	headers, err := csvReader.Read()
	if err != nil {
		sendJSONError(w, http.StatusBadRequest, fmt.Sprintf("Reading headers: %v", err))
		return
	}
	headerMap := make(map[string]int)
	for i, h := range headers {
		headerMap[strings.TrimSpace(h)] = i
	}

	getVal := func(record []string, col string) string {
		if idx, ok := headerMap[col]; ok && idx < len(record) {
			return record[idx]
		}
		return ""
	}

	// Fetch a default user id/clerkId for fallback
	var fallbackClerkID string
	_ = s.DB.Pool.QueryRow(ctx, `SELECT "clerkId" FROM "User" WHERE "role"::text IN ('SUPERADMIN', 'ADMIN') AND "clerkId" IS NOT NULL LIMIT 1;`).Scan(&fallbackClerkID)
	if fallbackClerkID == "" {
		_ = s.DB.Pool.QueryRow(ctx, `SELECT "clerkId" FROM "User" WHERE "clerkId" IS NOT NULL LIMIT 1;`).Scan(&fallbackClerkID)
	}

	tx, err := s.DB.Pool.Begin(ctx)
	if err != nil {
		sendJSONError(w, http.StatusInternalServerError, fmt.Sprintf("Starting tx: %v", err))
		return
	}
	defer tx.Rollback(ctx)

	upsertQuery := `
		INSERT INTO "Blog" (
			"id", "title", "slug", "content", "status", "isFeatured",
			"authorId", "approvedBy", "rejectionReason", "featuredImage", "featuredImageAlt",
			"blogAuthorId", "reviewerId", "seoTitle", "seoDescription", "seoKeywords",
			"directSummary", "structuredData", "originalBlogId", "createdAt", "updatedAt"
		) VALUES (
			$1, $2, $3, $4::jsonb, $5::"BlogStatus", $6,
			$7, $8, $9, $10, $11,
			$12, $13, $14, $15, $16,
			$17, $18, $19, $20, $21
		)
		ON CONFLICT ("id") DO UPDATE SET
			"title" = EXCLUDED."title",
			"slug" = EXCLUDED."slug",
			"content" = EXCLUDED."content",
			"status" = EXCLUDED."status",
			"isFeatured" = EXCLUDED."isFeatured",
			"authorId" = EXCLUDED."authorId",
			"approvedBy" = EXCLUDED."approvedBy",
			"rejectionReason" = EXCLUDED."rejectionReason",
			"featuredImage" = EXCLUDED."featuredImage",
			"featuredImageAlt" = EXCLUDED."featuredImageAlt",
			"blogAuthorId" = EXCLUDED."blogAuthorId",
			"reviewerId" = EXCLUDED."reviewerId",
			"seoTitle" = EXCLUDED."seoTitle",
			"seoDescription" = EXCLUDED."seoDescription",
			"seoKeywords" = EXCLUDED."seoKeywords",
			"directSummary" = EXCLUDED."directSummary",
			"structuredData" = EXCLUDED."structuredData",
			"originalBlogId" = EXCLUDED."originalBlogId",
			"createdAt" = EXCLUDED."createdAt",
			"updatedAt" = EXCLUDED."updatedAt";
	`

	count := 0
	for {
		rec, err := csvReader.Read()
		if err == io.EOF {
			break
		}
		if err != nil {
			sendJSONError(w, http.StatusBadRequest, fmt.Sprintf("Reading CSV row: %v", err))
			return
		}

		id := strings.TrimSpace(getVal(rec, "id"))
		title := strings.TrimSpace(getVal(rec, "title"))
		slug := strings.TrimSpace(getVal(rec, "slug"))
		if id == "" || title == "" || slug == "" {
			continue
		}

		content := strings.TrimSpace(getVal(rec, "content"))
		if content == "" {
			content = "{}"
		}
		var jsTest any
		if err := json.Unmarshal([]byte(content), &jsTest); err != nil {
			// Wrap raw HTML / text into valid JSON string
			b, _ := json.Marshal(content)
			content = string(b)
		} else if m, ok := jsTest.(map[string]any); ok && m["text"] != nil {
			if txt, ok := m["text"].(string); ok {
				b, _ := json.Marshal(txt)
				content = string(b)
			}
		}

		status := strings.ToUpper(strings.TrimSpace(getVal(rec, "status")))
		if status == "" {
			status = "DRAFT"
		}
		isFeatured := strings.ToLower(strings.TrimSpace(getVal(rec, "isFeatured"))) == "true"

		authorId := strings.TrimSpace(getVal(rec, "authorId"))
		if authorId != "" {
			var exists bool
			_ = tx.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM "User" WHERE "clerkId" = $1);`, authorId).Scan(&exists)
			if !exists {
				authorId = fallbackClerkID
			}
		} else {
			authorId = fallbackClerkID
		}

		var approvedBy *string
		if app := strings.TrimSpace(getVal(rec, "approvedBy")); app != "" {
			var exists bool
			_ = tx.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM "User" WHERE "clerkId" = $1);`, app).Scan(&exists)
			if exists {
				approvedBy = &app
			}
		}

		rejReason := strToPtr(strings.TrimSpace(getVal(rec, "rejectionReason")))
		featImg := strToPtr(strings.TrimSpace(getVal(rec, "featuredImage")))
		featImgAlt := strToPtr(strings.TrimSpace(getVal(rec, "featuredImageAlt")))

		var blogAuthorId *string
		if ba := strings.TrimSpace(getVal(rec, "blogAuthorId")); ba != "" {
			var exists bool
			_ = tx.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM "Author" WHERE "id" = $1);`, ba).Scan(&exists)
			if exists {
				blogAuthorId = &ba
			}
		}

		var reviewerId *string
		if rev := strings.TrimSpace(getVal(rec, "reviewerId")); rev != "" {
			var exists bool
			_ = tx.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM "Reviewer" WHERE "id" = $1);`, rev).Scan(&exists)
			if exists {
				reviewerId = &rev
			}
		}

		seoTitle := strToPtr(strings.TrimSpace(getVal(rec, "seoTitle")))
		seoDesc := strToPtr(strings.TrimSpace(getVal(rec, "seoDescription")))
		seoKw := strToPtr(strings.TrimSpace(getVal(rec, "seoKeywords")))
		dirSum := strToPtr(strings.TrimSpace(getVal(rec, "directSummary")))
		structData := strToPtr(strings.TrimSpace(getVal(rec, "structuredData")))
		origBlogId := strToPtr(strings.TrimSpace(getVal(rec, "originalBlogId")))

		createdAt := parseTimeField(getVal(rec, "createdAt"))
		updatedAt := parseTimeField(getVal(rec, "updatedAt"))

		_, err = tx.Exec(ctx, upsertQuery,
			id, title, slug, content, status, isFeatured,
			authorId, approvedBy, rejReason, featImg, featImgAlt,
			blogAuthorId, reviewerId, seoTitle, seoDesc, seoKw,
			dirSum, structData, origBlogId, createdAt, updatedAt,
		)
		if err != nil {
			sendJSONError(w, http.StatusInternalServerError, fmt.Sprintf("Importing blog row %s: %v", id, err))
			return
		}
		count++
	}

	if err := tx.Commit(ctx); err != nil {
		sendJSONError(w, http.StatusInternalServerError, fmt.Sprintf("Committing tx: %v", err))
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"success": true,
		"count":   count,
		"message": fmt.Sprintf("Successfully imported %d blogs", count),
	})
}

// ------------------- AUTHORS EXPORT & IMPORT -------------------

func (s *Server) handleAuthorsExport(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	rows, err := s.DB.Pool.Query(ctx, `
		SELECT "id", "name", COALESCE("image", ''), COALESCE("description", ''),
		       COALESCE("occupation", ''), COALESCE("position", ''), "createdAt", "updatedAt"
		FROM "Author"
		ORDER BY "createdAt" ASC;
	`)
	if err != nil {
		sendJSONError(w, http.StatusInternalServerError, fmt.Sprintf("Querying authors: %v", err))
		return
	}
	defer rows.Close()

	var buf bytes.Buffer
	writer := csv.NewWriter(&buf)
	if err := writer.Write([]string{"id", "name", "image", "description", "occupation", "position", "createdAt", "updatedAt"}); err != nil {
		sendJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}

	for rows.Next() {
		var id, name, image, desc, occ, pos string
		var createdAt, updatedAt time.Time
		if err := rows.Scan(&id, &name, &image, &desc, &occ, &pos, &createdAt, &updatedAt); err != nil {
			sendJSONError(w, http.StatusInternalServerError, fmt.Sprintf("Scanning author: %v", err))
			return
		}
		record := []string{
			id, name, image, desc, occ, pos,
			createdAt.Format(time.RFC3339Nano),
			updatedAt.Format(time.RFC3339Nano),
		}
		if err := writer.Write(record); err != nil {
			sendJSONError(w, http.StatusInternalServerError, err.Error())
			return
		}
	}
	writer.Flush()

	w.Header().Set("Content-Type", "text/csv; charset=utf-8")
	w.Header().Set("Content-Disposition", `attachment; filename="authors.csv"`)
	w.WriteHeader(http.StatusOK)
	w.Write(buf.Bytes())
}

func (s *Server) handleAuthorsImport(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	var csvReader *csv.Reader

	if strings.Contains(r.Header.Get("Content-Type"), "multipart/form-data") {
		if err := r.ParseMultipartForm(32 << 20); err != nil {
			sendJSONError(w, http.StatusBadRequest, fmt.Sprintf("Parsing form: %v", err))
			return
		}
		file, _, err := r.FormFile("file")
		if err != nil {
			sendJSONError(w, http.StatusBadRequest, fmt.Sprintf("Retrieving file: %v", err))
			return
		}
		defer file.Close()
		csvReader = csv.NewReader(file)
	} else {
		csvReader = csv.NewReader(r.Body)
	}

	csvReader.FieldsPerRecord = -1
	csvReader.LazyQuotes = true

	headers, err := csvReader.Read()
	if err != nil {
		sendJSONError(w, http.StatusBadRequest, fmt.Sprintf("Reading headers: %v", err))
		return
	}
	headerMap := make(map[string]int)
	for i, h := range headers {
		headerMap[strings.TrimSpace(h)] = i
	}
	getVal := func(rec []string, col string) string {
		if idx, ok := headerMap[col]; ok && idx < len(rec) {
			return rec[idx]
		}
		return ""
	}

	tx, err := s.DB.Pool.Begin(ctx)
	if err != nil {
		sendJSONError(w, http.StatusInternalServerError, fmt.Sprintf("Starting tx: %v", err))
		return
	}
	defer tx.Rollback(ctx)

	upsertQuery := `
		INSERT INTO "Author" ("id", "name", "image", "description", "occupation", "position", "createdAt", "updatedAt")
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
		ON CONFLICT ("id") DO UPDATE SET
			"name" = EXCLUDED."name",
			"image" = EXCLUDED."image",
			"description" = EXCLUDED."description",
			"occupation" = EXCLUDED."occupation",
			"position" = EXCLUDED."position",
			"createdAt" = EXCLUDED."createdAt",
			"updatedAt" = EXCLUDED."updatedAt";
	`

	count := 0
	for {
		rec, err := csvReader.Read()
		if err == io.EOF {
			break
		}
		if err != nil {
			sendJSONError(w, http.StatusBadRequest, fmt.Sprintf("Reading CSV row: %v", err))
			return
		}

		id := strings.TrimSpace(getVal(rec, "id"))
		name := strings.TrimSpace(getVal(rec, "name"))
		if id == "" || name == "" {
			continue
		}

		image := strToPtr(strings.TrimSpace(getVal(rec, "image")))
		desc := strToPtr(strings.TrimSpace(getVal(rec, "description")))
		occ := strToPtr(strings.TrimSpace(getVal(rec, "occupation")))
		pos := strToPtr(strings.TrimSpace(getVal(rec, "position")))
		createdAt := parseTimeField(getVal(rec, "createdAt"))
		updatedAt := parseTimeField(getVal(rec, "updatedAt"))

		_, err = tx.Exec(ctx, upsertQuery, id, name, image, desc, occ, pos, createdAt, updatedAt)
		if err != nil {
			sendJSONError(w, http.StatusInternalServerError, fmt.Sprintf("Importing author row %s: %v", id, err))
			return
		}
		count++
	}

	if err := tx.Commit(ctx); err != nil {
		sendJSONError(w, http.StatusInternalServerError, fmt.Sprintf("Committing tx: %v", err))
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"success": true,
		"count":   count,
		"message": fmt.Sprintf("Successfully imported %d authors", count),
	})
}

// ------------------- REVIEWERS EXPORT & IMPORT -------------------

func (s *Server) handleReviewersExport(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	rows, err := s.DB.Pool.Query(ctx, `
		SELECT "id", "name", COALESCE("image", ''), COALESCE("description", ''),
		       COALESCE("occupation", ''), COALESCE("signatureQuote", ''),
		       COALESCE("career"::text, ''), COALESCE("officeLocation", ''),
		       "createdAt", "updatedAt"
		FROM "Reviewer"
		ORDER BY "createdAt" ASC;
	`)
	if err != nil {
		sendJSONError(w, http.StatusInternalServerError, fmt.Sprintf("Querying reviewers: %v", err))
		return
	}
	defer rows.Close()

	var buf bytes.Buffer
	writer := csv.NewWriter(&buf)
	headers := []string{"id", "name", "image", "description", "occupation", "signatureQuote", "career", "officeLocation", "createdAt", "updatedAt"}
	if err := writer.Write(headers); err != nil {
		sendJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}

	for rows.Next() {
		var id, name, image, desc, occ, sig, career, office string
		var createdAt, updatedAt time.Time
		if err := rows.Scan(&id, &name, &image, &desc, &occ, &sig, &career, &office, &createdAt, &updatedAt); err != nil {
			sendJSONError(w, http.StatusInternalServerError, fmt.Sprintf("Scanning reviewer: %v", err))
			return
		}
		record := []string{
			id, name, image, desc, occ, sig, career, office,
			createdAt.Format(time.RFC3339Nano),
			updatedAt.Format(time.RFC3339Nano),
		}
		if err := writer.Write(record); err != nil {
			sendJSONError(w, http.StatusInternalServerError, err.Error())
			return
		}
	}
	writer.Flush()

	w.Header().Set("Content-Type", "text/csv; charset=utf-8")
	w.Header().Set("Content-Disposition", `attachment; filename="reviewers.csv"`)
	w.WriteHeader(http.StatusOK)
	w.Write(buf.Bytes())
}

func (s *Server) handleReviewersImport(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	var csvReader *csv.Reader

	if strings.Contains(r.Header.Get("Content-Type"), "multipart/form-data") {
		if err := r.ParseMultipartForm(32 << 20); err != nil {
			sendJSONError(w, http.StatusBadRequest, fmt.Sprintf("Parsing form: %v", err))
			return
		}
		file, _, err := r.FormFile("file")
		if err != nil {
			sendJSONError(w, http.StatusBadRequest, fmt.Sprintf("Retrieving file: %v", err))
			return
		}
		defer file.Close()
		csvReader = csv.NewReader(file)
	} else {
		csvReader = csv.NewReader(r.Body)
	}

	csvReader.FieldsPerRecord = -1
	csvReader.LazyQuotes = true

	headers, err := csvReader.Read()
	if err != nil {
		sendJSONError(w, http.StatusBadRequest, fmt.Sprintf("Reading headers: %v", err))
		return
	}
	headerMap := make(map[string]int)
	for i, h := range headers {
		headerMap[strings.TrimSpace(h)] = i
	}
	getVal := func(rec []string, col string) string {
		if idx, ok := headerMap[col]; ok && idx < len(rec) {
			return rec[idx]
		}
		return ""
	}

	tx, err := s.DB.Pool.Begin(ctx)
	if err != nil {
		sendJSONError(w, http.StatusInternalServerError, fmt.Sprintf("Starting tx: %v", err))
		return
	}
	defer tx.Rollback(ctx)

	upsertQuery := `
		INSERT INTO "Reviewer" ("id", "name", "image", "description", "occupation", "signatureQuote", "career", "officeLocation", "createdAt", "updatedAt")
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
		ON CONFLICT ("id") DO UPDATE SET
			"name" = EXCLUDED."name",
			"image" = EXCLUDED."image",
			"description" = EXCLUDED."description",
			"occupation" = EXCLUDED."occupation",
			"signatureQuote" = EXCLUDED."signatureQuote",
			"career" = EXCLUDED."career",
			"officeLocation" = EXCLUDED."officeLocation",
			"createdAt" = EXCLUDED."createdAt",
			"updatedAt" = EXCLUDED."updatedAt";
	`

	count := 0
	for {
		rec, err := csvReader.Read()
		if err == io.EOF {
			break
		}
		if err != nil {
			sendJSONError(w, http.StatusBadRequest, fmt.Sprintf("Reading CSV row: %v", err))
			return
		}

		id := strings.TrimSpace(getVal(rec, "id"))
		name := strings.TrimSpace(getVal(rec, "name"))
		if id == "" || name == "" {
			continue
		}

		image := strToPtr(strings.TrimSpace(getVal(rec, "image")))
		desc := strToPtr(strings.TrimSpace(getVal(rec, "description")))
		occ := strToPtr(strings.TrimSpace(getVal(rec, "occupation")))
		sig := strToPtr(strings.TrimSpace(getVal(rec, "signatureQuote")))
		careerStr := strings.TrimSpace(getVal(rec, "career"))
		var careerVal interface{} = nil
		if careerStr != "" && (strings.HasPrefix(careerStr, "[") || strings.HasPrefix(careerStr, "{")) {
			careerVal = []byte(careerStr)
		}
		office := strToPtr(strings.TrimSpace(getVal(rec, "officeLocation")))
		createdAt := parseTimeField(getVal(rec, "createdAt"))
		updatedAt := parseTimeField(getVal(rec, "updatedAt"))

		_, err = tx.Exec(ctx, upsertQuery, id, name, image, desc, occ, sig, careerVal, office, createdAt, updatedAt)
		if err != nil {
			sendJSONError(w, http.StatusInternalServerError, fmt.Sprintf("Importing reviewer row %s: %v", id, err))
			return
		}
		count++
	}

	if err := tx.Commit(ctx); err != nil {
		sendJSONError(w, http.StatusInternalServerError, fmt.Sprintf("Committing tx: %v", err))
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"success": true,
		"count":   count,
		"message": fmt.Sprintf("Successfully imported %d reviewers", count),
	})
}
