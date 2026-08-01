import { useMemo, useRef, useState } from 'react'
import Spinner from './Spinner.jsx'

const GENDER_STYLES = {
  Male: 'bg-blue-100 text-blue-700',
  Female: 'bg-pink-100 text-pink-700',
  Other: 'bg-slate-200 text-slate-600',
}

export default function StudentList({
  students,
  loading,
  error,
  onRefresh,
  onEdit,
  onDelete,
}) {
  const [search, setSearch] = useState('')
  const [genderFilter, setGenderFilter] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(null)
  const tableRef = useRef(null)

  function handleExportPDF() {
    const element = tableRef.current
    if (!element) return
    import('html2pdf.js').then(({ default: html2pdf }) => {
      const opt = {
        margin: 0.3,
        filename:
          'student-list-' +
          new Date().toISOString().slice(0, 10) +
          '.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'landscape' },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
      }
      html2pdf().set(opt).from(element).save()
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

  function handleDeleteClick(student) {
    setConfirmDelete(student)
  }

  function handleDeleteConfirm() {
    if (!confirmDelete) return
    onDelete(confirmDelete.id)
    setConfirmDelete(null)
  }

  function handleDeleteCancel() {
    setConfirmDelete(null)
  }

  return (
    <div className="animate-fade-in overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60">
      <div className="flex flex-col gap-4 border-b border-slate-100 bg-gradient-to-r from-indigo-50/70 via-white to-transparent p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </span>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Student List{' '}
              <span className="ml-1 rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-700">
                {students.length}
              </span>
            </h2>
            <p className="text-xs text-slate-500">បញ្ជីសិស្សដែលបានចុះឈ្មោះ</p>
          </div>
          <button
            onClick={onRefresh}
            title="Refresh list"
            className="ml-2 rounded-xl border border-slate-200 bg-white p-2 text-slate-500 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 4v5h5M20 20v-5h-5M4.58 14a8 8 0 101.42-7.8L4 9"
              />
            </svg>
          </button>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            onClick={handleExportPDF}
            title="Export to PDF"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            </svg>
            PDF
          </button>
          <div className="relative">
            <svg
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or ID…"
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 sm:w-56"
            />
          </div>
          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
          >
            <option value="">All genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto" ref={tableRef}>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3.5 font-bold">No.</th>
              <th className="px-5 py-3.5 font-bold">ID</th>
              <th className="px-5 py-3.5 font-bold">Name</th>
              <th className="px-5 py-3.5 font-bold">Gender</th>
              <th className="px-5 py-3.5 font-bold">DOB</th>
              <th className="px-5 py-3.5 font-bold">Other</th>
              <th className="px-5 py-3.5 font-bold">Registered At</th>
              <th className="px-5 py-3.5 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={8} className="px-5 py-14 text-center text-slate-400">
                  <div className="flex flex-col items-center gap-3">
                    <Spinner className="h-7 w-7 text-indigo-600" />
                    <span className="text-sm font-medium">Loading students…</span>
                  </div>
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={8} className="px-5 py-14 text-center">
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-5">
                    <svg className="h-8 w-8 text-red-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.93 5h13.86c1.54 0 2.5-1.67 1.73-3L13.73 4c-.77-1.33-2.69-1.33-3.46 0L3.34 18c-.77 1.33.2 3 1.73 3z" />
                    </svg>
                    <p className="text-sm font-semibold text-red-700">{error}</p>
                    <button
                      onClick={onRefresh}
                      className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white shadow-md transition hover:bg-red-700"
                    >
                      Try Again
                    </button>
                  </div>
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-5 py-14 text-center text-slate-400">
                  <svg className="mx-auto mb-3 h-10 w-10 text-slate-300" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                  </svg>
                  <p className="text-sm font-medium">
                    {students.length === 0
                      ? 'No students registered yet.'
                      : 'No students match your search.'}
                  </p>
                </td>
              </tr>
            ) : (
              filtered.map((student, index) => (
                <tr key={student.id || index} className="transition hover:bg-indigo-50/40">
                  <td className="px-5 py-3.5 text-slate-400">{index + 1}</td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-600">
                      {student.id}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-slate-800">{student.name}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${
                        GENDER_STYLES[student.gender] || 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {student.gender}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">{student.dob}</td>
                  <td className="max-w-[160px] truncate px-5 py-3.5 text-slate-500" title={student.other}>
                    {student.other || '—'}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-400">
                    {formatDate(student.timestamp)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => onEdit(student)}
                        title="Edit student"
                        className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-600"
                      >
                        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteClick(student)}
                        title="Delete student"
                        className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                      >
                        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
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

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="animate-fade-in mx-4 w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-600">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Delete Student?</h3>
                <p className="text-xs text-slate-500">
                  This will permanently remove{' '}
                  <span className="font-semibold text-slate-700">{confirmDelete.name}</span> (
                  <span className="font-mono text-xs">{confirmDelete.id}</span>). This action cannot be undone.
                </p>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={handleDeleteCancel}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white shadow-md transition hover:bg-red-700"
              >
                Delete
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