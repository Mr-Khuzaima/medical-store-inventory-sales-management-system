import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import Sidebar from './Sidebar';
import type { Session } from '@supabase/supabase-js';

interface DashboardProps {
    session: Session | null;
}

const Dashboard: React.FC<DashboardProps> = ({ session }) => {
    const navigate = useNavigate();

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/login');
    };

    return (
        <div className="flex">
            <Sidebar onLogout={handleLogout} />
            <main className="flex-1 p-8 bg-gray-100">
                <Outlet context={{ session }} />
            </main>
        </div>
    );
};

export default Dashboard;
