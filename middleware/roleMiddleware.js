// ============================================================
// roleMiddleware.js - Role-based authorization middleware.
// Checks if the authenticated user has one of the required roles.
// Usage: router.delete('/', authMiddleware, roleMiddleware('admin'), handler)
// ============================================================

function roleMiddleware(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Forbidden: insufficient permissions',
      });
    }

    next();
  };
}

module.exports = roleMiddleware;
