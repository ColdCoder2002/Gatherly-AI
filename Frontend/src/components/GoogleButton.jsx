import { API_BASE_URL } from "../api/axiosInstance";

// Shown only when Google login is set up for this deployment. It is a normal link
// because the browser has to leave the app and visit Google's login page.
function GoogleButton() {
  if (import.meta.env.VITE_GOOGLE_LOGIN !== "true") return null;
  return <a href={`${API_BASE_URL}/auth/google`} className="btn btn-quiet mt-3 w-full">Continue with Google</a>;
}

export default GoogleButton;
