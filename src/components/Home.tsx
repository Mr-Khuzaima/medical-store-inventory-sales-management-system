import React, { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { FiBox, FiShoppingCart, FiAlertTriangle } from 'react-icons/fi';
import { useOutletContext } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';

interface StatCardProps {
    icon: React.ReactElement;
    title: string;
    value: string | number;
    color: string;
}

type OutletContextType = { session: Session | null };

const StatCard: React.FC<StatCardProps> = ({ icon, title, value, color }) => (
    <div className={`p-6 rounded-lg shadow-lg flex items-center ${color}`}>
        <div className="mr-4">{icon}</div>
        <div>
            <p className="text-lg font-semibold text-white">{title}</p>
            <p className="text-2xl font-bold text-white">{value}</p>
        </div>
    </div>
);

const Home: React.FC = () => {
    // @ts-ignore
    const { session } = useOutletContext<OutletContextType>();
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalSales: 0,
        lowStockItems: 0,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchStats = async () => {
            setLoading(true);
            setError(null);
            try {
                const { data: products, error: productsError } = await supabase
                    .from('products')
                    .select('quantity');

                if (productsError) throw productsError;

                const { data: sales, error: salesError } = await supabase
                    .from('sales')
                    .select('total_price');

                if (salesError) throw salesError;

                const totalProducts = products.reduce((acc, p) => acc + p.quantity, 0);
                const totalSales = sales.reduce((acc, s) => acc + s.total_price, 0);
                const lowStockItems = products.filter(p => p.quantity < 10).length;

                setStats({
                    totalProducts,
                    totalSales,
                    lowStockItems,
                });
            } catch (error: any) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) {
        return <div className="text-center py-8">Loading dashboard...</div>;
    }

    if (error) {
        return <div className="text-center py-8 text-red-500">Error: {error}</div>;
    }

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard
                    icon={<FiBox size={40} className="text-white" />}
                    title="Total Products (in stock)"
                    value={stats.totalProducts}
                    color="bg-blue-500"
                />
                <StatCard
                    icon={<FiShoppingCart size={40} className="text-white" />}
                    title="Total Sales Value"
                    value={`$${stats.totalSales.toFixed(2)}`}
                    color="bg-green-500"
                />
                <StatCard
                    icon={<FiAlertTriangle size={40} className="text-white" />}
                    title="Low Stock Items (<10)"
                    value={stats.lowStockItems}
                    color="bg-yellow-500"
                />
            </div>
            {/* We can add more sections here, like recent sales or top-selling products */}
        </div>
    );
};

export default Home;
