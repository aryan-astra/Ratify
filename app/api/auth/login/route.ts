/**
 * POST /api/auth/login
 * Authenticate user and create session
 */

import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { User, LoginRequest, ApiResponse, getUserRole } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body: LoginRequest = await request.json();
    const { username } = body;

    // Validate input
    if (!username || !username.trim()) {
      return NextResponse.json(
        {
          success: false,
          error: 'Username is required',
        } as ApiResponse,
        { status: 400 }
      );
    }

    // Find user by username only
    const users = await query<User[]>(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );

    if (users.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'User not found',
        } as ApiResponse,
        { status: 401 }
      );
    }

    const user = users[0];

    // Log successful login to audit
    await query(
      'INSERT INTO audit_logs (user_id, action, resource_type, resource_id, ip_address, created_at) VALUES (?, ?, ?, ?, ?, NOW())',
      [
        user.id,
        'LOGIN',
        'user',
        user.id,
        request.headers.get('x-forwarded-for') || 'unknown',
      ]
    );

    // Return user data (in production, you'd set a secure httpOnly cookie or JWT here)
    return NextResponse.json({
      success: true,
      data: {
        user: {
          id: user.id,
          username: user.username,
          role: getUserRole(user.level),
          level: user.level,
          full_name: user.full_name,
          manager_id: user.manager_id,
          senior_manager_id: user.senior_manager_id,
          team_id: user.team_id,
          developer_count: user.developer_count,
        },
      },
      message: 'Login successful',
    } as ApiResponse);
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
      } as ApiResponse,
      { status: 500 }
    );
  }
}
