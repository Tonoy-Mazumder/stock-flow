import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { FiGrid, FiTag, FiTruck, FiUsers, FiLogOut, FiMenu, FiBox } from "react-icons/fi";
import useAuth from "../hooks/useAuth";

const links = [
  { to: "/", text: "Dashboard", icon: FiGrid },
  { to: "/categories", text: "Categories", icon: FiTag },
  { to: "/suppliers", text: "Suppliers", icon: FiTruck },
  { to: "/staff", text: "Staff", icon: FiUsers, adminOnly: true },
];
const item = "flex w-full items-center gap-3 rounded-lg px-3 py-2";

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen md:flex">
      <aside className={`${open ? "block" : "hidden"} fixed inset-y-0 z-20 w-60 border-r border-line bg-white p-3 md:static md:block`}>
        <p className="mb-6 flex items-center gap-2 p-2 font-bold">
          <span className="rounded-lg bg-primary p-1.5 text-white"><FiBox /></span> StockFlow
        </p>
        {links.filter((l) => !l.adminOnly || user.role === "admin").map(({ to, text, icon: Icon }) => (
          <NavLink key={to} to={to} end onClick={() => setOpen(false)}
            className={({ isActive }) => `${item} ${isActive ? "bg-primary text-white" : "text-gray-600"}`}>
            <Icon /> {text}
          </NavLink>
        ))}
        <button onClick={logout} className={`${item} text-gray-600`}><FiLogOut /> Log out</button>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-line bg-white px-4 py-3">
          <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu"><FiMenu size={20} /></button>
          <span className="ml-auto">{user.name} ({user.role})</span>
        </header>
        <main className="flex-1 space-y-4 p-4 md:p-8"><Outlet /></main>
        <footer className="p-4 text-center text-gray-500">StockFlow inventory management</footer>
      </div>
    </div>
  );
}
