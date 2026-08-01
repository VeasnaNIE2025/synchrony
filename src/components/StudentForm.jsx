import { useState, useEffect } from 'react'
import Spinner from './Spinner.jsx'

const EMPTY_FORM = { id: '', name: '', gender: '', dob: '', other: '' }

const INPUT_CLASS =
  'mt-1 block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:shadow-md'
const NORMAL_CLASS = `${INPUT_CLASS} border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200`
const ERROR_CLASS = `${INPUT_CLASS} border-red-400 bg-red-50/50 focus:border-red-500 focus:ring-2 focus:ring-red-200`

export default function StudentForm({
  onSubmit,
  onCancel,
  submitting,
  editingStudent = null,
}) {
  const isEditing = editingStudent !== null
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (editingStudent) {
      setForm({
        id: editingStudent.id || '',
        name: editingStudent.name || '',
        gender: editingStudent.gender || '',
        dob: editingStudent.dob || '',
        other: editingStudent.other || '',
      })
    } else {
      setForm(EMPTY_FORM)
    }
    setErrors({})
  }, [editingStudent])

  function validate() {
    const next = {}
    if (!form.name.trim()) next.name = 'Name is required.'
    if (!form.gender) next.gender = 'Please select a gender.'
    if (!form.dob) next.dob = 'Date of birth is required.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    onSubmit(form)
    if (!isEditing) {
      setForm(EMPTY_FORM)
    }
  }

  function handleCancel() {
    setForm(EMPTY_FORM)
    setErrors({})
    if (onCancel) onCancel()
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        {isEditing ? (
          <>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500 text-white">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Edit Student</h3>
              <p className="text-xs text-slate-500">
                Updating{' '}
                <span className="font-mono font-semibold text-indigo-600">
                  {editingStudent.id}
                </span>
              </p>
            </div>
          </>
        ) : (
          <>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Register New Student</h3>
              <p className="text-xs text-slate-500">បំពេញព័ត៌មានសិស្សថ្មី</p>
            </div>
          </>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="id" className="block text-sm font-semibold text-slate-700">
            Student ID{' '}
            <span className="text-xs font-normal text-slate-400">
              (optional — auto-generated if blank)
            </span>
          </label>
          <input
            id="id"
            name="id"
            type="text"
            value={form.id}
            onChange={handleChange}
            placeholder={isEditing ? 'Auto-generated if blank' : 'e.g. STU-ABC12'}
            className={isEditing ? `${NORMAL_CLASS} bg-slate-50` : NORMAL_CLASS}
            readOnly={isEditing}
          />
        </div>

        <div>
          <label htmlFor="name" className="block text-sm font-semibold text-slate-700">
            Full Name <span className="text-red-500">*</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            placeholder="ឈ្មោះសិស្ស / Student name"
            className={errors.name ? ERROR_CLASS : NORMAL_CLASS}
          />
          {errors.name && (
            <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
              <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.93 5h13.86c1.54 0 2.5-1.67 1.73-3L13.73 4c-.77-1.33-2.69-1.33-3.46 0L3.34 18c-.77 1.33.2 3 1.73 3z" />
              </svg>
              {errors.name}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="gender" className="block text-sm font-semibold text-slate-700">
            Gender <span className="text-red-500">*</span>
          </label>
          <select
            id="gender"
            name="gender"
            value={form.gender}
            onChange={handleChange}
            className={errors.gender ? ERROR_CLASS : NORMAL_CLASS}
          >
            <option value="">— Select gender —</option>
            <option value="Male">Male / ប្រុស</option>
            <option value="Female">Female / ស្រី</option>
            <option value="Other">Other / ផ្សេងទៀត</option>
          </select>
          {errors.gender && (
            <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
              <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.93 5h13.86c1.54 0 2.5-1.67 1.73-3L13.73 4c-.77-1.33-2.69-1.33-3.46 0L3.34 18c-.77 1.33.2 3 1.73 3z" />
              </svg>
              {errors.gender}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="dob" className="block text-sm font-semibold text-slate-700">
            Date of Birth <span className="text-red-500">*</span>
          </label>
          <input
            id="dob"
            name="dob"
            type="date"
            value={form.dob}
            onChange={handleChange}
            max={new Date().toISOString().split('T')[0]}
            className={errors.dob ? ERROR_CLASS : NORMAL_CLASS}
          />
          {errors.dob && (
            <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
              <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.93 5h13.86c1.54 0 2.5-1.67 1.73-3L13.73 4c-.77-1.33-2.69-1.33-3.46 0L3.34 18c-.77 1.33.2 3 1.73 3z" />
              </svg>
              {errors.dob}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="other" className="block text-sm font-semibold text-slate-700">
          Other / Remarks
        </label>
        <textarea
          id="other"
          name="other"
          rows={3}
          value={form.other}
          onChange={handleChange}
          placeholder="Additional information (optional) / ព័ត៌មានបន្ថែម"
          className={NORMAL_CLASS}
        />
      </div>

      <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-400">
          Fields marked <span className="font-semibold text-red-500">*</span> are required.
        </p>
        <div className="flex gap-2">
          {isEditing && (
            <button
              type="button"
              onClick={handleCancel}
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300 focus:ring-offset-2 disabled:opacity-60"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold text-white shadow-lg transition focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
              isEditing
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 shadow-amber-200 focus:ring-amber-300 hover:from-amber-600 hover:to-orange-600'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 shadow-indigo-200 focus:ring-indigo-300 hover:from-blue-700 hover:to-indigo-700'
            }`}
          >
            {submitting ? (
              <>
                <Spinner className="h-4 w-4" />{' '}
                {isEditing ? 'Saving…' : 'Saving…'}
              </>
            ) : isEditing ? (
              <>
                Update Student
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </>
            ) : (
              <>
                Register Student
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6l6 6-6 6" />
                </svg>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  )
}