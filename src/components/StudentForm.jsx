import { useState, useEffect } from 'react'
import Spinner from './Spinner.jsx'

const EMPTY_FORM = { id: '', name: '', gender: '', dob: '', other: '' }

function FieldError({ message }) {
  if (!message) return null
  return (
    <p style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 5, fontSize: '0.78rem', color: '#dc2626', fontWeight: 600 }}>
      <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.93 5h13.86c1.54 0 2.5-1.67 1.73-3L13.73 4c-.77-1.33-2.69-1.33-3.46 0L3.34 18c-.77 1.33.2 3 1.73 3z" />
      </svg>
      {message}
    </p>
  )
}

function Label({ htmlFor, children, required }) {
  return (
    <label htmlFor={htmlFor} style={{
      display: 'block',
      fontWeight: 700,
      fontSize: '0.95rem',
      color: '#374151',
      marginBottom: 5,
      letterSpacing: '0.01em'
    }}>
      {children}
      {required && <span style={{ color: '#ef4444', marginLeft: 3 }}>*</span>}
    </label>
  )
}

export default function StudentForm({ onSubmit, onCancel, submitting, editingStudent = null }) {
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
    if (!form.name.trim()) next.name = 'Name is required. / តម្រូវឲ្យបំពេញឈ្មោះ'
    if (!form.gender) next.gender = 'Please select a gender. / តម្រូវឲ្យជ្រើសរើសភេទ'
    if (!form.dob) next.dob = 'Date of birth is required. / តម្រូវឲ្យបំពេញថ្ងៃខែឆ្នាំ'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    onSubmit(form)
    if (!isEditing) setForm(EMPTY_FORM)
  }

  function handleCancel() {
    setForm(EMPTY_FORM)
    setErrors({})
    if (onCancel) onCancel()
  }

  const inputStyle = (hasError) => ({
    display: 'block',
    width: '100%',
    borderRadius: 10,
    border: `1.5px solid ${hasError ? '#f87171' : '#e2e8f0'}`,
    background: hasError ? '#fff5f5' : '#fff',
    padding: '9px 14px',
    fontSize: '0.95rem',
    color: '#1e2433',
    outline: 'none',
    fontFamily: 'inherit',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    boxShadow: hasError ? '0 0 0 3px rgba(239,68,68,0.08)' : 'none',
  })

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>

        {/* Student ID */}
        <div>
          <Label htmlFor="id">
            Student ID{' '}
            <span style={{ fontWeight: 400, color: '#94a3b8', fontSize: '0.78rem' }}>
              (optional / auto)
            </span>
          </Label>
          <input
            id="id"
            name="id"
            type="text"
            value={form.id}
            onChange={handleChange}
            placeholder={isEditing ? '' : 'e.g. STU-ABC12'}
            readOnly={isEditing}
            style={{
              ...inputStyle(false),
              background: isEditing ? '#f8fafc' : '#fff',
              color: isEditing ? '#94a3b8' : '#1e2433',
            }}
          />
        </div>

        {/* Full Name */}
        <div>
          <Label htmlFor="name" required>
            Full Name / ឈ្មោះ
          </Label>
          <input
            id="name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            placeholder="ឈ្មោះសិស្ស / Student name"
            style={inputStyle(!!errors.name)}
          />
          <FieldError message={errors.name} />
        </div>

        {/* Gender */}
        <div>
          <Label htmlFor="gender" required>
            Gender / ភេទ
          </Label>
          <select
            id="gender"
            name="gender"
            value={form.gender}
            onChange={handleChange}
            style={inputStyle(!!errors.gender)}
          >
            <option value="">— ជ្រើសរើសភេទ —</option>
            <option value="Male">Male / ប្រុស</option>
            <option value="Female">Female / ស្រី</option>
            <option value="Other">Other / ផ្សេងទៀត</option>
          </select>
          <FieldError message={errors.gender} />
        </div>

        {/* Date of Birth */}
        <div>
          <Label htmlFor="dob" required>
            Date of Birth / ថ្ងៃខំណើត
          </Label>
          <input
            id="dob"
            name="dob"
            type="date"
            value={form.dob}
            onChange={handleChange}
            max={new Date().toISOString().split('T')[0]}
            style={inputStyle(!!errors.dob)}
          />
          <FieldError message={errors.dob} />
        </div>
      </div>

      {/* Other / Remarks */}
      <div style={{ marginTop: 16 }}>
        <Label htmlFor="other">Other / Remarks / ព័ត៌មានបន្ថែម</Label>
        <textarea
          id="other"
          name="other"
          rows={2}
          value={form.other}
          onChange={handleChange}
          placeholder="Additional information (optional) / ព័ត៌មានបន្ថែម"
          style={{ ...inputStyle(false), resize: 'vertical', lineHeight: 1.6 }}
        />
      </div>

      {/* Actions */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginTop: 20,
        paddingTop: 16,
        borderTop: '1px solid rgba(99,102,241,0.08)',
        flexWrap: 'wrap',
        gap: 8
      }}>
        <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
          Fields marked <span style={{ color: '#ef4444', fontWeight: 700 }}>*</span> are required.
        </p>
        <div style={{ display: 'flex', gap: 8 }}>
          {isEditing && (
            <button
              type="button"
              onClick={handleCancel}
              disabled={submitting}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '8px 18px',
                borderRadius: 10,
                border: '1.5px solid #e2e8f0',
                background: '#fff',
                fontSize: '0.85rem',
                fontWeight: 700,
                color: '#475569',
                cursor: 'pointer',
                fontFamily: 'inherit',
                transition: 'all 0.2s',
              }}
            >
              Cancel / លុបចោល
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '8px 22px',
              borderRadius: 10,
              border: 'none',
              background: isEditing
                ? 'linear-gradient(135deg,#f59e0b,#f97316)'
                : 'linear-gradient(135deg,#6366f1,#8b5cf6)',
              fontSize: '0.88rem',
              fontWeight: 800,
              color: '#fff',
              cursor: submitting ? 'not-allowed' : 'pointer',
              opacity: submitting ? 0.65 : 1,
              fontFamily: 'inherit',
              boxShadow: isEditing
                ? '0 4px 14px rgba(245,158,11,0.4)'
                : '0 4px 14px rgba(99,102,241,0.4)',
              transition: 'all 0.2s',
              letterSpacing: '0.01em'
            }}
          >
            {submitting ? (
              <>
                <Spinner style={{ width: 14, height: 14 }} />
                {isEditing ? 'Saving… / កំពុងរក្សាទុក…' : 'Saving… / កំពុងរក្សាទុក…'}
              </>
            ) : isEditing ? (
              <>
                <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Update Student / កែប្រែ
              </>
            ) : (
              <>
                <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                Register Student / ចុះឈ្មោះ
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  )
}