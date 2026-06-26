import { NextResponse } from 'next/server';
import { execute } from '@/lib/db';

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const { name } = await request.json();
    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Category name is required' }, { status: 400 });
    }
    await execute("UPDATE categories SET name = ? WHERE id = ?", [name.trim(), id]);
    return NextResponse.json({ message: 'Category updated' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'Category already exists' }, { status: 409 });
    }
    console.error('Category PUT error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    await execute("DELETE FROM categories WHERE id = ?", [id]);
    return NextResponse.json({ message: 'Category deleted' });
  } catch (error) {
    console.error('Category DELETE error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
