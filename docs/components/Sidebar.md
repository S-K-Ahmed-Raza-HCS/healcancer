# Sidebar Component Documentation

## Overview
The Patient Sidebar is a fixed vertical navigation component that provides access to all primary patient-facing features in the Heal Cancer platform.

## Configuration
- **Location**: `src/components/patient/Sidebar.tsx`
- **Dynamic Active State**: Uses `usePathname()` from `next/navigation` to highlight the current route.
- **Link Component**: Uses `next/link` for client-side navigation.

## Menu Structure (v1.7.0)
The sidebar has been streamlined to focus on actionable medical data and support.

| Label | Route | Icon | Purpose |
|-------|-------|------|---------|
| **Reports** | `/patient/reports` | `FileText` | Primary entry point; access to lab results and clinical notes. |
| **Hospitals & Labs** | `/patient/providers` | `Hospital` | Find and coordinate with healthcare facilities. |
| **Support Scheme** | `/patient/schemes` | `HelpingHand` | Financial and emotional support resources. |
| **Help** | `/patient/support` | `LifeBuoy` | Direct support and documentation. |
| **Learn** | `/patient/learn` | `BookOpen` | Educational materials about cancer care. |
| **Profile** | `/patient/profile` | `User` | Personal information and account settings. |

## Removed Menus
The following menus have been removed to minimize cognitive load:
- Dashboard
- My Journey
- Medicines
- Costs

> [!NOTE]
> The "Reports" section is now the primary landing page after login, replacing the legacy "Dashboard".
