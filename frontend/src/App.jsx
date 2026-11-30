import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Suppliers from './pages/Suppliers.jsx';
import PurchaseOrders from './pages/PurchaseOrders.jsx';
import Approvals from './pages/Approvals.jsx';
import Budgets from './pages/Budgets.jsx';
import Analytics from './pages/Analytics.jsx';
import Monitoring from './pages/Monitoring.jsx';

const ALL_NAV = [
  ['/', 'Dashboard'],
  ['/purchase-orders', 'Purchase Orders'],
  ['/approvals', 'Approvals'],
  ['/suppliers', 'Suppliers'],
  ['/budgets', 'Budgets'],
  ['/analytics', 'Spend Analytics'],
  ['/monitoring', 'System Monitoring'],
];

const ROLE_NAV = {
  DEPARTMENT_MANAGER: ['/', '/purchase-orders', '/suppliers'],
  PROCUREMENT_MANAGER: ['/', '/purchase-orders', '/approvals', '/suppliers'],
  FINANCE: ['/', '/budgets', '/analytics'],
  SYSTEM: ['/', '/purchase-orders', '/approvals', '/suppliers', '/budgets', '/analytics', '/monitoring'],
};

const ROLE_LABEL = {
  DEPARTMENT_MANAGER: 'Dept. Manager',
  PROCUREMENT_MANAGER: 'Procurement',
  FINANCE: 'Finance',
  SYSTEM: 'System Admin',
};

const PAGE = {
  '/': Dashboard,
  '/purchase-orders': PurchaseOrders,
  '/approvals': Approvals,
  '/suppliers': Suppliers,
  '/budgets': Budgets,
  '/analytics': Analytics,
  '/monitoring': Monitoring,
};

function Shell() {
  const { user, logout } = useAuth();

  if (!user) return <Login />;

  const allowedPaths = new Set(ROLE_NAV[user.role] || ['/']);
  const nav = ALL_NAV.filter(([to]) => allowedPaths.has(to));
  const defaultPath = nav[0]?.[0] || '/';

  return (
    <div className="shell">
      <header className="shellbar">
        <span className="logo">SpendWise</span>
        <span className="subtitle">Intelligent Procurement &amp; Spend Management</span>
        <div className="shellbar-user">
          <span className="shellbar-username">{user.userId}</span>
          <span className="shellbar-role">{ROLE_LABEL[user.role] || user.role}</span>
          <button className="btn-logout" onClick={logout}>Logout</button>
        </div>
      </header>
      <div className="layout">
        <nav className="sidenav">
          {nav.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>
              {label}
            </NavLink>
          ))}
        </nav>
        <main className="content">
          <Routes>
            {nav.map(([to]) => {
              const Component = PAGE[to];
              return Component ? <Route key={to} path={to} element={<Component />} /> : null;
            })}
            <Route path="*" element={<Navigate to={defaultPath} replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}
