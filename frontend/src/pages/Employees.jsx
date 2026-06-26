import { useEffect, useState } from 'react'
import api from '../api'
import Modal from '../components/Modal'

const empty = { name: '', position: '', email: '', pin_code: '' }

export default function Employees() {
  const [employees, setEmployees] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1 })
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)
  const [error, setError] = useState('')

  const load = () => {
    api
      .get('/employees', { params: { search, page } })
      .then((res) => {
        setEmployees(res.data.data)
        setMeta(res.data)
      })
  }

  useEffect(load, [search, page])

  const openCreate = () => {
    setEditing(null)
    setForm(empty)
    setError('')
    setShowModal(true)
  }

  const openEdit = (emp) => {
    setEditing(emp)
    setForm({
      name: emp.name,
      position: emp.position,
      email: emp.email || '',
      pin_code: emp.pin_code || '',
    })
    setError('')
    setShowModal(true)
  }

  const save = async (e) => {
    e.preventDefault()
    setError('')
    try {
      if (editing) {
        await api.put(`/employees/${editing.id}`, form)
      } else {
        await api.post('/employees', form)
      }
      setShowModal(false)
      load()
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed')
    }
  }

  const remove = async (emp) => {
    if (!confirm(`Delete ${emp.name}?`)) return
    await api.delete(`/employees/${emp.id}`)
    load()
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Employees</h2>
        <button className="btn" onClick={openCreate}>
          + Add Employee
        </button>
      </div>

      <div className="toolbar">
        <input
          placeholder="Search by name, position, email…"
          value={search}
          onChange={(e) => {
            setPage(1)
            setSearch(e.target.value)
          }}
        />
      </div>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Position</th>
            <th>Email</th>
            <th>PIN</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {employees.map((emp) => (
            <tr key={emp.id}>
              <td>{emp.id}</td>
              <td>{emp.name}</td>
              <td>{emp.position}</td>
              <td>{emp.email || '—'}</td>
              <td>{emp.pin_code || '—'}</td>
              <td style={{ textAlign: 'right' }}>
                <button className="btn small secondary" onClick={() => openEdit(emp)}>
                  Edit
                </button>{' '}
                <button className="btn danger" onClick={() => remove(emp)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {employees.length === 0 && (
            <tr>
              <td colSpan={6} className="muted">
                No employees found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="pagination">
        <button
          className="btn small secondary"
          disabled={meta.current_page <= 1}
          onClick={() => setPage((p) => p - 1)}
        >
          Prev
        </button>
        <span className="muted">
          Page {meta.current_page} of {meta.last_page}
        </span>
        <button
          className="btn small secondary"
          disabled={meta.current_page >= meta.last_page}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </button>
      </div>

      {showModal && (
        <Modal
          title={editing ? 'Edit Employee' : 'Add Employee'}
          onClose={() => setShowModal(false)}
        >
          <form className="form-grid" onSubmit={save}>
            <label className="field">
              Name
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </label>
            <label className="field">
              Position
              <input
                value={form.position}
                onChange={(e) => setForm({ ...form, position: e.target.value })}
                required
              />
            </label>
            <label className="field">
              Email
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </label>
            <label className="field">
              PIN Code
              <input
                value={form.pin_code}
                onChange={(e) => setForm({ ...form, pin_code: e.target.value })}
              />
            </label>
            {error && <div className="error">{error}</div>}
            <div className="modal-actions">
              <button
                type="button"
                className="btn secondary"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <button className="btn">{editing ? 'Update' : 'Create'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
