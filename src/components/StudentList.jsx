import { useMemo, useRef, useState } from 'react'
import Spinner from './Spinner.jsx'

const GENDER_BADGE = {
  Male:   { bg: '#dbeafe', color: '#1d4ed8', label: 'ប្រុស' },
  Female: { bg: '#fce7f3', color: '#be185d', label: 'ស្រី' },
  Other:  { bg: '#f1f5f9', color: '#475569', label: 'ផ្សេង' },
}

export default function StudentList({ students, loading, error, onRefresh, onEdit, onDelete }) {
  const [search, setSearch] = useState('')
  const [genderFilter, setGenderFilter] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(null)
  const tableRef = useRef(null)

  function handleExportPDF() {
    const element = tableRef.current
    if (!element) return
    import('html2pdf.js').then(({ default: html2pdf }) => {
      html2pdf().set({
        margin: 0.3,
        filename: 'student-list-' + new Date().toISOString().slice(0, 10) + '.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'landscape' },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
      }).from(element).save()
    })
  }

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return students.filter((s) => {
      const matchesSearch =
        !term ||
        String(s.name || '').toLowerCase().includes(term) ||
        String(s.id || '').toLowerCase().includes(term)
      const matchesGender = !genderFilter || s.gender === genderFilter
      return matchesSearch && matchesGender
    })
  }, [students, search, genderFilter])

  return (
    <div
      className="animate-slide-up glass-card"
      style={{ borderRadius: 20, overflow: 'hidden' }}
    >
      {/* ── Card Header ── */}
      <div style={{
        padding: '16px 24px',
        borderBottom: '1px solid rgba(99,102,241,0.08)',
        background: 'linear-gradient(135deg, rgba(99,102,241,0.04) 0%, rgba(139,92,246,0.02) 100%)',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12
      }}>
        {/* Left: Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg,#6366f1,#7c3aed)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(99,102,241,0.3)'
          }}>
            <svg width="18" height="18" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </div>
          <div>
            <h2 style={{ fontWeight: 800, fontSize: '0.95rem', color: '#1e2433' }}>
              Student List / បញ្ជីសិស្ស{' '}
              <span style={{
                display: 'inline-block',
                marginLeft: 6, padding: '1px 10px',
                borderRadius: 99,
                background: 'rgba(99,102,241,0.12)',
                color: '#6366f1',
                fontSize: '0.72rem',
                fontWeight: 800,
                verticalAlign: 'middle'
              }}>{students.length}</span>
            </h2>
            <p style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: 1 }}>
              បញ្ជីសិស្សដែលបានចុះឈ្មោះ
            </p>
          </div>

          {/* Refresh */}
          <button
            onClick={onRefresh}
            title="Refresh / ធ្វើបច្ចុប្បន្នភាព"
            style={{
              width: 32, height: 32, borderRadius: 9,
              border: '1.5px solid #e2e8f0', background: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#94a3b8', cursor: 'pointer', transition: 'all 0.2s',
              marginLeft: 4
            }}
          >
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h5M20 20v-5h-5M4.58 14a8 8 0 101.42-7.8L4 9" />
            </svg>
          </button>
        </div>

        {/* Right: Controls */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          {/* PDF Export */}
          <button
            onClick={handleExportPDF}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '7px 16px',
              borderRadius: 9,
              border: '1.5px solid #e2e8f0',
              background: '#fff',
              fontSize: '0.85rem', fontWeight: 700, color: '#475569',
              cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s'
            }}
          >
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            </svg>
            PDF
          </button>

          {/* Search */}
          <div style={{ position: 'relative' }}>
            <svg
              style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none' }}
              width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search / ស្វែងរក…"
              style={{
                padding: '6px 12px 6px 30px',
                borderRadius: 9,
                border: '1.5px solid #e2e8f0',
                background: '#fff',
                fontSize: '0.78rem',
                color: '#1e2433',
                outline: 'none',
                fontFamily: 'inherit',
                width: 180
              }}
            />
          </div>

          {/* Gender Filter */}
          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            style={{
              padding: '7px 32px 7px 32px',
              borderRadius: 9,
              border: '1.5px solid #e2e8f0',
              background: '#fff',
              fontSize: '0.85rem',
              color: '#1e2433',
              outline: 'none',
              fontFamily: 'inherit',
              cursor: 'pointer'
            }}
          >
            <option value="">All genders / ភេទទាំងអស់</option>
            <option value="Male">Male / ប្រុស</option>
            <option value="Female">Female / ស្រី</option>
            <option value="Other">Other / ផ្សេង</option>
          </select>
        </div>
      </div>

      {/* ── Table ── */}
      <div style={{ overflowX: 'auto' }} ref={tableRef}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
              {['No.', 'ID', 'Name / ឈ្មោះ', 'Gender / ភេទ', 'DOB / ថ្ងៃកំណើត', 'Other / ផ្សេងៗ', 'Registered At / ថ្ងៃចុះឈ្មោះ', 'Actions / សកម្មភាព'].map((h) => (
                <th key={h} style={{
                  padding: '12px 16px',
                  textAlign: h.includes('Actions') ? 'right' : 'left',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  color: '#64748b',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  whiteSpace: 'nowrap'
                }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} style={{ padding: '60px 20px', textAlign: 'center', color: '#94a3b8' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                    <Spinner style={{ width: 28, height: 28, color: '#6366f1' }} />
                    <span style={{ fontWeight: 600, fontSize: '0.82rem' }}>Loading… / កំពុងផ្ទុក…</span>
                  </div>
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={8} style={{ padding: '48px 20px', textAlign: 'center' }}>
                  <div style={{
                    display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 10,
                    background: '#fef2f2', border: '1px solid #fecaca',
                    borderRadius: 14, padding: '20px 28px'
                  }}>
                    <svg width="32" height="32" fill="none" stroke="#ef4444" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.93 5h13.86c1.54 0 2.5-1.67 1.73-3L13.73 4c-.77-1.33-2.69-1.33-3.46 0L3.34 18c-.77 1.33.2 3 1.73 3z" />
                    </svg>
                    <p style={{ color: '#b91c1c', fontWeight: 700, fontSize: '0.82rem', maxWidth: 280 }}>{error}</p>
                    <button
                      onClick={onRefresh}
                      style={{
                        padding: '7px 20px', borderRadius: 9, border: 'none',
                        background: '#dc2626', color: '#fff', fontWeight: 700,
                        fontSize: '0.78rem', cursor: 'pointer', fontFamily: 'inherit'
                      }}
                    >
                      Try Again / ព្យាយាមម្ដងទៀត
                    </button>
                  </div>
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: '60px 20px', textAlign: 'center', color: '#94a3b8' }}>
                  <svg style={{ margin: '0 auto 10px', display: 'block' }} width="40" height="40" fill="none" stroke="#cbd5e1" strokeWidth="1.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                  </svg>
                  <p style={{ fontWeight: 600, fontSize: '0.82rem' }}>
                    {students.length === 0
                      ? 'No students yet. / មិនទាន់មានសិស្ស'
                      : 'No results. / គ្មានលទ្ធផល'}
                  </p>
                </td>
              </tr>
            ) : (
              filtered.map((student, index) => (
                <tr
                  key={student.id || index}
                  style={{
                    borderBottom: '1px solid #f1f5f9',
                    transition: 'background 0.15s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(99,102,241,0.035)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '12px 18px', color: '#cbd5e1', fontWeight: 600 }}>{index + 1}</td>
                  <td style={{ padding: '10px 16px' }}>
                    <span style={{
                      display: 'inline-block',
                      padding: '3px 10px', borderRadius: 6,
                      background: '#f1f5f9', fontFamily: 'monospace',
                      fontSize: '0.82rem', fontWeight: 700, color: '#475569'
                    }}>
                      {student.id}
                    </span>
                  </td>
                  <td style={{ padding: '12px 18px', fontWeight: 700, color: '#1e2433' }}>{student.name}</td>
                  <td style={{ padding: '10px 16px' }}>
                    {student.gender ? (
                      <span style={{
                        display: 'inline-block',
                        padding: '4px 12px', borderRadius: 99,
                        background: GENDER_BADGE[student.gender]?.bg || '#f1f5f9',
                        color: GENDER_BADGE[student.gender]?.color || '#475569',
                        fontSize: '0.85rem', fontWeight: 700
                      }}>
                        {student.gender} / {GENDER_BADGE[student.gender]?.label || '—'}
                      </span>
                    ) : '—'}
                  </td>
                  <td style={{ padding: '12px 18px', color: '#475569', whiteSpace: 'nowrap' }}>{student.dob || '—'}</td>
                  <td style={{ padding: '12px 18px', color: '#94a3b8', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    title={student.other}>
                    {student.other || '—'}
                  </td>
                  <td style={{ padding: '10px 16px', color: '#94a3b8', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                    {formatDate(student.timestamp)}
                  </td>
                  <td style={{ padding: '10px 16px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      {/* Edit */}
                      <button
                        onClick={() => onEdit(student)}
                        title="Edit / កែប្រែ"
                        style={{
                          width: 32, height: 32, borderRadius: 8,
                          border: '1.5px solid #e2e8f0', background: '#fff',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: '#94a3b8', cursor: 'pointer', transition: 'all 0.15s'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = '#fbbf24'
                          e.currentTarget.style.background = '#fffbeb'
                          e.currentTarget.style.color = '#d97706'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = '#e2e8f0'
                          e.currentTarget.style.background = '#fff'
                          e.currentTarget.style.color = '#94a3b8'
                        }}
                      >
                        <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      {/* Delete */}
                      <button
                        onClick={() => setConfirmDelete(student)}
                        title="Delete / លុប"
                        style={{
                          width: 32, height: 32, borderRadius: 8,
                          border: '1.5px solid #e2e8f0', background: '#fff',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: '#94a3b8', cursor: 'pointer', transition: 'all 0.15s'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = '#fca5a5'
                          e.currentTarget.style.background = '#fff5f5'
                          e.currentTarget.style.color = '#dc2626'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = '#e2e8f0'
                          e.currentTarget.style.background = '#fff'
                          e.currentTarget.style.color = '#94a3b8'
                        }}
                      >
                        <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ── Delete Confirm Modal ── */}
      {confirmDelete && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          background: 'rgba(15,23,42,0.45)',
          backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 16
        }}>
          <div className="animate-scale-in" style={{
            background: '#fff',
            borderRadius: 20,
            padding: 28,
            maxWidth: 380, width: '100%',
            boxShadow: '0 20px 60px rgba(0,0,0,0.15)'
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: '#fef2f2',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0
              }}>
                <svg width="22" height="22" fill="none" stroke="#dc2626" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
              <div>
                <h3 style={{ fontWeight: 800, fontSize: '0.95rem', color: '#0f172a', marginBottom: 6 }}>
                  Delete Student? / លុបសិស្ស?
                </h3>
                <p style={{ fontSize: '0.78rem', color: '#64748b', lineHeight: 1.6 }}>
                  This will permanently remove{' '}
                  <strong style={{ color: '#0f172a' }}>{confirmDelete.name}</strong>{' '}
                  <span style={{ fontFamily: 'monospace', fontSize: '0.72rem' }}>({confirmDelete.id})</span>.
                  This action cannot be undone.
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 22 }}>
              <button
                onClick={() => setConfirmDelete(null)}
                style={{
                  padding: '8px 18px', borderRadius: 10,
                  border: '1.5px solid #e2e8f0', background: '#fff',
                  fontWeight: 700, fontSize: '0.8rem', color: '#475569',
                  cursor: 'pointer', fontFamily: 'inherit'
                }}
              >
                Cancel / បោះបង់
              </button>
              <button
                onClick={() => { onDelete(confirmDelete.id); setConfirmDelete(null) }}
                style={{
                  padding: '8px 20px', borderRadius: 10,
                  border: 'none',
                  background: 'linear-gradient(135deg,#dc2626,#e11d48)',
                  fontWeight: 800, fontSize: '1.05rem', color: '#fff',
                  cursor: 'pointer', fontFamily: 'inherit',
                  boxShadow: '0 4px 14px rgba(220,38,38,0.35)'
                }}
              >
                Delete / លុប
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString()
}