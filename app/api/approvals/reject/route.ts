/**
 * POST /api/approvals/reject
 * Reject a change request
 */

import { NextRequest, NextResponse } from 'next/server';
import { transaction, query } from '@/lib/db';
import { ApprovalRequestBody, ApiResponse } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { requestId, userId, comment } = body;
    const changeRequestId = requestId;
    const reviewerId = userId;

    // Validate input
    if (!changeRequestId || !reviewerId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Change request ID and reviewer ID are required',
        } as ApiResponse,
        { status: 400 }
      );
    }

    if (!comment || !comment.trim()) {
      return NextResponse.json(
        {
          success: false,
          error: 'Comment is required for rejection',
        } as ApiResponse,
        { status: 400 }
      );
    }

    // Verify change request exists and is pending
    const requests = await query<any[]>(
      'SELECT id, status FROM change_requests WHERE id = ?',
      [changeRequestId]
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

    if (requests[0].status !== 'Pending') {
      return NextResponse.json(
        {
          success: false,
          error: 'Change request is not pending',
        } as ApiResponse,
        { status: 400 }
      );
    }

    // Verify reviewer exists and is a manager
    const reviewers = await query<any[]>(
      'SELECT id, level FROM users WHERE id = ?',
      [reviewerId]
    );

    if (reviewers.length === 0 || reviewers[0].level !== 2) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid reviewer or insufficient permissions',
        } as ApiResponse,
        { status: 403 }
      );
    }

    // Perform rejection in transaction
    const result = await transaction(async (conn) => {
      // Generate approval ID
      const approvalId = `apv-${Date.now()}`;

      // Insert approval record with rejection
      await conn.execute(
        'INSERT INTO approvals (id, change_request_id, reviewer_id, reviewer_level, action, comment, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())',
        [approvalId, changeRequestId, reviewerId, reviewers[0].level, 'Rejected', comment]
      );

      // Update change request status
      await conn.execute(
        "UPDATE change_requests SET status = 'Rejected', updated_at = NOW() WHERE id = ?",
        [changeRequestId]
      );

      // Log to audit
      await conn.execute(
        'INSERT INTO audit_logs (user_id, action, resource_type, resource_id, details, created_at) VALUES (?, ?, ?, ?, ?, NOW())',
        [
          reviewerId,
          'REJECT_CHANGE_REQUEST',
          'change_request',
          changeRequestId,
          JSON.stringify({ comment }),
        ]
      );

      // Add to activity feed
      const reviewerName = await conn.execute(
        'SELECT username FROM users WHERE id = ?',
        [reviewerId]
      );
      const activityId = `act-${Date.now()}`;
      await conn.execute(
        'INSERT INTO activity_feed (id, type, author, change_request_id, created_at) VALUES (?, ?, ?, ?, NOW())',
        [
          activityId,
          'rejected',
          (reviewerName[0] as any)[0].username,
          changeRequestId,
        ]
      );

      return { approvalId };
    });

    return NextResponse.json({
      success: true,
      data: result,
      message: 'Change request rejected successfully',
    } as ApiResponse);
  } catch (error) {
    console.error('Reject request error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to reject change request',
      } as ApiResponse,
      { status: 500 }
    );
  }
}
