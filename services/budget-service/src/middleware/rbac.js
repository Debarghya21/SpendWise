const ROLES = Object.freeze({
  DEPARTMENT_MANAGER: 'DEPARTMENT_MANAGER',
  PROCUREMENT_MANAGER: 'PROCUREMENT_MANAGER',
  FINANCE: 'FINANCE',
  SYSTEM: 'SYSTEM',
});

function requireRole(...allowed) {
  return (req, res, next) => {
    const role = (req.headers['x-user-role'] || '').trim().toUpperCase();
    if (!role) {
      return res.status(403).json({ error: 'FORBIDDEN', message: 'Missing X-User-Role header' });
    }
    if (!allowed.includes(role)) {
      return res.status(403).json({
        error: 'FORBIDDEN',
        message: `Role '${role}' is not permitted to perform this action`,
      });
    }
    next();
  };
}

module.exports = { requireRole, ROLES };
