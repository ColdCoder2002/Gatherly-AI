import { create } from "zustand";
import api from "../api/axiosInstance.js";

const useAuthStore = create((set) => ({
    user: null,
    isAuthenticated: false,

    register: async (data) => {
        const response = await api.post("/auth/register", data)
        set({
            user: response.data.data.user,
            isAuthenticated:true,
        })
        return response.data
    },

    login: async (data) => {
        const response = await api.post("/auth/login", data)
        set({
            user: response.data.data.user,
            isAuthenticated:true,
        })
        return response.data
    },

    logout: async () => {
        await api.post("/auth/logout")
        set({
            user: null,
            isAuthenticated:false,
        })
    },

    setUser: (user) => set({user, isAuthenticated: !!user}),
}))

export default useAuthStore