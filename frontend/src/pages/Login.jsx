import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

const DEMO_USERS = [
  { userId: 'nishanth',    role: 'DEPARTMENT_MANAGER',  roleLabel: 'Department Manager' },
  { userId: 'debarghya',  role: 'DEPARTMENT_MANAGER',  roleLabel: 'Department Manager' },
  { userId: 'jeevith',    role: 'PROCUREMENT_MANAGER', roleLabel: 'Procurement Manager' },
  { userId: 'rahul.verma',role: 'PROCUREMENT_MANAGER', roleLabel: 'Procurement Manager' },
  { userId: 'himanshu',   role: 'FINANCE',             roleLabel: 'Finance' },
  { userId: 'ananya.iyer',role: 'FINANCE',             roleLabel: 'Finance' },
  { userId: 'admin',      role: 'SYSTEM',              roleLabel: 'System Admin' },
];

export default function Login() {
  const { login } = useAuth();
  const [selected, setSelected] = useState('');

  const user = DEMO_USERS.find(u => u.userId === selected) || null;

  function handleSubmit(e) {
    e.preventDefault();
    if (!user) return;
    login(user.userId, user.role);
  }

  return (
    <div className="login-bg">
      <div className="login-card">
        <div className="login-header">
          <span className="login-logo">SpendWise</span>
          <p className="login-sub">Intelligent Procurement &amp; Spend Management</p>
        </div>
        <form onSubmit={handleSubmit} className="login-form">
          <label>
            User
            <select value={selected} onChange={e => setSelected(e.target.value)} autoFocus>
              <option value="">— select a user —</option>
              {DEMO_USERS.map(u => (
                <option key={u.userId} value={u.userId}>{u.userId}</option>
              ))}
            </select>
          </label>
          <label>
            Role
            <input
              type="text"
              value={user ? user.roleLabel : ''}
              readOnly
              placeholder="auto-filled based on user"
              className="role-readonly"
            />
          </label>
          <button type="submit" className="btn primary login-btn" disabled={!user}>
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}
