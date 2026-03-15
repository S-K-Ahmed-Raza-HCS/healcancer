# Nurse Dashboard Component

The Nurse Dashboard is the central triage hub for managing risk assessment submissions.

## UI Structure
Located at `src/app/nurse/dashboard/page.tsx`, the dashboard uses a tabbed boundary system to separate workloads.

### 1. Active Queue
Displays patients with `status === 0`.
- **Filtering**: Subdivided into Priority tabs (Urgent, Medium, Low).
- **Goal**: Zero-clutter inbox for new submissions.

### 2. Contacted History
Displays patients with `status === 1`.
- **Purpose**: Provides an audit trail for nurses to verify which patients have already been reached.

### 3. Escalated Actions
Displays patients with `status === 2`.
- **Purpose**: High-priority list for cases that have been triaged by a nurse and need immediate doctor intervention.

## Key Interactions
- **Triage Action**: "Mark Contacted" updates status to `1`, moving the record from the priority list to the history list automatically.
- **Escalation Action**: "Escalate" updates status to `2`, flagging it for clinical review.
- **Direct Dial**: Integration with `tel:` and `mailto:` protocols for rapid patient communication.
