# Environment Setup: Hospital Project

This document lists the required environment variables for the Heal Cancer platform.

## Authentication Secrets

- `NEXTAUTH_SECRET`: Used for Auth.js session encryption. (Generate with `openssl rand -base64 32`)
- `NEXTAUTH_URL`: Canonical URL of the site, e.g., `http://localhost:3000`.
- `BCRYPT_SALT_ROUNDS`: (Optional, default: 10) Security rounds for password hashing.

## Database

- `DATABASE_URL`: Neon PostgreSQL connection string.

## AI & Managed Services

- `GEMINI_API_KEY`: Google AI Studio key for patient history analysis.
- `GOOGLE_VISION_API_KEY`: For OCR processing.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: For media management.

## Clerk (Admin Dashboard)

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`: Clerk's frontend key.
- `CLERK_SECRET_KEY`: Clerk's backend secret.
