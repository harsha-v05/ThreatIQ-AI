import { useState } from "react";
import { sendEmailVerification } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import { useAuth } from "../context/AuthContext";
import "./Auth.css";

export default function VerifyEmail() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const resendEmail = async () => {
    setError("");
    setMessage("");

    try {
      if (auth.currentUser) {
        await sendEmailVerification(auth.currentUser);
        setMessage("Verification email sent successfully!");
      }
    } catch (err) {
      setError("Unable to send email. Please try again later.");
    }
  };

  const checkVerification = async () => {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      if (!auth.currentUser) {
        navigate("/login");
        return;
      }

      const refreshedUser = await refreshUser();

if (refreshedUser?.emailVerified) {
  navigate("/");
} else {
  setError("Email not verified yet. Please check your inbox.");
}
    } catch (err) {
      setError("Unable to check verification. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>ThreatIQ AI</h1>

        <h2>Verify Your Email</h2>

        <p>
          We've sent a verification link to:
        </p>

        <p>
          <strong>{user?.email}</strong>
        </p>

        <p>
          Please open your inbox and click the verification link
          to activate your account.
        </p>

        {error && <p className="auth-error">{error}</p>}

        {message && <p>{message}</p>}

        <button onClick={checkVerification} disabled={loading}>
          {loading ? "Checking..." : "I've Verified My Email"}
        </button>

        <button
          onClick={resendEmail}
          style={{ marginTop: "12px" }}
        >
          Resend Verification Email
        </button>
      </div>
    </div>
  );
}