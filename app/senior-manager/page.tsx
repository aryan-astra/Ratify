'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { FilterDropdown, type FilterOption } from '@/components/ui/filter-dropdown';
import { Sparkles, GitBranch, Users } from 'lucide-react';
import { getChangeRequests } from '@/lib/api';
import { type RiskLevel } from '@/lib/mockData';

interface HierarchyNode {
  id: string;
  username: string;
  full_name: string;
  level: number;
  team_id: string | null;
  developer_count: number | null;
  children?: HierarchyNode[];
}

interface DashboardStats {
  total_managers: number;
  total_developers: number;
  total_teams: number;
  pending_requests: number;
  high_risk_pending: number;
  awaiting_senior_approval: number;
}

interface ChangeRequest {
  id: string;
  commit_hash: string;
  commit_message: string;
  branch: string;
  risk_level: RiskLevel;
  status: string;
  author: string;
  submitted_at: string;
  updated_at: string;
  manager_id: string | null;
  team_id: string | null;
  manager_username: string | null;
  manager_full_name: string | null;
  files_changed?: number;
}

export default function SeniorManagerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [hierarchy, setHierarchy] = useState<HierarchyNode[]>([]);
  const [changeRequests, setChangeRequests] = useState<ChangeRequest[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<ChangeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showHierarchy, setShowHierarchy] = useState(false);
  const [expandedManagers, setExpandedManagers] = useState<Set<string>>(new Set());
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<string>('date-desc');
  const [logoClicks, setLogoClicks] = useState(0);
  const [showStars, setShowStars] = useState(false);
  const [showSix, setShowSix] = useState(false);
  const [showNine, setShowNine] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const clickTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Check authentication
    const userData = localStorage.getItem('ratify_user');
    if (!userData) {
      router.push('/');
      return;
    }

    const parsedUser = JSON.parse(userData);
    if (parsedUser.level !== 3) {
      router.push('/');
      return;
    }

    setUser(parsedUser);
    fetchDashboardData(parsedUser.id);

    // Auto-refresh every 30 seconds
    const refreshInterval = setInterval(() => {
      fetchDashboardData(parsedUser.id, true);
    }, 30000);

    return () => clearInterval(refreshInterval);
  }, [router]);

  const fetchDashboardData = async (seniorManagerId: string, isAutoRefresh = false) => {
    if (!isAutoRefresh) {
      setLoading(true);
    } else {
      setIsRefreshing(true);
    }

    try {
      // Fetch hierarchy with cache-busting
      const hierarchyRes = await fetch(`/api/hierarchy?senior_manager_id=${seniorManagerId}&_t=${Date.now()}`);
      const hierarchyData = await hierarchyRes.json();
      
      if (hierarchyData.success) {
        setHierarchy(hierarchyData.data || []);
      }

      // Fetch stats
      const statsRes = await fetch(`/api/senior-manager/stats?senior_manager_id=${seniorManagerId}&_t=${Date.now()}`);
      const statsData = await statsRes.json();
      
      if (statsData.success) {
        setStats(statsData.data);
      }

      // Fetch all change requests
      const requestsResponse = await getChangeRequests();
      if (requestsResponse.success && requestsResponse.data) {
        setChangeRequests(requestsResponse.data);
        setFilteredRequests(requestsResponse.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleManualRefresh = () => {
    if (user) {
      fetchDashboardData(user.id);
    }
  };

  // Apply filters and sorting
  useEffect(() => {
    let filtered = [...changeRequests];

    // Apply risk filters
    const riskFilters = activeFilters.filter(f => ['Critical', 'High', 'Medium', 'Low'].includes(f));
    if (riskFilters.length > 0) {
      filtered = filtered.filter(cr => riskFilters.includes(cr.risk_level));
    }

    // Apply status filters
    const statusFilters = activeFilters.filter(f => ['Pending', 'Approved', 'Rejected', 'Merged', 'Awaiting Senior Approval'].includes(f));
    if (statusFilters.length > 0) {
      filtered = filtered.filter(cr => statusFilters.includes(cr.status));
    }

    // Apply manager filters (filter by specific manager)
    const managerFilters = activeFilters.filter(f => 
      !['Critical', 'High', 'Medium', 'Low', 'Pending', 'Approved', 'Rejected', 'Merged', 
        'Awaiting Senior Approval', 'date-desc', 'date-asc', 'risk-high'].includes(f)
    );
    if (managerFilters.length > 0) {
      filtered = filtered.filter(cr => managerFilters.includes(cr.manager_username || ''));
    }

    // Apply sorting
    if (sortBy === 'date-asc') {
      filtered.sort((a, b) => new Date(a.submitted_at).getTime() - new Date(b.submitted_at).getTime());
    } else if (sortBy === 'date-desc') {
      filtered.sort((a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime());
    } else if (sortBy === 'risk-high') {
      const riskOrder = { 'Critical': 4, 'High': 3, 'Medium': 2, 'Low': 1 };
      filtered.sort((a, b) => (riskOrder[b.risk_level] || 0) - (riskOrder[a.risk_level] || 0));
    }

    setFilteredRequests(filtered);
  }, [changeRequests, activeFilters, sortBy]);

  const handleFilterSelect = (option: FilterOption) => {
    if (option.type === 'sort') {
      setSortBy(option.value);
    } else {
      setActiveFilters(prev => 
        prev.includes(option.value)
          ? prev.filter(f => f !== option.value)
          : [...prev, option.value]
      );
    }
  };

  const clearFilters = () => {
    setActiveFilters([]);
    setSortBy('date-desc');
  };

  const handleLogout = () => {
    localStorage.removeItem('ratify_user');
    router.push('/');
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

  const getStatusColor = (status: string): string => {
    if (status === 'Approved') return 'bg-[#16a34a] text-white border-[#16a34a]';
    if (status === 'Rejected') return 'bg-[#dc2626] text-white border-[#dc2626]';
    if (status === 'Merged') return 'bg-[#6b7280] text-white border-[#6b7280]';
    return 'bg-[#eab308] text-white border-[#eab308]';
  };

  const getTimeSince = (submittedAt: string) => {
    if (!submittedAt) return 'N/A';
    const now = new Date();
    const submitted = new Date(submittedAt);
    const diffMs = now.getTime() - submitted.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 24) {
      const days = Math.floor(diffHours / 24);
      return `${days}d ago`;
    }
    if (diffHours > 0) {
      return `${diffHours}h ago`;
    }
    return `${diffMins}m ago`;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getManagerActionColor = (action: string): string => {
    if (action === 'Approved') return 'bg-[#16a34a] text-white border-[#16a34a]';
    if (action === 'Rejected') return 'bg-[#dc2626] text-white border-[#dc2626]';
    return 'bg-[#eab308] text-white border-[#eab308]';
  };

  const isOverdue = (dueDate: string | null) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  };

  // Get unique managers for filter options (filter out null/undefined)
  const uniqueManagers = Array.from(
    new Set(
      changeRequests
        .map(cr => cr.manager_username)
        .filter((mgr): mgr is string => mgr !== null && mgr !== undefined && mgr !== '')
    )
  ).sort();

  const toggleManager = (managerId: string) => {
    setExpandedManagers(prev => {
      const newSet = new Set(prev);
      if (newSet.has(managerId)) {
        newSet.delete(managerId);
      } else {
        newSet.add(managerId);
      }
      return newSet;
    });
  };

  const renderTreeNode = (node: HierarchyNode, depth: number = 0, isLast: boolean = false) => {
    const isManager = node.level === 2;
    const isExpanded = expandedManagers.has(node.id);
    const indent = depth * 48;
    const hasChildren = node.children && node.children.length > 0;

    return (
      <div key={node.id} className="relative">
        {/* Node with connection lines */}
        <div className="flex items-start" style={{ marginLeft: `${indent}px` }}>
          {/* Tree line connector */}
          {depth > 0 && (
            <div className="relative w-12 h-full flex-shrink-0">
              <div className="absolute left-6 top-0 w-0.5 h-6 bg-neutral-300"></div>
              <div className="absolute left-6 top-6 w-6 h-0.5 bg-neutral-300"></div>
            </div>
          )}
          
          {/* Node Card */}
          <div className="flex-1 mb-3">
            <button
              onClick={() => isManager && hasChildren && toggleManager(node.id)}
              disabled={!isManager || !hasChildren}
              className={`w-full flex items-center gap-3 p-3 rounded-lg border-2 border-neutral-300 bg-white transition-all ${
                isManager && hasChildren 
                  ? 'hover:border-neutral-400 hover:shadow-md cursor-pointer' 
                  : 'cursor-default'
              }`}
            >
              {/* Icon */}
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isManager ? 'bg-black text-white' : 'bg-neutral-200 text-neutral-700'}`}>
                {isManager ? <Users className="w-5 h-5" /> : <GitBranch className="w-4 h-4" />}
              </div>
              
              {/* Info */}
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-black">
                    {node.username}
                  </span>
                  <Badge 
                    variant={isManager ? "default" : "secondary"} 
                    className={`text-xs ${isManager ? 'bg-black text-white border-black' : 'bg-neutral-200 text-black border-neutral-300'}`}
                  >
                    {isManager ? 'Manager' : 'Developer'}
                  </Badge>
                  {node.team_id && (
                    <Badge variant="outline" className="text-xs border-neutral-300 text-neutral-600">
                      {node.team_id}
                    </Badge>
                  )}
                </div>
                <div className="text-xs text-neutral-600 mt-0.5">
                  {node.full_name}
                </div>
              </div>
              
              {/* Developer count for managers */}
              {isManager && node.developer_count !== null && (
                <div className="text-right flex items-center gap-3">
                  <div>
                    <div className="text-xs text-neutral-500">Devs</div>
                    <div className="font-mono text-lg font-bold">{node.developer_count}</div>
                  </div>
                  {hasChildren && (
                    <div className="text-2xl font-bold text-neutral-400">
                      {isExpanded ? '−' : '+'}
                    </div>
                  )}
                </div>
              )}
            </button>
          </div>
        </div>
        
        {/* Children - Only show when manager is expanded */}
        {isManager && hasChildren && isExpanded && (
          <div className="relative">
            {depth > 0 && !isLast && (
              <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-neutral-300" style={{ marginLeft: `${indent}px` }}></div>
            )}
            {node.children!.map((child, index) => renderTreeNode(child, depth + 1, index === node.children!.length - 1))}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-neutral-600">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b-2 border-black">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="relative flex items-center">
                {showSix && (
                  <span className="absolute -left-8 text-2xl font-bold animate-[slideInFromLeft_0.5s_ease-out]">
                    6
                  </span>
                )}
                <h1 
                  onClick={handleLogoClick}
                  className="text-2xl font-bold cursor-pointer select-none relative"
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
              <div className="h-6 w-px bg-neutral-300"></div>
              <span className="text-sm font-medium text-neutral-600">Senior Manager Portal</span>
              <button
                onClick={handleManualRefresh}
                disabled={isRefreshing}
                className="px-3 py-1.5 text-sm border-2 border-black rounded hover:bg-neutral-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                title="Refresh data"
              >
                {isRefreshing ? '↻ Refreshing...' : '↻ Refresh'}
              </button>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm">
                <span className="text-neutral-600">Signed in as </span>
                <span className="font-semibold">{user?.username}</span>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleLogout}
                className="border-2 border-neutral-300 hover:border-[#dc2626] hover:text-[#dc2626] transition-colors"
              >
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-2">Organization Overview</h2>
          <p className="text-neutral-600">Real-time monitoring for {user?.full_name}</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <div className="border-2 border-black rounded-lg p-4 bg-white">
            <div className="text-sm text-neutral-600 mb-1">Total Teams</div>
            <div className="text-3xl font-bold font-mono">{stats?.total_teams || 0}</div>
          </div>

          <div className="border-2 border-black rounded-lg p-4 bg-white">
            <div className="text-sm text-neutral-600 mb-1">Managers</div>
            <div className="text-3xl font-bold font-mono">{stats?.total_managers || 0}</div>
          </div>

          <div className="border-2 border-black rounded-lg p-4 bg-white">
            <div className="text-sm text-neutral-600 mb-1">Developers</div>
            <div className="text-3xl font-bold font-mono">{stats?.total_developers || 0}</div>
          </div>

          <div className="border-2 border-black rounded-lg p-4 bg-white">
            <div className="text-sm text-neutral-600 mb-1">Total Requests</div>
            <div className="text-3xl font-bold font-mono">{changeRequests.length}</div>
          </div>

          <div className="border-2 border-black rounded-lg p-4 bg-white">
            <div className="text-sm text-neutral-600 mb-1">High Risk</div>
            <div className="text-3xl font-bold font-mono text-[#ea580c]">
              {stats?.high_risk_pending || 0}
            </div>
          </div>

          <div className="border-2 border-black rounded-lg p-4 bg-white">
            <div className="text-sm text-neutral-600 mb-1">Awaiting Approval</div>
            <div className="text-3xl font-bold font-mono text-[#eab308]">
              {stats?.awaiting_senior_approval || 0}
            </div>
          </div>
        </div>

        {/* Change Requests Table */}
        <div className="mb-8">
          <div className="mb-4 flex items-start justify-between">
            <div>
              <h3 className="text-xl font-bold mb-1">All Change Requests</h3>
              <p className="text-sm text-neutral-600">Real-time view of all change requests across all teams</p>
            </div>
            <div className="flex items-center gap-2">
              {activeFilters.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearFilters}
                  className="border-2 border-neutral-300 hover:border-[#dc2626] hover:text-[#dc2626]"
                >
                  Clear Filters ({activeFilters.length})
                </Button>
              )}
              <FilterDropdown
                label="Filter & Sort"
                options={[
                  // Sort options
                  { label: 'Date (Newest)', value: 'date-desc', type: 'sort' },
                  { label: 'Date (Oldest)', value: 'date-asc', type: 'sort' },
                  { label: 'Risk (High to Low)', value: 'risk-high', type: 'sort' },
                  // Risk filters
                  { label: 'Critical', value: 'Critical', type: 'filter', category: 'Risk Level', color: 'bg-[#dc2626] text-white border-[#dc2626]' },
                  { label: 'High', value: 'High', type: 'filter', category: 'Risk Level', color: 'bg-[#ea580c] text-white border-[#ea580c]' },
                  { label: 'Medium', value: 'Medium', type: 'filter', category: 'Risk Level', color: 'bg-[#eab308] text-white border-[#eab308]' },
                  { label: 'Low', value: 'Low', type: 'filter', category: 'Risk Level', color: 'bg-[#16a34a] text-white border-[#16a34a]' },
                  // Status filters
                  { label: 'Pending', value: 'Pending', type: 'filter', category: 'Status' },
                  { label: 'Approved', value: 'Approved', type: 'filter', category: 'Status' },
                  { label: 'Rejected', value: 'Rejected', type: 'filter', category: 'Status' },
                  { label: 'Merged', value: 'Merged', type: 'filter', category: 'Status' },
                  { label: 'Senior Approval', value: 'Awaiting Senior Approval', type: 'filter', category: 'Status' },
                  // Manager filters (dynamically added)
                  ...uniqueManagers.map(mgr => ({
                    label: `Manager: ${mgr}`,
                    value: mgr,
                    type: 'filter' as const,
                    category: 'Manager' as const
                  }))
                ]}
                onSelect={handleFilterSelect}
                activeFilters={activeFilters}
                showColoredBadges={true}
              />
            </div>
          </div>
          
          {filteredRequests.length === 0 && changeRequests.length === 0 ? (
            <div className="border-2 border-black rounded-lg p-8 text-center text-neutral-500">
              No change requests found
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="border-2 border-black rounded-lg p-8 text-center text-neutral-500">
              No requests match the selected filters. Try clearing filters.
            </div>
          ) : (
            <div className="border-2 border-black rounded-lg overflow-hidden">
              <div className="max-h-[600px] overflow-y-auto">
                <Table>
                <TableHeader>
                  <TableRow className="border-b-2 border-black bg-neutral-50">
                    <TableHead className="font-bold text-black">Developer</TableHead>
                    <TableHead className="font-bold text-black hidden md:table-cell">Manager</TableHead>
                    <TableHead className="font-bold text-black hidden xl:table-cell">Submitted</TableHead>
                    <TableHead className="font-bold text-black">Risk</TableHead>
                    <TableHead className="font-bold text-black">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((cr) => (
                    <TableRow key={cr.id} className="border-b border-neutral-200 hover:bg-neutral-50">
                      <TableCell>
                        <div className="font-mono text-sm font-semibold">{cr.author}</div>
                        <div className="font-mono text-xs text-neutral-500">{cr.commit_hash.substring(0, 7)}</div>
                        <div className="hidden lg:block text-xs text-neutral-600 max-w-xs truncate mt-1">
                          {cr.commit_message}
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {cr.manager_username ? (
                          <div className="text-sm">{cr.manager_username}</div>
                        ) : (
                          <span className="text-xs text-neutral-400">N/A</span>
                        )}
                      </TableCell>
                      <TableCell className="hidden xl:table-cell text-xs">
                        {formatDate(cr.submitted_at)}
                      </TableCell>
                      <TableCell>
                        <Badge className={`text-xs ${getRiskColor(cr.risk_level)}`}>
                          {cr.risk_level}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={`text-xs ${getStatusColor(cr.status)}`}>
                          {cr.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              </div>
            </div>
          )}
        </div>

        {/* Organization Hierarchy Tree - Collapsible */}
        <div className="border-2 border-black rounded-lg overflow-hidden bg-white">
          <button
            onClick={() => setShowHierarchy(!showHierarchy)}
            className="w-full border-b-2 border-black bg-neutral-50 px-6 py-4 flex items-center justify-between hover:bg-neutral-100 transition-colors"
          >
            <div>
              <h3 className="text-xl font-bold text-left">Organization Hierarchy</h3>
              <p className="text-sm text-neutral-600 mt-1 text-left">Visual tree structure of teams and developers</p>
            </div>
            <div className="text-2xl font-bold text-neutral-400">
              {showHierarchy ? '−' : '+'}
            </div>
          </button>
          
          {showHierarchy && (
            <div className="p-6">
              {hierarchy.length > 0 ? (
                <div className="space-y-1">
                  {hierarchy.map((manager, index) => renderTreeNode(manager, 0, index === hierarchy.length - 1))}
                </div>
              ) : (
                <div className="text-center py-8 text-neutral-500">
                  No teams assigned yet
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
