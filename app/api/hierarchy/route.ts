/**
 * GET /api/hierarchy
 * Get organizational hierarchy tree for a senior manager
 */

import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { ApiResponse } from '@/lib/types';

interface HierarchyNode {
  id: string;
  username: string;
  full_name: string;
  level: number;
  team_id: string | null;
  developer_count: number | null;
  children?: HierarchyNode[];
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

    // Fetch all managers under this senior manager
    const managers = await query<HierarchyNode[]>(
      `SELECT id, username, full_name, level, team_id, developer_count
       FROM users
       WHERE senior_manager_id = ? AND level = 2
       ORDER BY team_id, username`,
      [seniorManagerId]
    );

    // For each manager, fetch their developers
    const hierarchy: HierarchyNode[] = [];

    for (const manager of managers) {
      const developers = await query<HierarchyNode[]>(
        `SELECT id, username, full_name, level, team_id, developer_count
         FROM users
         WHERE manager_id = ? AND level = 1
         ORDER BY username`,
        [manager.id]
      );

      hierarchy.push({
        ...manager,
        children: developers,
      });
    }

    return NextResponse.json({
      success: true,
      data: hierarchy,
    } as ApiResponse);

  } catch (error) {
    console.error('Hierarchy fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' } as ApiResponse,
      { status: 500 }
    );
  }
}
