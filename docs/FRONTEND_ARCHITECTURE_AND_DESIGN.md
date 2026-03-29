# Frontend Architecture & Design System: Hospital Project

## Table of Contents
1. [Project Overview](#1-project-overview)
2. [Design System](#2-design-system)
3. [Page Type Classification](#3-page-type-classification)
4. [Component Library](#4-component-library)
5. [Patient Dashboard](#5-patient-dashboard)
6. [Doctor & Clinical Workspaces](#6-doctor--clinical-workspaces)
7. [Journey & Timeline Components](#7-journey--timeline-components)
8. [Authentication Components](#8-authentication-components)
9. [Reports & Analytics](#9-reports--analytics)
10. [Profile & Forms](#10-profile--forms)
11. [Layout Components](#11-layout-components)
12. [Shared UI Components](#12-shared-ui-components)
13. [Implementation Guidelines](#13-implementation-guidelines)

---

## 1. Project Overview

### Purpose
A specialized health-tech platform focused on oncology that bridges raw medical documentation with structured clinical data using AI (Gemini) and OCR (Google Vision). Provides dedicated interfaces for patients, doctors, nurses, and administrators to manage the cancer care journey.

### Target Users
- **Patients & Relatives**: Personal health tracking and AI-powered report analysis
- **Oncologists**: Clinical patient review and digital prescription builder
- **Nurses**: Patient risk assessment and triage management
- **Administrators**: User management and educational content moderation

### Tech Stack (Frontend)
- **Framework**: Next.js 15+ (App Router, React 19)
- **Styling**: Tailwind CSS 4, Framer Motion, GSAP
- **Component Library**: shadcn/ui (Radix UI primitives)
- **State Management**: Zustand
- **Forms**: React Hook Form + Zod
- **Charts**: Recharts
- **Icons**: lucide-react
- **Rich Text**: Tiptap

---

## 2. Design System

### 2.1 Design Tokens

#### Colors

**Brand Colors**:
- Pink: `#F9A8D4` - Primary accent for CTAs and highlights
- Beige: `#F3EFE5` - Supporting neutral tone
- Lime: `#E6F088` - Success states, positive indicators
- Cream: `#FDFDF5` - Background variations
- Purple: `#D8B4E2` - Secondary accent

**Neutral Scale** (Light Mode):
- `--background`: `#ffffff` (background)
- `--foreground`: `#020817` (text on light)
- `--muted`: `#f1f5f9` (subtle backgrounds)
- `--muted-foreground`: `#64748b` (secondary text)
- `--card`: `#ffffff` (card backgrounds)
- `--card-foreground`: `#020817`
- `--border`: `#e2e8f0`
- `--ring`: `#e2e8f0`

**Semantic Colors**:
- `--primary`: `#8b5cf6` (primary buttons)
- `--primary-foreground`: `#ffffff`
- `--secondary`: `#f1f5f9` (secondary buttons)
- `--secondary-foreground`: `#020817`
- `--destructive`: `#ef4444` (errors, delete)
- `--destructive-foreground`: `#ffffff`

**Dark Mode Override**:
- `--background`: `#0a0a0a`
- `--foreground`: `#fafafa`
- Other neutrals appropriately darkened

#### Typography

**Font Families**:
- Sans: `Geist Sans`, system fonts (variable font)
- Mono: `Geist Mono`, monospace

**Font Sizes** (Tailwind scale):
- `text-xs`: 0.75rem (12px)
- `text-sm`: 0.875rem (14px)
- `text-base`: 1rem (16px)
- `text-lg`: 1.125rem (18px)
- `text-xl`: 1.25rem (20px)
- `text-2xl`: 1.5rem (24px)
- `text-3xl`: 1.875rem (30px)
- `text-4xl`: 2.25rem (36px)
- `text-5xl`: 3rem (48px)

**Font Weights**: `font-normal` (400), `font-medium` (500), `font-semibold` (600), `font-bold` (700)

**Line Heights**: `leading-tight` (1.25), `leading-snug` (1.375), `leading-normal` (1.5), `leading-relaxed` (1.625)

#### Spacing

Based on 0.25rem units:
- `px-1`: 0.25rem (4px)
- `px-2`: 0.5rem (8px)
- `px-3`: 0.75rem (12px)
- `px-4`: 1rem (16px)
- `px-6`: 1.5rem (24px)
- `px-8`: 2rem (32px)
- `px-10`: 2.5rem (40px)
- `px-12`: 3rem (48px)
- `px-16`: 4rem (64px)

#### Border Radius

- `rounded-sm`: 0.25rem (4px)
- `rounded-md`: 0.375rem (6px)
- `rounded-lg`: 0.5rem (8px)
- `rounded-xl`: 0.75rem (12px)
- `rounded-2xl`: 1rem (16px)
- `rounded-full`: 9999px (pills)
- Base radius: `--radius: 0.625rem` (10px)

#### Shadows

- `shadow-sm`: 0 1px 2px
- `shadow-md`: 0 4px 6px
- `shadow-lg`: 0 10px 15px
- `shadow-xl`: 0 20px 25px

---

### 2.2 Component Specifications

#### Button

**Variants**: default, destructive, outline, secondary, ghost, link
**Sizes**: default, sm, lg, icon

```tsx
<Button variant="default" size="default">Click me</Button>
```

Styling:
- Padding: `px-4 py-2` (default), `h-8 text-xs` (sm), `h-10 text-sm` (lg)
- Rounded: `rounded-md`
- Font: `font-medium`
- Transition: `transition-colors`

#### Card

Composed of: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`

```tsx
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>
  <CardContent>Content</CardContent>
  <CardFooter>Footer</CardFooter>
</Card>
```

Styling: `bg-card border border-border rounded-lg shadow-sm`

#### Input & Textarea

**Input**: `h-10 px-3 border border-input rounded-md`
- Focus: `ring-2 ring-ring ring-offset-2`

**Textarea**: Similar with `min-h-[80px]` and `py-2`

#### Badge

**Variants**: default, secondary, destructive, outline

```tsx
<Badge variant="default">Status</Badge>
```

Styling: `px-2.5 py-0.5 rounded-full font-medium text-xs`

#### Alert

**Variants**: default, destructive

```tsx
<Alert>
  <AlertTitle>Error</AlertTitle>
  <AlertDescription>Something went wrong</AlertDescription>
</Alert>
```

#### Tabs

Accessible tabs using Radix UI:

```tsx
<Tabs defaultValue="account">
  <TabsList>
    <TabsTrigger value="account">Account</TabsTrigger>
    <TabsTrigger value="password">Password</TabsTrigger>
  </TabsList>
  <TabsContent value="account">Account settings</TabsContent>
  <TabsContent value="password">Change password</TabsContent>
</Tabs>
```

#### Timeline (Animated)

Uses framer-motion for staggered animations:

```tsx
<Timeline data={timelineData} />
```

Data structure:
```typescript
interface TimelineItem {
  date: string
  title: string
  description?: string
  status?: 'completed' | 'current' | 'upcoming'
}
```

---

## 3. Page Type Classification

### 3.1 Public Pages (Marketing/Landing)

**Purpose**: Convert visitors, provide information, establish trust
**Audience**: Potential patients, caregivers, general public

**Design Philosophy**:
- Welcoming & trustworthy with warm colors (pink, beige, cream)
- Informative with clear value propositions
- Conversion-focused with clear CTAs
- Brand-centric throughout

**Color Usage**:
- **Pink**: Primary CTAs, accent highlights
- **Purple**: Secondary CTAs, decorative elements
- **Lime**: Success states, positive messaging
- **Cream/Beige**: Page backgrounds for warmth
- **White**: Cards, content areas

**Typography**:
- Hero titles: `text-5xl` to `text-6xl` (48-64px)
- Section titles: `text-4xl` (36px)
- Body text: `text-base` (16px) `leading-relaxed`

**Layout Patterns**:

1. **Hero Section**: Headline, subheadline, primary CTA (pink), secondary CTA, background image/gradient
2. **Feature Sections**: Alternating icon/illustration + title/description with supporting images
3. **Social Proof**: Testimonials, partner logos, stats highlights
4. **Audience Targeting**: Grid of audience cards with icons
5. **CTA Sections**: Full-width colored sections with centered headlines and CTAs
6. **Contact/Lead Capture**: Simple forms with minimal fields

**Key Components**:
- `Hero`, `HealthcareHero`, `AboutHero`, `ContactHero`, `IndividualsHero`
- `Services`, `ServiceCard`, `ServiceContent`, `ServiceHero`
- `Testimonials`, `Timeline`, `Partners`
- `FeatureSplit`, `AudienceGrid`, `WhatMakesUsDifferent`, `OurValues`, `OurCommitment`, `HowWeCanHelp`, `DedicatedSupport`, `HealthcareCTA`, `WhoWeHelp`, `CaseStudy`
- `ContactForm`, `PatientRegistration`, `DiagnosedForm`, `PrescriptionForm`
- `RichTextEditor`, `CoverImageUpload`, `FeedbackButton`, `FeedbackInfo`, `OtherWaysToContact`, `TextType`, `NotFoundClient`

**Animation Guidelines**:
- Hero animations: Fade up, 500-800ms
- Scroll reveals: Elements animate in on scroll
- Hover effects: Cards lift slightly (`hover:-translate-y-1`)
- Testimonials: Auto-play carousel (5-8s)

### 3.2 Private Pages (Authenticated User Areas)

**Purpose**: Enable efficient healthcare workflows, patient self-management, clinical decision-making
**Audience**: Patients, doctors, medical staff, administrators (authenticated)

**Design Philosophy**:
- Efficiency: Quick access to critical information
- Clarity: Data presented unambiguously
- Calm & reassuring: Reduced cognitive load
- Accessible: WCAG AAA compliant
- Secure: Privacy-first, HIPAA considerations

**Color Usage**:
- **Pink**: Urgent alerts, action buttons (call doctor, emergency)
- **Lime**: Success states, completed tasks, positive results
- **Purple**: Informational badges, secondary actions
- **Cream**: Main background (warm, reduces eye strain)
- **Beige**: Panel backgrounds, section separators
- **White**: Cards, modals, overlay content
- **Destructive red**: Critical alerts, cancellations

**Typography**:
- Dashboard headlines: `text-2xl` (24px) or `text-xl` (20px)
- Section headers: `text-lg` (18px)
- Body text: `text-sm` (14px) or `text-base` (16px)
- Small labels: `text-xs` (12px)
- Line height: `leading-relaxed` or `leading-normal`

**Layout Patterns**:

1. **Dashboard Layout**: Fixed sidebar (256px), top header, main content, collapsible on mobile
2. **Patient Dashboard**: Summary cards, today's schedule, action grid, insights strip, activity timeline
3. **Doctor Workspace**: Patient roster/search, prescription builder, risk assessment, audio recorder
4. **Patient Journey**: Treatment timeline, calendar view, progress graphs, time filter tabs
5. **Profile Management**: Avatar upload, personal/medical forms, emergency contacts
6. **Reports & Analytics**: Report viewer, charts, calendar, export options
7. **OCR/Document Processing**: Upload area, preview tools, processing status, extracted data

**Key Components**:

**Patient Components**:
- `PatientSummaryCard`, `PrimaryActionsGrid`, `InsightsStrip`, `TodayCard`, `DashboardCards`, `DashboardSkeleton`
- `JourneyDashboardClient`, `TreatmentTimeline`, `JourneyCalendar`, `ProgressGraph`, `TimeFilterTabs`, `TreatmentProgressTimeline`
- `ProfileForm`, `AvatarUpload`, `CommonFields`
- `ReportAnalysis`, `MedicalCalendar`

**Doctor Components**:
- `PrescriptionBuilderClient`, `DigitalPrescriptionPaper`, `RiskAssessmentList`, `AudioRecorder`
- `CancerTestCard`, `PatientRiskSummary`, `RiskAssessmentCard`, `MedicationInputField`, `DragDropTestBoard`

**Clinical Components**:
- `AnalysisStatus`, `PatientHistoryForm`

**Shared UI** (from `src/components/ui/`):
- `Button`, `Card`, `Input`, `Textarea`, `Select`, `Badge`, `Alert`, `Tabs`, `Table`, `Skeleton`, `Separator`, `Timeline`

**Data Presentation**:
- Tables with sorting, pagination, responsive horizontal scroll
- Cards with consistent `p-6` padding
- Charts (line, bar, donut) using brand colors
- Status badges: default/gray, secondary/beige, destructive/red, custom/lime (success), pink (action)

**Forms**:
- Single column layout (2-column on wide screens only)
- Required field indicators (`*`)
- Helper text below fields
- Section headers for grouping
- Sticky save button on long forms
- Validation with react-hook-form + zod
- Autocomplete for medications/conditions
- Date pickers, phone formatting

**Workflow Patterns**:
- Multi-step processes with progress indicators
- Search + filter + sort with results count
- Action → confirmation → undo pattern
- Inline actions (edit, add, context menus)
- Toast notifications (success, error, warning, info) with auto-dismiss and undo

**Loading States**:
- Skeleton screens with `animate-pulse`
- Spinners for button/page loading
- Progressive loading (critical first, lazy non-critical)

**Mobile Considerations**:
- Mobile (<768px): Single column, bottom nav possible
- Tablet (768-1024px): Two-column dashboards
- Desktop (>1024px): Full sidebar
- Touch-friendly targets (min 44x44px)
- Swipe gestures, pull-to-refresh
- Simplified forms per screen

**Accessibility**:
- Screen reader announcements for dynamic content
- Keyboard shortcuts for power users
- High contrast mode support
- Text resize up to 200% without breakage
- Skip to main content link
- ARIA live regions for updates
- Clear plain language, tooltips for medical terms

**Performance**:
- Virtualization for long lists
- Image lazy loading
- API response caching
- Debounced search
- Optimistic UI updates

**Security & Privacy UX**:
- Auto-logout warning (5 min before)
- "Remember me" option with explanation
- Session timeout countdown
- Masked sensitive data
- Confirm before downloading sensitive data
- Watermark on PDFs/printouts
- Audit log access (optional)

**Internationalization (i18n)**:
- All text in translation files
- RTL language support
- Locale-aware date/currency/number formatting

---

## 4. Component Library

### 4.1 Component Development Guidelines

**Template**:
```tsx
"use client"

import { cn } from "@/lib/utils"
import type { ReactNode } from "react"

interface ComponentProps {
  children?: ReactNode
  className?: string
  variant?: "default" | "custom"
}

export function Component({ children, className, variant = "default" }: ComponentProps) {
  return (
    <div className={cn("base-styles", variant === "default" && "variant-styles", className)}>
      {children}
    </div>
  )
}

Component.displayName = "Component"
```

**Best Practices**:
- Place base UI in `src/components/ui/`, feature-specific in `src/components/[feature]/`
- Use TypeScript with proper typing
- Add `"use client"` for interactive components
- Accept `className` prop for styling overrides
- Use `cn()` utility for class merging
- Use `class-variance-authority (CVA)` for components with multiple variants

**Utility**: `cn()` from `@/lib/utils` combines `clsx` and `tailwind-merge`

---

### 4.2 Public Components (Marketing)

**Layout Components**:
- `Navbar`: Logo, navigation links, mobile hamburger, CTA button
- `Footer`: Links, contact info, social icons, copyright

**Hero Components**:
- `Hero`: General hero with headline, subhead, CTAs, background
- `HealthcareHero`: Healthcare-specific with medical imagery
- `AboutHero`: About page hero
- `ContactHero`: Contact page hero
- `IndividualsHero`: Patient/caregiver landing hero

**Content Components**:
- `Services`: Service offerings grid
- `ServiceCard`: Individual service card
- `ServiceContent`: Detailed service page
- `ServiceHero`: Service-specific hero
- `Testimonials`: Patient testimonials carousel/grid
- `Timeline`: Company journey/clinical milestones
- `Partners`: Partner logo grid
- `FeatureSplit`: Two-column feature comparison
- `AudienceGrid`: Target audience cards
- `WhatMakesUsDifferent`: Unique value propositions
- `OurValues`: Core values display
- `OurCommitment`: Commitment statement
- `HowWeCanHelp`: Help/benefit highlights
- `DedicatedSupport`: Support information
- `HealthcareCTA`: Call-to-action section
- `WhoWeHelp`: Target audience selection
- `CaseStudy`: Success story format

**Form Components**:
- `ContactForm`: General contact
- `PatientRegistration`: New patient signup
- `DiagnosedForm`: For diagnosed patients
- `PrescriptionForm`: Prescription upload/request
- `RichTextEditor`: Blog/admin content
- `CoverImageUpload`: Content management
- `FeedbackButton`: Feedback collection
- `FeedbackInfo`: Feedback information panel
- `OtherWaysToContact`: Alternative contact options

**Utility Components**:
- `BlogAuthorFooter`: Author info on blog posts
- `BlogContentDisplay`: Blog post rendering
- `FeaturedBlogSection`: Featured articles
- `BlogStatusBadge`: Draft/published status
- `TextType`: Typography variants
- `NotFoundClient`: 404 page

**Medicine/Health Components** (Public):
- `HealthCategoryCard`: Circular icon cards for health categories with `group` hover effects (`hover:scale-105`), emerald hover states. Fixed widths (`w-32 sm:w-40`) for horizontal scrolling. Accepts `label`, `icon` (LucideIcon), `href`.
- `MedicineCard`: Responsive horizontal scrollable medicine display. Features hover elevation (`-translate-y-1`), dynamic discount badges, pricing with `originalPrice` strike-through, `SAFE` indicator, image fallback to `ShieldCheck` icon. Props: `id`, `title`, `brand`, `price`, `originalPrice?`, `discountPercentage?`, `imageUrl?`, `href`.
- `MedicineSearchBar`: Client-side search component with 500ms debounce timer, Enter key submission bypass, `group-focus-within` glowing halo effect. Self-manages search state, ideal for Hero section of Medicines page.
- `ProductCard`: Detailed product card for category listing pages. Shows badges (bestseller/top-rated), rating with stars, discount tag, grayscale for out-of-stock, "Add to Cart" button. Links to product detail page.
- `BrandCard`: Simple brand name display in featured brands carousel.
- `ProductDetails`: Displays product description, benefits, dosage instructions, and safety information in expandable sections.
- `ProductInfo`: Left column of product detail page (sticky on desktop). Shows category badge, authentic product badge, product name, brand, rating, and highlights list.
- `PurchaseCard`: Sticky purchase widget on product detail page. Shows price, discount percentage, quantity selector (max 5), add to cart button, and delivery estimate. Handles post-login redirects and shows success state.
- `ImageGallery`: Thumbnail strip (bottom on mobile, side on desktop) with main image display. Supports hover zoom, active thumbnail highlighting with pink ring, and multiple product images.
- `IngredientCard`: Displays ingredient name, description, and associated image.
- `RatingsSection`: Overall rating display with star breakdown and review writing capability.
- `MedicineSidebarExtras`: Additional widgets for product page sidebar (shipping info, return policy, etc.).
- `ScrollableSection`: Horizontal scrolling container with optional navigation arrows for categories and featured sections.
- `CartButton`: Shopping cart icon with badge showing total item count. Used in navbar. Safe for hydration with mounted check.
- `ProfileDropdown`: User profile dropdown menu (may be related to medicines user account).

**Cart & Checkout Components** (E-Commerce):
- `CartContainer`: Main cart page component integrating cart items, totals, coupon section, address card, and checkout summary. Uses `useCartStore`. Shows empty state with browse CTA.
- `CartItemCard`: Individual cart item display with product image, name, pack, price, discount, remove button, and out-of-stock warning.
- `CheckoutCard`: Sticky price summary (subtotal, discount, FREE delivery). "Continue" button disabled if no in-stock items. Shows savings message.
- `CouponSection`: Expandable coupon code input section (placeholder for future implementation).
- `UpsellCard`: Cross-sell prompt for health checkup packages with checkbox and "Pay later on home sample collection" messaging.
- `AddressCard`: Delivery address display with "Add Address" button (placeholder).

**Authentication Components** (Enhanced):
- `PatientLoginForm`: Login with patientId/email and password. Zod validation. NextAuth credentials integration. Redirect to dashboard with post-login cart merge.
- `PatientSignupForm`: Registration form for new patients.
- `ForgotPatientIdForm`: Form for ID recovery via email or phone. Sends request to `/api/patient/recover-id`. Shows masked/full ID on success with copy button.
- `PatientRegisterForm`: Registration form (new patient onboarding). Displays generated Patient ID prominently with copy functionality. Success animation.
- `PostLoginHandler`: Client component handling post-login redirect workflow and pending cart item merging from sessionStorage.
- `AuthLayout`: Centered card layout for authentication pages with branded header/footer and background pattern.

**Layout Components**:
- `DashboardShell`: Main layout with header/breadcrumbs
- `Sidebar`: Fixed navigation (256px) with active state

**Patient Dashboard Components**:
- `PatientSummaryCard`: Identity, location, reassurance message
- `PrimaryActionsGrid`: 4-card grid (Treatment Journey, Medicines, Costs, Support)
- `InsightsStrip`: Horizontal critical alerts (appointments, refills)
- `TodayCard`: Today's schedule
- `DashboardCards`: Metric cards
- `DashboardSkeleton`: Loading placeholder

**Patient Journey Components**:
- `JourneyDashboardClient`: State manager for journey view
- `TreatmentTimeline`: Chronological scrollable log with framer-motion animations
- `JourneyCalendar`: Interactive monthly calendar with event dots
- `ProgressGraph`: Lazy-loaded Recharts health score line chart
- `TimeFilterTabs`: Filter timeline/graph (24h, 7d, 3m, 6m)
- `TreatmentProgressTimeline`: 6-stage progress visualization with animated progress bars and connecting dots

**Patient Profile Components**:
- `ProfileForm`: Multi-tab form with 22-field real-time progress bar
- `AvatarUpload`: Profile picture upload
- `CommonFields`: Reusable form field groups

**Patient Reports Components**:
- `ReportAnalysis`: AI analysis with tabs (Overview, Trends, Improvements), shows `CloudCheck` indicator for cached data
- `MedicalCalendar`: Interactive monthly calendar with event indicators

**Doctor Workspace Components**:
- `PrescriptionBuilderClient`: Drag-and-drop test library, A4 clinical template, audio instructions
- `DigitalPrescriptionPaper`: Prescription display/print layout
- `RiskAssessmentList`: Patient risk scores with filters (Escalated, Contacted History)
- `AudioRecorder`: Voice notes (up to 1 min)
- `CancerTestCard`: Test result display
- `PatientRiskSummary`: Risk summary for patient
- `RiskAssessmentCard`: Individual risk factor
- `MedicationInputField`: Standardized drug input with autocomplete
- `DragDropTestBoard`: Drag-and-drop test ordering
- `PatientHistoryForm`: Medical history questionnaire

**Clinical Components**:
- `AnalysisStatus`: Processing status with spinner/message
- `PatientHistoryForm`: History intake form

**Authentication Components**:
- `PatientLoginForm`: Login with zod validation
- `PatientSignupForm`: Registration form
- `AuthLayout`: Auth page layout (public-facing but leads to private)

---

## 5. Patient Dashboard (Action-Driven UI)

**Philosophy**: Minimal, "Action-First" design to reduce anxiety and provide immediate clarity.

### 5.1 Patient Summary Card
- **Location**: `src/components/patient/dashboard/PatientSummaryCard.tsx`
- **Features**: Patient identity (Name, ID, Photo), location, calming reassurance message

### 5.2 Primary Actions Grid
- **Location**: `src/components/patient/dashboard/PrimaryActionsGrid.tsx`
- **4-card grid** for main interactions:
  1. Treatment Journey → `/patient/journey`
  2. Medicines → `/patient/medicines`
  3. Cost Navigator → `/patient/costs`
  4. Support & Help → `/patient/support`

### 5.3 Insights Strip
- **Location**: `src/components/patient/dashboard/InsightsStrip.tsx`
- **Features**: Horizontal strip for critical alerts (Next Appointment, Medicine Refills, Urgent Alerts). Shows max 2 items if data present.

### 5.4 Dashboard Skeleton
- **Location**: `src/components/patient/dashboard/DashboardSkeleton.tsx`
- Smooth streaming loading state for dashboard content

---

## 6. Doctor & Clinical Workspaces

### 6.1 Doctor Dashboard
- **Location**: `src/app/doctor/(protected)/dashboard/page.tsx`
- **Features**:
  - Professional profile display
  - Patient Queue via `RiskAssessmentList`
  - Filters: Escalated Cases (status 2), Contacted History (status 1)

### 6.2 Nurse Dashboard
- **Location**: `src/app/nurse/dashboard/page.tsx`
- **Features**:
  - Active Queue: `status === 0` (New submissions)
  - Contacted History: `status === 1`
  - Escalated Actions: `status === 2`
- **Interactions**: "Mark Contacted" (status 1) or "Escalate" (status 2), integrated `tel:` and `mailto:` for rapid contact

### 6.3 Digital Prescription & E-Prescription System

**Features**:
- Drag-and-drop test library (Imaging, Blood, Biopsy, Genetic)
- A4 Clinical Template mimicking hospital letterheads
- Audio Instructions (up to 1 min)
- Puppeteer PDF generation → Cloudinary upload → `PrescriptionRecord` archival

**Components**:
- `PrescriptionBuilderClient.tsx`
- `DigitalPrescriptionPaper.tsx`
- `DragDropTestBoard.tsx`
- `AudioRecorder.tsx`
- `MedicationInputField`
- `EPrescriptionModal`
- `PrescriptionRecord` model: `{ pdfUrl, audioUrl, tests (json) }`

**Workflow**:
1. Builder captures state → `generatePrescription` action
2. Puppeteer renders HTML to A4 PDF buffer
3. PDF & Audio uploaded to Cloudinary (`prescriptions/pdf`, `prescriptions/audio`)
4. URLs and metadata saved to `PrescriptionRecord`

---

## 7. Journey & Timeline Components

### 7.1 Journey Architecture

**Design**: Server fetch + client state architecture for optimal TTI.

**Data Flow**:
1. Server-side: `src/app/patient/(authenticated)/journey/page.tsx` fetches from `/api/patient/journey`
2. Client-side: Data handed to `<JourneyDashboardClient />`
3. Client state: `activeFilter`, `selectedDate` → `filteredEvents` distributed down tree

**API**: `GET /api/patient/journey`
- Synthesizes events from existing models (no explicit `JourneyEvent` table yet):
  1. `PatientHistory` → `type: "report"`
  2. `PrescriptionRecord` → `type: "consultation"`
  3. `RiskAssessment` → `type: "assessment"`
  4. `ReportAnalysis` → `healthScore` metrics
- Requires session with `role === "PATIENT"`
- Tagged with `patient-journey` for revalidation

### 7.2 TreatmentProgressTimeline

**Path**: `src/components/patient/journey/TreatmentProgressTimeline.tsx`

**Features**:
- **6 Stages**: Assessment → Consultation → Treatment → Reports → Monitoring → Recovery
- **Responsive Grid**: Mobile 2-column, tablet 3-column, desktop 6-column horizontal
- **Framer Motion**:
  - Cascading opacity/Y-axis stagger on stage cards
  - Smooth progress bar `.fill` transitions via CSS `easeOut`
  - Floating connecting `dot` milestones with dynamic `scale` shifts
- **Theming**: Adapts to Tailwind color classes without overriding purges

**Stage Mapping** (deterministic from `/api/patient/journey`):

1. **Assessment**: `exists(RiskAssessment)` → 100% when active
2. **Consultation**: `exists(PrescriptionRecord)` → 100% when active
3. **Treatment**: `exists(PatientHistory OR PrescriptionRecord.tests)` → percentage by discrete treatment events
4. **Reports**: `exists(PatientHistory)` → scales per report iteration
5. **Monitoring**: `exists(ReportAnalysis)` → from Gemini's `analysis confidence scale`
6. **Recovery**: `ReportAnalysis.improvement === true AND riskLevel != HIGH AND criticalIssues.length == 0` → algorithmic scaling

**Logic Engine** (SSR):
- Identifies `latestActiveIndex`
- Lower indices: `status: completed` (locked at 100%)
- Exact index: `status: active` (dynamic percentage)
- Higher indices: `status: upcoming` (0% saturation)

---

### 7.3 TreatmentTimeline

**Path**: `src/components/patient/journey/TreatmentTimeline.tsx`

- Scrollable chronological log with framer-motion staggered entry
- Filters by `selectedDate`
- Shows all interactions/medical updates

### 7.4 JourneyCalendar

**Path**: `src/components/patient/journey/JourneyCalendar.tsx`

- Custom interactive calendar using `date-fns`
- Colored tracking dots under dates for event types: `report`, `medicine`, `test`, `consultation`, `assessment`
- Click events pass to `TreatmentTimeline`

### 7.5 ProgressGraph

**Path**: `src/components/patient/journey/ProgressGraph.tsx`

- Lazy-loaded `recharts` LineChart
- Plots `healthScore` metrics over time
- Continuous curve from assessment mapping and report results

### 7.6 TimeFilterTabs

**Path**: `src/components/patient/journey/TimeFilterTabs.tsx`

- Tabs to filter timeline/graph range: `24h`, `7d`, `3m`, `6m`

---

## 8. Authentication Components

### 8.1 Patient Login Form
- **Path**: `src/components/auth/PatientLoginForm.tsx`
- **Validation**: Zod for `patientId` and `password`
- **Integration**: `next-auth` credentials provider
- **Redirect**: `/patient/dashboard` on success

### 8.2 Patient Signup Form
- **Path**: `src/components/auth/PatientSignupForm.tsx`
- Registration with validation

### 8.3 Auth Layout
- **Path**: `src/components/auth/AuthLayout.tsx`
- Centered card on lighter background
- Branded header/footer
- Full height with background pattern

---

## 9. Reports & Analytics

### 9.1 Reports Dashboard Layout

- **Structure**: Shared authenticated shell via `src/app/patient/(authenticated)/layout.tsx`
- **Sticky Header**: Fixed title bar with quick actions (Upload/Export), backdrop-blur
- **Card-based Interface**: Shadow borders, rounded corners

### 9.2 ReportAnalysis

**Path**: `src/components/patient/reports/ReportAnalysis.tsx`

**Tabs**:
- **Overview**: AI-generated health summary + key concerns
- **Trends**: Health stability chart (Recharts) + highest stability markers
- **Improvements**: Tracked clinical improvements + positive outlooks

**Features**:
- Shows `CloudCheck` indicator when `isCached: true` (using cached analysis)
- Incremental Gemini updates when new reports/assessments detected

### 9.3 MedicalCalendar

**Path**: `src/components/patient/reports/MedicalCalendar.tsx`

- Interactive monthly timeline
- Self-fetches from unified reports API
- Skeleton loading states

### 9.4 AnalysisStatus

**Path**: `src/components/cancer/AnalysisStatus.tsx`

- Processing status indicator with spinner and messages
- Used during AI analysis workflows

---

## 10. Profile & Forms

### 10.1 ProfileForm

**Path**: `src/components/patient/profile/ProfileForm.tsx`

- Multi-tab form: Basic, Medical, Lifestyle, etc.
- Manual save
- Real-time progress bar tracking 22 profile fields using `form.watch()`

### 10.2 AvatarUpload

**Path**: `src/components/patient/profile/AvatarUpload.tsx`

- Profile picture upload with preview

### 10.3 CommonFields

**Path**: `src/components/patient/profile/CommonFields.tsx`

- Reusable form field groups

### 10.4 PatientHistoryForm

**Path**: `src/components/cancer/PatientHistoryForm.tsx`

- Medical history intake form

---

## 11. Layout Components

### 11.1 DashboardShell

- **Path**: `src/components/dashboard/DashboardShell.tsx`
- Main layout wrapper with header (breadcrumbs, user menu, search)
- Responsive grid for content
- Used in private workspaces

### 11.2 Sidebar (Patient)

**Path**: `src/components/patient/Sidebar.tsx`

- Fixed vertical navigation (256px)
- Active state using `usePathname()`
- Links via `next/link`

**Current Menu (v1.7.0) - "Reports-First" Philosophy**:
| Label | Route | Icon | Purpose |
|-------|-------|------|---------|
| Reports | `/patient/reports` | `FileText` | **Primary** - lab results & clinical notes |
| Hospitals & Labs | `/patient/providers` | `Hospital` | Find healthcare facilities |
| Support Scheme | `/patient/schemes` | `HelpingHand` | Financial/emotional resources |
| Help | `/patient/support` | `LifeBuoy` | Direct support & docs |
| Learn | `/patient/learn` | `BookOpen` | Educational materials |
| Profile | `/patient/profile` | `User` | Personal info & settings |

**Removed**: Dashboard, My Journey, Medicines, Costs (to minimize cognitive load)

---

## 12. Shared UI Components

**Base UI** (`src/components/ui/`):

All components follow consistent patterns:
- TypeScript with proper interfaces
- `forwardRef` support
- `displayName` set
- Accept `className` prop
- Use `cn()` utility
- Focus rings: `focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2`
- Skeleton loading with `animate-pulse`

**Components**:
- `button.tsx`: Variants (default, destructive, outline, secondary, ghost, link), sizes (default, sm, lg, icon)
- `card.tsx`: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`
- `input.tsx`: Text input with `h-10`
- `label.tsx`: Form label
- `textarea.tsx`: Multi-line input
- `badge.tsx`: Variants (default, secondary, destructive, outline)
- `alert.tsx`: With `AlertTitle` and `AlertDescription`
- `tabs.tsx`: Radix UI tabs
- `separator.tsx`: Divider
- `skeleton.tsx`: Loading placeholder
- `table.tsx`: Accessible table with header, body, footer, row, cell
- `timeline.tsx`: Basic timeline (frammer-motion based)

---

## 13. Implementation Guidelines

### 13.1 Public Page Implementation

**Required**:
- Use `Navbar` and `Footer`
- Hero section with headline, subhead, CTA(s)
- Feature/value proposition sections
- Social proof (testimonials, partners)
- Lead capture form (3-5 fields max)
- Mobile-first responsive design
- SEO meta tags
- Optimized images (next/image)
- Analytics tracking
- Privacy/terms links

**Styling**:
- Bright brand colors, high contrast
- Large expressive headlines
- Wide banners, full-width sections
- High CTA prominence (pink buttons, large)
- Stock photos/illustrations
- Hero reveals, scroll effects

### 13.2 Private Page Implementation

**Required**:
- Use `DashboardShell` with `Sidebar`
- Breadcrumb navigation
- User profile menu
- Search functionality (where applicable)
- Data tables with sorting/filtering
- Real-time updates
- Export/print options
- Responsive (mobile-optimized)
- Accessibility (ARIA, keyboard nav)
- Loading states for async data
- Error handling and retry
- Session timeout handling
- Security headers

**Styling**:
- Muted, warm neutrals
- Smaller, dense information
- Efficient grids
- Subtler actions (not overscaled CTAs)
- Minimal imagery (avatars, icons, charts)
- Subtle transitions

### 13.3 Responsive Breakpoints

- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px
- `2xl`: 1536px

Mobile-first: Design for mobile first, enhance for larger screens.

### 13.4 Accessibility

- Visible focus rings: `focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2`
- Skip navigation link
- WCAG AA contrast (4.5:1 normal, 3:1 large)
- Semantic HTML + ARIA when needed
- Keyboard accessible all interactive elements
- No keyboard traps
- Screen reader announcements for dynamic content
- Text resize up to 200%

### 13.5 Animation

**Libraries**: Framer Motion (primary), GSAP (complex timelines)

**Durations**:
- Fast: 150ms (buttons, toggles)
- Normal: 300ms (page transitions)
- Slow: 500ms (hero animations)

**Easing**: Default `ease-out`, entrance `ease-in-out`, spring for bouncy effects

**When to Animate**:
- Page transitions (fade in/out)
- Scroll reveals (as elements enter viewport)
- Micro-interactions (button hovers, loading states)
- Data updates (smooth transitions)

### 13.6 Icons

**Library**: lucide-react

```tsx
import { Home, User, Settings } from 'lucide-react'
<Home className="w-5 h-5" />
```

**Sizes**: `w-3 h-3` (tiny), `w-4 h-4` (small), `w-5 h-5` (default), `w-6 h-6` (large), `w-8 h-8` (feature)

**Stroke**: Default 2px

### 13.7 Forms

**Layout**: Vertical stack, labels above inputs, helper text below, errors below with red border

**Validation**: react-hook-form + zod, real-time on blur/submit

**Common Fields**: Text, email, phone, textarea, select, date, checkbox

**Patterns**:
- Required: `*`
- Multi-step: progress indicator (Step X of Y)
- Search: debounced results, filter chips, sort dropdown
- Confirmation: destructive actions need confirmation modal + undo
- Inline edit: pencil icon for quick edits

---

## 14. Component Index

### Components by Feature

| Component | Path | Used In |
|-----------|------|---------|
| **Patient Dashboard** | | |
| PatientSummaryCard | `src/components/patient/dashboard/` | Landing after login |
| PrimaryActionsGrid | `src/components/patient/dashboard/` | Main navigation hub |
| InsightsStrip | `src/components/patient/dashboard/` | Alert notifications |
| DashboardCards | `src/components/patient/dashboard/` | Metric displays |
| TodayCard | `src/components/patient/dashboard/` | Schedule overview |
| DashboardSkeleton | `src/components/patient/dashboard/` | Loading state |
| **Journey** | | |
| JourneyDashboardClient | `src/components/patient/journey/` | Journey page wrapper |
| TreatmentTimeline | `src/components/patient/journey/` | Chronological log |
| JourneyCalendar | `src/components/patient/journey/` | Calendar view |
| ProgressGraph | `src/components/patient/journey/` | Health trends |
| TimeFilterTabs | `src/components/patient/journey/` | Time range filter |
| TreatmentProgressTimeline | `src/components/patient/journey/` | 6-stage progress |
| **Doctor** | | |
| PrescriptionBuilderClient | `src/components/doctor/` | Prescription creation |
| DigitalPrescriptionPaper | `src/components/doctor/` | Prescription display |
| RiskAssessmentList | `src/components/doctor/` | Patient queue |
| AudioRecorder | `src/components/doctor/` | Voice notes |
| CancerTestCard | `src/components/doctor/` | Test results |
| PatientRiskSummary | `src/components/doctor/` | Risk overview |
| RiskAssessmentCard | `src/components/doctor/` | Individual risk factor |
| MedicationInputField | `src/components/doctor/` | Drug input |
| DragDropTestBoard | `src/components/doctor/` | Test ordering |
| **Reports & Profile** | | |
| ReportAnalysis | `src/components/patient/reports/` | AI analysis view |
| MedicalCalendar | `src/components/patient/reports/` | Calendar |
| ProfileForm | `src/components/patient/profile/` | Profile editing |
| AvatarUpload | `src/components/patient/profile/` | Avatar |
| CommonFields | `src/components/patient/profile/` | Form fields |
| **Auth & Layout** | | |
| PatientLoginForm | `src/components/auth/` | Login |
| PatientSignupForm | `src/components/auth/` | Signup |
| ForgotPatientIdForm | `src/components/auth/` | ID recovery |
| PatientRegisterForm | `src/components/auth/` | Registration |
| PostLoginHandler | `src/components/auth/` | Post-login workflow |
| AuthLayout | `src/components/auth/` | Auth page wrapper |
| Sidebar | `src/components/patient/` | Patient navigation |
| DashboardShell | `src/components/dashboard/` | Layout wrapper |
| **Medicine & E-Commerce** | | |
| MedicineCard | `src/components/medicine/` | Medicine listing |
| ProductCard | `src/components/medicine/` | Product grid |
| MedicineSearchBar | `src/components/medicine/` | Search hero |
| HealthCategoryCard | `src/components/medicine/` | Category icons |
| BrandCard | `src/components/medicine/` | Brand carousel |
| ProductDetails | `src/components/medicine/` | Product info sections |
| ProductInfo | `src/components/medicine/` | Product detail left column |
| PurchaseCard | `src/components/medicine/` | Add to cart widget |
| ImageGallery | `src/components/medicine/` | Image thumbnails/main |
| IngredientCard | `src/components/medicine/` | Ingredient display |
| RatingsSection | `src/components/medicine/` | Reviews/ratings |
| MedicineSidebarExtras | `src/components/medicine/` | Sidebar widgets |
| ScrollableSection | `src/components/medicine/` | Horizontal scroll container |
| CartButton | `src/components/medicine/` | Navbar cart icon |
| ProfileDropdown | `src/components/medicine/` | User menu |
| **Cart System** | | |
| CartContainer | `src/components/cart/` | Cart page |
| CartItemCard | `src/components/cart/` | Individual item |
| CheckoutCard | `src/components/cart/` | Price summary |
| CouponSection | `src/components/cart/` | Coupon input |
| UpsellCard | `src/components/cart/` | Cross-sell prompt |
| AddressCard | `src/components/cart/` | Delivery address |
| **Hooks & Utilities** | | |
| useFrameAnimation | `src/hooks/useFrameAnimation.ts` | Frame-based sprite animations |
| **State Management** | | |
| cartStore | `src/store/cartStore.ts` | Shopping cart state (persisted) |
| **Schemas & Validations** | | |
| Journey schemas | `src/lib/schemas/journey.ts` | Type-safe journey data |
| Patient auth validations | `src/lib/validations/patientAuth.ts` | Auth form validation |
| Patient profile validations | `src/lib/validations/patient-profile.ts` | Profile form validation |
| **Clinical** | | |
| AnalysisStatus | `src/components/cancer/` | Processing indicator |
| PatientHistoryForm | `src/components/cancer/` | History intake |
| **Marketing** | | |
| Navbar, Footer | `src/components/` | Site wrapper |
| Hero variants | `src/components/` | Landing pages |
| Services, Testimonials, Partners, etc. | `src/components/` | Marketing pages |
| Contact/Registration forms | `src/components/` | Lead capture |

### Base UI Components (`src/components/ui/`)

Button, Card, Input, Label, Textarea, Badge, Alert, Tabs, Separator, Skeleton, Table, Timeline

---

## 15. References

- **Architecture**: See `SYSTEM_ARCHITECTURE.md` for backend, database, API, authentication details
- **API Reference**: See `API_REFERENCE.md` for endpoint specifications
- **Setup**: See `SETTING_UP.md` for environment configuration and deployment
- **Task History**: See `ARCHIVED_TASKS.md` for completed work tracking

---

**Maintained by**: Development Team  
**Last Updated**: March 2025  
**Review Cycle**: Quarterly
