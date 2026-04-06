import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import {
    Plus,
    Search,
    ShoppingCart,
    Trash2,
    CreditCard,
    Package,
    X
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function Sales() {
    const [selectedProductId, setSelectedProductId] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [cart, setCart] = useState([]);
    const queryClient = useQueryClient();

    // Fetch all products for selection
    const { data: productsData } = useQuery({
        queryKey: ['products-for-sale'],
        queryFn: async () => {
            const { data } = await api.get('/products');
            return data.items;
        },
    });

    // Fetch recent sales for the list
    const { data: salesHistory, isLoading: isLoadingSales } = useQuery({
        queryKey: ['recent-sales'],
        queryFn: async () => {
            const { data } = await api.get('/sales');
            return data.sales || data; // handle different API response shapes
        },
    });

    const saleMutation = useMutation({
        mutationFn: (saleData) => api.post('/sales', saleData),
        onSuccess: () => {
            queryClient.invalidateQueries(['dashboard-stats']);
            queryClient.invalidateQueries(['products']);
            queryClient.invalidateQueries(['recent-sales']);
            setCart([]);
            toast.success('Sale recorded successfully!');
        },
        onError: (err) => {
            toast.error(err || 'Failed to record sale');
        }
    });

    const selectedProduct = productsData?.find(p => p.id === selectedProductId);

    const addToCart = (e) => {
        e.preventDefault();
        if (!selectedProduct) return;

        if (selectedProduct.stock_quantity < quantity) {
            toast.error(`Only ${selectedProduct.stock_quantity} available in stock!`);
            return;
        }

        const item = {
            product_id: selectedProduct.id,
            name: selectedProduct.name,
            price: selectedProduct.selling_price,
            quantity: parseInt(quantity),
            total: selectedProduct.selling_price * quantity
        };

        setCart([...cart, item]);
        setSelectedProductId('');
        setQuantity(1);
    };

    const removeFromCart = (index) => {
        setCart(cart.filter((_, i) => i !== index));
    };

    const cartTotal = cart.reduce((sum, item) => sum + item.total, 0);

    const handleCheckout = () => {
        cart.forEach(item => {
            saleMutation.mutate({
                product_id: item.product_id,
                quantity: item.quantity
            });
        });
    };

    return (
        <div className="space-y-8 pb-12">
            <header>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">New Sale</h1>
                <p className="text-slate-500 mt-1">Create a new customer order</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Selection Area */}
                <div className="card p-8">
                    <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                        <Plus className="text-primary-600" size={24} />
                        Add to Order
                    </h2>

                    <form onSubmit={addToCart} className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">Select Product</label>
                            <select
                                className="input pl-4"
                                value={selectedProductId}
                                onChange={(e) => setSelectedProductId(e.target.value)}
                                required
                            >
                                <option value="">Choose item...</option>
                                {productsData?.map(p => (
                                    <option key={p.id} value={p.id} disabled={p.stock_quantity <= 0}>
                                        {p.name} ({p.weight}{p.weight_unit || 'kg'}) - ₹{p.selling_price} | Stock: {p.stock_quantity}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Quantity</label>
                                <input
                                    type="number"
                                    min="1"
                                    className="input pl-4"
                                    value={quantity}
                                    onChange={(e) => setQuantity(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Current Stock</label>
                                <div className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-500 font-mono">
                                    {selectedProduct ? selectedProduct.stock_quantity : '---'}
                                </div>
                            </div>
                        </div>

                        {selectedProduct && (
                            <div className="p-4 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-bold text-blue-600 uppercase tracking-widest">Total Price</p>
                                    <p className="text-2xl font-bold text-blue-900">₹{(selectedProduct.selling_price * quantity).toLocaleString()}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-blue-500">Unit Price: ₹{selectedProduct.selling_price}</p>
                                </div>
                            </div>
                        )}

                        <button
                            type="submit"
                            className="w-full btn btn-primary py-4 text-lg font-bold shadow-xl shadow-primary-500/30"
                            disabled={!selectedProductId}
                        >
                            Add to Cart
                        </button>
                    </form>
                </div>

                {/* Cart Area */}
                <div className="flex flex-col gap-6">
                    <div className="card flex-1 flex flex-col p-8">
                        <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                            <ShoppingCart className="text-primary-600" size={24} />
                            Current Order
                        </h2>

                        <div className="flex-1 space-y-4 overflow-y-auto max-h-[400px] mb-6">
                            {cart.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-4 opacity-50">
                                    <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center">
                                        <Package size={32} />
                                    </div>
                                    <p className="font-medium italic">Your cart is empty</p>
                                </div>
                            ) : (
                                cart.map((item, index) => (
                                    <div key={index} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 group animate-in slide-in-from-right-4 duration-300">
                                        <div>
                                            <h4 className="font-bold text-slate-800 uppercase tracking-tight">{item.name}</h4>
                                            <p className="text-sm text-slate-500">{item.quantity} x ₹{item.price.toLocaleString()}</p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <span className="font-bold text-slate-900 font-mono">₹{item.total.toLocaleString()}</span>
                                            <button
                                                onClick={() => removeFromCart(index)}
                                                className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                            >
                                                <X size={18} />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {cart.length > 0 && (
                            <div className="pt-6 border-t border-slate-100 space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-500 font-medium">Grand Total</span>
                                    <span className="text-3xl font-bold text-slate-900 font-mono tracking-tighter">₹{cartTotal.toLocaleString()}</span>
                                </div>
                                <button
                                    onClick={handleCheckout}
                                    className="w-full btn btn-primary bg-slate-900 hover:bg-black py-4 text-lg font-bold gap-2 shadow-2xl"
                                    disabled={saleMutation.isLoading}
                                >
                                    <CreditCard size={20} />
                                    <span>{saleMutation.isLoading ? 'Processing...' : 'Complete Sale'}</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Recent Orders Listing */}
            <div className="card p-8 mt-8">
                <h2 className="text-xl font-bold text-slate-800 mb-6 font-mono tracking-wider">ORDERS RECORD</h2>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-100">
                                <th className="py-4 px-2 text-left text-xs font-bold text-slate-400 uppercase tracking-widest leading-none">ID / Time</th>
                                <th className="py-4 px-2 text-left text-xs font-bold text-slate-400 uppercase tracking-widest leading-none">Product</th>
                                <th className="py-4 px-2 text-center text-xs font-bold text-slate-400 uppercase tracking-widest leading-none">Qty</th>
                                <th className="py-4 px-2 text-right text-xs font-bold text-slate-400 uppercase tracking-widest leading-none">Total Value</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoadingSales ? (
                                [...Array(3)].map((_, i) => (
                                    <tr key={i} className="animate-pulse border-b border-slate-50">
                                        <td className="py-6 px-2"><div className="h-4 bg-slate-50 rounded w-24"></div></td>
                                        <td className="py-6 px-2"><div className="h-4 bg-slate-50 rounded w-48"></div></td>
                                        <td className="py-6 px-2 text-center"><div className="h-4 bg-slate-50 rounded w-8 mx-auto"></div></td>
                                        <td className="py-6 px-2 text-right"><div className="h-4 bg-slate-50 rounded w-20 ml-auto"></div></td>
                                    </tr>
                                ))
                            ) : salesHistory?.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="py-12 text-center text-slate-400 italic">No sales recorded yet.</td>
                                </tr>
                            ) : (
                                salesHistory?.map((sale) => (
                                    <tr key={sale.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors group">
                                        <td className="py-4 px-2">
                                            <div className="flex flex-col">
                                                <span className="text-xs font-mono text-slate-400 uppercase tracking-tighter">ORD-{sale.id.slice(0, 8)}</span>
                                                <span className="text-xs text-slate-400">{new Date(sale.timestamp).toLocaleString()}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-2">
                                            <span className="text-sm font-semibold text-slate-700 uppercase">{sale.product?.name || 'Unknown Product'}</span>
                                        </td>
                                        <td className="py-4 px-2 text-center">
                                            <span className="px-2 py-0.5 rounded bg-slate-100 text-xs font-bold text-slate-600 font-mono tracking-tighter">
                                                {sale.quantity}
                                            </span>
                                        </td>
                                        <td className="py-4 px-2 text-right">
                                            <span className="text-sm font-bold text-slate-900 font-mono">₹{sale.total_price.toLocaleString()}</span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
