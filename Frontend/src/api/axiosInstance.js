import axios from "axios";

const api = axios.create({
    baseUrl: "http://localhost:8000/api/v1",
    withCredentials:true,
})


api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true

            try {
                await axios.post(
                    "http://localhost:8000/api/v1/auth/refresh-token",
                    {},
                    {withCredentials: true}
                ) 
                return api(originalRequest)
            } catch (refreshError) {
                window.location.href = "/login"
                return Promise.reject(refreshError)
            }
        }
        return Promise.reject(error)
    }
)

export default api