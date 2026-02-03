import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { FiShoppingCart, FiTrendingUp, FiDollarSign, FiCalendar, FiUser } from 'react-icons/fi';
import { useOutletContext } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';

type OutletContextType = { session: Session | null };

interface Product {
  id: string;
  name: string;
  price: number;
  quantity: number;
  unit: string | null;
}

interface Sale {
  id: string;
  created_at: string;
  product_id: string;
  quantity_sold: number;
  total_price: number;
  customer_name: string | null;
  products: { name: string } | null;
  transaction_id: string | null;
  sale_date: string;
  payment_method: string | null;
  pharmacist_name: string | null;
}

const SalesManagement: React.FC = () => {
  const { session } = useOutletContext<OutletContextType>();
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantityToSell, setQuantityToSell] = useState<number>(1);
  const [customerName, setCustomerName] = useState<string>('');
  const [transactionId, setTransactionId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<string>('');
  const [pharmacistName, setPharmacistName] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [selling, setSelling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastSale, setLastSale] = useState<Sale | null>(null);

  useEffect(() => {
    fetchProducts();
    fetchSales();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('id, name, price, quantity, unit')
        .gt('quantity', 0)
        .order('name', { ascending: true });

      if (error) throw error;
      setProducts(data || []);
      if (data && data.length > 0) {
        setSelectedProduct(data[0]);
      }
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchSales = async () => {
    try {
      const { data, error } = await supabase
        .from('sales')
        .select('*, products(name), transaction_id, sale_date, payment_method, pharmacist_name')
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      setSales(data || []);
    } catch (error: any) {
      console.error("Error fetching sales:", error);
    }
  };

  const handleSellProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || quantityToSell <= 0 || quantityToSell > selectedProduct.quantity) {
      setError('Invalid quantity or product selection.');
      return;
    }

    setSelling(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const totalPrice = selectedProduct.price * quantityToSell;
      const saleData = {
        product_id: selectedProduct.id,
        quantity_sold: quantityToSell,
        total_price: totalPrice,
        customer_name: customerName || null,
        transaction_id: transactionId || null,
        payment_method: paymentMethod || null,
        pharmacist_name: pharmacistName || null,
        sale_date: new Date().toISOString(),
      };

      const { data: saleResult, error: saleError } = await supabase
        .from('sales')
        .insert([saleData])
        .select('*, products(name)')
        .single();

      if (saleError) throw saleError;

      const newQuantity = selectedProduct.quantity - quantityToSell;
      const { error: updateError } = await supabase
        .from('products')
        .update({ quantity: newQuantity })
        .eq('id', selectedProduct.id);

      if (updateError) throw updateError;

      setLastSale(saleResult);
      setSuccessMessage(`Successfully recorded sale of ${quantityToSell} ${selectedProduct.unit || 'units'}!`);
      setShowReceipt(true);
      
      // Refresh data
      fetchProducts();
      fetchSales();
      
      // Reset form
      setQuantityToSell(1);
      setCustomerName('');
      setTransactionId('');
      setPaymentMethod('');
      setPharmacistName('');
      
      // Auto-hide success message
      setTimeout(() => {
        setSuccessMessage(null);
        setShowReceipt(false);
      }, 5000);
      
    } catch (error: any) {
      setError(error.message);
    } finally {
      setSelling(false);
    }
  };

  const calculateStats = () => {
    const today = new Date().toISOString().split('T')[0];
    const todaySales = sales.filter(s => s.sale_date.startsWith(today));
    
    return {
      totalRevenue: sales.reduce((sum, s) => sum + s.total_price, 0),
      todayRevenue: todaySales.reduce((sum, s) => sum + s.total_price, 0),
      totalSales: sales.length,
      todaySales: todaySales.length,
    };
  };

  const stats = calculateStats();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Sales Management</h1>
              <p className="text-gray-600 mt-2">Record sales and track transactions</p>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <FiCalendar className="w-4 h-4" />
              <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Today's Revenue</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">${stats.todayRevenue.toFixed(2)}</p>
                </div>
                <div className="p-3 bg-green-50 rounded-xl">
                  <FiTrendingUp className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Today's Sales</p>
                  <p className="text-3xl font-bold text-blue-600 mt-2">{stats.todaySales}</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-xl">
                  <FiShoppingCart className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                  <p className="text-3xl font-bold text-purple-600 mt-2">${stats.totalRevenue.toFixed(2)}</p>
                </div>
                <div className="p-3 bg-purple-50 rounded-xl">
                  <FiDollarSign className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Sales</p>
                  <p className="text-3xl font-bold text-orange-600 mt-2">{stats.totalSales}</p>
                </div>
                <div className="p-3 bg-orange-50 rounded-xl">
                  <FiUser className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Sales Form */}
          <div className="lg:col-span-2">
            <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-2xl overflow-hidden border border-gray-200">
              <div className="bg-gradient-to-r from-primary to-blue-600 p-6">
                <h3 className="text-xl font-bold text-white">Record New Sale</h3>
                <p className="text-blue-100 mt-1">Select product and enter sale details</p>
              </div>
              
              <form onSubmit={handleSellProduct} className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Product Selection */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Product *</label>
                    <select
                      value={selectedProduct?.id || ''}
                      onChange={(e) => {
                        const product = products.find(p => p.id === e.target.value);
                        setSelectedProduct(product || null);
                        setQuantityToSell(1);
                      }}
                      className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                      required
                    >
                      <option value="">Select a product</option>
                      {products.map(product => (
                        <option key={product.id} value={product.id}>
                          {product.name} - ${product.price.toFixed(2)} (Stock: {product.quantity} {product.unit || 'units'})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Quantity */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Quantity *</label>
                    <div className="relative">
                      <input
                        type="number"
                        value={quantityToSell}
                        onChange={(e) => setQuantityToSell(Math.max(1, parseInt(e.target.value) || 1))}
                        min="1"
                        max={selectedProduct?.quantity || 1}
                        className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                        required
                      />
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                        {selectedProduct?.unit || 'units'}
                      </div>
                    </div>
                    {selectedProduct && (
                      <p className="text-xs text-gray-500 mt-2">
                        Max available: {selectedProduct.quantity} {selectedProduct.unit || 'units'}
                      </p>
                    )}
                  </div>

                  {/* Total Price Preview */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Total Price</label>
                    <div className="px-4 py-3 bg-gray-50 border border-gray-300 rounded-xl">
                      <p className="text-2xl font-bold text-primary">
                        ${(selectedProduct ? selectedProduct.price * quantityToSell : 0).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* Customer Info */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Customer Name</label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                      placeholder="Optional"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Payment Method</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      <option value="">Select method</option>
                      <option value="Cash">Cash</option>
                      <option value="Card">Card</option>
                      <option value="Insurance">Insurance</option>
                      <option value="Online">Online</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Transaction ID</label>
                    <input
                      type="text"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                      placeholder="Optional"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Pharmacist Name</label>
                    <input
                      type="text"
                      value={pharmacistName}
                      onChange={(e) => setPharmacistName(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                      placeholder="Your name"
                    />
                  </div>
                </div>

                {/* Messages */}
                {error && (
                  <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl">
                    <p className="text-red-600 text-sm font-medium">{error}</p>
                  </div>
                )}

                {successMessage && (
                  <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-xl">
                    <p className="text-green-600 text-sm font-medium">{successMessage}</p>
                  </div>
                )}

                {/* Submit Button */}
                <div className="mt-8">
                  <button
                    type="submit"
                    disabled={selling || !selectedProduct}
                    className="w-full py-4 px-6 bg-gradient-to-r from-primary to-blue-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-200 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {selling ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Processing Sale...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center">
                        <FiShoppingCart className="mr-3 w-5 h-5" />
                        Record Sale
                      </span>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Recent Sales Table */}
            <div className="mt-8 bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-xl font-bold text-gray-900">Recent Sales</h3>
                <p className="text-gray-600 mt-1">Latest 20 transactions</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Product</th>
                      <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Qty</th>
                      <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Amount</th>
                      <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Customer</th>
                      <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Payment</th>
                      <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sales.map((sale) => (
                      <tr key={sale.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150">
                        <td className="py-4 px-6">
                          <p className="font-medium text-gray-900">{sale.products?.name || 'N/A'}</p>
                        </td>
                        <td className="py-4 px-6">
                          <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-sm font-medium">
                            {sale.quantity_sold}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <span className="font-semibold text-gray-900">${sale.total_price.toFixed(2)}</span>
                        </td>
                        <td className="py-4 px-6">
                          <span className="text-gray-700">{sale.customer_name || 'Walk-in'}</span>
                        </td>
                        <td className="py-4 px-6">
                          <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                            {sale.payment_method || 'Cash'}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <span className="text-gray-500 text-sm">
                            {new Date(sale.sale_date).toLocaleDateString()}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {sales.length === 0 && !loading && (
                  <div className="p-12 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                      <FiShoppingCart className="w-8 h-8 text-gray-400" />
                    </div>
                    <h4 className="text-lg font-medium text-gray-700">No sales yet</h4>
                    <p className="text-gray-500 mt-2">Record your first sale to see it here</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Receipt Preview */}
          <div>
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200 sticky top-6">
              <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6">
                <h3 className="text-xl font-bold text-white">Receipt Preview</h3>
                <p className="text-emerald-100 mt-1">Latest transaction details</p>
              </div>
              
              {lastSale && showReceipt ? (
                <div className="p-6">
                  <div className="bg-gray-50 rounded-xl p-6 mb-6">
                    {/* Receipt Header */}
                    <div className="text-center mb-6">
                      <h4 className="text-lg font-bold text-gray-900">PharmaPro Pharmacy</h4>
                      <p className="text-gray-600 text-sm mt-1">Transaction #{lastSale.transaction_id || 'N/A'}</p>
                      <p className="text-gray-500 text-xs mt-2">
                        {new Date(lastSale.sale_date).toLocaleString()}
                      </p>
                    </div>

                    {/* Receipt Items */}
                    <div className="space-y-4 mb-6">
                      <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                        <div>
                          <p className="font-medium text-gray-900">{lastSale.products?.name}</p>
                          <p className="text-gray-500 text-sm">Qty: {lastSale.quantity_sold}</p>
                        </div>
                        <p className="font-semibold text-gray-900">${lastSale.total_price.toFixed(2)}</p>
                      </div>
                    </div>

                    {/* Totals */}
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Subtotal</span>
                        <span className="font-medium text-gray-900">${lastSale.total_price.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-lg font-bold pt-3 border-t border-gray-300">
                        <span>Total</span>
                        <span className="text-primary">${lastSale.total_price.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Customer Info */}
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Customer</p>
                          <p className="font-medium">{lastSale.customer_name || 'Walk-in Customer'}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Payment</p>
                          <p className="font-medium">{lastSale.payment_method || 'Cash'}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => window.print()}
                    className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-200"
                  >
                    Print Receipt
                  </button>
                </div>
              ) : (
                <div className="p-8 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                    <FiShoppingCart className="w-8 h-8 text-gray-400" />
                  </div>
                  <h4 className="text-lg font-medium text-gray-700">No recent receipt</h4>
                  <p className="text-gray-500 text-sm mt-2">
                    Record a sale to see the receipt preview here
                  </p>
                </div>
              )}
            </div>

            {/* Quick Stats */}
            <div className="mt-8 bg-gradient-to-br from-white to-blue-50 rounded-2xl shadow-lg border border-blue-100 p-6">
              <h4 className="font-semibold text-gray-900 mb-4">Sales Tips</h4>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <span className="text-sm text-gray-600">Always verify customer information for prescription items</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <span className="text-sm text-gray-600">Check stock levels before selling</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <span className="text-sm text-gray-600">Record transaction ID for easy tracking</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <span className="text-sm text-gray-600">Verify expiry dates before selling</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesManagement;