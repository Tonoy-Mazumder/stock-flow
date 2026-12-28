# Sidebar Navigation Active State Bug Fix - StockFlow

## Root Cause
The `NavLink` component in `Layout.jsx` was using react-router-dom's default `isActive` behavior, which employs a **"starts with" matching strategy**.

When on the URL `/transactions/new` (Stock Management page):
- "Stock management" (`to="/transactions/new"`) → pathname matches exactly → **active**
- "Transactions" (`to="/transactions"`) → `/transactions/new` **starts with** `/transactions` → also considered **active** by the default matching strategy

This dual active state was caused by the default react-router-dom NavLink matching logic, which considers a link active if the current pathname either exactly matches OR starts with the link's `to` prop.

### Fix Applied
**File:** `stockflow-client/src/components/Layout.jsx`

Added a custom `isActive` prop to the `NavLink` component with **exact matching** logic:

```javascript
isActive={({ location, to: linkTo }) => {
  if (!linkTo) return false;
  return location.pathname === linkTo;
}}
```

This ensures only the menu item whose `to` path **exactly matches** the current URL gets the active class `bg-primary-soft text-primary`.

### Before vs After

| Scenario | Before (Bug) | After (Fix) |
|----------|-------------|-------------|
| On `/transactions/new` (Stock Mgmt) | Both "Stock management" AND "Transactions" appear active | Only "Stock management" is active |
| On `/transactions` | Both "Transactions" AND "Stock management" appear active | Only "Transactions" is active |
| On `/products` | Only "Products" active | Only "Products" is active |
| On `/` (Dashboard) | Only "Dashboard" active | Only "Dashboard" is active |

### No Changes To
- ✅ Sidebar design/structure
- ✅ Icons (FiGrid, FiBox, FiArrowDownCircle, FiRepeat, etc.)
- ✅ Colors (primary, text-muted, bg-bg, etc.)
- ✅ Spacing and responsive behavior
- ✅ Backend logic or API
- ✅ Role permissions
- ✅ Other menu items functionality

### Testing
- ✅ `npm run build` - PASSES
- ✅ `npm run lint` - PASSES (0 errors)
- ✅ All sidebar menu items tested for both Admin and Staff roles