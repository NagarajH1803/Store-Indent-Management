'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

export default function DashboardLayout({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    fetch('/api/auth/session')
      .then(res => {
        if (!res.ok) throw new Error('Not authenticated');
        return res.json();
      })
      .then(data => {
        setUser(data);
        setLoading(false);
      })
      .catch(() => {
        router.push('/login');
      });
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="loading-page">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (!user) return null;

  const isActive = (path) => pathname === path ? 'active' : '';

  return (
    <>
      {/* Sidebar */}
      <nav className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">
            <i className="fas fa-store"></i>
          </div>
          <div>
            <h4>ShopMS</h4>
            <small>Management System</small>
          </div>
        </div>
        <ul className="sidebar-menu">
          <li className="menu-label">Navigation</li>

          {user.role === 'MANAGER' && (
            <>
              <li>
                <Link href="/dashboard" className={isActive('/dashboard')} id="nav-dashboard">
                  <i className="fas fa-chart-pie"></i> Dashboard
                </Link>
              </li>
              <li>
                <Link href="/products" className={isActive('/products')} id="nav-products">
                  <i className="fas fa-box"></i> Products
                </Link>
              </li>
              <li>
                <Link href="/categories" className={isActive('/categories')} id="nav-categories">
                  <i className="fas fa-tags"></i> Categories
                </Link>
              </li>
              <li>
                <Link href="/orders" className={isActive('/orders')} id="nav-orders">
                  <i className="fas fa-shopping-bag"></i> Orders
                </Link>
              </li>
              <li>
                <Link href="/users" className={isActive('/users')} id="nav-users">
                  <i className="fas fa-users"></i> Users
                </Link>
              </li>
            </>
          )}

          {user.role === 'SHOPKEEPER' && (
            <>
              <li>
                <Link href="/products" className={isActive('/products')} id="nav-shop">
                  <i className="fas fa-store"></i> Shop
                </Link>
              </li>
              <li>
                <Link href="/cart" className={isActive('/cart')} id="nav-cart">
                  <i className="fas fa-shopping-cart"></i> Cart
                </Link>
              </li>
              <li>
                <Link href="/orders" className={isActive('/orders')} id="nav-orders">
                  <i className="fas fa-receipt"></i> My Orders
                </Link>
              </li>
            </>
          )}

          <li className="menu-label" style={{ marginTop: '20px' }}>Account</li>
          <li>
            <Link href="/profile" className={isActive('/profile')} id="nav-profile">
              <i className="fas fa-user-cog"></i> Profile
            </Link>
          </li>
          <li>
            <a href="#" onClick={handleLogout} id="nav-logout">
              <i className="fas fa-sign-out-alt"></i> Logout
            </a>
          </li>
        </ul>
      </nav>

      {/* Main Content */}
      <div className="main-content">
        {/* Top Navbar */}
        <div className="top-navbar">
          <div className="page-title">
            {pathname === '/dashboard' && <>Dashboard<small>Sales overview and analytics</small></>}
            {pathname === '/products' && <>Products<small>{user.role === 'MANAGER' ? 'Manage your inventory' : 'Browse and add to cart'}</small></>}
            {pathname === '/categories' && <>Categories<small>Manage product categories</small></>}
            {pathname === '/orders' && <>Orders<small>{user.role === 'MANAGER' ? 'All orders overview' : 'Your order history'}</small></>}
            {pathname === '/users' && <>Users<small>Manage system users</small></>}
            {pathname === '/cart' && <>Cart<small>Your shopping cart</small></>}
            {pathname === '/profile' && <>Profile<small>Account settings</small></>}
          </div>
          <div className="user-menu">
            <div className="user-info">
              <div className="name">{user.fullName}</div>
              <div className="role">{user.role}</div>
            </div>
            <div className="user-avatar">
              {user.fullName?.charAt(0) || 'U'}
            </div>
          </div>
        </div>

        <div className="content-wrapper">
          {children}
        </div>
      </div>
    </>
  );
}
