'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/auth'
import api from '@/lib/axios'
import { toast } from 'sonner'
import io from 'socket.io-client'
import Sidebar from '@/components/dashboard/Sidebar'
import TopNavbar from '@/components/dashboard/TopNavbar'
import StatsCards from '@/components/dashboard/StatsCards'
import KanbanBoard from '@/components/dashboard/KanbanBoard'
import CreateTaskModal from '@/components/dashboard/CreateTaskModal'
import InviteUserModal from '@/components/dashboard/InviteUserModal'
import { Plus, UserPlus, Mail } from 'lucide-react'

interface Task {
  id: string
  title: string
  description: string
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED'
  createdAt: string
  creator: { name: string; email: string }
  assignedUsers: Array<{ id: string; name: string }>
  subTasks: any[]
}

interface Invitation {
  id: string
  task: { id: string; title: string; description: string }
  sender: { name: string }
}

export default function DashboardPage() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuthStore()
  const [activeTab, setActiveTab] = useState('overview')
  const [tasks, setTasks] = useState<Task[]>([])
  const [invitations, setInvitations] = useState<Invitation[]>([])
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
      const [tasksRes, invitesRes] = await Promise.all([
        api.get('/tasks/my-tasks'),
        api.get('/invitations/my-invitations')
      ])
      setTasks(tasksRes.data)
      setInvitations(invitesRes.data)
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

  const handleEditTask = async (taskData: any) => {
    if (!editingTask) return

    try {
      await api.patch(`/tasks/${editingTask.id}`, {
        title: taskData.title,
        description: taskData.description,
        status: taskData.status
      })
      toast.success('Task updated!')
      setEditingTask(null)
      fetchData()
    } catch (error) {
      toast.error('Failed to update task')
    }
  }

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return

    try {
      await api.delete(`/tasks/${taskId}`)
      toast.success('Task deleted!')
      fetchData()
    } catch (error) {
      toast.error('Failed to delete task')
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
            <div className="mb-6 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-2xl p-6 animate-slide-in-right">
              <div className="flex items-center gap-2 mb-4">
                <Mail className="w-5 h-5 text-yellow-600" />
                <h3 className="font-bold text-gray-900">Pending Invitations ({invitations.length})</h3>
              </div>
              <div className="space-y-3">
                {invitations.map((inv) => (
                  <div key={inv.id} className="bg-white rounded-xl p-4 border border-yellow-200 flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-gray-900">{inv.task.title}</p>
                      <p className="text-sm text-gray-600">Invited by {inv.sender.name}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleInvitation(inv.id, 'accept')}
                        className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-all"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleInvitation(inv.id, 'reject')}
                        className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-all"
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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome back, {user?.name}! 👋
            </h1>
            <p className="text-gray-600">Here's what's happening with your tasks today</p>
          </div>

          {/* Stats Cards */}
          <div className="mb-8">
            <StatsCards tasks={tasks} />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 mb-6">
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Create Task
            </button>
            <button
              onClick={() => setShowInviteModal(true)}
              className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg flex items-center gap-2"
            >
              <UserPlus className="w-5 h-5" />
              Invite User
            </button>
          </div>

          {/* Kanban Board */}
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <KanbanBoard
              tasks={tasks}
              onEdit={setEditingTask}
              onDelete={handleDeleteTask}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <CreateTaskModal
        isOpen={showCreateModal || !!editingTask}
        onClose={() => {
          setShowCreateModal(false)
          setEditingTask(null)
        }}
        onSubmit={editingTask ? handleEditTask : handleCreateTask}
      />

      <InviteUserModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        tasks={tasks}
      />
    </div>
  )
}
