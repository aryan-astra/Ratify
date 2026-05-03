'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getChangeRequest, approveRequest, rejectRequest } from '@/lib/api';
import { isOverdue, getTimeRemaining, getFileConflictWarning, type RiskLevel, type ChangeRequestStatus } from '@/lib/mockData';
import { AlertTriangle, ChevronLeft, CheckCircle, XCircle, Sparkles } from 'lucide-react';

interface ApprovalAction {
  id: string;
  reviewer: string;
  action: 'Approved' | 'Rejected';
  comment: string | null;
  created_at: string;
}

interface ChangeRequest {
  id: string;
  commit_hash: string;
  commit_message: string;
  branch: string;
  risk_level: RiskLevel;
  status: ChangeRequestStatus;
  author: string;
  submitted_at: string;
  files?: string[];
  fileList?: string[];
  files_changed?: number;
  filesChanged?: number;
  hours_pending?: number;
}

export default function InspectPage() {
  const router = useRouter();
  const params = useParams();
  const [username, setUsername] = useState<string>('');
  const [userId, setUserId] = useState<string>('');
  const [userRole, setUserRole] = useState<'Developer' | 'Manager' | null>(null);
  const [changeRequest, setChangeRequest] = useState<ChangeRequest | null>(null);
  const [approvalHistory, setApprovalHistory] = useState<ApprovalAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [comment, setComment] = useState('');
  const [logoClicks, setLogoClicks] = useState(0);
  const [showStars, setShowStars] = useState(false);
  const [showSix, setShowSix] = useState(false);
  const [showNine, setShowNine] = useState(false);
  const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | null>(null);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const clickTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('ratify_user');
    if (!stored) {
      router.push('/');
      return;
    }
    
    const user = JSON.parse(stored);
    setUsername(user.username);
    setUserId(user.id);
    setUserRole(user.role);
    
    // Fetch change request details from API
    const loadRequest = async () => {
      setLoading(true);
      const id = params.id as string;
      const response = await getChangeRequest(id);
      
      if (!response.success || !response.data) {
        router.push(user.role === 'Developer' ? '/developer' : '/manager');
        return;
      }
      
      // API returns the change request directly in data, with approvals embedded
      setChangeRequest(response.data);
      setApprovalHistory(response.data.approvals || []);
      setLoading(false);
    };
    
    loadRequest();
  }, [router, params.id]);

  const handleAction = async (action: 'approve' | 'reject') => {
    if (!changeRequest || !userId) return;
    
    if (action === 'reject' && !comment.trim()) {
      alert('Please provide a comment when rejecting');
      return;
    }
    
    setActionLoading(true);
    
    try {
      const response = action === 'approve'
        ? await approveRequest(changeRequest.id, userId, comment || undefined)
        : await rejectRequest(changeRequest.id, userId, comment);
      
      if (response.success) {
        // Redirect immediately on success
        router.push('/manager');
      } else {
        alert(response.error || 'Action failed');
        setActionLoading(false);
      }
    } catch (error) {
      alert('Failed to perform action');
      setActionLoading(false);
    }
  };

  // Swipe gesture handlers
  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;
    
    if (isLeftSwipe) {
      setSwipeDirection('left');
      setTimeout(() => {
        if (userRole === 'Manager' && changeRequest?.status === 'Pending') {
          handleAction('reject');
        }
      }, 300);
    }
    
    if (isRightSwipe) {
      setSwipeDirection('right');
      setTimeout(() => {
        if (userRole === 'Manager' && changeRequest?.status === 'Pending') {
          handleAction('approve');
        }
      }, 300);
    }

    setTimeout(() => setSwipeDirection(null), 500);
  };

  const handleLogoClick = () => {
    // Clear existing timer
    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current);
    }
    
    const newCount = logoClicks + 1;
    setLogoClicks(newCount);
    
    if (newCount === 5) {
      setShowStars(true);
      setTimeout(() => setShowStars(false), 3000);
    } else if (newCount === 6) {
      setShowSix(true);
      // Don't hide - permanent Easter egg!
    } else if (newCount === 9) {
      setShowNine(true);
      // Don't hide - permanent Easter egg!
    }
    
    // Set timer to reset clicks after 2 seconds of inactivity
    clickTimerRef.current = setTimeout(() => {
      setLogoClicks(0);
    }, 2000);
  };

  const getRiskColor = (risk: RiskLevel): string => {
    if (risk === 'Critical') return 'bg-[#dc2626] text-white border-[#dc2626]';
    if (risk === 'High') return 'bg-[#ea580c] text-white border-[#ea580c]';
    if (risk === 'Medium') return 'bg-[#eab308] text-white border-[#eab308]';
    return 'bg-[#16a34a] text-white border-[#16a34a]';
  };

  const getStatusColor = (status: ChangeRequestStatus): string => {
    if (status === 'Approved') return 'bg-[#16a34a] text-white border-[#16a34a]';
    if (status === 'Rejected') return 'bg-[#dc2626] text-white border-[#dc2626]';
    if (status === 'Merged') return 'bg-[#6b7280] text-white border-[#6b7280]';
    if (status === 'Conflict') return 'bg-[#dc2626] text-white border-[#dc2626]';
    return 'bg-[#eab308] text-white border-[#eab308]';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-neutral-600">Loading change request...</div>
      </div>
    );
  }

  if (!userRole || !changeRequest) return null;

  // Transform data for helper functions that expect camelCase
  const crForHelpers = {
    ...changeRequest,
    submitedAt: changeRequest.submitted_at,
    riskLevel: changeRequest.risk_level,
    commitHash: changeRequest.commit_hash,
    commitMessage: changeRequest.commit_message,
    filesChanged: changeRequest.files_changed || 0,
  } as any;

  const overdue = isOverdue(crForHelpers);
  const conflictWarning = getFileConflictWarning(crForHelpers);

  return (
    <div 
      className="min-h-screen bg-white"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* Swipe Visual Feedback */}
      {swipeDirection && userRole === 'Manager' && changeRequest.status === 'Pending' && (
        <div className={`fixed inset-0 z-50 flex items-center justify-center pointer-events-none ${
          swipeDirection === 'right' ? 'bg-green-500/20' : 'bg-red-500/20'
        } transition-opacity`}>
          {swipeDirection === 'right' ? (
            <CheckCircle className={`w-24 h-24 text-green-600`} />
          ) : (
            <XCircle className={`w-24 h-24 text-red-600`} />
          )}
        </div>
      )}

      {/* Header */}
      <header className="border-b-2 border-black">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 lg:gap-6">
            <Link href={userRole === 'Developer' ? '/developer' : '/manager'} className="lg:hidden">
              <Button variant="ghost" size="sm" className="p-2">
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="relative flex items-center">
              {showSix && (
                <span className="absolute -left-8 text-2xl font-bold animate-[slideInFromLeft_0.5s_ease-out]">
                  6
                </span>
              )}
              <h1 
                onClick={handleLogoClick}
                className="text-xl lg:text-2xl font-bold cursor-pointer select-none relative"
              >
                Ratify
                {showStars && (
                  <>
                    <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[#eab308] w-5 h-5 animate-[sparkleOrbit_4s_ease-in-out_infinite]" style={{ animationDelay: '0s' }} />
                    <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[#eab308] w-5 h-5 animate-[sparkleOrbit_4s_ease-in-out_infinite]" style={{ animationDelay: '2s' }} />
                  </>
                )}
              </h1>
              {showNine && (
                <span className="absolute -right-8 text-2xl font-bold animate-[slideInFromRight_0.5s_ease-out]">
                  9
                </span>
              )}
            </div>
            <div className="h-6 w-px bg-neutral-300 hidden sm:block"></div>
            <span className="text-xs lg:text-sm font-medium text-neutral-600 hidden sm:block">Change Request Inspection</span>
            </div>
            <div className="flex items-center gap-2 lg:gap-4">
            <div className="text-xs lg:text-sm hidden md:block">
              <span className="text-neutral-600">Signed in as </span>
              <span className="font-semibold">{username}</span>
            </div>
            <Link href={userRole === 'Developer' ? '/developer' : '/manager'} className="hidden lg:block">
              <Button 
                variant="outline" 
                size="sm"
                className="border-2 border-neutral-300 hover:border-[#dc2626] hover:text-[#dc2626] transition-colors text-xs lg:text-sm"
              >
                Back to {userRole === 'Developer' ? 'Dashboard' : 'Inbox'}
              </Button>
            </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 lg:px-6 py-6 lg:py-8 pb-32 lg:pb-8">
        {/* Request ID at Top */}
        <div className="mb-4 inline-flex items-center gap-2 px-3 py-1.5 border-2 border-neutral-200 rounded-md bg-neutral-50">
          <span className="text-xs font-semibold text-neutral-500">Request ID:</span>
          <span className="font-mono text-xs font-semibold text-neutral-700">{changeRequest.id}</span>
        </div>

        {/* SLA Warning */}
        {overdue && changeRequest.status === 'Pending' && (
          <div className="mb-4 p-4 border-2 border-[#dc2626] bg-red-50 rounded-lg flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#dc2626] flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-[#dc2626]">SLA Exceeded</div>
              <div className="text-sm text-neutral-700">{getTimeRemaining(changeRequest)}</div>
            </div>
          </div>
        )}

        {/* Conflict Warning */}
        {conflictWarning && (
          <div className="mb-4 p-4 border-2 border-orange-500 bg-orange-50 rounded-lg flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-orange-700">Potential File Conflicts</div>
              <div className="text-sm text-neutral-700">{conflictWarning}</div>
            </div>
          </div>
        )}

        {/* Header Section */}
        <div className="mb-6">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-4">
            <div className="flex-1">
              <h2 className="text-lg lg:text-2xl font-bold mb-2 font-mono break-all">{changeRequest.commit_hash}</h2>
              <p className="text-base lg:text-lg text-neutral-700">{changeRequest.commit_message}</p>
            </div>
            <Badge className={`text-sm lg:text-base px-3 lg:px-4 py-1.5 lg:py-2 font-semibold flex items-center gap-2 self-start ${getStatusColor(changeRequest.status)}`}>
              {changeRequest.status === 'Pending' && (
                <svg className="w-3 h-3 lg:w-4 lg:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" strokeWidth="2"/>
                  <path d="M12 6v6l4 2" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              )}
              {changeRequest.status}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
          {/* Left Column - Main Details */}
          <div className="lg:col-span-2 space-y-4 lg:space-y-6">
            {/* Commit Information */}
            <Card className="border-2 border-black shadow-none">
              <CardHeader className="border-b-2 border-black bg-neutral-50">
                <CardTitle className="text-base lg:text-lg">Commit Information</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 lg:pt-6">
                <div className="grid grid-cols-2 gap-4 lg:gap-6">
                  <div>
                    <div className="text-xs lg:text-sm font-semibold text-neutral-600 mb-1">Author</div>
                    <div className="font-semibold text-sm lg:text-base">{changeRequest.author}</div>
                  </div>
                  <div>
                    <div className="text-xs lg:text-sm font-semibold text-neutral-600 mb-1">Branch</div>
                    <div className="font-mono text-xs lg:text-sm break-all">{changeRequest.branch}</div>
                  </div>
                  <div>
                    <div className="text-xs lg:text-sm font-semibold text-neutral-600 mb-1">Submitted</div>
                    <div className="text-xs lg:text-sm">
                      {new Date(changeRequest.submitted_at).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs lg:text-sm font-semibold text-neutral-600 mb-1">Files Modified</div>
                    <div className="font-semibold text-base lg:text-lg">{changeRequest.filesChanged || changeRequest.files_changed || 0}</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Changed Files */}
            <Card className="border-2 border-black shadow-none">
              <CardHeader className="border-b-2 border-black bg-neutral-50">
                <CardTitle className="text-base lg:text-lg">Changed Files</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 lg:pt-6">
                {changeRequest.fileList && changeRequest.fileList.length > 0 ? (
                  <div className="space-y-2">
                    {changeRequest.fileList.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 lg:gap-3 p-2 lg:p-3 border border-neutral-200 rounded-md bg-neutral-50"
                      >
                        <div className="w-2 h-2 bg-black rounded-full flex-shrink-0"></div>
                        <div className="font-mono text-xs lg:text-sm break-all">{file}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-neutral-500 text-sm text-center py-4">
                    No file details available
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Approval History */}
            {approvalHistory.length > 0 && (
              <Card className="border-2 border-black shadow-none">
                <CardHeader className="border-b-2 border-black bg-neutral-50">
                  <CardTitle className="text-base lg:text-lg">Approval History</CardTitle>
                </CardHeader>
                <CardContent className="pt-4 lg:pt-6">
                  <div className="space-y-4">
                    {approvalHistory.map((action) => (
                      <div key={action.id} className="border-l-4 border-black pl-3 lg:pl-4 py-2">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-semibold text-sm lg:text-base">{action.reviewer}</div>
                          <Badge variant={action.action === 'Approved' ? 'default' : 'destructive'} className="font-semibold text-xs">
                            {action.action}
                          </Badge>
                        </div>
                        <div className="text-xs lg:text-sm text-neutral-600 mb-2">
                          {new Date(action.created_at).toLocaleString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                        {action.comment && (
                          <div className="text-xs lg:text-sm bg-neutral-50 p-3 rounded-md border border-neutral-200">
                            {action.comment}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Risk & Actions (Desktop) */}
          <div className="space-y-4 lg:space-y-6 hidden lg:block">
            {/* Risk Assessment */}
            <Card className="border-2 border-black shadow-none">
              <CardHeader className="border-b-2 border-black bg-neutral-50">
                <CardTitle className="text-lg">Risk Assessment</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="flex items-center justify-center">
                  <Badge className={`text-2xl px-6 py-3 font-bold ${getRiskColor(changeRequest.risk_level)}`}>
                    {changeRequest.risk_level}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* SLA Countdown */}
            {changeRequest.status === 'Pending' && (
              <Card className="border-2 border-black shadow-none">
                <CardHeader className="border-b-2 border-black bg-neutral-50">
                  <CardTitle className="text-lg">SLA Status</CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <div className={`text-2xl font-bold mb-2 ${overdue ? 'text-[#dc2626]' : 'text-neutral-700'}`}>
                      {getTimeRemaining(crForHelpers)}
                    </div>
                    <div className="text-sm text-neutral-600">
                      {overdue ? 'SLA exceeded' : 'until SLA deadline'}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Manager Actions */}
            {userRole === 'Manager' && changeRequest.status === 'Pending' && (
              <Card className="border-2 border-black shadow-none">
                <CardHeader className="border-b-2 border-black bg-neutral-50">
                  <CardTitle className="text-lg">Approval Actions</CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-3">
                  <div>
                    <label className="text-sm font-semibold mb-2 block">Comment (optional for approval, required for rejection)</label>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Add a comment..."
                      className="w-full min-h-[80px] p-2 border-2 border-neutral-300 rounded focus:border-black focus:outline-none text-sm"
                    />
                  </div>
                  <Button
                    type="button"
                    onClick={() => handleAction('approve')}
                    disabled={actionLoading}
                    className="w-full h-11 text-base font-semibold border-2 border-black bg-black text-white hover:bg-white hover:text-black disabled:opacity-50"
                  >
                    <CheckCircle className="w-5 h-5 mr-2" />
                    {actionLoading ? 'Processing...' : 'Approve Change'}
                  </Button>
                  <Button
                    type="button"
                    onClick={() => handleAction('reject')}
                    disabled={actionLoading}
                    variant="outline"
                    className="w-full h-11 text-base font-semibold border-2 border-neutral-300 hover:border-black transition-colors disabled:opacity-50"
                  >
                    <XCircle className="w-5 h-5 mr-2" />
                    {actionLoading ? 'Processing...' : 'Reject Change'}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>

      {/* Mobile Bottom Sheet for Actions */}
      {userRole === 'Manager' && changeRequest.status === 'Pending' && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t-2 border-black p-4 shadow-2xl z-40">
          <div className="max-w-md mx-auto space-y-3">
            <div className="text-center mb-3">
              <p className="text-xs text-neutral-600 mb-1">Swipe right to approve, left to reject</p>
              <Badge className={`text-lg px-4 py-1.5 font-bold ${getRiskColor(changeRequest.risk_level)}`}>
                {changeRequest.risk_level} Risk
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Button
                type="button"
                onClick={() => handleAction('approve')}
                disabled={actionLoading}
                className="h-12 text-sm font-semibold border-2 border-black bg-[#16a34a] text-white hover:bg-[#15803d] disabled:opacity-50"
              >
                <CheckCircle className="w-4 h-4 mr-1" />
                {actionLoading ? 'Processing...' : 'Approve'}
              </Button>
              <Button
                type="button"
                onClick={() => handleAction('reject')}
                disabled={actionLoading}
                variant="outline"
                className="h-12 text-sm font-semibold border-2 border-[#dc2626] text-[#dc2626] hover:bg-[#dc2626] hover:text-white disabled:opacity-50"
              >
                <XCircle className="w-4 h-4 mr-1" />
                {actionLoading ? 'Processing...' : 'Reject'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
