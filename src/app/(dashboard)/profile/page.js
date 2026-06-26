'use client';

import { useState, useEffect } from 'react';

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ fullName: '', email: '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetch('/api/profile')
      .then(r => r.json())
      .then(data => {
        setProfile(data);
        setForm({ fullName: data.full_name, email: data.email || '' });
        setLoading(false);
      });
  }, []);

  const updateProfile = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setMessage({ type: 'success', text: 'Profile updated successfully' });
    } else {
      const err = await res.json();
      setMessage({ type: 'danger', text: err.error });
    }
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setMessage({ type: 'danger', text: 'Passwords do not match' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      return;
    }
    const res = await fetch('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword }),
    });
    if (res.ok) {
      setMessage({ type: 'success', text: 'Password changed successfully' });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } else {
      const err = await res.json();
      setMessage({ type: 'danger', text: err.error });
    }
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  if (loading) return <div className="loading-page"><div className="spinner"></div></div>;

  return (
    <>
      {message.text && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      <div className="row g-4">
        <div className="col-md-6">
          <div className="card">
            <div className="card-header"><h5><i className="fas fa-user me-2"></i>Profile Information</h5></div>
            <div className="card-body">
              <div className="mb-3">
                <label className="form-label">Username</label>
                <input type="text" className="form-control" value={profile?.username || ''} disabled style={{ opacity: 0.6 }} />
              </div>
              <div className="mb-3">
                <label className="form-label">Role</label>
                <input type="text" className="form-control" value={profile?.role || ''} disabled style={{ opacity: 0.6 }} />
              </div>
              <form onSubmit={updateProfile}>
                <div className="mb-3">
                  <label className="form-label">Full Name</label>
                  <input type="text" className="form-control" value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-control" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                </div>
                <button type="submit" className="btn btn-primary"><i className="fas fa-save me-2"></i>Update Profile</button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card">
            <div className="card-header"><h5><i className="fas fa-lock me-2"></i>Change Password</h5></div>
            <div className="card-body">
              <form onSubmit={changePassword}>
                <div className="mb-3">
                  <label className="form-label">Current Password</label>
                  <input type="password" className="form-control" value={pwForm.currentPassword} onChange={e => setPwForm({ ...pwForm, currentPassword: e.target.value })} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">New Password</label>
                  <input type="password" className="form-control" value={pwForm.newPassword} onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Confirm New Password</label>
                  <input type="password" className="form-control" value={pwForm.confirmPassword} onChange={e => setPwForm({ ...pwForm, confirmPassword: e.target.value })} required />
                </div>
                <button type="submit" className="btn btn-primary"><i className="fas fa-key me-2"></i>Change Password</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
