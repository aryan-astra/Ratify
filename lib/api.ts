/**
 * API Client for Ratify Backend
 * Provides functions to interact with backend endpoints
 */

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000';

export interface LoginRequest {
  username: string;
}

export interface LoginResponse {
  success: boolean;
  user?: {
    id: string;
    username: string;
    email: string | null;
    role: 'Developer' | 'Manager';
  };
  error?: string;
}

export interface ApprovalRequest {
  requestId: string;
  userId: string;
  comment?: string;
}

export interface ApprovalResponse {
  success: boolean;
  message?: string;
  error?: string;
}

/**
 * Login user
 */
export async function login(username: string): Promise<LoginResponse> {
  try {
    const response = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username }),
    });
    return await response.json();
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Login failed',
    };
  }
}

/**
 * Fetch all change requests with optional filters
 */
export async function getChangeRequests(userId?: string, status?: string, managerId?: string) {
  try {
    const params = new URLSearchParams();
    if (userId) params.append('userId', userId);
    if (status) params.append('status', status);
    if (managerId) params.append('managerId', managerId);
    
    const response = await fetch(`${API_BASE}/api/requests?${params}`);
    if (!response.ok) throw new Error('Failed to fetch requests');
    return await response.json();
  } catch (error) {
    console.error('Error fetching requests:', error);
    return { success: false, data: [], error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

/**
 * Fetch a single change request by ID
 */
export async function getChangeRequest(id: string) {
  try {
    const response = await fetch(`${API_BASE}/api/requests/${id}`);
    if (!response.ok) throw new Error('Failed to fetch request');
    return await response.json();
  } catch (error) {
    console.error('Error fetching request:', error);
    return { success: false, data: null, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

/**
 * Approve a change request
 */
export async function approveRequest(
  requestId: string,
  userId: string,
  comment?: string
): Promise<ApprovalResponse> {
  try {
    const response = await fetch(`${API_BASE}/api/approvals/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestId, userId, comment }),
    });
    return await response.json();
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Approval failed',
    };
  }
}

/**
 * Reject a change request
 */
export async function rejectRequest(
  requestId: string,
  userId: string,
  comment: string
): Promise<ApprovalResponse> {
  try {
    const response = await fetch(`${API_BASE}/api/approvals/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestId, userId, comment }),
    });
    return await response.json();
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Rejection failed',
    };
  }
}

/**
 * Fetch activity feed
 */
export async function getActivityFeed(limit: number = 10, userId?: string, userRole?: string) {
  try {
    const params = new URLSearchParams();
    params.append('limit', limit.toString());
    if (userId) params.append('userId', userId);
    if (userRole) params.append('userRole', userRole);
    
    const response = await fetch(`${API_BASE}/api/activity?${params}`);
    if (!response.ok) throw new Error('Failed to fetch activity');
    return await response.json();
  } catch (error) {
    console.error('Error fetching activity:', error);
    return { success: false, data: [], error: error instanceof Error ? error.message : 'Unknown error' };
  }
}
