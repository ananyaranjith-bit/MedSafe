import { Routes, Route } from 'react-router-dom'

import Login from './pages/Login'
import Register from './pages/Register'
import PatientDashboard from './pages/patient'
import HospitalDashboard from './pages/hospital'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/patient" element={<PatientDashboard />} />
      <Route path="/hospital" element={<HospitalDashboard />} />
    </Routes>
  )
}
