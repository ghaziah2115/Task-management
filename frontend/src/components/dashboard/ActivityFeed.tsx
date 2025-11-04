'use client'

import { Clock, CheckCircle, UserPlus, Mail, AlertCircle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface Activity {
  id: string
  type: 'task_created' | 'task_completed' | 'user_invited' | 'invitation_accepted'
  message: string
  time: Date
  user?: string
}

interface ActivityFeedProps {
  tasks: any[]
  notifications: any[]
}

export default function ActivityFeed({ tasks, notifications }: ActivityFeedProps) {
  // Generate activity from tasks and notifications
  const activities: Activity[] = [
    ...tasks.slice(0, 5).map(t => ({
      id: t.id,
      type: t.status === 'COMPLETED' ? 'task_completed' as const : 'task_created' as const,
      message: t.status === 'COMPLETED' ? `Completed: ${t.title}` : `Created: ${t.title}`,
      time: new Date(t.createdAt),
      user: t.creator.name,
    })),
    ...notifications.slice(0, 3).map(n => ({
      id: n.id,
      type: 'user_invited' as const,
      message: n.message,
      time: new Date(n.createdAt),
    })),
  ].sort((a, b) => b.time.getTime() - a.time.getTime()).slice(0, 8)

  const getIcon = (type: string) => {
    switch (type) {
      case 'task_completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'task_created':
        return <AlertCircle className="w-5 h-5 text-blue-600" />
      case 'user_invited':
        return <UserPlus className="w-5 h-5 text-purple-600" />
      default:
        return <Clock className="w-5 h-5 text-gray-600" />
    }
  }

  const getBgColor = (type: string) => {
    switch (type) {
      case 'task_completed':
        return 'bg-green-50 border-green-200'
      case 'task_created':
        return 'bg-blue-50 border-blue-200'
      case 'user_invited':
        return 'bg-purple-50 border-purple-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Activity</h3>
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {activities.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Clock className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No recent activity</p>
          </div>
        ) : (
          activities.map((activity) => (
            <div
              key={activity.id}
              className={`p-3 rounded-xl border transition-all hover:shadow-md ${getBgColor(activity.type)}`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5">{getIcon(activity.type)}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 font-medium line-clamp-2">
                    {activity.message}
                  </p>
                  {activity.user && (
                    <p className="text-xs text-gray-600 mt-1">by {activity.user}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    {formatDistanceToNow(activity.time, { addSuffix: true })}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

