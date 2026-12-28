import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  FiBox,
  FiGrid,
  FiTag,
  FiTruck,
  FiUsers,
  FiRepeat,
  FiArrowDownCircle,
  FiBarChart2,
  FiSettings,
  FiLogOut,
  FiMenu,
  FiX,
  FiSearch,
} from "react-icons/fi";
import useAuth from "../hooks/useAuth";

const navItems = [
  { to: "/", text: "Dashboard", icon: FiGrid, end: true },
  { to: "/products", text: "Products", icon: FiBox },
  { to: "/transactions/new", text: "Stock management", icon: FiArrowDownCircle },
  { to: "/transactions", text: "Transactions", icon: FiRepeat },
  { to: "/categories", text: "Categories", icon: FiTag },
  { to: "/suppliers", text: "Suppliers", icon: FiTruck },
  { to: "/staff", text: "Staff", icon: FiUsers, adminOnly: true },
  { to: null, text: "Reports", icon: FiBarChart2, soon: true },
  { to: null, text: "Settings", icon: FiSettings, soon: true },
];

const pageName = (pathname) => {
  if (pathname === "/") return "Dashboard";
  if (pathname.startsWith("/products/")) return "Product details";
  if (pathname.startsWith("/transactions")) return "Transactions";
  const item = navItems.find((i) => i.to && pathname.startsWith(i.to));
  return item ? item.text : "Page not found";
};

export default function Layout() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const onSearch = (e) => {
    e.preventDefault();
    const keyword = search.trim();
    if (keyword) navigate(`/products?keyword=${encodeURIComponent(keyword)}`);
    setMenuOpen(false);
  };

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 px-5 py-4">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-white">
          <FiBox size={18} />
        </span>
        <span className="text-[16px] font-bold tracking-tight text-ink">StockFlow</span>
        <button
          type="button"
          className="ml-auto rounded-md p-1 text-muted hover:bg-bg md:hidden"
          onClick={() => setMenuOpen(false)}
          aria-label="Close menu"
        >
          <FiX size={18} />
        </button>
      </div>

      <nav className="flex-1 space-y-0.5 px-3 py-2">
        {navItems
          .filter((item) => !item.adminOnly || user?.role === "admin")
          .map(({ to, text, icon: Icon, end, soon }) =>
            soon ? (
              <div
                key={text}
                title="Coming soon"
                className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2 text-gray-400"
              >
                <Icon size={17} />
                <span>{text}</span>
                <span className="ml-auto text-[10px] uppercase tracking-wide text-gray-400">Soon</span>
              </div>
            ) : (
              <NavLink
                key={text}
                to={to}
                end={end}
                onClick={() => setMenuOpen(false)}
                className={() =>
                  pathname === to
                    ? "flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors bg-primary-soft text-primary"
                    : "flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors text-[#49505a] hover:bg-bg hover:text-ink"
                }
              >
                <Icon size={17} />
                {text}
              </NavLink>
            )
          )}
      </nav>

      <div className="border-t border-line p-3">
        <button
          onClick={() => {
            setMenuOpen(false);
            logout();
          }}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium text-[#49505a] hover:bg-bg hover:text-danger"
        >
          <FiLogOut size={17} />
          Logout
        </button>
      </div>
    </div>
  );

  const initials = (user?.name || "U")
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-bg md:flex">
      {/* Desktop sidebar */}
      <aside className="hidden w-56 shrink-0 border-r border-line bg-surface md:block">
        <div className="sticky top-0 h-screen">{sidebar}</div>
      </aside>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-30 flex md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMenuOpen(false)} />
          <aside className="relative h-full w-60 border-r border-line bg-surface shadow-lg">{sidebar}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-[50px] items-center gap-3 border-b border-line bg-surface px-4">
          <button
            type="button"
            className="rounded-md p-1 text-ink hover:bg-bg md:hidden"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
          >
            <FiMenu size={20} />
          </button>

          <div className="flex items-center gap-2 truncate text-[13px]">
            <span className="font-semibold text-ink">StockFlow</span>
            <span className="text-muted">/</span>
            <span className="truncate text-muted">{pageName(pathname)}</span>
          </div>

          <form onSubmit={onSearch} className="ml-auto hidden max-w-xs flex-1 sm:block">
            <div className="relative">
              <FiSearch size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search, then press Enter"
                className="w-full rounded-lg border border-line bg-bg py-1.5 pl-9 pr-3 text-[13px] text-ink placeholder:text-muted/80 focus:border-primary focus:bg-surface focus:outline-none"
              />
            </div>
          </form>

          <div className="ml-auto flex items-center gap-2 sm:ml-0">
            <span className="hidden text-right text-[12px] leading-tight sm:block">
              <span className="block font-semibold text-ink">{user?.name}</span>
              <span className="block capitalize text-muted">{user?.role}</span>
            </span>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-bold text-primary">
              {initials}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
