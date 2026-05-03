/**
 * GET /api/senior-manager/stats
 * Get dashboard statistics for senior manager
 */

import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { ApiResponse } from '@/lib/types';

interface DashboardStats {
  total_managers: number;
  total_developers: number;
  total_teams: number;
  pending_requests: number;
  high_risk_pending: number;
  awaiting_senior_approval: number;
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const seniorManagerId = searchParams.get('senior_manager_id');

    if (!seniorManagerId) {
      return NextResponse.json(
        { success: false, error: 'Senior manager ID is required' } as ApiResponse,
        { status: 400 }
      );
    }

    // Count managers
    const managerCount = await query<{ count: number }[]>(
      'SELECT COUNT(*) as count FROM users WHERE senior_manager_id = ? AND level = 2',
      [seniorManagerId]
    );

    // Count developers
    const developerCount = await query<{ count: number }[]>(
      'SELECT COUNT(*) as count FROM users WHERE senior_manager_id = ? AND level = 1',
      [seniorManagerId]
    );

    // Count unique teams
    const teamCount = await query<{ count: number }[]>(
      'SELECT COUNT(DISTINCT team_id) as count FROM users WHERE senior_manager_id = ? AND level = 2',
      [seniorManagerId]
    );

    // Count pending requests (from developers under this senior manager)
    const pendingCount = await query<{ count: number }[]>(
      `SELECT COUNT(*) as count 
       FROM change_requests cr
       JOIN commits c ON cr.commit_id = c.id
       JOIN users u ON c.author_id = u.id
       WHERE u.senior_manager_id = ? AND cr.status = 'Pending'`,
      [seniorManagerId]
    );

    // Count high/critical risk pending requests
    const highRiskCount = await query<{ count: number }[]>(
      `SELECT COUNT(*) as count 
       FROM change_requests cr
       JOIN commits c ON cr.commit_id = c.id
       JOIN users u ON c.author_id = u.id
       WHERE u.senior_manager_id = ? 
       AND cr.status = 'Pending'
       AND cr.risk_level IN ('High', 'Critical')`,
      [seniorManagerId]
    );

    // Count requests awaiting senior approval
    const awaitingSeniorCount = await query<{ count: number }[]>(
      `SELECT COUNT(*) as count 
       FROM change_requests cr
       JOIN commits c ON cr.commit_id = c.id
       JOIN users u ON c.author_id = u.id
       WHERE u.senior_manager_id = ? 
       AND cr.status = 'Awaiting Senior Approval'`,
      [seniorManagerId]
    );

    const stats: DashboardStats = {
      total_managers: managerCount[0].count,
      total_developers: developerCount[0].count,
      total_teams: teamCount[0].count,
      pending_requests: pendingCount[0].count,
      high_risk_pending: highRiskCount[0].count,
      awaiting_senior_approval: awaitingSeniorCount[0].count,
    };

    return NextResponse.json({
      success: true,
      data: stats,
    } as ApiResponse);

  } catch (error) {
    console.error('Stats fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' } as ApiResponse,
      { status: 500 }
    );
  }
}
