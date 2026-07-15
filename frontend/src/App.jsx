import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth-context'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Employees from './pages/Employees'
import Attendance from './pages/Attendance'
import Leaves from './pages/Leaves'
import Latetimes from './pages/Latetimes'
import Overtimes from './pages/Overtimes'
import Schedules from './pages/Schedules'
import FingerDevices from './pages/FingerDevices'

function Protected({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="center-loading">Loading…</div>
  if (!user) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <Protected>
            <Layout />
          </Protected>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/employees" element={<Employees />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/leaves" element={<Leaves />} />
        <Route path="/latetimes" element={<Latetimes />} />
        <Route path="/overtimes" element={<Overtimes />} />
        <Route path="/schedules" element={<Schedules />} />
        <Route path="/devices" element={<FingerDevices />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
