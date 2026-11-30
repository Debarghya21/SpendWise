const { Router } = require('express');
const c = require('../controllers/supplierController');
const { asyncHandler: h } = require('../errors');
const { requireRole, ROLES } = require('../middleware/rbac');

const { DEPARTMENT_MANAGER, PROCUREMENT_MANAGER, FINANCE } = ROLES;

const router = Router();

router.get('/', requireRole(DEPARTMENT_MANAGER, PROCUREMENT_MANAGER, FINANCE), h(c.list));
router.post('/', requireRole(PROCUREMENT_MANAGER), h(c.create));
router.get('/categories', requireRole(DEPARTMENT_MANAGER, PROCUREMENT_MANAGER, FINANCE), h(c.categories));
router.get('/:id', requireRole(DEPARTMENT_MANAGER, PROCUREMENT_MANAGER, FINANCE), h(c.get));
router.put('/:id', requireRole(PROCUREMENT_MANAGER), h(c.update));
router.patch('/:id/status', requireRole(PROCUREMENT_MANAGER), h(c.changeStatus));
router.get('/:id/validate', requireRole(DEPARTMENT_MANAGER, PROCUREMENT_MANAGER, FINANCE), h(c.validate));
router.post('/:id/ratings', requireRole(PROCUREMENT_MANAGER, DEPARTMENT_MANAGER), h(c.rate));

module.exports = router;
