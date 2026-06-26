import { NextResponse } from 'next/server';
import { execute, queryOne } from '@/lib/db';

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const { username, fullName, email, role } = await request.json();

    if (!username || !fullName || !role) {
      return NextResponse.json({ error: 'Required fields missing' }, { status: 400 });
    }

    await execute(
      "UPDATE users SET username=?, full_name=?, email=?, role=? WHERE id=?",
      [username, fullName, email || null, role, id]
    );

    return NextResponse.json({ message: 'User updated' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'Username already exists' }, { status: 409 });
    }
    console.error('User PUT error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    await execute("DELETE FROM users WHERE id = ?", [id]);
    return NextResponse.json({ message: 'User deleted' });
  } catch (error) {
    console.error('User DELETE error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
