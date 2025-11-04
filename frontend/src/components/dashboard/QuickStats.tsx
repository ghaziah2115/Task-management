'use client'

import { CheckCircle2, Clock, ListTodo, TrendingUp, Zap, Users, Calendar, Target } from 'lucide-react'

interface QuickStatsProps {
  tasks: any[]
}

export default function QuickStats({ tasks }: QuickStatsProps) {
  const totalTasks = tasks.length
  const completedTasks = tasks.filter(t => t.status === 'COMPLETED').length
  const inProgressTasks = tasks.filter(t => t.status === 'IN_PROGRESS').length
  const pendingTasks = tasks.filter(t => t.status === 'PENDING').length
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  // Count unique collaborators
  const uniqueCollaborators = new Set()
  tasks.forEach(task => {
    task.assignedUsers?.forEach((user: any) => uniqueCollaborators.add(user.email))
  })

  // Calculate productivity score (mock)
  const productivityScore = Math.min(100, Math.round((completedTasks * 15) + (inProgressTasks * 8) + 50))

  const stats = [
    {
      title: 'Total Tasks',
      value: totalTasks,
      icon: ListTodo,
      gradient: 'from-blue-500 to-cyan-500',
      bgGradient: 'from-blue-50 to-cyan-50',
      change: '+3 this week',
      changePositive: true,
    },
    {
      title: 'Completed',
      value: completedTasks,
      icon: CheckCircle2,
      gradient: 'from-green-500 to-emerald-500',
      bgGradient: 'from-green-50 to-emerald-50',
      change: `${completionRate}% done`,
      changePositive: true,
    },
    {
      title: 'In Progress',
      value: inProgressTasks,
      icon: Clock,
      gradient: 'from-orange-500 to-yellow-500',
      bgGradient: 'from-orange-50 to-yellow-50',
      change: `${pendingTasks} pending`,
      changePositive: inProgressTasks > pendingTasks,
    },
    {
      title: 'Team Members',
      value: uniqueCollaborators.size,
      icon: Users,
      gradient: 'from-purple-500 to-pink-500',
      bgGradient: 'from-purple-50 to-pink-50',
      change: 'Active now',
      changePositive: true,
    },
    {
      title: 'Productivity Score',
      value: productivityScore,
      icon: Zap,
      gradient: 'from-indigo-500 to-purple-500',
      bgGradient: 'from-indigo-50 to-purple-50',
      change: '+8 points',
      changePositive: true,
      showPercent: true,
    },
    {
      title: 'This Week',
      value: totalTasks,
      icon: Calendar,
      gradient: 'from-rose-500 to-pink-500',
      bgGradient: 'from-rose-50 to-pink-50',
      change: 'On track',
      changePositive: true,
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon
        return (
          <div
            key={stat.title}
            className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 card-hover group"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.bgGradient} group-hover:scale-110 transition-transform`}>
                <Icon className={`w-6 h-6 text-${stat.gradient.split(' ')[0].replace('from-', '')}`} />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {stat.value}{stat.showPercent && '%'}
            </div>
            <div className="text-sm text-gray-600 mb-2">{stat.title}</div>
            <div className={`text-xs font-medium ${stat.changePositive ? 'text-green-600' : 'text-gray-500'} flex items-center gap-1`}>
              {stat.changePositive && <TrendingUp className="w-3 h-3" />}
              {stat.change}
            </div>
          </div>
        )
      })}
    </div>
  )
}

