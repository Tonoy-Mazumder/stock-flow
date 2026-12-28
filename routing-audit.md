# Routing Audit - StockFlow Staff Access Issue

## Current Route Structure (App.jsx)

```jsx
<Route element={<ProtectedRoute />}>          // Any authenticated user
  <Route element={<Layout />}>                 // Layout component
    <Route index element={<Dashboard />} />    // / - both admin and staff
    <Route path="products" element={<Products />} />
    <Route path="products/:id" element={<ProductDetails />} />
    <Route path="transactions" element={<Transactions />} />
    <Route path="transactions/new" element={<Transactions showFormInitially />} />
    <Route path="categories" element={<Categories />} />
    <Route path="suppliers" element={<Suppliers />} />
    <Route element={<ProtectedRoute roles={["admin"]} }>  // ADMIN ONLY (line 30)
      <Route path="staff" element={<Staff />} />      // /staff - admin only!
    </Route>
    <Route path="*" element={<NotFound />} />
  </Route>
</Route>
```

## Identified Issues

### Issue 1: Staff Cannot Access `/staff` Route
- **Location**: `App.jsx` lines 30-32
- **Problem**: The `staff` route is nested inside `<ProtectedRoute roles={["admin"]}>`, which means ONLY users with role "admin" can access `/staff`. Staff users (`role === "staff"`) are redirected to `/` (root).
- **Effect**: Staff users cannot navigate to the Staff management page. They get redirected to Dashboard.

### Issue 2: No Role-Based Redirect on Login
- **Location**: No explicit redirect logic in `AuthContext.jsx` or `Login.jsx`
- **Problem**: Both admin and staff users are routed to `/` (root) on login, which renders the `Dashboard` component. While the Dashboard differentiates based on `isAdmin`, there's no role-specific redirect to send staff to a dedicated staff area.
- **Effect**: Staff users land on the root route, which is the Dashboard. The routing doesn't distinguish where staff should go vs admin.

### Issue 3: Route Not Found When Staff Navigates to `/staff`
- **Related to Issue 1**: When Staff tries to navigate to `/staff`, the `ProtectedRoute` checks `roles.includes(user.role)` → `["admin"].includes("staff")` → false → redirects to `/`
- **User-perceived effect**: "Route Not Found" error or unexpected redirect

### Issue 4: Layout Sidebar Correctly Filters `adminOnly` Items
- **Location**: `Layout.jsx` line 73
- **Code**: `{navItems.filter((item) => !item.adminOnly || user?.role === "admin")}`
- **Status**: ✅ Correctly hides "Staff" navigation item for non-admin users
- **Staff user**: Sees only Dashboard, Products, Transactions, Categories, Suppliers (no Staff nav item)
- **Admin user**: Sees all navigation items including "Staff"

## Root Cause

The **root cause** is in `App.jsx` line 30: The `staff` route is protected with `roles={["admin"]}`, making it inaccessible to Staff users. Staff users who try to access `/staff` are redirected to `/`, and there's no proper role-based routing to give Staff users access to their authorized routes.

Additionally, the routing structure doesn't provide a clear path for Staff users to access staff-specific routes while preventing access to admin-only routes.

## Files to Modify

1. **`stockflow-client/src/App.jsx`** - Fix the role-based route protection for staff
2. **`stockflow-client/src/components/ProtectedRoute.jsx`** - May need adjustment if role logic needs refinement
3. **`stockflow-client/src/context/AuthContext.jsx`** - Consider adding role-based redirect logic on login

## Expected Behavior After Fix

**Admin:**
- Login → Admin Dashboard
- Can access `/staff` route (staff management)
- Sees "Staff" in sidebar
- Can access all admin routes

**Staff:**
- Login → Staff Dashboard (or appropriate staff route)
- Can access authorized staff routes
- Cannot access admin-only routes (redirected to staff area)
- Does NOT see "Staff" in sidebar (already correct)
- Refreshing browser preserves correct role and route