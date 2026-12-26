import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useState } from "react"
import api from "../api/axiosInstance"

const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email format"),
})

const ForgotPassword = () => {
  const [emailSent, setEmailSent] = useState(false)
  const [serverError, setServerError] = useState("")

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
  })

  const onSubmit = async (data) => {
    try {
      setServerError("")
      await api.post("/auth/forgot-password", data)
      setEmailSent(true)
    } catch (error) {
      setServerError(
        error.response?.data?.message || "Something went wrong. Please try again."
      )
    }
  }

  return (
    <div className="flex justify-center py-4 sm:py-10">
      <div className="card w-full max-w-md p-6 sm:p-8">
        <h1 className="mb-6 text-center text-2xl">Forgot Password</h1>

        {emailSent ? (
          <p className="text-center text-brand font-medium">
            If that account exists, a reset link is on its way. Check your inbox.
          </p>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label htmlFor="email" className="label">Email</label>
              <input
                id="email"
                {...register("email")}
                type="email"
                className="input"
                placeholder="your@email.com"
              />
              {errors.email && (
                <p className="field-error">{errors.email.message}</p>
              )}
            </div>

            {serverError && (
              <p className="field-error">{serverError}</p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary w-full"
            >
              {isSubmitting ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default ForgotPassword