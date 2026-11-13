package locations

import (
	_ "embed"
	"encoding/json"
	"errors"
	"strings"
	"sync"
)

//go:embed nigeria_lgas.json
var nigeriaLGAsRaw []byte

// StateLGAs represents a Nigerian State (or FCT) and its canonical LGAs.
type StateLGAs struct {
	State string   `json:"state"`
	LGAs  []string `json:"lgas"`
}

var (
	ErrInvalidNigeriaState = errors.New("invalid Nigerian state")
	ErrInvalidNigeriaLGA   = errors.New("invalid Nigerian LGA for state")
	ErrMissingNigeriaLGA   = errors.New("local government area (LGA) is required for Nigeria assessments")
)

var (
	loadOnce       sync.Once
	nigeriaEntries []StateLGAs
	stateMap       map[string]string            // lower(alias/name) -> canonical state
	lgaMap         map[string]map[string]string // canonical state -> lower/norm(lga) -> canonical lga
)

func initDataset() {
	loadOnce.Do(func() {
		var parsed []StateLGAs
		if err := json.Unmarshal(nigeriaLGAsRaw, &parsed); err != nil {
			panic("failed to parse embedded nigeria_lgas.json: " + err.Error())
		}
		nigeriaEntries = parsed
		stateMap = make(map[string]string, len(parsed)+8)
		lgaMap = make(map[string]map[string]string, len(parsed))

		for _, entry := range parsed {
			lowerState := strings.ToLower(strings.TrimSpace(entry.State))
			stateMap[lowerState] = entry.State

			lgasForState := make(map[string]string, len(entry.LGAs)*2)
			for _, lga := range entry.LGAs {
				lgasForState[strings.ToLower(lga)] = lga
				lgasForState[normalizeToken(lga)] = lga
			}
			lgaMap[entry.State] = lgasForState
		}

		// Common Nigeria state aliases
		stateMap["fct abuja"] = "FCT"
		stateMap["abuja"] = "FCT"
		stateMap["federal capital territory"] = "FCT"
		stateMap["f.c.t"] = "FCT"
		stateMap["f.c.t."] = "FCT"
		stateMap["nassarawa"] = "Nasarawa"

		if fctMap, ok := lgaMap["FCT"]; ok {
			fctMap["amac"] = "Abuja Municipal Area Council (AMAC)"
			fctMap["abuja municipal"] = "Abuja Municipal Area Council (AMAC)"
		}
	})
}

func normalizeToken(s string) string {
	s = strings.ToLower(strings.TrimSpace(s))
	s = strings.NewReplacer("-", " ", "/", " ").Replace(s)
	return strings.Join(strings.Fields(s), " ")
}

// ListNigeriaStates returns a copy of all 36 states + FCT with their canonical LGAs.
func ListNigeriaStates() []StateLGAs {
	initDataset()
	out := make([]StateLGAs, len(nigeriaEntries))
	copy(out, nigeriaEntries)
	return out
}

// NormalizeNigeriaState resolves a state name or common alias to its canonical Nigeria state string.
func NormalizeNigeriaState(input string) (string, bool) {
	initDataset()
	cleaned := strings.TrimSpace(input)
	if cleaned == "" {
		return "", false
	}
	cleanedLower := strings.ToLower(cleaned)
	cleanedLower = strings.TrimSuffix(cleanedLower, " state")
	cleanedLower = strings.TrimSpace(cleanedLower)

	canonical, ok := stateMap[cleanedLower]
	return canonical, ok
}

// ValidateNigeriaLocation validates and normalizes (state, lga) against the canonical 37-state / 774-LGA dataset.
func ValidateNigeriaLocation(stateInput, lgaInput string) (string, string, error) {
	canonicalState, ok := NormalizeNigeriaState(stateInput)
	if !ok {
		return "", "", ErrInvalidNigeriaState
	}

	cleanedLGA := strings.TrimSpace(lgaInput)
	if cleanedLGA == "" {
		return "", "", ErrMissingNigeriaLGA
	}
	lgaLower := strings.ToLower(cleanedLGA)
	lgaLower = strings.TrimSuffix(lgaLower, " lga")
	lgaLower = strings.TrimSpace(lgaLower)

	lgas := lgaMap[canonicalState]
	if canonicalLGA, exists := lgas[lgaLower]; exists {
		return canonicalState, canonicalLGA, nil
	}
	if canonicalLGA, exists := lgas[normalizeToken(lgaLower)]; exists {
		return canonicalState, canonicalLGA, nil
	}

	return "", "", ErrInvalidNigeriaLGA
}

