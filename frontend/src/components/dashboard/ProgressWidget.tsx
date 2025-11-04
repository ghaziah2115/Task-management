'use client'

import { TrendingUp, Target } from 'lucide-react'

interface ProgressWidgetProps {
  tasks: any[]
}

export default function ProgressWidget({ tasks }: ProgressWidgetProps) {
  const totalTasks = tasks.length
  const completedTasks = tasks.filter(t => t.status === 'COMPLETED').length
  const inProgressTasks = tasks.filter(t => t.status === 'IN_PROGRESS').length
  const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0

  // Calculate weekly progress (mock data for demo)
  const weeklyTasks = [
    { day: 'Mon', completed: 2, created: 3 },
    { day: 'Tue', completed: 3, created: 2 },
    { day: 'Wed', completed: 1, created: 4 },
    { day: 'Thu', completed: 4, created: 2 },
    { day: 'Fri', completed: 2, created: 3 },
    { day: 'Sat', completed: 1, created: 1 },
    { day: 'Sun', completed: 0, created: 2 },
  ]

  const maxValue = Math.max(...weeklyTasks.map(d => Math.max(d.completed, d.created)))

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-gray-900">Weekly Progress</h3>
        <div className="flex items-center gap-2 text-green-600">
          <TrendingUp className="w-5 h-5" />
          <span className="text-sm font-semibold">+12%</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Overall Completion</span>
          <span className="text-sm font-bold text-indigo-600">{completionRate.toFixed(0)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full transition-all duration-500"
            style={{ width: `${completionRate}%` }}
          ></div>
        </div>
      </div>

      {/* Weekly Chart */}
      <div className="space-y-3">
        {weeklyTasks.map((day, index) => (
          <div key={day.day} className="flex items-center gap-3">
            <div className="w-10 text-xs font-medium text-gray-600">{day.day}</div>
            <div className="flex-1 flex gap-1">
              {/* Completed bars */}
              <div
                className="bg-gradient-to-r from-green-500 to-emerald-500 h-6 rounded transition-all duration-300 hover:opacity-80"
                style={{ width: `${(day.completed / maxValue) * 100}%` }}
                title={`${day.completed} completed`}
              ></div>
              {/* Created bars */}
              <div
                className="bg-gradient-to-r from-blue-500 to-cyan-500 h-6 rounded transition-all duration-300 hover:opacity-80"
                style={{ width: `${(day.created / maxValue) * 100}%` }}
                title={`${day.created} created`}
              ></div>
            </div>
            <div className="w-12 text-right text-xs text-gray-500">
              {day.completed + day.created}
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center justify-center gap-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm bg-gradient-to-r from-green-500 to-emerald-500"></div>
          <span className="text-gray-600">Completed</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm bg-gradient-to-r from-blue-500 to-cyan-500"></div>
          <span className="text-gray-600">Created</span>
        </div>
      </div>
    </div>
  )
}

