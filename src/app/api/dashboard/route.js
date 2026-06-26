import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';

export async function GET() {
  try {
    // Total sales
    const salesRow = await queryOne("SELECT COALESCE(SUM(total_amount), 0) AS total FROM orders WHERE status = 'COMPLETED'");
    const totalSales = salesRow?.total || 0;

    // Total orders
    const ordersRow = await queryOne("SELECT COUNT(*) AS total FROM orders");
    const totalOrders = ordersRow?.total || 0;

    // Total products and low stock
    const products = await query("SELECT stock FROM products");
    const totalProducts = products.length;
    const lowStockCount = products.filter(p => p.stock < 10).length;

    // Monthly sales (last 12 months)
    const monthlySales = await query(
      "SELECT DATE_FORMAT(order_date, '%Y-%m') AS month, SUM(total_amount) AS total " +
      "FROM orders WHERE status='COMPLETED' GROUP BY month ORDER BY month DESC LIMIT 12"
    );

    // Top 5 products
    const topProducts = await query(
      "SELECT p.name, SUM(oi.quantity) AS totalQty, SUM(oi.quantity * oi.unit_price) AS totalRevenue " +
      "FROM order_items oi JOIN products p ON oi.product_id = p.id " +
      "JOIN orders o ON oi.order_id = o.id WHERE o.status='COMPLETED' " +
      "GROUP BY p.id, p.name ORDER BY totalQty DESC LIMIT 5"
    );

    return NextResponse.json({
      totalSales,
      totalOrders,
      totalProducts,
      lowStockCount,
      monthlySales: monthlySales.reverse(),
      topProducts,
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
