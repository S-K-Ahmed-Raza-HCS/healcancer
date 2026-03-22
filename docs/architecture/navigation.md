# Patient Navigation Architecture

## UX Philosophy: Reports-First
Starting from version 1.7.0, the Patient Dashboard has shifted from a general "status overview" (Dashboard) to a "data-first" approach centered around **Reports**.

### Why Reports-First?
- **Urgency**: Patients primarily log in to check new test results and clinical updates.
- **Clarity**: Consolidating medical records as the first touchpoint reduces the time to find critical information.
- **Actionable Insights**: Reports provide the foundation for next steps in the treatment journey.

## Navigation Flow

### 1. Authentication & Landing
- **Login**: Accessed via `/patient/login`.
- **Primary Redirect**: Successful authentication now redirects patients directly to `/patient/reports` instead of the legacy `/patient/dashboard`.

### 2. Main Navigation (Sidebar)
The sidebar serves as the persistent navigation hub. It is visible only to users with the `PATIENT` role.

### 3. Key Routes
- **Primary**: `/patient/reports`
- **Secondary**:
    - Providers: `/patient/providers`
    - Schemes: `/patient/schemes`
    - Support: `/patient/support`
    - Education: `/patient/learn`
- **Personal**: `/patient/profile`

## Access Control
Route protection is enforced at the directory layout level (`src/app/patient/dashboard/layout.tsx`) using `next-auth` session validation.

```typescript
const session = await auth();
if (!session || session.user.role !== "PATIENT") {
  redirect("/patient/login");
}
```
