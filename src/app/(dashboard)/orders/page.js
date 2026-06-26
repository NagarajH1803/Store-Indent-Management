'use client';

import { useState, useEffect } from 'react';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/auth/session').then(r => r.json()),
      fetch('/api/orders').then(r => r.json()),
    ]).then(([userData, ordersData]) => {
      setUser(userData);
      setOrders(ordersData);
      setLoading(false);
    });
  }, []);

  const updateStatus = async (orderId, status) => {
    await fetch(`/api/orders/${orderId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    setOrders(orders.map(o => o.id === orderId ? { ...o, status } : o));
  };

  const downloadPDF = async (order) => {
    const { jsPDF } = await import('jspdf');
    const { default: autoTable } = await import('jspdf-autotable');
    
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('INVOICE', 105, 25, { align: 'center' });
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('Shop Management System', 105, 33, { align: 'center' });
    
    doc.setDrawColor(212, 175, 55);
    doc.setLineWidth(0.5);
    doc.line(20, 38, 190, 38);
    
    // Order details
    doc.setFontSize(11);
    doc.text(`Invoice #: ${order.id}`, 20, 48);
    doc.text(`Date: ${new Date(order.order_date).toLocaleDateString('en-IN')}`, 20, 55);
    doc.text(`Customer: ${order.customer_name}`, 20, 62);
    if (order.customer_phone) doc.text(`Phone: ${order.customer_phone}`, 20, 69);
    doc.text(`Status: ${order.status}`, 140, 48);
    
    // Items table
    const items = order.items.map((item, i) => [
      i + 1,
      item.product_name,
      item.quantity,
      `Rs.${Number(item.unit_price).toFixed(2)}`,
      `Rs.${(item.quantity * item.unit_price).toFixed(2)}`
    ]);
    
    autoTable(doc, {
      startY: 78,
      head: [['#', 'Product', 'Qty', 'Unit Price', 'Subtotal']],
      body: items,
      theme: 'grid',
      headStyles: { fillColor: [212, 175, 55], textColor: [10, 10, 10], fontStyle: 'bold' },
      styles: { fontSize: 10 },
    });
    
    // Total
    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(`Total: Rs.${Number(order.total_amount).toFixed(2)}`, 190, finalY, { align: 'right' });
    
    doc.save(`Invoice_${order.id}.pdf`);
  };

  const downloadQR = async (order) => {
    const QRCode = (await import('qrcode')).default;
    const qrData = `upi://pay?pa=shopms@upi&pn=ShopMS&am=${order.total_amount}&cu=INR&tn=Order_${order.id}`;
    const dataUrl = await QRCode.toDataURL(qrData, { width: 300, margin: 2, color: { dark: '#D4AF37', light: '#0A0A0A' } });
    
    const link = document.createElement('a');
    link.download = `QR_Order_${order.id}.png`;
    link.href = dataUrl;
    link.click();
  };

  const getStatusBadge = (status) => {
    const cls = status === 'COMPLETED' ? 'badge-completed' : status === 'PENDING' ? 'badge-pending' : 'badge-cancelled';
    return <span className={`badge-status ${cls}`}>{status}</span>;
  };

  const formatCurrency = (val) => '₹' + Number(val).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  if (loading) return <div className="loading-page"><div className="spinner"></div></div>;

  return (
    <div className="card">
      <div className="card-header">
        <h5><i className="fas fa-shopping-bag me-2"></i>Orders ({orders.length})</h5>
      </div>
      <div className="card-body p-0">
        <table className="table">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Customer</th>
              {user?.role === 'MANAGER' && <th>Shopkeeper</th>}
              <th>Date</th>
              <th>Total</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <>
                <tr key={order.id} style={{ cursor: 'pointer' }} onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}>
                  <td><strong>#{order.id}</strong></td>
                  <td>{order.customer_name}<br /><small className="text-muted">{order.customer_phone || ''}</small></td>
                  {user?.role === 'MANAGER' && <td>{order.shopkeeper_name}</td>}
                  <td>{new Date(order.order_date).toLocaleDateString('en-IN')}</td>
                  <td><strong>{formatCurrency(order.total_amount)}</strong></td>
                  <td>{getStatusBadge(order.status)}</td>
                  <td>
                    <div className="d-flex gap-2" onClick={e => e.stopPropagation()}>
                      <button className="btn btn-sm btn-primary" onClick={() => downloadPDF(order)} title="Download PDF">
                        <i className="fas fa-file-pdf"></i>
                      </button>
                      <button className="btn btn-sm btn-secondary" onClick={() => downloadQR(order)} title="Payment QR">
                        <i className="fas fa-qrcode"></i>
                      </button>
                      {user?.role === 'MANAGER' && order.status !== 'CANCELLED' && (
                        <select className="form-select" style={{ width: '130px', padding: '5px 10px', fontSize: '12px' }} value={order.status} onChange={e => updateStatus(order.id, e.target.value)}>
                          <option value="PENDING">Pending</option>
                          <option value="COMPLETED">Completed</option>
                          <option value="CANCELLED">Cancelled</option>
                        </select>
                      )}
                    </div>
                  </td>
                </tr>
                {expandedOrder === order.id && (
                  <tr key={`${order.id}-items`}>
                    <td colSpan={user?.role === 'MANAGER' ? 7 : 6} style={{ background: 'var(--surface-elevated)', padding: '16px 24px' }}>
                      <strong style={{ color: 'var(--gold)', marginBottom: '8px', display: 'block' }}>Order Items</strong>
                      <table className="table" style={{ marginBottom: 0 }}>
                        <thead><tr><th>Product</th><th>Qty</th><th>Unit Price</th><th>Subtotal</th></tr></thead>
                        <tbody>
                          {order.items?.map(item => (
                            <tr key={item.id}>
                              <td>{item.product_name}</td>
                              <td>{item.quantity}</td>
                              <td>{formatCurrency(item.unit_price)}</td>
                              <td><strong>{formatCurrency(item.quantity * item.unit_price)}</strong></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </td>
                  </tr>
                )}
              </>
            ))}
            {orders.length === 0 && <tr><td colSpan={user?.role === 'MANAGER' ? 7 : 6} className="text-center text-muted py-4">No orders yet</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
