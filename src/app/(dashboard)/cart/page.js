'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CartPage() {
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [placing, setPlacing] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const saved = localStorage.getItem('shopms_cart');
    if (saved) setCart(JSON.parse(saved));
  }, []);

  const saveCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem('shopms_cart', JSON.stringify(newCart));
  };

  const updateQty = (productId, qty) => {
    if (qty < 1) return removeItem(productId);
    saveCart(cart.map(c => c.productId === productId ? { ...c, quantity: qty } : c));
  };

  const removeItem = (productId) => {
    saveCart(cart.filter(c => c.productId !== productId));
  };

  const totalAmount = cart.reduce((sum, c) => sum + c.unitPrice * c.quantity, 0);
  const totalItems = cart.reduce((sum, c) => sum + c.quantity, 0);

  const placeOrder = async () => {
    if (cart.length === 0) return;
    setPlacing(true);

    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: customerName || 'Walk-in Customer',
        customerPhone,
        items: cart,
      }),
    });

    const data = await res.json();
    if (res.ok) {
      localStorage.removeItem('shopms_cart');
      setCart([]);
      setMessage({ type: 'success', text: data.message });
      setTimeout(() => router.push('/orders'), 1500);
    } else {
      setMessage({ type: 'danger', text: data.error });
      setPlacing(false);
    }
  };

  const formatCurrency = (val) => '₹' + Number(val).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <>
      {message.text && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      <div className="row g-4">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <h5><i className="fas fa-shopping-cart me-2"></i>Cart Items ({totalItems})</h5>
              {cart.length > 0 && (
                <button className="btn btn-sm btn-danger" onClick={() => { saveCart([]); }}>
                  <i className="fas fa-trash"></i> Clear Cart
                </button>
              )}
            </div>
            <div className="card-body p-0">
              <table className="table">
                <thead>
                  <tr><th>Product</th><th>Price</th><th>Qty</th><th>Subtotal</th><th></th></tr>
                </thead>
                <tbody>
                  {cart.map(item => (
                    <tr key={item.productId}>
                      <td><strong>{item.productName}</strong></td>
                      <td>{formatCurrency(item.unitPrice)}</td>
                      <td>
                        <div className="d-flex items-center gap-2">
                          <button className="btn btn-sm btn-secondary" onClick={() => updateQty(item.productId, item.quantity - 1)}>-</button>
                          <span style={{ minWidth: '30px', textAlign: 'center' }}>{item.quantity}</span>
                          <button className="btn btn-sm btn-secondary" onClick={() => updateQty(item.productId, item.quantity + 1)}>+</button>
                        </div>
                      </td>
                      <td><strong>{formatCurrency(item.unitPrice * item.quantity)}</strong></td>
                      <td>
                        <button className="btn btn-sm btn-danger" onClick={() => removeItem(item.productId)}>
                          <i className="fas fa-times"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {cart.length === 0 && (
                    <tr><td colSpan="5" className="text-center text-muted py-4">
                      <i className="fas fa-shopping-cart" style={{ fontSize: '36px', marginBottom: '12px', display: 'block' }}></i>
                      Your cart is empty
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="cart-summary">
            <h5><i className="fas fa-receipt me-2"></i>Order Summary</h5>
            <div className="summary-row"><span>Items</span><span>{totalItems}</span></div>
            <div className="summary-row"><span>Subtotal</span><span>{formatCurrency(totalAmount)}</span></div>
            <div className="summary-total"><span>Total</span><span>{formatCurrency(totalAmount)}</span></div>

            <div className="mt-4">
              <div className="mb-3">
                <label className="form-label">Customer Name</label>
                <input type="text" className="form-control" value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Walk-in Customer" />
              </div>
              <div className="mb-3">
                <label className="form-label">Phone (optional)</label>
                <input type="text" className="form-control" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} placeholder="Phone number" />
              </div>
              <button className="btn btn-success" style={{ width: '100%' }} onClick={placeOrder} disabled={cart.length === 0 || placing}>
                {placing ? <><i className="fas fa-spinner fa-spin"></i> Placing Order...</> : <><i className="fas fa-check"></i> Place Order</>}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
