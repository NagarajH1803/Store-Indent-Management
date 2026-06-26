import { NextResponse } from 'next/server';
import { query, queryOne, execute } from '@/lib/db';
import { verifyPassword, needsMigration, hashPassword, createToken, setSessionCookie } from '@/lib/auth';

export async function POST(request) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json({ error: 'Username and password are required' }, { status: 400 });
    }

    const user = await queryOne('SELECT * FROM users WHERE username = ?', [username]);

    if (!user) {
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
    }

    const isValid = await verifyPassword(password, user.password);
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
    }

    // Migrate legacy SHA-256 hash to bcrypt
    if (await needsMigration(user.password)) {
      const newHash = await hashPassword(password);
      await execute('UPDATE users SET password = ? WHERE id = ?', [newHash, user.id]);
    }

    const token = await createToken(user);
    await setSessionCookie(token);

    return NextResponse.json({
      user: {
        id: user.id,
        username: user.username,
        fullName: user.full_name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
