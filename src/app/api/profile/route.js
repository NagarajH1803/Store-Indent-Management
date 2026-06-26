import { NextResponse } from 'next/server';
import { queryOne, execute } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { hashPassword, verifyPassword } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const user = await queryOne(
      "SELECT id, username, full_name, email, role, created_at FROM users WHERE id = ?",
      [session.userId]
    );
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    return NextResponse.json(user);
  } catch (error) {
    console.error('Profile GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { fullName, email, currentPassword, newPassword } = await request.json();

    if (fullName) {
      await execute("UPDATE users SET full_name = ?, email = ? WHERE id = ?", [fullName, email || null, session.userId]);
    }

    if (currentPassword && newPassword) {
      const user = await queryOne("SELECT password FROM users WHERE id = ?", [session.userId]);
      const isValid = await verifyPassword(currentPassword, user.password);
      if (!isValid) {
        return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 });
      }
      const hashedNew = await hashPassword(newPassword);
      await execute("UPDATE users SET password = ? WHERE id = ?", [hashedNew, session.userId]);
    }

    return NextResponse.json({ message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Profile PUT error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
