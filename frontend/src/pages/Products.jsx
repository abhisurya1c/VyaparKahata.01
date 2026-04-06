import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import {
    Plus,
    Search,
    Filter,
    MoreVertical,
    Edit3,
    Trash2,
    AlertCircle,
    TrendingDown,
    TrendingUp,
    Download
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Products() {
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');
    const [stockStatus, setStockStatus] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editProduct, setEditProduct] = useState(null);
    const { isAdmin } = useAuth();
    const queryClient = useQueryClient();

    const { data, isLoading } = useQuery({
        queryKey: ['products', search, category, stockStatus],
        queryFn: async () => {
            const { data } = await api.get('/products', {
                params: { search, category, stock_status: stockStatus }
            });
            return data;
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => api.delete(`/products/${id}`),
        onSuccess: () => {
            queryClient.invalidateQueries(['products']);
            toast.success('Product deleted');
        }
    });

    const saveMutation = useMutation({
        mutationFn: (product) => {
            if (editProduct?.id) return api.put(`/products/${editProduct.id}`, product);
            return api.post('/products', product);
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['products']);
            setIsModalOpen(false);
            setEditProduct(null);
            toast.success('Product saved');
        }
    });

    const handleExport = async () => {
        try {
            const response = await api.get('/reports/export', { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'inventory_report.csv');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            toast.error('Failed to export CSV');
        }
    };

    return (
        <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Inventory</h1>
                    <p className="text-slate-500 mt-1">Manage your products and stock levels</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={handleExport} className="btn btn-secondary gap-2">
                        <Download size={18} />
                        <span>Export CSV</span>
                    </button>
                    {isAdmin && (
                        <button
                            onClick={() => { setEditProduct(null); setIsModalOpen(true); }}
                            className="btn btn-primary gap-2"
                        >
                            <Plus size={18} />
                            <span>Add Product</span>
                        </button>
                    )}
                </div>
            </header>

            {/* Filters */}
            <div className="card p-4 flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Search className="text-slate-400 group-focus-within:text-primary-500 transition-colors" size={20} />
                    </div>
                    <input
                        type="text"
                        className="input pl-12"
                        placeholder="Search by name or SKU..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="flex gap-4">
                    <select
                        className="input pl-4 w-40"
                        value={stockStatus}
                        onChange={(e) => setStockStatus(e.target.value)}
                    >
                        <option value="">All Stock</option>
                        <option value="low">Low Stock</option>
                        <option value="out">Out of Stock</option>
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="card overflow-x-auto">
                <table className="w-full min-w-[800px]">
                    <thead>
                        <tr>
                            <th className="table-header">Product & SKU</th>
                            <th className="table-header">Category</th>
                            <th className="table-header text-center">Weight</th>
                            <th className="table-header text-right">Cost Price</th>
                            <th className="table-header text-right">Selling Price</th>
                            <th className="table-header text-center">In Stock</th>
                            <th className="table-header text-center">Status</th>
                            <th className="table-header"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            [...Array(5)].map((_, i) => (
                                <tr key={i} className="animate-pulse">
                                    <td className="table-cell"><div className="h-4 bg-slate-100 rounded w-48"></div></td>
                                    <td className="table-cell"><div className="h-4 bg-slate-100 rounded w-20"></div></td>
                                    <td className="table-cell"><div className="h-4 bg-slate-100 rounded w-12 mx-auto"></div></td>
                                    <td className="table-cell"><div className="h-4 bg-slate-100 rounded w-16 ml-auto"></div></td>
                                    <td className="table-cell"><div className="h-4 bg-slate-100 rounded w-16 ml-auto"></div></td>
                                    <td className="table-cell"><div className="h-4 bg-slate-100 rounded w-12 mx-auto"></div></td>
                                    <td className="table-cell"><div className="h-4 bg-slate-100 rounded w-20 mx-auto"></div></td>
                                    <td className="table-cell"></td>
                                </tr>
                            ))
                        ) : data?.items?.length === 0 ? (
                            <tr>
                                <td colSpan="8" className="p-12 text-center text-slate-400">No products found.</td>
                            </tr>
                        ) : (
                            data?.items?.map((p) => (
                                <tr key={p.id} className="hover:bg-slate-50 transition-colors group">
                                    <td className="table-cell">
                                        <div className="flex flex-col">
                                            <span className="font-semibold text-slate-900 uppercase tracking-tight">{p.name}</span>
                                            <span className="text-xs text-slate-400 font-mono">{p.sku}</span>
                                        </div>
                                    </td>
                                    <td className="table-cell">
                                        <span className="px-2 py-1 rounded-md bg-slate-100 text-xs font-medium uppercase text-slate-600 tracking-wide">{p.category || 'General'}</span>
                                    </td>
                                    <td className="table-cell text-center font-medium text-slate-500">
                                        {p.weight > 0 ? `${p.weight} ${p.weight_unit || 'kg'}` : '-'}
                                    </td>
                                    <td className="table-cell text-right font-mono">₹{p.cost_price.toLocaleString()}</td>
                                    <td className="table-cell text-right font-mono font-semibold">₹{p.selling_price.toLocaleString()}</td>
                                    <td className="table-cell text-center">
                                        <span className={cn(
                                            "font-bold",
                                            p.stock_quantity <= p.minimum_stock_level ? "text-orange-600" : "text-slate-900"
                                        )}>
                                            {p.stock_quantity}
                                        </span>
                                    </td>
                                    <td className="table-cell text-center">
                                        {p.stock_quantity <= 0 ? (
                                            <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-bold uppercase tracking-wider">Out of Stock</span>
                                        ) : p.stock_quantity <= p.minimum_stock_level ? (
                                            <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 text-xs font-bold uppercase tracking-wider">Low Stock</span>
                                        ) : (
                                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold uppercase tracking-wider">Healthy</span>
                                        )}
                                    </td>
                                    <td className="table-cell text-right">
                                        <div className="flex items-center justify-end gap-2 p-1">
                                            {isAdmin && (
                                                <>
                                                    <button
                                                        onClick={() => { setEditProduct(p); setIsModalOpen(true); }}
                                                        className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all"
                                                    >
                                                        <Edit3 size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => { if (confirm('Are you sure?')) deleteMutation.mutate(p.id) }}
                                                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Product Modal Placeholder */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl p-8 animate-in fade-in zoom-in duration-200">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-2xl font-bold text-slate-900">{editProduct ? 'Edit Product' : 'Add New Product'}</h2>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><Plus size={24} className="rotate-45" /></button>
                        </div>

                        <form className="space-y-4" onSubmit={(e) => {
                            e.preventDefault();
                            const formData = new FormData(e.target);
                            const product = {
                                name: formData.get('name'),
                                sku: formData.get('sku'),
                                category: formData.get('category'),
                                cost_price: parseFloat(formData.get('cost_price')),
                                selling_price: parseFloat(formData.get('selling_price')),
                                weight: parseFloat(formData.get('weight')),
                                weight_unit: formData.get('weight_unit'),
                                stock_quantity: parseInt(formData.get('stock_quantity')),
                                minimum_stock_level: parseInt(formData.get('minimum_stock_level')),
                            };
                            saveMutation.mutate(product);
                        }}>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Product Name</label>
                                    <input name="name" defaultValue={editProduct?.name} className="input" placeholder="Premium Cattle Feed" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">SKU</label>
                                    <input name="sku" defaultValue={editProduct?.sku} className="input" placeholder="CF-P-50" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Category</label>
                                    <input name="category" defaultValue={editProduct?.category} className="input" placeholder="Cattle Feed" />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-1">Weight</label>
                                        <input name="weight" type="number" step="0.01" defaultValue={editProduct?.weight} className="input" placeholder="50" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-1">Unit</label>
                                        <select name="weight_unit" defaultValue={editProduct?.weight_unit || 'kg'} className="input">
                                            <option value="kg">kg</option>
                                            <option value="gm">gm</option>
                                            <option value="quintal">quintal</option>
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Cost Price (₹)</label>
                                    <input name="cost_price" type="number" step="0.01" defaultValue={editProduct?.cost_price} className="input" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Selling Price (₹)</label>
                                    <input name="selling_price" type="number" step="0.01" defaultValue={editProduct?.selling_price} className="input" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Initial Stock</label>
                                    <input name="stock_quantity" type="number" defaultValue={editProduct?.stock_quantity || 0} className="input" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Alert Level</label>
                                    <input name="minimum_stock_level" type="number" defaultValue={editProduct?.minimum_stock_level || 5} className="input" required />
                                </div>
                            </div>
                            <div className="flex gap-3 pt-6">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary flex-1">Cancel</button>
                                <button type="submit" disabled={saveMutation.isLoading} className="btn btn-primary flex-1">
                                    {saveMutation.isLoading ? 'Saving...' : 'Save Product'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

function cn(...inputs) {
    return inputs.filter(Boolean).join(' ');
}
