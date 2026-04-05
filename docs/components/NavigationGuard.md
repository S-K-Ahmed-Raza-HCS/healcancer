### NavigationGuard Component

#### Purpose
Prevents backward navigation in critical flows, as a way to maintain state integrity.

#### Usage
```tsx
<NavigationGuard />
```

#### Behavior
- Detects the `popstate` event.
- Redirects the user to the home route.

#### Implementation Details
- Uses `window.history.pushState` on mount.
- Uses `window.addEventListener('popstate')` to handle backnavigation.

#### Notes
- Must be used only in controlled flow pages.
- Can be added anywhere in the component tree, but typically at the root for clarity.
