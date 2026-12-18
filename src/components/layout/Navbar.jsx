import { useState } from "react";
import { FiArrowUpRight, FiMenu, FiX } from "react-icons/fi";
import { Link, NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/track", label: "Track Bus" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/admin", label: "Admin Portal" },
  { to: "/super-admin", label: "Super Admin" },
  { to: "/about", label: "About" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8"
      >
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-2.5"
          aria-label="CityBus home"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-lg font-extrabold text-white">
            C
          </span>
          <span className="text-xl font-extrabold tracking-tight text-ink">
            city<span className="text-brand-600">bus</span>
          </span>
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {links.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `text-sm font-semibold transition-colors hover:text-brand-600 ${
                  isActive ? "text-brand-600" : "text-slate-600"
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-5 md:flex">
          <Link
            to="/login"
            className="text-sm font-bold text-slate-700 transition-colors hover:text-brand-600"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-700"
          >
            Register <FiArrowUpRight aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-lg text-ink hover:bg-slate-100 md:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <FiX size={21} /> : <FiMenu size={21} />}
        </button>
      </nav>

      {menuOpen && (
        <div id="mobile-navigation" className="border-t border-slate-100 bg-white px-5 pb-5 pt-2 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col">
            {links.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-3 text-sm font-semibold ${
                    isActive ? "bg-brand-50 text-brand-700" : "text-slate-700"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
            <div className="mt-3 flex gap-3 border-t border-slate-100 pt-4">
              <Link
                to="/login"
                onClick={closeMenu}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-center text-sm font-bold text-ink"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={closeMenu}
                className="flex-1 rounded-xl bg-brand-600 px-4 py-3 text-center text-sm font-bold text-white"
              >
                Register
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
