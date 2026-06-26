'use client';

import { useState, useEffect, useCallback } from 'react';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [cart, setCart] = useState([]);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [form, setForm] = useState({ name: '', description: '', price: '', stock: '', categoryId: 0, imageUrl: '' });

  const loadProducts = useCallback(async () => {
    const params = new URLSearchParams();
    if (keyword) params.set('keyword', keyword);
    if (selectedCategory > 0) params.set('category', selectedCategory);
    const res = await fetch(`/api/products?${params}`);
    const data = await res.json();
    setProducts(data);
  }, [keyword, selectedCategory]);

  useEffect(() => {
    Promise.all([
      fetch('/api/auth/session').then(r => r.json()),
      fetch('/api/categories').then(r => r.json()),
    ]).then(([userData, cats]) => {
      setUser(userData);
      setCategories(cats);
      // Load cart from localStorage for shopkeepers
      if (userData.role === 'SHOPKEEPER') {
        const saved = localStorage.getItem('shopms_cart');
        if (saved) setCart(JSON.parse(saved));
      }
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!loading) loadProducts();
  }, [loading, loadProducts]);

  const saveCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem('shopms_cart', JSON.stringify(newCart));
  };

  const addToCart = (product) => {
    const existing = cart.find(c => c.productId === product.id);
    let newCart;
    if (existing) {
      newCart = cart.map(c => c.productId === product.id ? { ...c, quantity: c.quantity + 1 } : c);
    } else {
      newCart = [...cart, { productId: product.id, productName: product.name, unitPrice: product.price, quantity: 1 }];
    }
    saveCart(newCart);
    setMessage({ type: 'success', text: `${product.name} added to cart` });
    setTimeout(() => setMessage({ type: '', text: '' }), 2000);
  };

  const openAddModal = () => {
    setEditProduct(null);
    setForm({ name: '', description: '', price: '', stock: '', categoryId: 0, imageUrl: '' });
    setShowModal(true);
  };

  const openEditModal = (p) => {
    setEditProduct(p);
    setForm({ name: p.name, description: p.description || '', price: p.price, stock: p.stock, categoryId: p.category_id || 0, imageUrl: p.image_url || '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const body = { name: form.name, description: form.description, price: parseFloat(form.price), stock: parseInt(form.stock) || 0, categoryId: parseInt(form.categoryId) || 0, imageUrl: form.imageUrl };

    let res;
    if (editProduct) {
      res = await fetch(`/api/products/${editProduct.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    } else {
      res = await fetch('/api/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    }

    if (res.ok) {
      setShowModal(false);
      setMessage({ type: 'success', text: editProduct ? 'Product updated successfully' : 'Product added successfully' });
      loadProducts();
    } else {
      const err = await res.json();
      setMessage({ type: 'danger', text: err.error });
    }
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setMessage({ type: 'success', text: 'Product deleted' });
      loadProducts();
    }
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  const getStockBadge = (stock) => {
    if (stock === 0) return <span className="stock-badge stock-out">Out of Stock</span>;
    if (stock < 10) return <span className="stock-badge stock-low">Low: {stock}</span>;
    return <span className="stock-badge stock-in">In Stock: {stock}</span>;
  };

  if (loading) return <div className="loading-page"><div className="spinner"></div></div>;

  return (
    <>
      {message.text && <div className={`alert alert-${message.type}`}><i className={`fas fa-${message.type === 'success' ? 'check-circle' : 'exclamation-circle'} me-2`}></i>{message.text}</div>}

      {/* Search Bar */}
      <div className="search-bar">
        <div className="d-flex gap-3 items-center flex-wrap">
          <div className="flex-1" style={{ minWidth: '200px' }}>
            <input type="text" className="form-control" placeholder="Search products..." value={keyword} onChange={e => setKeyword(e.target.value)} />
          </div>
          <div style={{ minWidth: '180px' }}>
            <select className="form-select" value={selectedCategory} onChange={e => setSelectedCategory(parseInt(e.target.value))}>
              <option value="0">All Categories</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          {user?.role === 'MANAGER' && (
            <button className="btn btn-primary" onClick={openAddModal}>
              <i className="fas fa-plus"></i> Add Product
            </button>
          )}
        </div>
      </div>

      {/* Products Grid */}
      <div className="products-grid">
        {products.map(p => (
          <div key={p.id} className="product-card">
            <div className="product-img">
              {p.image_url ? (
                <img src={p.image_url.startsWith('http') ? p.image_url : `/${p.image_url}`} alt={p.name} />
              ) : (
                <i className="fas fa-image no-image"></i>
              )}
            </div>
            <div className="product-body">
              <div className="product-category">{p.category_name || 'Uncategorized'}</div>
              <div className="product-name">{p.name}</div>
              <div className="product-desc">{p.description || 'No description'}</div>
              <div className="product-footer">
                <div className="product-price">₹{Number(p.price).toFixed(2)}</div>
                {getStockBadge(p.stock)}
              </div>
              <div className="mt-3 d-flex gap-2">
                {user?.role === 'MANAGER' ? (
                  <>
                    <button className="btn btn-sm btn-secondary" onClick={() => openEditModal(p)}>
                      <i className="fas fa-edit"></i> Edit
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p.id)}>
                      <i className="fas fa-trash"></i>
                    </button>
                  </>
                ) : (
                  <button className="btn btn-sm btn-primary" onClick={() => addToCart(p)} disabled={p.stock === 0}>
                    <i className="fas fa-cart-plus"></i> Add to Cart
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {products.length === 0 && (
        <div className="text-center text-muted py-4">
          <i className="fas fa-box-open" style={{ fontSize: '48px', marginBottom: '16px', display: 'block' }}></i>
          No products found
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">{editProduct ? 'Edit Product' : 'Add New Product'}</div>
              <button className="btn-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Product Name *</label>
                  <input type="text" className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" rows="3" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ resize: 'vertical' }}></textarea>
                </div>
                <div className="d-flex gap-3">
                  <div className="flex-1 mb-3">
                    <label className="form-label">Price (₹) *</label>
                    <input type="number" step="0.01" className="form-control" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required />
                  </div>
                  <div className="flex-1 mb-3">
                    <label className="form-label">Stock</label>
                    <input type="number" className="form-control" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} />
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label">Category</label>
                  <select className="form-select" value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })}>
                    <option value="0">Select Category</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Image URL</label>
                  <input type="text" className="form-control" placeholder="https://... or /img/prod1.jpg" value={form.imageUrl} onChange={e => setForm({ ...form, imageUrl: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">
                  <i className={`fas fa-${editProduct ? 'save' : 'plus'}`}></i> {editProduct ? 'Update' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
