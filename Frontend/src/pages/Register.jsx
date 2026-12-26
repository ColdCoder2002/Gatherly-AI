import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import GoogleButton from "../components/GoogleButton"
import { getErrorMessage } from "../api/axiosInstance"
import useAuthStore from "../store/authStore"

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email format"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["attendee", "organizer"]).default("attendee"),
})

const Register = () => {
  const navigate = useNavigate()
  const [serverError, setServerError] = useState("")
  const { register: registerUser } = useAuthStore()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (data) => {
    try {
      setServerError("")
      await registerUser(data)
      navigate("/dashboard")
    } catch (error) {
      setServerError(getErrorMessage(error))
    }
  }

  return (
    <div className="flex justify-center py-4 sm:py-10">
      <div className="card w-full max-w-md p-6 sm:p-8">
        <h1 className="mb-6 text-center text-2xl">Create your account</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="name" className="label">Name</label>
            <input
              id="name"
              {...register("name")}
            autoComplete="name"
              className="input"
              placeholder="Your name"
            />
            {errors.name && (
              <p className="field-error">{errors.name.message}</p>
            )}
          </div>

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
            autoComplete="new-password"
              type="password"
              className="input"
              placeholder="Min 8 characters"
            />
            {errors.password && (
              <p className="field-error">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="role" className="label">I want to</label>
            <select
              id="role"
              {...register("role")}
              className="input"
            >
              <option value="attendee">Attend events</option>
              <option value="organizer">Organize events</option>
            </select>
          </div>

          {serverError && <p role="alert" className="field-error">{serverError}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary w-full"
          >
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>
        </form>
        <GoogleButton />

        <p className="text-center mt-4 text-sm">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-brand hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Register