import { useCallback, useEffect, useRef, useState } from 'react'
import InstallBanner from './components/InstallBanner.jsx'
import Spinner from './components/Spinner.jsx'
import StudentForm from './components/StudentForm.jsx'
import StudentList from './components/StudentList.jsx'
import { addStudent, deleteStudent, fetchStudents, updateStudent } from './api.js'
import { useInstallPrompt } from './hooks/useInstallPrompt.js'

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
  const { installable, installed, promptInstall, dismiss } = useInstallPrompt()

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
      showToast(`បានចុះឈ្មោះ ${payload.name} (${result.id}) ដោយជោគជ័យ!`)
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
      showToast(`បានកែប្រែ ${payload.name} (${payload.id}) ដោយជោគជ័យ!`)
      setEditingStudent(null)
      setTimeout(() => loadStudents(), 1500)
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDeleteStudent(id) {
    const previous = students
    setStudents((prev) => prev.filter((s) => s.id !== id))
    try {
      await deleteStudent(id)
      showToast(`បានលុបសិស្ស ${id} ដោយជោគជ័យ!`)
      setTimeout(() => loadStudents(), 1000)
    } catch (err) {
      setStudents(previous)
      showToast(err.message, 'error')
    }
  }

  const isEditing = editingStudent !== null

  return (
    <div className="min-h-screen">
      {/* ── Header ── */}
      <header className="sticky top-0 z-40" style={{
        background: 'rgba(255,255,255,0.88)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(99,102,241,0.1)',
        boxShadow: '0 1px 24px rgba(99,102,241,0.08)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 32px' }}>
          {/* Logo + Title */}
          <div className="flex items-center gap-3">
            <div style={{
              width: 42, height: 42,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 16px rgba(99,102,241,0.35)'
            }}>
              <svg width="22" height="22" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.42A12 12 0 0119 14a12 12 0 01-.84 3.42L12 14z" />
              </svg>
            </div>
            <div>
              <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#1e2433', letterSpacing: '-0.02em', lineHeight: 1.2 }}>
                Student Registration
              </h1>
              <p style={{ fontSize: '0.85rem', fontWeight: 600, color: '#8b5cf6', marginTop: 2 }}>
                ការចុះឈ្មោះសិស្ស
              </p>
            </div>
          </div>

          {/* Right side badges */}
          <div className="flex items-center gap-2">
            {/* Count badge */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '5px 12px',
              borderRadius: 99,
              background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)',
              border: '1px solid #a7f3d0'
            }}>
              <span style={{
                width: 8, height: 8, borderRadius: '50%',
                background: '#10b981',
                boxShadow: '0 0 0 3px rgba(16,185,129,0.2)',
                animation: 'pulse 2s infinite'
              }} />
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#065f46' }}>
                {students.length} registered
              </span>
            </div>

            {/* Sync badge */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 5,
              padding: '5px 10px',
              borderRadius: 99,
              background: '#f8fafc',
              border: '1px solid #e2e8f0'
            }}>
              {syncing ? (
                <>
                  <Spinner className="h-3 w-3" style={{ color: '#6366f1' }} />
                  <span style={{ fontSize: '0.8rem', color: '#6366f1', fontWeight: 600 }}>Syncing…</span>
                </>
              ) : lastSynced ? (
                <>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
                  <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>
                    {lastSynced.toLocaleTimeString()}
                  </span>
                </>
              ) : null}
            </div>

            {/* Install button – shown only when PWA is installable & not yet installed */}
            {installable && !installed && (
              <button
                id="header-install-btn"
                onClick={promptInstall}
                title="Install app / ដំឡើង app"
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '6px 14px',
                  borderRadius: 99,
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  border: 'none',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: '0.78rem',
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(99,102,241,0.4)',
                  transition: 'transform 0.15s, box-shadow 0.15s',
                  fontFamily: 'inherit',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'scale(1.05)'
                  e.currentTarget.style.boxShadow = '0 6px 20px rgba(99,102,241,0.55)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'scale(1)'
                  e.currentTarget.style.boxShadow = '0 4px 14px rgba(99,102,241,0.4)'
                }}
              >
                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Install App
              </button>
            )}

            {/* Installed badge */}
            {installed && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 5,
                padding: '5px 12px',
                borderRadius: 99,
                background: 'linear-gradient(135deg, #ede9fe, #ddd6fe)',
                border: '1px solid #c4b5fd',
              }}>
                <svg width="12" height="12" fill="none" stroke="#7c3aed" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#5b21b6' }}>Installed</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main style={{ display: 'flex', flexDirection: 'column', gap: 24, padding: '24px 32px' }}>

        {/* ── Form Card ── */}
        <section className="animate-slide-up glass-card" style={{ borderRadius: 20, overflow: 'hidden' }}>
          {/* Card header */}
          <div style={{
            padding: '16px 24px',
            borderBottom: '1px solid rgba(99,102,241,0.08)',
            background: 'linear-gradient(135deg, rgba(99,102,241,0.05) 0%, rgba(139,92,246,0.03) 100%)',
            display: 'flex', alignItems: 'center', gap: 12
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: isEditing
                ? 'linear-gradient(135deg,#f59e0b,#f97316)'
                : 'linear-gradient(135deg,#6366f1,#8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: isEditing
                ? '0 4px 12px rgba(245,158,11,0.3)'
                : '0 4px 12px rgba(99,102,241,0.3)',
              flexShrink: 0
            }}>
              {isEditing ? (
                <svg width="18" height="18" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              ) : (
                <svg width="18" height="18" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
              )}
            </div>
            <div>
              <h2 style={{ fontWeight: 800, fontSize: '0.95rem', color: '#1e2433' }}>
                {isEditing ? 'Edit Student / កែប្រែសិស្ស' : 'Register New Student / ចុះឈ្មោះសិស្សថ្មី'}
              </h2>
              <p style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: 1 }}>
                {isEditing
                  ? `Updating — ${editingStudent.id}`
                  : 'Fill in the details below / បំពេញព័ត៌មានខាងក្រោម'}
              </p>
            </div>
          </div>

          {/* Form body */}
          <div style={{ padding: '20px 24px' }}>
            <StudentForm
              onSubmit={isEditing ? handleUpdateStudent : handleAddStudent}
              onCancel={() => setEditingStudent(null)}
              submitting={submitting}
              editingStudent={editingStudent}
            />
          </div>
        </section>

        {/* ── List Card ── */}
        <StudentList
          students={students}
          loading={loading}
          error={listError}
          onRefresh={loadStudents}
          onEdit={(s) => setEditingStudent(s)}
          onDelete={handleDeleteStudent}
        />
      </main>

      {/* ── Toast ── */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast-in"
          style={{
            position: 'fixed', right: 16, top: 16, zIndex: 9999,
            display: 'flex', alignItems: 'flex-start', gap: 10,
            maxWidth: 360,
            padding: '12px 16px',
            borderRadius: 16,
            background: toast.type === 'error'
              ? 'linear-gradient(135deg, #dc2626, #e11d48)'
              : 'linear-gradient(135deg, #059669, #0d9488)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
            color: '#fff',
            fontWeight: 600,
            fontSize: '0.82rem'
          }}
        >
          <span style={{
            width: 22, height: 22, borderRadius: '50%',
            background: 'rgba(255,255,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0, marginTop: 1
          }}>
            {toast.type === 'error' ? (
              <svg width="12" height="12" fill="none" stroke="white" strokeWidth="3" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg width="12" height="12" fill="none" stroke="white" strokeWidth="3" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            )}
          </span>
          <span style={{ flex: 1 }}>{toast.message}</span>
          <button
            onClick={() => setToast(null)}
            style={{ color: 'rgba(255,255,255,0.65)', flexShrink: 0, cursor: 'pointer', background: 'none', border: 'none', padding: 0 }}
            aria-label="Dismiss"
          >
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* ── PWA Install Banner ── */}
      {installable && !installed && (
        <InstallBanner onInstall={promptInstall} onDismiss={dismiss} />
      )}
    </div>
  )
}