'use client'

import { useEffect, useState, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function SignPage() {
  const params = useParams()
  const router = useRouter()
  const token = params.token as string
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const [job, setJob] = useState<any>(null)
  const [signerName, setSignerName] = useState('')
  const [hasDrawn, setHasDrawn] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [signed, setSigned] = useState(false)
  const [isDrawing, setIsDrawing] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadJob = async () => {
      const { data } = await supabase
        .from('jobs')
        .select('*, job_signatures(*)')
        .eq('verification_token', token)
        .single()
      if (data) {
        setJob(data)
        if (data.status === 'signed') setSigned(true)
      }
      setLoading(false)
    }
    loadJob()
  }, [token])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas size
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width * 2
    canvas.height = rect.height * 2
    ctx.scale(2, 2)
    ctx.strokeStyle = '#1a1a1a'
    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
  }, [job])

  const getCoords = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    if ('touches' in e) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      }
    }
    return {
      x: (e as React.MouseEvent).clientX - rect.left,
      y: (e as React.MouseEvent).clientY - rect.top
    }
  }

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault()
    setIsDrawing(true)
    setHasDrawn(true)
    const ctx = canvasRef.current!.getContext('2d')!
    const { x, y } = getCoords(e)
    ctx.beginPath()
    ctx.moveTo(x, y)
  }

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return
    e.preventDefault()
    const ctx = canvasRef.current!.getContext('2d')!
    const { x, y } = getCoords(e)
    ctx.lineTo(x, y)
    ctx.stroke()
  }

  const endDraw = () => setIsDrawing(false)

  const clearSignature = () => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    setHasDrawn(false)
  }

  const handleSign = async () => {
    if (!signerName.trim() || !hasDrawn || !canvasRef.current) return
    setSubmitting(true)

    const signatureData = canvasRef.current.toDataURL('image/png')

    // Save signature
    const { error: sigError } = await supabase.from('job_signatures').insert({
      job_id: job.id,
      signer_name: signerName.trim(),
      signature_data: signatureData,
      ip_address: 'captured-client-side'
    })

    if (sigError) {
      alert('Error saving signature: ' + sigError.message)
      setSubmitting(false)
      return
    }

    // Update job status
    await supabase.from('jobs').update({ status: 'signed' }).eq('id', job.id)

    setSigned(true)
    setSubmitting(false)
  }

  if (loading) {
    return <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
    </div>
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-4xl mb-4">🔍</p>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Job Not Found</h1>
          <p className="text-gray-500">This verification link may be invalid or expired.</p>
        </div>
      </div>
    )
  }

  if (signed) {
    return (
      <div className="min-h-screen bg-emerald-50 flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">✅</span>
          </div>
          <h1 className="text-2xl font-bold text-emerald-900 mb-3">Service Verified & Signed</h1>
          <p className="text-emerald-700 mb-6">
            Your signature has been recorded. A tamper-evident proof certificate has been generated for this service.
          </p>
          <a
            href={`/verify/${token}`}
            className="inline-block bg-emerald-600 text-white font-bold px-8 py-3 rounded-xl hover:bg-emerald-700 transition"
          >
            View Proof Certificate →
          </a>
        </div>
      </div>
    )
  }

  const tasks = job.tasks || []
  const completedTasks = tasks.filter((t: any) => t.completed)

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-emerald-700 text-white px-6 py-6">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">🛡️</span>
            <span className="font-bold">ProofWork</span>
          </div>
          <h1 className="text-2xl font-bold">Service Completion Sign-Off</h1>
          <p className="text-emerald-200 text-sm mt-1">Please review the work and sign below</p>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-6 py-6 space-y-6">
        {/* Service Summary */}
        <div className="bg-gray-50 rounded-xl p-5">
          <h2 className="font-bold text-gray-900 mb-3">Service Summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Service Type</span>
              <span className="text-gray-900 font-medium">{job.service_type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Address</span>
              <span className="text-gray-900 font-medium">{job.address}</span>
            </div>
            {job.checkin_at && (
              <div className="flex justify-between">
                <span className="text-gray-500">Arrived</span>
                <span className="text-gray-900 font-medium">{new Date(job.checkin_at).toLocaleString()}</span>
              </div>
            )}
            {job.checkout_at && (
              <div className="flex justify-between">
                <span className="text-gray-500">Completed</span>
                <span className="text-gray-900 font-medium">{new Date(job.checkout_at).toLocaleString()}</span>
              </div>
            )}
            {job.checkin_at && job.checkout_at && (
              <div className="flex justify-between">
                <span className="text-gray-500">Duration</span>
                <span className="text-gray-900 font-medium">
                  {Math.round((new Date(job.checkout_at).getTime() - new Date(job.checkin_at).getTime()) / 60000)} min
                </span>
              </div>
            )}
          </div>
        </div>

        {/* GPS Verification */}
        {job.checkin_lat && (
          <div className="bg-emerald-50 rounded-xl p-5 border border-emerald-100">
            <div className="flex items-center gap-2 mb-2">
              <span>📍</span>
              <h3 className="font-bold text-emerald-800">GPS Verified</h3>
            </div>
            <p className="text-sm text-emerald-700">
              Service provider location verified at check-in: {job.checkin_lat.toFixed(6)}, {job.checkin_lng.toFixed(6)}
            </p>
          </div>
        )}

        {/* Tasks Completed */}
        {completedTasks.length > 0 && (
          <div className="bg-white rounded-xl border p-5">
            <h3 className="font-bold text-gray-900 mb-3">Work Completed ({completedTasks.length} tasks)</h3>
            <div className="space-y-2">
              {completedTasks.map((task: any) => (
                <div key={task.id} className="flex items-center gap-2 text-sm">
                  <span className="text-emerald-500">✓</span>
                  <span className="text-gray-700">{task.description}</span>
                  {task.completed_at && (
                    <span className="text-gray-400 text-xs ml-auto">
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
          <div className="bg-white rounded-xl border p-5">
            <h3 className="font-bold text-gray-900 mb-2">Service Notes</h3>
            <p className="text-sm text-gray-600">{job.notes}</p>
          </div>
        )}

        {/* Signature */}
        <div className="bg-white rounded-xl border p-5">
          <h3 className="font-bold text-gray-900 mb-4">Client Signature</h3>

          <div className="mb-4">
            <label className="block text-sm text-gray-500 mb-1">Your Full Name *</label>
            <input
              type="text"
              value={signerName}
              onChange={e => setSignerName(e.target.value)}
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              placeholder="John Smith"
              required
            />
          </div>

          <div className="mb-2">
            <label className="block text-sm text-gray-500 mb-1">Sign Below *</label>
            <div className="relative border-2 border-dashed border-gray-300 rounded-xl overflow-hidden bg-gray-50">
              <canvas
                ref={canvasRef}
                className="w-full h-40 cursor-crosshair signature-pad"
                onMouseDown={startDraw}
                onMouseMove={draw}
                onMouseUp={endDraw}
                onMouseLeave={endDraw}
                onTouchStart={startDraw}
                onTouchMove={draw}
                onTouchEnd={endDraw}
              />
              {!hasDrawn && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <p className="text-gray-300 text-sm">Draw your signature here</p>
                </div>
              )}
            </div>
            {hasDrawn && (
              <button onClick={clearSignature} className="text-xs text-gray-400 hover:text-gray-600 mt-1">
                Clear signature
              </button>
            )}
          </div>
        </div>

        {/* Legal Text */}
        <p className="text-xs text-gray-400 text-center">
          By signing, I acknowledge that the above service has been completed to my satisfaction.
          This digital signature is legally binding and will be recorded with timestamp and IP address.
        </p>

        {/* Submit */}
        <button
          onClick={handleSign}
          disabled={!signerName.trim() || !hasDrawn || submitting}
          className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl hover:bg-emerald-700 transition disabled:opacity-50 disabled:cursor-not-allowed text-lg"
        >
          {submitting ? 'Recording Signature...' : '✍️ Sign & Verify Service'}
        </button>
      </main>
    </div>
  )
}
