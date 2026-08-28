import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import AuthContext from "../context/AuthContext";
import { Shield, Key, Mail, Lock, ArrowRight, AlertCircle, Sparkles } from "lucide-react";

export default function AdminLogin() {
  const { adminLogin } = useContext(AuthContext);
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adminPasscode, setAdminPasscode] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await adminLogin(email, password, adminPasscode);
      navigate("/admin");
    } catch (err) {
      setError(err.message || "Admin login failed. Please verify credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-login-wrapper">
      <div className="admin-login-card">
        <div className="admin-login-badge">
          <Shield size={22} className="admin-shield-icon" />
          <span>Executive Portal</span>
        </div>

        <h2>Admin Command Login</h2>
        <p className="admin-login-subtitle">
          Secure Administrator & Talent Recruiter Authentication Gateway
        </p>

        {error && (
          <div className="admin-error-box">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="admin-login-form">
          <div className="admin-form-group">
            <label><Mail size={15} /> Admin Email Address</label>
            <input
              type="email"
              required
              placeholder="admin@jobconnect.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="admin-form-group">
            <label><Lock size={15} /> Admin Password</label>
            <input
              type="password"
              required
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="admin-form-group">
            <label>
              <Key size={15} /> Admin Security Passcode 
              <span className="passcode-hint">(Passcode: admin123secret or ADMIN123)</span>
            </label>
            <input
              type="password"
              placeholder="Enter Admin Passcode"
              value={adminPasscode}
              onChange={(e) => setAdminPasscode(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="admin-login-btn"
            disabled={submitting}
          >
            {submitting ? "Authenticating Admin..." : (
              <>
                <span>Access Command Dashboard</span>
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="admin-login-footer">
          <p><Sparkles size={14} /> JobConnect Talent Acquisition Security Module</p>
        </div>
      </div>
    </div>
  );
}
