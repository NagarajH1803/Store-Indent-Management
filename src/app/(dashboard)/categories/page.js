'use client';

import { useState, useEffect } from 'react';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editCat, setEditCat] = useState(null);
  const [name, setName] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  const loadCategories = async () => {
    const res = await fetch('/api/categories');
    setCategories(await res.json());
  };

  useEffect(() => {
    loadCategories().then(() => setLoading(false));
  }, []);

  const openAddModal = () => { setEditCat(null); setName(''); setShowModal(true); };
  const openEditModal = (cat) => { setEditCat(cat); setName(cat.name); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    let res;
    if (editCat) {
      res = await fetch(`/api/categories/${editCat.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) });
    } else {
      res = await fetch('/api/categories', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) });
    }
    if (res.ok) {
      setShowModal(false);
      setMessage({ type: 'success', text: editCat ? 'Category updated' : 'Category added' });
      loadCategories();
    } else {
      const err = await res.json();
      setMessage({ type: 'danger', text: err.error });
    }
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this category?')) return;
    await fetch(`/api/categories/${id}`, { method: 'DELETE' });
    setMessage({ type: 'success', text: 'Category deleted' });
    loadCategories();
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  if (loading) return <div className="loading-page"><div className="spinner"></div></div>;

  return (
    <>
      {message.text && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      <div className="card">
        <div className="card-header">
          <h5><i className="fas fa-tags me-2"></i>Categories</h5>
          <button className="btn btn-primary btn-sm" onClick={openAddModal}>
            <i className="fas fa-plus"></i> Add Category
          </button>
        </div>
        <div className="card-body p-0">
          <table className="table">
            <thead>
              <tr><th>#</th><th>Name</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {categories.map((cat, idx) => (
                <tr key={cat.id}>
                  <td>{idx + 1}</td>
                  <td><strong>{cat.name}</strong></td>
                  <td>
                    <div className="d-flex gap-2">
                      <button className="btn btn-sm btn-secondary" onClick={() => openEditModal(cat)}><i className="fas fa-edit"></i></button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(cat.id)}><i className="fas fa-trash"></i></button>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && <tr><td colSpan="3" className="text-center text-muted py-4">No categories yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">{editCat ? 'Edit Category' : 'Add Category'}</div>
              <button className="btn-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Category Name</label>
                  <input type="text" className="form-control" value={name} onChange={e => setName(e.target.value)} required />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editCat ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
