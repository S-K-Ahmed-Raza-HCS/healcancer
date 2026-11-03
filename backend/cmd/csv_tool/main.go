package main

import (
	"context"
	"encoding/csv"
	"encoding/json"
	"flag"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

func parseTime(s string) time.Time {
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

func strPtr(s string) *string {
	if s == "" {
		return nil
	}
	return &s
}

func main() {
	if len(os.Args) < 2 {
		fmt.Println("Usage: csv_tool <export|import> [options]")
		fmt.Println("Options:")
		fmt.Println("  --dir=<path>    Directory for CSV files (default: ./exports)")
		fmt.Println("  --db=<url>      PostgreSQL connection URL (default: from DATABASE_URL env)")
		os.Exit(1)
	}

	command := os.Args[1]
	fs := flag.NewFlagSet("csv_tool", flag.ExitOnError)
	dirFlag := fs.String("dir", "./exports", "Path to CSV directory")
	dbFlag := fs.String("db", "", "Database URL")

	if err := fs.Parse(os.Args[2:]); err != nil {
		fmt.Fprintf(os.Stderr, "Error parsing flags: %v\n", err)
		os.Exit(1)
	}

	dbURL := *dbFlag
	if dbURL == "" {
		dbURL = os.Getenv("DATABASE_URL")
	}
	if dbURL == "" {
		// Read from .env if present
		if envBytes, err := os.ReadFile(".env"); err == nil {
			for _, line := range strings.Split(string(envBytes), "\n") {
				line = strings.TrimSpace(line)
				if strings.HasPrefix(line, "DATABASE_URL=") {
					dbURL = strings.TrimPrefix(line, "DATABASE_URL=")
					dbURL = strings.Trim(dbURL, `"'`)
					break
				}
			}
		}
	}
	if dbURL == "" {
		dbURL = "postgres://healcancer_app:1d1085edb8ca2b5b52c6a2b6a4d8b092d21bef0fc479da60@127.0.0.1:5432/healcancer_staging?sslmode=disable"
	}

	ctx := context.Background()
	poolConfig, err := pgxpool.ParseConfig(dbURL)
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error parsing database config: %v\n", err)
		os.Exit(1)
	}
	poolConfig.MaxConns = 5

	pool, err := pgxpool.NewWithConfig(ctx, poolConfig)
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error connecting to database: %v\n", err)
		os.Exit(1)
	}
	defer pool.Close()

	if err := pool.Ping(ctx); err != nil {
		fmt.Fprintf(os.Stderr, "Database ping failed: %v\n", err)
		os.Exit(1)
	}

	if err := os.MkdirAll(*dirFlag, 0755); err != nil {
		fmt.Fprintf(os.Stderr, "Failed to create directory %s: %v\n", *dirFlag, err)
		os.Exit(1)
	}

	switch command {
	case "export":
		if err := exportAuthors(ctx, pool, filepath.Join(*dirFlag, "authors.csv")); err != nil {
			fmt.Fprintf(os.Stderr, "Error exporting authors: %v\n", err)
		}
		if err := exportReviewers(ctx, pool, filepath.Join(*dirFlag, "reviewers.csv")); err != nil {
			fmt.Fprintf(os.Stderr, "Error exporting reviewers: %v\n", err)
		}
		if err := exportBlogs(ctx, pool, filepath.Join(*dirFlag, "blogs.csv")); err != nil {
			fmt.Fprintf(os.Stderr, "Error exporting blogs: %v\n", err)
		}
		fmt.Println("Export completed successfully.")

	case "import":
		authorsFile := filepath.Join(*dirFlag, "authors.csv")
		if _, err := os.Stat(authorsFile); err == nil {
			if err := importAuthors(ctx, pool, authorsFile); err != nil {
				fmt.Fprintf(os.Stderr, "Error importing authors: %v\n", err)
			}
		} else {
			fmt.Printf("Skipping %s (file not found)\n", authorsFile)
		}

		reviewersFile := filepath.Join(*dirFlag, "reviewers.csv")
		if _, err := os.Stat(reviewersFile); err == nil {
			if err := importReviewers(ctx, pool, reviewersFile); err != nil {
				fmt.Fprintf(os.Stderr, "Error importing reviewers: %v\n", err)
			}
		} else {
			fmt.Printf("Skipping %s (file not found)\n", reviewersFile)
		}

		blogsFile := filepath.Join(*dirFlag, "blogs.csv")
		if _, err := os.Stat(blogsFile); err == nil {
			if err := importBlogs(ctx, pool, blogsFile); err != nil {
				fmt.Fprintf(os.Stderr, "Error importing blogs: %v\n", err)
			}
		} else {
			fmt.Printf("Skipping %s (file not found)\n", blogsFile)
		}
		fmt.Println("Import completed successfully.")

	default:
		fmt.Fprintf(os.Stderr, "Unknown command: %s (expected 'export' or 'import')\n", command)
		os.Exit(1)
	}
}

// ---------------------- EXPORT FUNCTIONS ----------------------

func exportAuthors(ctx context.Context, pool *pgxpool.Pool, filePath string) error {
	rows, err := pool.Query(ctx, `
		SELECT "id", "name", COALESCE("image", ''), COALESCE("description", ''),
		       COALESCE("occupation", ''), COALESCE("position", ''), "createdAt", "updatedAt"
		FROM "Author"
		ORDER BY "createdAt" ASC;
	`)
	if err != nil {
		return fmt.Errorf("querying authors: %w", err)
	}
	defer rows.Close()

	file, err := os.Create(filePath)
	if err != nil {
		return fmt.Errorf("creating file %s: %w", filePath, err)
	}
	defer file.Close()

	w := csv.NewWriter(file)
	defer w.Flush()

	// Write Header
	if err := w.Write([]string{"id", "name", "image", "description", "occupation", "position", "createdAt", "updatedAt"}); err != nil {
		return err
	}

	count := 0
	for rows.Next() {
		var id, name, image, desc, occ, pos string
		var createdAt, updatedAt time.Time
		if err := rows.Scan(&id, &name, &image, &desc, &occ, &pos, &createdAt, &updatedAt); err != nil {
			return fmt.Errorf("scanning author row: %w", err)
		}
		record := []string{
			id,
			name,
			image,
			desc,
			occ,
			pos,
			createdAt.Format(time.RFC3339Nano),
			updatedAt.Format(time.RFC3339Nano),
		}
		if err := w.Write(record); err != nil {
			return err
		}
		count++
	}
	fmt.Printf("Exported %d authors to %s\n", count, filePath)
	return nil
}

func exportReviewers(ctx context.Context, pool *pgxpool.Pool, filePath string) error {
	rows, err := pool.Query(ctx, `
		SELECT "id", "name", COALESCE("image", ''), COALESCE("description", ''),
		       COALESCE("occupation", ''), COALESCE("signatureQuote", ''),
		       COALESCE("career"::text, ''), COALESCE("officeLocation", ''),
		       "createdAt", "updatedAt"
		FROM "Reviewer"
		ORDER BY "createdAt" ASC;
	`)
	if err != nil {
		return fmt.Errorf("querying reviewers: %w", err)
	}
	defer rows.Close()

	file, err := os.Create(filePath)
	if err != nil {
		return fmt.Errorf("creating file %s: %w", filePath, err)
	}
	defer file.Close()

	w := csv.NewWriter(file)
	defer w.Flush()

	// Write Header
	if err := w.Write([]string{"id", "name", "image", "description", "occupation", "signatureQuote", "career", "officeLocation", "createdAt", "updatedAt"}); err != nil {
		return err
	}

	count := 0
	for rows.Next() {
		var id, name, image, desc, occ, sig, career, office string
		var createdAt, updatedAt time.Time
		if err := rows.Scan(&id, &name, &image, &desc, &occ, &sig, &career, &office, &createdAt, &updatedAt); err != nil {
			return fmt.Errorf("scanning reviewer row: %w", err)
		}
		record := []string{
			id,
			name,
			image,
			desc,
			occ,
			sig,
			career,
			office,
			createdAt.Format(time.RFC3339Nano),
			updatedAt.Format(time.RFC3339Nano),
		}
		if err := w.Write(record); err != nil {
			return err
		}
		count++
	}
	fmt.Printf("Exported %d reviewers to %s\n", count, filePath)
	return nil
}

func exportBlogs(ctx context.Context, pool *pgxpool.Pool, filePath string) error {
	rows, err := pool.Query(ctx, `
		SELECT "id", "title", "slug", COALESCE("content"::text, '{}'), "status"::text, "isFeatured", "authorId",
		       COALESCE("approvedBy", ''), COALESCE("rejectionReason", ''), COALESCE("featuredImage", ''),
		       COALESCE("featuredImageAlt", ''), COALESCE("blogAuthorId", ''), COALESCE("reviewerId", ''),
		       COALESCE("seoTitle", ''), COALESCE("seoDescription", ''), COALESCE("seoKeywords", ''),
		       COALESCE("directSummary", ''), COALESCE("structuredData", ''), COALESCE("originalBlogId", ''),
		       "createdAt", "updatedAt"
		FROM "Blog"
		ORDER BY "createdAt" ASC;
	`)
	if err != nil {
		return fmt.Errorf("querying blogs: %w", err)
	}
	defer rows.Close()

	file, err := os.Create(filePath)
	if err != nil {
		return fmt.Errorf("creating file %s: %w", filePath, err)
	}
	defer file.Close()

	w := csv.NewWriter(file)
	defer w.Flush()

	// Write Header
	header := []string{
		"id", "title", "slug", "content", "status", "isFeatured", "authorId",
		"approvedBy", "rejectionReason", "featuredImage", "featuredImageAlt",
		"blogAuthorId", "reviewerId", "seoTitle", "seoDescription", "seoKeywords",
		"directSummary", "structuredData", "originalBlogId", "createdAt", "updatedAt",
	}
	if err := w.Write(header); err != nil {
		return err
	}

	count := 0
	for rows.Next() {
		var id, title, slug, content, status, authorId string
		var isFeatured bool
		var approvedBy, rejReason, featImg, featImgAlt, blogAuthId, revId, seoTitle, seoDesc, seoKey, directSum, structData, origBlogId string
		var createdAt, updatedAt time.Time

		err := rows.Scan(
			&id, &title, &slug, &content, &status, &isFeatured, &authorId,
			&approvedBy, &rejReason, &featImg, &featImgAlt, &blogAuthId, &revId,
			&seoTitle, &seoDesc, &seoKey, &directSum, &structData, &origBlogId,
			&createdAt, &updatedAt,
		)
		if err != nil {
			return fmt.Errorf("scanning blog row: %w", err)
		}

		featStr := "false"
		if isFeatured {
			featStr = "true"
		}

		record := []string{
			id,
			title,
			slug,
			content,
			status,
			featStr,
			authorId,
			approvedBy,
			rejReason,
			featImg,
			featImgAlt,
			blogAuthId,
			revId,
			seoTitle,
			seoDesc,
			seoKey,
			directSum,
			structData,
			origBlogId,
			createdAt.Format(time.RFC3339Nano),
			updatedAt.Format(time.RFC3339Nano),
		}
		if err := w.Write(record); err != nil {
			return err
		}
		count++
	}
	fmt.Printf("Exported %d blogs to %s\n", count, filePath)
	return nil
}

// ---------------------- IMPORT FUNCTIONS ----------------------

func importAuthors(ctx context.Context, pool *pgxpool.Pool, filePath string) error {
	file, err := os.Open(filePath)
	if err != nil {
		return fmt.Errorf("opening %s: %w", filePath, err)
	}
	defer file.Close()

	r := csv.NewReader(file)
	r.FieldsPerRecord = -1
	r.LazyQuotes = true

	header, err := r.Read()
	if err != nil {
		return fmt.Errorf("reading header: %w", err)
	}
	colIdx := make(map[string]int)
	for i, h := range header {
		colIdx[strings.TrimSpace(h)] = i
	}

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
		record, err := r.Read()
		if err == io.EOF {
			break
		}
		if err != nil {
			return fmt.Errorf("reading csv row: %w", err)
		}

		get := func(col string) string {
			if idx, ok := colIdx[col]; ok && idx < len(record) {
				return record[idx]
			}
			return ""
		}

		id := get("id")
		name := get("name")
		if id == "" || name == "" {
			continue
		}

		createdAt := parseTime(get("createdAt"))
		updatedAt := parseTime(get("updatedAt"))

		_, err = pool.Exec(ctx, upsertQuery,
			id,
			name,
			strPtr(get("image")),
			strPtr(get("description")),
			strPtr(get("occupation")),
			strPtr(get("position")),
			createdAt,
			updatedAt,
		)
		if err != nil {
			return fmt.Errorf("upserting author %s (%s): %w", id, name, err)
		}
		count++
	}

	fmt.Printf("Successfully imported/upserted %d authors from %s\n", count, filePath)
	return nil
}

func importReviewers(ctx context.Context, pool *pgxpool.Pool, filePath string) error {
	file, err := os.Open(filePath)
	if err != nil {
		return fmt.Errorf("opening %s: %w", filePath, err)
	}
	defer file.Close()

	r := csv.NewReader(file)
	r.FieldsPerRecord = -1
	r.LazyQuotes = true

	header, err := r.Read()
	if err != nil {
		return fmt.Errorf("reading header: %w", err)
	}
	colIdx := make(map[string]int)
	for i, h := range header {
		colIdx[strings.TrimSpace(h)] = i
	}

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
		record, err := r.Read()
		if err == io.EOF {
			break
		}
		if err != nil {
			return fmt.Errorf("reading csv row: %w", err)
		}

		get := func(col string) string {
			if idx, ok := colIdx[col]; ok && idx < len(record) {
				return record[idx]
			}
			return ""
		}

		id := get("id")
		name := get("name")
		if id == "" || name == "" {
			continue
		}

		var careerJSON any
		careerRaw := strings.TrimSpace(get("career"))
		if careerRaw != "" && (strings.HasPrefix(careerRaw, "[") || strings.HasPrefix(careerRaw, "{")) {
			careerJSON = careerRaw
		}

		createdAt := parseTime(get("createdAt"))
		updatedAt := parseTime(get("updatedAt"))

		_, err = pool.Exec(ctx, upsertQuery,
			id,
			name,
			strPtr(get("image")),
			strPtr(get("description")),
			strPtr(get("occupation")),
			strPtr(get("signatureQuote")),
			careerJSON,
			strPtr(get("officeLocation")),
			createdAt,
			updatedAt,
		)
		if err != nil {
			return fmt.Errorf("upserting reviewer %s (%s): %w", id, name, err)
		}
		count++
	}

	fmt.Printf("Successfully imported/upserted %d reviewers from %s\n", count, filePath)
	return nil
}

func importBlogs(ctx context.Context, pool *pgxpool.Pool, filePath string) error {
	file, err := os.Open(filePath)
	if err != nil {
		return fmt.Errorf("opening %s: %w", filePath, err)
	}
	defer file.Close()

	r := csv.NewReader(file)
	r.FieldsPerRecord = -1
	r.LazyQuotes = true

	header, err := r.Read()
	if err != nil {
		return fmt.Errorf("reading header: %w", err)
	}
	colIdx := make(map[string]int)
	for i, h := range header {
		colIdx[strings.TrimSpace(h)] = i
	}

	// Fetch a default user id/clerkId in case authorId in CSV doesn't exist
	var fallbackClerkID string
	_ = pool.QueryRow(ctx, `SELECT "clerkId" FROM "User" WHERE role IN ('SUPERADMIN', 'ADMIN') AND "clerkId" IS NOT NULL LIMIT 1;`).Scan(&fallbackClerkID)

	upsertQuery := `
		INSERT INTO "Blog" (
			"id", "title", "slug", "content", "status", "isFeatured", "authorId",
			"approvedBy", "rejectionReason", "featuredImage", "featuredImageAlt",
			"blogAuthorId", "reviewerId", "seoTitle", "seoDescription", "seoKeywords",
			"directSummary", "structuredData", "originalBlogId", "createdAt", "updatedAt"
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21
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
		record, err := r.Read()
		if err == io.EOF {
			break
		}
		if err != nil {
			return fmt.Errorf("reading csv row: %w", err)
		}

		get := func(col string) string {
			if idx, ok := colIdx[col]; ok && idx < len(record) {
				return record[idx]
			}
			return ""
		}

		id := get("id")
		title := get("title")
		slug := get("slug")
		if id == "" || title == "" || slug == "" {
			continue
		}

		contentRaw := strings.TrimSpace(get("content"))
		if contentRaw == "" {
			contentRaw = "{}"
		}
		// Validate JSON content
		var jsTest any
		if err := json.Unmarshal([]byte(contentRaw), &jsTest); err != nil {
			// Wrap raw HTML / text into valid JSON string
			b, _ := json.Marshal(contentRaw)
			contentRaw = string(b)
		} else if m, ok := jsTest.(map[string]any); ok && m["text"] != nil {
			if txt, ok := m["text"].(string); ok {
				b, _ := json.Marshal(txt)
				contentRaw = string(b)
			}
		}

		status := strings.ToUpper(strings.TrimSpace(get("status")))
		if status == "" {
			status = "DRAFT"
		}

		isFeatured := strings.ToLower(strings.TrimSpace(get("isFeatured"))) == "true"

		authorId := strings.TrimSpace(get("authorId"))
		if authorId != "" {
			var exists bool
			_ = pool.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM "User" WHERE "clerkId" = $1);`, authorId).Scan(&exists)
			if !exists {
				authorId = fallbackClerkID
			}
		} else {
			authorId = fallbackClerkID
		}

		var approvedBy *string
		if app := strings.TrimSpace(get("approvedBy")); app != "" {
			var exists bool
			_ = pool.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM "User" WHERE "clerkId" = $1);`, app).Scan(&exists)
			if exists {
				approvedBy = &app
			}
		}

		var blogAuthorId *string
		if ba := strings.TrimSpace(get("blogAuthorId")); ba != "" {
			var exists bool
			_ = pool.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM "Author" WHERE "id" = $1);`, ba).Scan(&exists)
			if exists {
				blogAuthorId = &ba
			}
		}

		var reviewerId *string
		if rev := strings.TrimSpace(get("reviewerId")); rev != "" {
			var exists bool
			_ = pool.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM "Reviewer" WHERE "id" = $1);`, rev).Scan(&exists)
			if exists {
				reviewerId = &rev
			}
		}

		createdAt := parseTime(get("createdAt"))
		updatedAt := parseTime(get("updatedAt"))

		_, err = pool.Exec(ctx, upsertQuery,
			id,
			title,
			slug,
			contentRaw,
			status,
			isFeatured,
			authorId,
			approvedBy,
			strPtr(get("rejectionReason")),
			strPtr(get("featuredImage")),
			strPtr(get("featuredImageAlt")),
			blogAuthorId,
			reviewerId,
			strPtr(get("seoTitle")),
			strPtr(get("seoDescription")),
			strPtr(get("seoKeywords")),
			strPtr(get("directSummary")),
			strPtr(get("structuredData")),
			strPtr(get("originalBlogId")),
			createdAt,
			updatedAt,
		)
		if err != nil {
			return fmt.Errorf("upserting blog %s (%s): %w", id, title, err)
		}
		count++
	}

	fmt.Printf("Successfully imported/upserted %d blogs from %s\n", count, filePath)
	return nil
}
