package models

import (
	"encoding/json"
	"time"
)

// RegionalPartnerType defines facility classifications.
type RegionalPartnerType string

const (
	PartnerTypeHospital RegionalPartnerType = "HOSPITAL"
	PartnerTypeSociety  RegionalPartnerType = "SOCIETY"
	PartnerTypeClinic   RegionalPartnerType = "CLINIC"
)

// InquiryChannel defines how patient reached out.
type InquiryChannel string

const (
	InquiryChannelPhone           InquiryChannel = "PHONE"
	InquiryChannelWhatsApp        InquiryChannel = "WHATSAPP"
	InquiryChannelCallbackRequest InquiryChannel = "CALLBACK_REQUEST"
)

// InquiryStatus defines the triage state of a consultation inquiry.
type InquiryStatus int

const (
	InquiryStatusPending   InquiryStatus = 0
	InquiryStatusContacted InquiryStatus = 1
	InquiryStatusConfirmed InquiryStatus = 2
	InquiryStatusCompleted InquiryStatus = 3
	InquiryStatusCancelled InquiryStatus = 4
)

// RegionalPartner models a verified hospital or cancer support society.
type RegionalPartner struct {
	ID             string          `json:"id"`
	Name           string          `json:"name"`
	Type           string          `json:"type"` // HOSPITAL or SOCIETY
	Country        string          `json:"country"` // Nigeria or India
	City           string          `json:"city"`
	State          *string         `json:"state,omitempty"`
	Address        string          `json:"address"`
	Phone          string          `json:"phone"`
	WhatsApp       *string         `json:"whatsapp,omitempty"`
	Email          *string         `json:"email,omitempty"`
	Website        *string         `json:"website,omitempty"`
	Services       json.RawMessage `json:"services"` // string array JSON
	Description    *string         `json:"description,omitempty"`
	OperatingHours *string         `json:"operatingHours,omitempty"`
	IsVerified     bool            `json:"isVerified"`
	IsActive       bool            `json:"isActive"`
	CreatedBy      *string         `json:"createdBy,omitempty"`
	CreatedAt      time.Time       `json:"createdAt"`
	UpdatedAt      time.Time       `json:"updatedAt"`
}

// ConsultationInquiry records patient intent or booking request.
type ConsultationInquiry struct {
	ID               string           `json:"id"`
	RiskAssessmentID *string          `json:"riskAssessmentId,omitempty"`
	PartnerID        string           `json:"partnerId"`
	PartnerName      *string          `json:"partnerName,omitempty"` // Joined field
	PartnerType      *string          `json:"partnerType,omitempty"` // Joined field
	PatientName      string           `json:"patientName"`
	PatientPhone     string           `json:"patientPhone"`
	PatientEmail     *string          `json:"patientEmail,omitempty"`
	Country          string           `json:"country"`
	Channel          string           `json:"channel"` // PHONE, WHATSAPP, CALLBACK_REQUEST
	Status           int              `json:"status"`  // 0, 1, 2, 3, 4
	PreferredDate    *string          `json:"preferredDate,omitempty"`
	PatientNotes     *string          `json:"patientNotes,omitempty"`
	CoordinatorNotes *string          `json:"coordinatorNotes,omitempty"`
	CreatedAt        time.Time        `json:"createdAt"`
	UpdatedAt        time.Time        `json:"updatedAt"`
}

// CreatePartnerInput payload
type CreatePartnerInput struct {
	Name           string          `json:"name"`
	Type           string          `json:"type"`
	Country        string          `json:"country"`
	City           string          `json:"city"`
	State          *string         `json:"state"`
	Address        string          `json:"address"`
	Phone          string          `json:"phone"`
	WhatsApp       *string         `json:"whatsapp"`
	Email          *string         `json:"email"`
	Website        *string         `json:"website"`
	Services       json.RawMessage `json:"services"`
	Description    *string         `json:"description"`
	OperatingHours *string         `json:"operatingHours"`
	IsVerified     *bool           `json:"isVerified"`
}

// UpdatePartnerInput payload
type UpdatePartnerInput struct {
	Name           *string          `json:"name"`
	Type           *string          `json:"type"`
	City           *string          `json:"city"`
	State          *string          `json:"state"`
	Address        *string          `json:"address"`
	Phone          *string          `json:"phone"`
	WhatsApp       *string          `json:"whatsapp"`
	Email          *string          `json:"email"`
	Website        *string          `json:"website"`
	Services       *json.RawMessage `json:"services"`
	Description    *string          `json:"description"`
	OperatingHours *string          `json:"operatingHours"`
	IsVerified     *bool            `json:"isVerified"`
	IsActive       *bool            `json:"isActive"`
}

// CreateInquiryInput payload
type CreateInquiryInput struct {
	RiskAssessmentID *string `json:"riskAssessmentId"`
	PartnerID        string  `json:"partnerId"`
	PatientName      string  `json:"patientName"`
	PatientPhone     string  `json:"patientPhone"`
	PatientEmail     *string `json:"patientEmail"`
	Country          *string `json:"country"`
	Channel          string  `json:"channel"` // PHONE, WHATSAPP, CALLBACK_REQUEST
	PreferredDate    *string `json:"preferredDate"`
	PatientNotes     *string `json:"patientNotes"`
}

// UpdateInquiryStatusInput payload
type UpdateInquiryStatusInput struct {
	Status           int     `json:"status"`
	CoordinatorNotes *string `json:"coordinatorNotes"`
}

