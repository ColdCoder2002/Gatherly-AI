import { create } from "zustand";
import api from "../api/axiosInstance.js";

const useNotificationStore = create((set, get) => ({
    notifications: [],
    unreadCount: 0,

    load: async () => {
        const response = await api.get("/notifications")
        set(response.data.data)
    },

    // Called when the server pushes a notification over the socket.
    add: (notification) => set((state) => ({
        notifications: [notification, ...state.notifications].slice(0, 30),
        unreadCount: state.unreadCount + 1,
    })),

    // These update the screen first and the server second. If the server call fails,
    // load() brings back the real state.
    markAsRead: async (id) => {
        const target = get().notifications.find((item) => item._id === id)
        if (!target || target.isRead) return

        set((state) => ({
            notifications: state.notifications.map((item) => (item._id === id ? { ...item, isRead: true } : item)),
            unreadCount: Math.max(0, state.unreadCount - 1),
        }))
        await api.patch(`/notifications/${id}/read`).catch(get().load)
    },

    markAllAsRead: async () => {
        set((state) => ({
            notifications: state.notifications.map((item) => ({ ...item, isRead: true })),
            unreadCount: 0,
        }))
        await api.patch("/notifications/read-all").catch(get().load)
    },

    remove: async (id) => {
        set((state) => {
            const target = state.notifications.find((item) => item._id === id)
            return {
                notifications: state.notifications.filter((item) => item._id !== id),
                unreadCount: Math.max(0, state.unreadCount - (target?.isRead ? 0 : 1)),
            }
        })
        await api.delete(`/notifications/${id}`).catch(get().load)
    },
}))

export default useNotificationStore
