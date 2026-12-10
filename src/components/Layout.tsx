import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { logout } from '../services/authService';
import Avatar from './Avatar';

interface NavItem {
  to: string;
  label: string;
  icon: string;
  adminOnly?: boolean;
  studentOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: '▦' },
  { to: '/students', label: 'Students', icon: '☰', adminOnly: true },
  { to: '/my-record', label: 'My Record', icon: '◉', studentOnly: true },
  { to: '/announcements', label: 'Announcements', icon: '✉' },
  { to: '/profile', label: 'Account', icon: '⚙' },
];

/** App shell: header, responsive navigation (collapses to a menu on mobile), and page content. */
export default function Layout() {
  const { user, isAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile menu whenever the route changes
  useEffect(() => setMenuOpen(false), [location.pathname]);

  const items = NAV_ITEMS.filter((i) => (i.adminOnly ? isAdmin : i.studentOnly ? !isAdmin : true));

  const handleLogout = async () => {
    await logout();
    showToast('You have been signed out.', 'info');
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <header className="topbar">
        <div className="topbar__brand">
          <img src="/favicon.svg" alt="" width={34} height={34} />
          <div>
            <strong>Student Information Portal</strong>
            <small>SorSU Bulan · CICT</small>
          </div>
        </div>
        <button
          className="topbar__menu-btn"
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
          <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
        </button>
      </header>

      <div className="app-body">
        <nav id="main-nav" className={`sidebar ${menuOpen ? 'sidebar--open' : ''}`} aria-label="Main navigation">
          <div className="sidebar__user">
            <Avatar name={user?.displayName ?? ''} />
            <div>
              <strong>{user?.displayName}</strong>
              <small className={`role-tag role-tag--${user?.role}`}>{isAdmin ? 'Administrator' : 'Student'}</small>
            </div>
          </div>
          <ul>
            {items.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}>
                  <span className="nav-link__icon" aria-hidden="true">
                    {item.icon}
                  </span>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <button className="nav-link nav-link--logout" onClick={handleLogout}>
            <span className="nav-link__icon" aria-hidden="true">
              ⇦
            </span>
            Sign out
          </button>
        </nav>

        <main id="main" className="content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
      <footer className="footer">
        © {new Date().getFullYear()} Sorsogon State University – Bulan Campus · College of ICT
      </footer>
    </div>
  );
}
