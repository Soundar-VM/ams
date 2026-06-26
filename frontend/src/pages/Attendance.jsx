import { useEffect, useState } from 'react'
import api from '../api'
import Modal from '../components/Modal'

export default function Attendance() {
  const [rows, setRows] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1 })
  const [employees, setEmployees] = useState([])
  const [page, setPage] = useState(1)
  const [filterEmp, setFilterEmp] = useState('')
  const [filterDate, setFilterDate] = useState('')
  const [checkEmp, setCheckEmp] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({
    emp_id: '',
    attendance_date: new Date().toISOString().slice(0, 10),
    attendance_time: '09:00',
    type: 0,
  })
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const load = () => {
    api
      .get('/attendances', {
        params: { page, emp_id: filterEmp || undefined, date: filterDate || undefined },
      })
      .then((res) => {
        setRows(res.data.data)
        setMeta(res.data)
      })
  }

  useEffect(() => {
    api.get('/employees', { params: { per_page: 100 } }).then((res) => setEmployees(res.data.data))
  }, [])

  useEffect(load, [page, filterEmp, filterDate])

  const doCheck = async () => {
    if (!checkEmp) return
    setMessage('')
    try {
      const res = await api.post('/attendances/check', { emp_id: checkEmp })
      setMessage(`${res.data.action === 'check_in' ? 'Checked in' : 'Checked out'} successfully`)
      load()
    } catch {
      setMessage('Check failed')
    }
  }

  const save = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.post('/attendances', {
        ...form,
        attendance_time: form.attendance_time.length === 5 ? `${form.attendance_time}:00` : form.attendance_time,
        type: Number(form.type),
      })
      setShowModal(false)
      load()
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed')
    }
  }

  const remove = async (row) => {
    if (!confirm('Delete this record?')) return
    await api.delete(`/attendances/${row.id}`)
    load()
  }

  return (
    <>
      <div className="panel">
        <div className="panel-header">
          <h2>Quick Check In / Out</h2>
        </div>
        <div className="toolbar" style={{ marginBottom: 0 }}>
          <select value={checkEmp} onChange={(e) => setCheckEmp(e.target.value)}>
            <option value="">Select employee…</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} — {e.position}
              </option>
            ))}
          </select>
          <button className="btn" onClick={doCheck}>
            Check In / Out
          </button>
          {message && <span className="badge green" style={{ alignSelf: 'center' }}>{message}</span>}
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h2>Attendance Records</h2>
          <button className="btn" onClick={() => { setError(''); setShowModal(true) }}>
            + Add Record
          </button>
        </div>

        <div className="toolbar">
          <select value={filterEmp} onChange={(e) => { setPage(1); setFilterEmp(e.target.value) }}>
            <option value="">All employees</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>
          <input type="date" value={filterDate} onChange={(e) => { setPage(1); setFilterDate(e.target.value) }} />
          {(filterEmp || filterDate) && (
            <button className="btn secondary" onClick={() => { setFilterEmp(''); setFilterDate(''); setPage(1) }}>
              Clear
            </button>
          )}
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
                <td>{new Date(r.attendance_date).toLocaleDateString()}</td>
                <td>{r.attendance_time}</td>
                <td>
                  <span className={`badge ${r.type === 0 ? 'green' : 'blue'}`}>
                    {r.type === 0 ? 'Check In' : 'Check Out'}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <button className="btn danger" onClick={() => remove(r)}>Delete</button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={5} className="muted">No records found.</td></tr>
            )}
          </tbody>
        </table>

        <div className="pagination">
          <button className="btn small secondary" disabled={meta.current_page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
          <span className="muted">Page {meta.current_page} of {meta.last_page}</span>
          <button className="btn small secondary" disabled={meta.current_page >= meta.last_page} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      </div>

      {showModal && (
        <Modal title="Add Attendance Record" onClose={() => setShowModal(false)}>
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
              <input type="date" value={form.attendance_date} onChange={(e) => setForm({ ...form, attendance_date: e.target.value })} required />
            </label>
            <label className="field">
              Time
              <input type="time" value={form.attendance_time} onChange={(e) => setForm({ ...form, attendance_time: e.target.value })} required />
            </label>
            <label className="field">
              Type
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value={0}>Check In</option>
                <option value={1}>Check Out</option>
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
    </>
  )
}
