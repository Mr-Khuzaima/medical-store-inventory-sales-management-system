import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import type { Session } from '@supabase/supabase-js';
import EditProductModal from './EditProductModal'; // Import EditProductModal
import Fuse from 'fuse.js'; // Import Fuse.js

interface Product {
  id: string;
  created_at: string;
  name: string;
  description: string | null;
  price: number;
  quantity: number;
  unit: string | null;
  expiry_date: string | null;
  supplier: string | null;
}

interface InventoryManagementProps {
  session: Session;
}

const InventoryManagement: React.FC<InventoryManagementProps> = ({ session }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: null,
    price: 0,
    quantity: 0,
    unit: null,
    expiry_date: null,
    supplier: null,
  });
  const [showEditModal, setShowEditModal] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleEditClick = (product: Product) => {
    setProductToEdit(product);
    setShowEditModal(true);
  };

  const handleCloseEditModal = () => {
    setShowEditModal(false);
    setProductToEdit(null);
  };

  const handleSaveEditedProduct = (updatedProduct: Product) => {
    setProducts((prevProducts) =>
      prevProducts.map((product) => (product.id === updatedProduct.id ? updatedProduct : product))
    );
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    // Use a separate loading state for adding to avoid blocking other actions
    const currentLoading = loading; // Store current loading state
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from('products')
        .insert([newProduct])
        .select();

      if (error) {
        throw error;
      }
      setProducts((prevProducts) => [...prevProducts, ...data]);
      setNewProduct({ // Reset form
        name: '',
        description: null,
        price: 0,
        quantity: 0,
        unit: null,
        expiry_date: null,
        supplier: null,
      });
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(currentLoading); // Revert to previous loading state
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }
    // Use a separate loading state for deleting or manage individual item loading
    const currentLoading = loading; // Store current loading state
    setLoading(true);
    setError(null);
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId);

      if (error) {
        throw error;
      }
      setProducts((prevProducts) => prevProducts.filter((product) => product.id !== productId));
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(currentLoading); // Revert to previous loading state
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('name', { ascending: true });

      if (error) {
        throw error;
      }
      setProducts(data || []);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading products...</div>;
  }

  if (error) {
    return <div className="text-center py-8 text-red-500">Error: {error}</div>;
  }

  // Fuse.js options for fuzzy searching
  const fuseOptions = {
    keys: ['name', 'description', 'supplier', 'unit'],
    threshold: 0.3, // Adjust for fuzziness (0 is exact, 1 is very fuzzy)
  };

  const fuse = new Fuse(products, fuseOptions);
  const filteredProducts = searchTerm
    ? fuse.search(searchTerm).map((result) => result.item)
    : products;

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-2xl font-bold text-blue-800 mb-6">Inventory Management</h2>

      {/* Add Product Form */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h3 className="text-xl font-semibold text-blue-700 mb-4">Add New Product</h3>
        <form onSubmit={handleAddProduct} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="productName" className="block text-sm font-medium text-gray-700">Name</label>
            <input
              type="text"
              id="productName"
              value={newProduct.name}
              onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label htmlFor="productPrice" className="block text-sm font-medium text-gray-700">Price</label>
            <input
              type="number"
              id="productPrice"
              value={newProduct.price}
              onChange={(e) => setNewProduct({ ...newProduct, price: parseFloat(e.target.value) })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              step="0.01"
              required
            />
          </div>
          <div>
            <label htmlFor="productQuantity" className="block text-sm font-medium text-gray-700">Quantity</label>
            <input
              type="number"
              id="productQuantity"
              value={newProduct.quantity}
              onChange={(e) => setNewProduct({ ...newProduct, quantity: parseInt(e.target.value) })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label htmlFor="productUnit" className="block text-sm font-medium text-gray-700">Unit</label>
            <input
              type="text"
              id="productUnit"
              value={newProduct.unit || ''}
              onChange={(e) => setNewProduct({ ...newProduct, unit: e.target.value })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <div>
            <label htmlFor="productExpiryDate" className="block text-sm font-medium text-gray-700">Expiry Date</label>
            <input
              type="date"
              id="productExpiryDate"
              value={newProduct.expiry_date || ''}
              onChange={(e) => setNewProduct({ ...newProduct, expiry_date: e.target.value || null })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <div>
            <label htmlFor="productSupplier" className="block text-sm font-medium text-gray-700">Supplier</label>
            <input
              type="text"
              id="productSupplier"
              value={newProduct.supplier || ''}
              onChange={(e) => setNewProduct({ ...newProduct, supplier: e.target.value })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="productDescription" className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              id="productDescription"
              value={newProduct.description || ''}
              onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
              rows={3}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            ></textarea>
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
              disabled={loading}
            >
              Add Product
            </button>
            {error && <p className="text-red-500 text-xs italic mt-2">{error}</p>}
          </div>
        </form>
      </div>

      {/* Products List */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold text-blue-700 mb-4">Current Inventory</h3>
        <div className="mb-4">
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2"
          />
        </div>
        {filteredProducts.length === 0 && searchTerm ? (
          <p className="text-gray-600">No products found matching "{searchTerm}"</p>
        ) : filteredProducts.length === 0 ? (
          <p className="text-gray-600">No products found. Add a new product above!</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200">
              <thead>
                <tr>
                  <th className="py-2 px-4 border-b text-left">Name</th>
                  <th className="py-2 px-4 border-b text-left">Price</th>
                  <th className="py-2 px-4 border-b text-left">Quantity</th>
                  <th className="py-2 px-4 border-b text-left">Unit</th>
                  <th className="py-2 px-4 border-b text-left">Expiry Date</th>
                  <th className="py-2 px-4 border-b text-left">Supplier</th>
                  <th className="py-2 px-4 border-b text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="py-2 px-4 border-b">{product.name}</td>
                    <td className="py-2 px-4 border-b">${product.price.toFixed(2)}</td>
                    <td className="py-2 px-4 border-b">{product.quantity}</td>
                    <td className="py-2 px-4 border-b">{product.unit || 'N/A'}</td>
                    <td className="py-2 px-4 border-b">{product.expiry_date || 'N/A'}</td>
                    <td className="py-2 px-4 border-b">{product.supplier || 'N/A'}</td>
                    <td className="py-2 px-4 border-b">
                      <button onClick={() => handleEditClick(product)} className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded mr-2">Edit</button>
                      <button onClick={() => handleDeleteProduct(product.id)} className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {showEditModal && productToEdit && (
        <EditProductModal
          product={productToEdit}
          onClose={handleCloseEditModal}
          onSave={handleSaveEditedProduct}
        />
      )}
    </div>
  );
};

export default InventoryManagement;
