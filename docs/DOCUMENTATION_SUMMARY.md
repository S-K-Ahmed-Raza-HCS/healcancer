# Documentation Summary

Welcome to the **Heal Cancer (Hospital)** project documentation. This file serves as the master entry point for developers, architects, and maintainers.

## Project Overview
A modern healthcare platform built with **Next.js 15**, designed to automate medical record analysis using **AI (Gemini)** and **OCR (Google Vision)**, while providing specialized workflows for patients and healthcare staff.

## Architecture Overview
The system follows a full-stack Next.js architecture using Server Actions for data mutations and specialized API routes for AI/OCR processing.
- **Frontend**: Next.js 15 (App Router), Tailwind CSS 4, Framer Motion.
- **Backend Services**: Google Cloud Vision (OCR), Google Gemini 2.0 (Analysis).
- **Data**: Neon PostgreSQL with Prisma ORM.

## Authentication & Roles
We use a hybrid authentication strategy:
- **Clerk**: Management of `SUPERADMIN` and `ADMIN`.
- **NextAuth**: Specialized healthcare roles:
    - **DOCTOR**: Clinical review and treatment.
    - **NURSE**: Triage and patient risk assessment.
    - **LAB_OWNER**: Diagnostic report management.
    - **PATIENT**: Personal health tracking.

## Patient Authentication System
The system uses a human-readable `patientId` (e.g., `HCS-0001-01`) and a `password` for secure access.
- **Dashboard**: `/patient/dashboard` with high-priority "Today" intelligence panel.
- **UI Components**: Specialized `Sidebar`, `Topbar`, `TodayCard`, and `DashboardCards`.
- **Intelligence Layer**: Actionable insights for appointments, refills, tests, and urgent alerts.
- **Journey**: Timeline-based clinical event tracking.
- **Logic**: Handled by Auth.js using a Credentials provider.

## Database Models
Key models and fields include:
- **RiskAssessment**: Tracks patient pre-screening with an integer `status` field:
    - `0`: Not Contacted (New)
    - `1`: Contacted (Archived)
    - `2`: Escalated (Priority)
- **Prescription**: Detailed clinical records with diagnostic tests and audio instructions.
- **Patient**: Stores user credentials and profile with a unique human-readable `patientId` (Format: `HCS-XXXX-YY`).
- **PatientHistory**: Stores AI-categorized medical data (Drugs, Procedures, etc).

## Dashboards
- **Admin**: User management (Staff creation) and content moderation.
- **Doctor**: Patient queue management and clinical records.
- **Nurse**: Triage system with priority filters and contacted history.
- **Patient**: AI-powered health report uploads and tracking.

## APIs
- **/api/nurse/risk-assessments**: Fetch sorted triage cases.
- **/api/nurse/update-risk-status**: PATCH endpoint for triage transitions.
- **/api/doctor/prescription**: POST endpoint for clinical prescriptions.
- **/api/upload/ocr**: Google Vision integration for text extraction.

## Documentation Map
| Category | Document |
| :--- | :--- |
| **Architecture** | [Architecture Overview](file:///c:/Users/hp/Desktop/Next%20Js/ahmed nextjs project/hospital/docs/architecture_overview.md), [RBAC Design](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/docs/architecture/role-based-access.md), [Database Schema](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/docs/architecture/database-schema.md): Detailed explanation of Prisma models and relations., [Project Overview](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/docs/architecture/project-overview.md): High-level project goals and architecture., [Prescription PDF System](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/docs/components/prescription-pdf-system.md): Logic for converting builder data into formal archives. |
| **APIs** | [API Documentation](file:///c:/Users/hp/Desktop/Next%20Js/ahmed nextjs project/hospital/docs/api_documentation.md), [Nurse APIs](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/docs/api/nurse-apis.md), [Doctor APIs](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/docs/api/doctor-apis.md) |
| **Components** | [Nurse Dashboard](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/docs/components/nurse-dashboard.md), [Doctor Dashboard](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/docs/components/doctor-dashboard.md), [Prescription Builder](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/docs/components/digital-prescription-builder.md) |
| **Engineering** | [Developer Onboarding](file:///c:/Users/hp/Desktop/Next%20Js/ahmed nextjs project/hospital/docs/developer_onboarding.md), [Knowledge Transfer](file:///c:/Users/hp/Desktop/Next%20Js/ahmed nextjs project/hospital/docs/knowledge_transfer.md) |
| **Setup & Ops** | [Deployment Guide](file:///c:/Users/hp/Desktop/Next%20Js/ahmed nextjs project/hospital/docs/deployment_guide.md), [Database Migrations](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/docs/setup/database-migrations.md) |
