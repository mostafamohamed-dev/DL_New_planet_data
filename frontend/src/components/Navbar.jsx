import { Link, NavLink } from "react-router-dom";
import { cn } from "../utils/cn";
import { useI18n } from "../hooks/useI18n";

const navItems = [
  { to: "/", icon: "home", key: "home" },
  { to: "/workspace", icon: "content_paste_search", key: "detect" },
  { to: "/assistant", icon: "smart_toy", key: "assistant" },
];

export default function Navbar({ variant = "app" }) {
  const { t } = useI18n();

  return (
    <nav className="fixed inset-x-0 top-0 z-50 border-b border-black/5 bg-[#f7f8f3]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center transition hover:opacity-90">
          <img
            src="/sprout-logo.png"
            alt="Sprout — Diagnose, Understand, Protect"
            className="h-11 w-auto object-contain sm:h-12"
          />
        </Link>

        {variant === "landing" ? (
          <Link
            to="/workspace"
            className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-b from-[#235f34] to-[#183f26] px-6 py-3 text-[15px] font-semibold text-white shadow-[0_18px_35px_rgba(24,63,38,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_22px_40px_rgba(24,63,38,0.34)]"
          >
            Get Started
          </Link>
        ) : (
          <div className="flex items-center gap-1 sm:gap-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  cn(
                    "inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition-all sm:px-4",
                    isActive
                      ? "bg-[#235f34]/12 font-semibold text-[#183f26]"
                      : "text-[#3c4a42] hover:bg-[#235f34]/8 hover:text-[#122017]"
                  )
                }
              >
                <span className="material-symbols-outlined text-[19px]">{item.icon}</span>
                <span className="hidden sm:inline">{t.nav[item.key]}</span>
              </NavLink>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
