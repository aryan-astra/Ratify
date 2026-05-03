/**
 * POST /api/auth/signup
 * Register new Manager or Developer with auto-assignment
 */

import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { User, ApiResponse, getUserRole } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

interface SignupRequest {
  username: string;
  full_name: string;
  role: 'Developer' | 'Manager';
}

export async function POST(request: NextRequest) {
  try {
    const body: SignupRequest = await request.json();
    const { username, full_name, role } = body;

    // Validate input
    if (!username || !username.trim()) {
      return NextResponse.json(
        { success: false, error: 'Username is required' } as ApiResponse,
        { status: 400 }
      );
    }

    if (!full_name || !full_name.trim()) {
      return NextResponse.json(
        { success: false, error: 'Full name is required' } as ApiResponse,
        { status: 400 }
      );
    }

    if (!role || !['Developer', 'Manager'].includes(role)) {
      return NextResponse.json(
        { success: false, error: 'Valid role is required (Developer or Manager)' } as ApiResponse,
        { status: 400 }
      );
    }

    // Check if username already exists
    const existingUsers = await query<User[]>(
      'SELECT id FROM users WHERE username = ?',
      [username]
    );

    if (existingUsers.length > 0) {
      return NextResponse.json(
        { success: false, error: 'Username already exists' } as ApiResponse,
        { status: 409 }
      );
    }

    const level = role === 'Developer' ? 1 : 2;
    const userId = uuidv4();

    if (level === 2) {
      // Manager signup - assign to senior manager with least managers
      const seniorManagers = await query<{ id: string; username: string; manager_count: number }[]>(
        `SELECT 
          sm.id, 
          sm.username,
          COUNT(m.id) as manager_count
         FROM users sm
         LEFT JOIN users m ON sm.id = m.senior_manager_id
         WHERE sm.level = 3
         GROUP BY sm.id, sm.username
         ORDER BY manager_count ASC
         LIMIT 1`
      );

      if (seniorManagers.length === 0) {
        return NextResponse.json(
          { success: false, error: 'No senior managers available' } as ApiResponse,
          { status: 500 }
        );
      }

      const assignedSeniorManager = seniorManagers[0];
      const teamId = `TEAM-${uuidv4().slice(0, 8).toUpperCase()}`;

      // Create manager user
      await query(
        `INSERT INTO users (id, username, full_name, level, senior_manager_id, team_id, developer_count, created_at) 
         VALUES (?, ?, ?, ?, ?, ?, 0, NOW())`,
        [userId, username, full_name, level, assignedSeniorManager.id, teamId]
      );

      // Log signup
      await query(
        'INSERT INTO audit_logs (user_id, action, resource_type, resource_id, ip_address, created_at) VALUES (?, ?, ?, ?, ?, NOW())',
        [userId, 'SIGNUP', 'user', userId, request.headers.get('x-forwarded-for') || 'unknown']
      );

      return NextResponse.json({
        success: true,
        data: {
          user: {
            id: userId,
            username,
            full_name,
            role: 'Manager',
            level: 2,
            senior_manager_id: assignedSeniorManager.id,
            team_id: teamId,
            developer_count: 0,
          },
        },
        message: 'Manager account created successfully',
      } as ApiResponse);

    } else {
      // Developer signup - auto-assign to manager with least developers
      const managers = await query<{ id: string; username: string; senior_manager_id: string; team_id: string; developer_count: number }[]>(
        `SELECT id, username, senior_manager_id, team_id, developer_count 
         FROM users 
         WHERE level = 2 
         ORDER BY developer_count ASC, created_at ASC 
         LIMIT 1`
      );

      if (managers.length === 0) {
        return NextResponse.json(
          { success: false, error: 'No managers available for assignment' } as ApiResponse,
          { status: 500 }
        );
      }

      const assignedManager = managers[0];

      // Create developer user
      await query(
        `INSERT INTO users (id, username, full_name, level, manager_id, senior_manager_id, team_id, created_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
        [
          userId, 
          username, 
          full_name, 
          level, 
          assignedManager.id, 
          assignedManager.senior_manager_id,
          assignedManager.team_id
        ]
      );

      // Update manager's developer count
      await query(
        'UPDATE users SET developer_count = developer_count + 1 WHERE id = ?',
        [assignedManager.id]
      );

      // Log signup
      await query(
        'INSERT INTO audit_logs (user_id, action, resource_type, resource_id, ip_address, created_at) VALUES (?, ?, ?, ?, ?, NOW())',
        [userId, 'SIGNUP', 'user', userId, request.headers.get('x-forwarded-for') || 'unknown']
      );

      return NextResponse.json({
        success: true,
        data: {
          user: {
            id: userId,
            username,
            full_name,
            role: 'Developer',
            level: 1,
            manager_id: assignedManager.id,
            senior_manager_id: assignedManager.senior_manager_id,
            team_id: assignedManager.team_id,
          },
        },
        message: `Developer account created and assigned to manager ${assignedManager.username}`,
      } as ApiResponse);
    }

  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' } as ApiResponse,
      { status: 500 }
    );
  }
}
