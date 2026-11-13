package models

import (
	"encoding/json"
	"time"
)

// Enum Types matching PostgreSQL schema
type Role string

const (
	RoleSuperAdmin   Role = "SUPERADMIN"
	RoleForeignAdmin Role = "FOREIGN_ADMIN"
	RoleAdmin      Role = "ADMIN"
	RoleDoctor     Role = "DOCTOR"
	RoleNurse      Role = "NURSE"
	RoleLabOwner   Role = "LAB_OWNER"
	RolePatient    Role = "PATIENT"
	RoleUser       Role = "USER"
	RolePending    Role = "PENDING"
)

type SubmissionType string

const (
	SubmissionDiagnosed          SubmissionType = "diagnosed"
	SubmissionPrescriptionUpload SubmissionType = "prescription_upload"
	SubmissionConsultation       SubmissionType = "consultation"
)

type HistoryStatus string

const (
	HistoryPending   HistoryStatus = "pending"
	HistoryInReview  HistoryStatus = "in_review"
	HistoryContacted HistoryStatus = "contacted"
)

type BlogStatus string

const (
	BlogDraft           BlogStatus = "DRAFT"
	BlogPendingApproval BlogStatus = "PENDING_APPROVAL"
	BlogApproved        BlogStatus = "APPROVED"
	BlogRejected        BlogStatus = "REJECTED"
	BlogPublished       BlogStatus = "PUBLISHED"
)

// User models medical staff, admins, and editorial users.
type User struct {
	ID                 string    `json:"id"`
	ClerkID            *string   `json:"clerkId,omitempty"`
	Email              string    `json:"email"`
	Password           *string   `json:"-"` // Never expose in JSON serialization
	FirstName          *string   `json:"firstName,omitempty"`
	LastName           *string   `json:"lastName,omitempty"`
	ImageURL           *string   `json:"imageUrl,omitempty"`
	Role               Role      `json:"role"`
	Country            *string   `json:"country,omitempty"`
	Qualification      *string   `json:"qualification,omitempty"`
	Experience         *int      `json:"experience,omitempty"`
	MustChangePassword bool      `json:"mustChangePassword"`
	CreatedAt          time.Time `json:"createdAt"`
	UpdatedAt          time.Time `json:"updatedAt"`
}

// Patient models patient identities and profile records.
type Patient struct {
	ID                 string          `json:"id"`
	PatientID          *string         `json:"patientId,omitempty"`
	Name               string          `json:"name"`
	Email              *string         `json:"email,omitempty"`
	Phone              *string         `json:"phone,omitempty"`
	Password           string          `json:"-"` // Never expose in JSON serialization
	Relation           *string         `json:"relation,omitempty"`
	OTPCode            *string         `json:"-"`
	OTPExpires         *time.Time      `json:"-"`
	ProfileImageURL    *string         `json:"profileImageUrl,omitempty"`
	PhoneNumber        *string         `json:"phoneNumber,omitempty"`
	Gender             *string         `json:"gender,omitempty"`
	DateOfBirth        *time.Time      `json:"dateOfBirth,omitempty"`
	BloodGroup         *string         `json:"bloodGroup,omitempty"`
	Address            json.RawMessage `json:"address,omitempty"`
	ExistingConditions json.RawMessage `json:"existingConditions,omitempty"`
	Allergies          json.RawMessage `json:"allergies,omitempty"`
	FamilyHistory      json.RawMessage `json:"familyHistory,omitempty"`
	CurrentMedications json.RawMessage `json:"currentMedications,omitempty"`
	PastSurgeries      json.RawMessage `json:"pastSurgeries,omitempty"`
	Lifestyle          json.RawMessage `json:"lifestyle,omitempty"`
	EmergencyContact   json.RawMessage `json:"emergencyContact,omitempty"`
	CreatedAt          time.Time       `json:"createdAt"`
	UpdatedAt          time.Time       `json:"updatedAt"`
}

// ReportAnalysis stores structured AI summaries of patient diagnostic reports.
type ReportAnalysis struct {
	ID             string          `json:"id"`
	PatientID      string          `json:"patientId"`
	LastAnalyzedAt time.Time       `json:"lastAnalyzedAt"`
	ReportIDs      json.RawMessage `json:"reportIds"`
	Analysis       json.RawMessage `json:"analysis"`
	Version        int             `json:"version"`
	CreatedAt      time.Time       `json:"createdAt"`
	UpdatedAt      time.Time       `json:"updatedAt"`
}

// PatientHistory records clinical intake submissions and diagnosed status.
type PatientHistory struct {
	ID                    string          `json:"id"`
	PatientID             string          `json:"patientId"`
	SubmissionType        SubmissionType  `json:"submissionType"`
	IsAlreadyDiagnosed    *bool           `json:"isAlreadyDiagnosed,omitempty"`
	CancerStage           *string         `json:"cancerStage,omitempty"`
	PrescriptionFiles     json.RawMessage `json:"prescriptionFiles,omitempty"`
	CloudinaryURLs        json.RawMessage `json:"cloudinaryUrls,omitempty"`
	ConsultationRequested *bool           `json:"consultationRequested,omitempty"`
	PatientName           string          `json:"patientName"`
	Age                   int             `json:"age"`
	Gender                string          `json:"gender"`
	Weight                *float64        `json:"weight,omitempty"`
	KnownDiseases         *string         `json:"knownDiseases,omitempty"`
	AdditionalNotes       *string         `json:"additionalNotes,omitempty"`
	PrescriptionImageURL  *string         `json:"prescriptionImageUrl,omitempty"`
	OCRRawExtractedText   *string         `json:"ocrRawExtractedText,omitempty"`
	Status                HistoryStatus   `json:"status"`
	CreatedAt             time.Time       `json:"createdAt"`
	UpdatedAt             time.Time       `json:"updatedAt"`
}

// PatientHistoryDetails stores detailed drug, chemotherapy, and radiation regimens.
type PatientHistoryDetails struct {
	ID                   string          `json:"id"`
	HistoryID            string          `json:"historyId"`
	DrugExtracts         json.RawMessage `json:"drugExtracts,omitempty"`
	DiagnosticProcedures json.RawMessage `json:"diagnosticProcedures,omitempty"`
	SurgicalRadiation    json.RawMessage `json:"surgicalRadiation,omitempty"`
	Summary              *string         `json:"summary,omitempty"`
	CreatedAt            time.Time       `json:"createdAt"`
	UpdatedAt            time.Time       `json:"updatedAt"`
}

// Doctor models standalone doctor profiles.
type Doctor struct {
	ID                 string    `json:"id"`
	Name               string    `json:"name"`
	Email              string    `json:"email"`
	Qualification      string    `json:"qualification"`
	Experience         int       `json:"experience"`
	Password           string    `json:"-"`
	MustChangePassword bool      `json:"mustChangePassword"`
	Role               string    `json:"role"`
	CreatedAt          time.Time `json:"createdAt"`
	UpdatedAt          time.Time `json:"updatedAt"`
}

// TreatmentPlan models clinical oncologist treatment prescriptions.
type TreatmentPlan struct {
	ID               string          `json:"id"`
	DoctorID         string          `json:"doctorId"`
	PatientHistoryID string          `json:"patientHistoryId"`
	Diagnosis        string          `json:"diagnosis"`
	Medications      json.RawMessage `json:"medications"`
	Notes            *string         `json:"notes,omitempty"`
	FollowUpDate     *time.Time      `json:"followUpDate,omitempty"`
	CreatedAt        time.Time       `json:"createdAt"`
	UpdatedAt        time.Time       `json:"updatedAt"`
}

// RiskAssessment stores user risk screening questionnaires.
type RiskAssessment struct {
	ID                 string          `json:"id"`
	Name               string          `json:"name"`
	Age                int             `json:"age"`
	Phone              string          `json:"phone"`
	Gender             string          `json:"gender"`
	Answers            json.RawMessage `json:"answers"`
	TriggerQuestionIDs json.RawMessage `json:"triggerQuestionIds,omitempty"`
	Bucket             string          `json:"bucket"`
	Score              *int            `json:"score,omitempty"`
	Reasons            json.RawMessage `json:"reasons"`
	RecommendedAction  string          `json:"recommendedAction"`
	Email              *string         `json:"email,omitempty"`
	Country            *string         `json:"country,omitempty"`
	State              *string         `json:"state,omitempty"`
	LGA                *string         `json:"lga,omitempty"`
	Program            *string         `json:"program,omitempty"`
	ContactNotes       *string         `json:"contactNotes,omitempty"`
	LastContactedAt    *time.Time      `json:"lastContactedAt,omitempty"`
	Status             int             `json:"status"` // 0: Not Contacted, 1: Contacted, 2: Escalated
	CreatedAt          time.Time       `json:"createdAt"`
	UpdatedAt          time.Time       `json:"updatedAt"`
}

// PrescriptionRecord models digital prescriptions issued by doctors.
type PrescriptionRecord struct {
	ID               string          `json:"id"`
	RiskAssessmentID string          `json:"riskAssessmentId"`
	DoctorID         string          `json:"doctorId"`
	PDFURL           string          `json:"pdfUrl"`
	AudioURL         string          `json:"audioUrl"`
	Tests            json.RawMessage `json:"tests"`
	Notes            *string         `json:"notes,omitempty"`
	CreatedAt        time.Time       `json:"createdAt"`
}

// Blog models educational editorial articles.
type Blog struct {
	ID              string          `json:"id"`
	Title           string          `json:"title"`
	Slug            string          `json:"slug"`
	Content         json.RawMessage `json:"content"`
	Status          BlogStatus      `json:"status"`
	IsFeatured      bool            `json:"isFeatured"`
	AuthorID        string          `json:"authorId"`
	ApprovedBy      *string         `json:"approvedBy,omitempty"`
	RejectionReason *string         `json:"rejectionReason,omitempty"`
	FeaturedImage   *string         `json:"featuredImage,omitempty"`
	FeaturedImageAlt *string        `json:"featuredImageAlt,omitempty"`
	BlogAuthorID    *string         `json:"blogAuthorId,omitempty"`
	ReviewerID      *string         `json:"reviewerId,omitempty"`
	SEOTitle        *string         `json:"seoTitle,omitempty"`
	SEODescription  *string         `json:"seoDescription,omitempty"`
	SEOKeywords     *string         `json:"seoKeywords,omitempty"`
	DirectSummary   *string         `json:"directSummary,omitempty"`
	StructuredData  *string         `json:"structuredData,omitempty"`
	OriginalBlogID  *string         `json:"originalBlogId,omitempty"`
	CreatedAt       time.Time       `json:"createdAt"`
	UpdatedAt       time.Time       `json:"updatedAt"`
}

// Author models blog authors.
type Author struct {
	ID          string    `json:"id"`
	Name        string    `json:"name"`
	Image       *string   `json:"image,omitempty"`
	Description *string   `json:"description,omitempty"`
	Occupation  *string   `json:"occupation,omitempty"`
	Position    *string   `json:"position,omitempty"`
	CreatedAt   time.Time `json:"createdAt"`
	UpdatedAt   time.Time `json:"updatedAt"`
}

// Reviewer models verified clinical reviewers of public blogs.
type Reviewer struct {
	ID             string          `json:"id"`
	Name           string          `json:"name"`
	Image          *string         `json:"image,omitempty"`
	Description    *string         `json:"description,omitempty"`
	Occupation     *string         `json:"occupation,omitempty"`
	SignatureQuote *string         `json:"signatureQuote,omitempty"`
	Career         json.RawMessage `json:"career,omitempty"`
	OfficeLocation *string         `json:"officeLocation,omitempty"`
	CreatedAt      time.Time       `json:"createdAt"`
	UpdatedAt      time.Time       `json:"updatedAt"`
}

// UserSummary represents lightweight author details for blogs and comments.
type UserSummary struct {
	ID            string  `json:"id"`
	ClerkID       *string `json:"clerkId,omitempty"`
	FirstName     *string `json:"firstName,omitempty"`
	LastName      *string `json:"lastName,omitempty"`
	Email         *string `json:"email,omitempty"`
	ImageURL      *string `json:"imageUrl,omitempty"`
	Role          Role    `json:"role,omitempty"`
	Qualification *string `json:"qualification,omitempty"`
}

// BlogWithAuthor extends Blog with user author details for admin & pending views.
type BlogWithAuthor struct {
	Blog
	Author *UserSummary `json:"author,omitempty"`
}

// BlogDetail extends Blog with full related entities (Author User, BlogAuthor, ReviewerProfile).
type BlogDetail struct {
	Blog
	Author          *UserSummary `json:"author,omitempty"`
	BlogAuthor      *Author      `json:"blogAuthor,omitempty"`
	ReviewerProfile *Reviewer    `json:"reviewerProfile,omitempty"`
	Reviewer        *UserSummary `json:"reviewer,omitempty"`
}

// CommentLikeSummary represents a like with userId.
type CommentLikeSummary struct {
	UserID string `json:"userId"`
}

// CommentWithDetails represents a comment with author and likes included.
type CommentWithDetails struct {
	ID        string               `json:"id"`
	Content   string               `json:"content"`
	BlogID    string               `json:"blogId"`
	AuthorID  string               `json:"authorId"`
	ParentID  *string              `json:"parentId,omitempty"`
	CreatedAt time.Time            `json:"createdAt"`
	UpdatedAt time.Time            `json:"updatedAt"`
	Author    *UserSummary         `json:"author,omitempty"`
	Likes     []CommentLikeSummary `json:"likes"`
}

// Comment models user comments on blogs.
type Comment struct {
	ID        string    `json:"id"`
	Content   string    `json:"content"`
	BlogID    string    `json:"blogId"`
	AuthorID  string    `json:"authorId"`
	ParentID  *string   `json:"parentId,omitempty"`
	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
}

// CommentLike models user likes on comments.
type CommentLike struct {
	ID        string    `json:"id"`
	CommentID string    `json:"commentId"`
	UserID    string    `json:"userId"`
	CreatedAt time.Time `json:"createdAt"`
}

// DataRecord models generic datasets.
type DataRecord struct {
	ID          string    `json:"id"`
	Title       string    `json:"title"`
	Description *string   `json:"description,omitempty"`
	Status      string    `json:"status"`
	CreatedAt   time.Time `json:"createdAt"`
	UpdatedAt   time.Time `json:"updatedAt"`
}

// ContactInquiry models public inquiries submitted via contact forms.
type ContactInquiry struct {
	ID        string    `json:"id"`
	FullName  string    `json:"fullName"`
	Email     *string   `json:"email,omitempty"`
	WhoFor    *string   `json:"whoFor,omitempty"`
	Message   *string   `json:"message,omitempty"`
	Phone     *string   `json:"phone,omitempty"`
	Agree     bool      `json:"agree"`
	Status    string    `json:"status"`
	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
}

// PatientSummary provides basic identification details for embedded patient relations.
type PatientSummary struct {
	PatientID *string `json:"patientId,omitempty"`
}

// PatientHistoryWithPatient combines PatientHistory with linked Patient metadata.
type PatientHistoryWithPatient struct {
	PatientHistory
	Patient *PatientSummary `json:"patient,omitempty"`
}

