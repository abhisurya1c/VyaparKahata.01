import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    BarChart3,
    History,
    LogOut,
    Menu,
    X,
    User,
    PackageSearch
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
    return twMerge(clsx(inputs));
}

const SidebarLink = ({ to, icon: Icon, children, onClick }) => (
    <NavLink
        to={to}
        onClick={onClick}
        className={({ isActive }) =>
            cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 hover:bg-slate-100 transition-all",
                isActive && "bg-primary-50 text-primary-700 font-semibold"
            )
        }
    >
        <Icon size={20} />
        <span>{children}</span>
    </NavLink>
);

const UserProfile = ({ user }) => (
    <div className="flex items-center gap-3 px-4 py-4 mb-4 border-b border-slate-100">
        <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700">
            <User size={20} />
        </div>
        <div className="flex flex-col">
            <span className="text-sm font-semibold text-slate-800">{user?.username}</span>
            <span className="text-xs text-slate-500 uppercase tracking-wider">{user?.role}</span>
        </div>
    </div>
);

export default function Layout({ children }) {
    const { user, logout } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen flex bg-slate-50">
            {/* Mobile Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={cn(
                "fixed inset-y-0 left-0 w-64 bg-white border-r border-slate-200 z-50 transition-transform duration-300 lg:static lg:translate-x-0",
                !isOpen && "-translate-x-full"
            )}>
                <div className="flex flex-col h-full">
                    <div className="p-6 flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center text-white">
                            <PackageSearch size={20} />
                        </div>
                        <h1 className="text-xl font-bold tracking-tight text-slate-900">VyaparKhata</h1>
                    </div>

                    <UserProfile user={user} />

                    <nav className="flex-1 px-4 space-y-1">
                        <SidebarLink to="/" icon={LayoutDashboard} onClick={() => setIsOpen(false)}>Dashboard</SidebarLink>
                        <SidebarLink to="/products" icon={Package} onClick={() => setIsOpen(false)}>Inventory</SidebarLink>
                        <SidebarLink to="/sales" icon={ShoppingCart} onClick={() => setIsOpen(false)}>New Sale</SidebarLink>
                        <SidebarLink to="/reports" icon={BarChart3} onClick={() => setIsOpen(false)}>Reports</SidebarLink>
                        <SidebarLink to="/history" icon={History} onClick={() => setIsOpen(false)}>History</SidebarLink>
                    </nav>

                    <div className="p-4 border-t border-slate-100">
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-3 w-full px-4 py-3 text-slate-600 hover:bg-red-50 hover:text-red-700 rounded-lg transition-all"
                        >
                            <LogOut size={20} />
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Top Header Mobile Only */}
                <header className="lg:hidden bg-white border-b border-slate-200 p-4 sticky top-0 z-30">
                    <button
                        onClick={() => setIsOpen(true)}
                        className="p-2 -ml-2 text-slate-600"
                    >
                        <Menu size={24} />
                    </button>
                </header>

                <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
