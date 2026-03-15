# Developer Onboarding Guide: Hospital (Heal Cancer) Project

Welcome to the Heal Cancer development team! This guide will help you get up to speed with the project.

## 1. Prerequisites
- **Node.js**: v18 or higher (v20+ recommended).
- **Package Manager**: npm.
- **Tools**: VS Code (recommended), Postman (for API testing), Git.
- **Accounts**: You'll need access to Clerk, Neon, Cloudinary, and Google Cloud Console for API keys.

## 2. Setting Up Your Environment
Follow the instructions in the [Knowledge Transfer Documentation](file:///C:/Users/hp/.gemini/antigravity/brain/38ca9315-2582-408a-b33f-338105fcc36b/knowledge_transfer.md) to set up your local `.env` and database.

## 3. Understanding the Codebase
- **Start with the [Architecture Overview](file:///C:/Users/hp/.gemini/antigravity/brain/38ca9315-2582-408a-b33f-338105fcc36b/architecture_overview.md)** to understand the big picture.
- **Review the [Technical Documentation](file:///C:/Users/hp/.gemini/antigravity/brain/38ca9315-2582-408a-b33f-338105fcc36b/technical_documentation.md)** for deep dives into the stack.
- **Explore the `src/app` directory**: This is where most of your work will happen.
    - `(site)`: Public marketing site.
    - `dashboard`: Admin tools.
    - `patient`: Patient-facing features.
    - `doctor`: Doctor-facing features.

## 4. How to Contribute
1.  **Pick a task**: Issues are usually tracked in a project management tool (e.g., GitHub Issues).
2.  **Create a branch**: Use a descriptive name like `feature/new-patient-dashboard` or `bugfix/auth-redirect`.
3.  **Make changes**: Follow the [Coding Conventions](file:///C:/Users/hp/.gemini/antigravity/brain/38ca9315-2582-408a-b33f-338105fcc36b/knowledge_transfer.md#coding-conventions).
4.  **Test your changes**: Run `npm run dev` and verify locally.
5.  **Submit a PR**: Provide a clear description of your changes and include screenshots for UI updates.

## 5. Debugging Guide
- **Server-side logs**: Check your terminal where `npm run dev` is running.
- **Client-side logs**: Use Chrome DevTools Console.
- **Database**: Use the [Neon Console](https://console.neon.tech/) to browse data or run SQL queries.
- **AI/OCR**: Check the console logs in `src/app/api/ai/analyze-history/route.ts` and `src/app/api/ocr/route.ts`.

## 6. Key Components to Know
- `Navbar.tsx`: Shared navigation across the site.
- `RichTextEditor.tsx`: The primary tool for creating blog content.
- `AnalysisStatus.tsx`: Visual feedback for AI analysis progress.
- `PatientHistoryForm.tsx`: Large multi-step form for medical history.
