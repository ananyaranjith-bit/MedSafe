import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function Register() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('patient')
  const navigate = useNavigate()

  async function handleRegister() {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) {
      alert(error.message)
      return
    }

    await supabase.from('profiles').insert({
      id: data.user.id,
      full_name: fullName,
      role,
    })

    alert('Registered successfully!')
    navigate('/')
  }

  return (
    <div className="center">
      <div className="card">
        <div className="title">MedSafe</div>
        <div className="subtitle">Create your secure account</div>

        <input
          placeholder="Full Name"
          value={fullName}
          onChange={e => setFullName(e.target.value)}
        />

        <input
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />

        <select value={role} onChange={e => setRole(e.target.value)}>
          <option value="patient">Patient</option>
          <option value="hospital">Hospital</option>
        </select>

        <button onClick={handleRegister}>
          Register
        </button>

        <p className="link">
  <span className="text">Already have an account? </span>
  <span
    className="action"
    onClick={() => navigate('/')}
  >
    Login
  </span>
</p>

      </div>
    </div>
  )
}
