import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useNavigate } from 'react-router-dom'

export default function PatientDashboard() {
  const [patientName, setPatientName] = useState('')
  const [reports, setReports] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    loadPatient()
    loadReports()
  }, [])

  async function loadPatient() {
    const { data: session } = await supabase.auth.getSession()
    const user = session.session?.user
    if (!user) return

    const { data } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .single()

    setPatientName(data?.full_name || '')
  }

  async function loadReports() {
    const { data: session } = await supabase.auth.getSession()
    const user = session.session?.user
    if (!user) return

    const { data, error } = await supabase
      .from('medical_reports')
      .select('id, title, file_path, created_at')
      .eq('patient_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error(error)
      return
    }

    setReports(data || [])
  }

  async function logout() {
    await supabase.auth.signOut()
    navigate('/')
  }

  return (
    <div style={{ padding: 40 }}>
      <h1>Patient Dashboard</h1>
      <p><b>{patientName}</b></p>

      <button onClick={logout}>Logout</button>

      <hr style={{ margin: '20px 0' }} />

      <h2>Your Medical Reports</h2>

      {reports.length === 0 ? (
        <p>No reports uploaded yet.</p>
      ) : (
        reports.map(r => (
          <div
            key={r.id}
            style={{
              border: '1px solid #ddd',
              padding: 12,
              marginBottom: 10,
              borderRadius: 6
            }}
          >
            <b>{r.title}</b>
            <br />
            <small>{new Date(r.created_at).toLocaleString()}</small>
            <br /><br />
            <a
              href={
                supabase.storage
                  .from('reports')
                  .getPublicUrl(r.file_path).data.publicUrl
              }
              target="_blank"
              rel="noreferrer"
            >
              View Report
            </a>
          </div>
        ))
      )}
    </div>
  )
}
