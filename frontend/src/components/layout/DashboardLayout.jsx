import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FileText, Mic, History, LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/resume', label: 'Resumes', icon: FileText },
  { to: '/interview/new', label: 'New interview', icon: Mic },
  { to: '/history', label: 'History', icon: History },
];

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-mist">
      <aside className="hidden w-60 flex-col justify-between bg-ink px-4 py-6 text-white md:flex">
        <div>
          <div className="mb-8 flex items-center gap-2 px-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white/10 font-mono text-xs font-semibold text-signal">
              M
            </span>
            <span className="font-display text-base font-semibold">
              MockMate <span className="text-signal">AI</span>
            </span>
          </div>

          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-white/10 text-white'
                      : 'text-white/60 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <Icon size={17} strokeWidth={2} />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="border-t border-white/10 pt-4">
          <p className="px-3 text-sm font-medium text-white">{user?.name}</p>
          <p className="truncate px-3 text-xs text-white/50">{user?.email}</p>
          <button
            onClick={logout}
            className="mt-3 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/60 hover:bg-white/5 hover:text-white"
          >
            <LogOut size={17} />
            Log out
          </button>
        </div>
      </aside>

      <main className="flex-1 px-5 py-6 md:px-10 md:py-8">{children}</main>
    </div>
  );
}
