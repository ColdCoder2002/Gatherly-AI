import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../api/axiosInstance'

function VerifyEmail() {
  const { token } = useParams()
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    const verify = async () => {
      try {
        await api.get(`/auth/verify-email/${token}`)
        setStatus('success')
      } catch {
        setStatus('error')
      }
    }

    verify()
  }, [token])

  if (status === 'loading') return <div>Verifying...</div>
  if (status === 'success') return <div>Email verified. <Link to="/dashboard">Go to dashboard</Link></div>
  return <div>This link is invalid or has expired.</div>
}

export default VerifyEmail