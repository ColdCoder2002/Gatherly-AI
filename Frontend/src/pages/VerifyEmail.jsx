import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import api from '../api/axiosInstance'

function VerifyEmail() {
  const { token } = useParams()
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    const verify = async () => {
      try {
        await api.get(`/auth/verify-email/${token}`)
        setStatus('success')
      } catch (err) {
        setStatus('error')
      }
    }

    verify()
  }, [token])

  if (status === 'loading') return <div>Verifying...</div>
  if (status === 'success') return <div>Email Verified! ✅</div>
  if (status === 'error') return <div>Invalid token ❌</div>
}

export default VerifyEmail