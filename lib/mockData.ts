export type UserRole = 'Developer' | 'Manager';

export interface User {
  id: string;
  username: string;
  role: UserRole;
}

export type ChangeRequestStatus = 'Pending' | 'Approved' | 'Rejected' | 'Merged' | 'Conflict';

export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export interface ChangeRequest {
  id: string;
  commitHash: string;
  commitMessage: string;
  author: string;
  authorId: string;
  filesChanged: number;
  fileList: string[];
  riskLevel: RiskLevel;
  status: ChangeRequestStatus;
  submittedAt: string;
  branch: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  action: string;
  username: string;
  changeRequestId?: string;
  details: string;
}

export interface ApprovalAction {
  id: string;
  changeRequestId: string;
  reviewerId: string;
  reviewerName: string;
  action: 'Approved' | 'Rejected';
  timestamp: string;
  comment?: string;
}

export const mockUsers: User[] = [
  { id: 'dev1', username: 'sarah.chen', role: 'Developer' },
  { id: 'dev2', username: 'james.kumar', role: 'Developer' },
  { id: 'dev3', username: 'alice.martinez', role: 'Developer' },
  { id: 'mgr1', username: 'robert.williams', role: 'Manager' },
  { id: 'mgr2', username: 'linda.thompson', role: 'Manager' },
];

export const mockChangeRequests: ChangeRequest[] = [
  {
    id: 'cr-001',
    commitHash: '3f8a9b2c',
    commitMessage: 'Implement user authentication middleware with JWT validation',
    author: 'sarah.chen',
    authorId: 'dev1',
    filesChanged: 3,
    fileList: ['src/middleware/auth.ts', 'src/utils/jwt.ts', 'src/types/auth.d.ts'],
    riskLevel: 'High',
    status: 'Pending',
    submittedAt: '2026-02-05T09:23:00Z',
    branch: 'feature/auth-middleware',
  },
  {
    id: 'cr-002',
    commitHash: '7d3c1e5a',
    commitMessage: 'Fix SQL injection vulnerability in query builder',
    author: 'james.kumar',
    authorId: 'dev2',
    filesChanged: 2,
    fileList: ['src/db/queryBuilder.ts', 'src/db/sanitize.ts'],
    riskLevel: 'Critical',
    status: 'Approved',
    submittedAt: '2026-02-05T08:15:00Z',
    branch: 'hotfix/sql-injection',
  },
  {
    id: 'cr-003',
    commitHash: 'a2bc4f7d',
    commitMessage: 'Update documentation for API endpoints',
    author: 'alice.martinez',
    authorId: 'dev3',
    filesChanged: 5,
    fileList: ['docs/api/users.md', 'docs/api/auth.md', 'docs/api/requests.md', 'docs/api/approvals.md', 'README.md'],
    riskLevel: 'Low',
    status: 'Merged',
    submittedAt: '2026-02-04T14:30:00Z',
    branch: 'docs/api-update',
  },
  {
    id: 'cr-004',
    commitHash: '9e2f5c8a',
    commitMessage: 'Refactor database connection pooling mechanism',
    author: 'sarah.chen',
    authorId: 'dev1',
    filesChanged: 4,
    fileList: ['src/db/pool.ts', 'src/db/connection.ts', 'src/config/database.ts', 'tests/db.test.ts'],
    riskLevel: 'Medium',
    status: 'Rejected',
    submittedAt: '2026-02-03T11:45:00Z',
    branch: 'refactor/db-pool',
  },
  {
    id: 'cr-005',
    commitHash: '1c7e9d3b',
    commitMessage: 'Add rate limiting to approval endpoints',
    author: 'james.kumar',
    authorId: 'dev2',
    filesChanged: 2,
    fileList: ['src/middleware/rateLimit.ts', 'src/routes/approvals.ts'],
    riskLevel: 'Medium',
    status: 'Pending',
    submittedAt: '2026-02-05T10:00:00Z',
    branch: 'feature/rate-limiting',
  },
  {
    id: 'cr-006',
    commitHash: '6f4a2e1d',
    commitMessage: 'Optimize database indexes for approval queries',
    author: 'alice.martinez',
    authorId: 'dev3',
    filesChanged: 1,
    fileList: ['migrations/007_add_approval_indexes.sql'],
    riskLevel: 'Low',
    status: 'Pending',
    submittedAt: '2026-02-05T07:30:00Z',
    branch: 'perf/approval-indexes',
  },
];

export const mockApprovalActions: ApprovalAction[] = [
  {
    id: 'apv-001',
    changeRequestId: 'cr-002',
    reviewerId: 'mgr1',
    reviewerName: 'robert.williams',
    action: 'Approved',
    timestamp: '2026-02-05T09:00:00Z',
    comment: 'Critical security fix. Approved for immediate merge.',
  },
  {
    id: 'apv-002',
    changeRequestId: 'cr-003',
    reviewerId: 'mgr2',
    reviewerName: 'linda.thompson',
    action: 'Approved',
    timestamp: '2026-02-04T15:00:00Z',
    comment: 'Documentation is comprehensive. Good work.',
  },
  {
    id: 'apv-003',
    changeRequestId: 'cr-004',
    reviewerId: 'mgr1',
    reviewerName: 'robert.williams',
    action: 'Rejected',
    timestamp: '2026-02-03T14:20:00Z',
    comment: 'Connection pooling changes require additional testing and review. Please add unit tests covering edge cases.',
  },
];

export function getChangeRequestsByUser(userId: string): ChangeRequest[] {
  return mockChangeRequests.filter(cr => cr.authorId === userId);
}

export function getPendingChangeRequests(): ChangeRequest[] {
  return mockChangeRequests.filter(cr => cr.status === 'Pending');
}

export function getChangeRequestById(id: string): ChangeRequest | undefined {
  return mockChangeRequests.find(cr => cr.id === id);
}

export function getApprovalHistory(changeRequestId: string): ApprovalAction[] {
  return mockApprovalActions.filter(action => action.changeRequestId === changeRequestId);
}

// SLA Tracking
const SLA_HOURS: Record<RiskLevel, number> = {
  'Critical': 2,
  'High': 8,
  'Medium': 24,
  'Low': 48,
};

export function getSLADeadline(changeRequest: ChangeRequest | any): Date {
  // Handle both camelCase and snake_case from database
  const submittedAt = changeRequest.submittedAt || changeRequest.submitted_at;
  const riskLevel = changeRequest.riskLevel || changeRequest.risk_level;
  
  if (!submittedAt || !riskLevel) {
    // Fallback to current time if data is missing
    return new Date();
  }
  
  const submitted = new Date(submittedAt);
  const slaHours = SLA_HOURS[riskLevel as RiskLevel] || 24;
  return new Date(submitted.getTime() + slaHours * 60 * 60 * 1000);
}

export function isOverdue(changeRequest: ChangeRequest | any): boolean {
  const status = changeRequest.status || changeRequest.Status;
  if (status !== 'Pending') return false;
  const deadline = getSLADeadline(changeRequest);
  return new Date() > deadline;
}

export function getTimeRemaining(changeRequest: ChangeRequest | any): string {
  const status = changeRequest.status || changeRequest.Status;
  if (status !== 'Pending') return '';
  const deadline = getSLADeadline(changeRequest);
  const now = new Date();
  const diffMs = deadline.getTime() - now.getTime();
  
  if (diffMs < 0) {
    const overdueMins = Math.abs(Math.floor(diffMs / (1000 * 60)));
    const overdueHours = Math.floor(overdueMins / 60);
    if (overdueHours > 0) return `Overdue by ${overdueHours}h`;
    return `Overdue by ${overdueMins}m`;
  }
  
  const remainingHours = Math.floor(diffMs / (1000 * 60 * 60));
  const remainingMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  
  if (remainingHours > 0) return `${remainingHours}h ${remainingMins}m left`;
  return `${remainingMins}m left`;
}

// Activity Feed
export const mockActivityLogs: ActivityLog[] = [
  {
    id: 'act-001',
    timestamp: '2026-02-05T09:23:00Z',
    action: 'submitted',
    username: 'sarah.chen',
    changeRequestId: 'cr-001',
    details: 'Implement user authentication middleware with JWT validation',
  },
  {
    id: 'act-002',
    timestamp: '2026-02-05T09:00:00Z',
    action: 'approved',
    username: 'robert.williams',
    changeRequestId: 'cr-002',
    details: 'Fix SQL injection vulnerability in query builder',
  },
  {
    id: 'act-003',
    timestamp: '2026-02-05T10:00:00Z',
    action: 'submitted',
    username: 'james.kumar',
    changeRequestId: 'cr-005',
    details: 'Add rate limiting to approval endpoints',
  },
  {
    id: 'act-004',
    timestamp: '2026-02-05T08:15:00Z',
    action: 'submitted',
    username: 'james.kumar',
    changeRequestId: 'cr-002',
    details: 'Fix SQL injection vulnerability in query builder',
  },
  {
    id: 'act-005',
    timestamp: '2026-02-05T07:30:00Z',
    action: 'submitted',
    username: 'alice.martinez',
    changeRequestId: 'cr-006',
    details: 'Optimize database indexes for approval queries',
  },
  {
    id: 'act-006',
    timestamp: '2026-02-04T15:00:00Z',
    action: 'approved',
    username: 'linda.thompson',
    changeRequestId: 'cr-003',
    details: 'Update documentation for API endpoints',
  },
  {
    id: 'act-007',
    timestamp: '2026-02-03T14:20:00Z',
    action: 'rejected',
    username: 'robert.williams',
    changeRequestId: 'cr-004',
    details: 'Refactor database connection pooling mechanism',
  },
];

export function getRecentActivity(limit: number = 10): ActivityLog[] {
  return [...mockActivityLogs]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, limit);
}

// Conflict Detection
export function getConflictingRequests(changeRequest: ChangeRequest): ChangeRequest[] {
  return mockChangeRequests.filter(cr => 
    cr.id !== changeRequest.id &&
    cr.status === 'Pending' &&
    cr.fileList.some(file => changeRequest.fileList.includes(file))
  );
}

export function getFileConflictWarning(changeRequest: ChangeRequest): string | null {
  const conflicts = getConflictingRequests(changeRequest);
  if (conflicts.length === 0) return null;
  
  const affectedFiles = new Set<string>();
  conflicts.forEach(cr => {
    cr.fileList.forEach(file => {
      if (changeRequest.fileList.includes(file)) {
        affectedFiles.add(file);
      }
    });
  });
  
  const fileList = Array.from(affectedFiles).slice(0, 3).join(', ');
  return `${conflicts.length} other pending ${conflicts.length === 1 ? 'request modifies' : 'requests modify'} ${fileList}`;
}

