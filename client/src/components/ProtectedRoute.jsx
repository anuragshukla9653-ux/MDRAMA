import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from './Loader';

/**
 * ProtectedRoute — guards by auth + optional role list.
 *
 * Usage:
 *   <Route element={<ProtectedRoute />}>                              // any logged-in user
 *   <Route element={<ProtectedRoute allowedRoles={['patient']} />}>   // patient only
 *   <Route element={<ProtectedRoute allowedRoles={['caregiver','admin']} />}>
 */
const ProtectedRoute = ({ allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader fullScreen message="Authenticating session..." />;
  }

  // Not logged in → login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Logged in but wrong role → access denied page
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
