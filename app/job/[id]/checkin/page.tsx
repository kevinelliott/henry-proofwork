'use client'

import { useEffect, useState } from 'react'
import { useParams, useSearchParams, useRouter } from 'next/navigation'
import { Suspense } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

function CheckinContent() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const jobId = params.id as string
  const companyId = searchParams.get('company')

  const [job, setJob] = useState<any>(null)
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'acquiring' | 'acquired' | 'error'>('idle')
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [accuracy, setAccuracy] = useState<number | null>(null)
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadJob = async () => {
      const { data } = await supabase.from('jobs').select('*').eq('id', jobId).single()
      if (data) setJob(data)
    }
    loadJob()
  }, [jobId])

  const acquireGPS = () => {
    setGpsStatus('acquiring')
    setError('')

    if (!navigator.geolocation) {
      setGpsStatus('error')
      setError('Geolocation is not supported by this browser')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        })
        setAccuracy(position.coords.accuracy)
        setGpsStatus('acquired')
      },
      (err) => {
        setGpsStatus('error')
        setError(err.message || 'Unable to acquire GPS location')
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    )
  }

  const handleCheckin = async () => {
    if (!coords) return
    setChecking(true)

    const { error: updateError } = await supabase
      .from('jobs')
      .update({
        status: 'in_progress',
        checkin_at: new Date().toISOString(),
        checkin_lat: coords.lat,
        checkin_lng: coords.lng
      })
      .eq('id', jobId)

    if (updateError) {
      alert('Error: ' + updateError.message)
      setChecking(false)
      return
    }

    router.push(`/job/${jobId}/complete?company=${companyId}`)
  }

  if (!job) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
    </div>
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-700 to-emerald-900 flex flex-col">
      <header className="px-6 py-4 flex items-center gap-4">
        <Link href={`/dashboard?company=${companyId}`} className="text-white/60 hover:text-white">
          ← Back
        </Link>
        <h1 className="font-bold text-white">GPS Check-In</h1>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-12">
        {/* Job Info Card */}
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 mb-8 w-full max-w-md">
          <h2 className="font-bold text-white text-lg">{job.client_name}</h2>
          <p className="text-white/70 text-sm mt-1">{job.address}</p>
          <p className="text-white/50 text-xs mt-1">{job.service_type}</p>
        </div>

        {/* GPS Status */}
        <div className="text-center mb-8">
          {gpsStatus === 'idle' && (
            <>
              <div className="w-32 h-32 rounded-full bg-white/10 flex items-center justify-center mb-6 mx-auto">
                <span className="text-6xl">📍</span>
              </div>
              <p className="text-white/80 mb-6">Tap below to capture your GPS location</p>
              <button
                onClick={acquireGPS}
                className="bg-white text-emerald-700 font-bold px-10 py-4 rounded-xl hover:bg-emerald-50 transition text-lg"
              >
                Acquire GPS Location
              </button>
            </>
          )}

          {gpsStatus === 'acquiring' && (
            <>
              <div className="w-32 h-32 rounded-full bg-emerald-500/20 flex items-center justify-center mb-6 mx-auto animate-pulse">
                <span className="text-6xl">🛰️</span>
              </div>
              <p className="text-white font-medium text-lg">Acquiring GPS Signal...</p>
              <p className="text-white/50 text-sm mt-2">Please allow location access if prompted</p>
            </>
          )}

          {gpsStatus === 'acquired' && coords && (
            <>
              <div className="w-32 h-32 rounded-full bg-emerald-500/30 flex items-center justify-center mb-6 mx-auto pulse-green">
                <span className="text-6xl">✅</span>
              </div>
              <p className="text-emerald-300 font-bold text-xl mb-2">Location Acquired</p>
              <div className="bg-white/10 rounded-xl p-4 mb-6 max-w-sm mx-auto">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-white/40 text-xs">Latitude</p>
                    <p className="text-white font-mono">{coords.lat.toFixed(6)}</p>
                  </div>
                  <div>
                    <p className="text-white/40 text-xs">Longitude</p>
                    <p className="text-white font-mono">{coords.lng.toFixed(6)}</p>
                  </div>
                  <div>
                    <p className="text-white/40 text-xs">Accuracy</p>
                    <p className="text-white font-mono">{accuracy ? `±${accuracy.toFixed(0)}m` : 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-white/40 text-xs">Timestamp</p>
                    <p className="text-white font-mono text-xs">{new Date().toLocaleTimeString()}</p>
                  </div>
                </div>
              </div>
              <button
                onClick={handleCheckin}
                disabled={checking}
                className="bg-white text-emerald-700 font-bold px-10 py-4 rounded-xl hover:bg-emerald-50 transition text-lg disabled:opacity-50"
              >
                {checking ? 'Checking In...' : '✓ Confirm Check-In'}
              </button>
            </>
          )}

          {gpsStatus === 'error' && (
            <>
              <div className="w-32 h-32 rounded-full bg-red-500/20 flex items-center justify-center mb-6 mx-auto">
                <span className="text-6xl">⚠️</span>
              </div>
              <p className="text-red-300 font-bold text-xl mb-2">GPS Error</p>
              <p className="text-white/60 text-sm mb-6">{error}</p>
              <button
                onClick={acquireGPS}
                className="bg-white/20 text-white font-bold px-8 py-3 rounded-xl hover:bg-white/30 transition"
              >
                Try Again
              </button>
            </>
          )}
        </div>

        <p className="text-white/30 text-xs text-center max-w-sm">
          Your GPS coordinates are recorded as tamper-evident proof of your arrival at the service address.
          This data is used in your proof-of-service certificate.
        </p>
      </main>
    </div>
  )
}

export default function CheckinPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-emerald-800 flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
    </div>}>
      <CheckinContent />
    </Suspense>
  )
}
