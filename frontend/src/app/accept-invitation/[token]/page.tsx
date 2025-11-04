'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useAuthStore } from '@/store/auth'
import api from '@/lib/axios'
import { toast } from 'sonner'
import { Sparkles, CheckCircle, Mail } from 'lucide-react'
import Link from 'next/link'

export default function AcceptInvitationPage() {
  const router = useRouter()
  const params = useParams()
  const token = params.token as string
  const { isAuthenticated, user } = useAuthStore()
  const [invitation, setInvitation] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [accepted, setAccepted] = useState(false)

  useEffect(() => {
    if (token && isAuthenticated) {
      // User is logged in, try to accept invitation
      acceptInvitation()
    } else {
      // User not logged in, show them invitation details and ask to signup
      fetchInvitationDetails()
    }
  }, [token, isAuthenticated])

  const fetchInvitationDetails = async () => {
    // For now, just show signup prompt
    setLoading(false)
  }

  const acceptInvitation = async () => {
    try {
      await api.get(`/invitations/accept/${token}`)
      setAccepted(true)
      toast.success('Invitation accepted! You have been added to the task.')
      setTimeout(() => {
        router.push('/dashboard')
      }, 2000)
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to accept invitation')
      setLoading(false)
    }
  }

  if (accepted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Invitation Accepted!
          </h1>
          <p className="text-gray-600 mb-6">
            You have been successfully added to the task. Redirecting to your dashboard...
          </p>
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-100 px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-100 mb-4">
              <Mail className="w-8 h-8 text-indigo-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              You've Been Invited!
            </h1>
            <p className="text-gray-600">
              Someone has invited you to collaborate on a task in TaskFlow
            </p>
          </div>

          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 mb-6">
            <p className="text-sm text-indigo-900 mb-2">
              📋 To accept this invitation, you need to:
            </p>
            <ol className="text-sm text-indigo-800 space-y-1 ml-4">
              <li>1. Create an account or sign in</li>
              <li>2. The invitation will be automatically accepted</li>
              <li>3. You'll be added to the task</li>
            </ol>
          </div>

          <div className="space-y-3">
            <Link
              href={`/signup?invitation=${token}`}
              className="w-full px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg flex items-center justify-center gap-2"
            >
              Create Account & Accept
            </Link>
            <Link
              href={`/login?invitation=${token}`}
              className="w-full px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
            >
              Sign In & Accept
            </Link>
          </div>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              By accepting, you'll join the TaskFlow platform and collaborate with the team.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
    </div>
  )
}

