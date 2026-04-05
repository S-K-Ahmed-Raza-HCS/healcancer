## Navigation Guard for Risk Flow

### Protected Routes
- /risk-check/result
- /risk/questions

### Behavior
- Back navigation is disabled to prevent inconsistent states.
- Any back attempt (browser button, gesture, etc.) redirects the user to the home page ('/').

### Implementation
- Client-side `NavigationGuard` component using the `popstate` event listener.
- Employs `window.history.pushState` to trap the back action and `router.replace('/')` to redirect without adding to the history stack.

### Reason
Ensures the integrity of the risk assessment workflow and prevents invalid state transitions (e.g., viewing results for a previous, reset assessment).
