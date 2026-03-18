'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function VerifyPage() {
  const params = useParams()
  const token = params.token as string

  const [job, setJob] = useState<any>(null)
  const [signature, setSignature] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      const { data: jobData } = await supabase
        .from('jobs')
        .select('*')
        .eq('verification_token', token)
        .single()

      if (jobData) {
        setJob(jobData)
        const { data: sigData } = await supabase
          .from('job_signatures')
          .select('*')
          .eq('job_id', jobData.id)
          .order('signed_at', { ascending: false })
          .limit(1)
          .single()
        if (sigData) setSignature(sigData)
      }
      setLoading(false)
    }
    loadData()
  }, [token])

  if (loading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
    </div>
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-4xl mb-4">🔍</p>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Certificate Not Found</h1>
          <p className="text-gray-500">This verification code is invalid.</p>
        </div>
      </div>
    )
  }

  const tasks = (job.tasks || []).filter((t: any) => t.completed)
  const duration = job.checkin_at && job.checkout_at
    ? Math.round((new Date(job.checkout_at).getTime() - new Date(job.checkin_at).getTime()) / 60000)
    : null
  const isSigned = job.status === 'signed' && signature

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Verification Badge */}
        <div className={`text-center mb-6 ${isSigned ? 'text-emerald-600' : 'text-orange-500'}`}>
          <div className={`w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center ${
            isSigned ? 'bg-emerald-100' : 'bg-orange-100'
          }`}>
            <span className="text-3xl">{isSigned ? '✅' : '⏳'}</span>
          </div>
          <h1 className="text-xl font-bold">
            {isSigned ? 'VERIFIED — Service Completed & Signed' : 'PENDING — Awaiting Client Signature'}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Verification Code: <span className="font-mono font-bold">{token.slice(0, 8).toUpperCase()}</span>
          </p>
        </div>

        {/* Certificate */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden border-2 border-emerald-200" id="certificate">
          {/* Certificate Header */}
          <div className="bg-gradient-to-r from-emerald-700 to-teal-700 px-8 py-8 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🛡️</span>
                <span className="font-bold text-lg">ProofWork</span>
              </div>
              <span className="text-emerald-200 text-xs font-mono">CERT-{token.slice(0, 12).toUpperCase()}</span>
            </div>
            <h2 className="text-3xl font-extrabold">Proof of Service Certificate</h2>
            <p className="text-emerald-200 mt-1">GPS-verified, timestamped, client-signed</p>
          </div>

          {/* Certificate Body */}
          <div className="px-8 py-8 space-y-6">
            {/* Service Details */}
            <div>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Service Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-400">Client</p>
                  <p className="font-semibold text-gray-900">{job.client_name}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Service Type</p>
                  <p className="font-semibold text-gray-900">{job.service_type}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-gray-400">Service Address</p>
                  <p className="font-semibold text-gray-900">{job.address}</p>
                </div>
              </div>
            </div>

            {/* GPS Verification */}
            <div className="bg-emerald-50 rounded-xl p-5 border border-emerald-100">
              <h3 className="text-xs font-bold text-emerald-700 uppercase tracking-wider mb-3">📍 GPS Verification</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500">Check-In Time</p>
                  <p className="font-semibold text-gray-900 text-sm">
                    {job.checkin_at ? new Date(job.checkin_at).toLocaleString() : 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Check-In Location</p>
                  <p className="font-mono text-sm text-gray-900">
                    {job.checkin_lat ? `${job.checkin_lat.toFixed(6)}, ${job.checkin_lng.toFixed(6)}` : 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Check-Out Time</p>
                  <p className="font-semibold text-gray-900 text-sm">
                    {job.checkout_at ? new Date(job.checkout_at).toLocaleString() : 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Check-Out Location</p>
                  <p className="font-mono text-sm text-gray-900">
                    {job.checkout_lat ? `${job.checkout_lat.toFixed(6)}, ${job.checkout_lng.toFixed(6)}` : 'N/A'}
                  </p>
                </div>
                {duration && (
                  <div className="col-span-2">
                    <p className="text-xs text-gray-500">Service Duration</p>
                    <p className="font-bold text-emerald-700 text-lg">{duration} minutes</p>
                  </div>
                )}
              </div>
            </div>

            {/* Tasks Completed */}
            {tasks.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                  Tasks Completed ({tasks.length})
                </h3>
                <div className="space-y-2">
                  {tasks.map((task: any, i: number) => (
                    <div key={task.id} className="flex items-center gap-3 py-2 border-b border-gray-100 last:border-0">
                      <span className="text-emerald-500 font-bold text-sm">{i + 1}.</span>
                      <span className="text-gray-700 text-sm flex-1">{task.description}</span>
                      {task.completed_at && (
                        <span className="text-xs text-gray-400 font-mono">
                          {new Date(task.completed_at).toLocaleTimeString()}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Notes */}
            {job.notes && (
              <div>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Service Notes</h3>
                <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">{job.notes}</p>
              </div>
            )}

            {/* Client Signature */}
            {isSigned && (
              <div className="border-t-2 border-dashed border-gray-200 pt-6">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">✍️ Client Verification</h3>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-gray-400">Signed By</p>
                    <p className="font-bold text-gray-900 text-lg">{signature.signer_name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Signed At</p>
                    <p className="font-semibold text-gray-900">
                      {new Date(signature.signed_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                {signature.signature_data && (
                  <div className="border rounded-xl p-4 bg-gray-50">
                    <img
                      src={signature.signature_data}
                      alt="Client signature"
                      className="max-h-24 mx-auto"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Certificate Footer */}
          <div className="bg-gray-50 px-8 py-4 border-t">
            <div className="flex items-center justify-between text-xs text-gray-400">
              <span>Generated by ProofWork · proofwork.app</span>
              <span className="font-mono">CERT-{token.slice(0, 12).toUpperCase()}</span>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              This certificate contains GPS-verified location data, timestamped task records, and a legally binding
              digital signature. Verify authenticity at proofwork.app/verify/{token.slice(0, 8)}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex justify-center gap-4">
          <button
            onClick={() => window.print()}
            className="bg-white border px-6 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
          >
            🖨️ Print Certificate
          </button>
        </div>

        {/* Verification Footer */}
        <div className="text-center mt-8 text-xs text-gray-400">
          <p>🛡️ ProofWork — GPS-Verified Proof of Service</p>
          <p className="mt-1">Tamper-evident service documentation for dispute protection</p>
        </div>
      </div>
    </div>
  )
}
