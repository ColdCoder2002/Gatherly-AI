import { Link } from "react-router-dom";
import { getErrorMessage } from "../api/axiosInstance";

// Shows a server error. When a plan limit caused it (402), it also offers the upgrade.
function ErrorMessage({ error }) {
  if (!error) return null;

  return (
    <p role="alert" className="rounded-lg bg-danger-soft p-3 text-danger">
      {getErrorMessage(error)}
      {error.response?.status === 402 && (
        <> <Link to="/pricing" className="font-semibold underline">See the Pro plan</Link></>
      )}
    </p>
  );
}

export default ErrorMessage;
