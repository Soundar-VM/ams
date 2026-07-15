import { useCallback, useEffect, useState } from 'react'
import api from '../api'
import Modal from './Modal'

export default function DurationRecords({ title, resource, dateField }) {
  const [rows, setRows] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1 })
  const [employees, setEmployees] = useState([])
  const [page, setPage] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({
    emp_id: '',
    duration: '00:30',
    [dateField]: new Date().toISOString().slice(0, 10),
  })
  const [error, setError] = useState('')

  const load = useCallback(() => {
    api.get(`/${resource}`, { params: { page } }).then((res) => {
      setRows(res.data.data)
      setMeta(res.data)
    })
  }, [page, resource])

  useEffect(() => {
    api.get('/employees', { params: { per_page: 100 } }).then((res) => setEmployees(res.data.data))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const save = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.post(`/${resource}`, {
        ...form,
        duration: form.duration.length === 5 ? `${form.duration}:00` : form.duration,
      })
      setShowModal(false)
      load()
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed')
    }
  }

  const remove = async (row) => {
    if (!confirm('Delete this record?')) return
    await api.delete(`/${resource}/${row.id}`)
    load()
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>{title}</h2>
        <button className="btn" onClick={() => { setError(''); setShowModal(true) }}>+ Add</button>
      </div>

      <table>
        <thead>
          <tr>
            <th>Employee</th>
            <th>Date</th>
            <th>Duration</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{r.employee?.name}</td>
              <td>{new Date(r[dateField]).toLocaleDateString()}</td>
              <td>{r.duration}</td>
              <td style={{ textAlign: 'right' }}>
                <button className="btn danger" onClick={() => remove(r)}>Delete</button>
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr><td colSpan={4} className="muted">No records found.</td></tr>
          )}
        </tbody>
      </table>

      <div className="pagination">
        <button className="btn small secondary" disabled={meta.current_page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
        <span className="muted">Page {meta.current_page} of {meta.last_page}</span>
        <button className="btn small secondary" disabled={meta.current_page >= meta.last_page} onClick={() => setPage((p) => p + 1)}>Next</button>
      </div>

      {showModal && (
        <Modal title={`Add ${title}`} onClose={() => setShowModal(false)}>
          <form className="form-grid" onSubmit={save}>
            <label className="field">
              Employee
              <select value={form.emp_id} onChange={(e) => setForm({ ...form, emp_id: e.target.value })} required>
                <option value="">Select…</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Date
              <input type="date" value={form[dateField]} onChange={(e) => setForm({ ...form, [dateField]: e.target.value })} required />
            </label>
            <label className="field">
              Duration (HH:MM)
              <input type="time" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} required />
            </label>
            {error && <div className="error">{error}</div>}
            <div className="modal-actions">
              <button type="button" className="btn secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn">Create</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
