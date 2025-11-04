'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/auth'
import api from '@/lib/axios'
import { toast } from 'sonner'
import Sidebar from '@/components/dashboard/Sidebar'
import TopNavbar from '@/components/dashboard/TopNavbar'
import InviteUserModal from '@/components/dashboard/InviteUserModal'
import { Users, UserPlus, Mail, Clock, CheckCircle, XCircle, Crown, Search } from 'lucide-react'

interface TeamMember {
  id: string
  name: string
  email: string
  role: string
}

interface SentInvitation {
  id: string
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED'
  email: string | null
  createdAt: string
  receiver: {
    id: string
    name: string
    email: string
  } | null
  task: {
    id: string
    title: string
  }
}

export default function TeamPage() {
  const router = useRouter()
  const { isAuthenticated, user } = useAuthStore()
  const [activeTab, setActiveTab] = useState('team')
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [sentInvitations, setSentInvitations] = useState<SentInvitation[]>([])
  const [loading, setLoading] = useState(true)
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [tasks, setTasks] = useState([])
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    fetchData()
  }, [isAuthenticated])

  const fetchData = async () => {
    try {
      const [invitesRes, tasksRes, usersRes] = await Promise.all([
        api.get('/invitations/sent'),
        api.get('/tasks/my-tasks'),
        api.get('/users/search?q='),
      ])

      setSentInvitations(invitesRes.data)
      setTasks(tasksRes.data)

      // Build team members list from collaborators
      const collaboratorsMap = new Map()
      
      tasksRes.data.forEach((task: any) => {
        task.assignedUsers?.forEach((u: any) => {
          if (u.id !== user?.id) { // Exclude self
            collaboratorsMap.set(u.id, {
              id: u.id,
              name: u.name,
              email: u.email,
              role: u.role || 'USER',
            })
          }
        })
      })

      setTeamMembers(Array.from(collaboratorsMap.values()))
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: Clock }
      case 'ACCEPTED':
        return { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle }
      case 'REJECTED':
        return { bg: 'bg-red-100', text: 'text-red-800', icon: XCircle }
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-800', icon: Clock }
    }
  }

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

  const filteredMembers = teamMembers.filter(member =>
    member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const cancelInvitation = async (invitationId: string) => {
    if (!confirm('Cancel this invitation?')) return

    try {
      await api.delete(`/invitations/${invitationId}`)
      toast.success('Invitation cancelled')
      fetchData()
    } catch (error) {
      toast.error('Failed to cancel invitation')
    }
  }

  if (!isAuthenticated) return null

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNavbar />

        <main className="flex-1 overflow-y-auto p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <Users className="w-8 h-8 text-indigo-600" />
              Team & Invitations
            </h1>
            <p className="text-gray-600">Manage your team members and track invitations</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-gray-900">{teamMembers.length}</div>
                  <div className="text-sm text-gray-600 mt-1">Team Members</div>
                </div>
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center">
                  <Users className="w-7 h-7 text-indigo-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-yellow-600">
                    {sentInvitations.filter(i => i.status === 'PENDING').length}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">Pending Invitations</div>
                </div>
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-yellow-100 to-orange-100 flex items-center justify-center">
                  <Clock className="w-7 h-7 text-yellow-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-green-600">
                    {sentInvitations.filter(i => i.status === 'ACCEPTED').length}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">Accepted</div>
                </div>
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center">
                  <CheckCircle className="w-7 h-7 text-green-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Invite Button */}
          <div className="mb-6">
            <button
              onClick={() => setShowInviteModal(true)}
              className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg flex items-center gap-2"
            >
              <UserPlus className="w-5 h-5" />
              Invite New Member
            </button>
          </div>

          {/* Team Members Section */}
          <div className="mb-8">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Team Members ({teamMembers.length})</h2>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search members..."
                    className="pl-11 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="p-6">
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : filteredMembers.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p className="text-gray-500">
                      {searchQuery ? 'No members found' : 'No team members yet'}
                    </p>
                    {!searchQuery && (
                      <p className="text-sm text-gray-400 mt-2">
                        Invite users to collaborate on tasks to build your team
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredMembers.map((member, index) => (
                      <div
                        key={member.id}
                        className="p-5 border border-gray-200 rounded-xl hover:border-indigo-300 hover:shadow-md transition-all bg-gradient-to-br from-white to-gray-50"
                      >
                        <div className="flex items-center gap-4 mb-3">
                          <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${getGradient(index)} flex items-center justify-center text-white font-bold text-lg shadow-lg`}>
                            {getInitials(member.name)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <div className="text-base font-bold text-gray-900 truncate">{member.name}</div>
                              {member.role === 'ADMIN' && <Crown className="w-4 h-4 text-yellow-500" />}
                            </div>
                            <div className="text-sm text-gray-500 truncate">{member.email}</div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            member.role === 'ADMIN' 
                              ? 'bg-yellow-100 text-yellow-800' 
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {member.role}
                          </span>
                          <button className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
                            View Profile →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sent Invitations Section */}
          <div>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Mail className="w-6 h-6 text-indigo-600" />
                  Sent Invitations ({sentInvitations.length})
                </h2>
                <p className="text-sm text-gray-600 mt-1">Track invitations you've sent to team members</p>
              </div>

              <div className="p-6">
                {sentInvitations.length === 0 ? (
                  <div className="text-center py-12">
                    <Mail className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p className="text-gray-500">No invitations sent yet</p>
                    <p className="text-sm text-gray-400 mt-2">
                      Start inviting team members to collaborate on your tasks
                    </p>
                    <button
                      onClick={() => setShowInviteModal(true)}
                      className="mt-4 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg inline-flex items-center gap-2"
                    >
                      <UserPlus className="w-5 h-5" />
                      Send First Invitation
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sentInvitations.map((invitation) => {
                      const statusInfo = getStatusBadge(invitation.status)
                      const StatusIcon = statusInfo.icon

                      return (
                        <div
                          key={invitation.id}
                          className="p-5 border border-gray-200 rounded-xl hover:shadow-md transition-all bg-white"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold">
                                  {invitation.receiver 
                                    ? getInitials(invitation.receiver.name)
                                    : invitation.email?.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <div className="font-semibold text-gray-900">
                                    {invitation.receiver 
                                      ? invitation.receiver.name 
                                      : invitation.email || 'Unknown'}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {invitation.receiver?.email || invitation.email}
                                  </div>
                                </div>
                              </div>

                              <div className="ml-13 space-y-1">
                                <div className="text-sm text-gray-700">
                                  <span className="font-medium">Task:</span> {invitation.task.title}
                                </div>
                                <div className="text-xs text-gray-500">
                                  Sent {new Date(invitation.createdAt).toLocaleDateString()}
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-col items-end gap-2">
                              <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${statusInfo.bg} ${statusInfo.text} flex items-center gap-1.5`}>
                                <StatusIcon className="w-4 h-4" />
                                {invitation.status}
                              </span>
                              {invitation.status === 'PENDING' && (
                                <button
                                  onClick={() => cancelInvitation(invitation.id)}
                                  className="text-xs text-red-600 hover:text-red-700 font-medium"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </div>

                          {!invitation.receiver && invitation.email && (
                            <div className="mt-3 ml-13 flex items-center gap-2 text-xs text-orange-600 bg-orange-50 px-3 py-2 rounded-lg">
                              <Mail className="w-4 h-4" />
                              Email invitation sent - User hasn't signed up yet
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Invite Modal */}
      <InviteUserModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        tasks={tasks}
      />
    </div>
  )
}

