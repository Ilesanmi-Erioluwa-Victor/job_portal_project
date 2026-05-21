/*
  Login page for employers and job seekers.
  Redesigned with a refined, professional UI.
*/
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import ErrorAlert from "../components/ErrorAlert.jsx";
import Spinner from "../components/Spinner.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Playfair+Display:wght@600&display=swap');

  .ln-page {
    min-height: 100vh;
    background: #f5f4f0;
    font-family: 'DM Sans', sans-serif;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 40px 20px;
  }

  .ln-wrapper {
    width: 100%;
    max-width: 440px;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .ln-logo {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 36px;
  }

  .ln-logo-icon {
    width: 36px;
    height: 36px;
    background: #1a1814;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .ln-logo-text {
    font-family: 'Playfair Display', serif;
    font-size: 20px;
    font-weight: 600;
    color: #1a1814;
    letter-spacing: -0.02em;
  }

  .ln-card {
    width: 100%;
    background: #ffffff;
    border: 1px solid #e4dfd6;
    border-radius: 14px;
    padding: 40px 44px 36px;
    box-shadow: 0 2px 12px rgba(0,0,0,0.05), 0 1px 3px rgba(0,0,0,0.04);
  }

  .ln-heading {
    font-family: 'Playfair Display', serif;
    font-size: 28px;
    font-weight: 600;
    color: #1a1814;
    margin: 0 0 6px;
    line-height: 1.25;
  }

  .ln-subheading {
    font-size: 14.5px;
    color: #8a8375;
    margin: 0 0 32px;
    line-height: 1.5;
  }

  .ln-error-wrap {
    margin-bottom: 20px;
  }

  .ln-field {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 20px;
  }

  .ln-field label {
    font-size: 14px;
    font-weight: 600;
    color: #4a453d;
    letter-spacing: 0.01em;
  }

  .ln-field input {
    height: 48px;
    padding: 0 16px;
    border: 1.5px solid #ddd8d0;
    border-radius: 8px;
    font-family: 'DM Sans', sans-serif;
    font-size: 15px;
    color: #1a1814;
    background: #fafaf8;
    transition: border-color 0.18s, box-shadow 0.18s, background 0.18s;
    outline: none;
    width: 100%;
    box-sizing: border-box;
    -webkit-appearance: none;
    appearance: none;
  }

  .ln-field input:focus {
    border-color: #b5965a;
    background: #ffffff;
    box-shadow: 0 0 0 3px rgba(181, 150, 90, 0.12);
  }

  .ln-field input::placeholder {
    color: #c2bdb5;
  }

  .ln-forgot {
    display: flex;
    justify-content: flex-end;
    margin-top: -12px;
    margin-bottom: 28px;
  }

  .ln-forgot a {
    font-size: 13px;
    color: #b5965a;
    text-decoration: none;
    font-weight: 500;
    transition: color 0.15s;
  }

  .ln-forgot a:hover {
    color: #8a6f3a;
  }

  .ln-divider {
    height: 1px;
    background: #ede9e0;
    margin: 28px 0;
  }

  .ln-btn-submit {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    height: 50px;
    background: #1a1814;
    color: #f5f4f0;
    border: none;
    border-radius: 8px;
    font-family: 'DM Sans', sans-serif;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.03em;
    cursor: pointer;
    transition: background 0.18s, transform 0.12s, box-shadow 0.18s;
    box-shadow: 0 2px 6px rgba(0,0,0,0.18);
  }

  .ln-btn-submit:hover {
    background: #2e2b24;
    box-shadow: 0 4px 14px rgba(0,0,0,0.22);
    transform: translateY(-1px);
  }

  .ln-btn-submit:active {
    transform: translateY(0);
  }

  .ln-spinner-wrap {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 50px;
  }

  .ln-footer {
    margin-top: 24px;
    text-align: center;
    font-size: 14px;
    color: #8a8375;
  }

  .ln-footer a {
    color: #1a1814;
    font-weight: 600;
    text-decoration: none;
    border-bottom: 1.5px solid #ddd8d0;
    padding-bottom: 1px;
    transition: border-color 0.15s, color 0.15s;
  }

  .ln-footer a:hover {
    color: #b5965a;
    border-color: #b5965a;
  }

  @media (max-width: 480px) {
    .ln-card {
      padding: 32px 24px 28px;
    }
    .ln-heading {
      font-size: 24px;
    }
  }
`;

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/auth/login", form);
      login(res.data.data);
      navigate(res.data.data.user.role === "EMPLOYER" ? "/dashboard" : "/jobs");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ln-page">
      <style>{styles}</style>

      <div className="ln-wrapper">
        {/* Logo */}
        <div className="ln-logo">
          <div className="ln-logo-icon">
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                x="2"
                y="5"
                width="14"
                height="10"
                rx="2"
                stroke="#f5f4f0"
                strokeWidth="1.6"
              />
              <path
                d="M6 5V4a3 3 0 0 1 6 0v1"
                stroke="#f5f4f0"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <circle cx="9" cy="10" r="1.2" fill="#b5965a" />
            </svg>
          </div>
          <span className="ln-logo-text">JobBoard</span>
        </div>

        {/* Card */}
        <div className="ln-card">
          <h1 className="ln-heading">Welcome back</h1>
          <p className="ln-subheading">Sign in to your account to continue.</p>

          {error && (
            <div className="ln-error-wrap">
              <ErrorAlert message={error} />
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="ln-field">
              <label htmlFor="ln-email">Email address</label>
              <input
                id="ln-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                required
                autoComplete="email"
              />
            </div>

            <div className="ln-field">
              <label htmlFor="ln-password">Password</label>
              <input
                id="ln-password"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                required
                autoComplete="current-password"
              />
            </div>

            <div className="ln-forgot">
              <a href="#">Forgot password?</a>
            </div>

            {loading ? (
              <div className="ln-spinner-wrap">
                <Spinner message="Signing in…" />
              </div>
            ) : (
              <button className="ln-btn-submit" type="submit">
                Sign in
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M3 8h10M9 4l4 4-4 4"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            )}
          </form>
        </div>

        {/* Footer */}
        <p className="ln-footer">
          Don't have an account? <Link to="/register">Create one</Link>
        </p>
      </div>
    </div>
  );
}
