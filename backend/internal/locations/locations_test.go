package locations

import "testing"

func TestNigeriaDatasetCountsAndValidation(t *testing.T) {
	entries := ListNigeriaStates()
	if len(entries) != 37 {
		t.Fatalf("expected 37 Nigerian states/FCT, got %d", len(entries))
	}

	totalLGAs := 0
	for _, entry := range entries {
		totalLGAs += len(entry.LGAs)
	}
	if totalLGAs != 774 {
		t.Fatalf("expected 774 Nigerian LGAs, got %d", totalLGAs)
	}

	// Alias resolution checks
	state, lga, err := ValidateNigeriaLocation("Abuja", "AMAC")
	if err != nil {
		t.Fatalf("expected valid FCT alias, got error: %v", err)
	}
	if state != "FCT" || lga != "Abuja Municipal Area Council (AMAC)" {
		t.Fatalf("unexpected normalization: state=%q lga=%q", state, lga)
	}

	state, lga, err = ValidateNigeriaLocation("Lagos State", "ikeja")
	if err != nil {
		t.Fatalf("expected valid Lagos/Ikeja, got error: %v", err)
	}
	if state != "Lagos" || lga != "Ikeja" {
		t.Fatalf("unexpected normalization: state=%q lga=%q", state, lga)
	}

	if _, _, err := ValidateNigeriaLocation("Lagos", ""); err == nil {
		t.Fatalf("expected error for missing LGA")
	}

	if _, _, err := ValidateNigeriaLocation("Lagos", "Nsukka"); err == nil {
		t.Fatalf("expected error for mismatched LGA (Nsukka is in Enugu, not Lagos)")
	}
}

