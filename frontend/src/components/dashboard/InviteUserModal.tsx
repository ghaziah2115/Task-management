'use client'

import { X, Send, Search, UserPlus, Mail } from 'lucide-react'
import { useState, useEffect } from 'react'
import api from '@/lib/axios'
import { toast } from 'sonner'

interface InviteModalProps {
  isOpen: boolean
  onClose: () => void
  tasks: any[]
}

export default function InviteUserModal({ isOpen, onClose, tasks }: InviteModalProps) {
  const [selectedTask, setSelectedTask] = useState('')
  const [inviteType, setInviteType] = useState<'user' | 'email'>('user')
  const [searchQuery, setSearchQuery] = useState('')
  const [users, setUsers] = useState<any[]>([])
  const [selectedUser, setSelectedUser] = useState('')
  const [emailInput, setEmailInput] = useState('')
  const [loading, setLoading] = useState(false)

  const searchUsers = async (query: string) => {
    if (query.length < 2) {
      setUsers([])
      return
    }
    try {
      const response = await api.get(`/users/search?q=${query}`)
      setUsers(response.data)
    } catch (error) {
      console.error('Search error:', error)
    }
  }

  const handleInvite = async () => {
    if (!selectedTask) {
      toast.error('Please select a task')
      return
    }

    if (inviteType === 'user' && !selectedUser) {
      toast.error('Please select a user')
      return
    }

    if (inviteType === 'email' && !emailInput) {
      toast.error('Please enter an email address')
      return
    }

    setLoading(true)
    try {
      const payload: any = { taskId: selectedTask }
      
      if (inviteType === 'user') {
        payload.receiverId = selectedUser
      } else {
        payload.email = emailInput
      }

      const response = await api.post('/invitations', payload)
      
      if (response.data.message?.includes('email sent')) {
        toast.success('Invitation email sent successfully!', {
          description: `Sent to ${emailInput}`,
          duration: 5000,
        })
      } else {
        toast.success('Invitation sent successfully!')
      }

      onClose()
      setSelectedTask('')
      setSelectedUser('')
      setEmailInput('')
      setSearchQuery('')
      setUsers([])
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to send invitation')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Invite to Task</h2>
            <p className="text-sm text-gray-600 mt-1">Invite team members or anyone by email</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Task Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Select Task *
            </label>
            <select
              value={selectedTask}
              onChange={(e) => setSelectedTask(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all"
            >
              <option value="">Choose a task...</option>
              {tasks.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.title}
                </option>
              ))}
            </select>
          </div>

          {/* Invitation Type Toggle */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Invitation Method
            </label>
            <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
              <button
                onClick={() => setInviteType('user')}
                className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all ${
                  inviteType === 'user'
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <UserPlus className="w-4 h-4" />
                  Existing User
                </div>
              </button>
              <button
                onClick={() => setInviteType('email')}
                className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all ${
                  inviteType === 'email'
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email Address
                </div>
              </button>
            </div>
          </div>

          {/* Existing User Search */}
          {inviteType === 'user' && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Search User *
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    searchUsers(e.target.value)
                  }}
                  placeholder="Search by name or email..."
                  className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all"
                />
              </div>

              {users.length > 0 && (
                <div className="mt-3 space-y-2 max-h-48 overflow-y-auto bg-gray-50 rounded-xl p-2">
                  {users.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setSelectedUser(u.id)}
                      className={`w-full text-left p-3 rounded-lg transition-all ${
                        selectedUser === u.id
                          ? 'bg-indigo-100 border-2 border-indigo-500'
                          : 'bg-white border border-gray-200 hover:border-indigo-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white font-semibold">
                          {u.name.charAt(0)}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-900">{u.name}</div>
                          <div className="text-xs text-gray-500">{u.email}</div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Email Input for Unknown Users */}
          {inviteType === 'email' && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="colleague@company.com"
                  className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all"
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                💡 This user will receive an email invitation. They can create an account and join your task.
              </p>
            </div>
          )}

          {/* Footer */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 font-semibold transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleInvite}
              disabled={loading || !selectedTask || (inviteType === 'user' && !selectedUser) || (inviteType === 'email' && !emailInput)}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 font-semibold transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Send className="w-5 h-5" />
              {loading ? 'Sending...' : inviteType === 'email' ? 'Send Email Invitation' : 'Send Invitation'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
