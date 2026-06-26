import { NextResponse } from 'next/server';
import { query, execute } from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const keyword = searchParams.get('keyword');
    const categoryId = searchParams.get('category');

    let sql = "SELECT p.*, c.name AS category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE 1=1";
    const params = [];

    if (keyword) {
      sql += " AND (p.name LIKE ? OR p.description LIKE ?)";
      params.push(`%${keyword}%`, `%${keyword}%`);
    }
    if (categoryId && parseInt(categoryId) > 0) {
      sql += " AND p.category_id = ?";
      params.push(parseInt(categoryId));
    }
    sql += " ORDER BY p.created_at DESC";

    const products = await query(sql, params);
    return NextResponse.json(products);
  } catch (error) {
    console.error('Products GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, description, price, stock, categoryId, imageUrl } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Product name is required' }, { status: 400 });
    }
    if (!price || price <= 0) {
      return NextResponse.json({ error: 'Price must be greater than zero' }, { status: 400 });
    }

    const result = await execute(
      "INSERT INTO products (name, description, price, stock, category_id, image_url) VALUES (?, ?, ?, ?, ?, ?)",
      [name.trim(), description || null, price, stock || 0, categoryId > 0 ? categoryId : null, imageUrl || null]
    );

    return NextResponse.json({ id: result.insertId, message: 'Product added successfully' }, { status: 201 });
  } catch (error) {
    console.error('Products POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
