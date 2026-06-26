import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    if (!startDate || !endDate) {
      return NextResponse.json({ error: 'startDate and endDate required' }, { status: 400 });
    }

    const data = await query(
      "SELECT DATE(order_date) AS sale_date, COUNT(*) AS order_count, SUM(total_amount) AS total " +
      "FROM orders WHERE status='COMPLETED' AND DATE(order_date) BETWEEN ? AND ? " +
      "GROUP BY sale_date ORDER BY sale_date",
      [startDate, endDate]
    );

    return NextResponse.json(data);
  } catch (error) {
    console.error('Reports error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
