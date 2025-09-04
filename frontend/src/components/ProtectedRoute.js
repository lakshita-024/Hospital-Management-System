import React from 'react';
import { Navigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  try {
    const decoded = jwtDecode(token);
    if (!allowedRoles.includes(decoded.role)) {
      // Role not authorized
      return <Navigate to="/unauthorized" replace />;
    }
  } catch (err) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
