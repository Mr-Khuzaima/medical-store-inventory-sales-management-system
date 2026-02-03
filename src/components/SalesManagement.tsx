import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import type { Session } from '@supabase/supabase-js';

interface Product {
  id: string;
  name: string;
  price: number;
  quantity: number;
  unit: string | null;
}

interface SalesManagementProps {
  session: Session;
}

const SalesManagement: React.FC<SalesManagementProps> = ({ session }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantityToSell, setQuantityToSell] = useState<number>(1);
  const [customerName, setCustomerName] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [selling, setSelling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('id, name, price, quantity, unit')
        .gt('quantity', 0) // Only show products with quantity > 0
        .order('name', { ascending: true });

      if (error) {
        throw error;
      }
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

  const handleSellProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || quantityToSell <= 0 || quantityToSell > selectedProduct.quantity) {
      setError('Please select a valid product and quantity.');
      return;
    }

    setSelling(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const totalPrice = selectedProduct.price * quantityToSell;

      // 1. Record the sale
      const { error: saleError } = await supabase.from('sales').insert([
        {
          product_id: selectedProduct.id,
          quantity_sold: quantityToSell,
          total_price: totalPrice,
          customer_name: customerName || null,
        },
      ]);

      if (saleError) {
        throw saleError;
      }

      // 2. Update product quantity
      const newQuantity = selectedProduct.quantity - quantityToSell;
      const { error: updateError } = await supabase
        .from('products')
        .update({ quantity: newQuantity })
        .eq('id', selectedProduct.id);

      if (updateError) {
        throw updateError;
      }

      setSuccessMessage(`Successfully sold ${quantityToSell} x ${selectedProduct.name} for $${totalPrice.toFixed(2)}!`);
      // Re-fetch products to update the list and quantities
      fetchProducts();
      // Reset form
      setQuantityToSell(1);
      setCustomerName('');
    } catch (error: any) {
      setError(error.message);
    } finally {
      setSelling(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading products for sale...</div>;
  }

  if (error) {
    return <div className="text-center py-8 text-red-500">Error: {error}</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-2xl font-bold text-blue-800 mb-6">Sales Management</h2>

      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h3 className="text-xl font-semibold text-blue-700 mb-4">Record New Sale</h3>
        <form onSubmit={handleSellProduct} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="productSelect" className="block text-sm font-medium text-gray-700">Select Product</label>
            <select
              id="productSelect"
              value={selectedProduct?.id || ''}
              onChange={(e) => {
                const product = products.find(p => p.id === e.target.value);
                setSelectedProduct(product || null);
                setQuantityToSell(1); // Reset quantity when product changes
              }}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              required
            >
              {products.length === 0 ? (
                <option value="">No products available</option>
              ) : (
                products.map(product => (
                  <option key={product.id} value={product.id}>
                    {product.name} (Stock: {product.quantity} {product.unit || ''})
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label htmlFor="quantityToSell" className="block text-sm font-medium text-gray-700">Quantity</label>
            <input
              type="number"
              id="quantityToSell"
              value={quantityToSell}
              onChange={(e) => setQuantityToSell(parseInt(e.target.value))}
              min="1"
              max={selectedProduct?.quantity || 1}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              required
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="customerName" className="block text-sm font-medium text-gray-700">Customer Name (Optional)</label>
            <input
              type="text"
              id="customerName"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
              disabled={selling || products.length === 0 || !selectedProduct || quantityToSell <= 0 || quantityToSell > (selectedProduct?.quantity || 0)}
            >
              {selling ? 'Recording Sale...' : 'Record Sale'}
            </button>
            {error && <p className="text-red-500 text-xs italic mt-2">{error}</p>}
            {successMessage && <p className="text-green-600 text-xs italic mt-2">{successMessage}</p>}
          </div>
        </form>
      </div>

      {/* Optionally, display recent sales or sales history here */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold text-blue-700 mb-4">Recent Sales</h3>
        <p className="text-gray-600">Sales history will be displayed here.</p>
      </div>
    </div>
  );
};

export default SalesManagement;
