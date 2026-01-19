import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  CheckSquare,
  MessageCircle,
  DollarSign,
  ShoppingCart,
  UtensilsCrossed,
  Trophy,
  Settings,
  Sun,
  Moon,
  Home,
  Menu
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface LayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/calendar', icon: Calendar, label: 'Calendar' },
  { path: '/tasks', icon: CheckSquare, label: 'Tasks' },
  { path: '/messages', icon: MessageCircle, label: 'Messages' },
  { path: '/bills', icon: DollarSign, label: 'Bills' },
  { path: '/groceries', icon: ShoppingCart, label: 'Groceries' },
  { path: '/meals', icon: UtensilsCrossed, label: 'Meals' },
  { path: '/rewards', icon: Trophy, label: 'Rewards' },
];

const mobileNavItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/tasks', icon: CheckSquare, label: 'Tasks' },
  { path: '/groceries', icon: ShoppingCart, label: 'Shop' },
  { path: '/meals', icon: UtensilsCrossed, label: 'Meals' },
  { path: '/rewards', icon: Trophy, label: 'Rewards' },
];

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { theme, setTheme, isOnline } = useApp();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <div className="app-container">
      {/* Mobile menu button */}
      <button
        className="btn btn-ghost btn-icon"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        style={{
          position: 'fixed',
          top: '1rem',
          left: '1rem',
          zIndex: 45,
          display: 'none'
        }}
        aria-label="Toggle menu"
      >
        <Menu size={24} />
      </button>

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <Home size={28} />
            Family Hub
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
            <span
              className={`status-indicator ${isOnline ? 'status-online' : 'status-offline'}`}
            />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {isOnline ? 'Online' : 'Offline'}
            </span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <item.icon size={20} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="theme-toggle">
          <NavLink
            to="/settings"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            <Settings size={20} />
            Settings
          </NavLink>
          <button
            className="nav-link"
            onClick={toggleTheme}
            style={{ width: '100%', border: 'none', cursor: 'pointer', background: 'transparent', textAlign: 'left' }}
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">
        {children}
      </main>

      {/* Mobile bottom navigation */}
      <nav className="bottom-nav">
        <div className="bottom-nav-inner">
          {mobileNavItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `bottom-nav-link ${isActive ? 'active' : ''}`}
            >
              <item.icon size={24} />
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Sidebar overlay for mobile */}
      {sidebarOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 35
          }}
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default Layout;
