import React from 'react';
import { Navigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import type { Session } from '@supabase/supabase-js';

interface PrivateRouteProps {
  children: React.ReactNode;
  session: Session | null;
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ children, session }) => {
  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default PrivateRoute;
