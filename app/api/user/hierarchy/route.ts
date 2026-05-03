/**
 * GET /api/user/hierarchy
 * Get manager and senior manager info for a user
 */

import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { ApiResponse } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('user_id');

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' } as ApiResponse,
        { status: 400 }
      );
    }

    // Get user with their manager and senior manager info
    const users = await query<any[]>(
      `SELECT 
        u.id,
        u.username,
        u.full_name,
        u.level,
        u.team_id,
        m.id as manager_id,
        m.username as manager_username,
        m.full_name as manager_name,
        sm.id as senior_manager_id,
        sm.username as senior_manager_username,
        sm.full_name as senior_manager_name
       FROM users u
       LEFT JOIN users m ON u.manager_id = m.id
       LEFT JOIN users sm ON u.senior_manager_id = sm.id
       WHERE u.id = ?`,
      [userId]
    );

    if (users.length === 0) {
      return NextResponse.json(
        { success: false, error: 'User not found' } as ApiResponse,
        { status: 404 }
      );
    }

    const user = users[0];

    return NextResponse.json({
      success: true,
      data: {
        username: user.username,
        full_name: user.full_name,
        level: user.level,
        team_id: user.team_id,
        manager: user.manager_id ? {
          id: user.manager_id,
          username: user.manager_username,
          name: user.manager_name,
        } : null,
        senior_manager: user.senior_manager_id ? {
          id: user.senior_manager_id,
          username: user.senior_manager_username,
          name: user.senior_manager_name,
        } : null,
      },
    } as ApiResponse);

  } catch (error) {
    console.error('Hierarchy fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' } as ApiResponse,
      { status: 500 }
    );
  }
}
