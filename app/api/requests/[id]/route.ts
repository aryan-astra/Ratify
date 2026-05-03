/**
 * GET /api/requests/[id]
 * Get single change request with complete details and approval history
 */

import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import {
  ChangeRequestFull,
  ApprovalWithReviewer,
  ConflictingRequestRow,
  ApiResponse,
} from '@/lib/types';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Get main change request details
    const requests = await query<any[]>(
      `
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
        u.full_name as author_name
      FROM change_requests cr
      INNER JOIN commits c ON cr.commit_id = c.id
      INNER JOIN users u ON cr.author_id = u.id
      WHERE cr.id = ?
    `,
      [id]
    );

    if (requests.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Change request not found',
        } as ApiResponse,
        { status: 404 }
      );
    }

    const changeRequest = requests[0];

    // Get file list
    const files = await query<{ file_path: string }[]>(
      'SELECT file_path FROM change_request_files WHERE change_request_id = ?',
      [id]
    );
    changeRequest.fileList = files.map((f) => f.file_path);

    // Get approval history
    const approvals = await query<any[]>(
      `
      SELECT 
        a.id,
        a.change_request_id,
        a.reviewer_id,
        a.action,
        a.comment,
        a.created_at,
        u.username as reviewerName
      FROM approvals a
      INNER JOIN users u ON a.reviewer_id = u.id
      WHERE a.change_request_id = ?
      ORDER BY a.created_at DESC
    `,
      [id]
    );

    changeRequest.approvals = approvals;

    // Conflicts detection disabled - stored procedure not implemented yet
    changeRequest.conflicts = [];

    return NextResponse.json({
      success: true,
      data: changeRequest as ChangeRequestFull,
    } as ApiResponse);
  } catch (error) {
    console.error('Get request details error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch change request details',
      } as ApiResponse,
      { status: 500 }
    );
  }
}
