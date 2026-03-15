# Knowledge Transfer Documentation: Hospital (Heal Cancer) Project

## Project Context
The Hospital project is a specialized health-tech platform focused on oncology. It bridges the gap between raw medical documentation and structured clinical data using AI. It provides dedicated interfaces for administrators, doctors, and patients to manage the cancer care journey.

## Local Development Setup
1.  **Clone the repository**: `git clone <repository-url>`
2.  **Install dependencies**: `npm install`
3.  **Environment Setup**:
    - Copy `.env.example` to `.env`.
    - Fill in the required keys for Clerk, NextAuth, Neon, Gemini, Cloudinary, and Google Cloud Vision.
4.  **Database Migration**:
    - Run `npx prisma generate` to generate the client.
    - Run `npx prisma db push` or `npx prisma migrate dev` to sync the schema.
5.  **Run Development Server**: `npm run dev`
6.  **Access the App**: `http://localhost:3000`

## Core Workflows for Engineers

### Adding a New AI Analysis Feature
1.  **Define Schema**: Update `prisma/schema.prisma` with new models or fields.
2.  **Update Lib**: Add a new utility function in `src/lib` (e.g., `lib/new-analysis.ts`) that interface with Gemini.
3.  **Create API Route**: Add an endpoint in `src/app/api/ai/.../route.ts` to handle the request.
4.  **Implement Server Action**: (Optional) Use a server action in `src/actions` for direct form submission.
5.  **UI Integration**: Build the component in `src/components/cancer` and use it within the relevant app page.

### Modifying Authentication
- **Admin Auth**: Managed via Clerk Dashboard and `middleware.ts`.
- **User Auth**: Managed via `src/auth.ts` and `src/auth.config.ts`. To add a new provider (e.g., Google), update the `providers` array in `src/auth.ts`.

### Common Pitfalls
- **Middleware Conflicts**: Clerk and NextAuth can sometimes conflict if not handled carefully in `middleware.ts`. Currently, Clerk handles the top-level middleware.
- **AI Latency**: Gemini analysis can take 5-15 seconds. Always use loading states (`AnalysisStatus.tsx`) to manage user expectations.
- **Prisma Adapters**: The project uses Neon serverless with `previewFeatures = ["driverAdapters"]`. Ensure the adapter is correctly initialized in `lib/prisma.ts`.

## Coding Conventions
- **Naming**: Use PascalCase for components, camelCase for functions and variables.
- **Form Validation**: Always use Zod with React Hook Form.
- **Styling**: Use Tailwind CSS 4 utility classes. Prefer CSS variables for theme colors.
- **State**: Use Zustand for global UI state; React `useState` for local component state.
