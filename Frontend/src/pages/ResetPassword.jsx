import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import api from "../api/axiosInstance"

const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })

const ResetPassword = () => {
  const { token } = useParams()
  const navigate = useNavigate()
  const [resetSuccess, setResetSuccess] = useState(false)
  const [serverError, setServerError] = useState("")

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
  })

  const onSubmit = async (data) => {
    try {
      setServerError("")
      await api.post(`/auth/reset-password/${token}`, data)
      setResetSuccess(true)
      setTimeout(() => navigate("/login"), 2000)
    } catch (error) {
      setServerError(
        error.response?.data?.message || "Invalid or expired reset link."
      )
    }
  }

  return (
    <div className="flex justify-center py-4 sm:py-10">
      <div className="card w-full max-w-md p-6 sm:p-8">
        <h1 className="mb-6 text-center text-2xl">Reset Password</h1>

        {resetSuccess ? (
          <p className="text-center text-brand font-medium">
            Password reset successful! Redirecting to login...
          </p>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label htmlFor="password" className="label">New Password</label>
              <input
                id="password"
                {...register("password")}
                type="password"
                className="input"
                placeholder="Min 8 characters"
              />
              {errors.password && (
                <p className="field-error">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="label">Confirm Password</label>
              <input
                id="confirmPassword"
                {...register("confirmPassword")}
                type="password"
                className="input"
                placeholder="Re-enter password"
              />
              {errors.confirmPassword && (
                <p className="field-error">
                  {errors.confirmPassword.message}
                </p>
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
              {isSubmitting ? "Resetting..." : "Reset Password"}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default ResetPassword