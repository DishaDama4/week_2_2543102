// ProductCRUD.js - Add + Update + Delete + Compact Form
import React, { useState, useEffect } from 'react';
import axios from 'axios';

function ProductCRUD() {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({ name: '', price: '', quantity: '' });
  const [editingId, setEditingId] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('https://jsonplaceholder.typicode.com/posts')
      .then(response => {
        const productData = response.data.slice(0, 8).map((post, index) => ({
          id: post.id,
          name: `Product #${post.id}`,
          price: (35 + index * 20).toFixed(2),
          quantity: 15 + index * 4
        }));
        setProducts(productData);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const saveProduct = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.quantity) return alert('Fill all fields');

    if (editingId) {
      // Update
      const updated = products.map(p => 
        p.id === editingId 
          ? { 
              id: editingId, 
              name: formData.name, 
              price: parseFloat(formData.price).toFixed(2), 
              quantity: parseInt(formData.quantity) 
            }
          : p
      );
      setProducts(updated);
      setEditingId(null);
    } else {
      // Add
      const newId = products.length ? Math.max(...products.map(p => p.id)) + 1 : 1;
      const newProduct = {
        id: newId,
        name: formData.name,
        price: parseFloat(formData.price).toFixed(2),
        quantity: parseInt(formData.quantity)
      };
      setProducts([newProduct, ...products]);
    }
    
    setFormData({ name: '', price: '', quantity: '' });
  };

  const editProduct = (product) => {
    setEditingId(product.id);
    setFormData({
      name: product.name,
      price: product.price,
      quantity: product.quantity
    });
  };

  const deleteProduct = (id) => {
    setProducts(products.filter(p => p.id !== id));
    setDeleteConfirm(null);
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  return (
    <div className="p-6 max-w-6xl mx-auto bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">Product Manager</h1>

      {/* Compact Add/Update Form */}
      <div className="bg-white p-4 rounded-lg border mb-6">
        <form onSubmit={saveProduct} className="grid grid-cols-4 gap-3 items-end">
          <input
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="Product name"
            className="p-2 border rounded focus:ring-1 focus:ring-blue-500"
          />
          <input
            name="price"
            type="number"
            step="0.01"
            value={formData.price}
            onChange={handleInputChange}
            placeholder="Price"
            className="p-2 border rounded focus:ring-1 focus:ring-green-500"
          />
          <input
            name="quantity"
            type="number"
            value={formData.quantity}
            onChange={handleInputChange}
            placeholder="Qty"
            className="p-2 border rounded focus:ring-1 focus:ring-purple-500"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="bg-blue-500  px-4 py-2 rounded text-sm hover:bg-blue-600"
            >
              {editingId ? 'Update' : 'Add'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setFormData({ name: '', price: '', quantity: '' });
                }}
                className="bg-gray-500   px-3 py-2 rounded text-sm hover:bg-gray-600"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
        {editingId && (
          <p className="text-xs text-blue-600 mt-1">Editing: {formData.name}</p>
        )}
      </div>

      {/* Simple Table */}
      <div className="bg-white rounded-lg border overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-3 text-left text-xs font-bold text-gray-700">ID</th>
              <th className="p-3 text-left text-xs font-bold text-gray-700">Name</th>
              <th className="p-3 text-left text-xs font-bold text-gray-700">Price</th>
              <th className="p-3 text-left text-xs font-bold text-gray-700">Quantity</th>
              <th className="p-3 text-left text-xs font-bold text-gray-700">Total</th>
              <th className="p-3 text-left text-xs font-bold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map(product => (
              <tr key={product.id} className="border-t hover:bg-gray-50">
                <td className="p-3 font-medium">#{product.id}</td>
                <td className="p-3">{product.name}</td>
                <td className="p-3 font-semibold text-green-600">${product.price}</td>
                <td className="p-3">{product.quantity}</td>
                <td className="p-3 font-semibold">${(parseFloat(product.price) * product.quantity).toFixed(2)}</td>
                <td className="p-3">
                  <div className="flex gap-1">
                    <button
                      onClick={() => editProduct(product)}
                      className="bg-yellow-500   px-3 py-1 rounded text-xs hover:bg-yellow-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(product.id)}
                      className="bg-red-500   px-3 py-1 rounded text-xs hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-lg max-w-sm w-full">
            <h3 className="text-lg font-semibold mb-4">Delete Product?</h3>
            <p className="text-gray-600 mb-6">This action cannot be undone.</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 border rounded text-sm hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteProduct(deleteConfirm)}
                className="bg-red-500  px-4 py-2 rounded text-sm hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductCRUD;
