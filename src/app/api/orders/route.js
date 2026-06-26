import { NextResponse } from 'next/server';
import { query, execute } from '@/lib/db';
import { withTransaction } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET(request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let orders;
    if (session.role === 'MANAGER') {
      orders = await query(
        "SELECT o.*, u.full_name AS shopkeeper_name FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.order_date DESC"
      );
    } else {
      orders = await query(
        "SELECT o.*, u.full_name AS shopkeeper_name FROM orders o JOIN users u ON o.user_id = u.id WHERE o.user_id = ? ORDER BY o.order_date DESC",
        [session.userId]
      );
    }

    // Fetch items for each order
    for (const order of orders) {
      const items = await query(
        "SELECT oi.*, p.name AS product_name FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?",
        [order.id]
      );
      order.items = items;
    }

    return NextResponse.json(orders);
  } catch (error) {
    console.error('Orders GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { customerName, customerPhone, items } = await request.json();

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    const totalAmount = items.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);

    const orderId = await withTransaction(async (conn) => {
      // Deduct stock for each item
      for (const item of items) {
        const [result] = await conn.execute(
          "UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?",
          [item.quantity, item.productId, item.quantity]
        );
        if (result.affectedRows === 0) {
          throw new Error(`Insufficient stock for product: ${item.productName}`);
        }
      }

      // Insert order
      const [orderResult] = await conn.execute(
        "INSERT INTO orders (user_id, customer_name, customer_phone, total_amount, status) VALUES (?, ?, ?, ?, 'COMPLETED')",
        [session.userId, customerName || 'Walk-in Customer', customerPhone || null, totalAmount]
      );
      const newOrderId = orderResult.insertId;

      // Insert order items
      for (const item of items) {
        await conn.execute(
          "INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)",
          [newOrderId, item.productId, item.quantity, item.unitPrice]
        );
      }

      return newOrderId;
    });

    return NextResponse.json({ id: orderId, message: `Order #${orderId} placed successfully` }, { status: 201 });
  } catch (error) {
    console.error('Orders POST error:', error);
    if (error.message.includes('Insufficient stock')) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
