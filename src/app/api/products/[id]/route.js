import { NextResponse } from 'next/server';
import { queryOne, execute } from '@/lib/db';

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, description, price, stock, categoryId, imageUrl } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Product name is required' }, { status: 400 });
    }

    const existing = await queryOne("SELECT * FROM products WHERE id = ?", [id]);
    if (!existing) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    await execute(
      "UPDATE products SET name=?, description=?, price=?, stock=?, category_id=?, image_url=? WHERE id=?",
      [name.trim(), description || null, price || existing.price, stock ?? existing.stock, categoryId > 0 ? categoryId : null, imageUrl || existing.image_url, id]
    );

    return NextResponse.json({ message: 'Product updated successfully' });
  } catch (error) {
    console.error('Product PUT error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    await execute("DELETE FROM products WHERE id = ?", [id]);
    return NextResponse.json({ message: 'Product deleted' });
  } catch (error) {
    console.error('Product DELETE error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
