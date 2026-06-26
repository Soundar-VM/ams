import { useEffect, useState } from 'react'
import api from '../api'
import Modal from '../components/Modal'

const emptyForm = { name: '', ip: '', serialNumber: '' }

export default function FingerDevices() {
  const [devices, setDevices] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const load = () => {
    api.get('/finger-devices').then((res) => setDevices(res.data))
  }

  useEffect(load, [])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setError('')
    setShowModal(true)
  }

  const openEdit = (d) => {
    setEditing(d)
    setForm({ name: d.name, ip: d.ip, serialNumber: d.serialNumber })
    setError('')
    setShowModal(true)
  }

  const save = async (e) => {
    e.preventDefault()
    setError('')
    try {
      if (editing) {
        await api.put(`/finger-devices/${editing.id}`, form)
      } else {
        await api.post('/finger-devices', form)
      }
      setShowModal(false)
      load()
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed')
    }
  }

  const remove = async (d) => {
    if (!confirm(`Delete device "${d.name}"?`)) return
    await api.delete(`/finger-devices/${d.id}`)
    load()
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Fingerprint Devices</h2>
        <button className="btn" onClick={openCreate}>+ Add Device</button>
      </div>

      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>IP Address</th>
            <th>Serial Number</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {devices.map((d) => (
            <tr key={d.id}>
              <td>{d.name}</td>
              <td>{d.ip}</td>
              <td>{d.serialNumber}</td>
              <td style={{ textAlign: 'right' }}>
                <button className="btn small secondary" onClick={() => openEdit(d)}>Edit</button>{' '}
                <button className="btn danger" onClick={() => remove(d)}>Delete</button>
              </td>
            </tr>
          ))}
          {devices.length === 0 && (
            <tr><td colSpan={4} className="muted">No devices registered.</td></tr>
          )}
        </tbody>
      </table>

      {showModal && (
        <Modal title={editing ? 'Edit Device' : 'Add Device'} onClose={() => setShowModal(false)}>
          <form className="form-grid" onSubmit={save}>
            <label className="field">
              Name
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </label>
            <label className="field">
              IP Address
              <input value={form.ip} onChange={(e) => setForm({ ...form, ip: e.target.value })} required />
            </label>
            <label className="field">
              Serial Number
              <input value={form.serialNumber} onChange={(e) => setForm({ ...form, serialNumber: e.target.value })} required />
            </label>
            {error && <div className="error">{error}</div>}
            <div className="modal-actions">
              <button type="button" className="btn secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn">{editing ? 'Update' : 'Create'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
