import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { resetPassword } from "../api/auth.api";
import { getApiErrorMessage } from "../api/axios";
import PasswordInput from "../components/common/PasswordInput";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!token) {
      toast.error("Password reset token is missing");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      setLoading(true);

      await resetPassword({ token, password });

      toast.success("Password reset successfully");
      navigate("/login");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to reset password"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <h1>Reset Password</h1>
        <p>Create a new password for your account.</p>

        <label>New Password</label>
        <PasswordInput
          minLength={8}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Enter new password"
          required
        />

        <label>Confirm Password</label>
        <PasswordInput
          minLength={8}
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          placeholder="Confirm new password"
          required
        />

        <button disabled={loading || !token}>
          {loading ? "Updating..." : "Reset Password"}
        </button>

        <p className="auth-footer">
          <Link to="/login">Back to login</Link>
        </p>
      </form>
    </div>
  );
}