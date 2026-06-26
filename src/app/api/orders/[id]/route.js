import { NextResponse } from 'next/server';
import { queryOne, query, execute } from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const order = await queryOne(
      "SELECT o.*, u.full_name AS shopkeeper_name FROM orders o JOIN users u ON o.user_id = u.id WHERE o.id = ?",
      [id]
    );
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }
    order.items = await query(
      "SELECT oi.*, p.name AS product_name FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?",
      [id]
    );
    return NextResponse.json(order);
  } catch (error) {
    console.error('Order GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const { status } = await request.json();
    await execute("UPDATE orders SET status = ? WHERE id = ?", [status, id]);
    return NextResponse.json({ message: 'Order status updated' });
  } catch (error) {
    console.error('Order PUT error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
