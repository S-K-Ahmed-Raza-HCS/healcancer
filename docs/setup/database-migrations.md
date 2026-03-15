# Database Migrations: RiskAssessment Status

This document outlines the steps taken to evolve the database schema to support integer-based status tracking.

## Migration: `add-risk-assessment-status`

### Objective
Transition from string-based status ("pending", "contacted") to an integer-based system for more granular state management (0, 1, 2).

### CLI Commands
To synchronize your local environment:
```bash
# Generate the latest Prisma Client
npx prisma generate

# Push schema changes to the database (Non-interactive)
npx prisma db push
```

### Scripted Updates
For production environments, ensure that existing records are migrated to the default integer value:
1. `pending` -> `0`
2. `contacted` -> `1`

The application logic handles these transitions automatically via the `updateRiskAssessmentStatus` server action.
