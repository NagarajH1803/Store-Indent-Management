'use client';

import { useState, useEffect, useRef } from 'react';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const salesChartRef = useRef(null);
  const topProductsChartRef = useRef(null);
  const salesChartInstance = useRef(null);
  const topProductsChartInstance = useRef(null);

  useEffect(() => {
    fetch('/api/dashboard')
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!data) return;

    const loadChart = async () => {
      const { Chart, registerables } = await import('chart.js');
      Chart.register(...registerables);

      Chart.defaults.color = '#9B9484';
      Chart.defaults.borderColor = 'rgba(212,175,55,0.1)';

      // Destroy existing charts
      if (salesChartInstance.current) salesChartInstance.current.destroy();
      if (topProductsChartInstance.current) topProductsChartInstance.current.destroy();

      // Sales Chart
      if (salesChartRef.current) {
        const monthlyLabels = data.monthlySales.map(ms => ms.month);
        const monthlyData = data.monthlySales.map(ms => ms.total);

        salesChartInstance.current = new Chart(salesChartRef.current, {
          type: 'line',
          data: {
            labels: monthlyLabels.length > 0 ? monthlyLabels : ['No Data'],
            datasets: [{
              label: 'Sales (Rs.)',
              data: monthlyData.length > 0 ? monthlyData : [0],
              borderColor: '#D4AF37',
              backgroundColor: 'rgba(212,175,55,0.08)',
              fill: true, tension: 0.4, borderWidth: 2.5,
              pointBackgroundColor: '#D4AF37', pointBorderColor: '#0A0A0A',
              pointBorderWidth: 2, pointRadius: 5
            }]
          },
          options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              y: { beginAtZero: true, grid: { color: 'rgba(212,175,55,0.06)' }, ticks: { color: '#9B9484' } },
              x: { grid: { display: false }, ticks: { color: '#9B9484' } }
            }
          }
        });
      }

      // Top Products Chart
      if (topProductsChartRef.current) {
        const tpLabels = data.topProducts.map(tp => tp.name);
        const tpData = data.topProducts.map(tp => tp.totalQty);
        const bgColors = ['#D4AF37', '#C17F59', '#4CAF7D', '#E8A838', '#D94F4F'];

        topProductsChartInstance.current = new Chart(topProductsChartRef.current, {
          type: 'doughnut',
          data: {
            labels: tpLabels.length > 0 ? tpLabels : ['No Data'],
            datasets: [{
              data: tpData.length > 0 ? tpData : [1],
              backgroundColor: bgColors, borderWidth: 0,
              borderColor: '#181818'
            }]
          },
          options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
              legend: { position: 'bottom', labels: { padding: 14, usePointStyle: true, font: { size: 11, family: 'DM Sans' }, color: '#9B9484' } }
            }
          }
        });
      }
    };

    loadChart();

    return () => {
      if (salesChartInstance.current) salesChartInstance.current.destroy();
      if (topProductsChartInstance.current) topProductsChartInstance.current.destroy();
    };
  }, [data]);

  if (loading) {
    return <div className="loading-page"><div className="spinner"></div><p>Loading dashboard...</p></div>;
  }

  if (!data) {
    return <div className="alert alert-danger">Failed to load dashboard data</div>;
  }

  const formatCurrency = (val) => '₹' + Number(val).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <>
      {/* Stat Cards */}
      <div className="row g-4 mb-4">
        <div className="col-md-3">
          <div className="stat-card">
            <div className="stat-icon primary"><i className="fas fa-indian-rupee-sign"></i></div>
            <div className="stat-value">{formatCurrency(data.totalSales)}</div>
            <div className="stat-label">Total Sales</div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="stat-card">
            <div className="stat-icon success"><i className="fas fa-shopping-bag"></i></div>
            <div className="stat-value">{data.totalOrders}</div>
            <div className="stat-label">Total Orders</div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="stat-card">
            <div className="stat-icon warning"><i className="fas fa-box"></i></div>
            <div className="stat-value">{data.totalProducts}</div>
            <div className="stat-label">Total Products</div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="stat-card">
            <div className="stat-icon danger"><i className="fas fa-exclamation-triangle"></i></div>
            <div className="stat-value">{data.lowStockCount}</div>
            <div className="stat-label">Low Stock Items</div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="row g-4 mb-4">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header"><h5><i className="fas fa-chart-line me-2"></i>Monthly Sales</h5></div>
            <div className="card-body">
              <div className="chart-container"><canvas ref={salesChartRef}></canvas></div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card">
            <div className="card-header"><h5><i className="fas fa-trophy me-2"></i>Top Products</h5></div>
            <div className="card-body">
              <div className="chart-container"><canvas ref={topProductsChartRef}></canvas></div>
            </div>
          </div>
        </div>
      </div>

      {/* Top Products Table */}
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header"><h5><i className="fas fa-star me-2"></i>Best Selling Products</h5></div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Product Name</th>
                      <th>Qty Sold</th>
                      <th>Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.topProducts.length > 0 ? data.topProducts.map((tp, idx) => (
                      <tr key={idx}>
                        <td>{idx + 1}</td>
                        <td><strong>{tp.name}</strong></td>
                        <td>{tp.totalQty}</td>
                        <td><strong>{formatCurrency(tp.totalRevenue)}</strong></td>
                      </tr>
                    )) : (
                      <tr><td colSpan="4" className="text-center text-muted py-4">No sales data yet</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
