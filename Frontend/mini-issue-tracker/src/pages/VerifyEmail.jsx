import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { CheckCircle2, MailCheck, XCircle } from "lucide-react";

import { resendVerification, verifyEmail } from "../api/auth.api";
import { getApiErrorMessage } from "../api/axios";

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState(token ? "verifying" : "idle");
  const [message, setMessage] = useState(
    token
      ? "Verifying your email address..."
      : "Enter your email address to request a new verification link."
  );

  const [email, setEmail] = useState("");
  const [resending, setResending] = useState(false);
  const verifiedOnceRef = useRef(false);

  useEffect(() => {
    if (!token || verifiedOnceRef.current) return;
    verifiedOnceRef.current = true;

    const runVerification = async () => {
      try {
        setStatus("verifying");
        const response = await verifyEmail(token);
        setStatus("success");
        setMessage(
          response.data?.message ||
            "Email verified successfully. You can now log in."
        );
      } catch (error) {
        setStatus("error");
        setMessage(
          getApiErrorMessage(error, "Invalid or expired verification link")
        );
      }
    };

    runVerification();
  }, [token]);

  const handleResend = async (event) => {
    event.preventDefault();

    try {
      setResending(true);
      const response = await resendVerification(email);
      toast.success(
        response.data?.message ||
          "If the account needs verification, an email has been sent."
      );
      setEmail("");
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
      <div className="auth-card">
        <div className="verify-status">
          {status === "verifying" && <div className="loader" />}
          {status === "success" && (
            <CheckCircle2 size={42} className="verify-icon success" />
          )}
          {status === "error" && (
            <XCircle size={42} className="verify-icon error" />
          )}
          {status === "idle" && (
            <MailCheck size={42} className="verify-icon neutral" />
          )}

          <h1>Email Verification</h1>
          <p>{message}</p>
        </div>

        {status === "success" ? (
          <Link className="button-link" to="/login">
            Go to Login
          </Link>
        ) : (
          <form onSubmit={handleResend} noValidate>
            <label>Resend Verification Email</label>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your registered email"
              required
            />
            <button type="submit" disabled={resending || status === "verifying"}>
              {resending ? "Sending..." : "Send Verification Link"}
            </button>
          </form>
        )}

        <p className="auth-footer">
          <Link to="/login">Back to login</Link>
        </p>
      </div>
    </div>
  );
}
