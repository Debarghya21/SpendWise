const { Router } = require('express');
const c = require('../controllers/budgetController');
const { asyncHandler: h } = require('../errors');
const { requireRole, ROLES } = require('../middleware/rbac');

const { FINANCE, PROCUREMENT_MANAGER, SYSTEM } = ROLES;

const budgets = Router();
budgets.get('/', requireRole(FINANCE, PROCUREMENT_MANAGER), h(c.list));
budgets.post('/', requireRole(FINANCE, SYSTEM), h(c.create));
budgets.get('/alerts', requireRole(FINANCE, PROCUREMENT_MANAGER), h(c.alerts));
budgets.get('/:id', requireRole(FINANCE, PROCUREMENT_MANAGER), h(c.get));
budgets.put('/:id', requireRole(FINANCE, SYSTEM), h(c.update));
budgets.get('/:id/availability', requireRole(FINANCE, PROCUREMENT_MANAGER), h(c.availability));
budgets.post('/:id/reservations', requireRole(FINANCE, SYSTEM), h(c.reserve));

const reservations = Router();
reservations.get('/', requireRole(FINANCE, PROCUREMENT_MANAGER), h(c.listReservations));
reservations.post('/:id/release', requireRole(FINANCE, SYSTEM), h(c.release));

module.exports = { budgets, reservations };
