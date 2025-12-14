import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  async function handleLogin() {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    alert(error.message)
    return
  }

  const userId = data.user.id

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .single()

  if (profileError) {
    alert(profileError.message)
    return
  }

  if (profile.role === 'patient') {
    navigate('/patient')
  } else if (profile.role === 'hospital') {
    navigate('/hospital')
  }
}


  return (
    <div className="center">
      <div className="card">
        <div className="title">MedSafe</div>
        <div className="subtitle">Secure Medical Records</div>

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

        <button onClick={handleLogin}>Login</button>

        <p className="link">
          <span className="text">New user? Please </span>
          <span
            className="action"
            onClick={() => navigate('/register')}
          >
            register here
          </span>
        </p>
      </div>
    </div>
  )
}
