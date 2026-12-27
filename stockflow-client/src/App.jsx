import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import CrudPage from "./pages/CrudPage";

const f = (name, label, extra) => ({ name, label, ...extra });
const categories = [f("name", "Name", { required: true }), f("description", "Description")];
const suppliers = [
  f("company", "Company"), f("name", "Contact name", { required: true }),
  f("email", "Email", { type: "email" }), f("phone", "Phone", { required: true }), f("address", "Address"),
];
const staff = [
  f("name", "Name", { required: true }), f("email", "Email", { type: "email", required: true }),
  f("password", "Password", { type: "password", required: true, minLength: 6 }),
];

const NotFound = () => (
  <div className="p-10">
    <h1 className="text-xl font-semibold">Page not found</h1>
    <Link to="/" className="text-primary">Go to dashboard</Link>
  </div>
);

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="categories" element={<CrudPage key="c" title="Categories" url="/categories" fields={categories} />} />
              <Route path="suppliers" element={<CrudPage key="s" title="Suppliers" url="/suppliers" fields={suppliers} />} />
              <Route element={<ProtectedRoute roles={["admin"]} />}>
                <Route path="staff" element={<CrudPage key="u" title="Staff" url="/users" fields={staff} canUpdate={false} />} />
              </Route>
            </Route>
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
