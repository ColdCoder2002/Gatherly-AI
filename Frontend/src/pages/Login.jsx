import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import GoogleButton from '../components/GoogleButton'
import { getErrorMessage } from '../api/axiosInstance'
import useAuthStore from '../store/authStore'

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
})

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [serverError, setServerError] = useState(
    location.search.includes("error=google") ? "Google login did not work. Please try again." : ""
  )
  const { login } = useAuthStore()

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema)
  })

  const onSubmit = async (data) => {
    try {
      setServerError("")
      await login(data)
      navigate(location.state?.from || '/dashboard', { replace: true })
    } catch (error) {
      setServerError(getErrorMessage(error))
    }
  }

  return (
    <div className="flex justify-center py-4 sm:py-10">
      <div className="card w-full max-w-md p-6 sm:p-8">
        <h1 className="mb-6 text-center text-2xl">Welcome back</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="email" className="label">Email</label>
            <input
              id="email"
              {...register("email")}
            autoComplete="email"
              type="email"
              className="input"
              placeholder="your@email.com"
            />
            {errors.email && (
              <p className="field-error">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="label">Password</label>
            <input
              id="password"
              {...register("password")}
            autoComplete="current-password"
              type="password"
              className="input"
              placeholder="Your password"
            />
            {errors.password && (
              <p className="field-error">{errors.password.message}</p>
            )}
          </div>

          {serverError && <p role="alert" className="field-error">{serverError}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary w-full"
          >
            {isSubmitting ? "Logging in..." : "Log in"}
          </button>
        </form>
        <GoogleButton />

        <div className="flex justify-between mt-4 text-sm">
          <Link to="/forgot-password" className="font-semibold text-brand hover:underline">Forgot password?</Link>
          <Link to="/register" className="font-semibold text-brand hover:underline">Create account</Link>
        </div>
      </div>
    </div>
  )
}

export default Login