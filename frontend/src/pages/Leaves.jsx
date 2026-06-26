import { useEffect, useState } from 'react'
import api from '../api'
import Modal from '../components/Modal'

const leaveTypes = { 1: 'Annual', 2: 'Sick', 3: 'Unpaid' }

export default function Leaves() {
  const [rows, setRows] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1 })
  const [employees, setEmployees] = useState([])
  const [page, setPage] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({
    emp_id: '',
    leave_date: new Date().toISOString().slice(0, 10),
    leave_time: '17:00',
    type: 1,
  })
  const [error, setError] = useState('')

  const load = () => {
    api.get('/leaves', { params: { page } }).then((res) => {
      setRows(res.data.data)
      setMeta(res.data)
    })
  }

  useEffect(() => {
    api.get('/employees', { params: { per_page: 100 } }).then((res) => setEmployees(res.data.data))
  }, [])

  useEffect(load, [page])

  const save = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.post('/leaves', {
        ...form,
        leave_time: form.leave_time.length === 5 ? `${form.leave_time}:00` : form.leave_time,
        type: Number(form.type),
      })
      setShowModal(false)
      load()
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed')
    }
  }

  const remove = async (row) => {
    if (!confirm('Delete this leave?')) return
    await api.delete(`/leaves/${row.id}`)
    load()
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Leaves</h2>
        <button className="btn" onClick={() => { setError(''); setShowModal(true) }}>+ Add Leave</button>
      </div>

      <table>
        <thead>
          <tr>
            <th>Employee</th>
            <th>Date</th>
            <th>Time</th>
            <th>Type</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{r.employee?.name}</td>
              <td>{new Date(r.leave_date).toLocaleDateString()}</td>
              <td>{r.leave_time}</td>
              <td><span className="badge amber">{leaveTypes[r.type] || 'Leave'}</span></td>
              <td style={{ textAlign: 'right' }}>
                <button className="btn danger" onClick={() => remove(r)}>Delete</button>
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr><td colSpan={5} className="muted">No leaves found.</td></tr>
          )}
        </tbody>
      </table>

      <div className="pagination">
        <button className="btn small secondary" disabled={meta.current_page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
        <span className="muted">Page {meta.current_page} of {meta.last_page}</span>
        <button className="btn small secondary" disabled={meta.current_page >= meta.last_page} onClick={() => setPage((p) => p + 1)}>Next</button>
      </div>

      {showModal && (
        <Modal title="Add Leave" onClose={() => setShowModal(false)}>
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
              <input type="date" value={form.leave_date} onChange={(e) => setForm({ ...form, leave_date: e.target.value })} required />
            </label>
            <label className="field">
              Time
              <input type="time" value={form.leave_time} onChange={(e) => setForm({ ...form, leave_time: e.target.value })} required />
            </label>
            <label className="field">
              Type
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value={1}>Annual</option>
                <option value={2}>Sick</option>
                <option value={3}>Unpaid</option>
              </select>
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
