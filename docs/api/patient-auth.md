# API Documentation: Patient Authentication

This document defines the interface for patient authentication.

## Login Flow

Patients authenticate using their human-readable `patientId` and `password`.

- **Mechanism**: Auth.js Credentials Provider
- **Endpoint**: `/api/auth/callback/credentials` (Managed by Auth.js)

### Request Payload
```json
{
  "patientId": "HCS-0001-01",
  "password": "your-password"
}
```

### Authentication Logic
1. System queries the `Patient` table by `patientId` or `email` (if input looks like an email).
2. Verifies the provided password against the `password` using `bcrypt.compare`.
3. Returns a session object with:
   - `id`: Internal CUID
   - `patientId`: Human-readable ID
   - `email`: Patient's registered email
   - `role`: "PATIENT"

### Security Measures
- Passwords are never returned in sessions.
- Rate limiting is handled at the web server level.
- CSRF protection is default in Auth.js.
