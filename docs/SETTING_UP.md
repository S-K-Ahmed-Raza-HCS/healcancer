# Setting Up: Hospital (Heal Cancer) Project

This guide provides the necessary steps to set up, develop, and deploy the Hospital project.

## 1. Environment Configuration

Create a `.env` file in the root directory and populate it with the following required environment variables:

### Authentication Secrets
- `NEXTAUTH_SECRET`: Generate with `openssl rand -base64 32`.
- `NEXTAUTH_URL`: Canonical URL (e.g., `http://localhost:3000`).
- `BCRYPT_SALT_ROUNDS`: (Optional, default: 10).

### Database
- `DATABASE_URL`: Neon PostgreSQL connection string.

### AI & Managed Services
- `GEMINI_API_KEY`: Google AI Studio key (Must support **Gemini 2.0 Flash** for reports analysis).
- `GOOGLE_VISION_API_KEY`: Google Cloud Vision API key for OCR.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Cloudinary credentials.

### Clerk (Admin Dashboard)
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`: Clerk frontend key.
- `CLERK_SECRET_KEY`: Clerk backend secret.

---

## 2. Local Development & Installation

### Steps to Run Locally
1. **Clone the Repository**:
   ```bash
   git clone <repository-url>
   cd hospital
   ```
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Initialize Database**:
   ```bash
   npx prisma generate
   npx prisma db push
   ```
4. **Start Development Server**:
   ```bash
   npm run dev
   ```

---

## 3. Database Migrations

The project uses integer-based status tracking for risk assessments:
- `0`: New/Pending
- `1`: Contacted
- `2`: Escalated

### Synchronization
To sync schema changes:
```bash
npx prisma generate
npx prisma db push
```

> [!NOTE]
> If `npx prisma generate` fails with `EPERM` on Windows, stop the Next.js development server and try again. This happens when the query engine DLL is locked by a running process.

---

## 4. Production Deployment Guide

The project is optimized for deployment on **Vercel**.

### Pre-deployment Checklist
- [ ] Set all environment variables in the Vercel Dashboard.
- [ ] Ensure database migrations are updated on production Neon instance.
- [ ] Verify Cloudinary production presets.
- [ ] Check Google Cloud Vision & Gemini production quotas.

### Build Process
Vercel handles builds automatically. For manual builds:
```bash
npm run build
```
This runs `prisma generate` followed by `next build`.

### CI/CD Pipeline
- **Continuous Integration**: PRs to `main` trigger Vercel Preview Deployments.
- **Continuous Deployment**: Merges to `main` trigger Production Deployments.

### Post-deployment Verification
1. Verify the landing page loads.
2. Test Clerk auth on the admin dashboard.
3. Test Patient registration and OCR analysis.
4. Confirm Cloudinary media is served correctly.
