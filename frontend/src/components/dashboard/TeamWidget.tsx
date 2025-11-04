'use client'

import { Users, Crown, Star } from 'lucide-react'

interface TeamWidgetProps {
  tasks: any[]
}

export default function TeamWidget({ tasks }: TeamWidgetProps) {
  // Extract all unique team members from tasks
  const teamMembers = new Map()
  
  tasks.forEach(task => {
    // Add creator
    if (task.creator && !teamMembers.has(task.creator.email)) {
      teamMembers.set(task.creator.email, {
        name: task.creator.name,
        email: task.creator.email,
        tasksCount: 1,
        role: 'Creator',
      })
    } else if (task.creator) {
      const member = teamMembers.get(task.creator.email)
      member.tasksCount++
    }

    // Add assigned users
    task.assignedUsers?.forEach((user: any) => {
      if (!teamMembers.has(user.email)) {
        teamMembers.set(user.email, {
          name: user.name,
          email: user.email,
          tasksCount: 1,
          role: 'Member',
        })
      } else {
        const member = teamMembers.get(user.email)
        member.tasksCount++
      }
    })
  })

  const team = Array.from(teamMembers.values())
    .sort((a, b) => b.tasksCount - a.tasksCount)
    .slice(0, 6)

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const getGradient = (index: number) => {
    const gradients = [
      'from-indigo-600 to-purple-600',
      'from-pink-600 to-rose-600',
      'from-orange-600 to-yellow-600',
      'from-green-600 to-emerald-600',
      'from-blue-600 to-cyan-600',
      'from-violet-600 to-fuchsia-600',
    ]
    return gradients[index % gradients.length]
  }

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-900">Team Members</h3>
        <div className="flex items-center gap-1 text-sm text-gray-600">
          <Users className="w-4 h-4" />
          {team.length}
        </div>
      </div>

      <div className="space-y-3">
        {team.map((member, index) => (
          <div
            key={member.email}
            className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-all cursor-pointer group"
          >
            <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${getGradient(index)} flex items-center justify-center text-white font-bold text-sm shadow-md`}>
              {getInitials(member.name)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <div className="text-sm font-semibold text-gray-900 truncate">{member.name}</div>
                {index === 0 && <Crown className="w-4 h-4 text-yellow-500" />}
              </div>
              <div className="text-xs text-gray-500 truncate">{member.email}</div>
            </div>
            <div className="flex items-center gap-1 px-2 py-1 bg-indigo-50 rounded-lg">
              <Star className="w-3 h-3 text-indigo-600" />
              <span className="text-xs font-bold text-indigo-600">{member.tasksCount}</span>
            </div>
          </div>
        ))}
      </div>

      {team.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No team members yet</p>
        </div>
      )}
    </div>
  )
}

