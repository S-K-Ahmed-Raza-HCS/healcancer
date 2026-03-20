# Architecture: Authentication and Authorization

This document describes the dual-authentication strategy used in the Heal Cancer project.

## Overview

The platform uses a hybrid authentication system to balance administrative flexibility with specialized healthcare workflows.

1.  **Clerk**: Handles `SUPERADMIN` and `ADMIN` roles.
2.  **Auth.js (NextAuth)**: Handles clinical roles (`DOCTOR`, `NURSE`, `LAB_OWNER`) and `PATIENT` roles.

## Patient Authentication Flow

Patients use a specialized login flow designed for medical context.

- **Identifier**: `patientId` (Format: `HCS-XXXX-YY`).
- **Secret**: `password`.
- **Session Strategy**: JWT-based sessions.

### Login Sequence
1.  User enters `patientId` and `password` on `/patient/login`.
2.  Auth.js `authorize` callback:
    - Finds the patient by UNIQUE `patientId`.
    - Compares hashed passwords using `bcryptjs`.
3.  On success, a JWT is issued containing the `patientId` and `role: "PATIENT"`.
4.  User is redirected to `/patient/dashboard`.

## Role Control (RBAC)

Access is enforced at multiple layers:

### 1. Middleware
- **Clerk Middleware**: Primarily protects admin dashboards.
- **NextAuth Middleware**: Can be configured for granular route protection (currently enforced via layouts).

### 2. Layout-level Protection
Server Components use the `auth()` helper to check sessions before rendering protected sections like `/patient/dashboard/*`.

## Security Considerations
- **Password Hashing**: Always done server-side using `bcryptjs` (salt rounds: 10).
- **Session Security**: HTTP-only, secure cookies (in production).
- **Identifier Uniqueness**: `patientId` is enforced as unique at the database level.
