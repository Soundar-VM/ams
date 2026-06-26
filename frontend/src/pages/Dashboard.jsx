import { useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import api from '../api'

const cards = [
  { key: 'employees', label: 'Employees' },
  { key: 'present_today', label: 'Present Today' },
  { key: 'leaves_today', label: 'On Leave Today' },
  { key: 'late_today', label: 'Late Today' },
  { key: 'overtime_today', label: 'Overtime Today' },
]

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/dashboard')
      .then((res) => setData(res.data))
      .catch(() => setError('Failed to load dashboard'))
  }, [])

  if (error) return <div className="error">{error}</div>
  if (!data) return <div className="muted">Loading…</div>

  const trend = data.attendance_trend.map((t) => ({
    date: new Date(t.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    total: Number(t.total),
  }))

  return (
    <>
      <div className="cards">
        {cards.map((c) => (
          <div className="card" key={c.key}>
            <div className="label">{c.label}</div>
            <div className="value">{data[c.key]}</div>
          </div>
        ))}
      </div>

      <div className="panel">
        <div className="panel-header">
          <h2>Attendance — Last 7 Days</h2>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={trend}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="date" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="total" fill="#2563eb" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h2>Recent Attendance</h2>
        </div>
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Position</th>
              <th>Date</th>
              <th>Time</th>
              <th>Type</th>
            </tr>
          </thead>
          <tbody>
            {data.recent_attendances.map((a) => (
              <tr key={a.id}>
                <td>{a.employee?.name}</td>
                <td>{a.employee?.position}</td>
                <td>{new Date(a.attendance_date).toLocaleDateString()}</td>
                <td>{a.attendance_time}</td>
                <td>
                  <span className={`badge ${a.type === 0 ? 'green' : 'blue'}`}>
                    {a.type === 0 ? 'Check In' : 'Check Out'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
