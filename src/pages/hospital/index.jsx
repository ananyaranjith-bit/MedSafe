import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useNavigate } from 'react-router-dom'

export default function HospitalDashboard() {
  const [hospitalName, setHospitalName] = useState('')
  const [patients, setPatients] = useState([])
  const [selectedPatient, setSelectedPatient] = useState('')
  const [title, setTitle] = useState('')
  const [file, setFile] = useState(null)
  const [reports, setReports] = useState([])

  const navigate = useNavigate()

  useEffect(() => {
    loadHospitalProfile()
    loadPatients()
    loadReports()
  }, [])

  // -----------------------------
  // Load hospital profile
  // -----------------------------
  async function loadHospitalProfile() {
    const { data: sessionData } = await supabase.auth.getSession()
    const user = sessionData?.session?.user
    if (!user) return

    const { data } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .single()

    setHospitalName(data?.full_name || '')
  }

  // -----------------------------
  // Load patients
  // -----------------------------
  async function loadPatients() {
    const { data } = await supabase
      .from('profiles')
      .select('id, full_name')
      .eq('role', 'patient')

    setPatients(data || [])
  }

  // -----------------------------
  // Load reports (SAFE + WORKING)
  // -----------------------------
  async function loadReports() {
  const { data, error } = await supabase
    .from('medical_reports')
    .select(`
      id,
      title,
      file_path,
      created_at,
      hospital_id,
      profiles(full_name)
    `)
    .order('created_at', { ascending: false })

  if (error) {
    console.error(error)
    return
  }

  // ❗ NO FILTERING AT ALL
  setReports(data || [])
}


  // -----------------------------
  // Upload report (AUTO LINK)
  // -----------------------------
  async function handleSubmit(e) {
    e.preventDefault()

    if (!selectedPatient || !title || !file) {
      alert('All fields required')
      return
    }

    const { data: sessionData } = await supabase.auth.getSession()
    const hospitalUser = sessionData?.session?.user
    if (!hospitalUser) return

    const filePath = `${selectedPatient}/${Date.now()}_${file.name}`

    const { error: uploadError } = await supabase.storage
      .from('reports')
      .upload(filePath, file)

    if (uploadError) {
      alert(uploadError.message)
      return
    }

    const { error: insertError } = await supabase
      .from('medical_reports')
      .insert({
        patient_id: selectedPatient,
        hospital_id: hospitalUser.id, // 🔥 AUTO LINK
        title,
        file_path: filePath,
      })

    if (insertError) {
      alert(insertError.message)
      return
    }

    alert('Report uploaded successfully')
    setTitle('')
    setFile(null)
    loadReports()
  }

  // -----------------------------
  // Logout
  // -----------------------------
  async function logout() {
    await supabase.auth.signOut()
    navigate('/')
  }

  return (
    <div style={{ padding: 40 }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 20,
        }}
      >
        <div>
          <h1>Hospital Dashboard</h1>
          <p><b>{hospitalName}</b></p>
        </div>

        <button
          onClick={logout}
          style={{
            backgroundColor: '#dc2626',
            color: 'white',
            border: 'none',
            padding: '10px 16px',
            borderRadius: 8,
            cursor: 'pointer',
            fontWeight: 600,
          }}
        >
          Logout
        </button>
      </div>

      <hr />

      {/* Upload Section */}
      <h2>Upload Medical Report</h2>

      <form onSubmit={handleSubmit}>
        <select
          value={selectedPatient}
          onChange={(e) => setSelectedPatient(e.target.value)}
        >
          <option value="">Select Patient</option>
          {patients.map((p) => (
            <option key={p.id} value={p.id}>
              {p.full_name}
            </option>
          ))}
        </select>

        <br /><br />

        <input
          placeholder="Report title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <br /><br />

        <input
          type="file"
          onChange={(e) => setFile(e.target.files[0])}
        />

        <br /><br />

        <button type="submit">Upload</button>
      </form>

      <hr style={{ margin: '30px 0' }} />

      {/* Reports Section */}
      <h2>Uploaded Reports</h2>

      {reports.length === 0 ? (
        <p>No reports uploaded yet.</p>
      ) : (
        reports.map((r) => (
          <div
            key={r.id}
            style={{
              border: '1px solid #ddd',
              padding: 12,
              marginBottom: 10,
              borderRadius: 6,
            }}
          >
            <b>{r.title}</b>
            <br />
            <small>Patient: {r.profiles?.full_name}</small>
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
              View File
            </a>
          </div>
        ))
      )}
    </div>
  )
}
