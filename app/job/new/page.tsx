'use client'

import { useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Suspense } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

const serviceTypes = [
  'House Cleaning', 'Deep Cleaning', 'Landscaping', 'Lawn Care',
  'HVAC Service', 'HVAC Repair', 'Plumbing', 'Electrical',
  'Pest Control', 'Pool Service', 'Pressure Washing', 'Window Cleaning',
  'Carpet Cleaning', 'Handyman', 'Painting', 'Roofing',
  'Auto Detailing', 'Janitorial', 'Other'
]

function NewJobContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const companyId = searchParams.get('company')

  const [form, setForm] = useState({
    client_name: '',
    client_email: '',
    address: '',
    service_type: serviceTypes[0],
    notes: ''
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!companyId) return
    setLoading(true)

    const { data, error } = await supabase
      .from('jobs')
      .insert({
        company_id: companyId,
        ...form
      })
      .select()
      .single()

    if (data) {
      router.push(`/dashboard?company=${companyId}`)
    } else {
      alert('Error creating job: ' + error?.message)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link href={`/dashboard?company=${companyId}`} className="text-gray-400 hover:text-gray-600">
            ← Back
          </Link>
          <h1 className="font-bold text-gray-900">New Service Job</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-8">
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Client Name *</label>
            <input
              type="text"
              value={form.client_name}
              onChange={e => setForm({...form, client_name: e.target.value})}
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              placeholder="John Smith"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Client Email</label>
            <input
              type="email"
              value={form.client_email}
              onChange={e => setForm({...form, client_email: e.target.value})}
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              placeholder="john@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Service Address *</label>
            <input
              type="text"
              value={form.address}
              onChange={e => setForm({...form, address: e.target.value})}
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              placeholder="123 Main St, City, State"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Service Type *</label>
            <select
              value={form.service_type}
              onChange={e => setForm({...form, service_type: e.target.value})}
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white"
            >
              {serviceTypes.map(st => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={e => setForm({...form, notes: e.target.value})}
              rows={3}
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none"
              placeholder="Special instructions, access codes, etc."
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 text-white font-bold py-3 rounded-lg hover:bg-emerald-700 transition disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Job →'}
          </button>
        </form>
      </main>
    </div>
  )
}

export default function NewJob() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
    </div>}>
      <NewJobContent />
    </Suspense>
  )
}
