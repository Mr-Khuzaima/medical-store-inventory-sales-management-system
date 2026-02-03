import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import EditProductModal from './EditProductModal';
import Fuse from 'fuse.js';
import { FiPlus, FiSearch, FiEdit, FiTrash2, FiPackage, FiAlertCircle, FiCalendar, FiTag, FiMapPin } from 'react-icons/fi';
import { useOutletContext } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';

type OutletContextType = { session: Session | null };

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
  batch_number: string | null;
  manufacture_date: string | null;
  dosage: string | null;
  formulation: string | null;
  category: string | null;
  prescription_required: boolean;
  location: string | null;
}

const InventoryManagement: React.FC = () => {
  const { session } = useOutletContext<OutletContextType>();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newProduct, setNewProduct] = useState<Omit<Product, 'id' | 'created_at'>>({
    name: '',
    description: null,
    price: 0,
    quantity: 0,
    unit: null,
    expiry_date: null,
    supplier: null,
    batch_number: null,
    manufacture_date: null,
    dosage: null,
    formulation: null,
    category: null,
    prescription_required: false,
    location: null,
  });
  const [showEditModal, setShowEditModal] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(true); // Set to true to show form by default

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

      if (error) throw error;
      setProducts(data || []);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!newProduct.name.trim()) {
      setError('Product name is required');
      return;
    }
    if (newProduct.price <= 0) {
      setError('Price must be greater than 0');
      return;
    }
    if (newProduct.quantity < 0) {
      setError('Quantity cannot be negative');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const productToInsert = {
        ...newProduct,
        description: newProduct.description || null,
        unit: newProduct.unit || null,
        expiry_date: newProduct.expiry_date || null,
        supplier: newProduct.supplier || null,
        batch_number: newProduct.batch_number || null,
        manufacture_date: newProduct.manufacture_date || null,
        dosage: newProduct.dosage || null,
        formulation: newProduct.formulation || null,
        category: newProduct.category || null,
        location: newProduct.location || null,
      };

      const { data, error } = await supabase
        .from('products')
        .insert([productToInsert])
        .select();

      if (error) throw error;
      
      setProducts((prev) => [...prev, ...data]);
      
      // Reset form to default values
      setNewProduct({
        name: '',
        description: null,
        price: 0,
        quantity: 0,
        unit: null,
        expiry_date: null,
        supplier: null,
        batch_number: null,
        manufacture_date: null,
        dosage: null,
        formulation: null,
        category: null,
        prescription_required: false,
        location: null,
      });
      
    } catch (error: any) {
      setError(error.message || 'Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    
    setLoading(true);
    setError(null);
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId);

      if (error) throw error;
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'number') {
      setNewProduct(prev => ({
        ...prev,
        [name]: value === '' ? 0 : parseFloat(value)
      }));
    } else if (type === 'checkbox') {
      const checkbox = e.target as HTMLInputElement;
      setNewProduct(prev => ({
        ...prev,
        [name]: checkbox.checked
      }));
    } else {
      setNewProduct(prev => ({
        ...prev,
        [name]: value === '' ? null : value
      }));
    }
  };

  const fuseOptions = {
    keys: ['name', 'description', 'supplier', 'category', 'batch_number', 'dosage', 'formulation'],
    threshold: 0.3,
  };
  const fuse = new Fuse(products, fuseOptions);
  const filteredProducts = searchTerm
    ? fuse.search(searchTerm).map((r) => r.item)
    : products;

  const getStockStatus = (quantity: number) => {
    if (quantity === 0) return 'text-red-600 bg-red-50 border-red-200';
    if (quantity < 10) return 'text-orange-600 bg-orange-50 border-orange-200';
    return 'text-green-600 bg-green-50 border-green-200';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Inventory Management</h1>
              <p className="text-gray-600 mt-2">Manage your pharmacy products and stock levels</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative flex-1 md:w-80">
                <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent shadow-sm"
                />
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Products</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{products.length}</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-xl">
                  <FiPackage className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Low Stock (&lt; 10)</p>
                  <p className="text-3xl font-bold text-orange-600 mt-2">
                    {products.filter(p => p.quantity < 10 && p.quantity > 0).length}
                  </p>
                </div>
                <div className="p-3 bg-orange-50 rounded-xl">
                  <FiAlertCircle className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Out of Stock</p>
                  <p className="text-3xl font-bold text-red-600 mt-2">
                    {products.filter(p => p.quantity === 0).length}
                  </p>
                </div>
                <div className="p-3 bg-red-50 rounded-xl">
                  <FiAlertCircle className="w-6 h-6 text-red-600" />
                </div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Prescription Items</p>
                  <p className="text-3xl font-bold text-purple-600 mt-2">
                    {products.filter(p => p.prescription_required).length}
                  </p>
                </div>
                <div className="p-3 bg-purple-50 rounded-xl">
                  <FiPackage className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Add Product Form - EXPANDED WITH ALL FIELDS */}
        <div className="mb-8 bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-2xl overflow-hidden border border-gray-200">
          <div className="bg-gradient-to-r from-primary to-blue-600 p-6">
            <h3 className="text-xl font-bold text-white">Add New Product</h3>
            <p className="text-blue-100 mt-1">Enter complete product information</p>
          </div>
          <form onSubmit={handleAddProduct} className="p-6">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-red-600 text-sm font-medium">{error}</p>
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Row 1: Basic Information */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Product Name *</label>
                <input
                  type="text"
                  name="name"
                  value={newProduct.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                  required
                  placeholder="Enter product name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Price *</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                  <input
                    type="number"
                    name="price"
                    value={newProduct.price}
                    onChange={handleInputChange}
                    className="w-full pl-8 pr-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                    step="0.01"
                    min="0"
                    required
                    placeholder="0.00"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Quantity *</label>
                <input
                  type="number"
                  name="quantity"
                  value={newProduct.quantity}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                  min="0"
                  required
                  placeholder="0"
                />
              </div>

              {/* Row 2: Category and Unit */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
                <div className="relative">
                  <FiTag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    name="category"
                    value={newProduct.category || ''}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="e.g., Antibiotics, Pain Relief"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Unit</label>
                <input
                  type="text"
                  name="unit"
                  value={newProduct.unit || ''}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="e.g., Tablets, Bottle, Box"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Location</label>
                <div className="relative">
                  <FiMapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    name="location"
                    value={newProduct.location || ''}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="e.g., Shelf A1, Refrigerator"
                  />
                </div>
              </div>

              {/* Row 3: Supplier and Batch Information */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Supplier</label>
                <input
                  type="text"
                  name="supplier"
                  value={newProduct.supplier || ''}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Supplier name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Batch Number</label>
                <input
                  type="text"
                  name="batch_number"
                  value={newProduct.batch_number || ''}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="e.g., BATCH-2024-001"
                />
              </div>
              
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="text-sm font-semibold text-gray-700">Prescription Required</span>
                    <p className="text-xs text-gray-500 mt-1">Requires doctor's prescription</p>
                  </div>
                  <div className="relative">
                    <input
                      type="checkbox"
                      name="prescription_required"
                      checked={newProduct.prescription_required}
                      onChange={handleInputChange}
                      className="sr-only"
                    />
                    <div className={`block w-14 h-8 rounded-full transition-colors duration-300 ${newProduct.prescription_required ? 'bg-primary' : 'bg-gray-300'}`}>
                      <div className={`absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform duration-300 transform ${newProduct.prescription_required ? 'translate-x-6' : ''}`}></div>
                    </div>
                  </div>
                </label>
              </div>

              {/* Row 4: Dates */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Manufacture Date</label>
                <div className="relative">
                  <FiCalendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="date"
                    name="manufacture_date"
                    value={newProduct.manufacture_date || ''}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Expiry Date</label>
                <div className="relative">
                  <FiCalendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="date"
                    name="expiry_date"
                    value={newProduct.expiry_date || ''}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>

              {/* Row 5: Dosage and Formulation */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Dosage</label>
                <input
                  type="text"
                  name="dosage"
                  value={newProduct.dosage || ''}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="e.g., 500mg, 10ml"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Formulation</label>
                <input
                  type="text"
                  name="formulation"
                  value={newProduct.formulation || ''}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="e.g., Tablet, Syrup, Injection"
                />
              </div>
            </div>

            {/* Row 6: Description */}
            <div className="mt-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
              <textarea
                name="description"
                value={newProduct.description || ''}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                placeholder="Product description, usage instructions, side effects..."
              ></textarea>
            </div>

            {/* Submit Button */}
            <div className="mt-8 flex justify-end space-x-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => {
                  setNewProduct({
                    name: '',
                    description: null,
                    price: 0,
                    quantity: 0,
                    unit: null,
                    expiry_date: null,
                    supplier: null,
                    batch_number: null,
                    manufacture_date: null,
                    dosage: null,
                    formulation: null,
                    category: null,
                    prescription_required: false,
                    location: null,
                  });
                  setError(null);
                }}
                className="px-6 py-3 border-2 border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors duration-200"
              >
                Clear Form
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-3 bg-gradient-to-r from-primary to-blue-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-200 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Adding Product...
                  </span>
                ) : (
                  'Add Product'
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Inventory Table */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex flex-col md:flex-row md:items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Current Inventory</h3>
                <p className="text-gray-600 mt-1">{filteredProducts.length} products found</p>
              </div>
              <div className="mt-4 md:mt-0">
                <div className="text-sm text-gray-500">
                  Total Value: <span className="font-bold text-green-600">
                    ${products.reduce((sum, p) => sum + (p.price * p.quantity), 0).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          {loading ? (
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
              <p className="mt-4 text-gray-600">Loading products...</p>
            </div>
          ) : error ? (
            <div className="p-8 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-red-50 rounded-full mb-4">
                <FiAlertCircle className="w-8 h-8 text-red-600" />
              </div>
              <p className="text-red-600 font-medium">Error: {error}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Product</th>
                    <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Stock</th>
                    <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Price</th>
                    <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Category</th>
                    <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Supplier</th>
                    <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Expiry</th>
                    <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Batch No.</th>
                    <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Prescription</th>
                    <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => (
                    <tr key={product.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150">
                      <td className="py-4 px-6">
                        <div>
                          <p className="font-medium text-gray-900">{product.name}</p>
                          <p className="text-sm text-gray-500 mt-1">{product.dosage || 'No dosage'}</p>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStockStatus(product.quantity)}`}>
                          {product.quantity} {product.unit || 'units'}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-semibold text-gray-900">${product.price.toFixed(2)}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-gray-700">{product.category || '-'}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-gray-700">{product.supplier || '-'}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={product.expiry_date ? (new Date(product.expiry_date) < new Date() ? 'text-red-600 font-medium' : 'text-gray-700') : 'text-gray-400'}>
                          {product.expiry_date ? new Date(product.expiry_date).toLocaleDateString() : 'No expiry'}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-gray-700 text-sm">{product.batch_number || '-'}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${product.prescription_required ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-green-50 text-green-600 border border-green-200'}`}>
                          {product.prescription_required ? 'Required' : 'Not Required'}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => { setProductToEdit(product); setShowEditModal(true); }}
                            className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors duration-200"
                            title="Edit"
                          >
                            <FiEdit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(product.id)}
                            className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors duration-200"
                            title="Delete"
                          >
                            <FiTrash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredProducts.length === 0 && !loading && (
                <div className="p-12 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                    <FiPackage className="w-8 h-8 text-gray-400" />
                  </div>
                  <h4 className="text-lg font-medium text-gray-700">No products found</h4>
                  <p className="text-gray-500 mt-2">
                    {searchTerm ? `No products matching "${searchTerm}"` : 'Add your first product using the form above'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && productToEdit && (
        <EditProductModal
          product={productToEdit}
          onClose={() => { setShowEditModal(false); setProductToEdit(null); }}
          onSave={(updatedProduct) => {
            setProducts((prev) => prev.map((p) => p.id === updatedProduct.id ? updatedProduct : p));
            setShowEditModal(false);
            setProductToEdit(null);
          }}
        />
      )}
    </div>
  );
};

export default InventoryManagement;