/**
 * GET /api/requests
 * Get change requests (filtered by user/role)
 * Query params:
 *   - userId: Filter by author (for developers)
 *   - status: Filter by status (for managers)
 */

import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { ChangeRequestWithDetails, ApiResponse } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');
    const status = searchParams.get('status');
    const managerId = searchParams.get('managerId');
    const role = searchParams.get('role');

    let sql = `
      SELECT 
        cr.id,
        cr.commit_id,
        cr.author_id,
        cr.risk_level,
        cr.status,
        cr.submitted_at,
        cr.updated_at,
        cr.requires_senior_approval,
        c.commit_hash,
        c.commit_message,
        c.branch,
        c.files_changed,
        u.username as author,
        u.manager_id,
        u.team_id,
        mgr.username as manager_username,
        mgr.full_name as manager_full_name
      FROM change_requests cr
      INNER JOIN commits c ON cr.commit_id = c.id
      INNER JOIN users u ON cr.author_id = u.id
      LEFT JOIN users mgr ON u.manager_id = mgr.id
    `;

    const params: any[] = [];
    const conditions: string[] = [];

    // Filter by user (for developers viewing their own requests)
    if (userId) {
      conditions.push('cr.author_id = ?');
      params.push(userId);
    }

    // Filter by manager (for managers viewing requests from their team)
    if (managerId) {
      conditions.push('u.manager_id = ?');
      params.push(managerId);
    }

    // Filter by status (for managers viewing pending requests)
    if (status) {
      conditions.push('cr.status = ?');
      params.push(status);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY cr.submitted_at DESC';

    const requests = await query<ChangeRequestWithDetails[]>(sql, params);

    // Get file lists for each request
    for (const req of requests) {
      const files = await query<{ file_path: string }[]>(
        'SELECT file_path FROM change_request_files WHERE change_request_id = ?',
        [req.id]
      );
      req.fileList = files.map((f) => f.file_path);
    }

    return NextResponse.json({
      success: true,
      data: requests,
    } as ApiResponse);
  } catch (error) {
    console.error('Get requests error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch change requests',
      } as ApiResponse,
      { status: 500 }
    );
  }
}
