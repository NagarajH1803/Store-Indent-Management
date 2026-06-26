'use client';

import { useState, useEffect } from 'react';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [form, setForm] = useState({ username: '', password: '', fullName: '', email: '', role: 'SHOPKEEPER' });

  const loadUsers = async () => {
    const res = await fetch('/api/users');
    setUsers(await res.json());
  };

  useEffect(() => { loadUsers().then(() => setLoading(false)); }, []);

  const openAddModal = () => {
    setEditUser(null);
    setForm({ username: '', password: '', fullName: '', email: '', role: 'SHOPKEEPER' });
    setShowModal(true);
  };

  const openEditModal = (u) => {
    setEditUser(u);
    setForm({ username: u.username, password: '', fullName: u.full_name, email: u.email || '', role: u.role });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    let res;
    if (editUser) {
      res = await fetch(`/api/users/${editUser.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    } else {
      res = await fetch('/api/users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    }
    if (res.ok) {
      setShowModal(false);
      setMessage({ type: 'success', text: editUser ? 'User updated' : 'User registered' });
      loadUsers();
    } else {
      const err = await res.json();
      setMessage({ type: 'danger', text: err.error });
    }
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this user?')) return;
    await fetch(`/api/users/${id}`, { method: 'DELETE' });
    setMessage({ type: 'success', text: 'User deleted' });
    loadUsers();
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  if (loading) return <div className="loading-page"><div className="spinner"></div></div>;

  return (
    <>
      {message.text && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      <div className="card">
        <div className="card-header">
          <h5><i className="fas fa-users me-2"></i>Users ({users.length})</h5>
          <button className="btn btn-primary btn-sm" onClick={openAddModal}>
            <i className="fas fa-user-plus"></i> Add User
          </button>
        </div>
        <div className="card-body p-0">
          <table className="table">
            <thead>
              <tr><th>#</th><th>Username</th><th>Full Name</th><th>Email</th><th>Role</th><th>Created</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {users.map((u, idx) => (
                <tr key={u.id}>
                  <td>{idx + 1}</td>
                  <td><strong>{u.username}</strong></td>
                  <td>{u.full_name}</td>
                  <td>{u.email || '-'}</td>
                  <td><span className={`badge-status ${u.role === 'MANAGER' ? 'badge-completed' : 'badge-pending'}`}>{u.role}</span></td>
                  <td>{new Date(u.created_at).toLocaleDateString('en-IN')}</td>
                  <td>
                    <div className="d-flex gap-2">
                      <button className="btn btn-sm btn-secondary" onClick={() => openEditModal(u)}><i className="fas fa-edit"></i></button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(u.id)}><i className="fas fa-trash"></i></button>
                    </div>
                  </td>
                </tr>
              ))}
              {users.length === 0 && <tr><td colSpan="7" className="text-center text-muted py-4">No users</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">{editUser ? 'Edit User' : 'Register New User'}</div>
              <button className="btn-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Username *</label>
                  <input type="text" className="form-control" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} required />
                </div>
                {!editUser && (
                  <div className="mb-3">
                    <label className="form-label">Password *</label>
                    <input type="password" className="form-control" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
                  </div>
                )}
                <div className="mb-3">
                  <label className="form-label">Full Name *</label>
                  <input type="text" className="form-control" value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-control" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="mb-3">
                  <label className="form-label">Role *</label>
                  <select className="form-select" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                    <option value="SHOPKEEPER">Shopkeeper</option>
                    <option value="MANAGER">Manager</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editUser ? 'Update' : 'Register'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
