import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth-context'

const links = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/employees', label: 'Employees' },
  { to: '/attendance', label: 'Attendance' },
  { to: '/leaves', label: 'Leaves' },
  { to: '/latetimes', label: 'Late Times' },
  { to: '/overtimes', label: 'Overtimes' },
  { to: '/schedules', label: 'Schedules' },
  { to: '/devices', label: 'Finger Devices' },
]

const titles = {
  '/': 'Dashboard',
  '/employees': 'Employees',
  '/attendance': 'Attendance',
  '/leaves': 'Leaves',
  '/latetimes': 'Late Times',
  '/overtimes': 'Overtimes',
  '/schedules': 'Schedules',
  '/devices': 'Finger Devices',
}

export default function Layout() {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">AMS</div>
        <nav>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end}>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="user-box">
          <div style={{ fontWeight: 600, color: '#fff' }}>{user?.name}</div>
          <div className="muted" style={{ fontSize: 12 }}>{user?.email}</div>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <h1>{titles[pathname] || 'Attendance Management'}</h1>
          <button className="btn secondary small" onClick={logout}>
            Logout
          </button>
        </header>
        <div className="content">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
