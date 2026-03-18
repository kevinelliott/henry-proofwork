'use client'

import { useEffect, useState } from 'react'
import { useParams, useSearchParams, useRouter } from 'next/navigation'
import { Suspense } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

interface Task {
  id: string
  description: string
  completed: boolean
  completed_at: string | null
}

function CompleteContent() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const jobId = params.id as string
  const companyId = searchParams.get('company')

  const [job, setJob] = useState<any>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [newTask, setNewTask] = useState('')
  const [notes, setNotes] = useState('')
  const [completing, setCompleting] = useState(false)

  useEffect(() => {
    const loadJob = async () => {
      const { data } = await supabase.from('jobs').select('*').eq('id', jobId).single()
      if (data) {
        setJob(data)
        if (data.tasks && Array.isArray(data.tasks)) setTasks(data.tasks)
        if (data.notes) setNotes(data.notes)
      }
    }
    loadJob()
  }, [jobId])

  const addTask = () => {
    if (!newTask.trim()) return
    const task: Task = {
      id: crypto.randomUUID(),
      description: newTask.trim(),
      completed: false,
      completed_at: null
    }
    const updated = [...tasks, task]
    setTasks(updated)
    setNewTask('')
    // Save tasks to DB
    supabase.from('jobs').update({ tasks: updated }).eq('id', jobId).then()
  }

  const toggleTask = (taskId: string) => {
    const updated = tasks.map(t =>
      t.id === taskId
        ? { ...t, completed: !t.completed, completed_at: !t.completed ? new Date().toISOString() : null }
        : t
    )
    setTasks(updated)
    supabase.from('jobs').update({ tasks: updated }).eq('id', jobId).then()
  }

  const handleComplete = async () => {
    setCompleting(true)

    // Capture GPS for checkout
    let checkoutLat: number | null = null
    let checkoutLng: number | null = null

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        })
      })
      checkoutLat = position.coords.latitude
      checkoutLng = position.coords.longitude
    } catch (e) {
      // GPS optional for checkout
    }

    const { error } = await supabase
      .from('jobs')
      .update({
        status: 'completed',
        checkout_at: new Date().toISOString(),
        checkout_lat: checkoutLat,
        checkout_lng: checkoutLng,
        tasks,
        notes
      })
      .eq('id', jobId)

    if (error) {
      alert('Error: ' + error.message)
      setCompleting(false)
      return
    }

    router.push(`/dashboard?company=${companyId}`)
  }

  const completedCount = tasks.filter(t => t.completed).length
  const elapsed = job?.checkin_at 
    ? Math.round((Date.now() - new Date(job.checkin_at).getTime()) / 60000)
    : 0

  if (!job) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
    </div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href={`/dashboard?company=${companyId}`} className="text-gray-400 hover:text-gray-600">
              ← Back
            </Link>
            <h1 className="font-bold text-gray-900">Job in Progress</h1>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-gray-500">{elapsed} min</span>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-6 space-y-6">
        {/* Job Info */}
        <div className="bg-white rounded-xl border p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-bold text-gray-900">{job.client_name}</h2>
              <p className="text-sm text-gray-500">{job.address}</p>
            </div>
            <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-medium">
              In Progress
            </span>
          </div>
          {job.checkin_at && (
            <div className="flex items-center gap-4 text-xs text-gray-400 bg-gray-50 rounded-lg p-3">
              <span>📍 Checked in {new Date(job.checkin_at).toLocaleTimeString()}</span>
              {job.checkin_lat && (
                <span className="font-mono">{job.checkin_lat.toFixed(4)}, {job.checkin_lng.toFixed(4)}</span>
              )}
            </div>
          )}
        </div>

        {/* Task Log */}
        <div className="bg-white rounded-xl border">
          <div className="px-5 py-4 border-b">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900">Task Log</h3>
              <span className="text-sm text-gray-400">{completedCount}/{tasks.length} done</span>
            </div>
          </div>

          <div className="p-5 space-y-3">
            {tasks.map(task => (
              <div
                key={task.id}
                onClick={() => toggleTask(task.id)}
                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition ${
                  task.completed ? 'bg-emerald-50' : 'bg-gray-50 hover:bg-gray-100'
                }`}
              >
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                  task.completed
                    ? 'border-emerald-500 bg-emerald-500 text-white'
                    : 'border-gray-300'
                }`}>
                  {task.completed && <span className="text-xs">✓</span>}
                </div>
                <span className={`flex-1 ${task.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                  {task.description}
                </span>
                {task.completed_at && (
                  <span className="text-xs text-gray-400">
                    {new Date(task.completed_at).toLocaleTimeString()}
                  </span>
                )}
              </div>
            ))}

            <div className="flex gap-2 mt-4">
              <input
                type="text"
                value={newTask}
                onChange={e => setNewTask(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addTask()}
                placeholder="Add task (e.g., 'Cleaned kitchen counters')"
                className="flex-1 px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-sm"
              />
              <button
                onClick={addTask}
                className="bg-emerald-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-emerald-700 transition"
              >
                Add
              </button>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div className="bg-white rounded-xl border p-5">
          <h3 className="font-bold text-gray-900 mb-3">Service Notes</h3>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={3}
            className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-sm resize-none"
            placeholder="Any observations, issues found, recommendations..."
          />
        </div>

        {/* Complete Button */}
        <button
          onClick={handleComplete}
          disabled={completing}
          className="w-full bg-orange-500 text-white font-bold py-4 rounded-xl hover:bg-orange-600 transition disabled:opacity-50 text-lg"
        >
          {completing ? 'Capturing checkout GPS...' : `✓ Mark Complete & Check Out (${tasks.length} tasks)`}
        </button>

        <p className="text-center text-xs text-gray-400">
          Checkout GPS will be captured. The client will then need to sign off before the proof certificate is generated.
        </p>
      </main>
    </div>
  )
}

export default function CompletePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
    </div>}>
      <CompleteContent />
    </Suspense>
  )
}
