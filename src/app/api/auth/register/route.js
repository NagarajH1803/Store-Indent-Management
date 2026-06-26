import { NextResponse } from 'next/server';
import { execute } from '@/lib/db';
import { hashPassword } from '@/lib/auth';

export async function POST(request) {
  try {
    const { username, password, fullName, email, role } = await request.json();

    if (!username || !password || !fullName || !role) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    if (role !== 'MANAGER' && role !== 'SHOPKEEPER') {
      return NextResponse.json({ error: 'Invalid role selected' }, { status: 400 });
    }

    const hashedPassword = await hashPassword(password);
    const result = await execute(
      "INSERT INTO users (username, password, full_name, email, role) VALUES (?, ?, ?, ?, ?)",
      [username, hashedPassword, fullName, email || null, role]
    );

    return NextResponse.json({ id: result.insertId, message: 'Registration successful! Please login.' }, { status: 201 });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'Username already exists' }, { status: 409 });
    }
    console.error('Registration API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
