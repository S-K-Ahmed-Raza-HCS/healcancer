# Component: PatientLoginForm

The `PatientLoginForm` is a client-side component specifically for the patient login flow.

## Props
None.

## Features
- **Identifier**: `patientId` (Zod validation: required, non-empty)
- **Secret**: `password` (Zod validation: required, non-empty)
- **Library**: `react-hook-form` + `@hookform/resolvers/zod`.
- **Authentication Provider**: `next-auth/react` (Credentials provider).
- **Redirection**: Redirects to `/patient/dashboard` on success.
- **Error Handling**: Displays user-friendly errors for invalid credentials or connection issues.

## Usage
Used as the primary interaction element on the `/patient/login` page.

```tsx
import { PatientLoginForm } from "@/components/auth/PatientLoginForm";

// Usage in page.tsx
<PatientLoginForm />
```
