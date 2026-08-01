import { useCallback, useEffect, useRef, useState } from 'react'
import Spinner from './components/Spinner.jsx'
import StudentForm from './components/StudentForm.jsx'
import StudentList from './components/StudentList.jsx'
import { addStudent, deleteStudent, fetchStudents, updateStudent } from './api.js'

const POLL_INTERVAL = 10000

export default function App() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [listError, setListError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState(null)
  const [editingStudent, setEditingStudent] = useState(null)
  const [lastSynced, setLastSynced] = useState(null)
  const [syncing, setSyncing] = useState(false)
  const toastTimer = useRef(null)
  const pollTimer = useRef(null)

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 4000)
  }, [])

  const loadStudents = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true)
      setListError('')
    } else {
      setSyncing(true)
    }
    try {
      const data = await fetchStudents()
      setStudents(data)
      setLastSynced(new Date())
    } catch (err) {
      if (!silent) setListError(err.message)
    } finally {
      setLoading(false)
      setSyncing(false)
    }
  }, [])

  useEffect(() => {
    loadStudents()
    pollTimer.current = setInterval(() => loadStudents(true), POLL_INTERVAL)
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current)
      if (pollTimer.current) clearInterval(pollTimer.current)
    }
  }, [loadStudents])

  async function handleAddStudent(payload) {
    setSubmitting(true)
    try {
      const result = await addStudent(payload)
      const newStudent = {
        id: result.id,
        name: payload.name,
        gender: payload.gender,
        dob: payload.dob,
        other: payload.other || '',
        timestamp: new Date().toISOString(),
      }
      setStudents((prev) => [newStudent, ...prev])
      showToast(`Registered ${payload.name} (${result.id}).`)
      // Background sync to ensure consistency with the sheet
      setTimeout(() => loadStudents(), 1500)
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleUpdateStudent(payload) {
    setSubmitting(true)
    try {
      await updateStudent(payload)
      setStudents((prev) =>
        prev.map((s) =>
          s.id === payload.id
            ? { ...s, name: payload.name, gender: payload.gender, dob: payload.dob, other: payload.other || '' }
            : s
        )
      )
      showToast(`Updated ${payload.name} (${payload.id}).`)
      setEditingStudent(null)
      setTimeout(() => loadStudents(), 1500)
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDeleteStudent(id) {
    // Optimistic remove — show removal instantly
    const previous = students
    setStudents((prev) => prev.filter((s) => s.id !== id))
    try {
      await deleteStudent(id)
      showToast(`Deleted student ${id}.`)
      setTimeout(() => loadStudents(), 1000)
    } catch (err) {
      // Rollback on failure
      setStudents(previous)
      showToast(err.message, 'error')
    }
  }

  function handleEdit(student) {
    setEditingStudent(student)
  }

  function handleCancelEdit() {
    setEditingStudent(null)
  }

  const isEditing = editingStudent !== null

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50/60 via-slate-50 to-slate-100 text-slate-800">
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-lg shadow-indigo-200">
              <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.42a12.08 12.08 0 01.84 3.42 12.08 12.08 0 01-.84 3.42L12 14z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-extrabold leading-tight tracking-tight text-slate-900">
                Student Registration
              </h1>
              <p className="text-xs font-semibold text-indigo-600">ការចុះឈ្មោះសិស្ស</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            <span className="text-xs font-bold text-emerald-700">{students.length} registered</span>
          </div>
          <div className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 sm:flex">
            {syncing ? (
              <>
                <Spinner className="h-3 w-3 text-indigo-500" />
                <span className="text-xs font-medium text-indigo-600">Syncing…</span>
              </>
            ) : lastSynced ? (
              <>
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="text-xs font-medium text-slate-500">
                  Synced {lastSynced.toLocaleTimeString()}
                </span>
              </>
            ) : null}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <section className="animate-fade-in overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60">
          <div className="flex items-center gap-2.5 border-b border-slate-100 bg-gradient-to-r from-blue-50 via-indigo-50/60 to-transparent px-5 py-4 sm:px-6">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-indigo-200">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {isEditing ? 'Edit Student' : 'Register New Student'}
              </h2>
              <p className="text-xs text-slate-500">
                {isEditing ? 'កែប្រែព័ត៌មានសិស្ស' : 'បំពេញព័ត៌មានសិស្សថ្មី'}
              </p>
            </div>
          </div>
          <div className="p-5 sm:p-6">
            <StudentForm
              onSubmit={isEditing ? handleUpdateStudent : handleAddStudent}
              onCancel={handleCancelEdit}
              submitting={submitting}
              editingStudent={editingStudent}
            />
          </div>
        </section>

        <StudentList
          students={students}
          loading={loading}
          error={listError}
          onRefresh={loadStudents}
          onEdit={handleEdit}
          onDelete={handleDeleteStudent}
        />
      </main>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`animate-toast-in fixed right-4 top-4 z-50 flex max-w-sm items-start gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-2xl ${
            toast.type === 'error'
              ? 'bg-gradient-to-r from-rose-600 to-red-600'
              : 'bg-gradient-to-r from-emerald-600 to-teal-600'
          }`}
        >
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/20">
            {toast.type === 'error' ? (
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            )}
          </span>
          <span className="min-w-0">{toast.message}</span>
          <button
            onClick={() => setToast(null)}
            className="shrink-0 text-white/70 transition hover:text-white"
            aria-label="Dismiss notification"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}
    </div>
  )
}