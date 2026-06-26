import { useEffect, useState } from 'react'
import api from '../api'
import Modal from '../components/Modal'

const emptyForm = { slug: '', time_in: '09:00', time_out: '17:00' }

export default function Schedules() {
  const [schedules, setSchedules] = useState([])
  const [employees, setEmployees] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const [assignSchedule, setAssignSchedule] = useState(null)
  const [assigned, setAssigned] = useState([])

  const load = () => {
    api.get('/schedules').then((res) => setSchedules(res.data))
  }

  useEffect(() => {
    load()
    api.get('/employees', { params: { per_page: 100 } }).then((res) => setEmployees(res.data.data))
  }, [])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setError('')
    setShowModal(true)
  }

  const openEdit = (s) => {
    setEditing(s)
    setForm({ slug: s.slug, time_in: s.time_in, time_out: s.time_out })
    setError('')
    setShowModal(true)
  }

  const fmt = (t) => (t && t.length === 5 ? `${t}:00` : t)

  const save = async (e) => {
    e.preventDefault()
    setError('')
    const payload = { ...form, time_in: fmt(form.time_in), time_out: fmt(form.time_out) }
    try {
      if (editing) {
        await api.put(`/schedules/${editing.id}`, payload)
      } else {
        await api.post('/schedules', payload)
      }
      setShowModal(false)
      load()
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed')
    }
  }

  const remove = async (s) => {
    if (!confirm(`Delete schedule "${s.slug}"?`)) return
    await api.delete(`/schedules/${s.id}`)
    load()
  }

  const openAssign = async (s) => {
    const res = await api.get(`/schedules/${s.id}`)
    setAssignSchedule(s)
    setAssigned(res.data.employees.map((e) => e.id))
  }

  const toggleAssigned = (id) => {
    setAssigned((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const saveAssign = async () => {
    await api.post(`/schedules/${assignSchedule.id}/assign`, { employee_ids: assigned })
    setAssignSchedule(null)
    load()
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Schedules</h2>
        <button className="btn" onClick={openCreate}>+ Add Schedule</button>
      </div>

      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Time In</th>
            <th>Time Out</th>
            <th>Employees</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {schedules.map((s) => (
            <tr key={s.id}>
              <td style={{ textTransform: 'capitalize' }}>{s.slug}</td>
              <td>{s.time_in}</td>
              <td>{s.time_out}</td>
              <td><span className="badge blue">{s.employees_count ?? 0}</span></td>
              <td style={{ textAlign: 'right' }}>
                <button className="btn small secondary" onClick={() => openAssign(s)}>Assign</button>{' '}
                <button className="btn small secondary" onClick={() => openEdit(s)}>Edit</button>{' '}
                <button className="btn danger" onClick={() => remove(s)}>Delete</button>
              </td>
            </tr>
          ))}
          {schedules.length === 0 && (
            <tr><td colSpan={5} className="muted">No schedules yet.</td></tr>
          )}
        </tbody>
      </table>

      {showModal && (
        <Modal title={editing ? 'Edit Schedule' : 'Add Schedule'} onClose={() => setShowModal(false)}>
          <form className="form-grid" onSubmit={save}>
            <label className="field">
              Name / Slug
              <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} required />
            </label>
            <label className="field">
              Time In
              <input type="time" value={form.time_in?.slice(0, 5)} onChange={(e) => setForm({ ...form, time_in: e.target.value })} required />
            </label>
            <label className="field">
              Time Out
              <input type="time" value={form.time_out?.slice(0, 5)} onChange={(e) => setForm({ ...form, time_out: e.target.value })} required />
            </label>
            {error && <div className="error">{error}</div>}
            <div className="modal-actions">
              <button type="button" className="btn secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn">{editing ? 'Update' : 'Create'}</button>
            </div>
          </form>
        </Modal>
      )}

      {assignSchedule && (
        <Modal title={`Assign Employees — ${assignSchedule.slug}`} onClose={() => setAssignSchedule(null)}>
          <div style={{ maxHeight: 320, overflowY: 'auto', display: 'grid', gap: 8 }}>
            {employees.map((e) => (
              <label key={e.id} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14 }}>
                <input
                  type="checkbox"
                  style={{ width: 'auto' }}
                  checked={assigned.includes(e.id)}
                  onChange={() => toggleAssigned(e.id)}
                />
                {e.name} <span className="muted">— {e.position}</span>
              </label>
            ))}
          </div>
          <div className="modal-actions">
            <button className="btn secondary" onClick={() => setAssignSchedule(null)}>Cancel</button>
            <button className="btn" onClick={saveAssign}>Save</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
