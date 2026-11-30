import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

const ROLES = [
  { value: 'DEPARTMENT_MANAGER', label: 'Department Manager' },
  { value: 'PROCUREMENT_MANAGER', label: 'Procurement Manager' },
  { value: 'FINANCE', label: 'Finance' },
  { value: 'SYSTEM', label: 'System Admin' },
];

export default function Login() {
  const { login } = useAuth();
  const [userId, setUserId] = useState('');
  const [role, setRole] = useState('DEPARTMENT_MANAGER');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!userId.trim()) { setError('Please enter a user name.'); return; }
    login(userId.trim(), role);
  }

  return (
    <div className="login-bg">
      <div className="login-card">
        <div className="login-header">
          <span className="login-logo">SpendWise</span>
          <p className="login-sub">Intelligent Procurement &amp; Spend Management</p>
        </div>
        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="msg msg-error">{error}</div>}
          <label>
            User Name
            <input
              type="text"
              value={userId}
              onChange={e => { setError(''); setUserId(e.target.value); }}
              placeholder="e.g. john.doe"
              autoFocus
            />
          </label>
          <label>
            Role
            <select value={role} onChange={e => setRole(e.target.value)}>
              {ROLES.map(r => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </label>
          <button type="submit" className="btn primary login-btn">Sign In</button>
        </form>
      </div>
    </div>
  );
}
