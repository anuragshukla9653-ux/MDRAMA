import { errorResponse } from '../utils/response.js';

/**
 * Middleware: restrict access to caregiver and admin roles only.
 * Must be used AFTER the protect middleware (req.user must be set).
 */
export const caregiverOrAdmin = (req, res, next) => {
  if (req.user && (req.user.role === 'caregiver' || req.user.role === 'admin')) {
    return next();
  }
  return errorResponse(res, 403, 'Access denied: Caregiver or Admin role required');
};

/**
 * Middleware: restrict access to admin role only.
 */
export const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return errorResponse(res, 403, 'Access denied: Admin role required');
};
