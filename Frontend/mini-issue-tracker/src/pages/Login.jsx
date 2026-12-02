import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { resendVerification } from "../api/auth.api";
import { getApiErrorMessage } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "../components/common/PasswordInput";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resending, setResending] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setNeedsVerification(false);

    try {
      setLoading(true);
      await login(form);
      toast.success("Login successful");
      navigate("/dashboard");
    } catch (error) {
      if (error.response?.status === 403) {
        setNeedsVerification(true);
      }
      toast.error(getApiErrorMessage(error, "Login failed"));
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!form.email) return;

    try {
      setResending(true);
      const response = await resendVerification(form.email);
      toast.success(
        response.data?.message ||
          "If the account needs verification, an email has been sent."
      );
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Unable to resend verification email")
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <h1>Welcome Back</h1>
        <p>Login to manage your tasks.</p>

        <label>Email</label>
        <input
          type="email"
          value={form.email}
          onChange={(event) => {
            setForm({ ...form, email: event.target.value });
            setNeedsVerification(false);
          }}
          placeholder="Enter your email"
          required
        />

        <label>Password</label>
        <PasswordInput
          value={form.password}
          onChange={(event) =>
            setForm({ ...form, password: event.target.value })
          }
          placeholder="Enter your password"
          required
        />

        <div className="auth-links">
          <Link to="/verify-email">Verify email</Link>
          <Link to="/forgot-password">Forgot password?</Link>
        </div>

        {needsVerification && (
          <div className="verify-banner">
            <p>Your email is not verified yet.</p>
            <button
              type="button"
              className="button-secondary"
              disabled={resending}
              onClick={handleResendVerification}
            >
              {resending ? "Sending..." : "Resend verification email"}
            </button>
          </div>
        )}

        <button disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="auth-footer">
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </form>
    </div>
  );
}
