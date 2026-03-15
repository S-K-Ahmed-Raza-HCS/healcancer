# Role-Based Access Control (RBAC)

The Heal Cancer project implements a robust RBAC system to ensure data security and specialized workflows for different healthcare roles.

## Authentication Strategy
The system uses a hybrid authentication approach:
- **Clerk**: Manages administrative roles (`SUPERADMIN`, `ADMIN`).
- **Auth.js (NextAuth)**: Manages healthcare and user roles (`DOCTOR`, `NURSE`, `LAB_OWNER`, `PATIENT`).

## Roles and Permissions

| Role | Access Level | Primary Workspace |
| :--- | :--- | :--- |
| **SUPERADMIN** | Full system control, user management, and blog moderation. | `/dashboard` |
| **ADMIN** | Content management and site administration. | `/dashboard` |
| **DOCTOR** | Patient history review, treatment planning, and drug prescriptions. | `/doctor/dashboard` |
| **NURSE** | Patient risk assessment triage and vital signs monitoring. | `/nurse/dashboard` |
| **LAB_OWNER** | Medical report generation and test result uploads. | `/lab/dashboard` |
| **PATIENT** | Personal health record management and risk assessment submissions. | `/` |

## Redirection Logic
After a successful login via the **Staff Portal** (`/staff/login`), users are automatically routed based on their database role:
- `DOCTOR` -> `/doctor/dashboard`
- `NURSE` -> `/nurse/dashboard`
- `LAB_OWNER` -> `/lab/dashboard`
- `PATIENT` -> `/`

## Security Enforcement
Protected routes are secured using a combination of **Middleware** and **Server-Side Checks**:
1. **Middleware**: Prevents unauthenticated access to system-wide paths.
2. **Layout Level Role Checks**: Every workspace (e.g., `/nurse/*`) has a root layout that verifies the session role before rendering any children.
