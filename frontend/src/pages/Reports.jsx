import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend
} from 'recharts';
import {
    TrendingUp,
    Package,
    Calendar,
    Filter,
    Download,
    AlertCircle
} from 'lucide-react';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';

const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Reports() {
    const [dateRange, setDateRange] = useState('7d');
    const [customStart, setCustomStart] = useState('');
    const [customEnd, setCustomEnd] = useState('');

    const getParams = () => {
        let start, end;
        const now = new Date();
        if (dateRange === 'today') {
            start = format(now, 'yyyy-MM-dd');
            end = format(now, 'yyyy-MM-dd');
        } else if (dateRange === '7d') {
            start = format(subDays(now, 7), 'yyyy-MM-dd');
            end = format(now, 'yyyy-MM-dd');
        } else if (dateRange === 'month') {
            start = format(startOfMonth(now), 'yyyy-MM-dd');
            end = format(now, 'yyyy-MM-dd');
        } else {
            start = customStart;
            end = customEnd;
        }
        return { start, end };
    };

    const { data, isLoading, isError } = useQuery({
        queryKey: ['sales-report', dateRange, customStart, customEnd],
        queryFn: async () => {
            const { data } = await api.get('/reports/sales', { params: getParams() });
            return data;
        },
        enabled: dateRange !== 'custom' || (!!customStart && !!customEnd)
    });

    const handleExportCSV = async () => {
        try {
            const response = await api.get('/reports/export', { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `sales_report_${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error('Export error:', err);
        }
    };

    const chartData = data?.product_sold ? Object.entries(data.product_sold).map(([name, quantity]) => ({
        name,
        quantity,
        revenue: data.product_revenue[name] || 0
    })) : [];

    return (
        <div className="space-y-8">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Analytics & Reports</h1>
                    <p className="text-slate-500 mt-1">Deep dive into your business performance</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
                        {['today', '7d', 'month', 'custom'].map((range) => (
                            <button
                                key={range}
                                onClick={() => setDateRange(range)}
                                className={cn(
                                    "px-4 py-2 text-sm font-semibold rounded-lg transition-all capitalize",
                                    dateRange === range ? "bg-primary-600 text-white shadow-lg shadow-primary-500/20" : "text-slate-500 hover:text-slate-900"
                                )}
                            >
                                {range === '7d' ? 'Last 7 Days' : range}
                            </button>
                        ))}
                    </div>

                    {dateRange === 'custom' && (
                        <div className="flex items-center gap-2 animate-in slide-in-from-right-2 duration-300">
                            <input
                                type="date"
                                className="input pl-4 py-2 text-sm"
                                value={customStart}
                                onChange={(e) => setCustomStart(e.target.value)}
                            />
                            <span className="text-slate-400">to</span>
                            <input
                                type="date"
                                className="input pl-4 py-2 text-sm"
                                value={customEnd}
                                onChange={(e) => setCustomEnd(e.target.value)}
                            />
                        </div>
                    )}
                    <button
                        onClick={handleExportCSV}
                        className="btn btn-secondary gap-2"
                    >
                        <Download size={18} />
                        <span>Export CSV</span>
                    </button>
                </div>
            </header>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="card p-6 bg-slate-900 text-white">
                    <p className="text-slate-400 font-medium uppercase tracking-widest text-xs mb-1">Total Sales Amount</p>
                    <p className="text-4xl font-bold font-mono tracking-tighter text-blue-400">
                        ₹{isLoading ? '...' : data?.total_amount?.toLocaleString() || 0}
                    </p>
                    <div className="mt-4 flex items-center gap-2 text-emerald-400 text-sm font-medium">
                        <TrendingUp size={16} />
                        <span>Revenue for selected period</span>
                    </div>
                </div>

                <div className="card p-6 border-l-4 border-l-emerald-500">
                    <p className="text-slate-500 font-medium uppercase tracking-widest text-xs mb-1">Total Items Sold</p>
                    <p className="text-4xl font-bold text-slate-900">
                        {isLoading ? '...' : data?.total_items || 0}
                    </p>
                    <div className="mt-4 flex items-center gap-2 text-slate-400 text-sm font-medium">
                        <Package size={16} />
                        <span>Product units shipped</span>
                    </div>
                </div>

                <div className="card p-6 border-l-4 border-l-blue-500">
                    <p className="text-slate-500 font-medium uppercase tracking-widest text-xs mb-1">Avg. Sale Value</p>
                    <p className="text-4xl font-bold text-slate-900">
                        ₹{isLoading ? '...' : (data?.total_amount / (data?.sales?.length || 1)).toLocaleString(undefined, { maximumFractionDigits: 0 }) || 0}
                    </p>
                    <div className="mt-4 flex items-center gap-2 text-slate-400 text-sm font-medium">
                        <Calendar size={16} />
                        <span>Per order average</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Sales by Product Chart */}
                <div className="card p-8 flex flex-col h-[450px]">
                    <h3 className="text-xl font-bold text-slate-800 mb-6 px-1 flex items-center gap-2">
                        <TrendingUp className="text-emerald-500" size={24} />
                        Sales by Product
                    </h3>
                    <div className="flex-1 w-full mt-4">
                        {isLoading ? (
                            <div className="w-full h-full bg-slate-50 rounded-xl animate-pulse" />
                        ) : chartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis
                                        dataKey="name"
                                        angle={-45}
                                        textAnchor="end"
                                        interval={0}
                                        height={80}
                                        tick={{ fill: '#64748b', fontSize: 11 }}
                                    />
                                    <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                        cursor={{ fill: '#f8fafc' }}
                                    />
                                    <Bar dataKey="revenue" name="Revenue (₹)" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <EmptyChartState />
                        )}
                    </div>
                </div>

                {/* Product Mix (Units Sold) */}
                <div className="card p-8 flex flex-col h-[450px]">
                    <h3 className="text-xl font-bold text-slate-800 mb-6 px-1 flex items-center gap-2">
                        <Package className="text-blue-500" size={24} />
                        Units Mix
                    </h3>
                    <div className="flex-1 w-full mt-4">
                        {isLoading ? (
                            <div className="w-full h-full bg-slate-50 rounded-xl animate-pulse" />
                        ) : chartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={chartData}
                                        cx="50%"
                                        cy="45%"
                                        innerRadius={80}
                                        outerRadius={120}
                                        paddingAngle={5}
                                        dataKey="quantity"
                                        nameKey="name"
                                    >
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} cornerRadius={4} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Legend verticalAlign="bottom" height={36} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <EmptyChartState />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

const EmptyChartState = () => (
    <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 gap-4 opacity-70">
        <div className="w-16 h-16 rounded-full border-2 border-dashed border-slate-200 flex items-center justify-center">
            <Filter size={32} />
        </div>
        <p className="font-semibold italic">No data to display for this period</p>
    </div>
);

function cn(...inputs) {
    return inputs.filter(Boolean).join(' ');
}
