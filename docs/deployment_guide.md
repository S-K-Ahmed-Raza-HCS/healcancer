# Deployment Guide: Hospital (Heal Cancer) Project

This document outlines the process for deploying the Hospital project to production.

## 1. Hosting Platform
The project is designed to be hosted on **Vercel**, as it's a Next.js application.

## 2. Pre-deployment Checklist
- [ ] Environment variables are set in the Vercel Dashboard.
- [ ] Database migrations are up to date on the production Neon instance.
- [ ] Cloudinary production presets are configured.
- [ ] Clerk production keys are ready.
- [ ] Google Cloud Vision & Gemini production quotas are verified.

## 3. Build Process
Next.js handles the build process automatically on Vercel. Locally, you can run:
```bash
npm run build
```
This will:
1.  Run `prisma generate` to update the Prisma client.
2.  Execute `next build` to create an optimized production bundle.

## 4. CI/CD Pipeline
- **Continuous Integration**: Every PR to `main` triggers a Vercel Preview Deployment.
- **Continuous Deployment**: Merges to `main` trigger a production deployment.

## 5. Production Configuration
- **Environment Variables**: Ensure `NEXT_PUBLIC_APP_URL` is set to your production domain for proper auth redirects.
- **Caching**: Configure Vercel's caching headers for static assets if necessary.
- **Monitoring**: Enable Vercel Analytics and Sentry (if integrated) for error tracking.

## 6. Post-deployment Verification
1.  Verify the landing page loads correctly.
2.  Test the Clerk authentication flow on the admin dashboard.
3.  Perform a test Patient registration and OCR analysis to ensure AI services are connected.
4.  Check that Cloudinary images are serving correctly.
