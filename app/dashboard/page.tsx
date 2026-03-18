'use client'

import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Suspense } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

interface Job {
  id: string
  client_name: string
  address: string
  service_type: string
  status: string
  checkin_at: string | null
  checkout_at: string | null
  verification_token: string
  created_at: string
}

interface Company {
  id: string
  name: string
  email: string
}

function DashboardContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const companyId = searchParams.get('company')
  const [company, setCompany] = useState<Company | null>(null)
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!companyId) {
      // Demo: create a demo company
      const createDemo = async () => {
        const { data } = await supabase
          .from('companies')
          .insert({ name: 'Demo Service Co', email: 'demo@proofwork.app' })
          .select()
          .single()
        if (data) router.push(`/dashboard?company=${data.id}`)
      }
      createDemo()
      return
    }
    
    const loadData = async () => {
      const [companyRes, jobsRes] = await Promise.all([
        supabase.from('companies').select('*').eq('id', companyId).single(),
        supabase.from('jobs').select('*').eq('company_id', companyId).order('created_at', { ascending: false })
      ])
      if (companyRes.data) setCompany(companyRes.data)
      if (jobsRes.data) setJobs(jobsRes.data)
      setLoading(false)
    }
    loadData()
  }, [companyId, router])

  const statusColors: Record<string, string> = {
    scheduled: 'bg-blue-100 text-blue-700',
    in_progress: 'bg-yellow-100 text-yellow-700',
    completed: 'bg-orange-100 text-orange-700',
    signed: 'bg-emerald-100 text-emerald-700'
  }

  const statusLabels: Record<string, string> = {
    scheduled: 'Scheduled',
    in_progress: 'In Progress',
    completed: 'Awaiting Signature',
    signed: '✓ Signed & Verified'
  }

  const stats = {
    total: jobs.length,
    signed: jobs.filter(j => j.status === 'signed').length,
    inProgress: jobs.filter(j => j.status === 'in_progress').length,
    awaiting: jobs.filter(j => j.status === 'completed').length
  }

  if (loading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
    </div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-2xl">🛡️</span>
              <span className="font-bold text-gray-900">ProofWork</span>
            </Link>
            {company && (
              <span className="text-sm text-gray-400 hidden sm:inline">· {company.name}</span>
            )}
          </div>
          <Link
            href={`/job/new?company=${companyId}`}
            className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition"
          >
            + New Job
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Jobs', value: stats.total, icon: '📋' },
            { label: 'Verified & Signed', value: stats.signed, icon: '✅' },
            { label: 'In Progress', value: stats.inProgress, icon: '🔄' },
            { label: 'Awaiting Signature', value: stats.awaiting, icon: '✍️' }
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl p-5 border">
              <div className="flex items-center gap-2 mb-2">
                <span>{s.icon}</span>
                <span className="text-sm text-gray-500">{s.label}</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Jobs List */}
        <div className="bg-white rounded-xl border">
          <div className="px-6 py-4 border-b flex justify-between items-center">
            <h2 className="font-bold text-gray-900">Service Jobs</h2>
          </div>

          {jobs.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="text-4xl mb-4">📍</p>
              <p className="text-gray-500 mb-2">No jobs yet</p>
              <p className="text-gray-400 text-sm mb-6">Create your first job to start building proof of service</p>
              <Link
                href={`/job/new?company=${companyId}`}
                className="bg-emerald-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition"
              >
                Create First Job →
              </Link>
            </div>
          ) : (
            <div className="divide-y">
              {jobs.map(job => (
                <div key={job.id} className="px-6 py-4 hover:bg-gray-50 transition">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-semibold text-gray-900">{job.client_name}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[job.status]}`}>
                          {statusLabels[job.status]}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">{job.address}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {job.service_type} · Created {new Date(job.created_at).toLocaleDateString()}
                        {job.checkin_at && ` · Checked in ${new Date(job.checkin_at).toLocaleTimeString()}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {job.status === 'scheduled' && (
                        <Link
                          href={`/job/${job.id}/checkin?company=${companyId}`}
                          className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition"
                        >
                          📍 Check In
                        </Link>
                      )}
                      {job.status === 'in_progress' && (
                        <Link
                          href={`/job/${job.id}/complete?company=${companyId}`}
                          className="bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-600 transition"
                        >
                          ✓ Complete
                        </Link>
                      )}
                      {job.status === 'completed' && (
                        <Link
                          href={`/sign/${job.verification_token}`}
                          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
                        >
                          ✍️ Sign Link
                        </Link>
                      )}
                      {job.status === 'signed' && (
                        <Link
                          href={`/verify/${job.verification_token}`}
                          className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition"
                        >
                          🛡️ Certificate
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default function Dashboard() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
    </div>}>
      <DashboardContent />
    </Suspense>
  )
}
