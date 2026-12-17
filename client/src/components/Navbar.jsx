
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

import {
  LogOut,
  LayoutDashboard,
  PlusCircle,
  Swords,
  Menu,
  X,
  Sun,
  Moon,
  UserRound,
} from 'lucide-react';

export default function Navbar({ className = '' }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const linkClass = (path) =>
    `text-sm font-medium transition-colors flex items-center gap-2 ${
      location.pathname === path
        ? 'text-ink'
        : 'text-slate hover:text-ink'
    }`;

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  const ThemeButton = ({ mobile = false }) => (
    <button
      onClick={toggleTheme}
      className={`flex items-center justify-center gap-2 p-2 rounded-lg border border-hairline text-ink hover:bg-paper-dim transition-colors ${
        mobile ? 'w-full' : ''
      }`}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
    >
      {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      {mobile && (
        <span className="text-sm">
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </span>
      )}
    </button>
  );

  return (
    <header className={`border-b border-hairline bg-paper/95 backdrop-blur-sm sticky top-0 z-40 ${className}`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">

        <Link to="/" className="flex items-center gap-2">
          <span className="font-display font-bold text-xl sm:text-2xl tracking-tight text-ink">
            IdeaValidator
          </span>
          <span className="font-mono text-[10px] text-slate border border-hairline rounded px-1.5 py-0.5">
            MEMO
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden sm:flex items-center gap-6 lg:gap-7">
          <Link to="/dashboard" className={linkClass('/dashboard')}>
            <LayoutDashboard size={16} />
            <span className="hidden lg:inline">Dashboard</span>
          </Link>

          <Link to="/new" className={linkClass('/new')}>
            <PlusCircle size={16} />
            <span className="hidden lg:inline">New Validation</span>
          </Link>

          <Link to="/battles" className={linkClass('/battles')}>
            <Swords size={16} />
            <span className="hidden lg:inline">Idea Battle</span>
          </Link>

          <Link to="/profile" className={linkClass('/profile')}>
            <UserRound size={16} />
            <span className="hidden lg:inline">Profile</span>
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden md:inline text-sm font-medium text-ink">
            {user?.name}
          </span>

          <div className="hidden sm:block">
            <ThemeButton />
          </div>

          <button
            onClick={handleLogout}
            className="hidden sm:flex items-center gap-2 text-sm font-medium text-slate hover:text-rust transition-colors"
          >
            <LogOut size={16} />
            <span>Log out</span>
          </button>

          {/* Mobile theme and menu buttons */}
          <div className="sm:hidden flex items-center gap-2">
            <ThemeButton />

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate hover:text-ink transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-hairline bg-paper">
          <nav className="px-4 py-4 space-y-3">

            <Link
              to="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className={linkClass('/dashboard')}
            >
              <LayoutDashboard size={16} />
              Dashboard
            </Link>

            <Link
              to="/new"
              onClick={() => setMobileMenuOpen(false)}
              className={linkClass('/new')}
            >
              <PlusCircle size={16} />
              New Validation
            </Link>

            <Link
              to="/battles"
              onClick={() => setMobileMenuOpen(false)}
              className={linkClass('/battles')}
            >
              <Swords size={16} />
              Idea Battle
            </Link>

            <Link
             to="/profile"
             onClick={() => setMobileMenuOpen(false)}
              className={linkClass('/profile')}
            >
             <UserRound size={16} />
              Profile
            </Link>

            <div className="border-t border-hairline pt-3 mt-3">
              <div className="text-sm font-medium text-ink mb-2">
                {user?.name}
              </div>

              <button
                onClick={() => {
                  handleLogout();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 text-sm font-medium text-slate hover:text-rust transition-colors"
              >
                <LogOut size={16} />
                Log out
              </button>
            </div>

          </nav>
        </div>
      )}
    </header>
  );
}
