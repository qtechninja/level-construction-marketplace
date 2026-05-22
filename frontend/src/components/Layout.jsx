import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { HardHat, LayoutDashboard, Briefcase, Users, PlusCircle, Menu, X } from 'lucide-react';
import { useUser } from '../context/UserContext';
import Badge from './ui/Badge';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/jobs', label: 'Job Board', icon: Briefcase },
  { to: '/professionals', label: 'Professionals', icon: Users },
];

function UserSwitcher() {
  const { users, currentUserId, setCurrentUserId } = useUser();
  return (
    <div className="flex items-center gap-2">
      <span className="hidden sm:inline text-xs text-gray-500">Acting as</span>
      <select
        value={currentUserId || ''}
        onChange={(e) => setCurrentUserId(Number(e.target.value))}
        className="input-field !py-1.5 !w-auto text-sm max-w-[180px]"
        aria-label="Acting as user"
      >
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name} ({u.role})
          </option>
        ))}
      </select>
    </div>
  );
}

export default function Layout({ children }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <Link to="/" className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
                  <HardHat className="w-5 h-5 text-white" />
                </span>
                <span className="text-lg font-bold text-gray-900">Level</span>
              </Link>
              <nav className="hidden md:flex items-center gap-1">
                {NAV.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
                        isActive
                          ? 'bg-primary-50 text-primary-700'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </NavLink>
                ))}
              </nav>
            </div>

            <div className="hidden md:flex items-center gap-4">
              <UserSwitcher />
              <Link to="/jobs/new" className="btn-primary">
                <PlusCircle className="w-4 h-4 mr-2" /> Post Job
              </Link>
            </div>

            <button
              className="md:hidden text-gray-600 hover:text-gray-900"
              onClick={() => setOpen((o) => !o)}
              aria-label="Toggle menu"
            >
              {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="md:hidden border-t border-gray-200 px-4 py-3 space-y-2">
            {NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {label}
              </NavLink>
            ))}
            <div className="pt-2 border-t border-gray-200 space-y-3">
              <UserSwitcher />
              <Link
                to="/jobs/new"
                onClick={() => setOpen(false)}
                className="btn-primary w-full"
              >
                <PlusCircle className="w-4 h-4 mr-2" /> Post Job
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">{children}</main>

      <footer className="border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-xs text-gray-400">
          Level — Construction Marketplace · Demo MVP
        </div>
      </footer>
    </div>
  );
}

// Re-export for convenience in pages.
export { Badge };
