'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getChangeRequests } from '@/lib/api';
import { type RiskLevel, type ChangeRequestStatus } from '@/lib/mockData';
import { Sparkles } from 'lucide-react';

interface ChangeRequest {
  id: string;
  commit_hash: string;
  commit_message: string;
  branch: string;
  risk_level: RiskLevel;
  status: ChangeRequestStatus;
  author: string;
  submitted_at: string;
  hours_pending?: number;
}

export default function DeveloperDashboard() {
  const router = useRouter();
  const [username, setUsername] = useState<string>('');
  const [userId, setUserId] = useState<string>('');
  const [changeRequests, setChangeRequests] = useState<ChangeRequest[]>([]);
  const [managerInfo, setManagerInfo] = useState<{ name: string; username: string } | null>(null);
  const [seniorManagerInfo, setSeniorManagerInfo] = useState<{ name: string; username: string } | null>(null);
  const [teamId, setTeamId] = useState<string>('');
  const [loading, setLoading] = useState(true);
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
    if (user.level !== 1) {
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
        if (data.data.manager) {
          setManagerInfo(data.data.manager);
        }
        if (data.data.senior_manager) {
          setSeniorManagerInfo(data.data.senior_manager);
        }
        if (data.data.team_id) {
          setTeamId(data.data.team_id);
        }
      }
    };
    
    loadHierarchy();
    
    // Fetch user's change requests from API
    const loadRequests = async (isAutoRefresh = false) => {
      if (!isAutoRefresh) {
        setLoading(true);
      } else {
        setIsRefreshing(true);
      }
      const response = await getChangeRequests(user.id);
      if (response.success && response.data) {
        setChangeRequests(response.data);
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
    if (userId) {
      setIsRefreshing(true);
      const response = await getChangeRequests(userId);
      if (response.success && response.data) {
        setChangeRequests(response.data);
      }
      setIsRefreshing(false);
    }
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

  const getStatusColor = (status: ChangeRequestStatus): string => {
    if (status === 'Approved') return 'bg-[#16a34a] text-white border-[#16a34a]';
    if (status === 'Rejected') return 'bg-[#dc2626] text-white border-[#dc2626]';
    if (status === 'Merged') return 'bg-[#6b7280] text-white border-[#6b7280]';
    if (status === 'Conflict') return 'bg-[#dc2626] text-white border-[#dc2626]';
    return 'bg-[#eab308] text-white border-[#eab308]';
  };

  if (!username) return null;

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
            <span className="text-sm font-medium text-neutral-600">Developer Portal</span>
            <button
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              className="ml-3 px-2 py-1 text-xs border-2 border-black rounded hover:bg-neutral-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
              title="Refresh change requests"
            >
              {isRefreshing ? '↻' : '↻'}
            </button>
            </div>
            <div className="flex items-center gap-4">
            <div className="text-sm">
              <span className="text-neutral-600">Signed in as </span>
              <span className="font-semibold">{username}</span>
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
        {/* Team and Manager Info */}
        <div className="mb-6 flex flex-wrap gap-4">
          {teamId && (
            <div className="border-2 border-black rounded-lg px-4 py-3 bg-white">
              <div className="text-xs text-neutral-600 mb-1">Team</div>
              <div className="font-mono font-semibold text-sm">{teamId}</div>
            </div>
          )}
          {managerInfo && (
            <div className="border-2 border-black rounded-lg px-4 py-3 bg-white">
              <div className="text-xs text-neutral-600 mb-1">Manager</div>
              <div className="font-semibold text-sm">{managerInfo.name}</div>
              <div className="text-xs text-neutral-500">@{managerInfo.username}</div>
            </div>
          )}
          {seniorManagerInfo && (
            <div className="border-2 border-black rounded-lg px-4 py-3 bg-white">
              <div className="text-xs text-neutral-600 mb-1">Senior Manager</div>
              <div className="font-semibold text-sm">{seniorManagerInfo.name}</div>
              <div className="text-xs text-neutral-500">@{seniorManagerInfo.username}</div>
            </div>
          )}
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-2">Change Requests</h2>
          <p className="text-neutral-600">Track status and approval history for your submitted changes</p>
        </div>

        {changeRequests.length === 0 ? (
          <div className="border-2 border-neutral-200 rounded-lg p-12 text-center">
            <p className="text-neutral-500">No change requests submitted</p>
          </div>
        ) : (
          <div className="border-2 border-black rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-b-2 border-black bg-neutral-50">
                  <TableHead className="font-bold text-black">Commit ID</TableHead>
                  <TableHead className="font-bold text-black">Message</TableHead>
                  <TableHead className="font-bold text-black">Risk</TableHead>
                  <TableHead className="font-bold text-black">Status</TableHead>
                  <TableHead className="font-bold text-black">Submitted</TableHead>
                  <TableHead className="font-bold text-black w-24"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-neutral-500 py-8">
                      Loading your change requests...
                    </TableCell>
                  </TableRow>
                ) : changeRequests.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-neutral-500 py-8">
                      No change requests found. Submit your first change!
                    </TableCell>
                  </TableRow>
                ) : (
                  changeRequests.map((cr) => (
                    <TableRow key={cr.id} className="border-b border-neutral-200">
                      <TableCell className="font-mono text-sm font-semibold">{cr.commit_hash}</TableCell>
                      <TableCell className="max-w-md">
                        <div className="truncate" title={cr.commit_message}>{cr.commit_message}</div>
                      </TableCell>
                      <TableCell>
                        <Badge className={`font-semibold ${getRiskColor(cr.risk_level)}`}>
                          {cr.risk_level}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={`font-semibold flex items-center gap-1 w-fit ${getStatusColor(cr.status)}`}>
                          {cr.status === 'Pending' && (
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <circle cx="12" cy="12" r="10" strokeWidth="2"/>
                              <path d="M12 6v6l4 2" strokeWidth="2" strokeLinecap="round"/>
                            </svg>
                          )}
                          {cr.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-neutral-600">
                        {new Date(cr.submitted_at).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </TableCell>
                      <TableCell>
                        <Link href={`/inspect/${cr.id}`}>
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="border-2 border-neutral-300 hover:border-black text-xs"
                          >
                            Inspect
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </main>
    </div>
  );
}
