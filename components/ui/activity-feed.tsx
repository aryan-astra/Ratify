'use client';

import { useEffect, useState } from 'react';
import { getActivityFeed } from '@/lib/api';
import { Clock, Upload, CheckCircle2, XCircle } from 'lucide-react';

interface ActivityLog {
  id: string;
  type: 'submitted' | 'approved' | 'rejected';
  author: string;
  change_request_id: string;
  created_at: string;
}

interface ActivityFeedProps {
  userId?: string;
  userRole?: 'Developer' | 'Manager' | 'Senior Manager';
}

export function ActivityFeed({ userId, userRole }: ActivityFeedProps) {
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadActivities = async () => {
      setLoading(true);
      const response = await getActivityFeed(20, userId, userRole);
      if (response.success && response.data) {
        setActivities(response.data);
      }
      setLoading(false);
    };

    loadActivities();
    // Simulate real-time updates every 30 seconds
    const interval = setInterval(loadActivities, 30000);
    return () => clearInterval(interval);
  }, [userId, userRole]);

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'submitted':
        return <Upload className="w-5 h-5" />;
      case 'approved':
        return <CheckCircle2 className="w-5 h-5" />;
      case 'rejected':
        return <XCircle className="w-5 h-5" />;
      default:
        return <div className="w-2 h-2 rounded-full bg-neutral-400" />;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'submitted':
        return 'text-blue-600';
      case 'approved':
        return 'text-[#16a34a]';
      case 'rejected':
        return 'text-[#dc2626]';
      default:
        return 'text-neutral-600';
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) return `${diffDays}d ago`;
    if (diffHours > 0) return `${diffHours}h ago`;
    if (diffMins > 0) return `${diffMins}m ago`;
    return 'Just now';
  };

  return (
    <div className="bg-white border-2 border-black rounded-lg p-4">
      <div className="flex items-center gap-2 mb-4 pb-3 border-b-2 border-neutral-200">
        <Clock className="w-5 h-5" />
        <h3 className="text-lg font-bold">Activity Feed</h3>
      </div>

      {loading ? (
        <div className="text-center text-neutral-500 py-8">Loading activities...</div>
      ) : activities.length === 0 ? (
        <div className="text-center text-neutral-500 py-8">No recent activity</div>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start gap-3 p-2 hover:bg-neutral-50 rounded transition-colors"
            >
              <div className={`flex-shrink-0 mt-0.5 ${getActionColor(activity.type)}`}>
                {getActionIcon(activity.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm">
                  <span className="font-semibold">{activity.author}</span>{' '}
                  <span className={getActionColor(activity.type)}>
                    {activity.type}
                  </span>{' '}
                  {activity.change_request_id && (
                    <span className="font-mono text-xs bg-neutral-100 px-1.5 py-0.5 rounded">
                      {activity.change_request_id}
                    </span>
                  )}
                </p>
                <p className="text-xs text-neutral-400 mt-1">
                  {formatTime(activity.created_at)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
