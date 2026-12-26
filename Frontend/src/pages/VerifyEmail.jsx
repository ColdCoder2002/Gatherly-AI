import { useEffect, useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../api/axiosInstance'

const CONTENT = {
  loading: { title: 'Verifying your email...' },
  success: { title: 'Your email is verified', text: 'Your account is ready to use.', link: '/dashboard', label: 'Continue' },
  error: { title: 'This link does not work', text: 'It may have expired or was already used.', link: '/login', label: 'Go to login' },
}

function VerifyEmail() {
  const { token } = useParams()
  const [status, setStatus] = useState('loading')
  const hasStarted = useRef(false)

  useEffect(() => {
    // The link works once, so a second effect run would report a false error.
    if (hasStarted.current) return
    hasStarted.current = true

    api.get(`/auth/verify-email/${token}`)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'))
  }, [token])

  const { title, text, link, label } = CONTENT[status]

  return (
    <div className="card mx-auto max-w-md p-8 text-center" aria-live="polite">
      <h1 className="text-2xl">{title}</h1>
      {text && <p className="mt-2 mb-6 text-muted">{text}</p>}
      {link && <Link to={link} className="btn btn-primary">{label}</Link>}
    </div>
  )
}

export default VerifyEmail
