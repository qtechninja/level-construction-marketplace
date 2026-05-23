import { Link, NavLink, useNavigate } from 'react-router-dom';
import { HardHat, PlusCircle, LogIn, LogOut, User, LayoutGrid } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors duration-150 ${isActive ? 'text-primary-600' : 'text-gray-600 hover:text-gray-900'}`;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2 text-gray-900 hover:text-primary-600 transition-colors">
              <HardHat className="w-6 h-6 text-primary-600" />
              <span className="text-lg font-bold tracking-tight">Level</span>
              <span className="hidden sm:inline text-xs text-gray-400 font-normal ml-1 mt-0.5">Construction Marketplace</span>
            </Link>

            <div className="flex items-center gap-6">
              <NavLink to="/" end className={navLinkClass}>
                <span className="flex items-center gap-1.5">
                  <LayoutGrid className="w-4 h-4" />
                  <span className="hidden sm:inline">Browse Jobs</span>
                </span>
              </NavLink>

              {isAuthenticated && (
                <NavLink to="/post-job" className={navLinkClass}>
                  <span className="flex items-center gap-1.5">
                    <PlusCircle className="w-4 h-4" />
                    <span className="hidden sm:inline">Post a Job</span>
                  </span>
                </NavLink>
              )}

              {isAuthenticated ? (
                <div className="flex items-center gap-3">
                  <NavLink to={`/profile/${user.id}`} className={navLinkClass}>
                    <span className="flex items-center gap-1.5">
                      <div className="w-7 h-7 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-bold">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="hidden sm:inline">{user.name.split(' ')[0]}</span>
                    </span>
                  </NavLink>
                  <button
                    onClick={handleLogout}
                    className="text-gray-500 hover:text-gray-700 transition-colors"
                    title="Sign out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link to="/login" className="btn-secondary text-xs px-3 py-2">
                    <LogIn className="w-3.5 h-3.5 mr-1.5" />
                    Sign In
                  </Link>
                  <Link to="/register" className="btn-primary text-xs px-3 py-2">
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      <footer className="border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between text-xs text-gray-400">
          <span className="flex items-center gap-1.5">
            <HardHat className="w-3.5 h-3.5" />
            Level Construction Marketplace
          </span>
          <span>Connecting the trades, one project at a time.</span>
        </div>
      </footer>
    </div>
  );
}
