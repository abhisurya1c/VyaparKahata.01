import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { format } from 'date-fns';
import {
    Package,
    Trash2,
    RefreshCcw,
    ShoppingCart,
    ChevronRight,
    UserPlus
} from 'lucide-react';

const TX_ICONS = {
    'PRODUCT_ADDED': { icon: UserPlus, color: 'text-blue-500', bg: 'bg-blue-50' },
    'STOCK_UPDATED': { icon: RefreshCcw, color: 'text-orange-500', bg: 'bg-orange-50' },
    'SALE_COMPLETED': { icon: ShoppingCart, color: 'text-emerald-500', bg: 'bg-emerald-50' },
    'PRODUCT_DELETED': { icon: Trash2, color: 'text-red-500', bg: 'bg-red-50' }
};

export default function History() {
    const { data, isLoading } = useQuery({
        queryKey: ['transaction-history'],
        queryFn: async () => {
            const { data } = await api.get('/history');
            return data;
        }
    });

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Audit Trail</h1>
                <p className="text-slate-500 mt-1">Full history of system actions and inventory changes</p>
            </header>

            <div className="card p-8">
                <div className="relative">
                    <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-slate-100 hidden sm:block" />

                    <div className="space-y-8 relative">
                        {isLoading ? (
                            [...Array(6)].map((_, i) => (
                                <div key={i} className="flex gap-4 animate-pulse">
                                    <div className="w-12 h-12 rounded-2xl bg-slate-50 shrink-0" />
                                    <div className="flex-1 space-y-2">
                                        <div className="h-4 bg-slate-50 rounded w-1/4" />
                                        <div className="h-3 bg-slate-50 rounded w-1/2" />
                                    </div>
                                </div>
                            ))
                        ) : data?.length === 0 ? (
                            <div className="flex flex-col items-center justify-center p-20 text-slate-400 gap-4">
                                <Package size={48} className="opacity-20" />
                                <p className="font-semibold">No recent transactions recorded</p>
                            </div>
                        ) : (
                            data?.map((tx) => {
                                const Config = TX_ICONS[tx.type] || { icon: Package, color: 'text-slate-400', bg: 'bg-slate-50' };
                                const Icon = Config.icon;
                                return (
                                    <div key={tx.id} className="flex flex-col sm:flex-row gap-4 group">
                                        <div className={cn(
                                            "w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center transition-all group-hover:scale-110 relative z-10",
                                            Config.bg
                                        )}>
                                            <Icon className={Config.color} size={24} />
                                        </div>

                                        <div className="flex-1">
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                                                <h4 className="font-bold text-slate-900 uppercase tracking-tight flex items-center gap-2">
                                                    {tx.type.replace('_', ' ')}
                                                    {tx.change !== 0 && (
                                                        <span className={cn(
                                                            "text-xs px-1.5 py-0.5 rounded font-bold uppercase",
                                                            tx.change > 0 ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                                                        )}>
                                                            {tx.change > 0 ? `+${tx.change}` : tx.change}
                                                        </span>
                                                    )}
                                                </h4>
                                                <span className="text-sm font-medium text-slate-400 flex items-center gap-1">
                                                    {format(new Date(tx.timestamp), 'MMM dd, yyyy • HH:mm a')}
                                                </span>
                                            </div>
                                            <p className="text-slate-600 font-medium">{tx.description}</p>
                                            <div className="mt-2 flex items-center gap-2">
                                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{tx.product_name}</span>
                                                <span className="text-xs text-slate-300">•</span>
                                                <span className="text-xs text-slate-400 font-mono italic">{tx.id.slice(0, 8)}...</span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function cn(...inputs) {
    return inputs.filter(Boolean).join(' ');
}
