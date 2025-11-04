'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/auth'
import api from '@/lib/axios'
import { toast } from 'sonner'
import io from 'socket.io-client'
import Sidebar from '@/components/dashboard/Sidebar'
import TopNavbar from '@/components/dashboard/TopNavbar'
import QuickStats from '@/components/dashboard/QuickStats'
import TaskCompletionChart from '@/components/dashboard/TaskCompletionChart'
import ActivityFeed from '@/components/dashboard/ActivityFeed'
import ProgressWidget from '@/components/dashboard/ProgressWidget'
import TeamWidget from '@/components/dashboard/TeamWidget'
import CreateTaskModal from '@/components/dashboard/CreateTaskModal'
import InviteUserModal from '@/components/dashboard/InviteUserModal'
import { Plus, UserPlus, Mail, ArrowRight, Rocket, TrendingUp } from 'lucide-react'

interface Task {
  id: string
  title: string
  description: string
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED'
  createdAt: string
  creator: { name: string; email: string }
  assignedUsers: Array<{ id: string; name: string; email: string }>
  subTasks: any[]
}

interface Invitation {
  id: string
  task: { id: string; title: string; description: string }
  sender: { name: string }
}

interface Notification {
  id: string
  message: string
  isRead: boolean
  createdAt: string
}

export default function DashboardPage() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuthStore()
  const [activeTab, setActiveTab] = useState('overview')
  const [tasks, setTasks] = useState<Task[]>([])
  const [invitations, setInvitations] = useState<Invitation[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }

    fetchData()
    connectWebSocket()
  }, [isAuthenticated])

  const fetchData = async () => {
    try {
      const [tasksRes, invitesRes, notifsRes] = await Promise.all([
        api.get('/tasks/my-tasks'),
        api.get('/invitations/my-invitations'),
        api.get('/notifications/unread')
      ])
      setTasks(tasksRes.data)
      setInvitations(invitesRes.data)
      setNotifications(notifsRes.data)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const connectWebSocket = () => {
    const socket = io('http://localhost:3000', { path: '/socket.io' })

    socket.on('connect', () => {
      if (user) {
        socket.emit('register', user.id)
      }
    })

    socket.on('notification', (notification: any) => {
      toast.success(notification.message, {
        description: 'New notification',
        duration: 5000,
      })
      fetchData()
    })

    return () => socket.disconnect()
  }

  const handleCreateTask = async (taskData: any) => {
    try {
      await api.post('/tasks', taskData)
      toast.success('Task created successfully!')
      setShowCreateModal(false)
      fetchData()
    } catch (error) {
      toast.error('Failed to create task')
    }
  }

  const handleInvitation = async (invitationId: string, action: 'accept' | 'reject') => {
    try {
      await api.patch(`/invitations/${invitationId}/${action}`)
      toast.success(`Invitation ${action}ed!`)
      fetchData()
    } catch (error) {
      toast.error(`Failed to ${action} invitation`)
    }
  }

  if (!isAuthenticated) return null

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNavbar />

        <main className="flex-1 overflow-y-auto p-8">
          {/* Pending Invitations */}
          {invitations.length > 0 && (
            <div className="mb-6 bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-2xl p-6 animate-slide-in-right shadow-md">
              <div className="flex items-center gap-2 mb-4">
                <Mail className="w-6 h-6 text-yellow-600" />
                <h3 className="font-bold text-gray-900 text-lg">You have {invitations.length} pending invitation{invitations.length > 1 ? 's' : ''}!</h3>
              </div>
              <div className="space-y-3">
                {invitations.map((inv) => (
                  <div key={inv.id} className="bg-white rounded-xl p-4 border border-yellow-200 flex justify-between items-center shadow-sm hover:shadow-md transition-all">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 text-lg">{inv.task.title}</p>
                      <p className="text-sm text-gray-600 mt-1">{inv.task.description}</p>
                      <p className="text-xs text-gray-500 mt-2">Invited by {inv.sender.name}</p>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleInvitation(inv.id, 'accept')}
                        className="px-5 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white text-sm rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all shadow-md font-semibold"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleInvitation(inv.id, 'reject')}
                        className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 text-white text-sm rounded-lg hover:from-red-700 hover:to-rose-700 transition-all shadow-md font-semibold"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Welcome back, {user?.name}! 👋
            </h1>
            <p className="text-gray-600 text-lg flex items-center gap-2">
              Here's what's happening with your tasks today
              <Rocket className="w-5 h-5 text-indigo-600" />
            </p>
          </div>

          {/* Quick Stats - 6 Cards */}
          <div className="mb-8">
            <QuickStats tasks={tasks} />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 mb-8">
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-xl flex items-center gap-3 text-lg"
            >
              <Plus className="w-6 h-6" />
              Create Task
            </button>
            <button
              onClick={() => setShowInviteModal(true)}
              className="px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:from-green-700 hover:to-emerald-700 transition-all shadow-xl flex items-center gap-3 text-lg"
            >
              <UserPlus className="w-6 h-6" />
              Invite User
            </button>
            <button
              onClick={() => router.push('/my-tasks')}
              className="px-8 py-4 bg-white border-2 border-indigo-600 text-indigo-600 rounded-xl font-semibold hover:bg-indigo-50 transition-all shadow-lg flex items-center gap-3 text-lg"
            >
              View All Tasks
              <ArrowRight className="w-6 h-6" />
            </button>
          </div>

          {/* Charts and Widgets Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Task Completion Chart */}
            <div className="lg:col-span-1">
              <TaskCompletionChart tasks={tasks} />
            </div>

            {/* Progress Widget */}
            <div className="lg:col-span-1">
              <ProgressWidget tasks={tasks} />
            </div>

            {/* Team Widget */}
            <div className="lg:col-span-1">
              <TeamWidget tasks={tasks} />
            </div>
          </div>

          {/* Activity Feed & Recent Tasks */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Activity Feed */}
            <ActivityFeed tasks={tasks} notifications={notifications} />

            {/* Recent Tasks Preview */}
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-900">Recent Tasks</h3>
                <button
                  onClick={() => router.push('/my-tasks')}
                  className="text-indigo-600 hover:text-indigo-700 font-semibold text-sm flex items-center gap-1"
                >
                  View All <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : tasks.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📋</div>
                  <p className="text-gray-500 mb-4">No tasks yet</p>
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg inline-flex items-center gap-2"
                  >
                    <Plus className="w-5 h-5" />
                    Create First Task
                  </button>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {tasks.slice(0, 5).map((task) => (
                    <div
                      key={task.id}
                      className="p-4 border border-gray-200 rounded-xl hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer group"
                      onClick={() => router.push('/my-tasks')}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">{task.title}</h4>
                          <p className="text-sm text-gray-600 mt-1 line-clamp-1">{task.description}</p>
                          <div className="flex items-center gap-3 mt-2">
                            {task.assignedUsers.length > 0 && (
                              <div className="flex -space-x-2">
                                {task.assignedUsers.slice(0, 3).map((u: any, i: number) => (
                                  <div
                                    key={u.id}
                                    className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 border-2 border-white flex items-center justify-center text-white text-xs font-bold"
                                    title={u.name}
                                  >
                                    {u.name.charAt(0)}
                                  </div>
                                ))}
                                {task.assignedUsers.length > 3 && (
                                  <div className="w-6 h-6 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-gray-600 text-xs font-bold">
                                    +{task.assignedUsers.length - 3}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          task.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                          task.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {task.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Modals */}
      <CreateTaskModal
        isOpen={showCreateModal || !!editingTask}
        onClose={() => {
          setShowCreateModal(false)
          setEditingTask(null)
        }}
        onSubmit={handleCreateTask}
      />

      <InviteUserModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        tasks={tasks}
      />
    </div>
  )
}
