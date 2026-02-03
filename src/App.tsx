import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { supabase } from './supabaseClient';
import Login from './components/Login';
import PrivateRoute from './components/PrivateRoute';
import InventoryManagement from './components/InventoryManagement';
import SalesManagement from './components/SalesManagement';
import Dashboard from './components/Dashboard';
import Home from './components/Home';
import type { Session } from '@supabase/supabase-js';

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500"></div>
          <p className="text-blue-600 text-lg mt-4">Loading application...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <PrivateRoute session={session}>
              <Dashboard session={session} />
            </PrivateRoute>
          }
        >
          <Route index element={<Home />} />
          <Route path="inventory" element={<InventoryManagement />} />
          <Route path="sales" element={<SalesManagement />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
