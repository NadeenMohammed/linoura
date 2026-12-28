import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Award,
  DownloadCloud,
  FolderTree,
  Image,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  ShoppingCart,
  Users,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/admin', icon: LayoutDashboard, label: 'Overview', end: true },
  { to: '/admin/products', icon: Package, label: 'Products' },
  { to: '/admin/categories', icon: FolderTree, label: 'Categories' },
  { to: '/admin/brands', icon: Award, label: 'Brands' },
  { to: '/admin/orders', icon: ShoppingCart, label: 'Orders' },
  { to: '/admin/customers', icon: Users, label: 'Customers' },
  { to: '/admin/content', icon: Image, label: 'Content & Banners' },
  { to: '/admin/import', icon: DownloadCloud, label: 'Import Catalog' },
  { to: '/admin/settings', icon: Settings, label: 'Settings' },
];

export function AdminLayout() {
  const navigate = useNavigate();
  const token = localStorage.getItem('sln_admin_token');

  if (!token) {
    return (
      <div className="container py-5 text-center">
        <h2 className="sln-section-title mb-3">Admin Access Required</h2>
        <Link to="/admin/login" className="btn-sln-primary">Go to Admin Login</Link>
      </div>
    );
  }

  const handleLogout = () => {
    localStorage.removeItem('sln_admin_token');
    navigate('/admin/login');
  };

  return (
    <div className="sln-admin-shell">
      <aside className="sln-admin-sidebar">
        <div className="mb-4 px-2">
          <Link to="/" className="d-inline-block">
            <img src="/linoura-logo.png" alt="LINOURA" style={{ height: 18 }} />
          </Link>
          <div style={{ fontSize: 10, letterSpacing: '0.18em', opacity: 0.55 }} className="text-uppercase mt-1">
            Admin Console
          </div>
        </div>

        <nav className="d-flex flex-column gap-1 flex-grow-1">
          {NAV_ITEMS.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={16} strokeWidth={1.6} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="pt-3 border-top border-secondary mt-3">
          <Link to="/" className="admin-nav-link mb-1">
            View Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="admin-nav-link w-100 border-0 bg-transparent text-start"
          >
            <LogOut size={16} strokeWidth={1.6} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="flex-grow-1 p-3 p-md-4 p-xl-5 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
