/**
 * GET /api/activity
 * Get recent activity feed entries
 * Query params:
 *   - limit: Number of entries to return (default: 10)
 */

import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { ActivityFeed, ApiResponse } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '10', 10);
    const userId = searchParams.get('userId') || '';
    const userRole = searchParams.get('userRole') || '';

    let activities: ActivityFeed[] = [];

    if (!userId || !userRole) {
      // No filter - return all activities (for admin/testing)
      activities = await query<ActivityFeed[]>(
        `SELECT 
          af.id,
          af.type,
          u.full_name as author,
          af.change_request_id,
          af.created_at
        FROM activity_feed af
        INNER JOIN users u ON af.author = u.username
        ORDER BY af.created_at DESC
        LIMIT ${limit}`,
        []
      );
    } else if (userRole === 'Manager') {
      // Managers see activity from their developers only  
      // Hardcode LIMIT to avoid MySQL prepared statement issues with LIMIT parameter
      activities = await query<ActivityFeed[]>(
        `SELECT 
          af.id,
          af.type,
          u.full_name as author,
          af.change_request_id,
          af.created_at
        FROM activity_feed af
        INNER JOIN users u ON af.author = u.username
        WHERE u.manager_id = ?
        ORDER BY af.created_at DESC
        LIMIT ${limit}`,
        [userId]
      );
    } else if (userRole === 'Senior Manager') {
      // Senior managers see activity from developers under their managers
      activities = await query<ActivityFeed[]>(
        `SELECT DISTINCT
          af.id,
          af.type,
          dev.full_name as author,
          af.change_request_id,
          af.created_at
        FROM activity_feed af
        INNER JOIN users dev ON af.author = dev.username
        INNER JOIN users mgr ON dev.manager_id = mgr.id
        WHERE mgr.senior_manager_id = ?
        ORDER BY af.created_at DESC
        LIMIT ${limit}`,
        [userId]
      );
    } else {
      // Developers see only their own activity
      activities = await query<ActivityFeed[]>(
        `SELECT 
          af.id,
          af.type,
          u.full_name as author,
          af.change_request_id,
          af.created_at
        FROM activity_feed af
        INNER JOIN users u ON af.author = u.username
        WHERE u.id = ?
        ORDER BY af.created_at DESC
        LIMIT ${limit}`,
        [userId]
      );
    }

    return NextResponse.json({
      success: true,
      data: activities,
    } as ApiResponse);
  } catch (error) {
    console.error('Get activity feed error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch activity feed',
      } as ApiResponse,
      { status: 500 }
    );
  }
}
