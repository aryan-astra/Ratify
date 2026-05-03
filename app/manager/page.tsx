'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FilterDropdown, type FilterOption } from '@/components/ui/filter-dropdown';
import { ActivityFeed } from '@/components/ui/activity-feed';
import { getChangeRequests, getActivityFeed } from '@/lib/api';
import { isOverdue, getTimeRemaining, getFileConflictWarning, getSLADeadline, type RiskLevel } from '@/lib/mockData';
import { AlertTriangle, CheckSquare, XSquare, Sparkles } from 'lucide-react';

interface ChangeRequest {
  id: string;
  commit_hash: string;
  commit_message: string;
  branch: string;
  risk_level: RiskLevel;
  status: string;
  author: string;
  submitted_at: string;
  files_changed?: number;
  hours_pending?: number;
}

export default function ManagerDashboard() {
  const router = useRouter();
  const [username, setUsername] = useState<string>('');
  const [userId, setUserId] = useState<string>('');
  const [pendingRequests, setPendingRequests] = useState<ChangeRequest[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<ChangeRequest[]>([]);
  const [seniorManagerInfo, setSeniorManagerInfo] = useState<{ name: string; username: string } | null>(null);
  const [teamId, setTeamId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<string>('date-desc');
  const [logoClicks, setLogoClicks] = useState(0);
  const [showStars, setShowStars] = useState(false);
  const [showSix, setShowSix] = useState(false);
  const [showNine, setShowNine] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const clickTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('ratify_user');
    if (!stored) {
      router.push('/');
      return;
    }
    
    const user = JSON.parse(stored);
    if (user.level !== 2) {
      router.push('/');
      return;
    }
    
    setUsername(user.username);
    setUserId(user.id);
    
    // Fetch user's hierarchy info
    const loadHierarchy = async () => {
      const response = await fetch(`/api/user/hierarchy?user_id=${user.id}`);
      const data = await response.json();
      if (data.success && data.data) {
        if (data.data.senior_manager) {
          setSeniorManagerInfo(data.data.senior_manager);
        }
        if (data.data.team_id) {
          setTeamId(data.data.team_id);
        }
      }
    };
    
    loadHierarchy();
    
    // Fetch pending change requests from API
    const loadRequests = async (isAutoRefresh = false) => {
      if (!isAutoRefresh) {
        setLoading(true);
      } else {
        setIsRefreshing(true);
      }
      const response = await getChangeRequests(undefined, 'Pending', user.id);
      if (response.success && response.data) {
        setPendingRequests(response.data);
        setFilteredRequests(response.data);
      }
      setLoading(false);
      setIsRefreshing(false);
    };
    
    loadRequests();

    // Auto-refresh every 30 seconds
    const refreshInterval = setInterval(() => {
      loadRequests(true);
    }, 30000);

    return () => clearInterval(refreshInterval);
  }, [router]);

  const handleManualRefresh = async () => {
    if (!userId) return;
    setIsRefreshing(true);
    const response = await getChangeRequests(undefined, 'Pending', userId);
    if (response.success && response.data) {
      setPendingRequests(response.data);
      setFilteredRequests(response.data);
    }
    setIsRefreshing(false);
  };

  // Apply filters and sorting
  useEffect(() => {
    let filtered = [...pendingRequests];

    // Apply risk filters
    if (activeFilters.length > 0) {
      const riskFilters = activeFilters.filter(f => ['Critical', 'High', 'Medium', 'Low'].includes(f));
      if (riskFilters.length > 0) {
        filtered = filtered.filter(cr => riskFilters.includes(cr.risk_level));
      }
      
      // Apply overdue filter
      if (activeFilters.includes('overdue')) {
        filtered = filtered.filter(cr => isOverdue(cr));
      }
    }

    // Apply sorting
    if (sortBy === 'date-asc') {
      filtered.sort((a, b) => new Date(a.submitted_at).getTime() - new Date(b.submitted_at).getTime());
    } else if (sortBy === 'date-desc') {
      filtered.sort((a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime());
    }

    setFilteredRequests(filtered);
  }, [pendingRequests, activeFilters, sortBy]);

  const handleLogout = () => {
    localStorage.removeItem('ratify_user');
    router.push('/');
  };

  const toggleSelection = (id: string) => {
    const newSelection = new Set(selectedIds);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedIds(newSelection);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredRequests.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredRequests.map(cr => cr.id)));
    }
  };

  const handleBulkApprove = async () => {
    if (selectedIds.size === 0) return;
    
    if (!userId) {
      alert('User ID not available. Please refresh the page.');
      return;
    }
    
    const confirmed = confirm(`Approve ${selectedIds.size} change ${selectedIds.size === 1 ? 'request' : 'requests'}?`);
    if (!confirmed) return;
    
    setLoading(true);
    let successCount = 0;
    let failCount = 0;
    
    for (const requestId of Array.from(selectedIds)) {
      try {
        const response = await fetch('/api/approvals/approve', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ requestId, userId, comment: 'Bulk approved' }),
        });
        const data = await response.json();
        if (data.success) {
          successCount++;
        } else {
          failCount++;
          console.error(`Failed to approve ${requestId}:`, data.error);
        }
      } catch (error) {
        failCount++;
        console.error(`Error approving ${requestId}:`, error);
      }
    }
    
    setSelectedIds(new Set());
    setLoading(false);
    
    // Refresh the list
    const loadRequests = async () => {
      const response = await getChangeRequests(undefined, 'Pending', userId);
      if (response.success && response.data) {
        setPendingRequests(response.data);
        setFilteredRequests(response.data);
      }
    };
    await loadRequests();
    
    alert(`Approved: ${successCount}, Failed: ${failCount}`);
  };

  const handleBulkReject = async () => {
    if (selectedIds.size === 0) return;
    
    const comment = prompt('Enter rejection reason (required):');
    if (!comment || !comment.trim()) {
      alert('Rejection reason is required');
      return;
    }
    
    setLoading(true);
    let successCount = 0;
    let failCount = 0;
    
    for (const requestId of Array.from(selectedIds)) {
      try {
        const response = await fetch('/api/approvals/reject', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ requestId, userId, comment }),
        });
        const data = await response.json();
        if (data.success) {
          successCount++;
        } else {
          failCount++;
          console.error(`Failed to reject ${requestId}:`, data.error);
        }
      } catch (error) {
        failCount++;
        console.error(`Error rejecting ${requestId}:`, error);
      }
    }
    
    setSelectedIds(new Set());
    setLoading(false);
    
    // Refresh the list
    const loadRequests = async () => {
      const response = await getChangeRequests(undefined, 'Pending', userId);
      if (response.success && response.data) {
        setPendingRequests(response.data);
        setFilteredRequests(response.data);
      }
    };
    await loadRequests();
    
    alert(`Rejected: ${successCount}, Failed: ${failCount}`);
  };

  const handleFilterSelect = (option: FilterOption) => {
    if (option.type === 'sort') {
      setSortBy(option.value);
    } else {
      // Handle 'All Risks' filter - clear all risk filters
      if (option.value === 'all-risks') {
        setActiveFilters(prev => prev.filter(v => !['Critical', 'High', 'Medium', 'Low'].includes(v)));
      } else {
        setActiveFilters(prev => {
          // If selecting a specific risk, remove other risk filters and 'all-risks'
          const nonRiskFilters = prev.filter(v => !['Critical', 'High', 'Medium', 'Low', 'all-risks'].includes(v));
          
          if (prev.includes(option.value)) {
            // Remove this filter
            return nonRiskFilters;
          } else {
            // Add this filter
            return [...nonRiskFilters, option.value];
          }
        });
      }
    }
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

  const getTimeSinceSubmission = (submittedAt: string) => {
    const now = new Date();
    const submitted = new Date(submittedAt);
    const diffMs = now.getTime() - submitted.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 0) {
      return `${diffHours}h ago`;
    }
    return `${diffMins}m ago`;
  };

  const formatDueTime = (cr: ChangeRequest) => {
    const deadline = getSLADeadline(cr);
    const now = new Date();
    const isOverdueNow = isOverdue(cr);
    
    // Format as "Feb 6, 2:30 PM" or similar
    const options: Intl.DateTimeFormatOptions = {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    };
    
    return deadline.toLocaleString('en-US', options);
  };

  if (!username) return null;

  const riskFilterOptions: FilterOption[] = [
    { label: 'All Risks', value: 'all-risks', type: 'filter' },
    { label: 'Critical', value: 'Critical', type: 'filter', color: 'bg-[#dc2626] text-white border-[#dc2626]' },
    { label: 'High', value: 'High', type: 'filter', color: 'bg-[#ea580c] text-white border-[#ea580c]' },
    { label: 'Medium', value: 'Medium', type: 'filter', color: 'bg-[#eab308] text-white border-[#eab308]' },
    { label: 'Low', value: 'Low', type: 'filter', color: 'bg-[#16a34a] text-white border-[#16a34a]' },
  ];

  const dateFilterOptions: FilterOption[] = [
    { label: 'Newest First', value: 'date-desc', type: 'sort' },
    { label: 'Oldest First', value: 'date-asc', type: 'sort' },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b-2 border-black">
        <div className="px-4 lg:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 lg:gap-3">
            <div className="relative flex items-center">
              {showSix && (
                <span className="absolute -top-8 left-0 text-2xl font-bold animate-[slideInFromTop_0.5s_ease-out]">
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
                    <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[#eab308] w-6 h-6 animate-[sparkleOrbit_3s_ease-in-out_infinite]" style={{ animationDelay: '0s' }} />
                    <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[#eab308] w-6 h-6 animate-[sparkleOrbit_3s_ease-in-out_infinite]" style={{ animationDelay: '1.5s' }} />
                  </>
                )}
              </h1>
              {showNine && (
                <span className="absolute -top-8 right-0 text-2xl font-bold animate-[slideInFromTop_0.5s_ease-out]">
                  9
                </span>
              )}
            </div>
            <span className="text-xs lg:text-sm font-medium text-neutral-600">Manager Portal</span>
            <button
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              className="ml-3 px-2 py-1 text-xs border-2 border-black rounded hover:bg-neutral-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
              title="Refresh pending requests"
            >
              {isRefreshing ? '↻' : '↻'}
            </button>
            </div>
            <div className="flex items-center gap-2 lg:gap-4">
            <div className="text-xs lg:text-sm hidden md:block">
              <span className="text-neutral-600">Signed in as </span>
              <span className="font-semibold">{username}</span>
            </div>
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleLogout}
              className="border-2 border-neutral-300 hover:border-[#dc2626] hover:text-[#dc2626] hover:scale-105 active:scale-95 transition-all duration-200 text-xs lg:text-sm"
            >
              Sign Out
            </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full px-4 lg:px-6 py-6 lg:py-8">
        <div className="max-w-[1800px] mx-auto flex flex-col lg:flex-row gap-6">
          {/* Left Content - Main Table */}
          <div className="flex-1">
            {/* Team and Senior Manager Info */}
            <div className="mb-4 flex flex-wrap gap-3">
              {teamId && (
                <div className="border-2 border-black rounded-lg px-3 py-2 bg-white">
                  <div className="text-xs text-neutral-600">Team</div>
                  <div className="font-mono font-semibold text-sm">{teamId}</div>
                </div>
              )}
              {seniorManagerInfo && (
                <div className="border-2 border-black rounded-lg px-3 py-2 bg-white">
                  <div className="text-xs text-neutral-600">Reports to</div>
                  <div className="font-semibold text-sm">{seniorManagerInfo.name}</div>
                  <div className="text-xs text-neutral-500">@{seniorManagerInfo.username}</div>
                </div>
              )}
            </div>

            <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl lg:text-2xl font-bold mb-2">Approval Inbox</h2>
                <p className="text-sm text-neutral-600">Review and approve pending change requests</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-4 py-2 border-2 border-black rounded-md">
                  <span className="text-2xl font-bold">{pendingRequests.length}</span>
                  <span className="text-sm text-neutral-600">Pending</span>
                </div>
                <FilterDropdown
                  options={[...riskFilterOptions, ...dateFilterOptions]}
                  onSelect={handleFilterSelect}
                  activeFilters={activeFilters}
                  showColoredBadges={true}
                  label="Filter"
                />
              </div>
            </div>

            {/* Bulk Actions Bar */}
            {selectedIds.size > 0 && (
              <div className="mb-4 p-4 border-2 border-black rounded-lg bg-neutral-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{selectedIds.size} selected</span>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Button
                    onClick={handleBulkApprove}
                    className="flex-1 sm:flex-none bg-[#16a34a] hover:bg-[#15803d] hover:scale-105 active:scale-95 text-white border-2 border-[#16a34a] text-sm transition-all duration-200"
                    size="sm"
                  >
                    <CheckSquare className="w-4 h-4 mr-1" />
                    Approve All
                  </Button>
                  <Button
                    onClick={handleBulkReject}
                    variant="outline"
                    className="flex-1 sm:flex-none border-2 border-[#dc2626] text-[#dc2626] hover:bg-[#dc2626] hover:text-white hover:scale-105 active:scale-95 text-sm transition-all duration-200"
                    size="sm"
                  >
                    <XSquare className="w-4 h-4 mr-1" />
                    Reject All
                  </Button>
                </div>
              </div>
            )}

            {filteredRequests.length === 0 ? (
              <div className="border-2 border-neutral-200 rounded-lg p-12 text-center">
                <p className="text-neutral-500">
                  {activeFilters.length > 0 ? 'No requests match your filters' : 'No pending change requests'}
                </p>
                {activeFilters.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveFilters([])}
                    className="mt-4"
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            ) : (
              <div className="border-2 border-black rounded-lg overflow-hidden">
                <div className="w-full overflow-x-auto">
                  <Table className="w-full">
                    <TableHeader>
                      <TableRow className="border-b-2 border-black bg-neutral-50">
                        <TableHead className="w-10">
                          <input
                            type="checkbox"
                            checked={selectedIds.size === filteredRequests.length && filteredRequests.length > 0}
                            onChange={toggleSelectAll}
                            className="w-4 h-4 cursor-pointer"
                          />
                        </TableHead>
                        <TableHead className="font-bold text-black">Developer</TableHead>
                        <TableHead className="font-bold text-black">Commit ID</TableHead>
                        <TableHead className="font-bold text-black hidden lg:table-cell">Message</TableHead>
                        <TableHead className="font-bold text-black text-center">Files</TableHead>
                        <TableHead className="font-bold text-black">Risk</TableHead>
                        <TableHead className="font-bold text-black">Submitted</TableHead>
                        <TableHead className="font-bold text-black">Due Time</TableHead>
                        <TableHead className="font-bold text-black w-24"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loading ? (
                        <TableRow>
                          <TableCell colSpan={9} className="text-center text-neutral-500 py-8">
                            Loading pending requests...
                          </TableCell>
                        </TableRow>
                      ) : filteredRequests.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={9} className="text-center text-neutral-500 py-8">
                            No pending requests found.
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredRequests.map((cr) => {
                          const overdue = isOverdue({ ...cr, submittedAt: cr.submitted_at, riskLevel: cr.risk_level, commitHash: cr.commit_hash, commitMessage: cr.commit_message, filesChanged: cr.files_changed || 0 } as any);
                          const conflictWarning = getFileConflictWarning({ ...cr, commitHash: cr.commit_hash, filesChanged: cr.files_changed || 0 } as any);
                          
                          return (
                            <TableRow 
                              key={cr.id} 
                              className={`border-b border-neutral-200 transition-all duration-200 hover:bg-neutral-50 ${overdue ? 'bg-red-50' : ''} ${selectedIds.has(cr.id) ? 'bg-blue-50' : ''}`}
                            >
                              <TableCell>
                                <input
                                  type="checkbox"
                                  checked={selectedIds.has(cr.id)}
                                  onChange={() => toggleSelection(cr.id)}
                                  className="w-4 h-4 cursor-pointer"
                                />
                              </TableCell>
                              <TableCell className="font-semibold text-sm">{cr.author}</TableCell>
                              <TableCell className="font-mono text-xs lg:text-sm font-semibold">{cr.commit_hash}</TableCell>
                              <TableCell className="max-w-xs hidden lg:table-cell">
                                <div className="truncate text-sm" title={cr.commit_message}>{cr.commit_message}</div>
                                {conflictWarning && (
                                  <div className="flex items-center gap-1 mt-1 text-xs text-orange-600">
                                    <AlertTriangle className="w-3 h-3" />
                                    <span>{conflictWarning}</span>
                                  </div>
                                )}
                              </TableCell>
                              <TableCell className="text-center">
                                <span className="font-semibold text-sm">{cr.files_changed || 0}</span>
                              </TableCell>
                              <TableCell>
                                <Badge className={`font-semibold text-xs ${getRiskColor(cr.risk_level)}`}>
                                  {cr.risk_level}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="text-xs lg:text-sm text-neutral-600">
                                  {getTimeSinceSubmission(cr.submitted_at)}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="text-xs lg:text-sm">
                                  {overdue ? (
                                    <span className="text-[#dc2626] font-semibold">{getTimeRemaining({ ...cr, submittedAt: cr.submitted_at, riskLevel: cr.risk_level } as any)}</span>
                                  ) : (
                                    <span className="text-neutral-600">{formatDueTime({ ...cr, submittedAt: cr.submitted_at, riskLevel: cr.risk_level } as any)}</span>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell>
                                <Link href={`/inspect/${cr.id}`}>
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    className="border-2 border-neutral-300 hover:border-black hover:scale-105 active:scale-95 text-xs font-semibold transition-all duration-200 w-full lg:w-auto"
                                  >
                                    Review
                                  </Button>
                                </Link>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar - Activity Feed */}
          <div className="lg:w-80 xl:w-96 hidden lg:block">
            <ActivityFeed userId={userId} userRole="Manager" />
          </div>
        </div>
      </main>
    </div>
  );
}
