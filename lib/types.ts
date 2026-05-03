/**
 * Database Types (3-Tier Hierarchy)
 * TypeScript interfaces matching the MySQL database schema
 */

export type UserLevel = 1 | 2 | 3; // 1=Developer, 2=Manager, 3=Senior Manager
export type UserRole = 'Developer' | 'Manager' | 'Senior Manager';

export function getUserRole(level: UserLevel): UserRole {
  switch (level) {
    case 1: return 'Developer';
    case 2: return 'Manager';
    case 3: return 'Senior Manager';
    default: return 'Developer';
  }
}

export function getLevelFromRole(role: UserRole): UserLevel {
  switch (role) {
    case 'Developer': return 1;
    case 'Manager': return 2;
    case 'Senior Manager': return 3;
  }
}

export interface User {
  id: string;
  username: string;
  email: string | null;
  full_name: string;
  level: UserLevel;
  manager_id: string | null;
  senior_manager_id: string | null;
  team_id: string | null;
  developer_count: number;
  created_at: Date;
  updated_at: Date;
}

export interface Commit {
  id: number;
  commit_hash: string;
  author_id: string;
  commit_message: string;
  branch: string;
  files_changed: number;
  committed_at: Date;
  created_at: Date;
}

export type ChangeRequestStatus = 'Pending' | 'Approved' | 'Rejected' | 'Merged' | 'Conflict' | 'Awaiting Senior Approval';
export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export interface ChangeRequest {
  id: string;
  commit_id: number;
  author_id: string;
  risk_level: RiskLevel;
  status: ChangeRequestStatus;
  requires_senior_approval: boolean;
  submitted_at: Date;
  updated_at: Date;
}

export interface ChangeRequestFile {
  id: number;
  change_request_id: string;
  file_path: string;
  created_at: Date;
}

export type ApprovalAction = 'Approved' | 'Rejected';

export interface Approval {
  id: string;
  change_request_id: string;
  reviewer_id: string;
  reviewer_level: UserLevel;
  action: ApprovalAction;
  comment: string | null;
  created_at: Date;
}

export interface MergeStatus {
  id: number;
  change_request_id: string;
  merged_by: string | null;
  merge_hash: string | null;
  merged_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export type ResourceType = 'user' | 'commit' | 'change_request' | 'approval' | 'merge';

export interface AuditLog {
  id: number;
  user_id: string | null;
  action: string;
  resource_type: ResourceType;
  resource_id: string;
  details: any;
  ip_address: string | null;
  user_agent: string | null;
  created_at: Date;
}

export type ActivityType = 'submitted' | 'approved' | 'rejected' | 'senior_approved' | 'merged';

export interface ActivityFeed {
  id: string;
  type: ActivityType;
  author: string;
  change_request_id: string;
  created_at: Date;
}

// =====================================================
// Extended types for API responses
// =====================================================

export interface ChangeRequestWithDetails extends ChangeRequest {
  commit_hash: string;
  commit_message: string;
  branch: string;
  files_changed: number;
  author: string;
  manager_id: string | null;
  team_id: string | null;
  manager_username: string | null;
  manager_full_name: string | null;
  fileList?: string[];
}

export interface ApprovalWithReviewer extends Approval {
  reviewerName: string;
}

export interface ChangeRequestFull {
  id: string;
  commit_id: number;
  commit_hash: string;
  commit_message: string;
  branch: string;
  files_changed: number;
  author: string;
  author_id: string;
  risk_level: RiskLevel;
  status: ChangeRequestStatus;
  submitted_at: Date;
  updated_at: Date;
  fileList: string[];
  approvals: ApprovalWithReviewer[];
}

// =====================================================
// API Request/Response types
// =====================================================

export interface LoginRequest {
  username: string;
  role: UserRole;
}

export interface LoginResponse {
  success: boolean;
  user?: {
    id: string;
    username: string;
    role: UserRole;
  };
  error?: string;
}

export interface SubmitChangeRequestBody {
  commitHash: string;
  commitMessage: string;
  branch: string;
  filesChanged: number;
  fileList: string[];
  riskLevel: RiskLevel;
  authorId: string;
}

export interface ApprovalRequestBody {
  changeRequestId: string;
  reviewerId: string;
  action: ApprovalAction;
  comment?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// =====================================================
// Query result types
// =====================================================

export interface PendingRequestRow {
  id: string;
  commit_id: number;
  author_id: string;
  author: string;
  commit_hash: string;
  commit_message: string;
  branch: string;
  files_changed: number;
  risk_level: RiskLevel;
  status: ChangeRequestStatus;
  submitted_at: Date;
  hours_pending: number;
}

export interface ChangeRequestDetailRow {
  request_id: string;
  commit_id: number;
  author_id: string;
  author: string;
  commit_hash: string;
  commit_message: string;
  branch: string;
  files_changed: number;
  risk_level: RiskLevel;
  status: ChangeRequestStatus;
  submitted_at: Date;
  updated_at: Date;
  approval_id: string | null;
  reviewer_id: string | null;
  reviewer: string | null;
  action: ApprovalAction | null;
  approval_comment: string | null;
  approval_date: Date | null;
}

export interface ConflictingRequestRow {
  id: string;
  commit_id: number;
  commit_hash: string;
  commit_message: string;
  author: string;
  status: ChangeRequestStatus;
  conflicting_files: string;
}
