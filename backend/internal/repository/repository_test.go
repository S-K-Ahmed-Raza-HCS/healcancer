package repository_test

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"os/exec"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"healcancer/backend/internal/auth"
	"healcancer/backend/internal/config"
	"healcancer/backend/internal/database"
	"healcancer/backend/internal/models"
	"healcancer/backend/internal/repository"
)

var (
	testDBCache *database.DB
	testDBOnce  sync.Once
	testDBSkip  string
)

func initTestDB() {
	urls := []string{}
	if envURL := os.Getenv("TEST_DATABASE_URL"); envURL != "" {
		urls = append(urls, envURL)
	}

	urls = append(urls,
		"postgres://postgres:postgres@127.0.0.1:5432/healcancer_test?sslmode=disable",
		"postgres://healcancer_user:local_dev_password@127.0.0.1:5432/healcancer_test?sslmode=disable",
	)

	// Discover WSL IP if on Windows
	cmd := exec.Command("wsl", "-d", "Debian", "-e", "hostname", "-I")
	if out, err := cmd.Output(); err == nil {
		fields := strings.Fields(string(out))
		if len(fields) > 0 {
			wslIP := fields[0]
			urls = append(urls,
				fmt.Sprintf("postgres://postgres:postgres@%s:5432/healcancer_test?sslmode=disable", wslIP),
				fmt.Sprintf("postgres://healcancer_user:local_dev_password@%s:5432/healcancer_test?sslmode=disable", wslIP),
				fmt.Sprintf("postgres://postgres@%s:5432/healcancer_test?sslmode=disable", wslIP),
			)
		}
	}

	for _, u := range urls {
		cfg := &config.Config{
			DatabaseURL: u,
			MaxDBConns:  5,
			MinDBConns:  1,
		}
		ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
		instance, err := database.New(ctx, cfg)
		cancel()
		if err == nil {
			_, _ = instance.Pool.Exec(context.Background(), `
				ALTER TABLE IF EXISTS "ContactInquiry" ALTER COLUMN "email" DROP NOT NULL;
				ALTER TABLE IF EXISTS "ContactInquiry" ALTER COLUMN "whoFor" DROP NOT NULL;
				ALTER TABLE IF EXISTS "ContactInquiry" ALTER COLUMN "message" DROP NOT NULL;
				ALTER TABLE IF EXISTS "RiskAssessment" ADD COLUMN IF NOT EXISTS "country" TEXT;
				ALTER TABLE IF EXISTS "RiskAssessment" ADD COLUMN IF NOT EXISTS "state" TEXT;
				ALTER TABLE IF EXISTS "RiskAssessment" ADD COLUMN IF NOT EXISTS "lga" TEXT;
				ALTER TABLE IF EXISTS "RiskAssessment" ADD COLUMN IF NOT EXISTS "program" TEXT;
				ALTER TABLE IF EXISTS "RiskAssessment" ADD COLUMN IF NOT EXISTS "contactNotes" TEXT;
				ALTER TABLE IF EXISTS "RiskAssessment" ADD COLUMN IF NOT EXISTS "lastContactedAt" TIMESTAMP WITH TIME ZONE;
				ALTER TABLE IF EXISTS "Blog" ADD COLUMN IF NOT EXISTS "featuredImageAlt" TEXT;
				ALTER TABLE IF EXISTS "Blog" ADD COLUMN IF NOT EXISTS "structuredData" JSONB;
				ALTER TABLE IF EXISTS "Blog" ADD COLUMN IF NOT EXISTS "originalBlogId" TEXT;
			`)
			testDBCache = instance
			return
		}
	}

	testDBSkip = "PostgreSQL test database unreachable on tested endpoints"
}

// getTestDB returns the cached test DB or skips the test if unavailable.
func getTestDB(t *testing.T) (*database.DB, *repository.Repository) {
	t.Helper()
	testDBOnce.Do(initTestDB)

	if testDBCache == nil {
		t.Skip(testDBSkip)
		return nil, nil
	}

	return testDBCache, repository.New(testDBCache.Pool)
}

func TestMain(m *testing.M) {
	code := m.Run()
	if testDBCache != nil {
		testDBCache.Close()
	}
	os.Exit(code)
}

func TestUserRepository_CRUD_And_Validation(t *testing.T) {
	db, repo := getTestDB(t)
	if db == nil {
		return
	}

	ctx := context.Background()
	testID := uuid.New().String()
	testEmail := fmt.Sprintf("synthetic_user_%s@test.local", testID[:8])

	// 1. Password hashing
	hasher := auth.NewPasswordVerifier()
	hashedPassword, err := hasher.HashPassword("TestPass123!Safe")
	if err != nil {
		t.Fatalf("failed to hash password: %v", err)
	}

	clerkID := "clerk_" + testID[:12]
	firstName := "Dr. Synthetic"
	lastName := "Staff"
	qual := "MBBS, MD Oncology"
	exp := 12

	u := &models.User{
		ClerkID:            &clerkID,
		Email:              testEmail,
		Password:           &hashedPassword,
		FirstName:          &firstName,
		LastName:           &lastName,
		Role:               models.RoleDoctor,
		Qualification:      &qual,
		Experience:         &exp,
		MustChangePassword: false,
	}

	// 2. Insert User
	createdUser, err := repo.CreateUser(ctx, u)
	if err != nil {
		t.Fatalf("CreateUser failed: %v", err)
	}
	if createdUser.ID == "" {
		t.Fatal("expected generated user ID, got empty")
	}

	t.Cleanup(func() {
		_, _ = db.Pool.Exec(ctx, `DELETE FROM "User" WHERE "id" = $1`, createdUser.ID)
	})

	// 3. Get User By ID
	fetchedUser, err := repo.GetUserByID(ctx, createdUser.ID)
	if err != nil {
		t.Fatalf("GetUserByID failed: %v", err)
	}
	if fetchedUser.Email != testEmail {
		t.Errorf("expected email %q, got %q", testEmail, fetchedUser.Email)
	}
	if fetchedUser.Role != models.RoleDoctor {
		t.Errorf("expected role DOCTOR, got %q", fetchedUser.Role)
	}

	// 4. Get User By Email
	byEmail, err := repo.GetUserByEmail(ctx, testEmail)
	if err != nil {
		t.Fatalf("GetUserByEmail failed: %v", err)
	}
	if byEmail.ID != createdUser.ID {
		t.Errorf("expected id %q, got %q", createdUser.ID, byEmail.ID)
	}

	// 5. Duplicate Email constraint violation
	dupClerk := "clerk_dup_" + testID[:12]
	dupFirst := "Duplicate"
	dupLast := "User"
	duplicateUser := &models.User{
		ClerkID:   &dupClerk,
		Email:     testEmail, // duplicate email
		Password:  &hashedPassword,
		FirstName: &dupFirst,
		LastName:  &dupLast,
		Role:      models.RoleAdmin,
	}
	_, err = repo.CreateUser(ctx, duplicateUser)
	if err == nil {
		t.Error("expected unique constraint error for duplicate email, got nil")
	}

	// 6. Update Password
	newHash, err := hasher.HashPassword("UpdatedNewPass456!")
	if err != nil {
		t.Fatalf("failed to hash updated password: %v", err)
	}
	err = repo.UpdatePassword(ctx, createdUser.ID, newHash)
	if err != nil {
		t.Fatalf("UpdatePassword failed: %v", err)
	}

	updatedUser, err := repo.GetUserByID(ctx, createdUser.ID)
	if err != nil {
		t.Fatalf("GetUserByID failed after update: %v", err)
	}
	if updatedUser.Password == nil || *updatedUser.Password != newHash {
		t.Errorf("password was not updated in database")
	}
}

func TestPatient_And_Clinical_Lifecycle(t *testing.T) {
	db, repo := getTestDB(t)
	if db == nil {
		return
	}

	ctx := context.Background()
	tag := uuid.New().String()[:8]

	// 1. Setup User (Doctor role) for PrescriptionRecord.DoctorID FK ("User"("id"))
	hasher := auth.NewPasswordVerifier()
	userHash, _ := hasher.HashPassword("StaffDocPass789!")
	staffClerk := "clerk_staff_" + tag
	staffFirst := "Staff"
	staffLast := "Doc"
	userDoctor, err := repo.CreateUser(ctx, &models.User{
		ClerkID:   &staffClerk,
		Email:     fmt.Sprintf("user_doc_%s@test.local", tag),
		Password:  &userHash,
		FirstName: &staffFirst,
		LastName:  &staffLast,
		Role:      models.RoleDoctor,
	})
	if err != nil {
		t.Fatalf("setup user doctor failed: %v", err)
	}
	t.Cleanup(func() {
		_, _ = db.Pool.Exec(ctx, `DELETE FROM "User" WHERE "id" = $1`, userDoctor.ID)
	})

	// 2. Setup Doctor for TreatmentPlan.DoctorID FK ("Doctor"("id"))
	docProfile, err := repo.CreateDoctor(ctx, &models.Doctor{
		Name:               "Dr. Primary Oncologist " + tag,
		Email:              fmt.Sprintf("oncologist_%s@test.local", tag),
		Qualification:      "DM Medical Oncology",
		Experience:         15,
		Password:           userHash,
		MustChangePassword: false,
		Role:               "DOCTOR",
	})
	if err != nil {
		t.Fatalf("setup doctor profile failed: %v", err)
	}
	t.Cleanup(func() {
		_, _ = db.Pool.Exec(ctx, `DELETE FROM "Doctor" WHERE "id" = $1`, docProfile.ID)
	})

	// 3. Create Patient
	patientIDNum := "P-TEST-" + tag
	email := fmt.Sprintf("patient_%s@test.local", tag)
	phone := "+1555000" + tag[:4]
	relation := "SELF"
	gender := "Female"
	bg := "B+"
	conditionsRaw, _ := json.Marshal([]string{"Hypertension"})
	allergiesRaw, _ := json.Marshal([]string{"Penicillin"})

	p := &models.Patient{
		PatientID:          &patientIDNum,
		Name:               "Synthetic Patient " + tag,
		Email:              &email,
		Phone:              &phone,
		Password:           "synthetic_bcrypt_hash",
		Relation:           &relation,
		Gender:             &gender,
		BloodGroup:         &bg,
		ExistingConditions: conditionsRaw,
		Allergies:          allergiesRaw,
	}

	createdPatient, err := repo.CreatePatient(ctx, p, userDoctor.ID)
	if err != nil {
		t.Fatalf("CreatePatient failed: %v", err)
	}
	t.Cleanup(func() {
		_, _ = db.Pool.Exec(ctx, `DELETE FROM "Patient" WHERE "id" = $1`, createdPatient.ID)
	})

	// 4. Query Patient by clinical patientId
	fetchedPatient, err := repo.GetPatientByPatientID(ctx, patientIDNum)
	if err != nil {
		t.Fatalf("GetPatientByPatientID failed: %v", err)
	}
	if fetchedPatient.Name != p.Name {
		t.Errorf("expected name %q, got %q", p.Name, fetchedPatient.Name)
	}
	if string(fetchedPatient.ExistingConditions) != string(conditionsRaw) {
		t.Errorf("expected conditions %s, got %s", conditionsRaw, fetchedPatient.ExistingConditions)
	}

	// 5. Create PatientHistory
	isDiagnosed := true
	stage := "Stage II"
	consult := true
	rxFilesRaw, _ := json.Marshal([]string{"https://storage.local/rx1.pdf"})

	hist := &models.PatientHistory{
		PatientID:             createdPatient.ID,
		SubmissionType:        models.SubmissionDiagnosed,
		IsAlreadyDiagnosed:    &isDiagnosed,
		CancerStage:           &stage,
		ConsultationRequested: &consult,
		PatientName:           createdPatient.Name,
		Age:                   54,
		Gender:                "Female",
		Status:                models.HistoryPending,
		PrescriptionFiles:     rxFilesRaw,
	}

	createdHist, err := repo.CreatePatientHistory(ctx, hist, userDoctor.ID)
	if err != nil {
		t.Fatalf("CreatePatientHistory failed: %v", err)
	}
	t.Cleanup(func() {
		_, _ = db.Pool.Exec(ctx, `DELETE FROM "PatientHistory" WHERE "id" = $1`, createdHist.ID)
	})

	// 6. Create TreatmentPlan referencing docProfile.ID ("Doctor"("id"))
	followUp := time.Now().Add(14 * 24 * time.Hour)
	medsRaw, _ := json.Marshal([]map[string]any{{"drug": "Tamoxifen", "dosage": "20mg daily"}})
	notes := "Monitor CBC every two weeks"

	tp := &models.TreatmentPlan{
		DoctorID:         docProfile.ID,
		PatientHistoryID: createdHist.ID,
		Diagnosis:        "Invasive Ductal Carcinoma",
		Medications:      medsRaw,
		Notes:            &notes,
		FollowUpDate:     &followUp,
	}

	createdPlan, err := repo.CreateTreatmentPlan(ctx, tp, userDoctor.ID)
	if err != nil {
		t.Fatalf("CreateTreatmentPlan failed: %v", err)
	}
	t.Cleanup(func() {
		_, _ = db.Pool.Exec(ctx, `DELETE FROM "TreatmentPlan" WHERE "id" = $1`, createdPlan.ID)
	})

	// 7. Foreign Key Constraint Enforcement Test:
	// Attempting to create a TreatmentPlan with a non-existent Doctor ID must fail with FK violation
	invalidPlan := &models.TreatmentPlan{
		DoctorID:         uuid.New().String(), // nonexistent doctor
		PatientHistoryID: createdHist.ID,
		Diagnosis:        "Invalid Doctor Test",
		Medications:      medsRaw,
	}
	_, err = repo.CreateTreatmentPlan(ctx, invalidPlan, "system")
	if err == nil {
		t.Error("expected foreign key violation error for nonexistent doctor ID, got nil")
	}

	// 8. Create RiskAssessment
	answersRaw, _ := json.Marshal(map[string]any{"q1": "yes", "q2": "no"})
	reasonsRaw, _ := json.Marshal([]string{"Family History", "Age Factor"})
	score := 75

	risk := &models.RiskAssessment{
		Name:              "Screening Subject",
		Age:               50,
		Phone:             "+15551234567",
		Gender:            "Female",
		Answers:           answersRaw,
		Bucket:            "HIGH",
		Score:             &score,
		Reasons:           reasonsRaw,
		RecommendedAction: "Consult oncologist",
		Status:            0,
	}
	createdRisk, err := repo.CreateRiskAssessment(ctx, risk)
	if err != nil {
		t.Fatalf("CreateRiskAssessment failed: %v", err)
	}
	t.Cleanup(func() {
		_, _ = db.Pool.Exec(ctx, `DELETE FROM "RiskAssessment" WHERE "id" = $1`, createdRisk.ID)
	})

	// 9. Create PrescriptionRecord referencing createdRisk.ID and userDoctor.ID
	testsRaw, _ := json.Marshal([]string{"Mammography", "Biopsy"})
	rx := &models.PrescriptionRecord{
		RiskAssessmentID: createdRisk.ID,
		DoctorID:         userDoctor.ID,
		PDFURL:           "https://storage.local/rx.pdf",
		AudioURL:         "https://storage.local/notes.mp3",
		Tests:            testsRaw,
		Notes:            &notes,
	}
	createdRx, err := repo.CreatePrescriptionRecord(ctx, rx, userDoctor.ID)
	if err != nil {
		t.Fatalf("CreatePrescriptionRecord failed: %v", err)
	}
	t.Cleanup(func() {
		_, _ = db.Pool.Exec(ctx, `DELETE FROM "PrescriptionRecord" WHERE "id" = $1`, createdRx.ID)
	})
}

func TestTransaction_Atomicity_And_Rollback(t *testing.T) {
	db, repo := getTestDB(t)
	if db == nil {
		return
	}

	ctx := context.Background()
	tag := uuid.New().String()[:8]
	docEmail := fmt.Sprintf("tx_doc_%s@test.local", tag)

	// Test 1: Successful Transaction
	err := repo.WithTx(ctx, func(tx pgx.Tx) error {
		_, err := tx.Exec(ctx, `
			INSERT INTO "User" ("id", "clerkId", "email", "password", "firstName", "lastName", "role", "createdAt", "updatedAt")
			VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW());
		`, "user_tx_ok_"+tag, "clerk_tx_ok_"+tag, docEmail, "somehash", "Tx", "Doctor", models.RoleDoctor)
		return err
	})
	if err != nil {
		t.Fatalf("expected successful transaction, got: %v", err)
	}

	t.Cleanup(func() {
		_, _ = db.Pool.Exec(ctx, `DELETE FROM "User" WHERE "id" = $1`, "user_tx_ok_"+tag)
	})

	// Verify committed
	var email string
	err = db.Pool.QueryRow(ctx, `SELECT "email" FROM "User" WHERE "id" = $1`, "user_tx_ok_"+tag).Scan(&email)
	if err != nil {
		t.Fatalf("user was not committed in transaction: %v", err)
	}

	// Test 2: Transaction Rollback on Error
	failEmail := fmt.Sprintf("tx_fail_%s@test.local", tag)
	failUserID := "user_tx_fail_" + tag
	simulatedErr := errors.New("simulated business logic failure")

	err = repo.WithTx(ctx, func(tx pgx.Tx) error {
		// First insert succeeds inside transaction
		_, err := tx.Exec(ctx, `
			INSERT INTO "User" ("id", "clerkId", "email", "password", "firstName", "lastName", "role", "createdAt", "updatedAt")
			VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW());
		`, failUserID, "clerk_tx_fail_"+tag, failEmail, "somehash", "Fail", "User", models.RoleNurse)
		if err != nil {
			return err
		}

		// Simulate error before return
		return simulatedErr
	})

	if !errors.Is(err, simulatedErr) {
		t.Errorf("expected simulated error returned, got: %v", err)
	}

	// Verify row was rolled back and does NOT exist
	var count int
	_ = db.Pool.QueryRow(ctx, `SELECT COUNT(*) FROM "User" WHERE "id" = $1`, failUserID).Scan(&count)
	if count != 0 {
		t.Errorf("expected 0 rows after rollback, got %d (atomicity violated!)", count)
	}
}

func TestBlog_And_Reviewer_Lifecycle_And_Constraints(t *testing.T) {
	db, repo := getTestDB(t)
	if db == nil {
		return
	}

	ctx := context.Background()
	tag := uuid.New().String()[:8]

	// 1. Author and Reviewer setup
	author, err := repo.CreateAuthor(ctx, &models.Author{
		Name:       "Dr. Medical Author " + tag,
		Occupation: ptr("Oncology Researcher"),
		Position:   ptr("Senior Fellow"),
	})
	if err != nil {
		t.Fatalf("CreateAuthor failed: %v", err)
	}
	t.Cleanup(func() {
		_, _ = db.Pool.Exec(ctx, `DELETE FROM "Author" WHERE "id" = $1`, author.ID)
	})

	careerRaw, _ := json.Marshal([]string{"MD Harvard", "Chief of Oncology"})
	reviewer, err := repo.CreateReviewer(ctx, &models.Reviewer{
		Name:           "Dr. Clinical Reviewer " + tag,
		Occupation:     ptr("Chief Medical Reviewer"),
		SignatureQuote: ptr("Evidence-based cancer care"),
		Career:         careerRaw,
		OfficeLocation: ptr("Memorial Oncology Center"),
	})
	if err != nil {
		t.Fatalf("CreateReviewer failed: %v", err)
	}
	t.Cleanup(func() {
		_, _ = db.Pool.Exec(ctx, `DELETE FROM "Reviewer" WHERE "id" = $1`, reviewer.ID)
	})

	// 2. User setup for Blog.AuthorID (references User.clerkId)
	userClerkID := "clerk_blog_author_" + tag
	userDoc, err := repo.CreateUser(ctx, &models.User{
		ClerkID:   &userClerkID,
		Email:     fmt.Sprintf("blog_author_%s@test.local", tag),
		FirstName: ptr("Editorial"),
		LastName:  ptr("Writer"),
		Role:      models.RoleDoctor,
	})
	if err != nil {
		t.Fatalf("setup blog author user failed: %v", err)
	}
	t.Cleanup(func() {
		_, _ = db.Pool.Exec(ctx, `DELETE FROM "User" WHERE "id" = $1`, userDoc.ID)
	})

	// 3. Blog Creation
	contentRaw, _ := json.Marshal(map[string]any{"sections": []string{"Intro", "Treatment Protocols", "Conclusion"}})
	blogSlug := "breakthroughs-in-immunotherapy-" + tag
	b := &models.Blog{
		Title:         "Breakthroughs in Immunotherapy " + tag,
		Slug:          blogSlug,
		Content:       contentRaw,
		Status:        models.BlogDraft,
		IsFeatured:    true,
		AuthorID:      userClerkID, // foreign key to User.clerkId
		BlogAuthorID:  &author.ID,
		ReviewerID:    &reviewer.ID,
		SEOTitle:      ptr("Immunotherapy 2026 Guide"),
		DirectSummary: ptr("A comprehensive overview of immune checkpoint inhibitors."),
	}

	createdBlog, err := repo.CreateBlog(ctx, b)
	if err != nil {
		t.Fatalf("CreateBlog failed: %v", err)
	}
	t.Cleanup(func() {
		_, _ = db.Pool.Exec(ctx, `DELETE FROM "Blog" WHERE "id" = $1`, createdBlog.ID)
	})

	// 4. Query Blog By Slug
	fetchedBlog, err := repo.GetBlogBySlug(ctx, blogSlug)
	if err != nil {
		t.Fatalf("GetBlogBySlug failed: %v", err)
	}
	if fetchedBlog.Title != b.Title {
		t.Errorf("expected title %q, got %q", b.Title, fetchedBlog.Title)
	}

	// 5. Unique Conflict: Duplicate Slug
	dupBlog := &models.Blog{
		Title:    "Another Blog",
		Slug:     blogSlug, // duplicate slug
		Content:  contentRaw,
		AuthorID: userClerkID,
	}
	_, err = repo.CreateBlog(ctx, dupBlog)
	if err == nil {
		t.Error("expected unique constraint violation error on duplicate blog slug, got nil")
	}

	// 6. Foreign Key Failure: Nonexistent User ClerkID
	invalidBlog := &models.Blog{
		Title:    "Invalid Author Blog",
		Slug:     "invalid-author-slug-" + tag,
		Content:  contentRaw,
		AuthorID: "nonexistent_clerk_id_" + tag,
	}
	_, err = repo.CreateBlog(ctx, invalidBlog)
	if err == nil {
		t.Error("expected FK violation on nonexistent authorId, got nil")
	}

	// 7. Update Status (Draft -> Published)
	err = repo.UpdateBlogStatus(ctx, createdBlog.ID, models.BlogPublished, &userClerkID)
	if err != nil {
		t.Fatalf("UpdateBlogStatus failed: %v", err)
	}
	updatedBlog, _ := repo.GetBlogByID(ctx, createdBlog.ID)
	if updatedBlog.Status != models.BlogPublished {
		t.Errorf("expected status PUBLISHED, got %q", updatedBlog.Status)
	}
}

func TestComment_And_Likes_Cascade_And_Constraints(t *testing.T) {
	db, repo := getTestDB(t)
	if db == nil {
		return
	}

	ctx := context.Background()
	tag := uuid.New().String()[:8]

	// 1. Setup User and Blog
	userClerkID := "clerk_commenter_" + tag
	user, err := repo.CreateUser(ctx, &models.User{
		ClerkID:   &userClerkID,
		Email:     fmt.Sprintf("commenter_%s@test.local", tag),
		FirstName: ptr("Patient"),
		LastName:  ptr("Advocate"),
		Role:      models.RoleUser,
	})
	if err != nil {
		t.Fatalf("setup commenter user failed: %v", err)
	}
	t.Cleanup(func() {
		_, _ = db.Pool.Exec(ctx, `DELETE FROM "User" WHERE "id" = $1`, user.ID)
	})

	contentRaw, _ := json.Marshal(map[string]any{"text": "Sample blog body"})
	blog, err := repo.CreateBlog(ctx, &models.Blog{
		Title:    "Clinical Trial Results " + tag,
		Slug:     "clinical-trial-results-" + tag,
		Content:  contentRaw,
		AuthorID: userClerkID,
	})
	if err != nil {
		t.Fatalf("setup blog failed: %v", err)
	}
	t.Cleanup(func() {
		_, _ = db.Pool.Exec(ctx, `DELETE FROM "Blog" WHERE "id" = $1`, blog.ID)
	})

	// 2. Create Root Comment
	rootComment, err := repo.CreateComment(ctx, &models.Comment{
		Content:  "Very informative findings on PD-L1 markers.",
		BlogID:   blog.ID,
		AuthorID: user.ID,
	})
	if err != nil {
		t.Fatalf("CreateComment failed: %v", err)
	}
	t.Cleanup(func() {
		_, _ = db.Pool.Exec(ctx, `DELETE FROM "Comment" WHERE "id" = $1`, rootComment.ID)
	})

	// 3. Create Threaded Reply (ParentID)
	replyComment, err := repo.CreateComment(ctx, &models.Comment{
		Content:  "Agreed, especially regarding adverse events.",
		BlogID:   blog.ID,
		AuthorID: user.ID,
		ParentID: &rootComment.ID,
	})
	if err != nil {
		t.Fatalf("Create threaded reply failed: %v", err)
	}
	t.Cleanup(func() {
		_, _ = db.Pool.Exec(ctx, `DELETE FROM "Comment" WHERE "id" = $1`, replyComment.ID)
	})

	// 4. List Comments for Blog
	comments, err := repo.ListCommentsByBlogID(ctx, blog.ID)
	if err != nil {
		t.Fatalf("ListCommentsByBlogID failed: %v", err)
	}
	if len(comments) != 2 {
		t.Errorf("expected 2 comments, got %d", len(comments))
	}

	// 5. Like Comment
	err = repo.LikeComment(ctx, rootComment.ID, user.ID)
	if err != nil {
		t.Fatalf("LikeComment failed: %v", err)
	}

	count, err := repo.GetCommentLikeCount(ctx, rootComment.ID)
	if err != nil || count != 1 {
		t.Fatalf("expected like count 1, got %d (err: %v)", count, err)
	}

	// 6. Unique Constraint: Liking twice by same user must fail
	err = repo.LikeComment(ctx, rootComment.ID, user.ID)
	if err == nil {
		t.Error("expected unique violation error when liking comment twice, got nil")
	}

	// 7. Unlike Comment
	err = repo.UnlikeComment(ctx, rootComment.ID, user.ID)
	if err != nil {
		t.Fatalf("UnlikeComment failed: %v", err)
	}
	count, _ = repo.GetCommentLikeCount(ctx, rootComment.ID)
	if count != 0 {
		t.Errorf("expected like count 0 after unlike, got %d", count)
	}

	// 8. Foreign Key Failure: Comment on nonexistent blog
	_, err = repo.CreateComment(ctx, &models.Comment{
		Content:  "Orphan comment",
		BlogID:   uuid.New().String(), // nonexistent
		AuthorID: user.ID,
	})
	if err == nil {
		t.Error("expected foreign key violation for nonexistent blogId, got nil")
	}
}

func TestDataRecord_And_ContactInquiry(t *testing.T) {
	db, repo := getTestDB(t)
	if db == nil {
		return
	}

	ctx := context.Background()
	tag := uuid.New().String()[:8]

	// 1. DataRecord
	dr, err := repo.CreateDataRecord(ctx, &models.DataRecord{
		Title:       "Cancer Registry Sync " + tag,
		Description: ptr("Daily aggregate patient metric export"),
		Status:      "pending",
	})
	if err != nil {
		t.Fatalf("CreateDataRecord failed: %v", err)
	}
	t.Cleanup(func() {
		_, _ = db.Pool.Exec(ctx, `DELETE FROM "DataRecord" WHERE "id" = $1`, dr.ID)
	})

	fetchedDR, err := repo.GetDataRecordByID(ctx, dr.ID)
	if err != nil {
		t.Fatalf("GetDataRecordByID failed: %v", err)
	}
	if fetchedDR.Title != dr.Title {
		t.Errorf("expected title %q, got %q", dr.Title, fetchedDR.Title)
	}

	// 2. ContactInquiry
	ci, err := repo.CreateContactInquiry(ctx, &models.ContactInquiry{
		FullName: "Amina Al-Mansoor " + tag,
		Email:    ptr(fmt.Sprintf("inquiry_%s@test.local", tag)),
		WhoFor:   ptr("Family Member"),
		Message:  ptr("Seeking second opinion on histopathology results."),
		Phone:    ptr("+971 50 123 4567"),
		Agree:    true,
		Status:   "pending",
	})
	if err != nil {
		t.Fatalf("CreateContactInquiry failed: %v", err)
	}
	t.Cleanup(func() {
		_, _ = db.Pool.Exec(ctx, `DELETE FROM "ContactInquiry" WHERE "id" = $1`, ci.ID)
	})

	fetchedCI, err := repo.GetContactInquiryByID(ctx, ci.ID)
	if err != nil {
		t.Fatalf("GetContactInquiryByID failed: %v", err)
	}
	if fetchedCI.FullName != ci.FullName || (fetchedCI.Email != nil && ci.Email != nil && *fetchedCI.Email != *ci.Email) {
		t.Errorf("contact inquiry mismatch: got %+v", fetchedCI)
	}
}

func ptr[T any](v T) *T {
	return &v
}
