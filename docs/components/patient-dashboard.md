# Component: Patient Dashboard

The Patient Dashboard is a collection of high-fidelity components designed to provide a comprehensive healthcare workflow for patients.

## Sidebar Component (`Sidebar.tsx`)
Located at `src/components/patient/Sidebar.tsx`.

### Menu Items
- **Dashboard**: Overview of current health status.
- **My Journey**: Timeline of the patient's clinical path.
- **Reports**: Quick access to medical documents.
- **Medicines**: Medication tracking and reordering.
- **Costs**: Expense tracking.
- **Hospitals & Labs**: Facility locator.
- **Support**: Direct contact with care teams.
- **Scheme Help**: Government/Insurance assistance.
- **Learn**: Educational content.
- **Profile**: Personal settings.

### Design
- Fixed left positioning.
- Active state highlighting with teal accents.
- Modern rounded-xl borders.

## Today Intelligence Panel (`TodayDashboardPanel.tsx`)
Located at `src/components/patient/TodayDashboardPanel.tsx`.

### Features
This is a high-priority "Home / Today" intelligence layer situated above all other content.
- **Next Appointment**: Fetches from `TreatmentPlan` follow-up dates.
- **Medicine Refill**: Predictive logic based on prescription duration.
- **Tests Due**: List of diagnostic tests from latest `PrescriptionRecord`.
- **Today's Reminders**: Aggregated time-sensitive tasks.
- **Estimated Cost**: Upcoming financial requirements based on prescribed tests.
- **Urgent Alerts**: Safety flags derived from `RiskAssessment`.

## Topbar Component (`Topbar.tsx`)
Located at `src/components/patient/Topbar.tsx`.

### Features
- **Search Bar**: Global search across reports and medications.
- **Action Buttons**:
    - **Upload**: Redirects to report upload flow.
    - **Reorder**: Medication reorder flow.
    - **Ask Navigator**: AI-powered clinical assistance.
- **Emergency Help**: High-priority alert button for immediate assistance.

## Dashboard Cards (`DashboardCards.tsx`)
Located at `src/components/patient/DashboardCards.tsx`.

### Card Types
1. **Next Step**: Derived from `RiskAssessment` and `Prescription` data.
2. **Next Cost**: Upcoming expense estimations.
3. **Next Medicine**: Immediate medication schedule.
