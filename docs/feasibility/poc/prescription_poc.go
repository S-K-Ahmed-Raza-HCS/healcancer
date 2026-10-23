package main

import (
	"fmt"
	"log"
	"runtime"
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

// PrescriptionData models the exact clinical input fields from src/lib/pdf-generator.ts
type PrescriptionData struct {
	DoctorName     string
	Qualification  string
	PatientName    string
	Age            int
	Gender         string
	Phone          string
	Bucket         string // LOW, MEDIUM, HIGH
	Score          int
	Reasons        []string
	Tests          []TestItem
	Notes          string
	IssuedDate     string
}

type TestItem struct {
	Name         string
	Category     string
	Instructions string
}

// BuildPrescriptionPDF generates an A4 PDF prescription in pure Go without browser dependencies.
func BuildPrescriptionPDF(data PrescriptionData) ([]byte, error) {
	cfg := config.NewBuilder().
		WithPageSize(pagesize.A4).
		WithTopMargin(10).
		WithBottomMargin(10).
		WithLeftMargin(10).
		WithRightMargin(10).
		Build()

	m := maroto.New(cfg)

	// --- Header Section: Doctor / Clinic Header ---
	m.AddRows(
		row.New(12).Add(
			col.New(8).Add(
				text.New(data.DoctorName, props.Text{
					Style: fontstyle.Bold,
					Size:  14,
					Color: &props.Color{Red: 16, Green: 85, Blue: 154},
				}),
				text.New(data.Qualification, props.Text{
					Size: 9,
					Top:  5,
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
				text.New("Date: "+data.IssuedDate, props.Text{
					Size:  9,
					Top:   5,
					Align: align.Right,
				}),
			),
		),
		line.NewRow(2, props.Line{Color: &props.Color{Red: 200, Green: 200, Blue: 200}}),
	)

	// --- Patient Information Box ---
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
			col.New(4).Add(text.New("Name: "+data.PatientName, props.Text{Size: 9, Style: fontstyle.Bold})),
			col.New(2).Add(text.New(fmt.Sprintf("Age: %d", data.Age), props.Text{Size: 9})),
			col.New(2).Add(text.New("Gender: "+data.Gender, props.Text{Size: 9})),
			col.New(4).Add(text.New("Phone: "+data.Phone, props.Text{Size: 9})),
		),
		row.New(8).Add(
			col.New(6).Add(text.New(fmt.Sprintf("Risk Assessment Category: %s (Score: %d)", data.Bucket, data.Score), props.Text{
				Size:  9,
				Style: fontstyle.Bold,
				Color: &props.Color{Red: 180, Green: 40, Blue: 40},
			})),
		),
		line.NewRow(2, props.Line{Color: &props.Color{Red: 220, Green: 220, Blue: 220}}),
	)

	// --- Prescribed Diagnostic Tests ---
	m.AddRows(
		row.New(8).Add(
			col.New(12).Add(
				text.New("RECOMMENDED ONCOLOGY INVESTIGATIONS & TESTS", props.Text{
					Style: fontstyle.Bold,
					Size:  10,
					Color: &props.Color{Red: 16, Green: 85, Blue: 154},
				}),
			),
		),
	)

	for i, t := range data.Tests {
		m.AddRows(
			row.New(7).Add(
				col.New(1).Add(text.New(fmt.Sprintf("%d.", i+1), props.Text{Size: 9, Style: fontstyle.Bold})),
				col.New(5).Add(text.New(t.Name, props.Text{Size: 9, Style: fontstyle.Bold})),
				col.New(3).Add(text.New(t.Category, props.Text{Size: 8, Color: &props.Color{Red: 90, Green: 90, Blue: 90}})),
				col.New(3).Add(text.New(t.Instructions, props.Text{Size: 8})),
			),
		)
	}

	m.AddRows(
		line.NewRow(2, props.Line{Color: &props.Color{Red: 220, Green: 220, Blue: 220}}),
	)

	// --- Clinical Notes & Instructions ---
	if data.Notes != "" {
		m.AddRows(
			row.New(7).Add(
				col.New(12).Add(
					text.New("CLINICAL NOTES & ADVICE", props.Text{Style: fontstyle.Bold, Size: 10}),
				),
			),
			row.New(12).Add(
				col.New(12).Add(
					text.New(data.Notes, props.Text{Size: 9}),
				),
			),
		)
	}

	// --- Footer & Signature ---
	m.AddRows(
		row.New(20).Add(
			col.New(6).Add(
				text.New("Emergency Helpline: +91-1800-HEAL-CARE", props.Text{Size: 8, Color: &props.Color{Red: 120, Green: 120, Blue: 120}}),
				text.New("Confidential Medical Document - Generated via Heal-Cancer Platform", props.Text{Size: 7, Top: 4, Color: &props.Color{Red: 150, Green: 150, Blue: 150}}),
			),
			col.New(6).Add(
				text.New("Doctor's Authorized Signature", props.Text{Size: 9, Style: fontstyle.Bold, Align: align.Right}),
				text.New(data.DoctorName, props.Text{Size: 8, Top: 4, Align: align.Right}),
			),
		),
	)

	doc, err := m.Generate()
	if err != nil {
		return nil, fmt.Errorf("generating prescription pdf: %w", err)
	}

	return doc.GetBytes(), nil
}

func main() {
	// Synthetic test fixture matching existing layout inputs
	sample := PrescriptionData{
		DoctorName:    "Dr. Ananya Sharma, MD",
		Qualification: "Consultant Medical Oncologist | AIIMS New Delhi",
		PatientName:   "Rajesh Kumar (Synthetic Test)",
		Age:           54,
		Gender:        "Male",
		Phone:         "+91-9876543210",
		Bucket:        "HIGH",
		Score:         78,
		Reasons:       []string{"Persistent weight loss", "Elevated CEA tumor marker"},
		Tests: []TestItem{
			{Name: "Whole Body PET-CT Scan", Category: "Radiology", Instructions: "Fasting 6 hours prior"},
			{Name: "Complete Blood Count & Liver Function", Category: "Pathology", Instructions: "Morning sample"},
			{Name: "Serum CEA & CA 19-9", Category: "Tumor Marker", Instructions: "Standard draw"},
		},
		Notes:      "Follow up in oncology outpatient department with PET-CT film within 7 days.",
		IssuedDate: time.Now().Format("02-Jan-2006"),
	}

	var m1, m2 runtime.MemStats
	runtime.GC()
	runtime.ReadMemStats(&m1)

	start := time.Now()
	pdfBytes, err := BuildPrescriptionPDF(sample)
	duration := time.Since(start)

	runtime.ReadMemStats(&m2)

	if err != nil {
		log.Fatalf("PDF Generation Failed: %v", err)
	}

	allocMB := float64(m2.TotalAlloc-m1.TotalAlloc) / (1024 * 1024)
	fmt.Printf("=== Maroto PDF PoC Generation Success ===\n")
	fmt.Printf("PDF Output Size: %d bytes (%.2f KB)\n", len(pdfBytes), float64(len(pdfBytes))/1024)
	fmt.Printf("Generation Time: %v\n", duration)
	fmt.Printf("Heap Memory Allocated: %.2f MB\n", allocMB)
}
