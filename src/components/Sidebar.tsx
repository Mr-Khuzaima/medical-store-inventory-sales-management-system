import React from 'react';
import { NavLink } from 'react-router-dom';
import { FiHome, FiPackage, FiShoppingCart, FiLogOut, FiSettings, FiActivity } from 'react-icons/fi';
import { FaPills } from 'react-icons/fa';

interface SidebarProps {
    onLogout: () => void;
    username?: string;
}

const Sidebar: React.FC<SidebarProps> = ({ onLogout, username = 'Admin' }) => {
    return (
        <div className="w-72 bg-gradient-to-b from-gray-900 to-gray-800 text-white h-screen flex flex-col shadow-2xl">
            {/* Logo Header */}
            <div className="p-6 border-b border-gray-700">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-gradient-to-br from-primary to-blue-600 rounded-xl shadow-lg">
                        <FaPills className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold">Pharma<span className="text-primary">Pro</span></h2>
                        <p className="text-gray-400 text-xs mt-1">Pharmacy Management</p>
                    </div>
                </div>
            </div>

            {/* User Profile */}
            <div className="p-6 border-b border-gray-700">
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                            <span className="font-bold text-lg">{username.charAt(0).toUpperCase()}</span>
                        </div>
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-900"></div>
                    </div>
                    <div>
                        <h3 className="font-semibold text-white">{username}</h3>
                        <p className="text-gray-400 text-sm">Pharmacist</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-6">
                <div className="space-y-2">
                    <NavLink
                        to="/"
                        end
                        className={({ isActive }) =>
                            `flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group ${
                                isActive 
                                ? 'bg-gradient-to-r from-primary/20 to-blue-600/20 border-l-4 border-primary' 
                                : 'hover:bg-gray-700/50'
                            }`
                        }
                    >
                        <div className={`p-2 rounded-lg ${location.pathname === '/' ? 'bg-primary' : 'bg-gray-700 group-hover:bg-gray-600'}`}>
                            <FiHome className="w-5 h-5" />
                        </div>
                        <span className="font-medium">Dashboard</span>
                    </NavLink>

                    <NavLink
                        to="/inventory"
                        className={({ isActive }) =>
                            `flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group ${
                                isActive 
                                ? 'bg-gradient-to-r from-primary/20 to-blue-600/20 border-l-4 border-primary' 
                                : 'hover:bg-gray-700/50'
                            }`
                        }
                    >
                        <div className={`p-2 rounded-lg ${location.pathname === '/inventory' ? 'bg-primary' : 'bg-gray-700 group-hover:bg-gray-600'}`}>
                            <FiPackage className="w-5 h-5" />
                        </div>
                        <span className="font-medium">Inventory</span>
                    </NavLink>

                    <NavLink
                        to="/sales"
                        className={({ isActive }) =>
                            `flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group ${
                                isActive 
                                ? 'bg-gradient-to-r from-primary/20 to-blue-600/20 border-l-4 border-primary' 
                                : 'hover:bg-gray-700/50'
                            }`
                        }
                    >
                        <div className={`p-2 rounded-lg ${location.pathname === '/sales' ? 'bg-primary' : 'bg-gray-700 group-hover:bg-gray-600'}`}>
                            <FiShoppingCart className="w-5 h-5" />
                        </div>
                        <span className="font-medium">Sales</span>
                    </NavLink>

                    <NavLink
                        to="/reports"
                        className={({ isActive }) =>
                            `flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group ${
                                isActive 
                                ? 'bg-gradient-to-r from-primary/20 to-blue-600/20 border-l-4 border-primary' 
                                : 'hover:bg-gray-700/50'
                            }`
                        }
                    >
                        <div className={`p-2 rounded-lg ${location.pathname === '/reports' ? 'bg-primary' : 'bg-gray-700 group-hover:bg-gray-600'}`}>
                            <FiActivity className="w-5 h-5" />
                        </div>
                        <span className="font-medium">Reports</span>
                    </NavLink>

                    <NavLink
                        to="/settings"
                        className={({ isActive }) =>
                            `flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group ${
                                isActive 
                                ? 'bg-gradient-to-r from-primary/20 to-blue-600/20 border-l-4 border-primary' 
                                : 'hover:bg-gray-700/50'
                            }`
                        }
                    >
                        <div className={`p-2 rounded-lg ${location.pathname === '/settings' ? 'bg-primary' : 'bg-gray-700 group-hover:bg-gray-600'}`}>
                            <FiSettings className="w-5 h-5" />
                        </div>
                        <span className="font-medium">Settings</span>
                    </NavLink>
                </div>
            </nav>

            {/* Logout Button */}
            <div className="p-6 border-t border-gray-700">
                <button
                    onClick={onLogout}
                    className="w-full flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-red-500/10 to-red-600/10 hover:from-red-500/20 hover:to-red-600/20 text-red-400 hover:text-red-300 transition-all duration-200 group"
                >
                    <div className="p-2 rounded-lg bg-red-500/20 group-hover:bg-red-500/30">
                        <FiLogOut className="w-5 h-5" />
                    </div>
                    <span className="font-medium">Logout</span>
                </button>
            </div>

            {/* Version */}
            <div className="px-6 pb-6">
                <p className="text-gray-500 text-xs text-center">PharmaPro v1.0.0</p>
            </div>
        </div>
    );
};

export default Sidebar;