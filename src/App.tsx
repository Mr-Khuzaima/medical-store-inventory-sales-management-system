import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { supabase } from './supabaseClient';
import Login from './components/Login';
import PrivateRoute from './components/PrivateRoute';
import InventoryManagement from './components/InventoryManagement'; // Import InventoryManagement
import SalesManagement from './components/SalesManagement'; // Import SalesManagement
import type { Session } from '@supabase/supabase-js';

// Placeholder Components
const Dashboard = ({ session }: { session: Session }) => (
  <main className="flex-grow container mx-auto p-4 mt-4 bg-blue-50 rounded-lg shadow-inner">
    <h2 className="text-xl font-semibold text-blue-800 mb-4">Welcome, {session.user.email}</h2>
    <p className="text-gray-700">
      You are now logged in and can manage your inventory and sales.
    </p>
  </main>
);

const Reports = () => (
  <main className="flex-grow container mx-auto p-4 mt-4 bg-blue-50 rounded-lg shadow-inner">
    <h2 className="text-xl font-semibold text-blue-800 mb-4">Sales Reports</h2>
    <p className="text-gray-700">View your sales reports here.</p>
  </main>
);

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
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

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
      <div className="min-h-screen bg-white flex flex-col">
        {session && (
          <header className="bg-blue-600 text-white p-4 shadow-md">
            <div className="container mx-auto flex justify-between items-center">
              <h1 className="text-2xl font-bold">Medical Store Management</h1>
              <nav>
                <ul className="flex space-x-4 items-center">
                  <li><Link to="/" className="hover:text-blue-200">Dashboard</Link></li>
                  <li><Link to="/inventory" className="hover:text-blue-200">Inventory</Link></li>
                  <li><Link to="/sales" className="hover:text-blue-200">Sales</Link></li>
                  <li><Link to="/reports" className="hover:text-blue-200">Reports</Link></li>
                  <li><button onClick={handleLogout} className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded">Logout</button></li>
                </ul>
              </nav>
            </div>
          </header>
        )}

        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <PrivateRoute session={session}>
                <Dashboard session={session} />
              </PrivateRoute>
            }
          />
          <Route
            path="/inventory"
            element={
              <PrivateRoute session={session}>
                <InventoryManagement session={session} />
              </PrivateRoute>
            }
          />
          <Route
            path="/sales"
            element={
              <PrivateRoute session={session}>
                <SalesManagement session={session} /> {/* Use SalesManagement */}
              </PrivateRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <PrivateRoute session={session}>
                <Reports />
              </PrivateRoute>
            }
          />
        </Routes>

        {session && (
          <footer className="bg-blue-800 text-white p-4 text-center">
            <div className="container mx-auto">
              &copy; 2026 Medical Store Management. All rights reserved.
            </div>
          </footer>
        )}
      </div>
    </Router>
  );
}

export default App;