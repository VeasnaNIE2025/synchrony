/**
 * api.js — Service layer for talking to the Google Apps Script Web App.
 *
 * IMPORTANT: Set your deployed Web App URL in the `.env` file as
 * `VITE_APPS_SCRIPT_URL`. Copy `.env.example` -> `.env` and fill it in.
 *
 * All requests use Content-Type "text/plain" so the browser skips the
 * CORS preflight that Google Apps Script cannot answer.
 *
 * Actions are sent inside the JSON body via the `action` field:
 *   - "create" (default) — POST, append a new row
 *   - "update"            — POST, find row by ID and update columns B–E
 *   - "delete"             — POST, find row by ID and delete the row
 */

const APPS_SCRIPT_URL =
  import.meta.env.VITE_APPS_SCRIPT_URL || ''

/**
 * Fetch all registered students from the sheet.
 * @returns {Promise<Array>} List of student records.
 */
export async function fetchStudents() {
  const t = Date.now()
  const response = await fetch(
    APPS_SCRIPT_URL + '?action=students&_t=' + t,
    { cache: 'no-store' }
  )
  const data = await response.json()
  if (!data.success) {
    throw new Error(data.error || 'Failed to load students.')
  }
  return data.students
}

/**
 * Register a new student (action: "create").
 * @param {{ id?: string, name: string, gender: string, dob: string, other?: string }} payload
 * @returns {Promise<Object>} Server response (includes generated ID).
 */
export async function addStudent(payload) {
  const body = { ...payload, action: 'create' }
  const response = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body),
  })
  const data = await response.json()
  if (!data.success) {
    throw new Error(data.error || 'Failed to register student.')
  }
  return data
}

/**
 * Update an existing student by ID (action: "update").
 * @param {{ id: string, name: string, gender: string, dob: string, other?: string }} payload
 * @returns {Promise<Object>} Server response.
 */
export async function updateStudent(payload) {
  const body = { ...payload, action: 'update' }
  const response = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body),
  })
  const data = await response.json()
  if (!data.success) {
    throw new Error(data.error || 'Failed to update student.')
  }
  return data
}

/**
 * Delete a student by ID (action: "delete").
 * @param {string} id
 * @returns {Promise<Object>} Server response.
 */
export async function deleteStudent(id) {
  const body = { action: 'delete', id }
  const response = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body),
  })
  const data = await response.json()
  if (!data.success) {
    throw new Error(data.error || 'Failed to delete student.')
  }
  return data
}