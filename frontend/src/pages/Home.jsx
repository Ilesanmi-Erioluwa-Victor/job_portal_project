import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Building, ArrowRight } from "lucide-react";
import api from "../api/axios";
import JobCard from "../components/JobCard.jsx";
import Spinner from "../components/Spinner.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ErrorAlert from "../components/ErrorAlert.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const STATS = [
  { value: "1,200+", label: "companies hiring" },
  { value: "8,400+", label: "jobs posted" },
  { value: "Free", label: "to apply" },
];

export default function Home() {
  const [search, setSearch] = useState("");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    api
      .get("/jobs?limit=6&status=OPEN")
      .then((res) => setJobs(res.data.data))
      .catch(() => setError("Unable to load featured jobs"))
      .finally(() => setLoading(false));
  }, []);

  const submitSearch = (e) => {
    e.preventDefault();
    navigate(`/jobs?search=${encodeURIComponent(search)}`);
  };

  return (
    <div>
      {/* ── Hero ── */}
      <section style={{ background: "#0c1a2e", padding: "3rem 0 3.5rem" }}>
        <div className="container">
          {/* Live pill */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "rgba(255,255,255,0.07)",
              border: "0.5px solid rgba(255,255,255,0.13)",
              borderRadius: 999,
              padding: "5px 12px",
              marginBottom: "1.5rem",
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
            <span style={{ fontSize: 12, color: "#94a3b8" }}>
              240+ open roles this week
            </span>
          </div>

          <h1
            style={{
              margin: "0 0 1rem",
              fontSize: "clamp(1.75rem, 4vw, 2.75rem)",
              fontWeight: 500,
              lineHeight: 1.15,
              color: "white",
            }}
          >
            Find the right job at
            <br />
            Nigeria's growing SMEs
          </h1>
          <p
            style={{
              margin: "0 0 1.75rem",
              fontSize: 14,
              color: "#94a3b8",
              lineHeight: 1.7,
              maxWidth: 520,
            }}
          >
            Browse opportunities from small and medium businesses, or post
            openings and review applicants — all from one simple portal.
          </p>

          {/* Search bar */}
          <form
            onSubmit={submitSearch}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "white",
              border: "0.5px solid #e2e8f0",
              borderRadius: 10,
              padding: "8px 8px 8px 14px",
              maxWidth: 620,
            }}
          >
            <Search size={17} color="#94a3b8" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, company, or keyword"
              style={{
                border: "none",
                outline: "none",
                fontSize: 14,
                flex: 1,
                background: "transparent",
                color: "#1f2937",
              }}
            />
            <button
              type="submit"
              style={{
                background: "#0f766e",
                color: "white",
                border: "none",
                borderRadius: 8,
                padding: "8px 18px",
                fontSize: 13,
                fontWeight: 500,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              Search
            </button>
          </form>

          {/* Stats row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1.5rem",
              flexWrap: "wrap",
              marginTop: "1.5rem",
            }}
          >
            {STATS.map((s, i) => (
              <>
                {i > 0 && (
                  <span
                    key={`div-${i}`}
                    style={{ width: 1, height: 16, background: "#1e3a5f" }}
                  />
                )}
                <div
                  key={s.value}
                  style={{ display: "flex", alignItems: "center", gap: 8 }}
                >
                  <span
                    style={{ fontSize: 15, fontWeight: 500, color: "white" }}
                  >
                    {s.value}
                  </span>
                  <span style={{ fontSize: 12, color: "#64748b" }}>
                    {s.label}
                  </span>
                </div>
              </>
            ))}
          </div>

          {/* CTAs */}
          {!isAuthenticated && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                flexWrap: "wrap",
                marginTop: "1.5rem",
              }}
            >
              <Link
                to="/register"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "9px 18px",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 500,
                  background: "#0f766e",
                  color: "white",
                  textDecoration: "none",
                }}
              >
                <Building size={15} /> Register as employer
              </Link>
              <Link
                to="/jobs"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "9px 18px",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 500,
                  background: "rgba(255,255,255,0.06)",
                  color: "#e2e8f0",
                  border: "0.5px solid rgba(255,255,255,0.12)",
                  textDecoration: "none",
                }}
              >
                Browse all jobs <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ── Featured jobs ── */}
      <section className="container section">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "0.25rem",
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 500 }}>
              Featured open jobs
            </h2>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: "#64748b" }}>
              Hand-picked roles from verified SMEs
            </p>
          </div>
          <Link
            to="/jobs"
            style={{
              fontSize: 13,
              color: "#0f766e",
              fontWeight: 500,
              textDecoration: "none",
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            View all <ArrowRight size={14} />
          </Link>
        </div>

        <ErrorAlert message={error} />
        {loading ? (
          <Spinner />
        ) : jobs.length === 0 ? (
          <EmptyState
            title="No jobs found"
            message="Try adjusting your search."
          />
        ) : (
          <div className="grid" style={{ marginTop: "1rem" }}>
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
