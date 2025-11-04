'use client'

import { useState } from 'react'
import { Clock, CheckCircle, AlertCircle, MoreVertical, Edit, Trash, Users } from 'lucide-react'

interface Task {
  id: string
  title: string
  description: string
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED'
  creator: { name: string }
  assignedUsers: Array<{ name: string }>
  subTasks: any[]
}

interface KanbanProps {
  tasks: Task[]
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
}

export default function KanbanBoard({ tasks, onEdit, onDelete }: KanbanProps) {
  const [showMenu, setShowMenu] = useState<string | null>(null)

  const columns = [
    { status: 'PENDING', title: 'To Do', icon: AlertCircle, color: 'yellow' },
    { status: 'IN_PROGRESS', title: 'In Progress', icon: Clock, color: 'blue' },
    { status: 'COMPLETED', title: 'Completed', icon: CheckCircle, color: 'green' },
  ]

  const getColumnTasks = (status: string) => {
    return tasks.filter(t => t.status === status)
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {columns.map((column) => {
        const Icon = column.icon
        const columnTasks = getColumnTasks(column.status)

        return (
          <div key={column.status} className="bg-gray-50 rounded-2xl p-4">
            {/* Column Header */}
            <div className="flex items-center gap-2 mb-4">
              <Icon className={`w-5 h-5 text-${column.color}-600`} />
              <h3 className="font-semibold text-gray-900">{column.title}</h3>
              <span className="ml-auto text-sm text-gray-500 bg-white px-2.5 py-1 rounded-full">
                {columnTasks.length}
              </span>
            </div>

            {/* Task Cards */}
            <div className="space-y-3">
              {columnTasks.map((task) => (
                <div
                  key={task.id}
                  className="bg-white rounded-xl p-4 border border-gray-200 hover:shadow-md transition-all duration-200 cursor-pointer group"
                >
                  {/* Card Header */}
                  <div className="flex items-start justify-between mb-3">
                    <h4 className="font-semibold text-gray-900 line-clamp-2 flex-1">
                      {task.title}
                    </h4>
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          setShowMenu(showMenu === task.id ? null : task.id)
                        }}
                        className="p-1 hover:bg-gray-100 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <MoreVertical className="w-4 h-4 text-gray-500" />
                      </button>

                      {showMenu === task.id && (
                        <div className="absolute right-0 mt-1 w-40 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-10">
                          <button
                            onClick={() => {
                              onEdit(task)
                              setShowMenu(null)
                            }}
                            className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                          >
                            <Edit className="w-4 h-4" />
                            Edit
                          </button>
                          <button
                            onClick={() => {
                              onDelete(task.id)
                              setShowMenu(null)
                            }}
                            className="w-full px-4 py-2 text-left text-sm hover:bg-red-50 text-red-600 flex items-center gap-2"
                          >
                            <Trash className="w-4 h-4" />
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {task.description}
                  </p>

                  {/* Footer */}
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center gap-2">
                      {task.subTasks.length > 0 && (
                        <span className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-md">
                          <CheckCircle className="w-3 h-3" />
                          {task.subTasks.length}
                        </span>
                      )}
                      {task.assignedUsers.length > 0 && (
                        <span className="flex items-center gap-1 bg-indigo-50 px-2 py-1 rounded-md text-indigo-600">
                          <Users className="w-3 h-3" />
                          {task.assignedUsers.length}
                        </span>
                      )}
                    </div>
                    <div className="text-gray-400">
                      {task.creator.name.split(' ')[0]}
                    </div>
                  </div>
                </div>
              ))}

              {columnTasks.length === 0 && (
                <div className="text-center py-8 text-gray-400 text-sm">
                  No tasks in {column.title.toLowerCase()}
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

