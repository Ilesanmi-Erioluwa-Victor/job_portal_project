import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  User,
  Building,
  ArrowRight,
  ShieldCheck,
  Zap,
  Bell,
} from "lucide-react";
import api from "../api/axios";
import ErrorAlert from "../components/ErrorAlert.jsx";
import Spinner from "../components/Spinner.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const PERKS = [
  {
    icon: ShieldCheck,
    color: "#4ade80",
    label: "Verified companies only — no scam listings",
  },
  {
    icon: Zap,
    color: "#facc15",
    label: "Apply in under 2 minutes with your resume",
  },
  {
    icon: Bell,
    color: "#60a5fa",
    label: "Get notified when employers view your application",
  },
];

const field = { display: "grid", gap: 5 };
const fieldLabel = { fontSize: 12, fontWeight: 500, color: "#64748b" };
const fieldInput = {
  border: "0.5px solid #cbd5e1",
  borderRadius: 8,
  padding: "8px 12px",
  fontSize: 13,
  background: "white",
  color: "#1f2937",
  outline: "none",
  width: "100%",
};

export default function Register() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "JOBSEEKER",
    phone: "",
    location: "",
  });
  const [fieldErrors, setFieldErrors] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const update = (key, value) => setForm({ ...form, [key]: value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setFieldErrors([]);
    try {
      const res = await api.post("/auth/register", form);
      login(res.data.data);
      navigate(res.data.data.user.role === "EMPLOYER" ? "/dashboard" : "/jobs");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
      setFieldErrors(err.response?.data?.errors || []);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "calc(100vh - 72px)",
        display: "grid",
        placeItems: "center",
        padding: "2rem 1rem",
        background: "#f7f9fb",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",

          border: "0.5px solid #e2e8f0",
          borderRadius: 16,
          overflow: "hidden",
          background: "white",
        }}
      >
        {/* Left panel */}
        <div
          style={{
            background: "#0c1a2e",
            padding: "2rem",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "rgba(255,255,255,0.07)",
                border: "0.5px solid rgba(255,255,255,0.1)",
                borderRadius: 999,
                padding: "4px 10px",
                marginBottom: "1.5rem",
                fontSize: 11,
                color: "#94a3b8",
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: "#4ade80",
                }}
              />
              SME Job Portal
            </div>
            <p
              style={{
                margin: "0 0 .75rem",
                fontSize: "1.35rem",
                fontWeight: 500,
                color: "white",
                lineHeight: 1.25,
              }}
            >
              Join thousands finding work at Nigeria's SMEs
            </p>
            <p
              style={{
                margin: 0,
                fontSize: 13,
                color: "#94a3b8",
                lineHeight: 1.7,
              }}
            >
              Post your first role in minutes, or start applying to open
              positions today.
            </p>
          </div>
          <div style={{ display: "grid", gap: 12, marginTop: "2rem" }}>
            {PERKS.map(({ icon: Icon, color, label }) => (
              <div
                key={label}
                style={{ display: "flex", alignItems: "center", gap: 10 }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    flexShrink: 0,
                    background: "rgba(255,255,255,0.07)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon size={16} color={color} />
                </div>
                <p style={{ margin: 0, fontSize: 12, color: "#94a3b8" }}>
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right panel */}
        <form
          onSubmit={handleSubmit}
          style={{
            padding: "2rem",
            display: "grid",
            alignContent: "start",
            gap: "1.25rem",
          }}
        >
          <div>
            <p
              style={{
                margin: 0,
                fontSize: 16,
                fontWeight: 500,
                color: "#0f172a",
              }}
            >
              Create your account
            </p>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: "#64748b" }}>
              Already have one?{" "}
              <Link
                to="/login"
                style={{
                  color: "#0f766e",
                  textDecoration: "none",
                  fontWeight: 500,
                }}
              >
                Sign in
              </Link>
            </p>
          </div>

          <ErrorAlert message={error} />
          {fieldErrors.map((item, i) => (
            <p key={i} style={{ margin: 0, fontSize: 12, color: "#b91c1c" }}>
              {item.msg}
            </p>
          ))}

          {/* Role toggle */}
          <div>
            <p
              style={{
                margin: "0 0 8px",
                fontSize: 12,
                fontWeight: 500,
                color: "#64748b",
              }}
            >
              I am a
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 6,
              }}
            >
              {[
                { value: "JOBSEEKER", label: "Job seeker", icon: User },
                { value: "EMPLOYER", label: "Employer", icon: Building },
              ].map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => update("role", value)}
                  style={{
                    border: `0.5px solid ${form.role === value ? "#0f766e" : "#cbd5e1"}`,
                    background: form.role === value ? "#E1F5EE" : "transparent",
                    color: form.role === value ? "#085041" : "#64748b",
                    fontWeight: form.role === value ? 500 : 400,
                    borderRadius: 8,
                    padding: "9px 12px",
                    fontSize: 13,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 7,
                  }}
                >
                  <Icon size={15} /> {label}
                </button>
              ))}
            </div>
          </div>

          <div style={field}>
            <label style={fieldLabel}>Full name</label>
            <input
              style={fieldInput}
              placeholder="Amara Kingsley"
              value={form.fullName}
              onChange={(e) => update("fullName", e.target.value)}
              required
            />
          </div>

          <div style={field}>
            <label style={fieldLabel}>Email address</label>
            <input
              style={fieldInput}
              type="email"
              placeholder="amara@example.com"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              required
            />
          </div>

          <div style={field}>
            <label style={fieldLabel}>Password</label>
            <input
              style={fieldInput}
              type="password"
              placeholder="Minimum 8 characters"
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              required
            />
          </div>

          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}
          >
            <div style={field}>
              <label style={fieldLabel}>Phone (optional)</label>
              <input
                style={fieldInput}
                type="tel"
                placeholder="+234 801 234 5678"
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
              />
            </div>
            <div style={field}>
              <label style={fieldLabel}>Location (optional)</label>
              <input
                style={fieldInput}
                placeholder="Lagos, Nigeria"
                value={form.location}
                onChange={(e) => update("location", e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <Spinner message="Creating account..." />
          ) : (
            <button
              type="submit"
              style={{
                background: "#0f766e",
                color: "white",
                border: "none",
                borderRadius: 8,
                padding: 10,
                fontSize: 13,
                fontWeight: 500,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
              }}
            >
              Create account <ArrowRight size={15} />
            </button>
          )}

          <p
            style={{
              margin: 0,
              fontSize: 11,
              color: "#94a3b8",
              textAlign: "center",
              lineHeight: 1.6,
            }}
          >
            By registering you agree to our{" "}
            <Link
              to="/terms"
              style={{ color: "#0f766e", textDecoration: "none" }}
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              to="/privacy"
              style={{ color: "#0f766e", textDecoration: "none" }}
            >
              Privacy Policy
            </Link>
            .
          </p>
        </form>
      </div>
    </div>
  );
}
