package pdf_test

import (
	"bytes"
	"errors"
	"runtime"
	"testing"
	"time"

	"healcancer/backend/internal/pdf"
)

func TestGeneratePrescription_ValidRepresentativeDocument(t *testing.T) {
	service := pdf.NewService()

	input := pdf.PrescriptionInput{
		DoctorName:    "Dr. Ananya Roy",
		Qualification: "MBBS, MD (Radiation Oncology), DNB",
		PatientName:   "Rajesh Kumar",
		Age:           58,
		Gender:        "Male",
		Phone:         "+91 98765 43210",
		Bucket:        "HIGH",
		Score:         82,
		Reasons: []string{
			"Persistent non-productive cough > 6 weeks",
			"Heavy smoking history (30 pack-years)",
			"Unexplained weight loss (7 kg in 2 months)",
		},
		Tests: []pdf.TestItem{
			{
				Name:         "High-Resolution Computed Tomography (HRCT) Thorax",
				Category:     "Radiology / Imaging",
				Instructions: "Contrast-enhanced, fasting 4 hours prior",
			},
			{
				Name:         "Complete Blood Count (CBC) with ESR",
				Category:     "Hematology",
				Instructions: "Fasting morning sample",
			},
			{
				Name:         "Carcinoembryonic Antigen (CEA) Tumor Marker",
				Category:     "Oncology Biomarkers",
				Instructions: "Standard serum draw",
			},
		},
		Notes:      "Urgent consultation recommended upon retrieval of HRCT Thorax films. Do not delay imaging.",
		IssuedDate: "21 Oct 2026",
	}

	// Measure memory heap allocation
	var mBefore, mAfter runtime.MemStats
	runtime.GC()
	runtime.ReadMemStats(&mBefore)

	start := time.Now()
	pdfBytes, err := service.GeneratePrescription(input)
	duration := time.Since(start)

	runtime.ReadMemStats(&mAfter)
	allocatedMB := float64(mAfter.TotalAlloc-mBefore.TotalAlloc) / (1024 * 1024)

	if err != nil {
		t.Fatalf("GeneratePrescription failed: %v", err)
	}

	if len(pdfBytes) < 1000 {
		t.Fatalf("PDF output too small (%d bytes), expected >1000 bytes", len(pdfBytes))
	}

	// Verify standard PDF header magic bytes "%PDF-"
	if !bytes.HasPrefix(pdfBytes, []byte("%PDF-")) {
		t.Fatalf("output does not have valid PDF magic byte header, got: %s", string(pdfBytes[:8]))
	}

	t.Logf("PDF generated successfully: Size=%d bytes, Latency=%v, HeapAlloc=%.2f MB", len(pdfBytes), duration, allocatedMB)

	// Memory governance assertion: strictly <15 MB RAM (governance limit)
	if allocatedMB > 15.0 {
		t.Errorf("Heap allocation exceeded governance limit: %.2f MB > 15.0 MB", allocatedMB)
	}

	// Latency assertion: <100ms
	if duration > 100*time.Millisecond {
		t.Errorf("PDF generation latency exceeded threshold: %v > 100ms", duration)
	}
}

func TestGeneratePrescription_Validation_FailureHandling(t *testing.T) {
	service := pdf.NewService()

	// 1. Missing DoctorName
	_, err := service.GeneratePrescription(pdf.PrescriptionInput{
		DoctorName:  "",
		PatientName: "Patient Name",
	})
	if err == nil || !errors.Is(err, pdf.ErrInvalidPrescriptionData) {
		t.Errorf("expected ErrInvalidPrescriptionData for missing doctorName, got: %v", err)
	}

	// 2. Missing PatientName
	_, err = service.GeneratePrescription(pdf.PrescriptionInput{
		DoctorName:  "Dr. Doctor",
		PatientName: "   ",
	})
	if err == nil || !errors.Is(err, pdf.ErrInvalidPrescriptionData) {
		t.Errorf("expected ErrInvalidPrescriptionData for missing patientName, got: %v", err)
	}
}
