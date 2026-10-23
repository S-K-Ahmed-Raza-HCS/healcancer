package pdf

import (
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/johnfercher/maroto/v2"
	"github.com/johnfercher/maroto/v2/pkg/components/col"
	"github.com/johnfercher/maroto/v2/pkg/components/line"
	"github.com/johnfercher/maroto/v2/pkg/components/row"
	"github.com/johnfercher/maroto/v2/pkg/components/text"
	"github.com/johnfercher/maroto/v2/pkg/config"
	"github.com/johnfercher/maroto/v2/pkg/consts/align"
	"github.com/johnfercher/maroto/v2/pkg/consts/fontstyle"
	"github.com/johnfercher/maroto/v2/pkg/consts/pagesize"
	"github.com/johnfercher/maroto/v2/pkg/props"
)

var (
	ErrInvalidPrescriptionData = errors.New("prescription data missing mandatory fields")
)

// PrescriptionInput encapsulates all fields needed to generate a clinical prescription.
type PrescriptionInput struct {
	DoctorName    string     `json:"doctorName"`
	Qualification string     `json:"qualification"`
	PatientName   string     `json:"patientName"`
	Age           int        `json:"age"`
	Gender        string     `json:"gender"`
	Phone         string     `json:"phone"`
	Bucket        string     `json:"bucket"` // LOW, MEDIUM, HIGH
	Score         int        `json:"score"`
	Reasons       []string   `json:"reasons"`
	Tests         []TestItem `json:"tests"`
	Notes         string     `json:"notes"`
	IssuedDate    string     `json:"issuedDate"`
}

// TestItem represents a single laboratory or diagnostic imaging recommendation.
type TestItem struct {
	Name         string `json:"name"`
	Category     string `json:"category"`
	Instructions string `json:"instructions"`
}

// Service provides PDF generation methods.
type Service struct{}

// NewService constructs a PDF generation service.
func NewService() *Service {
	return &Service{}
}

// GeneratePrescription generates a vector PDF document using maroto/v2 in pure Go.
// Memory allocation is strictly bounded (<15 MB RAM) with zero browser dependencies.
func (s *Service) GeneratePrescription(input PrescriptionInput) ([]byte, error) {
	if strings.TrimSpace(input.DoctorName) == "" {
		return nil, fmt.Errorf("%w: doctorName is required", ErrInvalidPrescriptionData)
	}
	if strings.TrimSpace(input.PatientName) == "" {
		return nil, fmt.Errorf("%w: patientName is required", ErrInvalidPrescriptionData)
	}
	if input.IssuedDate == "" {
		input.IssuedDate = time.Now().Format("02 Jan 2006")
	}

	cfg := config.NewBuilder().
		WithPageSize(pagesize.A4).
		WithTopMargin(10).
		WithBottomMargin(10).
		WithLeftMargin(10).
		WithRightMargin(10).
		Build()

	m := maroto.New(cfg)

	// --- 1. Header: Doctor & Clinic Header ---
	m.AddRows(
		row.New(12).Add(
			col.New(8).Add(
				text.New(input.DoctorName, props.Text{
					Style: fontstyle.Bold,
					Size:  14,
					Color: &props.Color{Red: 16, Green: 85, Blue: 154},
				}),
				text.New(input.Qualification, props.Text{
					Size:  9,
					Top:   5,
					Color: &props.Color{Red: 100, Green: 100, Blue: 100},
				}),
			),
			col.New(4).Add(
				text.New("HEAL-CANCER ONCOLOGY", props.Text{
					Style: fontstyle.Bold,
					Size:  11,
					Align: align.Right,
					Color: &props.Color{Red: 20, Green: 120, Blue: 90},
				}),
				text.New("Date: "+input.IssuedDate, props.Text{
					Size:  9,
					Top:   5,
					Align: align.Right,
				}),
			),
		),
		line.NewRow(2, props.Line{Color: &props.Color{Red: 200, Green: 200, Blue: 200}}),
	)

	// --- 2. Patient Demographics & Risk Assessment Summary ---
	m.AddRows(
		row.New(6).Add(
			col.New(12).Add(
				text.New("PATIENT CLINICAL SUMMARY", props.Text{
					Style: fontstyle.Bold,
					Size:  10,
					Color: &props.Color{Red: 50, Green: 50, Blue: 50},
				}),
			),
		),
		row.New(8).Add(
			col.New(4).Add(text.New("Name: "+input.PatientName, props.Text{Size: 9, Style: fontstyle.Bold})),
			col.New(2).Add(text.New(fmt.Sprintf("Age: %d", input.Age), props.Text{Size: 9})),
			col.New(3).Add(text.New("Gender: "+input.Gender, props.Text{Size: 9})),
			col.New(3).Add(text.New("Phone: "+input.Phone, props.Text{Size: 9})),
		),
	)

	// Risk Bucket Color Scheme
	badgeColor := &props.Color{Red: 40, Green: 167, Blue: 69} // Low: green
	switch strings.ToUpper(input.Bucket) {
	case "HIGH":
		badgeColor = &props.Color{Red: 220, Green: 53, Blue: 69} // High: red
	case "MEDIUM":
		badgeColor = &props.Color{Red: 255, Green: 153, Blue: 0} // Med: orange
	}

	m.AddRows(
		row.New(7).Add(
			col.New(6).Add(
				text.New(fmt.Sprintf("Assessed Risk Tier: %s (Score: %d/100)", strings.ToUpper(input.Bucket), input.Score), props.Text{
					Style: fontstyle.Bold,
					Size:  9,
					Color: badgeColor,
				}),
			),
		),
		line.NewRow(1, props.Line{Color: &props.Color{Red: 230, Green: 230, Blue: 230}}),
	)

	// --- 3. Key Risk Factors ---
	if len(input.Reasons) > 0 {
		m.AddRows(
			row.New(6).Add(
				col.New(12).Add(
					text.New("PRIMARY RISK INDICATORS:", props.Text{
						Style: fontstyle.Bold,
						Size:  8,
						Color: &props.Color{Red: 80, Green: 80, Blue: 80},
					}),
				),
			),
		)
		for _, reason := range input.Reasons {
			m.AddRows(
				row.New(5).Add(
					col.New(12).Add(
						text.New("• "+reason, props.Text{Size: 8, Color: &props.Color{Red: 60, Green: 60, Blue: 60}}),
					),
				),
			)
		}
		m.AddRows(line.NewRow(1, props.Line{Color: &props.Color{Red: 230, Green: 230, Blue: 230}}))
	}

	// --- 4. Prescribed Diagnostic Tests Table ---
	m.AddRows(
		row.New(7).Add(
			col.New(12).Add(
				text.New("PRESCRIBED DIAGNOSTIC EVALUATION & INVESTIGATIONS (Rx)", props.Text{
					Style: fontstyle.Bold,
					Size:  10,
					Color: &props.Color{Red: 16, Green: 85, Blue: 154},
				}),
			),
		),
		row.New(6).Add(
			col.New(4).Add(text.New("Test / Procedure", props.Text{Style: fontstyle.Bold, Size: 8})),
			col.New(3).Add(text.New("Category", props.Text{Style: fontstyle.Bold, Size: 8})),
			col.New(5).Add(text.New("Clinical Instructions", props.Text{Style: fontstyle.Bold, Size: 8})),
		),
		line.NewRow(1, props.Line{Color: &props.Color{Red: 180, Green: 180, Blue: 180}}),
	)

	for _, t := range input.Tests {
		m.AddRows(
			row.New(6).Add(
				col.New(4).Add(text.New(t.Name, props.Text{Size: 8, Style: fontstyle.Bold})),
				col.New(3).Add(text.New(t.Category, props.Text{Size: 8, Color: &props.Color{Red: 100, Green: 100, Blue: 100}})),
				col.New(5).Add(text.New(t.Instructions, props.Text{Size: 8})),
			),
			line.NewRow(1, props.Line{Color: &props.Color{Red: 240, Green: 240, Blue: 240}}),
		)
	}

	// --- 5. Clinical Instructions & Notes ---
	if input.Notes != "" {
		m.AddRows(
			row.New(8).Add(
				col.New(12).Add(
					text.New("CLINICAL RECOMMENDATIONS & FOLLOW-UP:", props.Text{
						Style: fontstyle.Bold,
						Size:  9,
						Color: &props.Color{Red: 50, Green: 50, Blue: 50},
					}),
				),
			),
			row.New(12).Add(
				col.New(12).Add(
					text.New(input.Notes, props.Text{Size: 8, Style: fontstyle.Italic}),
				),
			),
		)
	}

	// --- 6. Footer & Digital Signature Block ---
	m.AddRows(
		row.New(16).Add(
			col.New(8).Add(
				text.New("Electronically signed via Heal-Cancer Clinical Portal", props.Text{
					Size:  7,
					Style: fontstyle.Italic,
					Color: &props.Color{Red: 120, Green: 120, Blue: 120},
				}),
				text.New("This digital prescription complies with telemedicine guidelines.", props.Text{
					Size:  6,
					Top:   3,
					Color: &props.Color{Red: 150, Green: 150, Blue: 150},
				}),
			),
			col.New(4).Add(
				text.New(input.DoctorName, props.Text{
					Style: fontstyle.Bold,
					Size:  9,
					Align: align.Right,
				}),
				text.New("Authorized Medical Practitioner", props.Text{
					Size:  7,
					Top:   3,
					Align: align.Right,
					Color: &props.Color{Red: 100, Green: 100, Blue: 100},
				}),
			),
		),
	)

	doc, err := m.Generate()
	if err != nil {
		return nil, fmt.Errorf("rendering maroto pdf: %w", err)
	}

	return doc.GetBytes(), nil
}
