import { create } from "zustand";
import api from "../api/axiosInstance.js";

const useAuthStore = create((set) => ({
    user: null,
    isAuthenticated: false,
    // Stays true until the first session check finishes, so protected pages do
    // not redirect to /login on every reload.
    isLoading: true,

    // The cookies survive a page reload but this store does not, so the user is
    // fetched again when the app starts.
    loadSession: async () => {
        try {
            const response = await api.get("/auth/me")
            set({ user: response.data.data.user, isAuthenticated: true })
        } catch {
            set({ user: null, isAuthenticated: false })
        } finally {
            set({ isLoading: false })
        }
    },

    register: async (data) => {
        const response = await api.post("/auth/register", data)
        set({
            user: response.data.data.user,
            isAuthenticated: true,
        })
        return response.data
    },

    login: async (data) => {
        const response = await api.post("/auth/login", data)
        set({
            user: response.data.data.user,
            isAuthenticated: true,
        })
        return response.data
    },

    logout: async () => {
        // Clear the local session even if the request fails.
        try {
            await api.post("/auth/logout")
        } finally {
            set({
                user: null,
                isAuthenticated: false,
            })
        }
    },
}))

export default useAuthStore
