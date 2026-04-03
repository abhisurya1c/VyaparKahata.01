import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import {
    Package,
    TrendingUp,
    AlertTriangle,
    Banknote,
    RefreshCcw,
    Plus
} from 'lucide-react';
import { Link } from 'react-router-dom';

const StatCard = ({ title, value, icon: Icon, color, subValue, isLoading }) => (
    <div className="card p-6 flex flex-col group hover:border-primary-500/50 transition-all">
        <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-xl ${color} bg-opacity-10 group-hover:scale-110 transition-transform`}>
                <Icon className={color.replace('bg-', 'text-')} size={24} />
            </div>
            {isLoading && <RefreshCcw size={16} className="animate-spin text-slate-300" />}
        </div>
        <span className="text-sm font-medium text-slate-500 uppercase tracking-wider">{title}</span>
        <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900">{isLoading ? '---' : value}</span>
            {subValue && <span className="text-sm font-medium text-slate-400">{subValue}</span>}
        </div>
    </div>
);

export default function Dashboard() {
    const { data: stats, isLoading, refetch } = useQuery({
        queryKey: ['dashboard-stats'],
        queryFn: async () => {
            const { data } = await api.get('/dashboard');
            return data;
        },
    });

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Overview</h1>
                    <p className="text-slate-500 mt-1">Real-time inventory and sales summary</p>
                </div>
                <div className="flex gap-3">
                    <Link to="/sales" className="btn btn-primary gap-2">
                        <Plus size={18} />
                        <span>Record Sale</span>
                    </Link>
                </div>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Products"
                    value={stats?.total_products}
                    icon={Package}
                    color="bg-primary-500"
                    isLoading={isLoading}
                />
                <StatCard
                    title="Total Stock"
                    value={stats?.total_stock}
                    icon={RefreshCcw}
                    color="bg-blue-500"
                    isLoading={isLoading}
                />
                <StatCard
                    title="Today's Sales"
                    value={`₹${stats?.today_sales_amount?.toLocaleString()}`}
                    subValue={`${stats?.today_sales_count} orders`}
                    icon={TrendingUp}
                    color="bg-emerald-500"
                    isLoading={isLoading}
                />
                <StatCard
                    title="Low Stock"
                    value={stats?.low_stock_items}
                    icon={AlertTriangle}
                    color="bg-orange-500"
                    isLoading={isLoading}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 card p-8">
                    <h2 className="text-xl font-bold text-slate-800 mb-6">Recent Activity</h2>
                    <div className="space-y-6">
                        {/* Logic for recent activity could be added here later */}
                        <p className="text-slate-500 text-center py-10 italic">Activity chart coming soon in the next version update.</p>
                    </div>
                </div>

                <div className="card p-8 flex flex-col">
                    <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center justify-between">
                        Quick Stocks
                        <Link to="/products?stock_status=low" className="text-xs text-primary-600 hover:underline">View All</Link>
                    </h2>
                    <div className="flex-1 overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-slate-100">
                                    <th className="py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-widest px-2">Product & SKU</th>
                                    <th className="py-3 text-center text-xs font-bold text-slate-400 uppercase tracking-widest px-2">In Stock</th>
                                    <th className="py-3 text-center text-xs font-bold text-slate-400 uppercase tracking-widest px-2">Sold</th>
                                </tr>
                            </thead>
                            <tbody>
                                {isLoading ? (
                                    [...Array(5)].map((_, i) => (
                                        <tr key={i} className="animate-pulse">
                                            <td className="py-4 px-2"><div className="h-4 bg-slate-50 rounded w-full"></div></td>
                                            <td className="py-4 px-2"><div className="h-4 bg-slate-50 rounded w-8 mx-auto"></div></td>
                                            <td className="py-4 px-2"><div className="h-4 bg-slate-50 rounded w-8 mx-auto"></div></td>
                                        </tr>
                                    ))
                                ) : stats?.quick_stocks?.length > 0 ? (
                                    stats.quick_stocks.map((item, idx) => (
                                        <tr key={idx} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                                            <td className="py-4 px-2">
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-semibold text-slate-700">{item.name}</span>
                                                    <span className="text-[10px] font-mono text-slate-400 uppercase">{item.sku}</span>
                                                </div>
                                            </td>
                                            <td className="py-4 px-2 text-center">
                                                <span className={`text-sm font-bold ${item.stock_quantity < 20 ? 'text-orange-500' : 'text-slate-700'}`}>
                                                    {item.stock_quantity}
                                                </span>
                                            </td>
                                            <td className="py-4 px-2 text-center text-sm font-bold text-primary-600">
                                                {item.total_sold}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="3" className="py-10 text-center text-slate-400 italic">No products available.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
